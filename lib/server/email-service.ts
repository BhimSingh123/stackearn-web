import crypto from 'crypto';
import nodemailer from 'nodemailer';
import type {
  EmailNotificationLogRecord,
  LeadRecord,
} from '@/packages/shared-types/src/index';
import { SYSTEM_ROLE_SLUGS } from '@/packages/shared-constants/src/index';
import { mutateDb, readDb } from './db';
import { decryptSecret } from './security';

function escapeHtml(value: string | undefined | null): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBaseUrl(overrideOrigin?: string): string {
  const candidate =
    overrideOrigin?.trim() ||
    process.env.APP_URL?.trim() ||
    'http://localhost:3000';
  return candidate.replace(/\/+$/, '');
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function hmacSha256(key: string | Buffer, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function sha256Hex(data: string): string {
  return crypto.createHash('sha256').update(data, 'utf8').digest('hex');
}

async function sendViaAwsSes(params: {
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
  from: string;
  to: string[];
  subject: string;
  html: string;
  text: string;
}): Promise<{ messageId?: string }> {
  const host = `email.${params.region}.amazonaws.com`;
  const endpointPath = '/v2/email/outbound-emails';
  const url = `https://${host}${endpointPath}`;

  const payload = JSON.stringify({
    FromEmailAddress: params.from,
    Destination: {
      ToAddresses: params.to,
    },
    Content: {
      Simple: {
        Subject: { Data: params.subject, Charset: 'UTF-8' },
        Body: {
          Text: { Data: params.text, Charset: 'UTF-8' },
          Html: { Data: params.html, Charset: 'UTF-8' },
        },
      },
    },
  });

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const service = 'ses';
  const payloadHash = sha256Hex(payload);

  const canonicalHeaders =
    `content-type:application/json\n` +
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = 'content-type;host;x-amz-content-sha256;x-amz-date';

  const canonicalRequest = [
    'POST',
    endpointPath,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const algorithm = 'AWS4-HMAC-SHA256';
  const credentialScope = `${dateStamp}/${params.region}/${service}/aws4_request`;
  const stringToSign = [
    algorithm,
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmacSha256(`AWS4${params.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, params.region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = crypto
    .createHmac('sha256', kSigning)
    .update(stringToSign, 'utf8')
    .digest('hex');

  const authorization = `${algorithm} Credential=${params.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Amz-Date': amzDate,
      'X-Amz-Content-Sha256': payloadHash,
      Authorization: authorization,
    },
    body: payload,
  });

  const bodyText = await res.text();
  if (!res.ok) {
    throw new Error(`AWS SES error (${res.status}): ${bodyText.slice(0, 220)}`);
  }

  try {
    const json = JSON.parse(bodyText) as { MessageId?: string };
    return { messageId: json.MessageId };
  } catch {
    return {};
  }
}

async function sendViaResend(params: {
  apiKey: string;
  from: string;
  to: string[];
  subject: string;
  html: string;
  text: string;
}): Promise<{ messageId?: string }> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: params.from,
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    id?: string;
    message?: string;
  };
  if (!res.ok) {
    throw new Error(
      `Resend API error (${res.status}): ${data.message || 'Dispatch failed'}`
    );
  }
  return { messageId: data.id };
}

async function sendViaSmtp(params: {
  host: string;
  port: number;
  secure: boolean;
  user?: string;
  pass?: string;
  from: string;
  to: string[];
  subject: string;
  html: string;
  text: string;
}): Promise<{ messageId?: string }> {
  const transporter = nodemailer.createTransport({
    host: params.host,
    port: params.port,
    secure: params.secure,
    auth:
      params.user && params.pass
        ? { user: params.user, pass: params.pass }
        : undefined,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });

  const info = await transporter.sendMail({
    from: params.from,
    to: params.to.join(', '),
    subject: params.subject,
    html: params.html,
    text: params.text,
  });
  return { messageId: info.messageId };
}

async function appendEmailLog(log: EmailNotificationLogRecord): Promise<void> {
  try {
    await mutateDb((draft) => {
      draft.emailLogs.unshift(log);
      if (draft.emailLogs.length > 300) {
        draft.emailLogs = draft.emailLogs.slice(0, 300);
      }
    });
  } catch {
    // Log persistence failures must never crash user actions
  }
}

export async function isEmailTransportReady(): Promise<boolean> {
  const db = await readDb();
  const cfg = db.siteSettings.emailSettings;
  if (cfg.provider === 'disabled') return false;
  const secretPass = decryptSecret(db.encryptedSecrets.smtpPass || '');

  if (cfg.provider === 'ses') {
    const ak = process.env.AWS_ACCESS_KEY_ID?.trim() || cfg.smtpUser?.trim();
    const sk = process.env.AWS_SECRET_ACCESS_KEY?.trim() || secretPass;
    return Boolean(ak && sk && (cfg.fromEmail || process.env.AWS_SES_FROM_EMAIL));
  }
  if (cfg.provider === 'resend') {
    const apiKey = process.env.RESEND_API_KEY?.trim() || secretPass;
    return Boolean(apiKey && cfg.fromEmail);
  }
  if (cfg.provider === 'smtp') {
    const host = cfg.smtpHost?.trim() || process.env.SMTP_HOST?.trim();
    return Boolean(host && cfg.fromEmail);
  }
  return false;
}

export async function sendSingleEmail(input: {
  kind: EmailNotificationLogRecord['kind'];
  to: string[];
  subject: string;
  html: string;
  text: string;
  leadId?: string;
  idempotencyKey?: string;
}): Promise<{
  ok: boolean;
  status: 'sent' | 'failed' | 'skipped';
  provider: EmailNotificationLogRecord['provider'];
  messageId?: string;
  error?: string;
}> {
  const recipients = Array.from(
    new Set(
      input.to
        .map((r) => r.trim().toLowerCase())
        .filter((r) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r))
    )
  );
  if (recipients.length === 0) {
    return {
      ok: false,
      status: 'skipped',
      provider: 'disabled',
      error: 'No valid recipient email address provided.',
    };
  }

  const db = await readDb();
  if (input.idempotencyKey) {
    const alreadySent = db.emailLogs.find(
      (l) =>
        l.idempotencyKey === input.idempotencyKey && l.status === 'sent'
    );
    if (alreadySent) {
      return {
        ok: true,
        status: 'sent',
        provider: alreadySent.provider,
        messageId: alreadySent.messageId,
      };
    }
  }

  const cfg = db.siteSettings.emailSettings;
  const provider = cfg.provider || 'disabled';
  const fromEmail =
    cfg.fromEmail?.trim() ||
    process.env.AWS_SES_FROM_EMAIL?.trim() ||
    process.env.SMTP_FROM_EMAIL?.trim() ||
    'sales@stackearn.com';
  const fromName = cfg.fromName?.trim() || 'StackEarn IT Solutions';
  const fromHeader = `${fromName} <${fromEmail}>`;
  const secretPass = decryptSecret(db.encryptedSecrets.smtpPass || '');

  if (provider === 'disabled') {
    await appendEmailLog({
      id: crypto.randomUUID(),
      kind: input.kind,
      provider: 'disabled',
      recipient: recipients.join(', '),
      subject: input.subject,
      status: 'skipped',
      attempts: 0,
      idempotencyKey: input.idempotencyKey,
      leadId: input.leadId,
      error: 'Email provider is set to disabled. Notification logged for audit.',
      createdAt: new Date().toISOString(),
    });
    return {
      ok: false,
      status: 'skipped',
      provider: 'disabled',
      error: 'Email provider is currently disabled.',
    };
  }

  let lastError = '';
  let messageId: string | undefined;
  let attempts = 0;

  for (let attempt = 1; attempt <= 2; attempt++) {
    attempts = attempt;
    try {
      if (provider === 'ses') {
        const accessKeyId =
          process.env.AWS_ACCESS_KEY_ID?.trim() || cfg.smtpUser?.trim() || '';
        const secretAccessKey =
          process.env.AWS_SECRET_ACCESS_KEY?.trim() || secretPass;
        const region =
          cfg.awsRegion?.trim() || process.env.AWS_REGION?.trim() || 'ap-south-1';

        if (!accessKeyId || !secretAccessKey) {
          await appendEmailLog({
            id: crypto.randomUUID(),
            kind: input.kind,
            provider: 'ses',
            recipient: recipients.join(', '),
            subject: input.subject,
            status: 'skipped',
            attempts: 0,
            idempotencyKey: input.idempotencyKey,
            leadId: input.leadId,
            error: 'AWS SES credentials are not configured.',
            createdAt: new Date().toISOString(),
          });
          return {
            ok: false,
            status: 'skipped',
            provider: 'ses',
            error: 'AWS SES credentials are not configured.',
          };
        }

        const res = await sendViaAwsSes({
          accessKeyId,
          secretAccessKey,
          region,
          from: fromEmail,
          to: recipients,
          subject: input.subject,
          html: input.html,
          text: input.text,
        });
        messageId = res.messageId;
      } else if (provider === 'resend') {
        const apiKey = process.env.RESEND_API_KEY?.trim() || secretPass;
        if (!apiKey) {
          await appendEmailLog({
            id: crypto.randomUUID(),
            kind: input.kind,
            provider: 'resend',
            recipient: recipients.join(', '),
            subject: input.subject,
            status: 'skipped',
            attempts: 0,
            idempotencyKey: input.idempotencyKey,
            leadId: input.leadId,
            error: 'Resend API key is not configured.',
            createdAt: new Date().toISOString(),
          });
          return {
            ok: false,
            status: 'skipped',
            provider: 'resend',
            error: 'Resend API key is not configured.',
          };
        }

        const res = await sendViaResend({
          apiKey,
          from: fromHeader,
          to: recipients,
          subject: input.subject,
          html: input.html,
          text: input.text,
        });
        messageId = res.messageId;
      } else if (provider === 'smtp') {
        const host = cfg.smtpHost?.trim() || process.env.SMTP_HOST?.trim() || '';
        const port = cfg.smtpPort || Number(process.env.SMTP_PORT || 587);
        const user = cfg.smtpUser?.trim() || process.env.SMTP_USER?.trim() || '';
        const pass = secretPass || process.env.SMTP_PASS?.trim() || '';
        const secure =
          typeof cfg.smtpSecure === 'boolean' ? cfg.smtpSecure : port === 465;

        if (!host) {
          await appendEmailLog({
            id: crypto.randomUUID(),
            kind: input.kind,
            provider: 'smtp',
            recipient: recipients.join(', '),
            subject: input.subject,
            status: 'skipped',
            attempts: 0,
            idempotencyKey: input.idempotencyKey,
            leadId: input.leadId,
            error: 'SMTP host is not configured.',
            createdAt: new Date().toISOString(),
          });
          return {
            ok: false,
            status: 'skipped',
            provider: 'smtp',
            error: 'SMTP host is not configured.',
          };
        }

        const res = await sendViaSmtp({
          host,
          port,
          secure,
          user,
          pass,
          from: fromHeader,
          to: recipients,
          subject: input.subject,
          html: input.html,
          text: input.text,
        });
        messageId = res.messageId;
      }

      await appendEmailLog({
        id: crypto.randomUUID(),
        kind: input.kind,
        provider,
        recipient: recipients.join(', '),
        subject: input.subject,
        status: 'sent',
        attempts,
        idempotencyKey: input.idempotencyKey,
        leadId: input.leadId,
        messageId,
        createdAt: new Date().toISOString(),
      });

      return {
        ok: true,
        status: 'sent',
        provider,
        messageId,
      };
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Email delivery error';
      if (attempt < 2) {
        await sleep(200);
      }
    }
  }

  await appendEmailLog({
    id: crypto.randomUUID(),
    kind: input.kind,
    provider,
    recipient: recipients.join(', '),
    subject: input.subject,
    status: 'failed',
    attempts,
    idempotencyKey: input.idempotencyKey,
    leadId: input.leadId,
    error: lastError,
    createdAt: new Date().toISOString(),
  });

  return {
    ok: false,
    status: 'failed',
    provider,
    error: lastError,
  };
}

