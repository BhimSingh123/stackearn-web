import crypto from 'crypto';
import { NextRequest } from 'next/server';
import {
  leadNoteSchema,
  updateLeadSchema,
} from '@/packages/shared-validation/src/index';
import { recordAuditLog, requirePermission } from '@/lib/server/auth';
import { apiError, apiOk, parseSafeJson } from '@/lib/server/api-helpers';
import { mutateDb, readDb } from '@/lib/server/db';
import { sanitizePlainText } from '@/lib/server/security';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission(req, 'leads:read');
  if (!auth.ok) return apiError(auth.error, auth.status);

  const { id } = await params;
  const db = await readDb();
  const lead = db.leads.find((l) => l.id === id || l.leadId === id);
  if (!lead) return apiError('Lead not found.', 404);

  const notes = db.leadNotes
    .filter((n) => n.leadId === lead.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const activities = db.leadActivities
    .filter((a) => a.leadId === lead.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return apiOk({ lead, notes, activities });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const now = new Date().toISOString();
    let createdNote = null;

    const found = await mutateDb((draft) => {
      const lead = draft.leads.find((l) => l.id === id || l.leadId === id);
      if (!lead) return false;
      createdNote = {
        id: crypto.randomUUID(),
        leadId: lead.id,
        authorId: auth.ctx.user.id,
        authorName: auth.ctx.user.name,
        content: sanitizePlainText(parsedNote.data.content, 2000),
        createdAt: now,
      };
      draft.leadNotes.unshift(createdNote);
      draft.leadActivities.unshift({
        id: crypto.randomUUID(),
        leadId: lead.id,
        actorId: auth.ctx.user.id,
        actorName: auth.ctx.user.name,
        action: 'Note Added',
        details: createdNote.content.slice(0, 120),
        createdAt: now,
      });
      lead.updatedAt = now;
      return true;
    });

    if (!found) return apiError('Lead not found.', 404);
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

  const now = new Date().toISOString();
  let updatedLead = null;

  await mutateDb((draft) => {
    const lead = draft.leads.find((l) => l.id === id || l.leadId === id);
    if (!lead) return;

    const changes: string[] = [];
    if (parsed.data.status && parsed.data.status !== lead.status) {
      changes.push(`Status: ${lead.status} -> ${parsed.data.status}`);
      lead.status = parsed.data.status;
    }
    if (parsed.data.assignedToId !== undefined) {
      lead.assignedToId = parsed.data.assignedToId || undefined;
      if (parsed.data.assignedToId) {
        const assignee = draft.users.find((u) => u.id === parsed.data.assignedToId);
        lead.assignedToName = assignee?.name || parsed.data.assignedToName || '';
        changes.push(`Assigned to ${lead.assignedToName}`);
      } else {
        lead.assignedToName = undefined;
        changes.push('Unassigned lead');
      }
    }
    if (parsed.data.followUpDate !== undefined) {
      lead.followUpDate = parsed.data.followUpDate || undefined;
      changes.push(
        parsed.data.followUpDate
          ? `Follow-up set for ${parsed.data.followUpDate}`
          : 'Follow-up cleared'
      );
    }
    if (parsed.data.serviceRequired) lead.serviceRequired = parsed.data.serviceRequired;
    if (parsed.data.estimatedBudget) lead.estimatedBudget = parsed.data.estimatedBudget;
    if (parsed.data.country) lead.country = parsed.data.country;

    lead.updatedAt = now;
    updatedLead = { ...lead };

    if (changes.length > 0) {
      draft.leadActivities.unshift({
        id: crypto.randomUUID(),
        leadId: lead.id,
        actorId: auth.ctx.user.id,
        actorName: auth.ctx.user.name,
        action: 'Lead Updated',
        details: changes.join(' · '),
        createdAt: now,
      });
    }
  });

  if (!updatedLead) return apiError('Lead not found.', 404);
  await recordAuditLog(req, auth.ctx.user, {
    action: 'LEAD_UPDATED',
    resource: 'leads',
    resourceId: id,
    details: 'Updated lead fields.',
  });

  return apiOk(updatedLead);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requirePermission(req, 'leads:delete');
  if (!auth.ok) return apiError(auth.error, auth.status);

  const { id } = await params;
  const removed = await mutateDb((draft) => {
    const idx = draft.leads.findIndex((l) => l.id === id || l.leadId === id);
    if (idx === -1) return false;
    const removedId = draft.leads[idx].id;
    draft.leads.splice(idx, 1);
    draft.leadNotes = draft.leadNotes.filter((n) => n.leadId !== removedId);
    draft.leadActivities = draft.leadActivities.filter((a) => a.leadId !== removedId);
    return true;
  });

  if (!removed) return apiError('Lead not found.', 404);
  await recordAuditLog(req, auth.ctx.user, {
    action: 'LEAD_DELETED',
    resource: 'leads',
    resourceId: id,
    details: 'Deleted lead record.',
  });
  return apiOk({ deleted: true });
}
