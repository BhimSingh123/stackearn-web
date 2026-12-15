import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';
import { apiError, apiOk, parseSafeJson } from '@/lib/server/api-helpers';
import { mutateDb, readDb } from '@/lib/server/db';

export async function GET(req: NextRequest) {
  const ctx = await authenticateRequest(req);
  if (!ctx) return apiError('Authentication required.', 401);

  const db = await readDb();
  const unreadCount = db.notifications.filter((n) => !n.read).length;
  return apiOk({
    items: db.notifications.slice(0, 40),
    unreadCount,
  });
}

export async function PATCH(req: NextRequest) {
  const ctx = await authenticateRequest(req);
  if (!ctx) return apiError('Authentication required.', 401);

  const body = await parseSafeJson<{ id?: string; markAll?: boolean }>(req);
  if (!body.ok) return apiError(body.error, 400);

  await mutateDb((draft) => {
    if (body.data.markAll) {
      for (const n of draft.notifications) n.read = true;
    } else if (body.data.id) {
      const target = draft.notifications.find((n) => n.id === body.data.id);
      if (target) target.read = true;
    }
  });

  return apiOk({ updated: true });
}
