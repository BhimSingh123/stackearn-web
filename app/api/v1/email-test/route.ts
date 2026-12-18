import { NextRequest } from 'next/server';
import { recordAuditLog, requirePermission } from '@/lib/server/auth';
import {
  apiError,
  apiOk,
  handleApiError,
  parseSafeJson,
} from '@/lib/server/api-helpers';
import { sendTestEmail } from '@/lib/server/email-service';

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission(req, 'email:manage');
    if (!auth.ok) return apiError(auth.error, auth.status);

    const body = await parseSafeJson<{ toEmail?: string }>(req);
    const targetEmail =
      (body.ok && body.data.toEmail?.trim()) || auth.ctx.user.email;

    const result = await sendTestEmail({
      toEmail: targetEmail,
      requestedBy: auth.ctx.user.email,
    });

    await recordAuditLog(req, auth.ctx.user, {
      action: 'EMAIL_TEST_TRIGGERED',
      resource: 'email_settings',
      details: `Test email (${result.provider}) to ${targetEmail}: ${result.status}${result.error ? ` — ${result.error}` : ''}`,
    });

    return apiOk({
      ...result,
      recipient: targetEmail,
    });
  } catch (err) {
    return handleApiError(err, 'Unable to run email test.');
  }
}
