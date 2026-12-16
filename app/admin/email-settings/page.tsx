'use client';

import { useCallback, useEffect, useState } from 'react';
import { Mail, Save, Send, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type {
  EmailNotificationLogRecord,
  SiteSettingsConfig,
} from '@/packages/shared-types/src/index';

export default function AdminEmailSettingsPage() {
  const { user, apiFetch } = useAdminAuth();
  const [settings, setSettings] = useState<SiteSettingsConfig | null>(null);
  const [hasSmtpSecret, setHasSmtpSecret] = useState(false);
  const [emailLogs, setEmailLogs] = useState<EmailNotificationLogRecord[]>([]);
  const [smtpPass, setSmtpPass] = useState('');
  const [testEmailTarget, setTestEmailTarget] = useState('');
  const [testing, setTesting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadSettings = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<{
      settings: SiteSettingsConfig;
      hasSmtpSecret?: boolean;
      emailLogs?: EmailNotificationLogRecord[];
    }>('/api/v1/settings');
    if (res.ok && res.data) {
      setSettings(res.data.settings);
      setHasSmtpSecret(Boolean(res.data.hasSmtpSecret));
      setEmailLogs(res.data.emailLogs || []);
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
    const es = settings.emailSettings;
    const configured = Boolean(
      es.provider !== 'disabled' &&
        es.fromEmail &&
        (es.provider === 'resend' ||
          es.provider === 'ses' ||
          Boolean(es.smtpHost))
    );
    const res = await apiFetch('/api/v1/settings', {
      method: 'PUT',
      body: JSON.stringify({
        emailSettings: {
          ...es,
          configured,
        },
        ...(smtpPass.trim() ? { smtpPass: smtpPass.trim() } : {}),
      }),
    });
    setSaving(false);
    if (res.ok) {
      setSmtpPass('');
      setFeedback('Email notification settings saved successfully.');
      void loadSettings();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const handleSendTest = async () => {
    setTesting(true);
    setFeedback('');
    const target = testEmailTarget.trim() || user?.email || '';
    const res = await apiFetch<{
      ok: boolean;
      status: string;
      provider: string;
      error?: string;
      recipient?: string;
    }>('/api/v1/email-test', {
      method: 'POST',
      body: JSON.stringify({ toEmail: target }),
    });
    setTesting(false);
    if (res.ok && res.data) {
      if (res.data.ok) {
        setFeedback(
          `Test email dispatched via ${res.data.provider.toUpperCase()} to ${res.data.recipient}.`
        );
      } else {
        setFeedback(
          `Test email (${res.data.provider.toUpperCase()}) ${res.data.status}: ${res.data.error || 'Check configuration.'}`
        );
      }
      void loadSettings();
    } else {
      setFeedback(res.error || 'Unable to send test email.');
    }
  };

  const provider = settings?.emailSettings.provider || 'disabled';

  return (
    <AdminShell
      title="Email & Notification Settings"
      subtitle="Configure Super Admin alerts, customer enquiry confirmations, AWS SES / Resend / SMTP providers, and inspect delivery logs."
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
        <div className="mx-auto max-w-4xl space-y-6">
          <form
            onSubmit={handleSave}
            className="space-y-5 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFF5FE] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF5FE] text-[#1274C0]">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-[#002060]">
                    Dual Lead Notification & Verification Mailer
                  </h2>
                  <p className="text-[11px] text-[#4C6285]">
                    Sends automated alerts to Super Admins and confirmation emails
                    to website enquirers. Secret status:{' '}
                    <strong className="text-[#002060]">
                      {hasSmtpSecret ? 'Configured' : 'Not stored'}
                    </strong>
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
                  value={provider}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      emailSettings: {
                        ...settings.emailSettings,
                        provider: e.target.value as
                          | 'smtp'
                          | 'resend'
                          | 'ses'
                          | 'disabled',
                      },
                    })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                >
                  <option value="ses">Amazon SES (AWS)</option>
                  <option value="resend">Resend API</option>
                  <option value="smtp">Custom SMTP (Nodemailer)</option>
                  <option value="disabled">Disabled (DB & SSE audit only)</option>
                </select>
              </div>

              {provider === 'ses' ? (
                <div>
                  <label className="mb-1 block font-semibold">AWS Region</label>
                  <input
                    value={settings.emailSettings.awsRegion || 'ap-south-1'}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        emailSettings: {
                          ...settings.emailSettings,
                          awsRegion: e.target.value,
                        },
                      })
                    }
                    placeholder="ap-south-1"
                    className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                  />
                </div>
              ) : (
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
              )}

              {provider === 'smtp' && (
                <>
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
                  <div className="flex items-end pb-1.5">
                    <label className="inline-flex items-center gap-2 font-semibold text-[#002060]">
                      <input
                        type="checkbox"
                        checked={Boolean(settings.emailSettings.smtpSecure)}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            emailSettings: {
                              ...settings.emailSettings,
                              smtpSecure: e.target.checked,
                            },
                          })
                        }
                      />
                      <span>Use SSL/TLS (Port 465)</span>
                    </label>
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block font-semibold">
                  {provider === 'ses'
                    ? 'AWS Access Key ID (or use AWS_ACCESS_KEY_ID env)'
                    : 'SMTP Username'}
                </label>
                <input
                  value={settings.emailSettings.smtpUser || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      emailSettings: {
                        ...settings.emailSettings,
                        smtpUser: e.target.value,
                      },
                    })
                  }
                  placeholder={provider === 'ses' ? 'AKIA...' : 'mailer@stackearn.com'}
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold">
                  {provider === 'ses'
                    ? 'AWS Secret Access Key'
                    : provider === 'resend'
                      ? 'Resend API Key'
                      : 'SMTP Password'}
                </label>
                <input
                  type="password"
                  value={smtpPass}
                  onChange={(e) => setSmtpPass(e.target.value)}
                  placeholder={
                    hasSmtpSecret
                      ? 'Stored securely (enter only to rotate)'
                      : 'Encrypted at rest on server'
                  }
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
                Additional Notification Recipients (comma separated emails)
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

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#EFF5FE] bg-[#F7FAFF] p-4 sm:grid-cols-2">
              <label className="flex items-start gap-2.5 text-xs text-[#002060]">
                <input
                  type="checkbox"
                  checked={settings.emailSettings.notifySuperAdmins !== false}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      emailSettings: {
                        ...settings.emailSettings,
                        notifySuperAdmins: e.target.checked,
                      },
                    })
                  }
                  className="mt-0.5"
                />
                <span>
                  <strong>Auto-Notify Active Super Admins</strong>
                  <span className="mt-0.5 block text-[11px] text-[#4C6285]">
                    Automatically include all active Super Admin account emails
                    from the database on every new enquiry.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-xs text-[#002060]">
                <input
                  type="checkbox"
                  checked={settings.emailSettings.customerAckEnabled !== false}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      emailSettings: {
                        ...settings.emailSettings,
                        customerAckEnabled: e.target.checked,
                      },
                    })
                  }
                  className="mt-0.5"
                />
                <span>
                  <strong>Send Customer Confirmation Email</strong>
                  <span className="mt-0.5 block text-[11px] text-[#4C6285]">
                    Automatically email a confirmation with Lead ID and enquiry
                    summary to the submitting customer.
                  </span>
                </span>
              </label>
            </div>

            <div>
              <label className="mb-1 block font-semibold">
                Customer Acknowledgement Email Subject
              </label>
              <input
                value={
                  settings.emailSettings.customerAckSubject ||
                  'Thank you for contacting StackEarn IT Solutions'
                }
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    emailSettings: {
                      ...settings.emailSettings,
                      customerAckSubject: e.target.value,
                    },
                  })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
          </form>

          {/* Send Test Email */}
          <div className="rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs">
            <h3 className="font-display text-sm font-bold text-[#002060]">
              Send Test Email
            </h3>
            <p className="mt-1 text-[11px] text-[#4C6285]">
              Save your settings above first, then dispatch a verification email to
              confirm outbound transport.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                type="email"
                value={testEmailTarget}
                onChange={(e) => setTestEmailTarget(e.target.value)}
                placeholder={user?.email || 'recipient@stackearn.com'}
                className="h-9 min-w-[240px] flex-1 rounded-xl border border-[#DCE7F5] px-3"
              />
              <button
                type="button"
                disabled={testing}
                onClick={() => void handleSendTest()}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#1274C0] bg-[#EFF5FE] px-4 font-bold text-[#002060] hover:bg-[#1274C0] hover:text-white disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{testing ? 'Sending...' : 'Send Test Email'}</span>
              </button>
            </div>
          </div>

          {/* Delivery Logs */}
          <div className="rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs">
            <h3 className="font-display text-sm font-bold text-[#002060]">
              Recent Email Notification Logs
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#DCE7F5] text-[#4C6285]">
                    <th className="pb-2 font-semibold">Type</th>
                    <th className="pb-2 font-semibold">Recipient</th>
                    <th className="pb-2 font-semibold">Provider</th>
                    <th className="pb-2 font-semibold">Status</th>
                    <th className="pb-2 font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF5FE]">
                  {emailLogs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-5 text-center text-[#4C6285]"
                      >
                        No outbound email notifications logged yet.
                      </td>
                    </tr>
                  ) : (
                    emailLogs.slice(0, 20).map((log) => (
                      <tr key={log.id}>
                        <td className="py-2 pr-3 font-semibold text-[#002060]">
                          {log.kind}
                          {log.leadId ? ` (${log.leadId})` : ''}
                        </td>
                        <td className="py-2 pr-3 text-[#4C6285]">
                          {log.recipient}
                        </td>
                        <td className="py-2 pr-3 uppercase text-[#4C6285]">
                          {log.provider}
                        </td>
                        <td className="py-2 pr-3">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              log.status === 'sent'
                                ? 'bg-emerald-50 text-emerald-700'
                                : log.status === 'failed'
                                  ? 'bg-red-50 text-red-700'
                                  : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {log.status}
                          </span>
                          {log.error && (
                            <p className="mt-0.5 text-[10px] text-[#4C6285]">
                              {log.error}
                            </p>
                          )}
                        </td>
                        <td className="py-2 text-[#4C6285] tabular-nums">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
