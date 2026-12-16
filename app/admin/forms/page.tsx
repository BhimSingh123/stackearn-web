'use client';

import { useCallback, useEffect, useState } from 'react';
import { Save, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { SiteSettingsConfig } from '@/packages/shared-types/src/index';

export default function AdminFormsPage() {
  const { apiFetch } = useAdminAuth();
  const [settings, setSettings] = useState<SiteSettingsConfig | null>(null);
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
      body: JSON.stringify({ forms: settings.forms }),
    });
    setSaving(false);
    if (res.ok) {
      setFeedback('Form visibility, CAPTCHA protection, and success messages saved.');
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  return (
    <AdminShell
      title="Forms Control"
      subtitle="Manage public Quote, Contact, Hire StackEarn, and Website Development enquiry forms."
      requiredPermission="forms:manage"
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
          Loading forms configuration...
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs font-bold text-white"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : 'Save Forms Settings'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {settings.forms.map((formItem, idx) => (
              <div
                key={formItem.key}
                className="space-y-3 rounded-2xl border border-[#DCE7F5] bg-white p-5 text-xs shadow-xs"
              >
                <div className="flex items-center justify-between border-b border-[#EFF5FE] pb-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#002060]">
                      {formItem.name}
                    </h3>
                    <p className="text-[11px] text-[#4C6285]">
                      key: {formItem.key}
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 font-bold text-[#002060]">
                    <input
                      type="checkbox"
                      checked={formItem.enabled}
                      onChange={(e) => {
                        const next = [...settings.forms];
                        next[idx] = {
                          ...next[idx],
                          enabled: e.target.checked,
                        };
                        setSettings({ ...settings, forms: next });
                      }}
                    />
                    <span>Enabled</span>
                  </label>
                </div>

                <div className="flex flex-wrap gap-4">
                  <label className="inline-flex items-center gap-2 font-semibold text-[#002060]">
                    <input
                      type="checkbox"
                      checked={formItem.captchaProtected}
                      onChange={(e) => {
                        const next = [...settings.forms];
                        next[idx] = {
                          ...next[idx],
                          captchaProtected: e.target.checked,
                        };
                        setSettings({ ...settings, forms: next });
                      }}
                    />
                    <span>Require CAPTCHA / Turnstile</span>
                  </label>
                  <label className="inline-flex items-center gap-2 font-semibold text-[#002060]">
                    <input
                      type="checkbox"
                      checked={formItem.notifyAdmins}
                      onChange={(e) => {
                        const next = [...settings.forms];
                        next[idx] = {
                          ...next[idx],
                          notifyAdmins: e.target.checked,
                        };
                        setSettings({ ...settings, forms: next });
                      }}
                    />
                    <span>Send Live Admin Notification</span>
                  </label>
                </div>

                <div>
                  <label className="mb-1 block font-semibold">
                    Confirmation Message
                  </label>
                  <textarea
                    rows={2}
                    value={formItem.successMessage}
                    onChange={(e) => {
                      const next = [...settings.forms];
                      next[idx] = {
                        ...next[idx],
                        successMessage: e.target.value,
                      };
                      setSettings({ ...settings, forms: next });
                    }}
                    className="w-full rounded-xl border border-[#DCE7F5] p-3"
                  />
                </div>
              </div>
            ))}
          </div>
        </form>
      )}
    </AdminShell>
  );
}
