'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import MediaPickerModal from '@/components/admin/MediaPickerModal';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import { ADMIN_PROJECT_CATEGORIES } from '@/lib/portfolio-utils';
import type { ProjectRecord } from '@/packages/shared-types/src/index';

export default function AdminProjectsPage() {
  const { apiFetch, hasPermission } = useAdminAuth();
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [feedback, setFeedback] = useState('');

  const [editing, setEditing] = useState<ProjectRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<
    'featured' | 'icon' | 'gallery' | null
  >(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProjects = useCallback(async () => {
    const params = new URLSearchParams();
    params.set('limit', '100');
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (categoryFilter !== 'all') params.set('category', categoryFilter);
    if (search.trim()) params.set('search', search.trim());
    const res = await apiFetch<ProjectRecord[]>(
      `/api/v1/projects?${params.toString()}`
    );
    if (res.ok && res.data) {
      setProjects(res.data);
    }
    setLoading(false);
  }, [apiFetch, statusFilter, categoryFilter, search]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void fetchProjects();
    });
    return () => {
      active = false;
    };
  }, [fetchProjects]);

  const availableCategories = useMemo(() => {
    const set = new Set<string>(ADMIN_PROJECT_CATEGORIES);
    for (const p of projects) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set);
  }, [projects]);

  const toggleFeatured = async (p: ProjectRecord) => {
    const res = await apiFetch<ProjectRecord>(`/api/v1/projects/${p.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ featured: !p.featured }),
    });
    if (res.ok) {
      setFeedback(
        `"${p.title}" ${!p.featured ? 'featured' : 'removed from featured'}.`
      );
      void fetchProjects();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const toggleStatus = async (p: ProjectRecord) => {
    const next = p.status === 'published' ? 'draft' : 'published';
    const res = await apiFetch<ProjectRecord>(`/api/v1/projects/${p.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) {
      setFeedback(`Project "${p.title}" marked as ${next}.`);
      void fetchProjects();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const res = await apiFetch<ProjectRecord>(`/api/v1/projects/${editing.id}`, {
      method: 'PATCH',
      body: JSON.stringify(editing),
    });
    setSaving(false);
    if (res.ok) {
      setEditing(null);
      setFeedback('Portfolio project updated and synced to website.');
      void fetchProjects();
    } else {
      setFeedback(res.error || 'Failed to update project.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/v1/projects/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    setDeleting(false);
    if (res.ok) {
      setFeedback(`Deleted project "${deleteTarget.title}".`);
      setDeleteTarget(null);
      void fetchProjects();
    } else {
      setFeedback(res.error || 'Unable to delete project.');
    }
  };

  return (
    <AdminShell
      title="Portfolio & Projects"
      subtitle="Manage case studies, app icons, device frame types, Play Store/website links, galleries, and ordering."
      requiredPermission="projects:read"
      actions={
        hasPermission('projects:write') && (
          <Link
            href="/admin/projects/create"
            className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold text-white whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Project</span>
          </Link>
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

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE7F5] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'published', 'draft', 'archived'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize ${
                statusFilter === st
                  ? 'bg-[#1274C0] text-white'
                  : 'border border-[#DCE7F5] bg-[#F7FAFF] text-[#4C6285]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter projects by category"
            className="h-9 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] px-3 text-xs font-semibold text-[#002060]"
          >
            <option value="all">All Categories</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#4C6285]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="h-9 w-56 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] pl-9 pr-3 text-xs text-[#002060]"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center text-xs text-[#4C6285]">
          Loading portfolio projects...
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-10 text-center text-xs text-[#4C6285]">
          No projects found matching your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => {
            const isPortrait = p.featuredImageUrl.includes('/images/portfolio/');
            return (
              <div
                key={p.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white shadow-xs"
              >
                <div>
                  <div className="relative h-44 overflow-hidden border-b border-[#DCE7F5] bg-[#EFF5FE]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.featuredImageUrl}
                      alt={p.title}
                      className={`h-full w-full ${
                        isPortrait ? 'object-contain p-2' : 'object-cover'
                      }`}
                    />
                    <div className="absolute left-3 top-3 flex max-w-[70%] items-center gap-1.5">
                      <span className="truncate rounded-lg bg-[#002060]/85 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-xs">
                        #{p.order} · {p.category}
                      </span>
                    </div>
                    <div className="absolute right-3 top-3 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleFeatured(p)}
                        title="Toggle Featured"
                        className={`rounded-lg p-1.5 backdrop-blur-xs ${
                          p.featured
                            ? 'bg-[#FF6C00] text-white'
                            : 'bg-white/90 text-[#4C6285]'
                        }`}
                      >
                        <Star className="h-3.5 w-3.5 fill-current" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(p)}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          p.status === 'published'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-amber-500 text-white'
                        }`}
                      >
                        {p.status}
                      </button>
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center gap-2.5">
                      {p.iconUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.iconUrl}
                          alt={`${p.title} icon`}
                          className="h-9 w-9 shrink-0 rounded-lg border border-[#DCE7F5] bg-white object-contain p-0.5"
                        />
                      )}
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-base font-bold text-[#002060]">
                          {p.title}
                        </h3>
                        <p className="truncate text-[11px] font-semibold text-[#1274C0]">
                          {p.platform}
                          {p.frameType ? ` · ${p.frameType} frame` : ''}
                        </p>
                      </div>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#4C6285]">
                      {p.shortSummary}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {p.technologies.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-[#F7FAFF] px-2 py-0.5 text-[10px] font-semibold text-[#4C6285]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#EFF5FE] px-4 py-3">
                  {p.status === 'published' ? (
                    <Link
                      href={`/portfolio/${p.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1274C0] hover:underline"
                    >
                      <span>/portfolio/{p.slug}</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  ) : (
                    <span className="text-[11px] font-semibold text-amber-600">
                      Hidden Draft (/portfolio/{p.slug})
                    </span>
                  )}

                  <div className="flex items-center gap-1.5">
                    {hasPermission('projects:write') && (
                      <button
                        type="button"
                        onClick={() => setEditing(structuredClone(p))}
                        className="rounded-lg border border-[#DCE7F5] p-1.5 text-[#002060] hover:border-[#1274C0]"
                        title="Edit Project"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {hasPermission('projects:delete') && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        title="Delete Project"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Project Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002060]/50 p-4">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#EFF5FE] pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#002060]">
                  Edit Project: {editing.title}
                </h3>
                <p className="text-[11px] text-[#4C6285]">
                  Changes sync automatically to /portfolio and /portfolio/{editing.slug}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {editing.status === 'published' && (
                  <Link
                    href={`/portfolio/${editing.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DCE7F5] px-2.5 py-1.5 text-[11px] font-semibold text-[#1274C0] hover:border-[#1274C0]"
                  >
                    <span>Preview</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                )}
                <button type="button" onClick={() => setEditing(null)}>
                  <X className="h-5 w-5 text-[#4C6285]" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <datalist id="admin-edit-project-categories">
                {ADMIN_PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold">Title *</label>
                  <input
                    required
                    value={editing.title}
                    onChange={(e) =>
                      setEditing({ ...editing, title: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Slug *</label>
                  <input
                    required
                    value={editing.slug}
                    onChange={(e) =>
                      setEditing({ ...editing, slug: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Category *</label>
                  <input
                    required
                    list="admin-edit-project-categories"
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Device Frame Type
                  </label>
                  <select
                    value={editing.frameType || 'mobile'}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        frameType: e.target.value as 'mobile' | 'browser' | 'dashboard',
                      })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  >
                    <option value="mobile">Mobile Device Mockup</option>
                    <option value="browser">Website Browser Frame</option>
                    <option value="dashboard">Full Dashboard / Software Frame</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Platform</label>
                  <input
                    value={editing.platform}
                    onChange={(e) =>
                      setEditing({ ...editing, platform: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={editing.order}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        order: Number(e.target.value) || 0,
                      })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Status</label>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        status: e.target.value as ProjectRecord['status'],
                      })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Industry</label>
                  <input
                    value={editing.industry || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, industry: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Client Details
                  </label>
                  <input
                    value={editing.clientDetails || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, clientDetails: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold">Tagline</label>
                <input
                  value={editing.tagline}
                  onChange={(e) =>
                    setEditing({ ...editing, tagline: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold">
                  Short Summary *
                </label>
                <textarea
                  required
                  rows={2}
                  value={editing.shortSummary}
                  onChange={(e) =>
                    setEditing({ ...editing, shortSummary: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCE7F5] p-3"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold">Overview *</label>
                <textarea
                  required
                  rows={3}
                  value={editing.overview}
                  onChange={(e) =>
                    setEditing({ ...editing, overview: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCE7F5] p-3"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">
                    App Icon URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={editing.iconUrl || ''}
                      onChange={(e) =>
                        setEditing({ ...editing, iconUrl: e.target.value })
                      }
                      placeholder="/images/portfolio/.../icon.webp"
                      className="h-9 flex-1 rounded-xl border border-[#DCE7F5] px-3"
                    />
                    <button
                      type="button"
                      onClick={() => setMediaTarget('icon')}
                      className="rounded-xl border border-[#DCE7F5] px-3 text-[#1274C0]"
                    >
                      <ImageIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-semibold">
                    Featured Image URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={editing.featuredImageUrl}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          featuredImageUrl: e.target.value,
                        })
                      }
                      className="h-9 flex-1 rounded-xl border border-[#DCE7F5] px-3"
                    />
                    <button
                      type="button"
                      onClick={() => setMediaTarget('featured')}
                      className="rounded-xl border border-[#DCE7F5] px-3 text-[#1274C0]"
                    >
                      <ImageIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="font-semibold">
                    Gallery Screenshots ({editing.galleryImages.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => setMediaTarget('gallery')}
                    className="font-semibold text-[#1274C0] hover:underline"
                  >
                    + Add Screenshot from Media
                  </button>
                </div>
                <div className="space-y-1.5">
                  {editing.galleryImages.map((img, idx) => (
                    <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                      <input
                        value={img.url}
                        onChange={(e) => {
                          const next = [...editing.galleryImages];
                          next[idx] = { ...next[idx], url: e.target.value };
                          setEditing({ ...editing, galleryImages: next });
                        }}
                        placeholder="Image URL"
                        className="h-8 rounded-lg border border-[#DCE7F5] px-2.5 sm:col-span-6"
                      />
                      <input
                        value={img.caption || ''}
                        onChange={(e) => {
                          const next = [...editing.galleryImages];
                          next[idx] = { ...next[idx], caption: e.target.value };
                          setEditing({ ...editing, galleryImages: next });
                        }}
                        placeholder="Caption"
                        className="h-8 rounded-lg border border-[#DCE7F5] px-2.5 sm:col-span-5"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...editing,
                            galleryImages: editing.galleryImages.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="flex h-8 items-center justify-center rounded-lg border border-red-200 px-2 text-red-600 sm:col-span-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold">
                    Google Play Store URL
                  </label>
                  <input
                    value={editing.googlePlayUrl || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, googlePlayUrl: e.target.value })
                    }
                    placeholder="https://play.google.com/store/apps/details?id=..."
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Apple App Store URL
                  </label>
                  <input
                    value={editing.appStoreUrl || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, appStoreUrl: e.target.value })
                    }
                    placeholder="https://apps.apple.com/..."
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Live Website URL
                  </label>
                  <input
                    value={editing.websiteUrl || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, websiteUrl: e.target.value })
                    }
                    placeholder="https://..."
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">
                    Technologies (comma separated)
                  </label>
                  <input
                    value={editing.technologies.join(', ')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        technologies: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Key Features (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={editing.features.join('\n')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        features: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE7F5] p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">
                    Business Requirements (one per line)
                  </label>
                  <textarea
                    rows={2}
                    value={(editing.requirements || []).join('\n')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        requirements: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE7F5] p-2.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Solution Approach (one per line)
                  </label>
                  <textarea
                    rows={2}
                    value={(editing.solutionApproach || []).join('\n')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        solutionApproach: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE7F5] p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">SEO Title</label>
                  <input
                    value={editing.seoTitle || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, seoTitle: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Meta Description
                  </label>
                  <input
                    value={editing.metaDescription || ''}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        metaDescription: e.target.value,
                      })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 pt-1 font-semibold text-[#002060]">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) =>
                    setEditing({ ...editing, featured: e.target.checked })
                  }
                />
                <span>Featured on Homepage</span>
              </label>

              <div className="flex justify-end gap-2 border-t border-[#EFF5FE] pt-3">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border border-[#DCE7F5] px-4 py-2 font-semibold text-[#4C6285]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-orange-primary rounded-xl px-4 py-2 font-bold text-white disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002060]/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-[#002060]">
              Delete Project?
            </h3>
            <p className="mt-2 leading-relaxed text-[#4C6285]">
              Are you sure you want to delete{' '}
              <strong>{deleteTarget.title}</strong>? It will be removed from the
              public portfolio immediately.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[#DCE7F5] px-4 py-2 font-semibold text-[#4C6285]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="rounded-xl bg-red-600 px-4 py-2 font-bold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete Project'}
              </button>
            </div>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={Boolean(mediaTarget)}
        onClose={() => setMediaTarget(null)}
        onSelect={(url) => {
          if (!editing) return;
          if (mediaTarget === 'featured') {
            setEditing({ ...editing, featuredImageUrl: url });
          } else if (mediaTarget === 'icon') {
            setEditing({ ...editing, iconUrl: url });
          } else if (mediaTarget === 'gallery') {
            setEditing({
              ...editing,
              galleryImages: [
                ...editing.galleryImages,
                { url, caption: editing.title },
              ],
            });
          }
        }}
      />
    </AdminShell>
  );
}
