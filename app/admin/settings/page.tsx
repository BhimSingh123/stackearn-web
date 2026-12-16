'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Database,
  Download,
  Image as ImageIcon,
  Megaphone,
  Palette,
  Save,
  ShieldAlert,
  X,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import MediaPickerModal from '@/components/admin/MediaPickerModal';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { SiteSettingsConfig } from '@/packages/shared-types/src/index';

interface SettingsResponse {
  settings: SiteSettingsConfig;
  database: {
    mode: 'mongodb' | 'local-persistent';
    mongoConfigured: boolean;
  };
}

export default function AdminSiteSettingsPage() {
  const { apiFetch, token } = useAdminAuth();
  const [settings, setSettings] = useState<SiteSettingsConfig | null>(null);
  const [dbStatus, setDbStatus] = useState<SettingsResponse['database'] | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [mediaTarget, setMediaTarget] = useState<'logo' | 'favicon' | null>(
    null
  );

  const fetchSettings = useCallback(async () => {
    const res = await apiFetch<SettingsResponse>('/api/v1/settings');
    if (res.ok && res.data) {
      setSettings(res.data.settings);
      setDbStatus(res.data.database);
    }
    setLoading(false);
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void fetchSettings();
    });
    return () => {
      active = false;
    };
  }, [fetchSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setFeedback('');

    const res = await apiFetch<SiteSettingsConfig>('/api/v1/settings', {
      method: 'PUT',
      body: JSON.stringify({
        siteName: settings.siteName,
        tagline: settings.tagline,
        logoUrl: settings.logoUrl,
        faviconUrl: settings.faviconUrl,
        contactEmail: settings.contactEmail,
        phoneDisplay: settings.phoneDisplay,
        whatsappNumber: settings.whatsappNumber,
        whatsappUrl: settings.whatsappUrl,
        address: settings.address,
        primaryColor: settings.primaryColor,
        secondaryColor: settings.secondaryColor,
        accentColor: settings.accentColor,
        announcementEnabled: settings.announcementEnabled,
        announcementText: settings.announcementText,
        announcementUrl: settings.announcementUrl,
        cookieNoticeEnabled: settings.cookieNoticeEnabled,
        cookieNoticeText: settings.cookieNoticeText,
        maintenanceMode: settings.maintenanceMode,
        maintenanceMessage: settings.maintenanceMessage,
      }),
    });
    setSaving(false);

    if (res.ok) {
      setFeedback('Global website settings saved and synced across StackEarn.');
      void fetchSettings();
    } else {
      setFeedback(res.error || 'Failed to save global settings.');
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
      setFeedback('Unable to export database backup.');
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
      title="Global Site Settings"
      subtitle="Control StackEarn logo, favicon, contact details, WhatsApp link, theme colors, announcement bar, cookie notice, and maintenance mode."
      requiredPermission="settings:manage"
      actions={
        <button
          type="button"
          onClick={handleDownloadBackup}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE7F5] bg-white px-3 text-xs font-semibold text-[#002060] hover:border-[#1274C0]"
        >
          <Download className="h-3.5 w-3.5 text-[#1274C0]" />
          <span>Export JSON Backup</span>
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
          Loading global settings...
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6 text-xs">
          {/* Save Header + Database Status */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE7F5] bg-white p-4 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF5FE] text-[#1274C0]">
                <Database className="h-4 w-4" />
              </span>
              <div>
                <p className="font-bold text-[#002060]">
                  Storage Engine:{' '}
                  {dbStatus?.mode === 'mongodb'
                    ? 'MongoDB Connected'
                    : 'Local Persistent Store (.data/stackearn-cms.json)'}
                </p>
                <p className="text-[11px] text-[#4C6285]">
                  {dbStatus?.mongoConfigured
                    ? 'MONGODB_URI detected in environment.'
                    : 'Set MONGODB_URI to connect an external MongoDB cluster.'}
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-5 font-bold text-white"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : 'Save Global Settings'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Brand & Contact */}
            <div className="space-y-4 rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-xs lg:col-span-7">
              <h3 className="font-display text-base font-bold text-[#002060]">
                Brand Identity & Contact Information
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">
                    Company / Site Name
                  </label>
                  <input
                    required
                    value={settings.siteName}
                    onChange={(e) =>
                      setSettings({ ...settings, siteName: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Tagline</label>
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
                      onClick={() => setMediaTarget('logo')}
                      className="rounded-xl border border-[#DCE7F5] px-3 text-[#1274C0]"
                    >
                      <ImageIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Favicon URL
                  </label>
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
                      onClick={() => setMediaTarget('favicon')}
                      className="rounded-xl border border-[#DCE7F5] px-3 text-[#1274C0]"
                    >
                      <ImageIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) =>
                      setSettings({ ...settings, contactEmail: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    Phone Display
                  </label>
                  <input
                    value={settings.phoneDisplay}
                    onChange={(e) =>
                      setSettings({ ...settings, phoneDisplay: e.target.value })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    WhatsApp Number
                  </label>
                  <input
                    value={settings.whatsappNumber}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        whatsappNumber: e.target.value,
                      })
                    }
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">
                    WhatsApp URL
                  </label>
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
                <label className="mb-1 block font-semibold">
                  Headquarters Address
                </label>
                <textarea
                  rows={2}
                  value={settings.address}
                  onChange={(e) =>
                    setSettings({ ...settings, address: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#DCE7F5] p-3"
                />
              </div>
            </div>

            {/* Theme, Banners & Maintenance */}
            <div className="space-y-6 lg:col-span-5">
              <div className="space-y-3 rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-xs">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#002060]">
                  <Palette className="h-4 w-4 text-[#1274C0]" />
                  <span>Theme Palette</span>
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="mb-1 block font-semibold">
                      Primary Blue
                    </label>
                    <input
                      value={settings.primaryColor}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          primaryColor: e.target.value,
                        })
                      }
                      className="h-9 w-full rounded-xl border border-[#DCE7F5] px-2.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">
                      Navy Surface
                    </label>
                    <input
                      value={settings.secondaryColor}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          secondaryColor: e.target.value,
                        })
                      }
                      className="h-9 w-full rounded-xl border border-[#DCE7F5] px-2.5 font-mono"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">
                      Accent Orange
                    </label>
                    <input
                      value={settings.accentColor}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          accentColor: e.target.value,
                        })
                      }
                      className="h-9 w-full rounded-xl border border-[#DCE7F5] px-2.5 font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#002060]">
                    <Megaphone className="h-4 w-4 text-[#FF6C00]" />
                    <span>Announcement & Cookie Bar</span>
                  </h3>
                </div>
                <label className="inline-flex items-center gap-2 font-semibold text-[#002060]">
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
                  <span>Show Top Announcement Banner</span>
                </label>
                <input
                  value={settings.announcementText}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      announcementText: e.target.value,
                    })
                  }
                  placeholder="Announcement text..."
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
                <input
                  value={settings.announcementUrl || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      announcementUrl: e.target.value,
                    })
                  }
                  placeholder="/website-development"
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />

                <div className="border-t border-[#EFF5FE] pt-3">
                  <label className="mb-2 inline-flex items-center gap-2 font-semibold text-[#002060]">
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
                    <span>Show Cookie Consent Notice</span>
                  </label>
                  <textarea
                    rows={2}
                    value={settings.cookieNoticeText}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        cookieNoticeText: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE7F5] p-3"
                  />
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/50 p-6 shadow-xs">
                <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#002060]">
                  <ShieldAlert className="h-4 w-4 text-[#FF6C00]" />
                  <span>Maintenance Mode</span>
                </h3>
                <label className="inline-flex items-center gap-2 font-bold text-[#002060]">
                  <input
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        maintenanceMode: e.target.checked,
                      })
                    }
                  />
                  <span>Enable Maintenance Overlay on Public Website</span>
                </label>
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
              </div>
            </div>
          </div>
        </form>
      )}

      <MediaPickerModal
        open={Boolean(mediaTarget)}
        onClose={() => setMediaTarget(null)}
        onSelect={(url) => {
          if (!settings) return;
          if (mediaTarget === 'logo') {
            setSettings({ ...settings, logoUrl: url });
          } else if (mediaTarget === 'favicon') {
            setSettings({ ...settings, faviconUrl: url });
          }
        }}
      />
    </AdminShell>
  );
}