export async function resolveSuperAdminRecipients(): Promise<string[]> {
  const db = await readDb();
  const emailCfg = db.siteSettings.emailSettings;
  const list = new Set<string>();

  for (const r of emailCfg.notifyRecipients || []) {
    const clean = r.trim().toLowerCase();
    if (clean) list.add(clean);
  }

  if (emailCfg.notifySuperAdmins !== false) {
    for (const u of db.users) {
      if (
        u.roleSlug === SYSTEM_ROLE_SLUGS.SUPER_ADMIN &&
        u.status === 'active' &&
        u.emailVerified !== false
      ) {
        list.add(u.email.trim().toLowerCase());
      }
    }
    if (process.env.SUPER_ADMIN_EMAIL?.trim()) {
      list.add(process.env.SUPER_ADMIN_EMAIL.trim().toLowerCase());
    }
  }

  if (list.size === 0 && db.siteSettings.contactEmail) {
    list.add(db.siteSettings.contactEmail.trim().toLowerCase());
  }

  return Array.from(list);
}

export async function sendLeadNotifications(
  lead: LeadRecord,
  origin?: string
): Promise<void> {
  const db = await readDb();
  const baseUrl = getBaseUrl(origin);
  const adminLink = `${baseUrl}/admin/leads/${lead.id}`;
  const submittedFormatted = new Date(lead.submittedAt).toUTCString();
  const adminRecipients = await resolveSuperAdminRecipients();

  if (adminRecipients.length > 0) {
    const subject = `[${lead.leadId}] New ${lead.serviceRequired} Enquiry from ${lead.fullName}`;
    const text = [
      'New Customer Enquiry Received — StackEarn IT Solutions',
      `Lead ID: ${lead.leadId}`,
      `Customer Name: ${lead.fullName}`,
      `Customer Email: ${lead.email}`,
      `Customer Phone: ${lead.phone}`,
      `Country: ${lead.country}`,
      `Service Required: ${lead.serviceRequired}`,
      `Estimated Budget: ${lead.estimatedBudget}`,
      `Enquiry Source: ${lead.leadSource}`,
      `Landing Page: ${lead.landingPageUrl}`,
      `Submitted At: ${submittedFormatted}`,
      '',
      'Project Details:',
      lead.projectDetails,
      '',
      `View Lead in Admin Dashboard: ${adminLink}`,
    ].join('\n');

    const html = `
      <div style="font-family:Segoe UI,Arial,sans-serif;max-width:640px;margin:0 auto;background:#F7FAFF;padding:24px;border-radius:12px;border:1px solid #DCE7F5;color:#002060;">
        <div style="background:#002060;color:#ffffff;padding:18px 22px;border-radius:10px;">
          <p style="margin:0;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#FF6C00;font-weight:700;">New Lead Alert</p>
          <h2 style="margin:6px 0 0;font-size:20px;">${escapeHtml(lead.fullName)} — ${escapeHtml(lead.serviceRequired)}</h2>
        </div>
        <table style="width:100%;border-collapse:collapse;margin-top:18px;background:#ffffff;border:1px solid #DCE7F5;border-radius:8px;">
          <tr><td style="padding:10px 14px;border-bottom:1px solid #EFF5FE;font-weight:600;width:160px;">Lead ID</td><td style="padding:10px 14px;border-bottom:1px solid #EFF5FE;">${escapeHtml(lead.leadId)}</td></tr>
          <tr><td style="padding:10px 14px;border-bottom:1px solid #EFF5FE;font-weight:600;">Customer Name</td><td style="padding:10px 14px;border-bottom:1px solid #EFF5FE;">${escapeHtml(lead.fullName)}</td></tr>
          <tr><td style="padding:10px 14px;border-bottom:1px solid #EFF5FE;font-weight:600;">Email</td><td style="padding:10px 14px;border-bottom:1px solid #EFF5FE;"><a href="mailto:${escapeHtml(lead.email)}">${escapeHtml(lead.email)}</a></td></tr>
          <tr><td style="padding:10px 14px;border-bottom:1px solid #EFF5FE;font-weight:600;">Phone</td><td style="padding:10px 14px;border-bottom:1px solid #EFF5FE;">${escapeHtml(lead.phone)}</td></tr>
          <tr><td style="padding:10px 14px;border-bottom:1px solid #EFF5FE;font-weight:600;">Service Required</td><td style="padding:10px 14px;border-bottom:1px solid #EFF5FE;">${escapeHtml(lead.serviceRequired)}</td></tr>
          <tr><td style="padding:10px 14px;border-bottom:1px solid #EFF5FE;font-weight:600;">Estimated Budget</td><td style="padding:10px 14px;border-bottom:1px solid #EFF5FE;">${escapeHtml(lead.estimatedBudget)}</td></tr>
          <tr><td style="padding:10px 14px;border-bottom:1px solid #EFF5FE;font-weight:600;">Enquiry Source</td><td style="padding:10px 14px;border-bottom:1px solid #EFF5FE;">${escapeHtml(lead.leadSource)} (${escapeHtml(lead.landingPageUrl)})</td></tr>
          <tr><td style="padding:10px 14px;font-weight:600;">Submitted At</td><td style="padding:10px 14px;">${escapeHtml(submittedFormatted)}</td></tr>
        </table>
        <div style="margin-top:16px;background:#ffffff;border:1px solid #DCE7F5;border-radius:8px;padding:14px;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#4C6285;text-transform:uppercase;">Project Details</p>
          <p style="margin:0;white-space:pre-line;line-height:1.6;">${escapeHtml(lead.projectDetails)}</p>
        </div>
        <div style="margin-top:20px;text-align:center;">
          <a href="${escapeHtml(adminLink)}" style="display:inline-block;background:#FF6C00;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:8px;">Open Lead in Admin Dashboard</a>
        </div>
      </div>
    `;

    await sendSingleEmail({
      kind: 'lead_admin',
      to: adminRecipients,
      subject,
      html,
      text,
      leadId: lead.leadId,
      idempotencyKey: `lead-admin:${lead.id}`,
    });
  }

  const emailCfg = db.siteSettings.emailSettings;
  if (emailCfg.customerAckEnabled !== false) {
    const ackSubject =
      emailCfg.customerAckSubject?.trim() ||
      `Thank you for contacting StackEarn IT Solutions (${lead.leadId})`;
    const supportEmail = db.siteSettings.contactEmail || 'sales@stackearn.com';
    const supportPhone = db.siteSettings.phoneDisplay || '+91 7850972904';

    const ackText = [
      `Dear ${lead.fullName},`,
      '',
      'Thank you for reaching out to StackEarn IT Solutions. We have received your enquiry and our solutions engineering team is reviewing your requirements.',
      '',
      `Reference ID: ${lead.leadId}`,
      `Service Requested: ${lead.serviceRequired}`,
      `Estimated Budget: ${lead.estimatedBudget}`,
      `Submitted On: ${submittedFormatted}`,
      '',
      `Need immediate assistance? Reply to ${supportEmail} or call/WhatsApp ${supportPhone}.`,
      '',
      'Best regards,',
      'StackEarn IT Solutions',
      baseUrl,
    ].join('\n');

    const ackHtml = `
      <div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;background:#F7FAFF;padding:24px;border-radius:12px;border:1px solid #DCE7F5;color:#002060;">
        <h2 style="margin:0 0 8px;color:#002060;">Thank You, ${escapeHtml(lead.fullName)}!</h2>
        <p style="margin:0 0 16px;color:#4C6285;line-height:1.6;">
          We have received your project enquiry at <strong>StackEarn IT Solutions</strong>. Our team will review your brief and get back to you shortly.
        </p>
        <div style="background:#ffffff;border:1px solid #DCE7F5;border-radius:8px;padding:14px;margin-bottom:16px;">
          <p style="margin:0 0 6px;"><strong>Reference ID:</strong> ${escapeHtml(lead.leadId)}</p>
          <p style="margin:0 0 6px;"><strong>Service Requested:</strong> ${escapeHtml(lead.serviceRequired)}</p>
          <p style="margin:0 0 6px;"><strong>Estimated Budget:</strong> ${escapeHtml(lead.estimatedBudget)}</p>
          <p style="margin:0;"><strong>Submitted On:</strong> ${escapeHtml(submittedFormatted)}</p>
        </div>
        <p style="margin:0;font-size:13px;color:#4C6285;">
          Direct contact: <a href="mailto:${escapeHtml(supportEmail)}">${escapeHtml(supportEmail)}</a> · ${escapeHtml(supportPhone)}
        </p>
      </div>
    `;

    await sendSingleEmail({
      kind: 'lead_customer',
      to: [lead.email],
      subject: ackSubject,
      html: ackHtml,
      text: ackText,
      leadId: lead.leadId,
      idempotencyKey: `lead-customer:${lead.id}`,
    });
  }
}

