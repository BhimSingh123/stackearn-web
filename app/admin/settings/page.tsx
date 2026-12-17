'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Database,
  Download,
  Image as ImageIcon,
  Save,
  Settings,
  X,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import MediaPickerModal from '@/components/admin/MediaPickerModal';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { SiteSettingsConfig } from '@/packages/shared-types/src/index';

export default function AdminSettingsPage() {
  const { apiFetch, token } = useAdminAuth();
  const [settings, setSettings] = useState<SiteSettingsConfig | null>(null);
  const [dbInfo, setDbInfo] = useState<{
    mode: string;
    mongoConfigured: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [pickerTarget, setPickerTarget] = useState<
    'logoUrl' | 'faviconUrl' | null
  >(null);

  const loadSettings = useCallback(async () => {
    const res = await apiFetch<{
      settings: SiteSettingsConfig;
      database?: { mode: string; mongoConfigured: boolean };
    }>('/api/v1/settings');
    if (res.ok && res.data) {
      setSettings(res.data.settings);
      setDbInfo(res.data.database || null);
    }
    setLoading(false);
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadSettings();
    });
    return () => {
      active = false;
    };
  }, [loadSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    const res = await apiFetch('/api/v1/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
    setSaving(false);
    if (res.ok) {
      setFeedback('Global website branding, contact details, and system flags saved.');
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const handleDownloadBackup = async () => {
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch('/api/v1/settings?backup=json', {
      credentials: 'include',
      headers,
    });
    if (!res.ok) {
      setFeedback('Unable to export CMS backup JSON.');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stackearn-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminShell
      title="Global Website Settings"
      subtitle="Manage StackEarn branding, logos, contact channels, theme tokens, announcement bars, and backups."
      requiredPermission="settings:manage"
      actions={
        <button
          type="button"
          onClick={handleDownloadBackup}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#002060] hover:bg-[#EFF5FE]"
        >
          <Download className="h-3.5 w-3.5 text-[#1274C0]" />
          <span>Export CMS JSON Backup</span>
        </button>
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

      {loading || !settings ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center text-xs text-[#4C6285]">
          Loading website settings...
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="mx-auto max-w-4xl space-y-6 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFF5FE] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF5FE] text-[#1274C0]">
                <Settings className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-[#002060]">
                  Brand Identity &amp; System Preferences
                </h2>
                {dbInfo && (
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#4C6285]">
                    <Database className="h-3 w-3 text-[#1274C0]" />
                    <span>
                      Database Mode: <strong>{dbInfo.mode}</strong> (
                      {dbInfo.mongoConfigured
                        ? 'MongoDB URI configured'
                        : 'Local persistent file store'}
                      )
                    </span>
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-4 font-bold text-white"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : 'Save Settings'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Company / Site Name</label>
              <input
                value={settings.siteName}
                onChange={(e) =>
                  setSettings({ ...settings, siteName: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Brand Tagline</label>
              <input
                value={settings.tagline}
                onChange={(e) =>
                  setSettings({ ...settings, tagline: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold">Logo URL</label>
              <div className="flex gap-2">
                <input
                  value={settings.logoUrl}
                  onChange={(e) =>
                    setSettings({ ...settings, logoUrl: e.target.value })
                  }
                  className="h-9 flex-1 rounded-xl border border-[#DCE7F5] px-3"
                />
                <button
                  type="button"
                  onClick={() => setPickerTarget('logoUrl')}
                  className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#DCE7F5] px-3 font-semibold text-[#1274C0]"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Pick
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold">Favicon URL</label>
              <div className="flex gap-2">
                <input
                  value={settings.faviconUrl}
                  onChange={(e) =>
                    setSettings({ ...settings, faviconUrl: e.target.value })
                  }
                  className="h-9 flex-1 rounded-xl border border-[#DCE7F5] px-3"
                />
                <button
                  type="button"
                  onClick={() => setPickerTarget('faviconUrl')}
                  className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#DCE7F5] px-3 font-semibold text-[#1274C0]"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Pick
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Contact Email</label>
              <input
                value={settings.contactEmail}
                onChange={(e) =>
                  setSettings({ ...settings, contactEmail: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Phone Display</label>
              <input
                value={settings.phoneDisplay}
                onChange={(e) =>
                  setSettings({ ...settings, phoneDisplay: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">WhatsApp Number</label>
              <input
                value={settings.whatsappNumber}
                onChange={(e) =>
                  setSettings({ ...settings, whatsappNumber: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">WhatsApp Link URL</label>
              <input
                value={settings.whatsappUrl}
                onChange={(e) =>
                  setSettings({ ...settings, whatsappUrl: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold">Office Address</label>
            <textarea
              rows={2}
              value={settings.address}
              onChange={(e) =>
                setSettings({ ...settings, address: e.target.value })
              }
              className="w-full rounded-xl border border-[#DCE7F5] p-3"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-semibold">Primary Blue</label>
              <input
                value={settings.primaryColor}
                onChange={(e) =>
                  setSettings({ ...settings, primaryColor: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3 font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Navy Secondary</label>
              <input
                value={settings.secondaryColor}
                onChange={(e) =>
                  setSettings({ ...settings, secondaryColor: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3 font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Accent Orange</label>
              <input
                value={settings.accentColor}
                onChange={(e) =>
                  setSettings({ ...settings, accentColor: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3 font-mono"
              />
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-[#DCE7F5] bg-[#F7FAFF] p-4">
            <label className="flex items-center gap-2 font-bold text-[#002060]">
              <input
                type="checkbox"
                checked={settings.announcementEnabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    announcementEnabled: e.target.checked,
                  })
                }
              />
              <span>Show Top Announcement Banner on Website</span>
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                value={settings.announcementText}
                onChange={(e) =>
                  setSettings({ ...settings, announcementText: e.target.value })
                }
                placeholder="Announcement text"
                className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
              />
              <input
                value={settings.announcementUrl || ''}
                onChange={(e) =>
                  setSettings({ ...settings, announcementUrl: e.target.value })
                }
                placeholder="Link URL (/website-development)"
                className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
              />
            </div>

            <label className="flex items-center gap-2 font-bold text-[#002060]">
              <input
                type="checkbox"
                checked={settings.cookieNoticeEnabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    cookieNoticeEnabled: e.target.checked,
                  })
                }
              />
              <span>Enable Cookie Notice Banner</span>
            </label>

            <label className="flex items-center gap-2 font-bold text-red-700">
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) =>
                  setSettings({ ...settings, maintenanceMode: e.target.checked })
                }
              />
              <span>Enable Maintenance Mode</span>
            </label>
            {settings.maintenanceMode && (
              <textarea
                rows={2}
                value={settings.maintenanceMessage}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    maintenanceMessage: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-[#DCE7F5] bg-white p-3"
              />
            )}
          </div>
        </form>
      )}

      <MediaPickerModal
        open={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        onSelect={(url) => {
          if (!settings || !pickerTarget) return;
          setSettings({ ...settings, [pickerTarget]: url });
          setPickerTarget(null);
        }}
      />
    </AdminShell>
  );
}
