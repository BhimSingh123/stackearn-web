'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Globe, Plus, Save, Trash2, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type {
  RedirectRuleRecord,
  SeoSettingsConfig,
} from '@/packages/shared-types/src/index';

export default function AdminSeoPage() {
  const { apiFetch } = useAdminAuth();
  const [seo, setSeo] = useState<SeoSettingsConfig | null>(null);
  const [redirects, setRedirects] = useState<RedirectRuleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const [newRule, setNewRule] = useState({
    fromPath: '',
    toPath: '',
    statusCode: 301 as 301 | 302,
  });
  const [deleteRule, setDeleteRule] = useState<RedirectRuleRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadSeo = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<{
      settings: SeoSettingsConfig;
      redirects: RedirectRuleRecord[];
    }>('/api/v1/seo');
    if (res.ok && res.data) {
      setSeo(res.data.settings);
      setRedirects(res.data.redirects);
    }
    setLoading(false);
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadSeo();
    });
    return () => {
      active = false;
    };
  }, [loadSeo]);

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seo) return;
    setSaving(true);
    const res = await apiFetch<SeoSettingsConfig>('/api/v1/seo', {
      method: 'PUT',
      body: JSON.stringify(seo),
    });
    setSaving(false);
    if (res.ok) {
      setFeedback('Global SEO defaults, analytics tags, and robots config saved.');
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const handleAddRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<RedirectRuleRecord>('/api/v1/seo', {
      method: 'POST',
      body: JSON.stringify(newRule),
    });
    if (res.ok) {
      setNewRule({ fromPath: '', toPath: '', statusCode: 301 });
      setFeedback('Redirect rule added.');
      void loadSeo();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const confirmDeleteRedirect = async () => {
    if (!deleteRule) return;
    setDeleting(true);
    const res = await apiFetch(`/api/v1/seo/${deleteRule.id}`, {
      method: 'DELETE',
    });
    setDeleting(false);
    if (res.ok) {
      setFeedback(`Deleted redirect ${deleteRule.fromPath}.`);
      setDeleteRule(null);
      void loadSeo();
    }
  };

  return (
    <AdminShell
      title="SEO, Sitemap & Redirects"
      subtitle="Manage global Open Graph defaults, Google Analytics/GSC tags, robots.txt, and 301/302 redirects."
      requiredPermission="seo:manage"
      actions={
        <div className="flex items-center gap-2">
          <Link
            href="/sitemap.xml"
            target="_blank"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#1274C0]"
          >
            <span>sitemap.xml</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
          <Link
            href="/robots.txt"
            target="_blank"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#1274C0]"
          >
            <span>robots.txt</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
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

      {loading || !seo ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center text-xs text-[#4C6285]">
          Loading SEO configuration...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveSeo}
            className="space-y-4 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs lg:col-span-7"
          >
            <div className="flex items-center justify-between border-b border-[#EFF5FE] pb-4">
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-[#1274C0]" />
                <h2 className="font-display text-base font-bold text-[#002060]">
                  Global SEO & Analytics Tags
                </h2>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-4 font-bold text-white"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? 'Saving...' : 'Save SEO Settings'}</span>
              </button>
            </div>

            <div>
              <label className="mb-1 block font-semibold">
                Default Meta Title
              </label>
              <input
                value={seo.defaultTitle}
                onChange={(e) =>
                  setSeo({ ...seo, defaultTitle: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold">
                Default Meta Description
              </label>
              <textarea
                rows={3}
                value={seo.defaultDescription}
                onChange={(e) =>
                  setSeo({ ...seo, defaultDescription: e.target.value })
                }
                className="w-full rounded-xl border border-[#DCE7F5] p-3"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold">
                Meta Keywords (comma separated)
              </label>
              <input
                value={seo.defaultKeywords.join(', ')}
                onChange={(e) =>
                  setSeo({
                    ...seo,
                    defaultKeywords: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-semibold">
                  Google Analytics 4 ID
                </label>
                <input
                  value={seo.googleAnalyticsId}
                  onChange={(e) =>
                    setSeo({ ...seo, googleAnalyticsId: e.target.value })
                  }
                  placeholder="G-XXXXXXXXXX"
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Google Search Console Verification Tag
                </label>
                <input
                  value={seo.googleSearchConsoleTag}
                  onChange={(e) =>
                    setSeo({ ...seo, googleSearchConsoleTag: e.target.value })
                  }
                  placeholder="verification token"
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold">
                Robots.txt Disallow Paths (one per line)
              </label>
              <textarea
                rows={3}
                value={seo.robotsDisallowPaths.join('\n')}
                onChange={(e) =>
                  setSeo({
                    ...seo,
                    robotsDisallowPaths: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full rounded-xl border border-[#DCE7F5] p-3 font-mono text-[11px]"
              />
            </div>
          </form>

          {/* 301 / 302 Redirects Manager */}
          <div className="space-y-4 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs lg:col-span-5">
            <h2 className="font-display text-base font-bold text-[#002060]">
              URL Redirects Manager
            </h2>
            <form onSubmit={handleAddRedirect} className="space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  required
                  value={newRule.fromPath}
                  onChange={(e) =>
                    setNewRule({ ...newRule, fromPath: e.target.value })
                  }
                  placeholder="/old-path"
                  className="h-9 rounded-xl border border-[#DCE7F5] px-3"
                />
                <input
                  required
                  value={newRule.toPath}
                  onChange={(e) =>
                    setNewRule({ ...newRule, toPath: e.target.value })
                  }
                  placeholder="/new-path"
                  className="h-9 rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={newRule.statusCode}
                  onChange={(e) =>
                    setNewRule({
                      ...newRule,
                      statusCode: Number(e.target.value) === 302 ? 302 : 301,
                    })
                  }
                  className="h-9 rounded-xl border border-[#DCE7F5] px-3"
                >
                  <option value={301}>301 Permanent</option>
                  <option value={302}>302 Temporary</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1274C0] font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Redirect</span>
                </button>
              </div>
            </form>

            <div className="divide-y divide-[#EFF5FE]">
              {redirects.length === 0 ? (
                <p className="py-4 text-[#4C6285]">
                  No custom redirect rules added yet.
                </p>
              ) : (
                redirects.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between py-2.5"
                  >
                    <div>
                      <p className="font-bold text-[#002060]">
                        {r.fromPath} → {r.toPath}
                      </p>
                      <p className="text-[11px] text-[#4C6285]">
                        HTTP {r.statusCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteRule(r)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleteRule)}
        title="Delete Redirect Rule"
        message={
          deleteRule
            ? `Remove redirect rule ${deleteRule.fromPath} -> ${deleteRule.toPath}?`
            : ''
        }
        busy={deleting}
        onCancel={() => setDeleteRule(null)}
        onConfirm={() => void confirmDeleteRedirect()}
      />
    </AdminShell>
  );
}
