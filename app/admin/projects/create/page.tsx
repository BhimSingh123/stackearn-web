'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Image as ImageIcon, Save } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import MediaPickerModal from '@/components/admin/MediaPickerModal';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

export default function AdminCreateProjectPage() {
  const router = useRouter();
  const { apiFetch } = useAdminAuth();
  const [mediaOpen, setMediaOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: '',
    slug: '',
    category: 'Web Application',
    platform: 'Web & Cloud',
    tagline: '',
    shortSummary: '',
    overview: '',
    featuredImageUrl: '/assets/aistudio/image_9bbb4f97.png',
    technologiesText: 'Next.js, TypeScript, Node.js, MongoDB',
    featuresText:
      'Responsive Corporate UI\nReal-time Admin Control\nSEO Optimized Architecture',
    websiteUrl: '',
    googlePlayUrl: '',
    status: 'published' as 'published' | 'draft',
    featured: true,
    seoTitle: '',
    metaDescription: '',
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
    const res = await apiFetch('/api/v1/projects', {
      method: 'POST',
      body: JSON.stringify({
        slug: form.slug,
        title: form.title,
        category: form.category,
        platform: form.platform,
        tagline: form.tagline,
        shortSummary: form.shortSummary,
        overview: form.overview,
        featuredImageUrl: form.featuredImageUrl,
        galleryImages: [{ url: form.featuredImageUrl, caption: form.title }],
        technologies: form.technologiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        features: form.featuresText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        websiteUrl: form.websiteUrl,
        googlePlayUrl: form.googlePlayUrl,
        status: form.status,
        featured: form.featured,
        order: 99,
        seoTitle: form.seoTitle || form.title,
        metaDescription: form.metaDescription || form.shortSummary,
      }),
    });
    setSaving(false);
    if (res.ok) {
      router.push('/admin/projects');
    } else {
      setError(res.error || 'Failed to create project.');
    }
  };

  return (
    <AdminShell
      title="Create Project"
      subtitle="Publish a new portfolio case study to StackEarn.com."
      requiredPermission="projects:write"
      actions={
        <Link
          href="/admin/projects"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#002060]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Projects</span>
        </Link>
      }
    >
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-4xl space-y-5 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs"
      >
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 font-semibold text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-semibold text-[#002060]">
              Project Title *
            </label>
            <input
              required
              value={form.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. StackEarn FinTech Hub"
              className="h-10 w-full rounded-xl border border-[#DCE7F5] px-3"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[#002060]">
              URL Slug *
            </label>
            <input
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="stackearn-fintech-hub"
              className="h-10 w-full rounded-xl border border-[#DCE7F5] px-3"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[#002060]">
              Category *
            </label>
            <input
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#DCE7F5] px-3"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[#002060]">
              Platform *
            </label>
            <input
              required
              value={form.platform}
              onChange={(e) => setForm({ ...form, platform: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#DCE7F5] px-3"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block font-semibold text-[#002060]">
            Tagline *
          </label>
          <input
            required
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            placeholder="High-performance enterprise solution"
            className="h-10 w-full rounded-xl border border-[#DCE7F5] px-3"
          />
        </div>

        <div>
          <label className="mb-1 block font-semibold text-[#002060]">
            Short Summary *
          </label>
          <textarea
            required
            rows={2}
            value={form.shortSummary}
            onChange={(e) => setForm({ ...form, shortSummary: e.target.value })}
            className="w-full rounded-xl border border-[#DCE7F5] p-3"
          />
        </div>

        <div>
          <label className="mb-1 block font-semibold text-[#002060]">
            Case Study Overview *
          </label>
          <textarea
            required
            rows={4}
            value={form.overview}
            onChange={(e) => setForm({ ...form, overview: e.target.value })}
            className="w-full rounded-xl border border-[#DCE7F5] p-3"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-semibold text-[#002060]">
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
                <span>Media</span>
              </button>
            </div>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[#002060]">
              Technologies (comma separated)
            </label>
            <input
              value={form.technologiesText}
              onChange={(e) =>
                setForm({ ...form, technologiesText: e.target.value })
              }
              className="h-10 w-full rounded-xl border border-[#DCE7F5] px-3"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block font-semibold text-[#002060]">
            Key Features (one per line)
          </label>
          <textarea
            rows={3}
            value={form.featuresText}
            onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
            className="w-full rounded-xl border border-[#DCE7F5] p-3"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block font-semibold text-[#002060]">
              Live Website URL
            </label>
            <input
              value={form.websiteUrl}
              onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#DCE7F5] px-3"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[#002060]">
              Publish Status
            </label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as 'published' | 'draft',
                })
              }
              className="h-10 w-full rounded-xl border border-[#DCE7F5] px-3"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 font-semibold text-[#002060]">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm({ ...form, featured: e.target.checked })
                }
              />
              <span>Feature on Homepage</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-[#EFF5FE] pt-4">
          <Link
            href="/admin/projects"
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
            <span>{saving ? 'Saving...' : 'Publish Project'}</span>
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
