'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import MediaPickerModal from '@/components/admin/MediaPickerModal';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { IndustryRecord } from '@/packages/shared-types/src/index';

const EMPTY_INDUSTRY = {
  slug: '',
  name: '',
  shortDescription: '',
  iconName: 'Building2',
  accentVariant: 'blue' as 'blue' | 'cyan',
  heroImageUrl: '/assets/aistudio/image_9bbb4f97.png',
  heroHeadline: '',
  heroSummary: '',
  overviewText: '',
  challengesText: 'Manual workflows\nDisconnected customer channels',
  solutionSummary: '',
  deliverablesText: 'Web & Mobile Platform\nAdmin CRM & Analytics',
  technologiesText: 'Next.js, Flutter, Node.js, MongoDB',
  seoTitle: '',
  metaDescription: '',
  order: 7,
  status: 'published' as 'published' | 'draft',
};

export default function AdminIndustriesPage() {
  const { apiFetch, hasPermission } = useAdminAuth();
  const [industries, setIndustries] = useState<IndustryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_INDUSTRY);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<IndustryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadIndustries = useCallback(async () => {
    setLoading(true);
    const q = search.trim()
      ? `?search=${encodeURIComponent(search.trim())}`
      : '';
    const res = await apiFetch<IndustryRecord[]>(`/api/v1/industries${q}`);
    if (res.ok && res.data) setIndustries(res.data);
    setLoading(false);
  }, [apiFetch, search]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadIndustries();
    });
    return () => {
      active = false;
    };
  }, [loadIndustries]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_INDUSTRY, order: industries.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (ind: IndustryRecord) => {
    setEditingId(ind.id);
    setForm({
      slug: ind.slug,
      name: ind.name,
      shortDescription: ind.shortDescription,
      iconName: ind.iconName,
      accentVariant: ind.accentVariant,
      heroImageUrl: ind.heroImageUrl,
      heroHeadline: ind.heroHeadline,
      heroSummary: ind.heroSummary,
      overviewText: ind.overview.join('\n\n'),
      challengesText: ind.businessChallenges.join('\n'),
      solutionSummary: ind.solutionSummary,
      deliverablesText: ind.keyDeliverables.join('\n'),
      technologiesText: ind.technologies.join(', '),
      seoTitle: ind.seoTitle,
      metaDescription: ind.metaDescription,
      order: ind.order,
      status: ind.status === 'draft' ? 'draft' : 'published',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      slug:
        form.slug ||
        form.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
      name: form.name,
      shortDescription: form.shortDescription,
      iconName: form.iconName,
      accentVariant: form.accentVariant,
      heroImageUrl: form.heroImageUrl,
      heroHeadline: form.heroHeadline || `${form.name} Software Solutions`,
      heroSummary: form.heroSummary || form.shortDescription,
      overview: form.overviewText
        .split('\n\n')
        .map((s) => s.trim())
        .filter(Boolean),
      businessChallenges: form.challengesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      solutionSummary: form.solutionSummary || form.shortDescription,
      digitalSolutions: [
        {
          title: `${form.name} Platform`,
          description: form.shortDescription,
        },
      ],
      keyDeliverables: form.deliverablesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      technologies: form.technologiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      relatedProjectSlugs: [],
      relatedServiceSlugs: [],
      seoTitle: form.seoTitle || `${form.name} Solutions | StackEarn`,
      metaDescription: form.metaDescription || form.shortDescription,
      keywords: [form.name, 'StackEarn IT Solutions'],
      order: Number(form.order) || 1,
      status: form.status,
    };

    const res = editingId
      ? await apiFetch(`/api/v1/industries/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
      : await apiFetch('/api/v1/industries', {
          method: 'POST',
          body: JSON.stringify(payload),
        });

    if (res.ok) {
      setModalOpen(false);
      setFeedback(
        editingId ? 'Industry solution updated.' : 'New industry published.'
      );
      void loadIndustries();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const toggleStatus = async (ind: IndustryRecord) => {
    const next = ind.status === 'published' ? 'draft' : 'published';
    const res = await apiFetch(`/api/v1/industries/${ind.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) void loadIndustries();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/v1/industries/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    setDeleting(false);
    if (res.ok) {
      setFeedback(`Deleted industry "${deleteTarget.name}".`);
      setDeleteTarget(null);
      void loadIndustries();
    }
  };

  return (
    <AdminShell
      title="Industries Management"
      subtitle="Manage sector-specific solutions and industry pages on StackEarn.com."
      requiredPermission="industries:read"
      actions={
        hasPermission('industries:write') && (
          <button
            type="button"
            onClick={openCreate}
            className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold text-white whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Industry</span>
          </button>
        )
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

      <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[#DCE7F5] bg-white p-4 shadow-xs">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#4C6285]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search industries..."
            className="h-9 w-64 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] pl-9 pr-3 text-xs text-[#002060]"
          />
        </div>
        <span className="text-xs font-semibold text-[#4C6285] tabular-nums">
          {industries.length} industries configured
        </span>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center text-xs text-[#4C6285]">
          Loading industries...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {industries.map((ind) => (
            <div
              key={ind.id}
              className="flex flex-col justify-between rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-[#EFF5FE] px-2.5 py-1 text-[11px] font-bold text-[#1274C0]">
                    {ind.iconName}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleStatus(ind)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      ind.status === 'published'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {ind.status === 'published' ? 'Active' : 'Draft'}
                  </button>
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-[#002060]">
                  {ind.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-[#4C6285]">
                  {ind.shortDescription}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#EFF5FE] pt-3">
                <Link
                  href={`/industries/${ind.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1274C0] hover:underline"
                >
                  <span>/industries/{ind.slug}</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
                <div className="flex gap-1.5">
                  {hasPermission('industries:write') && (
                    <button
                      type="button"
                      onClick={() => openEdit(ind)}
                      className="rounded-lg border border-[#DCE7F5] p-1.5 text-[#002060]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {hasPermission('industries:delete') && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(ind)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002060]/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#002060]">
                {editingId ? 'Edit Industry' : 'Add Industry Solution'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-[#4C6285]" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">
                    Industry Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Slug *</label>
                  <input
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Hero Image URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={form.heroImageUrl}
                      onChange={(e) =>
                        setForm({ ...form, heroImageUrl: e.target.value })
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
              <div>
                <label className="mb-1 block font-semibold">
                  Short Description *
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.shortDescription}
                  onChange={(e) =>
                    setForm({ ...form, shortDescription: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCE7F5] p-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Hero Headline *
                </label>
                <input
                  required
                  value={form.heroHeadline}
                  onChange={(e) =>
                    setForm({ ...form, heroHeadline: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Overview Paragraphs *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.overviewText}
                  onChange={(e) =>
                    setForm({ ...form, overviewText: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCE7F5] p-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Key Deliverables (one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.deliverablesText}
                  onChange={(e) =>
                    setForm({ ...form, deliverablesText: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCE7F5] p-3"
                />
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
                  {editingId ? 'Save Industry' : 'Create Industry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(url) => setForm({ ...form, heroImageUrl: url })}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Industry"
        message={
          deleteTarget
            ? `Permanently delete industry "${deleteTarget.name}"?`
            : ''
        }
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </AdminShell>
  );
}
