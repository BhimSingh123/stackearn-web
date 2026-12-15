import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { NextRequest } from 'next/server';
import type { MediaAssetRecord } from '@/packages/shared-types/src/index';
import { recordAuditLog, requirePermission } from '@/lib/server/auth';
import { apiError, apiOk, paginateList } from '@/lib/server/api-helpers';
import { mutateDb, readDb } from '@/lib/server/db';
import {
  isAllowedUpload,
  resolveSafeUploadPath,
  sanitizePlainText,
} from '@/lib/server/security';

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');

export async function GET(req: NextRequest) {
  const auth = await requirePermission(req, 'media:read');
  if (!auth.ok) return apiError(auth.error, auth.status);

  const sp = req.nextUrl.searchParams;
  const mediaType = (sp.get('type') || 'all').toLowerCase();
  const search = (sp.get('search') || '').trim().toLowerCase();

  const db = await readDb();
  let items = [...db.media];
  if (mediaType !== 'all') {
    items = items.filter((m) => m.mediaType === mediaType);
  }
  if (search) {
    items = items.filter(
      (m) =>
        m.filename.toLowerCase().includes(search) ||
        (m.altText || '').toLowerCase().includes(search)
    );
  }

  const paged = paginateList(items, sp.get('page'), sp.get('limit'), 36);
  return apiOk(paged.items, paged.meta);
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

    const db = await readDb();
    const maxMb = db.siteSettings.securitySettings.maxUploadMb || 10;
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

    await mutateDb((draft) => {
      draft.media.unshift(record);
    });

    await recordAuditLog(req, auth.ctx.user, {
      action: 'MEDIA_UPLOADED',
      resource: 'media',
      resourceId: record.id,
      details: `Uploaded ${record.filename} (${record.mimeType})`,
    });

    return apiOk(record, undefined, 201);
  } catch {
    return apiError('Unable to upload file. Verify file size and type.', 400);
  }
}
