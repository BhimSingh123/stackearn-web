'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Download,
  Eye,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import {
  LEAD_SOURCES,
  LEAD_STATUSES,
  type LeadStatus,
} from '@/packages/shared-constants/src/index';
import type { LeadRecord } from '@/packages/shared-types/src/index';

const STATUS_STYLE: Record<string, string> = {
  New: 'bg-sky-50 text-[#1274C0] border-sky-200',
  Contacted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Qualified: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Proposal Sent': 'bg-amber-50 text-amber-700 border-amber-200',
  Negotiation: 'bg-orange-50 text-[#FF6C00] border-orange-200',
  Won: 'bg-green-50 text-green-700 border-green-200',
  Lost: 'bg-red-50 text-red-700 border-red-200',
  Closed: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function AdminLeadsPage() {
  const { apiFetch, hasPermission, token } = useAdminAuth();
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [serviceFilter, setServiceFilter] = useState<string>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<LeadStatus>('Contacted');
  const [feedback, setFeedback] = useState('');
  const [confirmTarget, setConfirmTarget] = useState<
    | { mode: 'single'; lead: LeadRecord }
    | { mode: 'bulk'; count: number }
    | null
  >(null);
  const [deleting, setDeleting] = useState(false);

  // Manual Lead Modal
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    country: 'India',
    serviceRequired: 'Website Development',
    estimatedBudget: '₹25,000 - ₹75,000',
    projectDetails: '',
  });
  const [saving, setSaving] = useState(false);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', '20');
    if (statusFilter !== 'All') params.set('status', statusFilter);
    if (sourceFilter !== 'all') params.set('source', sourceFilter);
    if (serviceFilter !== 'all') params.set('service', serviceFilter);
    if (fromDate) params.set('from', fromDate);
    if (toDate) params.set('to', toDate);
    if (search.trim()) params.set('search', search.trim());

    const res = await apiFetch<LeadRecord[]>(
      `/api/v1/leads?${params.toString()}`
    );
    if (res.ok && res.data) {
      setLeads(res.data);
      setCounts(res.counts || {});
      setTotalPages(res.meta?.totalPages || 1);
    }
    setLoading(false);
  }, [
    apiFetch,
    page,
    statusFilter,
    sourceFilter,
    serviceFilter,
    fromDate,
    toDate,
    search,
  ]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadLeads();
    });
    return () => {
      active = false;
    };
  }, [loadLeads]);

  const handleExportCsv = async () => {
    const params = new URLSearchParams();
    params.set('export', 'csv');
    if (statusFilter !== 'All') params.set('status', statusFilter);
    if (sourceFilter !== 'all') params.set('source', sourceFilter);
    if (serviceFilter !== 'all') params.set('service', serviceFilter);
    if (fromDate) params.set('from', fromDate);
    if (toDate) params.set('to', toDate);
    if (search.trim()) params.set('search', search.trim());

    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`/api/v1/leads?${params.toString()}`, {
      credentials: 'include',
      headers,
    });
    if (!res.ok) {
      setFeedback('Unable to export CSV. Check export permissions.');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stackearn-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkAction = async (bulkAction: 'status' | 'delete') => {
    if (selectedIds.length === 0) return;
    if (bulkAction === 'delete') {
      setConfirmTarget({ mode: 'bulk', count: selectedIds.length });
      return;
    }
    const res = await apiFetch('/api/v1/leads', {
      method: 'POST',
      body: JSON.stringify({
        bulkAction,
        ids: selectedIds,
        status: bulkStatus,
      }),
    });
    if (res.ok) {
      setSelectedIds([]);
      setFeedback(`Updated selected enquiries to ${bulkStatus}.`);
      void loadLeads();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const confirmDeleteAction = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    if (confirmTarget.mode === 'single') {
      const res = await apiFetch(`/api/v1/leads/${confirmTarget.lead.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setFeedback(`Deleted lead ${confirmTarget.lead.leadId}.`);
        void loadLeads();
      } else if (res.error) {
        setFeedback(res.error);
      }
    } else {
      const res = await apiFetch('/api/v1/leads', {
        method: 'POST',
        body: JSON.stringify({
          bulkAction: 'delete',
          ids: selectedIds,
        }),
      });
      if (res.ok) {
        setSelectedIds([]);
        setFeedback('Selected enquiries deleted.');
        void loadLeads();
      } else if (res.error) {
        setFeedback(res.error);
      }
    }
    setDeleting(false);
    setConfirmTarget(null);
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await apiFetch<LeadRecord>('/api/v1/leads', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        leadSource: 'manual-admin',
        landingPageUrl: '/admin/leads',
      }),
    });
    setSaving(false);
    if (res.ok) {
      setAddOpen(false);
      setForm({
        fullName: '',
        companyName: '',
        email: '',
        phone: '',
        country: 'India',
        serviceRequired: 'Website Development',
        estimatedBudget: '₹25,000 - ₹75,000',
        projectDetails: '',
      });
      setFeedback('Enquiry logged successfully.');
      void loadLeads();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const toggleAll = (checked: boolean) => {
    setSelectedIds(checked ? leads.map((l) => l.id) : []);
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <AdminShell
      title="Leads & Enquiries"
      subtitle="Manage quote requests, contact messages, hire inquiries, follow-ups, and CRM status."
      requiredPermission="leads:read"
      actions={
        <div className="flex items-center gap-2">
          {hasPermission('leads:export') && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#002060] hover:border-[#1274C0] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-[#1274C0]" />
              <span>Export CSV</span>
            </button>
          )}
          {hasPermission('leads:create') && (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold text-white whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Enquiry</span>
            </button>
          )}
        </div>
      }
    >
      {feedback && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-[#1274C0]/30 bg-[#EFF5FE] px-4 py-2.5 text-xs font-semibold text-[#002060]">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setStatusFilter('All');
            setPage(1);
          }}
          className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
            statusFilter === 'All'
              ? 'bg-[#1274C0] text-white'
              : 'border border-[#DCE7F5] bg-white text-[#4C6285] hover:text-[#002060]'
          }`}
        >
          All ({counts.total ?? 0})
        </button>
        {LEAD_STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => {
              setStatusFilter(st);
              setPage(1);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors tabular-nums ${
              statusFilter === st
                ? 'bg-[#1274C0] text-white'
                : 'border border-[#DCE7F5] bg-white text-[#4C6285] hover:text-[#002060]'
            }`}
          >
            {st} ({counts[st] ?? 0})
          </button>
        ))}
      </div>

      {/* Filters & Bulk Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE7F5] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#4C6285]" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, phone, SE ID..."
              className="h-9 w-64 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] pl-9 pr-3 text-xs text-[#002060] focus:border-[#1274C0] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] px-3 text-xs font-medium text-[#002060] focus:border-[#1274C0] focus:outline-none"
          >
            <option value="all">All Sources</option>
            {LEAD_SOURCES.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>

          <select
            value={serviceFilter}
            onChange={(e) => {
              setServiceFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] px-3 text-xs font-medium text-[#002060] focus:border-[#1274C0] focus:outline-none"
          >
            <option value="all">All Services</option>
            <option value="website">Website Development</option>
            <option value="mobile">Mobile App Development</option>
            <option value="software">Custom Software</option>
            <option value="crm">CRM / SaaS</option>
            <option value="ecommerce">E-Commerce</option>
            <option value="ui">UI/UX &amp; Branding</option>
          </select>

          <div className="flex items-center gap-1.5 text-xs text-[#4C6285]">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
              aria-label="From date"
              className="h-9 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] px-2.5 text-xs text-[#002060] focus:border-[#1274C0] focus:outline-none"
            />
            <span>to</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
              aria-label="To date"
              className="h-9 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] px-2.5 text-xs text-[#002060] focus:border-[#1274C0] focus:outline-none"
            />
            {(fromDate || toDate || serviceFilter !== 'all' || sourceFilter !== 'all' || search) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSourceFilter('all');
                  setServiceFilter('all');
                  setFromDate('');
                  setToDate('');
                  setPage(1);
                }}
                className="rounded-lg border border-[#DCE7F5] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#1274C0] hover:border-[#1274C0]"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {selectedIds.length > 0 && hasPermission('leads:update') && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#1274C0]">
              {selectedIds.length} selected
            </span>
            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value as LeadStatus)}
              className="h-8 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-2 text-xs text-[#002060]"
            >
              {LEAD_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => handleBulkAction('status')}
              className="h-8 rounded-lg bg-[#1274C0] px-3 text-xs font-semibold text-white"
            >
              Apply Status
            </button>
            {hasPermission('leads:delete') && (
              <button
                type="button"
                onClick={() => handleBulkAction('delete')}
                className="h-8 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700"
              >
                Delete Selected
              </button>
            )}
          </div>
        )}
      </div>

      {/* Leads Table */}
      <div className="overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#DCE7F5] bg-[#F7FAFF] text-[#4C6285]">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={
                      leads.length > 0 && selectedIds.length === leads.length
                    }
                    onChange={(e) => toggleAll(e.target.checked)}
                  />
                </th>
                <th className="px-4 py-3 font-bold">Lead ID & Client</th>
                <th className="px-4 py-3 font-bold">Contact</th>
                <th className="px-4 py-3 font-bold">Service & Budget</th>
                <th className="px-4 py-3 font-bold">Source</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Submitted</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF5FE]">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-xs text-[#4C6285]"
                  >
                    Loading enquiries...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-xs text-[#4C6285]"
                  >
                    No leads match your current filter criteria.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#F7FAFF]">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(lead.id)}
                        onChange={() => toggleOne(lead.id)}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/leads/${lead.id}`}
                        className="font-bold text-[#002060] hover:text-[#1274C0]"
                      >
                        {lead.fullName}
                      </Link>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#4C6285] tabular-nums">
                        <span>{lead.leadId}</span>
                        {lead.duplicateOfLeadId && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                            <AlertTriangle className="h-3 w-3" />
                            Dup of {lead.duplicateOfLeadId}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[#002060]">{lead.email}</p>
                      <p className="text-[11px] text-[#4C6285] tabular-nums">
                        {lead.phone}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#002060]">
                        {lead.serviceRequired}
                      </p>
                      <p className="text-[11px] text-[#4C6285]">
                        {lead.estimatedBudget}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-[#EFF5FE] px-2 py-0.5 text-[11px] font-semibold text-[#1274C0]">
                        {lead.leadSource}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          STATUS_STYLE[lead.status] ||
                          'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#4C6285] tabular-nums">
                      {new Date(lead.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/leads/${lead.id}`}
                          className="rounded-lg border border-[#DCE7F5] bg-white p-1.5 text-[#1274C0] hover:border-[#1274C0]"
                          title="View Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        {hasPermission('leads:delete') && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmTarget({ mode: 'single', lead })
                            }
                            className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#DCE7F5] px-4 py-3 text-xs">
            <span className="text-[#4C6285] tabular-nums">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-[#DCE7F5] px-3 py-1 font-semibold text-[#002060] disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-[#DCE7F5] px-3 py-1 font-semibold text-[#002060] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Manual Lead Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002060]/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#002060]">
                Log New Enquiry Manually
              </h3>
              <button type="button" onClick={() => setAddOpen(false)}>
                <X className="h-5 w-5 text-[#4C6285]" />
              </button>
            </div>
            <form onSubmit={handleCreateLead} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-[#002060]">
                    Full Name *
                  </label>
                  <input
                    required
                    value={form.fullName}
                    onChange={(e) =>
                      setForm({ ...form, fullName: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#002060]">
                    Company
                  </label>
                  <input
                    value={form.companyName}
                    onChange={(e) =>
                      setForm({ ...form, companyName: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#002060]">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#002060]">
                    Phone *
                  </label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#002060]">
                    Service Required *
                  </label>
                  <input
                    required
                    value={form.serviceRequired}
                    onChange={(e) =>
                      setForm({ ...form, serviceRequired: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[#002060]">
                    Budget *
                  </label>
                  <input
                    required
                    value={form.estimatedBudget}
                    onChange={(e) =>
                      setForm({ ...form, estimatedBudget: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[#002060]">
                  Project Details *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.projectDetails}
                  onChange={(e) =>
                    setForm({ ...form, projectDetails: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCE7F5] p-3"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="rounded-xl border border-[#DCE7F5] px-4 py-2 font-semibold text-[#4C6285]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-orange-primary rounded-xl px-4 py-2 font-bold text-white"
                >
                  {saving ? 'Saving...' : 'Create Enquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={
          confirmTarget?.mode === 'bulk'
            ? `Delete ${confirmTarget.count} Selected Enquiries`
            : 'Delete Enquiry'
        }
        message={
          confirmTarget?.mode === 'bulk'
            ? `Are you sure you want to permanently remove ${confirmTarget.count} selected enquiries from the CRM?`
            : confirmTarget?.mode === 'single'
              ? `Permanently delete ${confirmTarget.lead.fullName} (${confirmTarget.lead.leadId}) from the CRM?`
              : ''
        }
        busy={deleting}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => void confirmDeleteAction()}
      />
    </AdminShell>
  );
}
