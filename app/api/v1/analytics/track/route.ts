import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { apiError, apiOk, parseSafeJson } from '@/lib/server/api-helpers';
import { mutateDb } from '@/lib/server/db';
import { sanitizePlainText } from '@/lib/server/security';

const ALLOWED_EVENTS = new Set([
  'page_view',
  'whatsapp_click',
  'form_view',
  'cta_click',
]);

export async function POST(req: NextRequest) {
  const body = await parseSafeJson<{
    eventType?: string;
    path?: string;
    source?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
  }>(req);

  if (!body.ok) return apiError(body.error, 400);

  const eventType = String(body.data.eventType || 'page_view');
  if (!ALLOWED_EVENTS.has(eventType)) {
    return apiError('Unsupported analytics event.', 400);
  }

  const eventPath = sanitizePlainText(String(body.data.path || '/'), 300);
  if (eventPath.startsWith('/admin')) {
    return apiOk({ tracked: false });
  }

  const now = new Date().toISOString();
  await mutateDb((draft) => {
    draft.analyticsEvents.unshift({
      id: crypto.randomUUID(),
      eventType: eventType as
        | 'page_view'
        | 'whatsapp_click'
        | 'form_view'
        | 'cta_click',
      path: eventPath,
      source: sanitizePlainText(String(body.data.source || 'direct'), 120),
      utmSource: sanitizePlainText(String(body.data.utmSource || ''), 120),
      utmMedium: sanitizePlainText(String(body.data.utmMedium || ''), 120),
      utmCampaign: sanitizePlainText(String(body.data.utmCampaign || ''), 120),
      createdAt: now,
    });
    if (draft.analyticsEvents.length > 5000) {
      draft.analyticsEvents = draft.analyticsEvents.slice(0, 5000);
    }
  });

  return apiOk({ tracked: true }, undefined, 201);
}
