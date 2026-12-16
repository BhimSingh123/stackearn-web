'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Save, Shield, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { SiteSettingsConfig } from '@/packages/shared-types/src/index';

export default function AdminSecurityPage() {
  const { apiFetch } = useAdminAuth();
  const [settings, setSettings] = useState<SiteSettingsConfig | null>(null);
  const [turnstileSecretKey, setTurnstileSecretKey] = useState('');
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
      body: JSON.stringify({
        securitySettings: settings.securitySettings,
        ...(turnstileSecretKey.trim()
          ? { turnstileSecretKey: turnstileSecretKey.trim() }
          : {}),
      }),
    });
    setSaving(false);
    if (res.ok) {
      setTurnstileSecretKey('');
      setFeedback('Security, CAPTCHA, rate limits, and upload rules updated.');
      void loadSettings();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  return (
    <AdminShell
      title="Security & CAPTCHA"
      subtitle="Configure Cloudflare Turnstile vs. Custom SVG CAPTCHA, rate limits, file uploads, and CORS."
      requiredPermission="security:manage"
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
          Loading security configuration...
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="mx-auto max-w-4xl space-y-6 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-[#EFF5FE] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF5FE] text-[#1274C0]">
                <Shield className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-bold text-[#002060]">
                  Bot Protection & Human Verification
                </h2>
                <p className="text-[11px] text-[#4C6285]">
                  Applies immediately across Quote, Contact, and Hire forms.
                </p>
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-4 font-bold text-white"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : 'Save Security Settings'}</span>
            </button>
          </div>

          <div className="space-y-3">
            <p className="font-bold text-[#002060]">CAPTCHA Mode</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  id: 'svg-captcha' as const,
                  title: 'Custom SVG CAPTCHA',
                  desc: 'Built-in math challenge with signed server token. Zero external dependencies.',
                },
                {
                  id: 'turnstile' as const,
                  title: 'Cloudflare Turnstile',
                  desc: 'Zero-friction human verification via Cloudflare Site + Secret keys.',
                },
                {
                  id: 'disabled' as const,
                  title: 'Disabled',
                  desc: 'Only honeypot and IP rate limiting remain active.',
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                    settings.securitySettings.captchaMode === opt.id
                      ? 'border-[#1274C0] bg-[#EFF5FE]'
                      : 'border-[#DCE7F5] bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="captchaMode"
                      checked={
                        settings.securitySettings.captchaMode === opt.id
                      }
                      onChange={() =>
                        setSettings({
                          ...settings,
                          securitySettings: {
                            ...settings.securitySettings,
                            captchaMode: opt.id,
                          },
                        })
                      }
                    />
                    <span className="font-bold text-[#002060]">{opt.title}</span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#4C6285]">{opt.desc}</p>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#DCE7F5] bg-[#F7FAFF] p-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">
                Cloudflare Turnstile Site Key
              </label>
              <input
                value={settings.securitySettings.turnstileSiteKey}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    securitySettings: {
                      ...settings.securitySettings,
                      turnstileSiteKey: e.target.value,
                    },
                  })
                }
                placeholder="0x4AAAAAAA..."
                className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
              />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="font-semibold">
                  Turnstile Secret Key (Server-Only)
                </label>
                {settings.securitySettings.hasTurnstileSecret && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Configured
                  </span>
                )}
              </div>
              <input
                type="password"
                value={turnstileSecretKey}
                onChange={(e) => setTurnstileSecretKey(e.target.value)}
                placeholder="Enter secret key to update (leave blank to keep)"
                className="h-9 w-full rounded-xl border border-[#DCE7F5] bg-white px-3"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">
                Form Submission Rate Limit (requests per 5 min / IP)
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={settings.securitySettings.rateLimitPer5Min}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    securitySettings: {
                      ...settings.securitySettings,
                      rateLimitPer5Min: Number(e.target.value) || 8,
                    },
                  })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">
                Max Media / Attachment Upload Size (MB)
              </label>
              <input
                type="number"
                min={1}
                max={25}
                value={settings.securitySettings.maxUploadMb}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    securitySettings: {
                      ...settings.securitySettings,
                      maxUploadMb: Number(e.target.value) || 10,
                    },
                  })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold">
              CORS Allowed Origins (one URL per line)
            </label>
            <textarea
              rows={3}
              value={settings.securitySettings.corsAllowlist.join('\n')}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  securitySettings: {
                    ...settings.securitySettings,
                    corsAllowlist: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                })
              }
              className="w-full rounded-xl border border-[#DCE7F5] p-3 font-mono text-[11px]"
            />
          </div>
        </form>
      )}
    </AdminShell>
  );
}
