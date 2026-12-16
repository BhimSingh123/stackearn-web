'use client';

import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search, ShieldCheck } from 'lucide-react';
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
      title="Audit Logs"
      subtitle="Immutable trail of logins, CMS updates, lead modifications, role changes, and security actions."
      requiredPermission="audit:view"
      actions={
        <button
          type="button"
          onClick={() => void fetchLogs()}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#002060] hover:border-[#1274C0]"
        >
          <RefreshCw className="h-3.5 w-3.5 text-[#1274C0]" />
          <span>Refresh</span>
        </button>
      }
    >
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
              placeholder="Search actor email, resource, details..."
              className="h-9 w-72 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] pl-9 pr-3 text-xs text-[#002060]"
            />
          </div>
          <select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] px-3 text-xs font-medium text-[#002060]"
          >
            <option value="">All Actions</option>
            <option value="LOGIN">Logins & Sessions</option>
            <option value="LEAD">Lead CRM</option>
            <option value="PAGE">Pages CMS</option>
            <option value="PROJECT">Projects</option>
            <option value="SERVICE">Services</option>
            <option value="BLOG">Blogs</option>
            <option value="USER">Users & Roles</option>
            <option value="SETTINGS">Settings & Security</option>
          </select>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4C6285]">
          <ShieldCheck className="h-4 w-4 text-[#1274C0]" />
          <span>Server-recorded security audit trail</span>
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#DCE7F5] bg-[#F7FAFF] text-[#4C6285]">
              <tr>
                <th className="px-4 py-3 font-bold">Timestamp</th>
                <th className="px-4 py-3 font-bold">Actor</th>
                <th className="px-4 py-3 font-bold">Action</th>
                <th className="px-4 py-3 font-bold">Resource</th>
                <th className="px-4 py-3 font-bold">Details</th>
                <th className="px-4 py-3 font-bold">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF5FE]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#4C6285]">
                    Loading audit logs...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#4C6285]">
                    No audit entries match your current filter.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F7FAFF]">
                    <td className="whitespace-nowrap px-4 py-3 text-[#4C6285] tabular-nums">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#002060]">
                        {log.actorName}
                      </p>
                      <p className="text-[11px] text-[#4C6285]">
                        {log.actorEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-lg bg-[#EFF5FE] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#1274C0]">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#002060]">
                      {log.resource}
                    </td>
                    <td className="px-4 py-3 text-[#385073]">{log.details}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-[#4C6285]">
                      {log.ip}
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
    </AdminShell>
  );
}
