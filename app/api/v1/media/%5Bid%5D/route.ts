import fs from 'fs/promises';
import path from 'path';
import { NextRequest } from 'next/server';
import { recordAuditLog, requirePermission } from '@/lib/server/auth';
import { apiError, apiOk } from '@/lib/server/api-helpers';
import { mutateDb } from '@/lib/server/db';
import { resolveSafeUploadPath } from '@/lib/server/security';

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission(req, 'media:delete');
  if (!auth.ok) return apiError(auth.error, auth.status);

  const { id } = await params;
  let removedUrl = '';

  const found = await mutateDb((draft) => {
    const idx = draft.media.findIndex((m) => m.id === id);
    if (idx === -1) return false;
    removedUrl = draft.media[idx].url;
    draft.media.splice(idx, 1);
    return true;
  });

  if (!found) return apiError('Media asset not found.', 404);

  if (removedUrl.startsWith('/uploads/')) {
    const target = resolveSafeUploadPath(
      UPLOADS_DIR,
      removedUrl.replace('/uploads/', '')
    );
    if (target) {
      await fs.unlink(target).catch(() => {});
    }
  }

  await recordAuditLog(req, auth.ctx.user, {
    action: 'MEDIA_DELETED',
    resource: 'media',
    resourceId: id,
    details: `Deleted media asset (${removedUrl})`,
  });

  return apiOk({ deleted: true });
}
