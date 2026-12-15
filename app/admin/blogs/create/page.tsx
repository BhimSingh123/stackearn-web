'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Image as ImageIcon, Save } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import MediaPickerModal from '@/components/admin/MediaPickerModal';
import RichTextToolbar from '@/components/admin/RichTextToolbar';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

export default function AdminCreateBlogPage() {
  const router = useRouter();
  const { apiFetch, user } = useAdminAuth();
  const [mediaOpen, setMediaOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    slug: '',
    category: 'Development',
    tagsText: 'Next.js, Web Development, StackEarn',
    author: user?.name || 'Bhim Singh Saini',
    excerpt: '',
    contentHtmlOrMarkdown:
      '## Introduction\n\nWrite your article content here using headings, bullet points, and code blocks.\n\n## Key Takeaways\n\n- Scalable architecture\n- Fast mobile-first experience\n- Conversion-focused design',
    featuredImageUrl: '/assets/aistudio/image_9bbb4f97.png',
    status: 'published' as 'published' | 'draft' | 'scheduled',
    seoTitle: '',
    metaDescription: '',
    canonicalUrl: '',
  });

  const handleTitleChange = (title: string) => {
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    setForm((prev) => ({ ...prev, title, slug: prev.slug || slug }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const res = await apiFetch('/api/v1/blogs', {
      method: 'POST',
      body: JSON.stringify({
        slug: form.slug,
        title: form.title,
        category: form.category,
        tags: form.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        author: form.author,
        excerpt: form.excerpt,
        contentHtmlOrMarkdown: form.contentHtmlOrMarkdown,
        featuredImageUrl: form.featuredImageUrl,
        ogImageUrl: form.featuredImageUrl,
        canonicalUrl: form.canonicalUrl || `/blog/${form.slug}`,
        seoTitle: form.seoTitle || `${form.title} | StackEarn IT Solutions`,
        metaDescription: form.metaDescription || form.excerpt,
        relatedSlugs: [],
        status: form.status,
      }),
    });
    setSaving(false);
    if (res.ok) {
      router.push('/admin/blogs');
    } else {
      setError(res.error || 'Failed to publish blog article.');
    }
  };

  return (
    <AdminShell
      title="Create Blog Post"
      subtitle="Write and publish technical blogs or save drafts for later."
      requiredPermission="blogs:write"
      actions={
        <Link
          href="/admin/blogs"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#002060]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Blogs</span>
        </Link>
      }
    >
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-5xl space-y-5 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs"
      >
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 font-semibold text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-semibold">Article Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. Scalable SaaS Architecture in 2026"
              className="h-10 w-full rounded-xl border border-[#DCE7F5] px-3"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">URL Slug *</label>
            <input
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#DCE7F5] px-3"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Category *</label>
            <input
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#DCE7F5] px-3"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Author *</label>
            <input
              required
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#DCE7F5] px-3"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">
              Featured Image URL *
            </label>
            <div className="flex gap-2">
              <input
                required
                value={form.featuredImageUrl}
                onChange={(e) =>
                  setForm({ ...form, featuredImageUrl: e.target.value })
                }
                className="h-10 flex-1 rounded-xl border border-[#DCE7F5] px-3"
              />
              <button
                type="button"
                onClick={() => setMediaOpen(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] px-3 font-semibold text-[#1274C0]"
              >
                <ImageIcon className="h-4 w-4" />
                <span>Pick</span>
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
                  status: e.target.value as 'published' | 'draft' | 'scheduled',
                })
              }
              className="h-10 w-full rounded-xl border border-[#DCE7F5] px-3"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block font-semibold">Short Excerpt *</label>
          <textarea
            required
            rows={2}
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            className="w-full rounded-xl border border-[#DCE7F5] p-3"
          />
        </div>

        <div>
          <label className="mb-1.5 block font-semibold">
            Article Body (Markdown) *
          </label>
          <RichTextToolbar
            value={form.contentHtmlOrMarkdown}
            onChange={(next) =>
              setForm({ ...form, contentHtmlOrMarkdown: next })
            }
            rows={12}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#DCE7F5] bg-[#F7FAFF] p-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-semibold">SEO Title</label>
            <input
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">
              Tags (comma separated)
            </label>
            <input
              value={form.tagsText}
              onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
              className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold">Meta Description</label>
            <input
              value={form.metaDescription}
              onChange={(e) =>
                setForm({ ...form, metaDescription: e.target.value })
              }
              className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Link
            href="/admin/blogs"
            className="rounded-xl border border-[#DCE7F5] px-4 py-2.5 font-semibold text-[#4C6285]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="btn-orange-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 font-bold text-white"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Blog Post'}</span>
          </button>
        </div>
      </form>

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(url) => setForm({ ...form, featuredImageUrl: url })}
      />
    </AdminShell>
  );
}
