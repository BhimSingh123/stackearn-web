import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import type { LeadActivityRecord, LeadRecord } from '@/packages/shared-types/src/index';
import { LEAD_STATUSES } from '@/packages/shared-constants/src/index';
import { publicLeadSchema } from '@/packages/shared-validation/src/index';
import { recordAuditLog, requirePermission } from '@/lib/server/auth';
import {
  apiError,
  apiOk,
  paginateList,
  parseSafeJson,
} from '@/lib/server/api-helpers';
import { mutateDb, readDb } from '@/lib/server/db';
import { sanitizePlainText } from '@/lib/server/security';

function toCsvCell(val: unknown): string {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET(req: NextRequest) {
  const auth = await requirePermission(req, 'leads:read');
  if (!auth.ok) return apiError(auth.error, auth.status);

  const sp = req.nextUrl.searchParams;
  const search = (sp.get('search') || '').trim().toLowerCase();
  const status = (sp.get('status') || '').trim();
  const service = (sp.get('service') || '').trim().toLowerCase();
  const source = (sp.get('source') || '').trim().toLowerCase();
  const from = sp.get('from') ? new Date(sp.get('from')!).getTime() : null;
  const to = sp.get('to') ? new Date(sp.get('to')!).getTime() : null;
  const exportFormat = sp.get('export');

  const db = await readDb();
  let items = [...db.leads];

  if (search) {
    items = items.filter(
      (l) =>
        l.fullName.toLowerCase().includes(search) ||
        l.email.toLowerCase().includes(search) ||
        l.phone.toLowerCase().includes(search) ||
        l.leadId.toLowerCase().includes(search) ||
        l.serviceRequired.toLowerCase().includes(search)
    );
  }
  if (status && status !== 'All') {
    items = items.filter((l) => l.status === status);
  }
  if (service && service !== 'all') {
    items = items.filter((l) => l.serviceRequired.toLowerCase().includes(service));
  }
  if (source && source !== 'all') {
    items = items.filter((l) => l.leadSource.toLowerCase() === source);
  }
  if (from && !Number.isNaN(from)) {
    items = items.filter((l) => new Date(l.submittedAt).getTime() >= from);
  }
  if (to && !Number.isNaN(to)) {
    items = items.filter((l) => new Date(l.submittedAt).getTime() <= to + 86400000);
  }

  if (exportFormat === 'csv') {
    const expAuth = await requirePermission(req, 'leads:export');
    if (!expAuth.ok) return apiError(expAuth.error, expAuth.status);

    const headers = [
      'Lead ID',
      'Full Name',
      'Email',
      'Phone',
      'Country',
      'Service',
      'Budget',
      'Source',
      'Status',
      'Assigned To',
      'Submitted At',
      'Landing Page',
      'UTM Source',
      'UTM Medium',
      'UTM Campaign',
      'GCLID',
      'Details',
    ];
    const rows = items.map((l) =>
      [
        l.leadId,
        l.fullName,
        l.email,
        l.phone,
        l.country,
        l.serviceRequired,
        l.estimatedBudget,
        l.leadSource,
        l.status,
        l.assignedToName || '',
        l.submittedAt,
        l.landingPageUrl,
        l.utmSource || '',
        l.utmMedium || '',
        l.utmCampaign || '',
        l.gclid || '',
        l.projectDetails,
      ]
        .map(toCsvCell)
        .join(',')
    );

    const csv = [headers.map(toCsvCell).join(','), ...rows].join('\n');
    await recordAuditLog(req, auth.ctx.user, {
      action: 'LEADS_EXPORT_CSV',
      resource: 'leads',
      details: `Exported ${items.length} lead records as CSV.`,
    });

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="stackearn-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  const paged = paginateList(items, sp.get('page'), sp.get('limit'), 20);
  const statusCounts = LEAD_STATUSES.reduce<Record<string, number>>((acc, st) => {
    acc[st] = db.leads.filter((l) => l.status === st).length;
    return acc;
  }, {});

  return NextResponse.json({
    success: true,
    data: paged.items,
    meta: paged.meta,
    counts: {
      total: db.leads.length,
      ...statusCounts,
    },
  });
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission(req, 'leads:create');
  if (!auth.ok) return apiError(auth.error, auth.status);

  const body = await parseSafeJson<Record<string, unknown>>(req);
  if (!body.ok) return apiError(body.error, 400);

  if (body.data.bulkAction) {
    const updAuth = await requirePermission(req, 'leads:update');
    if (!updAuth.ok) return apiError(updAuth.error, updAuth.status);

    const ids = Array.isArray(body.data.ids) ? (body.data.ids as string[]) : [];
    const actionType = String(body.data.bulkAction);
    const now = new Date().toISOString();

    if (ids.length === 0) return apiError('Select at least one lead.', 400);

    if (actionType === 'delete') {
      const delAuth = await requirePermission(req, 'leads:delete');
      if (!delAuth.ok) return apiError(delAuth.error, delAuth.status);
      await mutateDb((draft) => {
        draft.leads = draft.leads.filter((l) => !ids.includes(l.id));
      });
      await recordAuditLog(req, auth.ctx.user, {
        action: 'LEADS_BULK_DELETE',
        resource: 'leads',
        details: `Deleted ${ids.length} leads.`,
      });
      return apiOk({ deleted: ids.length });
    }

    if (actionType === 'status' && typeof body.data.status === 'string') {
      const nextStatus = body.data.status as LeadRecord['status'];
      await mutateDb((draft) => {
        for (const l of draft.leads) {
          if (ids.includes(l.id)) {
            l.status = nextStatus;
            l.updatedAt = now;
            draft.leadActivities.unshift({
              id: crypto.randomUUID(),
              leadId: l.id,
              actorId: auth.ctx.user.id,
              actorName: auth.ctx.user.name,
              action: 'Status Updated',
              details: `Bulk updated status to ${nextStatus}`,
              createdAt: now,
            });
          }
        }
      });
      await recordAuditLog(req, auth.ctx.user, {
        action: 'LEADS_BULK_STATUS',
        resource: 'leads',
        details: `Updated ${ids.length} leads to status "${nextStatus}".`,
      });
      return apiOk({ updated: ids.length });
    }

    return apiError('Unsupported bulk action.', 400);
  }

  const parsed = publicLeadSchema.safeParse({
    ...body.data,
    leadSource: body.data.leadSource || 'manual-admin',
  });
  if (!parsed.success) {
    return apiError(
      parsed.error.issues[0]?.message || 'Invalid lead fields.',
      400
    );
  }

  const now = new Date().toISOString();
  const leadId = `SE-${new Date().getFullYear()}-${crypto
    .randomBytes(3)
    .toString('hex')
    .toUpperCase()}`;

  const createdLead: LeadRecord = {
    id: crypto.randomUUID(),
    leadId,
    fullName: sanitizePlainText(parsed.data.fullName, 120),
    companyName: sanitizePlainText(parsed.data.companyName, 140),
    email: parsed.data.email.toLowerCase(),
    phone: sanitizePlainText(parsed.data.phone, 40),
    country: sanitizePlainText(parsed.data.country || 'India', 100),
    serviceRequired: sanitizePlainText(parsed.data.serviceRequired, 140),
    estimatedBudget: sanitizePlainText(parsed.data.estimatedBudget, 100),
    preferredContact: sanitizePlainText(parsed.data.preferredContact, 60),
    projectDetails: sanitizePlainText(parsed.data.projectDetails, 4000),
    attachments: [],
    leadSource: sanitizePlainText(parsed.data.leadSource || 'manual-admin', 80),
    landingPageUrl: sanitizePlainText(parsed.data.landingPageUrl || '/admin/leads', 500),
    utmSource: parsed.data.utmSource,
    utmMedium: parsed.data.utmMedium,
    utmCampaign: parsed.data.utmCampaign,
    gclid: parsed.data.gclid,
    status: 'New',
    submittedAt: now,
    updatedAt: now,
  };

  const activity: LeadActivityRecord = {
    id: crypto.randomUUID(),
    leadId: createdLead.id,
    actorId: auth.ctx.user.id,
    actorName: auth.ctx.user.name,
    action: 'Lead Created Manually',
    details: `Logged by ${auth.ctx.user.name}`,
    createdAt: now,
  };

  await mutateDb((draft) => {
    draft.leads.unshift(createdLead);
    draft.leadActivities.unshift(activity);
  });

  await recordAuditLog(req, auth.ctx.user, {
    action: 'LEAD_CREATED',
    resource: 'leads',
    resourceId: createdLead.id,
    details: `Created lead ${createdLead.leadId} (${createdLead.fullName})`,
  });

  return apiOk(createdLead, undefined, 201);
}
