'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Image as ImageIcon, Play, Save, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import MediaPickerModal from '@/components/admin/MediaPickerModal';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { FeaturedAppConfig } from '@/packages/shared-types/src/index';

export default function AdminFeaturedAppPage() {
  const { apiFetch } = useAdminAuth();
  const [config, setConfig] = useState<FeaturedAppConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [mediaTarget, setMediaTarget] = useState<'icon' | 'preview' | null>(null);

  const loadConfig = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<FeaturedAppConfig>('/api/v1/featured-app');
    if (res.ok && res.data) setConfig(res.data);
    setLoading(false);
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadConfig();
    });
    return () => {
      active = false;
    };
  }, [loadConfig]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setSaving(true);
    const res = await apiFetch<FeaturedAppConfig>('/api/v1/featured-app', {
      method: 'PUT',
      body: JSON.stringify(config),
    });
    setSaving(false);
    if (res.ok && res.data) {
      setConfig(res.data);
      setFeedback('Featured App banner updated and synced to footer.');
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  return (
    <AdminShell
      title="Featured App (Beego Live)"
      subtitle="Control the Featured App banner, highlights, preview imagery, and Google Play link."
      requiredPermission="featured_app:manage"
    >
      {feedback && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-[#1274C0]/30 bg-[#EFF5FE] px-4 py-2.5 text-xs font-semibold text-[#002060]">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {loading || !config ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center text-xs text-[#4C6285]">
          Loading Featured App configuration...
        </div>
      ) : (
        <div className="space-y-6">
          {/* Live Banner Preview */}
          <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 shadow-xs">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#4C6285]">
              Live Banner Preview
            </p>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DCE7F5] bg-[#F7FAFF] p-5">
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={config.iconUrl}
                  alt={config.appName}
                  className="h-14 w-14 rounded-2xl border border-[#DCE7F5] object-cover shadow-xs"
                />
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF6C00]">
                    {config.badgeText}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display text-lg font-extrabold text-[#002060]">
                      {config.appName}
                    </h3>
                    {config.verified && (
                      <CheckCircle2 className="h-4 w-4 text-[#1274C0]" />
                    )}
                  </div>
                  <p className="max-w-lg text-xs text-[#4C6285]">
                    {config.shortDescription}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-2 rounded-xl bg-[#1274C0] px-4 py-2.5 text-xs font-bold text-white">
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{config.ctaText}</span>
              </span>
            </div>
          </div>

          <form
            onSubmit={handleSave}
            className="space-y-4 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs"
          >
            <div className="flex items-center justify-between border-b border-[#EFF5FE] pb-4">
              <label className="inline-flex items-center gap-2 font-bold text-[#002060]">
                <input
                  type="checkbox"
                  checked={config.visible}
                  onChange={(e) =>
                    setConfig({ ...config, visible: e.target.checked })
                  }
                />
                <span>Show Featured App Banner on Public Website</span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-4 font-bold text-white"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? 'Updating...' : 'Update Featured App'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-semibold">App Name</label>
                <input
                  required
                  value={config.appName}
                  onChange={(e) =>
                    setConfig({ ...config, appName: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">Badge Label</label>
                <input
                  value={config.badgeText}
                  onChange={(e) =>
                    setConfig({ ...config, badgeText: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Google Play Store Link
                </label>
                <input
                  required
                  value={config.googlePlayUrl}
                  onChange={(e) =>
                    setConfig({ ...config, googlePlayUrl: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">CTA Button Label</label>
                <input
                  value={config.ctaText}
                  onChange={(e) =>
                    setConfig({ ...config, ctaText: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">App Icon URL</label>
                <div className="flex gap-2">
                  <input
                    value={config.iconUrl}
                    onChange={(e) =>
                      setConfig({ ...config, iconUrl: e.target.value })
                    }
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
                  App Preview Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    value={config.previewImageUrl}
                    onChange={(e) =>
                      setConfig({ ...config, previewImageUrl: e.target.value })
                    }
                    className="h-9 flex-1 rounded-xl border border-[#DCE7F5] px-3"
                  />
                  <button
                    type="button"
                    onClick={() => setMediaTarget('preview')}
                    className="rounded-xl border border-[#DCE7F5] px-3 text-[#1274C0]"
                  >
                    <ImageIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold">
                Short Description
              </label>
              <textarea
                rows={2}
                value={config.shortDescription}
                onChange={(e) =>
                  setConfig({ ...config, shortDescription: e.target.value })
                }
                className="w-full rounded-xl border border-[#DCE7F5] p-3"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold">
                Highlights (comma separated)
              </label>
              <input
                value={config.highlights.join(', ')}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    highlights: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
          </form>
        </div>
      )}

      <MediaPickerModal
        open={Boolean(mediaTarget)}
        onClose={() => setMediaTarget(null)}
        onSelect={(url) => {
          if (!config) return;
          if (mediaTarget === 'icon') setConfig({ ...config, iconUrl: url });
          if (mediaTarget === 'preview')
            setConfig({ ...config, previewImageUrl: url });
        }}
      />
    </AdminShell>
  );
}
