import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import type { LeadActivityRecord, LeadRecord } from '@/packages/shared-types/src/index';
import { publicLeadSchema } from '@/packages/shared-validation/src/index';
import { recordAuditLog, requirePermission } from '@/lib/server/auth';
import {
  apiError,
  apiOk,
  buildPrivateHeaders,
  handleApiError,
  paginateList,
  parseSafeJson,
} from '@/lib/server/api-helpers';
import {
  repoBulkDeleteLeads,
  repoBulkUpdateLeadsStatus,
  repoCreateManualLead,
  repoListLeads,
} from '@/lib/server/mongo-repo';
import { sanitizePlainText } from '@/lib/server/security';

function toCsvCell(val: unknown): string {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET(req: NextRequest) {
  try {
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

    const pageNum = Math.max(1, Number(sp.get('page') || 1) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(sp.get('limit') || 20) || 20));
    const isCsvExport = exportFormat === 'csv';

    const { filtered: items, allTotal, filteredTotal, statusCounts } = await repoListLeads({
      search,
      status,
      service,
      source,
      fromMs: from,
      toMs: to,
      page: isCsvExport ? undefined : pageNum,
      limit: isCsvExport ? undefined : limitNum,
      exportAll: isCsvExport,
    });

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
        headers: buildPrivateHeaders({
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="stackearn-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
        }),
      });
    }

    const usesPreSlicedDbPage = typeof filteredTotal === 'number' && items.length <= limitNum && filteredTotal >= items.length && (allTotal === 0 || filteredTotal !== items.length || pageNum === 1);
    const meta = usesPreSlicedDbPage
      ? {
          total: filteredTotal,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.max(1, Math.ceil(filteredTotal / limitNum)),
        }
      : paginateList(items, sp.get('page'), sp.get('limit'), 20).meta;
    const responseItems = usesPreSlicedDbPage
      ? items
      : paginateList(items, sp.get('page'), sp.get('limit'), 20).items;

    return NextResponse.json(
      {
        success: true,
        data: responseItems,
        meta,
        counts: {
          total: allTotal,
          ...statusCounts,
        },
      },
      { headers: buildPrivateHeaders() }
    );
  } catch (err) {
    return handleApiError(err, 'Unable to load leads.');
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requirePermission(req, 'leads:create');
    if (!auth.ok) return apiError(auth.error, auth.status);

    const body = await parseSafeJson<Record<string, unknown>>(req);
    if (!body.ok) return apiError(body.error, 400);

    if (body.data.bulkAction) {
      const updAuth = await requirePermission(req, 'leads:update');
      if (!updAuth.ok) return apiError(updAuth.error, updAuth.status);

      const ids = Array.isArray(body.data.ids) ? (body.data.ids as string[]) : [];
      const actionType = String(body.data.bulkAction);

      if (ids.length === 0) return apiError('Select at least one lead.', 400);

      if (actionType === 'delete') {
        const delAuth = await requirePermission(req, 'leads:delete');
        if (!delAuth.ok) return apiError(delAuth.error, delAuth.status);
        const deleted = await repoBulkDeleteLeads(ids);
        await recordAuditLog(req, auth.ctx.user, {
          action: 'LEADS_BULK_DELETE',
          resource: 'leads',
          details: `Deleted ${deleted} leads.`,
        });
        return apiOk({ deleted });
      }

      if (actionType === 'status' && typeof body.data.status === 'string') {
        const nextStatus = body.data.status as LeadRecord['status'];
        const updated = await repoBulkUpdateLeadsStatus(ids, nextStatus, {
          id: auth.ctx.user.id,
          name: auth.ctx.user.name,
        });
        await recordAuditLog(req, auth.ctx.user, {
          action: 'LEADS_BULK_STATUS',
          resource: 'leads',
          details: `Updated ${updated} leads to status "${nextStatus}".`,
        });
        return apiOk({ updated });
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

    await repoCreateManualLead(createdLead, activity);

    await recordAuditLog(req, auth.ctx.user, {
      action: 'LEAD_CREATED',
      resource: 'leads',
      resourceId: createdLead.id,
      details: `Created lead ${createdLead.leadId} (${createdLead.fullName})`,
    });

    return apiOk(createdLead, undefined, 201);
  } catch (err) {
    return handleApiError(err, 'Unable to save lead.');
  }
}

