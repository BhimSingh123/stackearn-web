import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { NextRequest } from 'next/server';
import type { MediaAssetRecord } from '@/packages/shared-types/src/index';
import { recordAuditLog, requirePermission } from '@/lib/server/auth';
import {
  apiError,
  apiOk,
  handleApiError,
  paginateList,
} from '@/lib/server/api-helpers';
import {
  DatabaseConfigurationError,
  DatabaseUnavailableError,
} from '@/lib/server/mongo-connection';
import {
  repoCreateMedia,
  repoGetSecurityAndForms,
  repoListMedia,
} from '@/lib/server/mongo-repo';
import {
  isAllowedUpload,
  resolveSafeUploadPath,
  sanitizePlainText,
} from '@/lib/server/security';

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');

export async function GET(req: NextRequest) {
  try {
    const auth = await requirePermission(req, 'media:read');
    if (!auth.ok) return apiError(auth.error, auth.status);

    const sp = req.nextUrl.searchParams;
    const mediaType = (sp.get('type') || 'all').toLowerCase();
    const search = (sp.get('search') || '').trim().toLowerCase();

    const items = await repoListMedia({ mediaType, search });
    const paged = paginateList(items, sp.get('page'), sp.get('limit'), 36);
    return apiOk(paged.items, paged.meta);
  } catch (err) {
    return handleApiError(err, 'Unable to load media assets.');
  }
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission(req, 'media:upload');
  if (!auth.ok) return apiError(auth.error, auth.status);

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const altText = sanitizePlainText(String(formData.get('altText') || ''), 240);

    if (!file || !(file instanceof File) || file.size === 0) {
      return apiError('Please select a file to upload.', 400);
    }

    const { siteSettings } = await repoGetSecurityAndForms();
    const maxMb = siteSettings.securitySettings.maxUploadMb || 10;
    const bytes = Buffer.from(await file.arrayBuffer());
    const check = isAllowedUpload(file.name, file.type, bytes.byteLength, maxMb);

    if (!check.ok || !check.mediaType) {
      return apiError(check.error || 'Invalid file.', 400);
    }

    const safeBase = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
    const storedName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${safeBase}`;
    const targetPath = resolveSafeUploadPath(UPLOADS_DIR, storedName);
    if (!targetPath) {
      return apiError('Invalid upload filename.', 400);
    }

    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    await fs.writeFile(targetPath, bytes);

    const record: MediaAssetRecord = {
      id: crypto.randomUUID(),
      filename: path.basename(targetPath),
      originalName: safeBase,
      url: `/uploads/${path.basename(targetPath)}`,
      mimeType: file.type || 'application/octet-stream',
      sizeBytes: bytes.byteLength,
      mediaType: check.mediaType,
      altText: altText || safeBase,
      uploadedBy: auth.ctx.user.name,
      createdAt: new Date().toISOString(),
    };

    try {
      await repoCreateMedia(record);
    } catch (dbErr) {
      await fs.unlink(targetPath).catch(() => {});
      throw dbErr;
    }

    await recordAuditLog(req, auth.ctx.user, {
      action: 'MEDIA_UPLOADED',
      resource: 'media',
      resourceId: record.id,
      details: `Uploaded ${record.filename} (${record.mimeType})`,
    });

    return apiOk(record, undefined, 201);
  } catch (err) {
    if (
      err instanceof DatabaseConfigurationError ||
      err instanceof DatabaseUnavailableError
    ) {
      return handleApiError(err);
    }
    return apiError('Unable to upload file. Verify file size and type.', 400);
  }
}
