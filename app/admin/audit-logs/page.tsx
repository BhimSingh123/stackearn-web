'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, History, Search } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { AuditLogRecord } from '@/packages/shared-types/src/index';

export default function AdminAuditLogsPage() {
  const { apiFetch } = useAdminAuth();
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchLogs = useCallback(async () => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', '30');
    if (search.trim()) params.set('search', search.trim());
    if (actionFilter.trim()) params.set('action', actionFilter.trim());

    const res = await apiFetch<AuditLogRecord[]>(
      `/api/v1/audit-logs?${params.toString()}`
    );
    if (res.ok && res.data) {
      setLogs(res.data);
      setTotalPages(res.meta?.totalPages || 1);
    }
    setLoading(false);
  }, [apiFetch, page, search, actionFilter]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void fetchLogs();
    });
    return () => {
      active = false;
    };
  }, [fetchLogs]);

  return (
    <AdminShell
      title="Admin Audit Logs"
      subtitle="Immutable trail of logins, CMS edits, permission updates, lead actions, and settings changes."
      requiredPermission="audit:view"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE7F5] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#4C6285]" />
            <input
              value={search}
              onChange={(e) => {
                setLoading(true);
                setPage(1);
                setSearch(e.target.value);
              }}
              placeholder="Search actor email, resource, or details..."
              className="h-9 w-64 rounded-xl border border-[#DCE7F5] pl-8 pr-3 text-xs text-[#002060] focus:border-[#1274C0] focus:outline-none"
            />
          </div>
          <input
            value={actionFilter}
            onChange={(e) => {
              setLoading(true);
              setPage(1);
              setActionFilter(e.target.value);
            }}
            placeholder="Filter action (e.g. LOGIN, LEAD, BLOG)"
            className="h-9 w-56 rounded-xl border border-[#DCE7F5] px-3 text-xs text-[#002060] focus:border-[#1274C0] focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-[#4C6285]">
          <History className="h-4 w-4 text-[#1274C0]" />
          <span>
            Page {page} of {totalPages}
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-[#DCE7F5] bg-[#F7FAFF] text-[11px] font-bold uppercase tracking-wider text-[#4C6285]">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Resource</th>
                <th className="px-4 py-3">Details</th>
                <th className="px-4 py-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF5FE]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[#4C6285]">
                    Loading audit log entries...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[#4C6285]">
                    No matching audit records found.
                  </td>
                </tr>
              ) : (
                logs.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#F7FAFF]">
                    <td className="whitespace-nowrap px-4 py-3 text-[11px] text-[#4C6285]">
                      {new Date(entry.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#002060]">{entry.actorName}</p>
                      <p className="text-[11px] text-[#4C6285]">
                        {entry.actorEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-md border border-[#1274C0]/20 bg-[#EFF5FE] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1274C0]">
                        {entry.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#002060]">
                      {entry.resource}
                      {entry.resourceId ? ` (${entry.resourceId.slice(0, 8)})` : ''}
                    </td>
                    <td className="max-w-xs px-4 py-3 text-[#4C6285]">
                      {entry.details}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-[#4C6285]">
                      {entry.ip}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-end gap-2 border-t border-[#EFF5FE] px-4 py-3 text-xs">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => {
                setLoading(true);
                setPage((p) => Math.max(1, p - 1));
              }}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DCE7F5] px-2.5 font-semibold text-[#002060] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => {
                setLoading(true);
                setPage((p) => Math.min(totalPages, p + 1));
              }}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DCE7F5] px-2.5 font-semibold text-[#002060] disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
