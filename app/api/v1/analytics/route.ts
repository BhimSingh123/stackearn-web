import { NextRequest } from 'next/server';
import { LEAD_STATUSES } from '@/packages/shared-constants/src/index';
import { requirePermission } from '@/lib/server/auth';
import { apiError, apiOk, handleApiError } from '@/lib/server/api-helpers';
import { repoGetAnalyticsCollections } from '@/lib/server/mongo-repo';

export async function GET(req: NextRequest) {
  try {
    const auth = await requirePermission(req, 'analytics:view');
    if (!auth.ok) return apiError(auth.error, auth.status);

    const sp = req.nextUrl.searchParams;
    const range = sp.get('range') || '30d';
    const now = Date.now();
    let fromMs = now - 30 * 86400000;
    let toMs = now;

    if (range === 'today') {
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      fromMs = startOfToday.getTime();
    } else if (range === '7d') {
      fromMs = now - 7 * 86400000;
    } else if (range === '90d') {
      fromMs = now - 90 * 86400000;
    } else if (range === 'custom') {
      const f = sp.get('from') ? new Date(sp.get('from')!).getTime() : fromMs;
      const t = sp.get('to') ? new Date(sp.get('to')!).getTime() + 86400000 : now;
      if (!Number.isNaN(f)) fromMs = f;
      if (!Number.isNaN(t)) toMs = t;
    }

    const data = await repoGetAnalyticsCollections();
    const leadsInRange = data.leads.filter((l) => {
      const t = new Date(l.submittedAt).getTime();
      return t >= fromMs && t <= toMs;
    });

    const eventsInRange = data.analyticsEvents.filter((ev) => {
      const t = new Date(ev.createdAt).getTime();
      return t >= fromMs && t <= toMs;
    });

    const pageViewEvents = eventsInRange.filter((e) => e.eventType === 'page_view');
    const whatsappClicks = eventsInRange.filter(
      (e) => e.eventType === 'whatsapp_click'
    ).length;

    const newLeads = leadsInRange.filter((l) => l.status === 'New').length;
    const contactedLeads = leadsInRange.filter((l) => l.status === 'Contacted').length;
    const qualifiedLeads = leadsInRange.filter((l) =>
      ['Qualified', 'Proposal Sent', 'Negotiation'].includes(l.status)
    ).length;
    const convertedLeads = leadsInRange.filter((l) => l.status === 'Won').length;
    const lostLeads = leadsInRange.filter((l) => l.status === 'Lost').length;
    const closedLeads = leadsInRange.filter((l) => l.status === 'Closed').length;
    const conversionRate =
      leadsInRange.length > 0
        ? Number(((convertedLeads / leadsInRange.length) * 100).toFixed(1))
        : 0;

    const leadStatusBreakdown = LEAD_STATUSES.reduce<Record<string, number>>(
      (acc, status) => {
        acc[status] = leadsInRange.filter((l) => l.status === status).length;
        return acc;
      },
      {}
    );

    const dayCount = Math.min(30, Math.max(7, Math.ceil((toMs - fromMs) / 86400000)));
    const dailySeries: Array<{
      date: string;
      label: string;
      enquiries: number;
      converted: number;
      pageViews: number;
    }> = [];

    for (let i = dayCount - 1; i >= 0; i--) {
      const d = new Date(toMs - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const dayLeads = leadsInRange.filter((l) => l.submittedAt.startsWith(key));
      const dayViews = pageViewEvents.filter((e) => e.createdAt.startsWith(key));
      dailySeries.push({
        date: key,
        label,
        enquiries: dayLeads.length,
        converted: dayLeads.filter((l) => l.status === 'Won').length,
        pageViews: dayViews.length,
      });
    }

    const serviceMap = new Map<string, number>();
    for (const lead of leadsInRange) {
      const name = lead.serviceRequired || 'Other Services';
      serviceMap.set(name, (serviceMap.get(name) || 0) + 1);
    }
    const enquiriesByService = Array.from(serviceMap.entries())
      .map(([name, count]) => ({
        name,
        count,
        percentage:
          leadsInRange.length > 0
            ? Math.round((count / leadsInRange.length) * 100)
            : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const pageMap = new Map<string, number>();
    const sourceMap = new Map<string, number>();
    for (const ev of pageViewEvents) {
      pageMap.set(ev.path, (pageMap.get(ev.path) || 0) + 1);
      const src = ev.utmSource || ev.source || 'Direct';
      sourceMap.set(src, (sourceMap.get(src) || 0) + 1);
    }

    const popularPages = Array.from(pageMap.entries())
      .map(([path, views]) => ({ path, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 8);

    const trafficSources = Array.from(sourceMap.entries())
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const sortedRecentEnquiries = [...data.leads]
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
      .slice(0, 8);

    const publishedServices = data.services.filter((s) => s.status === 'published').length;

    return apiOk({
      range,
      kpis: {
        totalEnquiries: leadsInRange.length,
        allTimeEnquiries: data.leads.length,
        newEnquiries: newLeads,
        contactedLeads,
        qualifiedLeads,
        convertedLeads,
        lostLeads,
        closedLeads,
        conversionRate,
        totalProjects: data.projects.length,
        publishedProjects: data.projects.filter((p) => p.status === 'published').length,
        totalServices: publishedServices,
        totalServicesAll: data.services.length,
        publishedServices,
        totalBlogPosts: data.blogs.length,
        publishedBlogs: data.blogs.filter((b) => b.status === 'published').length,
        totalPages: data.pages.length,
        publishedPages: data.pages.filter((p) => p.status === 'published').length,
        totalUsers: data.usersCount,
        totalMedia: data.mediaCount,
        pageViews: pageViewEvents.length,
        whatsappClicks,
        externalGaConfigured: Boolean(data.googleAnalyticsId),
      },
      leadStatusBreakdown,
      dailySeries,
      enquiriesByService,
      popularPages,
      trafficSources,
      recentEnquiries: sortedRecentEnquiries,
    });
  } catch (err) {
    return handleApiError(err, 'Unable to load analytics.');
  }
}
