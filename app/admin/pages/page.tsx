'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ExternalLink,
  Image as ImageIcon,
  Plus,
  Save,
  X,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import MediaPickerModal from '@/components/admin/MediaPickerModal';
import RichTextToolbar from '@/components/admin/RichTextToolbar';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { PageRecord } from '@/packages/shared-types/src/index';

export default function AdminPagesPage() {
  const { apiFetch, hasPermission } = useAdminAuth();
  const [pages, setPages] = useState<PageRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [draft, setDraft] = useState<PageRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [mediaTarget, setMediaTarget] = useState<
    'heroImage' | 'homeHero' | 'founderPhoto' | 'ogImage' | null
  >(null);

  // Add Page modal
  const [addOpen, setAddOpen] = useState(false);
  const [newPage, setNewPage] = useState({
    title: '',
    slug: '',
    heroHeadline: '',
    seoTitle: '',
    metaDescription: '',
  });

  const loadPages = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<PageRecord[]>('/api/v1/pages');
    if (res.ok && res.data) {
      setPages(res.data);
      const first = res.data[0];
      if (first && !selectedId) {
        setSelectedId(first.id);
        setDraft(structuredClone(first));
      } else if (selectedId) {
        const match = res.data.find((p) => p.id === selectedId);
        if (match) setDraft(structuredClone(match));
      }
    }
    setLoading(false);
  }, [apiFetch, selectedId]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadPages();
    });
    return () => {
      active = false;
    };
  }, [loadPages]);

  const selectPage = (page: PageRecord) => {
    setSelectedId(page.id);
    setDraft(structuredClone(page));
    setFeedback('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    const res = await apiFetch<PageRecord>(`/api/v1/pages/${draft.id}`, {
      method: 'PUT',
      body: JSON.stringify(draft),
    });
    setSaving(false);
    if (res.ok && res.data) {
      setFeedback(`Saved "/${draft.slug === 'home' ? '' : draft.slug}" and synced to live site.`);
      setPages((prev) => prev.map((p) => (p.id === res.data!.id ? res.data! : p)));
      setDraft(structuredClone(res.data));
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<PageRecord>('/api/v1/pages', {
      method: 'POST',
      body: JSON.stringify(newPage),
    });
    if (res.ok && res.data) {
      setAddOpen(false);
      setNewPage({
        title: '',
        slug: '',
        heroHeadline: '',
        seoTitle: '',
        metaDescription: '',
      });
      setPages((prev) => [...prev, res.data!]);
      selectPage(res.data);
      setFeedback('Page created.');
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const publicUrl =
    draft?.slug === 'home' ? '/' : `/${draft?.slug || ''}`;

  return (
    <AdminShell
      title="Pages Management"
      subtitle="Edit page headlines, homepage sections, About Us founder & mission, and SEO metadata."
      requiredPermission="pages:read"
      actions={
        hasPermission('pages:write') && (
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Page</span>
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

      {loading ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center text-xs text-[#4C6285]">
          Loading CMS pages...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Page List */}
          <div className="rounded-2xl border border-[#DCE7F5] bg-white p-3 shadow-xs lg:col-span-3">
            <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#4C6285]">
              Website Pages ({pages.length})
            </p>
            <div className="space-y-1">
              {pages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPage(p)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition-colors ${
                    draft?.id === p.id
                      ? 'bg-[#1274C0] font-bold text-white'
                      : 'text-[#002060] hover:bg-[#EFF5FE]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate">{p.title}</p>
                    <p
                      className={`truncate text-[10px] ${
                        draft?.id === p.id ? 'text-white/80' : 'text-[#4C6285]'
                      }`}
                    >
                      /{p.slug === 'home' ? '' : p.slug}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      draft?.id === p.id
                        ? 'bg-white/20 text-white'
                        : p.status === 'published'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {p.status}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Editor Panel */}
          {draft && (
            <form
              onSubmit={handleSave}
              className="space-y-5 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs lg:col-span-9"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFF5FE] pb-4">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#002060]">
                    Edit Page: {draft.title}
                  </h2>
                  <p className="text-[11px] text-[#4C6285]">
                    Last updated: {new Date(draft.updatedAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={publicUrl}
                    target="_blank"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE7F5] px-3 font-semibold text-[#1274C0] hover:border-[#1274C0]"
                  >
                    <span>View Page</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  {hasPermission('pages:write') && (
                    <button
                      type="submit"
                      disabled={saving}
                      className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-4 font-bold text-white"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>{saving ? 'Saving...' : 'Update Page'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold">Page Title</label>
                  <input
                    value={draft.title}
                    onChange={(e) =>
                      setDraft({ ...draft, title: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Slug</label>
                  <input
                    value={draft.slug}
                    disabled
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] px-3 text-[#4C6285]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Status</label>
                  <select
                    value={draft.status}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        status: e.target.value as PageRecord['status'],
                      })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              {/* Homepage Specific Hero & Sections */}
              {draft.slug === 'home' && draft.homeHero && (
                <div className="space-y-4 rounded-2xl border border-[#DCE7F5] bg-[#F7FAFF] p-4">
                  <h3 className="font-display text-sm font-bold text-[#002060]">
                    Homepage Hero & Section Controls
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-semibold">
                        Badge Text
                      </label>
                      <input
                        value={draft.homeHero.badgeText}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            homeHero: {
                              ...draft.homeHero!,
                              badgeText: e.target.value,
                            },
                          })
                        }
                        className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">
                        Starting Price Value
                      </label>
                      <input
                        value={draft.homeHero.startingPriceValue}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            homeHero: {
                              ...draft.homeHero!,
                              startingPriceValue: e.target.value,
                            },
                          })
                        }
                        className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">
                        Headline Line 1
                      </label>
                      <input
                        value={draft.homeHero.headlineLine1}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            homeHero: {
                              ...draft.homeHero!,
                              headlineLine1: e.target.value,
                            },
                          })
                        }
                        className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">
                        Headline Highlight (Blue)
                      </label>
                      <input
                        value={draft.homeHero.headlineHighlight}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            homeHero: {
                              ...draft.homeHero!,
                              headlineHighlight: e.target.value,
                            },
                          })
                        }
                        className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">
                        Primary CTA Label
                      </label>
                      <input
                        value={draft.homeHero.primaryCtaText}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            homeHero: {
                              ...draft.homeHero!,
                              primaryCtaText: e.target.value,
                            },
                          })
                        }
                        className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">
                        Hero Banner Visual
                      </label>
                      <div className="flex gap-2">
                        <input
                          value={draft.homeHero.heroImageUrl}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              homeHero: {
                                ...draft.homeHero!,
                                heroImageUrl: e.target.value,
                              },
                            })
                          }
                          className="h-9 flex-1 rounded-xl border border-[#DCE7F5] bg-white px-3"
                        />
                        <button
                          type="button"
                          onClick={() => setMediaTarget('homeHero')}
                          className="rounded-xl border border-[#DCE7F5] bg-white px-3 text-[#1274C0]"
                        >
                          <ImageIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">
                      Subheadline
                    </label>
                    <textarea
                      rows={2}
                      value={draft.homeHero.subheadline}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          homeHero: {
                            ...draft.homeHero!,
                            subheadline: e.target.value,
                          },
                        })
                      }
                      className="w-full rounded-xl border border-[#DCE7F5] bg-white p-3"
                    />
                  </div>

                  {draft.sections && (
                    <div>
                      <p className="mb-2 font-bold text-[#002060]">
                        Homepage Sections Visibility
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {draft.sections.map((sec, idx) => (
                          <label
                            key={sec.id}
                            className="flex items-center gap-2 rounded-xl border border-[#DCE7F5] bg-white px-3 py-2"
                          >
                            <input
                              type="checkbox"
                              checked={sec.enabled}
                              onChange={(e) => {
                                const next = [...draft.sections!];
                                next[idx] = {
                                  ...next[idx],
                                  enabled: e.target.checked,
                                };
                                setDraft({ ...draft, sections: next });
                              }}
                            />
                            <span className="truncate font-semibold text-[#002060]">
                              {sec.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* About Page Content Editor */}
              {draft.slug === 'about' && draft.aboutContent && (
                <div className="space-y-4 rounded-2xl border border-[#DCE7F5] bg-[#F7FAFF] p-4">
                  <h3 className="font-display text-sm font-bold text-[#002060]">
                    About Us: Mission, Vision & Founder Profile
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-semibold">
                        Mission Statement
                      </label>
                      <textarea
                        rows={3}
                        value={draft.aboutContent.missionText}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            aboutContent: {
                              ...draft.aboutContent!,
                              missionText: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-[#DCE7F5] bg-white p-3"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">
                        Vision Statement
                      </label>
                      <textarea
                        rows={3}
                        value={draft.aboutContent.visionText}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            aboutContent: {
                              ...draft.aboutContent!,
                              visionText: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded-xl border border-[#DCE7F5] bg-white p-3"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">
                        Founder Name
                      </label>
                      <input
                        value={draft.aboutContent.founderName}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            aboutContent: {
                              ...draft.aboutContent!,
                              founderName: e.target.value,
                            },
                          })
                        }
                        className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-semibold">
                        Founder Photo URL
                      </label>
                      <div className="flex gap-2">
                        <input
                          value={draft.aboutContent.founderPhotoUrl}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              aboutContent: {
                                ...draft.aboutContent!,
                                founderPhotoUrl: e.target.value,
                              },
                            })
                          }
                          className="h-9 flex-1 rounded-xl border border-[#DCE7F5] bg-white px-3"
                        />
                        <button
                          type="button"
                          onClick={() => setMediaTarget('founderPhoto')}
                          className="rounded-xl border border-[#DCE7F5] bg-white px-3 text-[#1274C0]"
                        >
                          <ImageIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Standard Hero & Rich Markdown Content */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">
                    Hero Badge / Eyebrow
                  </label>
                  <input
                    value={draft.heroBadge || ''}
                    onChange={(e) =>
                      setDraft({ ...draft, heroBadge: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Hero Headline
                  </label>
                  <input
                    value={draft.heroHeadline || ''}
                    onChange={(e) =>
                      setDraft({ ...draft, heroHeadline: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold">
                  Hero Description
                </label>
                <textarea
                  rows={2}
                  value={draft.heroDescription || ''}
                  onChange={(e) =>
                    setDraft({ ...draft, heroDescription: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCE7F5] p-3"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-semibold">
                  Rich Page Body / Editorial Content
                </label>
                <RichTextToolbar
                  value={draft.bodyMarkdown || ''}
                  onChange={(next) =>
                    setDraft({ ...draft, bodyMarkdown: next })
                  }
                  rows={7}
                />
              </div>

              {/* SEO Settings */}
              <div className="rounded-2xl border border-[#DCE7F5] bg-[#F7FAFF] p-4">
                <h3 className="mb-3 font-display text-sm font-bold text-[#002060]">
                  Page SEO Metadata
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">SEO Title</label>
                    <input
                      value={draft.seoTitle}
                      onChange={(e) =>
                        setDraft({ ...draft, seoTitle: e.target.value })
                      }
                      className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">
                      Canonical URL
                    </label>
                    <input
                      value={draft.canonicalUrl || ''}
                      onChange={(e) =>
                        setDraft({ ...draft, canonicalUrl: e.target.value })
                      }
                      className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
                    />
                  </div>
                </div>
                <div className="mt-3">
                  <label className="mb-1 block font-semibold">
                    Meta Description
                  </label>
                  <textarea
                    rows={2}
                    value={draft.metaDescription}
                    onChange={(e) =>
                      setDraft({ ...draft, metaDescription: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DCE7F5] bg-white p-3"
                  />
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002060]/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#002060]">
                Create Custom CMS Page
              </h3>
              <button type="button" onClick={() => setAddOpen(false)}>
                <X className="h-5 w-5 text-[#4C6285]" />
              </button>
            </div>
            <form onSubmit={handleCreatePage} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold">Page Title *</label>
                <input
                  required
                  value={newPage.title}
                  onChange={(e) =>
                    setNewPage({ ...newPage, title: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">URL Slug *</label>
                <input
                  required
                  value={newPage.slug}
                  onChange={(e) =>
                    setNewPage({ ...newPage, slug: e.target.value })
                  }
                  placeholder="e.g. mobile-app-jaipur"
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Hero Headline
                </label>
                <input
                  value={newPage.heroHeadline}
                  onChange={(e) =>
                    setNewPage({ ...newPage, heroHeadline: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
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
                  Create Page
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaPickerModal
        open={Boolean(mediaTarget)}
        onClose={() => setMediaTarget(null)}
        onSelect={(url) => {
          if (!draft) return;
          if (mediaTarget === 'homeHero' && draft.homeHero) {
            setDraft({
              ...draft,
              homeHero: { ...draft.homeHero, heroImageUrl: url },
            });
          } else if (mediaTarget === 'founderPhoto' && draft.aboutContent) {
            setDraft({
              ...draft,
              aboutContent: { ...draft.aboutContent, founderPhotoUrl: url },
            });
          } else if (mediaTarget === 'ogImage') {
            setDraft({ ...draft, ogImageUrl: url });
          } else if (mediaTarget === 'heroImage') {
            setDraft({ ...draft, heroImageUrl: url });
          }
        }}
      />
    </AdminShell>
  );
}
