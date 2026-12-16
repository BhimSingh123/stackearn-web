'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Edit3,
  Image as ImageIcon,
  Linkedin,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import MediaPickerModal from '@/components/admin/MediaPickerModal';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { TeamMemberRecord } from '@/packages/shared-types/src/index';

const EMPTY_MEMBER = {
  name: '',
  designation: '',
  photoUrl: '/assets/aistudio/founder-bhim.jpg',
  bio: '',
  email: '',
  linkedinUrl: '',
  githubUrl: '',
  order: 5,
  status: 'published' as 'published' | 'draft',
};

export default function AdminTeamPage() {
  const { apiFetch } = useAdminAuth();
  const [members, setMembers] = useState<TeamMemberRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_MEMBER);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<TeamMemberRecord | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<TeamMemberRecord[]>('/api/v1/team');
    if (res.ok && res.data) setMembers(res.data);
    setLoading(false);
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadMembers();
    });
    return () => {
      active = false;
    };
  }, [loadMembers]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_MEMBER, order: members.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (m: TeamMemberRecord) => {
    setEditingId(m.id);
    setForm({
      name: m.name,
      designation: m.designation,
      photoUrl: m.photoUrl,
      bio: m.bio,
      email: m.email || '',
      linkedinUrl: m.linkedinUrl || '',
      githubUrl: m.githubUrl || '',
      order: m.order,
      status: m.status === 'draft' ? 'draft' : 'published',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = editingId
      ? await apiFetch(`/api/v1/team/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(form),
        })
      : await apiFetch('/api/v1/team', {
          method: 'POST',
          body: JSON.stringify(form),
        });
    if (res.ok) {
      setModalOpen(false);
      setFeedback(editingId ? 'Team member updated.' : 'Team member added.');
      void loadMembers();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/v1/team/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    setDeleting(false);
    if (res.ok) {
      setFeedback(`Removed ${deleteTarget.name}.`);
      setDeleteTarget(null);
      void loadMembers();
    }
  };

  return (
    <AdminShell
      title="Team Management"
      subtitle="Manage leadership & engineering team profiles displayed on the About Us page."
      requiredPermission="team:manage"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Member</span>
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
          Loading team members...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex flex-col justify-between rounded-2xl border border-[#DCE7F5] bg-white p-5 text-center shadow-xs"
            >
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.photoUrl || '/assets/aistudio/founder-bhim.jpg'}
                  alt={m.name}
                  className="mx-auto h-20 w-20 rounded-full border-2 border-[#DCE7F5] object-cover"
                />
                <h3 className="mt-3 font-display text-base font-bold text-[#002060]">
                  {m.name}
                </h3>
                <p className="text-xs font-semibold text-[#1274C0]">
                  {m.designation}
                </p>
                <p className="mt-2 line-clamp-3 text-xs text-[#4C6285]">
                  {m.bio}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#EFF5FE] pt-3">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    m.status === 'published'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {m.status === 'published' ? 'Active' : 'Draft'}
                </span>
                <div className="flex items-center gap-1.5">
                  {m.linkedinUrl && (
                    <a
                      href={m.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-[#DCE7F5] p-1.5 text-[#1274C0]"
                    >
                      <Linkedin className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(m)}
                    className="rounded-lg border border-[#DCE7F5] p-1.5 text-[#002060]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(m)}
                    className="rounded-lg border border-red-200 p-1.5 text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002060]/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#002060]">
                {editingId ? 'Edit Team Member' : 'Add Team Member'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-[#4C6285]" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Full Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Designation *
                  </label>
                  <input
                    required
                    value={form.designation}
                    onChange={(e) =>
                      setForm({ ...form, designation: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold">Photo URL *</label>
                <div className="flex gap-2">
                  <input
                    required
                    value={form.photoUrl}
                    onChange={(e) =>
                      setForm({ ...form, photoUrl: e.target.value })
                    }
                    className="h-9 flex-1 rounded-xl border border-[#DCE7F5] px-3"
                  />
                  <button
                    type="button"
                    onClick={() => setMediaOpen(true)}
                    className="rounded-xl border border-[#DCE7F5] px-3 text-[#1274C0]"
                  >
                    <ImageIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold">Short Bio *</label>
                <textarea
                  required
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="w-full rounded-xl border border-[#DCE7F5] p-3"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">
                    LinkedIn URL
                  </label>
                  <input
                    value={form.linkedinUrl}
                    onChange={(e) =>
                      setForm({ ...form, linkedinUrl: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as 'published' | 'draft',
                      })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#DCE7F5] px-4 py-2 font-semibold text-[#4C6285]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-orange-primary rounded-xl px-4 py-2 font-bold text-white"
                >
                  Save Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(url) => setForm({ ...form, photoUrl: url })}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Team Member"
        message={
          deleteTarget
            ? `Permanently remove "${deleteTarget.name}" from the team directory?`
            : ''
        }
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </AdminShell>
  );
}
