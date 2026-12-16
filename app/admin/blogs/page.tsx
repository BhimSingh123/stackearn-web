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
import RichTextToolbar from '@/components/admin/RichTextToolbar';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { BlogRecord } from '@/packages/shared-types/src/index';

export default function AdminBlogsPage() {
  const { apiFetch, hasPermission } = useAdminAuth();
  const [blogs, setBlogs] = useState<BlogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState('');
  const [editing, setEditing] = useState<BlogRecord | null>(null);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BlogRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadBlogs = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (search.trim()) params.set('search', search.trim());
    const res = await apiFetch<BlogRecord[]>(`/api/v1/blogs?${params.toString()}`);
    if (res.ok && res.data) setBlogs(res.data);
    setLoading(false);
  }, [apiFetch, statusFilter, search]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadBlogs();
    });
    return () => {
      active = false;
    };
  }, [loadBlogs]);

  const togglePublish = async (b: BlogRecord) => {
    const nextStatus = b.status === 'published' ? 'draft' : 'published';
    const res = await apiFetch(`/api/v1/blogs/${b.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setFeedback(`Article "${b.title}" marked ${nextStatus}.`);
      void loadBlogs();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/v1/blogs/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    setDeleting(false);
    if (res.ok) {
      setFeedback(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      void loadBlogs();
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = await apiFetch(`/api/v1/blogs/${editing.id}`, {
      method: 'PATCH',
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      setEditing(null);
      setFeedback('Blog article updated and synced.');
      void loadBlogs();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  return (
    <AdminShell
      title="Blog / News"
      subtitle="Create, edit, schedule, and publish technical articles and company insights."
      requiredPermission="blogs:read"
      actions={
        hasPermission('blogs:write') && (
          <Link
            href="/admin/blogs/create"
            className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold text-white whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Post</span>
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

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE7F5] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap gap-2">
          {(['all', 'published', 'draft', 'scheduled'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize ${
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
            placeholder="Search blog posts..."
            className="h-9 w-64 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] pl-9 pr-3 text-xs text-[#002060]"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#DCE7F5] bg-[#F7FAFF] text-[#4C6285]">
              <tr>
                <th className="px-4 py-3 font-bold">Article Title</th>
                <th className="px-4 py-3 font-bold">Category</th>
                <th className="px-4 py-3 font-bold">Views</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Date</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF5FE]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#4C6285]">
                    Loading articles...
                  </td>
                </tr>
              ) : blogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#4C6285]">
                    No articles match your filter.
                  </td>
                </tr>
              ) : (
                blogs.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F7FAFF]">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#002060]">{b.title}</p>
                      <p className="text-[11px] text-[#4C6285]">/blog/{b.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-[#002060]">{b.category}</td>
                    <td className="px-4 py-3 font-semibold text-[#002060] tabular-nums">
                      {b.views.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => togglePublish(b)}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          b.status === 'published'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {b.status}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-[#4C6285] tabular-nums">
                      {b.publishedAt || b.createdAt.slice(0, 10)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/blog/${b.slug}`}
                          target="_blank"
                          className="rounded-lg border border-[#DCE7F5] bg-white p-1.5 text-[#1274C0]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                        {hasPermission('blogs:write') && (
                          <button
                            type="button"
                            onClick={() => setEditing(b)}
                            className="rounded-lg border border-[#DCE7F5] bg-white p-1.5 text-[#002060]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {hasPermission('blogs:delete') && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(b)}
                            className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600"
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

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002060]/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#002060]">
                Edit Blog Post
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
                  <label className="mb-1 block font-semibold">Status</label>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        status: e.target.value as BlogRecord['status'],
                      })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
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
                    onClick={() => setMediaOpen(true)}
                    className="rounded-xl border border-[#DCE7F5] px-3 text-[#1274C0]"
                  >
                    <ImageIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold">Excerpt</label>
                <textarea
                  rows={2}
                  value={editing.excerpt}
                  onChange={(e) =>
                    setEditing({ ...editing, excerpt: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCE7F5] p-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Article Body (Markdown)
                </label>
                <RichTextToolbar
                  value={editing.contentHtmlOrMarkdown}
                  onChange={(next) =>
                    setEditing({ ...editing, contentHtmlOrMarkdown: next })
                  }
                  rows={8}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">SEO Title</label>
                  <input
                    value={editing.seoTitle}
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
                    value={editing.metaDescription}
                    onChange={(e) =>
                      setEditing({ ...editing, metaDescription: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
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
                  Update Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(url) => {
          if (editing) setEditing({ ...editing, featuredImageUrl: url });
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Blog Post"
        message={
          deleteTarget
            ? `Permanently delete article "${deleteTarget.title}"?`
            : ''
        }
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </AdminShell>
  );
}
