'use client';

import { useCallback, useEffect, useState } from 'react';
import { Lock, Plus, Save, Trash2, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import {
  ALL_PERMISSIONS,
  type PermissionKey,
} from '@/packages/shared-constants/src/index';
import type { RoleRecord } from '@/packages/shared-types/src/index';

export default function AdminRolesPage() {
  const { apiFetch } = useAdminAuth();
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [draft, setDraft] = useState<RoleRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [addOpen, setAddOpen] = useState(false);
  const [newRole, setNewRole] = useState({
    name: '',
    slug: '',
    description: '',
  });
  const [deleteTarget, setDeleteTarget] = useState<RoleRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadRoles = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<RoleRecord[]>('/api/v1/roles');
    if (res.ok && res.data) {
      setRoles(res.data);
      const target =
        res.data.find((r) => r.id === selectedId) || res.data[0] || null;
      if (target) {
        setSelectedId(target.id);
        setDraft(structuredClone(target));
      }
    }
    setLoading(false);
  }, [apiFetch, selectedId]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadRoles();
    });
    return () => {
      active = false;
    };
  }, [loadRoles]);

  const togglePermission = (perm: PermissionKey) => {
    if (!draft) return;
    const exists = draft.permissions.includes(perm);
    setDraft({
      ...draft,
      permissions: exists
        ? draft.permissions.filter((p) => p !== perm)
        : [...draft.permissions, perm],
    });
  };

  const handleSaveRole = async () => {
    if (!draft) return;
    setSaving(true);
    const res = await apiFetch<RoleRecord>(`/api/v1/roles/${draft.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: draft.name,
        description: draft.description,
        permissions: draft.permissions,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setFeedback(`Updated permissions for "${draft.name}".`);
      void loadRoles();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<RoleRecord>('/api/v1/roles', {
      method: 'POST',
      body: JSON.stringify({
        ...newRole,
        permissions: ['dashboard:view'],
      }),
    });
    if (res.ok && res.data) {
      setAddOpen(false);
      setNewRole({ name: '', slug: '', description: '' });
      setSelectedId(res.data.id);
      setFeedback('Custom role created.');
      void loadRoles();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const confirmDeleteRole = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/v1/roles/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    setDeleting(false);
    if (res.ok) {
      setSelectedId('');
      setFeedback(`Deleted role "${deleteTarget.name}".`);
      setDeleteTarget(null);
      void loadRoles();
    } else if (res.error) {
      setFeedback(res.error);
      setDeleteTarget(null);
    }
  };

  return (
    <AdminShell
      title="Roles & RBAC Permissions"
      subtitle="Configure fine-grained module permissions for Super Admin, Admin, Managers, and custom roles."
      requiredPermission="roles:manage"
      actions={
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Create Role</span>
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

      {loading ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center text-xs text-[#4C6285]">
          Loading RBAC roles...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-2 rounded-2xl border border-[#DCE7F5] bg-white p-3 shadow-xs lg:col-span-4">
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setSelectedId(r.id);
                  setDraft(structuredClone(r));
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-left text-xs transition-colors ${
                  draft?.id === r.id
                    ? 'bg-[#1274C0] text-white'
                    : 'text-[#002060] hover:bg-[#EFF5FE]'
                }`}
              >
                <div>
                  <p className="font-bold">{r.name}</p>
                  <p
                    className={`text-[11px] ${
                      draft?.id === r.id ? 'text-white/80' : 'text-[#4C6285]'
                    }`}
                  >
                    {r.permissions.length} permissions
                  </p>
                </div>
                {r.isSystem && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      draft?.id === r.id
                        ? 'bg-white/20 text-white'
                        : 'bg-[#EFF5FE] text-[#1274C0]'
                    }`}
                  >
                    System
                  </span>
                )}
              </button>
            ))}
          </div>

          {draft && (
            <div className="space-y-4 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFF5FE] pb-4">
                <div className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-[#1274C0]" />
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-[#002060]">
                      {draft.name}
                    </h2>
                    <p className="text-[11px] text-[#4C6285]">
                      {draft.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!draft.isSystem && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(draft)}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-red-200 px-3 font-semibold text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveRole}
                    className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-4 font-bold text-white"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{saving ? 'Saving...' : 'Save Permissions'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                {ALL_PERMISSIONS.map((perm) => (
                  <label
                    key={perm}
                    className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#EFF5FE] bg-[#F7FAFF] px-3 py-2 hover:border-[#1274C0]"
                  >
                    <input
                      type="checkbox"
                      checked={draft.permissions.includes(perm)}
                      onChange={() => togglePermission(perm)}
                    />
                    <span className="font-mono text-[11px] text-[#002060]">
                      {perm}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002060]/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#002060]">
                Create Custom Role
              </h3>
              <button type="button" onClick={() => setAddOpen(false)}>
                <X className="h-5 w-5 text-[#4C6285]" />
              </button>
            </div>
            <form onSubmit={handleCreateRole} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold">Role Name *</label>
                <input
                  required
                  value={newRole.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const slug = name
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '_')
                      .replace(/(^_|_$)/g, '');
                    setNewRole({ ...newRole, name, slug });
                  }}
                  placeholder="e.g. Support Executive"
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Role Slug *</label>
                <input
                  required
                  value={newRole.slug}
                  onChange={(e) =>
                    setNewRole({ ...newRole, slug: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Description *
                </label>
                <textarea
                  required
                  rows={2}
                  value={newRole.description}
                  onChange={(e) =>
                    setNewRole({ ...newRole, description: e.target.value })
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
                  className="btn-orange-primary rounded-xl px-4 py-2 font-bold text-white"
                >
                  Create Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Custom Role"
        message={
          deleteTarget
            ? `Permanently delete custom role "${deleteTarget.name}"? Make sure no active users are assigned to it.`
            : ''
        }
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDeleteRole()}
      />
    </AdminShell>
  );
}
