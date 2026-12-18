import fs from 'fs/promises';
import path from 'path';
import { NextRequest } from 'next/server';
import { recordAuditLog, requirePermission } from '@/lib/server/auth';
import { apiError, apiOk, handleApiError } from '@/lib/server/api-helpers';
import { repoDeleteMedia } from '@/lib/server/mongo-repo';
import { resolveSafeUploadPath } from '@/lib/server/security';

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requirePermission(req, 'media:delete');
    if (!auth.ok) return apiError(auth.error, auth.status);

    const { id } = await params;
    const { found, url: removedUrl } = await repoDeleteMedia(id);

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
  } catch (err) {
    return handleApiError(err, 'Unable to delete media asset.');
  }
}
