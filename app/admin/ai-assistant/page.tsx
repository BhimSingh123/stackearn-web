'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Save,
  Sparkles,
  Zap,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type {
  AiLogRecord,
  AiSettingsConfig,
} from '@/packages/shared-types/src/index';

export default function AdminAiAssistantPage() {
  const { apiFetch } = useAdminAuth();
  const [settings, setSettings] = useState<
    (AiSettingsConfig & { configured?: boolean }) | null
  >(null);
  const [logs, setLogs] = useState<AiLogRecord[]>([]);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadAi = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<{
      settings: AiSettingsConfig & { configured?: boolean };
      logs: AiLogRecord[];
    }>('/api/v1/ai');
    if (res.ok && res.data) {
      setSettings(res.data.settings);
      setLogs(res.data.logs);
    }
    setLoading(false);
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadAi();
    });
    return () => {
      active = false;
    };
  }, [loadAi]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    const res = await apiFetch<AiSettingsConfig>('/api/v1/ai', {
      method: 'PUT',
      body: JSON.stringify({
        enabled: settings.enabled,
        model: settings.model,
        welcomeMessage: settings.welcomeMessage,
        systemInstructions: settings.systemInstructions,
        businessKnowledge: settings.businessKnowledge,
        rateLimitPer5Min: settings.rateLimitPer5Min,
        ...(apiKeyInput.trim() ? { geminiApiKey: apiKeyInput.trim() } : {}),
      }),
    });
    setSaving(false);
    if (res.ok) {
      setApiKeyInput('');
      setFeedback('StackEarn Gemini AI configuration saved securely on server.');
      void loadAi();
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setFeedback('');
    const res = await apiFetch<{
      connected: boolean;
      model: string;
      reply: string;
    }>('/api/v1/ai', { method: 'POST' });
    setTesting(false);
    if (res.ok && res.data) {
      setFeedback(`Gemini API Connected (${res.data.model}): ${res.data.reply}`);
    } else {
      setFeedback(res.error || 'Gemini connection test failed.');
    }
    void loadAi();
  };

  return (
    <AdminShell
      title="AI Assistant — Google Gemini"
      subtitle="Configure Gemini model, prompt instructions, company knowledge, rate limits, and connection health."
      requiredPermission="ai:manage"
    >
      {feedback && (
        <div className="mb-4 rounded-xl border border-[#1274C0]/30 bg-[#EFF5FE] px-4 py-3 text-xs font-semibold text-[#002060]">
          {feedback}
        </div>
      )}

      {loading || !settings ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center text-xs text-[#4C6285]">
          Loading AI Assistant settings...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSave}
            className="space-y-4 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs lg:col-span-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFF5FE] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF5FE] text-[#1274C0]">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-[#002060]">
                    Google Gemini Configuration
                  </h2>
                  <p className="text-[11px] text-[#4C6285]">
                    API key stays strictly server-side and is never exposed to
                    browsers.
                  </p>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 font-bold text-[#002060]">
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) =>
                    setSettings({ ...settings, enabled: e.target.checked })
                  }
                />
                <span>Chatbot Enabled</span>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-semibold">Gemini Model</label>
                <select
                  value={settings.model}
                  onChange={(e) =>
                    setSettings({ ...settings, model: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                >
                  <option value="gemini-4-hydrogen">
                    gemini-4-hydrogen (Recommended)
                  </option>
                  <option value="gemini-3.5-flash">gemini-3.5-flash</option>
                  <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Rate Limit (messages / 5 min / IP)
                </label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={settings.rateLimitPer5Min}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      rateLimitPer5Min: Number(e.target.value) || 25,
                    })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold">
                Override Server GEMINI_API_KEY (optional — encrypted at rest)
              </label>
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder={
                  settings.hasEnvKey
                    ? 'Using process.env.GEMINI_API_KEY (leave blank to keep)'
                    : settings.hasManagedKey
                      ? 'Encrypted server key stored (enter new key to replace)'
                      : 'Paste Google Gemini API key to store server-side'
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold">
                Welcome Message
              </label>
              <input
                value={settings.welcomeMessage}
                onChange={(e) =>
                  setSettings({ ...settings, welcomeMessage: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold">
                System Instructions
              </label>
              <textarea
                rows={4}
                value={settings.systemInstructions}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    systemInstructions: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-[#DCE7F5] p-3"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold">
                Company Knowledge Base Context
              </label>
              <textarea
                rows={4}
                value={settings.businessKnowledge}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    businessKnowledge: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-[#DCE7F5] p-3"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-[#EFF5FE] pt-4">
              <button
                type="button"
                disabled={testing}
                onClick={handleTest}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#1274C0] bg-white px-4 font-bold text-[#1274C0] hover:bg-[#EFF5FE]"
              >
                <Zap className="h-3.5 w-3.5" />
                <span>{testing ? 'Testing...' : 'Test Connection'}</span>
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-xl px-4 font-bold text-white"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? 'Saving...' : 'Save Configuration'}</span>
              </button>
            </div>
          </form>

          {/* Status & Logs */}
          <div className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 text-xs shadow-xs">
              <h3 className="font-display text-sm font-bold text-[#002060]">
                AI Assistant Status
              </h3>
              <ul className="mt-3 space-y-2.5">
                <li className="flex items-center justify-between">
                  <span className="text-[#4C6285]">Server API Key</span>
                  {settings.hasEnvKey || settings.hasManagedKey ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Configured
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Missing Key
                    </span>
                  )}
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-[#4C6285]">Active Model</span>
                  <span className="font-bold text-[#002060]">
                    {settings.model}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="text-[#4C6285]">Public Widget</span>
                  <span className="font-bold text-[#1274C0]">
                    {settings.enabled ? 'Visible' : 'Hidden'}
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[#DCE7F5] bg-white p-5 text-xs shadow-xs">
              <h3 className="mb-3 font-display text-sm font-bold text-[#002060]">
                Recent AI Usage & Error Logs
              </h3>
              <div className="max-h-72 space-y-2 overflow-y-auto">
                {logs.length === 0 ? (
                  <p className="text-[#4C6285]">No AI interactions logged yet.</p>
                ) : (
                  logs.slice(0, 15).map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl border border-[#EFF5FE] bg-[#F7FAFF] p-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-bold ${
                            log.type === 'error'
                              ? 'text-red-600'
                              : 'text-emerald-700'
                          }`}
                        >
                          {log.status} · {log.model}
                        </span>
                        <span className="text-[10px] text-[#7A90B0]">
                          {new Date(log.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-[#002060]">
                        {log.promptPreview}
                      </p>
                      <p className="truncate text-[11px] text-[#4C6285]">
                        {log.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
