'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  Eye,
  FileCode2,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  MessageSquareText,
  Plus,
  Settings,
  Users,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { LeadRecord } from '@/packages/shared-types/src/index';

interface AnalyticsData {
  range: string;
  kpis: {
    totalEnquiries: number;
    allTimeEnquiries: number;
    newEnquiries: number;
    qualifiedLeads: number;
    convertedLeads: number;
    conversionRate: number;
    totalProjects: number;
    publishedProjects: number;
    totalBlogPosts: number;
    publishedBlogs: number;
    publishedPages: number;
    totalServices: number;
    pageViews: number;
    whatsappClicks: number;
  };
  dailySeries: Array<{
    date: string;
    label: string;
    enquiries: number;
    converted: number;
    pageViews: number;
  }>;
  enquiriesByService: Array<{
    name: string;
    count: number;
    percentage: number;
  }>;
  recentEnquiries: LeadRecord[];
}

const SERVICE_COLORS = [
  '#1274C0',
  '#FF6C00',
  '#7C3AED',
  '#10B981',
  '#EC4899',
  '#94A3B8',
];

const STATUS_BADGE: Record<string, string> = {
  New: 'bg-sky-50 text-[#1274C0] border-sky-200',
  Contacted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Qualified: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Proposal Sent': 'bg-amber-50 text-amber-700 border-amber-200',
  Negotiation: 'bg-orange-50 text-[#FF6C00] border-orange-200',
  Won: 'bg-green-50 text-green-700 border-green-200',
  Lost: 'bg-red-50 text-red-700 border-red-200',
  Closed: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function AdminDashboardPage() {
  const { user, apiFetch } = useAdminAuth();
  const [range, setRange] = useState<'today' | '7d' | '30d' | '90d'>('30d');
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<AnalyticsData>(
      `/api/v1/analytics?range=${range}`
    );
    if (res.ok && res.data) {
      setData(res.data);
    }
    setLoading(false);
  }, [apiFetch, range]);

  useEffect(() => {
    if (user) void loadAnalytics();
  }, [user, loadAnalytics]);

  const series = data?.dailySeries || [];
  const maxVal = Math.max(
    4,
    ...series.map((d) => Math.max(d.enquiries, d.pageViews, d.converted))
  );

  const buildPolyline = (values: number[]) => {
    if (values.length === 0) return '';
    const w = 520;
    const h = 150;
    return values
      .map((v, i) => {
        const x =
          values.length === 1 ? w / 2 : (i / (values.length - 1)) * (w - 20) + 10;
        const y = h - 14 - (v / maxVal) * (h - 28);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  const kpis = data?.kpis;
  const serviceList = data?.enquiriesByService || [];

  // Donut gradient stops from real service percentages
  let accDeg = 0;
  const donutGradient =
    serviceList.length > 0
      ? `conic-gradient(${serviceList
          .map((item, idx) => {
            const start = accDeg;
            const span = (item.percentage / 100) * 360;
            accDeg += span;
            const color = SERVICE_COLORS[idx % SERVICE_COLORS.length];
            return `${color} ${start.toFixed(1)}deg ${accDeg.toFixed(1)}deg`;
          })
          .join(', ')})`
      : 'conic-gradient(#DCE7F5 0deg 360deg)';

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Real-time overview of StackEarn enquiries, portfolio, content & website traffic."
      requiredPermission="dashboard:view"
    >
      {/* Greeting + Date Filter */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#002060]">
            Welcome Back, {user?.name?.split(' ')[0] || 'Admin'}
          </h2>
          <p className="text-sm text-[#4C6285]">
            Live operational metrics from your StackEarn database.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7F5] bg-white px-3 py-1.5 shadow-xs">
          <Calendar className="h-4 w-4 text-[#1274C0]" />
          <select
            value={range}
            onChange={(e) =>
              setRange(e.target.value as 'today' | '7d' | '30d' | '90d')
            }
            className="bg-transparent text-xs font-semibold text-[#002060] focus:outline-none"
          >
            <option value="today">Today</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF5FE] text-[#1274C0]">
              <MessageSquareText className="h-5 w-5" />
            </span>
            <span className="text-xs font-bold text-[#FF6C00] tabular-nums">
              {kpis?.newEnquiries ?? 0} New
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold text-[#4C6285]">
            Total Enquiries ({range})
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold text-[#002060] tabular-nums">
            {loading ? '—' : kpis?.totalEnquiries ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-[#4C6285] tabular-nums">
            {kpis?.allTimeEnquiries ?? 0} all-time · {kpis?.conversionRate ?? 0}% won
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF4EB] text-[#FF6C00]">
              <FolderKanban className="h-5 w-5" />
            </span>
            <span className="text-xs font-semibold text-emerald-700 tabular-nums">
              {kpis?.publishedProjects ?? 0} Live
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold text-[#4C6285]">
            Total Projects
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold text-[#002060] tabular-nums">
            {loading ? '—' : kpis?.totalProjects ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-[#4C6285] tabular-nums">
            {kpis?.totalServices ?? 0} active services published
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3EEFF] text-[#7C3AED]">
              <FileCode2 className="h-5 w-5" />
            </span>
            <span className="text-xs font-semibold text-[#1274C0] tabular-nums">
              {kpis?.publishedBlogs ?? 0} Published
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold text-[#4C6285]">
            Total Blog Posts
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold text-[#002060] tabular-nums">
            {loading ? '—' : kpis?.totalBlogPosts ?? 0}
          </p>
          <p className="mt-1 text-[11px] text-[#4C6285] tabular-nums">
            {kpis?.publishedPages ?? 0} core CMS pages live
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Eye className="h-5 w-5" />
            </span>
            <span className="text-xs font-semibold text-emerald-700 tabular-nums">
              {kpis?.whatsappClicks ?? 0} WhatsApp
            </span>
          </div>
          <p className="mt-4 text-xs font-semibold text-[#4C6285]">
            Tracked Page Views ({range})
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold text-[#002060] tabular-nums">
            {loading ? '—' : (kpis?.pageViews ?? 0).toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-[#4C6285]">
            Live server-recorded website telemetry
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#002060]">
                Enquiries & Traffic Overview
              </h3>
              <p className="text-xs text-[#4C6285]">
                Daily database activity across enquiries and tracked views
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#002060]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#1274C0]" />
                Enquiries
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#4C6285]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF6C00]" />
                Page Views
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-[#EFF5FE] bg-[#F7FAFF] p-3">
            <svg viewBox="0 0 520 160" className="h-44 w-full">
              {[0.25, 0.5, 0.75].map((ratio) => (
                <line
                  key={ratio}
                  x1="10"
                  x2="510"
                  y1={150 * ratio}
                  y2={150 * ratio}
                  stroke="#DCE7F5"
                  strokeDasharray="4 4"
                />
              ))}
              {series.length > 0 && (
                <>
                  <polyline
                    fill="none"
                    stroke="#FF6C00"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={buildPolyline(series.map((s) => s.pageViews))}
                  />
                  <polyline
                    fill="none"
                    stroke="#1274C0"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={buildPolyline(series.map((s) => s.enquiries))}
                  />
                </>
              )}
            </svg>
            <div className="mt-1 flex justify-between px-2 text-[10px] font-medium text-[#4C6285]">
              <span>{series[0]?.label || ''}</span>
              <span>{series[Math.floor(series.length / 2)]?.label || ''}</span>
              <span>{series[series.length - 1]?.label || ''}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs lg:col-span-5">
          <h3 className="font-display text-base font-bold text-[#002060]">
            Enquiries by Service
          </h3>
          <p className="text-xs text-[#4C6285]">
            Breakdown of incoming leads by requested StackEarn service
          </p>

          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
            <div
              className="relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full"
              style={{ background: donutGradient }}
            >
              <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white shadow-inner">
                <span className="font-display text-2xl font-extrabold text-[#002060] tabular-nums">
                  {kpis?.totalEnquiries ?? 0}
                </span>
                <span className="text-[11px] font-semibold text-[#4C6285]">
                  Total
                </span>
              </div>
            </div>

            <div className="w-full space-y-2">
              {serviceList.length === 0 ? (
                <p className="text-xs text-[#4C6285]">
                  No enquiries recorded in this period yet.
                </p>
              ) : (
                serviceList.slice(0, 6).map((item, idx) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="flex items-center gap-2 truncate text-[#002060]">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            SERVICE_COLORS[idx % SERVICE_COLORS.length],
                        }}
                      />
                      <span className="truncate font-medium">{item.name}</span>
                    </span>
                    <span className="font-bold text-[#002060] tabular-nums">
                      {item.percentage}%
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Enquiries + Quick Actions */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#002060]">
              Recent Enquiries
            </h3>
            <Link
              href="/admin/leads"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#1274C0] hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCE7F5] text-[#4C6285]">
                  <th className="pb-2.5 font-semibold">Lead</th>
                  <th className="pb-2.5 font-semibold">Service</th>
                  <th className="pb-2.5 font-semibold">Date</th>
                  <th className="pb-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF5FE]">
                {(data?.recentEnquiries || []).length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-6 text-center text-xs text-[#4C6285]"
                    >
                      No enquiries submitted yet.
                    </td>
                  </tr>
                ) : (
                  (data?.recentEnquiries || []).map((lead) => (
                    <tr key={lead.id} className="hover:bg-[#F7FAFF]">
                      <td className="py-2.5 pr-3">
                        <Link
                          href={`/admin/leads/${lead.id}`}
                          className="font-bold text-[#002060] hover:text-[#1274C0]"
                        >
                          {lead.fullName}
                        </Link>
                        <p className="text-[11px] text-[#4C6285] tabular-nums">
                          {lead.leadId}
                        </p>
                      </td>
                      <td className="py-2.5 pr-3 text-[#4C6285]">
                        {lead.serviceRequired}
                      </td>
                      <td className="py-2.5 pr-3 text-[#4C6285] tabular-nums">
                        {new Date(lead.submittedAt).toLocaleDateString()}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            STATUS_BADGE[lead.status] ||
                            'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {lead.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs lg:col-span-5">
          <h3 className="mb-4 font-display text-base font-bold text-[#002060]">
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: 'Add Project',
                href: '/admin/projects/create',
                icon: Plus,
                tint: 'bg-[#EFF5FE] text-[#1274C0]',
              },
              {
                label: 'Add Service',
                href: '/admin/services',
                icon: Briefcase,
                tint: 'bg-[#FFF4EB] text-[#FF6C00]',
              },
              {
                label: 'Create Blog',
                href: '/admin/blogs/create',
                icon: FileCode2,
                tint: 'bg-[#F3EEFF] text-[#7C3AED]',
              },
              {
                label: 'Upload Media',
                href: '/admin/media',
                icon: ImageIcon,
                tint: 'bg-emerald-50 text-emerald-600',
              },
              {
                label: 'Edit Pages',
                href: '/admin/pages',
                icon: FileText,
                tint: 'bg-pink-50 text-pink-600',
              },
              {
                label: 'Manage Team',
                href: '/admin/team',
                icon: Users,
                tint: 'bg-[#EFF5FE] text-[#1274C0]',
              },
              {
                label: 'Testimonials',
                href: '/admin/testimonials',
                icon: Award,
                tint: 'bg-[#FFF4EB] text-[#FF6C00]',
              },
              {
                label: 'Site Settings',
                href: '/admin/settings',
                icon: Settings,
                tint: 'bg-slate-100 text-[#002060]',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex flex-col items-center justify-center gap-2 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] p-3.5 text-center transition-all hover:border-[#1274C0] hover:bg-white hover:shadow-xs"
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.tint}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-bold text-[#002060]">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
