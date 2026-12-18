import { NextRequest } from 'next/server';
import {
  leadNoteSchema,
  updateLeadSchema,
} from '@/packages/shared-validation/src/index';
import { recordAuditLog, requirePermission } from '@/lib/server/auth';
import {
  apiError,
  apiOk,
  handleApiError,
  parseSafeJson,
} from '@/lib/server/api-helpers';
import {
  repoAddLeadNote,
  repoDeleteLead,
  repoGetLeadDetail,
  repoUpdateLead,
} from '@/lib/server/mongo-repo';
import { sanitizePlainText } from '@/lib/server/security';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requirePermission(req, 'leads:read');
    if (!auth.ok) return apiError(auth.error, auth.status);

    const { id } = await params;
    const detail = await repoGetLeadDetail(id);
    if (!detail) return apiError('Lead not found.', 404);
    return apiOk(detail);
  } catch (err) {
    return handleApiError(err, 'Unable to load lead details.');
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requirePermission(req, 'leads:update');
    if (!auth.ok) return apiError(auth.error, auth.status);

    const { id } = await params;
    const body = await parseSafeJson<Record<string, unknown>>(req);
    if (!body.ok) return apiError(body.error, 400);

    if (typeof body.data.note === 'string') {
      const parsedNote = leadNoteSchema.safeParse({ content: body.data.note });
      if (!parsedNote.success) {
        return apiError(parsedNote.error.issues[0]?.message || 'Invalid note.', 400);
      }

      const createdNote = await repoAddLeadNote(
        id,
        { id: auth.ctx.user.id, name: auth.ctx.user.name },
        sanitizePlainText(parsedNote.data.content, 2000)
      );

      await recordAuditLog(req, auth.ctx.user, {
        action: 'LEAD_NOTE_ADDED',
        resource: 'leads',
        resourceId: id,
        details: 'Added internal note to lead.',
      });
      return apiOk(createdNote);
    }

    const parsed = updateLeadSchema.safeParse(body.data);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message || 'Invalid lead update.', 400);
    }

    const updatedLead = await repoUpdateLead(id, parsed.data, {
      id: auth.ctx.user.id,
      name: auth.ctx.user.name,
    });

    await recordAuditLog(req, auth.ctx.user, {
      action: 'LEAD_UPDATED',
      resource: 'leads',
      resourceId: id,
      details: 'Updated lead fields.',
    });

    return apiOk(updatedLead);
  } catch (err) {
    return handleApiError(err, 'Unable to update lead.');
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requirePermission(req, 'leads:delete');
    if (!auth.ok) return apiError(auth.error, auth.status);

    const { id } = await params;
    const removed = await repoDeleteLead(id);
    if (!removed) return apiError('Lead not found.', 404);
    await recordAuditLog(req, auth.ctx.user, {
      action: 'LEAD_DELETED',
      resource: 'leads',
      resourceId: id,
      details: 'Deleted lead record.',
    });
    return apiOk({ deleted: true });
  } catch (err) {
    return handleApiError(err, 'Unable to delete lead.');
  }
}

