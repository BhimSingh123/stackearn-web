'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Edit3,
  ExternalLink,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { ServiceRecord } from '@/packages/shared-types/src/index';

const EMPTY_SERVICE = {
  slug: '',
  index: '07',
  title: '',
  shortTitle: '',
  iconName: 'Code2',
  accentVariant: 'blue' as 'blue' | 'cyan',
  tagline: '',
  summary: '',
  overview: '',
  deliverablesText:
    'Custom Discovery & Architecture\nUI/UX Design & Implementation\nQA & Deployment',
  technologiesText: 'Next.js, TypeScript, Node.js, MongoDB',
  pricingLabel: '',
  ctaText: 'Get a Free Consultation',
  ctaUrl: '/contact#quote-section',
  seoTitle: '',
  metaDescription: '',
  featured: true,
  order: 7,
  status: 'published' as 'published' | 'draft',
};

export default function AdminServicesPage() {
  const { apiFetch, hasPermission } = useAdminAuth();
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [deleteTarget, setDeleteTarget] = useState<ServiceRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadServices = useCallback(async () => {
    setLoading(true);
    const q = search.trim()
      ? `?search=${encodeURIComponent(search.trim())}`
      : '';
    const res = await apiFetch<ServiceRecord[]>(`/api/v1/services${q}`);
    if (res.ok && res.data) setServices(res.data);
    setLoading(false);
  }, [apiFetch, search]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadServices();
    });
    return () => {
      active = false;
    };
  }, [loadServices]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_SERVICE,
      index: String(services.length + 1).padStart(2, '0'),
      order: services.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (svc: ServiceRecord) => {
    setEditingId(svc.id);
    setForm({
      slug: svc.slug,
      index: svc.index,
      title: svc.title,
      shortTitle: svc.shortTitle,
      iconName: svc.iconName,
      accentVariant: svc.accentVariant,
      tagline: svc.tagline,
      summary: svc.summary,
      overview: svc.overview,
      deliverablesText: svc.deliverables.join('\n'),
      technologiesText: svc.technologies.join(', '),
      pricingLabel: svc.pricingLabel || '',
      ctaText: svc.ctaText || 'Get a Free Consultation',
      ctaUrl: svc.ctaUrl || '/contact#quote-section',
      seoTitle: svc.seoTitle,
      metaDescription: svc.metaDescription,
      featured: svc.featured,
      order: svc.order,
      status: svc.status === 'draft' ? 'draft' : 'published',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      slug:
        form.slug ||
        form.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
      index: form.index,
      title: form.title,
      shortTitle: form.shortTitle || form.title,
      iconName: form.iconName,
      accentVariant: form.accentVariant,
      tagline: form.tagline,
      summary: form.summary,
      overview: form.overview,
      deliverables: form.deliverablesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      technologies: form.technologiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      pricingLabel: form.pricingLabel,
      ctaText: form.ctaText,
      ctaUrl: form.ctaUrl,
      relatedProjectSlugs: [],
      seoTitle: form.seoTitle || form.title,
      metaDescription: form.metaDescription || form.summary,
      keywords: [form.title, 'StackEarn IT Solutions'],
      featured: form.featured,
      order: Number(form.order) || 1,
      status: form.status,
    };

    const res = editingId
      ? await apiFetch(`/api/v1/services/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
      : await apiFetch('/api/v1/services', {
          method: 'POST',
          body: JSON.stringify(payload),
        });

    if (res.ok) {
      setModalOpen(false);
      setFeedback(
        editingId
          ? 'Service updated and synced to public website.'
          : 'New service added and published.'
      );
      void loadServices();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const toggleStatus = async (svc: ServiceRecord) => {
    const next = svc.status === 'published' ? 'draft' : 'published';
    const res = await apiFetch(`/api/v1/services/${svc.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) void loadServices();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/v1/services/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    setDeleting(false);
    if (res.ok) {
      setFeedback(`Deleted service "${deleteTarget.title}".`);
      setDeleteTarget(null);
      void loadServices();
    }
  };

  return (
    <AdminShell
      title="Services Management"
      subtitle="Manage website services, deliverables, pricing labels, and dropdown visibility."
      requiredPermission="services:read"
      actions={
        hasPermission('services:write') && (
          <button
            type="button"
            onClick={openCreate}
            className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold text-white whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Service</span>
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
            placeholder="Search services..."
            className="h-9 w-64 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] pl-9 pr-3 text-xs text-[#002060]"
          />
        </div>
        <span className="text-xs font-semibold text-[#4C6285] tabular-nums">
          {services.length} services configured
        </span>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center text-xs text-[#4C6285]">
          Loading services...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {services.map((svc) => (
            <div
              key={svc.id}
              className="flex flex-col justify-between rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-lg bg-[#EFF5FE] px-2.5 py-1 text-[11px] font-bold text-[#1274C0] tabular-nums">
                    {svc.index} · {svc.iconName}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleStatus(svc)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      svc.status === 'published'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {svc.status === 'published' ? 'Active' : 'Draft'}
                  </button>
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-[#002060]">
                  {svc.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4C6285]">
                  {svc.summary}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#EFF5FE] pt-3">
                <Link
                  href={`/services/${svc.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1274C0] hover:underline"
                >
                  <span>/services/{svc.slug}</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
                <div className="flex items-center gap-1.5">
                  {hasPermission('services:write') && (
                    <button
                      type="button"
                      onClick={() => openEdit(svc)}
                      className="rounded-lg border border-[#DCE7F5] p-1.5 text-[#002060] hover:border-[#1274C0]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {hasPermission('services:delete') && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(svc)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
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
                {editingId ? 'Edit Service' : 'Add Website Service'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-[#4C6285]" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Title *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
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
                    Short Title *
                  </label>
                  <input
                    required
                    value={form.shortTitle}
                    onChange={(e) =>
                      setForm({ ...form, shortTitle: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Display Order / Index
                  </label>
                  <input
                    type="number"
                    value={form.order}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        order: Number(e.target.value),
                        index: String(e.target.value).padStart(2, '0'),
                      })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Pricing Label (optional)
                  </label>
                  <input
                    value={form.pricingLabel}
                    onChange={(e) =>
                      setForm({ ...form, pricingLabel: e.target.value })
                    }
                    placeholder="Starting at ₹9,950"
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

              <div>
                <label className="mb-1 block font-semibold">Tagline *</label>
                <input
                  required
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold">Summary *</label>
                <textarea
                  required
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full rounded-xl border border-[#DCE7F5] p-3"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold">Overview *</label>
                <textarea
                  required
                  rows={3}
                  value={form.overview}
                  onChange={(e) => setForm({ ...form, overview: e.target.value })}
                  className="w-full rounded-xl border border-[#DCE7F5] p-3"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold">
                  Deliverables (one per line)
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

              <div>
                <label className="mb-1 block font-semibold">
                  Technologies (comma separated)
                </label>
                <input
                  value={form.technologiesText}
                  onChange={(e) =>
                    setForm({ ...form, technologiesText: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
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
                  {editingId ? 'Save Service' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Service"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? Its public page /services/${deleteTarget.slug} will no longer be served.`
            : ''
        }
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </AdminShell>
  );
}
