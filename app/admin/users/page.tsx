'use client';

import { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, ShieldOff, Trash2, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import {
  useAdminAuth,
  type SafeAdminUser,
} from '@/components/admin/AdminAuthContext';
import type { RoleRecord, SessionRecord } from '@/packages/shared-types/src/index';

export default function AdminUsersPage() {
  const { apiFetch, user: currentUser } = useAdminAuth();
  const [users, setUsers] = useState<SafeAdminUser[]>([]);
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const [addOpen, setAddOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    roleSlug: 'content_manager',
    status: 'active' as 'active' | 'inactive',
  });

  const [editing, setEditing] = useState<SafeAdminUser | null>(null);
  const [editPassword, setEditPassword] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<SafeAdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [uRes, rRes, sRes] = await Promise.all([
      apiFetch<SafeAdminUser[]>('/api/v1/users'),
      apiFetch<RoleRecord[]>('/api/v1/roles'),
      apiFetch<SessionRecord[]>('/api/v1/auth/sessions'),
    ]);
    if (uRes.ok && uRes.data) setUsers(uRes.data);
    if (rRes.ok && rRes.data) setRoles(rRes.data);
    if (sRes.ok && sRes.data) setSessions(sRes.data);
    setLoading(false);
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadData();
    });
    return () => {
      active = false;
    };
  }, [loadData]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch('/api/v1/users', {
      method: 'POST',
      body: JSON.stringify(createForm),
    });
    if (res.ok) {
      setAddOpen(false);
      setCreateForm({
        name: '',
        email: '',
        password: '',
        roleSlug: 'content_manager',
        status: 'active',
      });
      setFeedback('Admin user account created.');
      void loadData();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = await apiFetch(`/api/v1/users/${editing.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: editing.name,
        roleSlug: editing.roleSlug,
        status: editing.status,
        ...(editPassword.trim().length >= 8
          ? { newPassword: editPassword.trim() }
          : {}),
      }),
    });
    if (res.ok) {
      setEditing(null);
      setEditPassword('');
      setFeedback('User account updated.');
      void loadData();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const confirmDeleteUser = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/v1/users/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    setDeleting(false);
    if (res.ok) {
      setFeedback(`Deleted ${deleteTarget.email}.`);
      setDeleteTarget(null);
      void loadData();
    } else if (res.error) {
      setFeedback(res.error);
      setDeleteTarget(null);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    const res = await apiFetch('/api/v1/auth/revoke-session', {
      method: 'POST',
      body: JSON.stringify({ sessionId }),
    });
    if (res.ok) {
      setFeedback('Session revoked.');
      void loadData();
    }
  };

  return (
    <AdminShell
      title="Admin Users & Sessions"
      subtitle="Manage team accounts, RBAC role assignments, passwords, and active login sessions."
      requiredPermission="users:manage"
      actions={
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add User</span>
        </button>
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

      <div className="overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#DCE7F5] bg-[#F7FAFF] text-[#4C6285]">
              <tr>
                <th className="px-4 py-3 font-bold">Name</th>
                <th className="px-4 py-3 font-bold">Email</th>
                <th className="px-4 py-3 font-bold">Role</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Last Login</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF5FE]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#4C6285]">
                    Loading admin users...
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F7FAFF]">
                    <td className="px-4 py-3 font-bold text-[#002060]">
                      {u.name}
                    </td>
                    <td className="px-4 py-3 text-[#4C6285]">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-lg bg-[#EFF5FE] px-2.5 py-0.5 font-semibold capitalize text-[#1274C0]">
                        {u.roleSlug.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          u.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#4C6285] tabular-nums">
                      {u.lastLoginAt
                        ? new Date(u.lastLoginAt).toLocaleString()
                        : 'Never'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditing(u)}
                          className="rounded-lg border border-[#DCE7F5] p-1.5 text-[#002060]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        {u.id !== currentUser?.id && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(u)}
                            className="rounded-lg border border-red-200 p-1.5 text-red-600"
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
      </div>

      {/* Active Sessions */}
      <div className="mt-6 rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs">
        <h3 className="mb-3 font-display text-base font-bold text-[#002060]">
          Recent & Active Admin Sessions
        </h3>
        <div className="space-y-2 text-xs">
          {sessions
            .filter((s) => s.active)
            .slice(0, 12)
            .map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFF5FE] bg-[#F7FAFF] px-3.5 py-2.5"
              >
                <div>
                  <p className="font-bold text-[#002060]">
                    {s.email} · {s.roleSlug.replace(/_/g, ' ')}
                  </p>
                  <p className="text-[11px] text-[#4C6285]">
                    IP: {s.ip} · Issued {new Date(s.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRevokeSession(s.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                >
                  <ShieldOff className="h-3 w-3" />
                  <span>Revoke</span>
                </button>
              </div>
            ))}
        </div>
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002060]/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#002060]">
                Create Admin User
              </h3>
              <button type="button" onClick={() => setAddOpen(false)}>
                <X className="h-5 w-5 text-[#4C6285]" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold">Full Name *</label>
                <input
                  required
                  value={createForm.name}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, name: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Email *</label>
                <input
                  type="email"
                  required
                  value={createForm.email}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, email: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Password (min 8 chars) *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={createForm.password}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, password: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Role</label>
                <select
                  value={createForm.roleSlug}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, roleSlug: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.slug}>
                      {r.name}
                    </option>
                  ))}
                </select>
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
                  className="btn-orange-primary rounded-xl px-4 py-2 font-bold text-white"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002060]/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#002060]">
                Edit User: {editing.email}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5 text-[#4C6285]" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold">Name</label>
                <input
                  required
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Role</label>
                <select
                  value={editing.roleSlug}
                  onChange={(e) =>
                    setEditing({ ...editing, roleSlug: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.slug}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold">Status</label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as 'active' | 'inactive',
                    })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Reset Password (optional, min 8 chars)
                </label>
                <input
                  type="password"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="Leave blank to keep existing password"
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border border-[#DCE7F5] px-4 py-2 font-semibold text-[#4C6285]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-orange-primary rounded-xl px-4 py-2 font-bold text-white"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Admin User"
        message={
          deleteTarget
            ? `Permanently delete admin user ${deleteTarget.name} (${deleteTarget.email})? Active sessions for this account will stop working.`
            : ''
        }
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDeleteUser()}
      />
    </AdminShell>
  );
}
