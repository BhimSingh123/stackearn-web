'use client';

import { useCallback, useEffect, useState } from 'react';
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
import type { ProjectRecord } from '@/packages/shared-types/src/index';

export default function AdminProjectsPage() {
  const { apiFetch, hasPermission } = useAdminAuth();
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [feedback, setFeedback] = useState('');

  const [editing, setEditing] = useState<ProjectRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<'featured' | 'gallery' | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProjects = useCallback(async () => {
    const params = new URLSearchParams();
    params.set('limit', '100');
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (search.trim()) params.set('search', search.trim());
    const res = await apiFetch<ProjectRecord[]>(
      `/api/v1/projects?${params.toString()}`
    );
    if (res.ok && res.data) {
      setProjects(res.data);
    }
    setLoading(false);
  }, [apiFetch, statusFilter, search]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void fetchProjects();
    });
    return () => {
      active = false;
    };
  }, [fetchProjects]);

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
      subtitle="Manage case studies, gallery visuals, Play Store / website links, ordering, and featured toggles."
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
        <div className="flex flex-wrap gap-2">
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
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#4C6285]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="h-9 w-64 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] pl-9 pr-3 text-xs text-[#002060]"
          />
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
          {projects.map((p) => (
            <div
              key={p.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white shadow-xs"
            >
              <div>
                <div className="relative h-40 overflow-hidden border-b border-[#DCE7F5] bg-[#EFF5FE]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.featuredImageUrl}
                    alt={p.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span className="rounded-lg bg-[#002060]/85 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-xs">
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
                  <h3 className="font-display text-base font-bold text-[#002060]">
                    {p.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] font-semibold text-[#1274C0]">
                    {p.platform}
                  </p>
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
                <Link
                  href={`/portfolio/${p.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1274C0] hover:underline"
                >
                  <span>/portfolio/{p.slug}</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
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
          ))}
        </div>
      )}

      {/* Edit Project Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002060]/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#002060]">
                Edit Project: {editing.title}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5 text-[#4C6285]" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                  <label className="mb-1 block font-semibold">Category</label>
                  <input
                    value={editing.category}
                    onChange={(e) =>
                      setEditing({ ...editing, category: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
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

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="font-semibold">Gallery Images</label>
                  <button
                    type="button"
                    onClick={() => setMediaTarget('gallery')}
                    className="font-semibold text-[#1274C0] hover:underline"
                  >
                    + Add Gallery Image
                  </button>
                </div>
                <div className="space-y-1.5">
                  {editing.galleryImages.map((img, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        value={img.url}
                        onChange={(e) => {
                          const next = [...editing.galleryImages];
                          next[idx] = { ...next[idx], url: e.target.value };
                          setEditing({ ...editing, galleryImages: next });
                        }}
                        className="h-8 flex-1 rounded-lg border border-[#DCE7F5] px-2.5"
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
                        className="rounded-lg border border-red-200 p-1.5 text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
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
                <div>
                  <label className="mb-1 block font-semibold">
                    Website URL
                  </label>
                  <input
                    value={editing.websiteUrl || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, websiteUrl: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Google Play URL
                  </label>
                  <input
                    value={editing.googlePlayUrl || ''}
                    onChange={(e) =>
                      setEditing({ ...editing, googlePlayUrl: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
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
                  className="w-full rounded-xl border border-[#DCE7F5] p-3"
                />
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
