import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getEnquiryStore, verifyAndConsumeCaptcha } from '@/lib/captcha';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB
const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.zip',
  '.png',
  '.jpg',
  '.jpeg',
]);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/zip',
  'application/x-zip-compressed',
  'image/png',
  'image/jpeg',
]);

function getExtension(filename: string): string {
  const dot = filename.lastIndexOf('.');
  return dot >= 0 ? filename.slice(dot).toLowerCase() : '';
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const submissionType =
      String(formData.get('submissionType') ?? 'quote').trim() ===
      'hire-consultation'
        ? 'hire-consultation'
        : 'quote';
    const fullName = String(formData.get('fullName') ?? '').trim();
    const companyName = String(formData.get('companyName') ?? '').trim().slice(0, 140);
    const phone = String(formData.get('phone') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const service = String(formData.get('service') ?? '').trim();
    const budget = String(formData.get('budget') ?? '').trim();
    const country = String(formData.get('country') ?? '').trim();
    const preferredContact = String(formData.get('preferredContact') ?? '')
      .trim()
      .slice(0, 60);
    const requirements = String(formData.get('requirements') ?? '').trim();
    const captchaToken = String(formData.get('captchaToken') ?? '').trim();
    const captchaInput = String(formData.get('captchaInput') ?? '').trim();

    if (fullName.length < 2 || fullName.length > 120) {
      return NextResponse.json(
        { error: 'Please enter your full name (2–120 characters).' },
        { status: 400 }
      );
    }

    const phoneDigits = phone.replace(/[^0-9]/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      return NextResponse.json(
        { error: 'Please provide a valid phone number with country code.' },
        { status: 400 }
      );
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email) || email.length > 180) {
      return NextResponse.json(
        { error: 'Please enter a valid business email address.' },
        { status: 400 }
      );
    }

    if (requirements.length < 10 || requirements.length > 4000) {
      return NextResponse.json(
        { error: 'Please describe your project details (minimum 10 characters).' },
        { status: 400 }
      );
    }

    const captchaResult = verifyAndConsumeCaptcha(captchaToken, captchaInput);
    if (!captchaResult.valid) {
      return NextResponse.json(
        { error: captchaResult.reason ?? 'Anti-spam verification failed.', captchaInvalid: true },
        { status: 422 }
      );
    }

    let attachmentName: string | null = null;
    let attachmentSize: number | null = null;
    const uploaded = formData.get('attachment');

    if (uploaded && uploaded instanceof File && uploaded.size > 0) {
      const ext = getExtension(uploaded.name);
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        return NextResponse.json(
          { error: 'Unsupported file type. Allowed formats: PDF, DOC, DOCX, ZIP, PNG, JPG.' },
          { status: 400 }
        );
      }

      if (uploaded.type && !ALLOWED_MIME_TYPES.has(uploaded.type)) {
        return NextResponse.json(
          { error: 'Invalid file content type detected.' },
          { status: 400 }
        );
      }

      if (uploaded.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: 'Attached file exceeds the 10MB size limit.' },
          { status: 400 }
        );
      }

      const bytes = await uploaded.arrayBuffer();
      if (bytes.byteLength > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: 'Attached file exceeds the 10MB size limit.' },
          { status: 400 }
        );
      }

      // Sanitize filename to plain basename metadata only
      attachmentName = uploaded.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
      attachmentSize = bytes.byteLength;
    }

    const referenceId = `SE-${new Date().getFullYear()}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;
    const submittedAt = new Date().toISOString();

    getEnquiryStore().push({
      referenceId,
      submissionType,
      fullName,
      companyName: companyName || undefined,
      phone,
      email,
      service: service || 'Not specified',
      budget: budget || 'Not specified',
      country: country || 'Not specified',
      preferredContact: preferredContact || undefined,
      requirements,
      attachmentName,
      attachmentSize,
      submittedAt,
    });

    return NextResponse.json(
      {
        success: true,
        referenceId,
        submittedAt,
        message: 'Your project enquiry has been logged by our solutions team.',
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to process enquiry payload. Please verify your fields and retry.' },
      { status: 400 }
    );
  }
}
