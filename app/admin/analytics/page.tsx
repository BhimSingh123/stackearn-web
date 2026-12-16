'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Calendar,
  ExternalLink,
  MessageCircle,
  TrendingUp,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

interface AnalyticsPayload {
  range: string;
  kpis: {
    totalEnquiries: number;
    newEnquiries: number;
    qualifiedLeads: number;
    convertedLeads: number;
    conversionRate: number;
    pageViews: number;
    whatsappClicks: number;
    externalGaConfigured: boolean;
  };
  dailySeries: Array<{
    date: string;
    label: string;
    enquiries: number;
    converted: number;
    pageViews: number;
  }>;
  popularPages: Array<{ path: string; views: number }>;
  trafficSources: Array<{ source: string; count: number }>;
  enquiriesByService: Array<{ name: string; count: number; percentage: number }>;
}

export default function AdminAnalyticsPage() {
  const { apiFetch } = useAdminAuth();
  const [range, setRange] = useState<'today' | '7d' | '30d' | '90d' | 'custom'>(
    '30d'
  );
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ range });
    if (range === 'custom') {
      if (fromDate) params.set('from', fromDate);
      if (toDate) params.set('to', toDate);
    }
    const res = await apiFetch<AnalyticsPayload>(
      `/api/v1/analytics?${params.toString()}`
    );
    if (res.ok && res.data) setData(res.data);
    setLoading(false);
  }, [apiFetch, range, fromDate, toDate]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadAnalytics();
    });
    return () => {
      active = false;
    };
  }, [loadAnalytics]);

  const kpis = data?.kpis;

  return (
    <AdminShell
      title="Analytics & Conversion Funnel"
      subtitle="Live database-recorded website page views, WhatsApp clicks, UTM attribution, and lead conversions."
      requiredPermission="analytics:view"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7F5] bg-white px-3 py-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#1274C0]" />
            <select
              value={range}
              onChange={(e) =>
                setRange(
                  e.target.value as 'today' | '7d' | '30d' | '90d' | 'custom'
                )
              }
              className="bg-transparent text-xs font-semibold text-[#002060] focus:outline-none"
            >
              <option value="today">Today</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>
          {range === 'custom' && (
            <div className="flex items-center gap-1.5 text-xs">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                aria-label="Analytics start date"
                className="h-8 rounded-xl border border-[#DCE7F5] bg-white px-2 text-xs text-[#002060]"
              />
              <span className="text-[#4C6285]">to</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                aria-label="Analytics end date"
                className="h-8 rounded-xl border border-[#DCE7F5] bg-white px-2 text-xs text-[#002060]"
              />
            </div>
          )}
        </div>
      }
    >
      {!loading && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1274C0]/30 bg-[#EFF5FE] px-4 py-3 text-xs text-[#002060]">
          <div>
            <strong>First-Party Telemetry Active:</strong> Showing live page
            views, WhatsApp clicks, and lead conversions stored in your StackEarn
            database.
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              kpis?.externalGaConfigured
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-800'
            }`}
          >
            {kpis?.externalGaConfigured
              ? 'GA4 External Analytics: Configured'
              : 'GA4 External Analytics: Not configured'}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4C6285]">
            <span>Tracked Page Views</span>
            <Activity className="h-4 w-4 text-[#1274C0]" />
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#002060] tabular-nums">
            {loading ? '—' : (kpis?.pageViews ?? 0).toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4C6285]">
            <span>Enquiries Submitted</span>
            <BarChart3 className="h-4 w-4 text-[#FF6C00]" />
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#002060] tabular-nums">
            {loading ? '—' : kpis?.totalEnquiries ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4C6285]">
            <span>WhatsApp CTA Clicks</span>
            <MessageCircle className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#002060] tabular-nums">
            {loading ? '—' : kpis?.whatsappClicks ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4C6285]">
            <span>Lead Won Rate</span>
            <TrendingUp className="h-4 w-4 text-[#7C3AED]" />
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#002060] tabular-nums">
            {loading ? '—' : `${kpis?.conversionRate ?? 0}%`}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-xs">
          <h3 className="mb-4 font-display text-base font-bold text-[#002060]">
            Top Visited Pages
          </h3>
          {(data?.popularPages || []).length === 0 ? (
            <p className="text-xs text-[#4C6285]">
              No public page views recorded yet for this date window.
            </p>
          ) : (
            <div className="space-y-2.5 text-xs">
              {data!.popularPages.map((p) => (
                <div
                  key={p.path}
                  className="flex items-center justify-between rounded-xl border border-[#EFF5FE] bg-[#F7FAFF] px-3.5 py-2.5"
                >
                  <a
                    href={p.path}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#002060] hover:text-[#1274C0]"
                  >
                    <span>{p.path}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <span className="font-bold text-[#1274C0] tabular-nums">
                    {p.views} views
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-xs">
          <h3 className="mb-4 font-display text-base font-bold text-[#002060]">
            Traffic Sources & UTM Channels
          </h3>
          {(data?.trafficSources || []).length === 0 ? (
            <p className="text-xs text-[#4C6285]">
              No source attribution recorded yet.
            </p>
          ) : (
            <div className="space-y-2.5 text-xs">
              {data!.trafficSources.map((s) => (
                <div
                  key={s.source}
                  className="flex items-center justify-between rounded-xl border border-[#EFF5FE] bg-[#F7FAFF] px-3.5 py-2.5"
                >
                  <span className="font-semibold text-[#002060]">
                    {s.source}
                  </span>
                  <span className="font-bold text-[#FF6C00] tabular-nums">
                    {s.count} visits
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
