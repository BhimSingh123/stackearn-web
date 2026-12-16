'use client';

import { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Star, Trash2, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { TestimonialRecord } from '@/packages/shared-types/src/index';

const EMPTY_TESTIMONIAL = {
  clientName: '',
  role: '',
  company: '',
  quote: '',
  rating: 5,
  projectTitle: '',
  featured: true,
  status: 'published' as 'published' | 'draft',
  order: 5,
};

export default function AdminTestimonialsPage() {
  const { apiFetch } = useAdminAuth();
  const [items, setItems] = useState<TestimonialRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_TESTIMONIAL);
  const [feedback, setFeedback] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<TestimonialRecord | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<TestimonialRecord[]>('/api/v1/testimonials');
    if (res.ok && res.data) setItems(res.data);
    setLoading(false);
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadItems();
    });
    return () => {
      active = false;
    };
  }, [loadItems]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_TESTIMONIAL, order: items.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (t: TestimonialRecord) => {
    setEditingId(t.id);
    setForm({
      clientName: t.clientName,
      role: t.role,
      company: t.company,
      quote: t.quote,
      rating: t.rating,
      projectTitle: t.projectTitle || '',
      featured: t.featured,
      status: t.status === 'draft' ? 'draft' : 'published',
      order: t.order,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = editingId
      ? await apiFetch(`/api/v1/testimonials/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(form),
        })
      : await apiFetch('/api/v1/testimonials', {
          method: 'POST',
          body: JSON.stringify(form),
        });
    if (res.ok) {
      setModalOpen(false);
      setFeedback(editingId ? 'Testimonial updated.' : 'Testimonial added.');
      void loadItems();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/v1/testimonials/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    setDeleting(false);
    if (res.ok) {
      setFeedback(`Deleted testimonial from ${deleteTarget.clientName}.`);
      setDeleteTarget(null);
      void loadItems();
    }
  };

  return (
    <AdminShell
      title="Testimonials Management"
      subtitle="Control client reviews and ratings displayed across the StackEarn homepage."
      requiredPermission="testimonials:manage"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Testimonial</span>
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
          Loading testimonials...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[#FF6C00]">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      t.status === 'published'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-[#002060]">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#EFF5FE] pt-3">
                <div>
                  <p className="text-xs font-bold text-[#002060]">
                    {t.clientName}
                  </p>
                  <p className="text-[11px] text-[#4C6285]">
                    {t.role}, {t.company}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(t)}
                    className="rounded-lg border border-[#DCE7F5] p-1.5 text-[#002060]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(t)}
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
                {editingId ? 'Edit Testimonial' : 'Add Client Testimonial'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-[#4C6285]" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">
                    Client Name *
                  </label>
                  <input
                    required
                    value={form.clientName}
                    onChange={(e) =>
                      setForm({ ...form, clientName: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Role *</label>
                  <input
                    required
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Company *</label>
                  <input
                    required
                    value={form.company}
                    onChange={(e) =>
                      setForm({ ...form, company: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Rating</label>
                  <select
                    value={form.rating}
                    onChange={(e) =>
                      setForm({ ...form, rating: Number(e.target.value) })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} Stars
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold">Quote *</label>
                <textarea
                  required
                  rows={3}
                  value={form.quote}
                  onChange={(e) => setForm({ ...form, quote: e.target.value })}
                  className="w-full rounded-xl border border-[#DCE7F5] p-3"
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
                  Save Testimonial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Testimonial"
        message={
          deleteTarget
            ? `Permanently delete testimonial from ${deleteTarget.clientName}?`
            : ''
        }
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </AdminShell>
  );
}
