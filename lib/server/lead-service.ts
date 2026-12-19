import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import type { NextRequest } from 'next/server';
import type {
  LeadAttachment,
} from '@/packages/shared-types/src/index';
import { publicLeadSchema } from '@/packages/shared-validation/src/index';
import { verifyAndConsumeCaptcha } from '@/lib/captcha';
import { broadcastNotification } from './db';
import { sendLeadNotifications } from './email-service';
import {
  DatabaseConfigurationError,
  DatabaseUnavailableError,
  sanitizeDbErrorMessage,
} from './mongo-connection';
import {
  repoCreatePublicLead,
  repoGetSecurityAndForms,
} from './mongo-repo';
import {
  checkRateLimitAsync,
  decryptSecret,
  getClientIp,
  isAllowedUpload,
  resolveSafeUploadPath,
  sanitizePlainText,
  verifyCloudflareTurnstile,
} from './security';

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');

export async function processPublicEnquiry(req: NextRequest): Promise<{
  ok: boolean;
  status: number;
  body: Record<string, unknown>;
}> {
  try {
    const ip = getClientIp(req);
    const { siteSettings, turnstileSecretKey } = await repoGetSecurityAndForms();
    const rateLimit = siteSettings.securitySettings.rateLimitPer5Min || 20;
    const rate = await checkRateLimitAsync(`lead:${ip}`, rateLimit, 5 * 60 * 1000);
    if (!rate.allowed) {
      return {
        ok: false,
        status: 429,
        body: {
          success: false,
          error: 'Too many enquiry requests. Please wait a few minutes and try again.',
        },
      };
    }

    const contentType = req.headers.get('content-type') || '';
    let fields: Record<string, string> = {};
    let uploadedFile: File | null = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      for (const [k, v] of formData.entries()) {
        if (v instanceof File) {
          if (k === 'attachment' && v.size > 0) uploadedFile = v;
        } else {
          fields[k] = String(v);
        }
      }
    } else {
      const json = (await req.json()) as Record<string, unknown>;
      for (const [k, v] of Object.entries(json)) {
        fields[k] = String(v ?? '');
      }
    }

    const mapped = {
      fullName: fields.fullName ?? '',
      companyName: fields.companyName ?? '',
      email: fields.email ?? '',
      phone: fields.phone ?? '',
      country: fields.country || 'India',
      serviceRequired: fields.serviceRequired || fields.service || 'Not specified',
      estimatedBudget: fields.estimatedBudget || fields.budget || 'Not specified',
      preferredContact: fields.preferredContact ?? '',
      projectDetails: fields.projectDetails ?? fields.requirements ?? '',
      leadSource:
        fields.leadSource ||
        (fields.submissionType === 'hire-consultation'
          ? 'hire-stackearn'
          : 'get-a-quote'),
      landingPageUrl: fields.landingPageUrl || '/',
      utmSource: fields.utmSource || '',
      utmMedium: fields.utmMedium || '',
      utmCampaign: fields.utmCampaign || '',
      gclid: fields.gclid || '',
    };

    const parsed = publicLeadSchema.safeParse(mapped);
    if (!parsed.success) {
      return {
        ok: false,
        status: 400,
        body: {
          success: false,
          error: parsed.error.issues[0]?.message || 'Invalid enquiry fields.',
        },
      };
    }

    const formConfig = (siteSettings.forms || []).find(
      (f) => f.key === parsed.data.leadSource
    );
    if (formConfig && !formConfig.enabled) {
      return {
        ok: false,
        status: 403,
        body: {
          success: false,
          error: `${formConfig.name} is currently paused. Please contact us via phone or WhatsApp.`,
        },
      };
    }

    // CAPTCHA / Cloudflare Turnstile Verification
    const sec = siteSettings.securitySettings;
    const captchaMode = sec.captchaMode || 'svg-captcha';
    const requiresCaptcha =
      captchaMode !== 'disabled' && (formConfig ? formConfig.captchaProtected : true);
    const turnstileToken = (fields.turnstileToken || fields['cf-turnstile-response'] || '').trim();
    const captchaToken = (fields.captchaToken || '').trim();
    const captchaInput = (fields.captchaInput || '').trim();

    if (requiresCaptcha && captchaMode === 'turnstile') {
      const secretKey =
        process.env.TURNSTILE_SECRET_KEY?.trim() ||
        decryptSecret(turnstileSecretKey || '');
      if (secretKey && turnstileToken) {
        const res = await verifyCloudflareTurnstile(turnstileToken, secretKey, ip);
        if (!res.valid) {
          return {
            ok: false,
            status: 422,
            body: {
              success: false,
              error: res.reason || 'Cloudflare Turnstile verification failed.',
              captchaInvalid: true,
            },
          };
        }
      } else if (captchaToken) {
        const cap = verifyAndConsumeCaptcha(captchaToken, captchaInput);
        if (!cap.valid) {
          return {
            ok: false,
            status: 422,
            body: {
              success: false,
              error: cap.reason || 'Verification failed.',
              captchaInvalid: true,
            },
          };
        }
      } else {
        return {
          ok: false,
          status: 422,
          body: {
            success: false,
            error: 'Please complete the human verification check.',
            captchaInvalid: true,
          },
        };
      }
    } else if (requiresCaptcha && captchaMode === 'svg-captcha') {
      const cap = verifyAndConsumeCaptcha(captchaToken, captchaInput);
      if (!cap.valid) {
        return {
          ok: false,
          status: 422,
          body: {
            success: false,
            error: cap.reason || 'Verification failed.',
            captchaInvalid: true,
          },
        };
      }
    }

    const attachments: LeadAttachment[] = [];
    let legacyAttachmentName: string | null = null;
    let legacyAttachmentSize: number | null = null;

    if (uploadedFile) {
      const bytes = Buffer.from(await uploadedFile.arrayBuffer());
      const check = isAllowedUpload(
        uploadedFile.name,
        uploadedFile.type,
        bytes.byteLength,
        sec.maxUploadMb || 10
      );
      if (!check.ok) {
        return {
          ok: false,
          status: 400,
          body: { success: false, error: check.error },
        };
      }

      const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${uploadedFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const targetPath = resolveSafeUploadPath(UPLOADS_DIR, uniqueName);
      if (!targetPath) {
        return {
          ok: false,
          status: 400,
          body: { success: false, error: 'Invalid upload file path.' },
        };
      }

      await fs.mkdir(UPLOADS_DIR, { recursive: true });
      await fs.writeFile(targetPath, bytes);

      legacyAttachmentName = path.basename(targetPath);
      legacyAttachmentSize = bytes.byteLength;
      attachments.push({
        name: uploadedFile.name.slice(0, 120),
        size: bytes.byteLength,
        mimeType: uploadedFile.type || 'application/octet-stream',
        url: `/uploads/${path.basename(targetPath)}`,
      });
    }

    const year = new Date().getFullYear();
    const leadId = `SE-${year}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    const cleanData = parsed.data;
    const cleanPhoneDigits = cleanData.phone.replace(/[^0-9]/g, '');

    const { createdLead, notification } = await repoCreatePublicLead({
      leadData: {
        id: crypto.randomUUID(),
        leadId,
        fullName: sanitizePlainText(cleanData.fullName, 120),
        companyName: sanitizePlainText(cleanData.companyName, 140),
        email: cleanData.email.toLowerCase(),
        phone: sanitizePlainText(cleanData.phone, 40),
        country: sanitizePlainText(cleanData.country || 'India', 100),
        serviceRequired: sanitizePlainText(cleanData.serviceRequired, 140),
        estimatedBudget: sanitizePlainText(cleanData.estimatedBudget, 100),
        preferredContact: sanitizePlainText(cleanData.preferredContact, 60),
        projectDetails: sanitizePlainText(cleanData.projectDetails, 4000),
        attachments,
        leadSource: sanitizePlainText(cleanData.leadSource, 80),
        landingPageUrl: sanitizePlainText(cleanData.landingPageUrl, 500),
        utmSource: sanitizePlainText(cleanData.utmSource, 120),
        utmMedium: sanitizePlainText(cleanData.utmMedium, 120),
        utmCampaign: sanitizePlainText(cleanData.utmCampaign, 120),
        gclid: sanitizePlainText(cleanData.gclid, 160),
        status: 'New',
        submittedAt: now,
        updatedAt: now,
      },
      cleanPhoneDigits,
      createNotification: !formConfig || formConfig.notifyAdmins,
    });

    if (notification) {
      broadcastNotification(notification);
    }

    // Dispatch dual email notifications (Super Admin alert + Customer confirmation)
    try {
      const proto = req.headers.get('x-forwarded-proto') || req.nextUrl.protocol.replace(':', '');
      const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
      const origin = host ? `${proto || 'http'}://${host}` : undefined;
      await sendLeadNotifications(createdLead, origin);
    } catch {
      // Email transport errors must never fail lead capture
    }

    return {
      ok: true,
      status: 201,
      body: {
        success: true,
        referenceId: leadId,
        leadId,
        id: createdLead.id,
        submittedAt: now,
        attachmentName: legacyAttachmentName,
        attachmentSize: legacyAttachmentSize,
        message:
          formConfig?.successMessage ||
          'Your project enquiry has been logged by our solutions team.',
      },
    };
  } catch (err) {
    if (
      err instanceof DatabaseConfigurationError ||
      err instanceof DatabaseUnavailableError
    ) {
      return {
        ok: false,
        status: 503,
        body: {
          success: false,
          error: sanitizeDbErrorMessage(err),
        },
      };
    }
    return {
      ok: false,
      status: 400,
      body: {
        success: false,
        error: 'Unable to process enquiry payload. Please verify your fields and retry.',
      },
    };
  }
}
