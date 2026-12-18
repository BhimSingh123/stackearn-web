import { NextRequest } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';
import {
  apiError,
  apiOk,
  handleApiError,
  parseSafeJson,
} from '@/lib/server/api-helpers';
import {
  repoListNotifications,
  repoMarkNotificationsRead,
} from '@/lib/server/mongo-repo';

export async function GET(req: NextRequest) {
  try {
    const ctx = await authenticateRequest(req);
    if (!ctx) return apiError('Authentication required.', 401);

    const data = await repoListNotifications();
    return apiOk(data);
  } catch (err) {
    return handleApiError(err, 'Unable to load notifications.');
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await authenticateRequest(req);
    if (!ctx) return apiError('Authentication required.', 401);

    const body = await parseSafeJson<{ id?: string; markAll?: boolean }>(req);
    if (!body.ok) return apiError(body.error, 400);

    await repoMarkNotificationsRead({
      id: body.data.id,
      markAll: body.data.markAll,
    });

    return apiOk({ updated: true });
  } catch (err) {
    return handleApiError(err, 'Unable to update notifications.');
  }
}
