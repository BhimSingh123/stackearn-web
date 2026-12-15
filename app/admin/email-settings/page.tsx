'use client';

import { useCallback, useEffect, useState } from 'react';
import { Mail, Save, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { SiteSettingsConfig } from '@/packages/shared-types/src/index';

export default function AdminEmailSettingsPage() {
  const { apiFetch } = useAdminAuth();
  const [settings, setSettings] = useState<SiteSettingsConfig | null>(null);
  const [smtpPass, setSmtpPass] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadSettings = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<{ settings: SiteSettingsConfig }>(
      '/api/v1/settings'
    );
    if (res.ok && res.data) setSettings(res.data.settings);
    setLoading(false);
  }, [apiFetch]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    const configured = Boolean(
      settings.emailSettings.provider !== 'disabled' &&
        settings.emailSettings.smtpHost &&
        settings.emailSettings.fromEmail
    );
    const res = await apiFetch('/api/v1/settings', {
      method: 'PUT',
      body: JSON.stringify({
        emailSettings: {
          ...settings.emailSettings,
          configured,
        },
        ...(smtpPass.trim() ? { smtpPass: smtpPass.trim() } : {}),
      }),
    });
    setSaving(false);
    if (res.ok) {
      setSmtpPass('');
      setFeedback('Email & SMTP notification settings saved.');
      void loadSettings();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  return (
    <AdminShell
      title="Email & SMTP Settings"
      subtitle="Configure outbound enquiry notification recipients, sender email, and SMTP provider."
      requiredPermission="email:manage"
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
          Loading email settings...
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="mx-auto max-w-3xl space-y-5 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-[#EFF5FE] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF5FE] text-[#1274C0]">
                <Mail className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-[#002060]">
                  Lead Notification Mailer
                </h2>
                <p className="text-[11px] text-[#4C6285]">
                  Every form submission is always persisted in MongoDB & live
                  Admin notifications even when SMTP is disabled.
                </p>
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
              <label className="mb-1 block font-semibold">Mail Provider</label>
              <select
                value={settings.emailSettings.provider}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    emailSettings: {
                      ...settings.emailSettings,
                      provider: e.target.value as 'smtp' | 'resend' | 'disabled',
                    },
                  })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              >
                <option value="smtp">Custom SMTP</option>
                <option value="resend">Resend API</option>
                <option value="disabled">Disabled (DB & SSE only)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold">SMTP Host</label>
              <input
                value={settings.emailSettings.smtpHost}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    emailSettings: {
                      ...settings.emailSettings,
                      smtpHost: e.target.value,
                    },
                  })
                }
                placeholder="smtp.zoho.in"
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">SMTP Port</label>
              <input
                type="number"
                value={settings.emailSettings.smtpPort}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    emailSettings: {
                      ...settings.emailSettings,
                      smtpPort: Number(e.target.value) || 587,
                    },
                  })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">
                SMTP Password / API Secret
              </label>
              <input
                type="password"
                value={smtpPass}
                onChange={(e) => setSmtpPass(e.target.value)}
                placeholder="Encrypted at rest on server"
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">From Name</label>
              <input
                value={settings.emailSettings.fromName}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    emailSettings: {
                      ...settings.emailSettings,
                      fromName: e.target.value,
                    },
                  })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">From Email</label>
              <input
                type="email"
                value={settings.emailSettings.fromEmail}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    emailSettings: {
                      ...settings.emailSettings,
                      fromEmail: e.target.value,
                    },
                  })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold">
              Notification Recipients (comma separated emails)
            </label>
            <input
              value={settings.emailSettings.notifyRecipients.join(', ')}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  emailSettings: {
                    ...settings.emailSettings,
                    notifyRecipients: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
              className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
            />
          </div>
        </form>
      )}
    </AdminShell>
  );
}