export async function sendVerificationEmail(params: {
  toEmail: string;
  toName: string;
  verifyUrl: string;
}) {
  const subject = 'Verify your StackEarn Admin Account';
  const text = [
    `Hello ${params.toName},`,
    '',
    'Thank you for registering for a StackEarn workspace account.',
    'Please verify your email address by opening the link below (valid for 24 hours):',
    params.verifyUrl,
    '',
    'If you did not request this account, you can safely ignore this email.',
  ].join('\n');

  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;max-width:580px;margin:0 auto;background:#F7FAFF;padding:24px;border-radius:12px;border:1px solid #DCE7F5;color:#002060;">
      <h2 style="margin:0 0 8px;">Verify Your Email Address</h2>
      <p style="color:#4C6285;line-height:1.6;">
        Hello <strong>${escapeHtml(params.toName)}</strong>, click the button below to confirm your email and activate your StackEarn account. This verification link expires in 24 hours.
      </p>
      <div style="margin:22px 0;text-align:center;">
        <a href="${escapeHtml(params.verifyUrl)}" style="display:inline-block;background:#FF6C00;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:8px;">Verify Email Address</a>
      </div>
      <p style="font-size:12px;color:#4C6285;word-break:break-all;">
        Or copy this URL: ${escapeHtml(params.verifyUrl)}
      </p>
    </div>
  `;

  return sendSingleEmail({
    kind: 'email_verification',
    to: [params.toEmail],
    subject,
    html,
    text,
  });
}

export async function sendTestEmail(params: {
  toEmail: string;
  requestedBy: string;
}) {
  const db = await readDb();
  const provider = db.siteSettings.emailSettings.provider;
  const subject = `StackEarn Test Notification (${provider.toUpperCase()})`;
  const text = `This is a live test email triggered from the StackEarn Admin Panel by ${params.requestedBy} at ${new Date().toISOString()}.`;
  const html = `<div style="font-family:Segoe UI,Arial,sans-serif;padding:20px;border:1px solid #DCE7F5;border-radius:10px;color:#002060;"><h3 style="margin-top:0;">StackEarn Email Configuration Verified</h3><p>Triggered by <strong>${escapeHtml(params.requestedBy)}</strong> using provider <strong>${escapeHtml(provider.toUpperCase())}</strong>.</p></div>`;

  return sendSingleEmail({
    kind: 'test',
    to: [params.toEmail],
    subject,
    html,
    text,
  });
}
