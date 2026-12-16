'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Save, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { PopupConfig } from '@/packages/shared-types/src/index';

export default function AdminPopupsPage() {
  const { apiFetch } = useAdminAuth();
  const [popup, setPopup] = useState<PopupConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadPopup = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<PopupConfig>('/api/v1/popups');
    if (res.ok && res.data) setPopup(res.data);
    setLoading(false);
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadPopup();
    });
    return () => {
      active = false;
    };
  }, [loadPopup]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!popup) return;
    setSaving(true);
    const res = await apiFetch<PopupConfig>('/api/v1/popups', {
      method: 'PUT',
      body: JSON.stringify(popup),
    });
    setSaving(false);
    if (res.ok && res.data) {
      setPopup(res.data);
      setFeedback('Promotional ₹9,950 popup settings updated.');
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  return (
    <AdminShell
      title="Offer Popups"
      subtitle="Manage the homepage promotional ₹9,950 website offer modal, highlights, and WhatsApp links."
      requiredPermission="popups:manage"
    >
      {feedback && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-[#1274C0]/30 bg-[#EFF5FE] px-4 py-2.5 text-xs font-semibold text-[#002060]">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {loading || !popup ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center text-xs text-[#4C6285]">
          Loading popup settings...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSave}
            className="space-y-4 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs lg:col-span-7"
          >
            <div className="flex items-center justify-between border-b border-[#EFF5FE] pb-4">
              <label className="inline-flex items-center gap-2 font-bold text-[#002060]">
                <input
                  type="checkbox"
                  checked={popup.enabled}
                  onChange={(e) =>
                    setPopup({ ...popup, enabled: e.target.checked })
                  }
                />
                <span>Enable Homepage Promotional Offer Popup</span>
              </label>
              <button
                type="submit"
                disabled={saving}
                className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-4 font-bold text-white"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? 'Saving...' : 'Save Popup'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-semibold">Badge Label</label>
                <input
                  value={popup.badgeText}
                  onChange={(e) =>
                    setPopup({ ...popup, badgeText: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Price Highlight
                </label>
                <input
                  value={popup.priceHighlight}
                  onChange={(e) =>
                    setPopup({ ...popup, priceHighlight: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-semibold">Headline</label>
              <input
                value={popup.headline}
                onChange={(e) =>
                  setPopup({ ...popup, headline: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold">Description</label>
              <textarea
                rows={2}
                value={popup.description}
                onChange={(e) =>
                  setPopup({ ...popup, description: e.target.value })
                }
                className="w-full rounded-xl border border-[#DCE7F5] p-3"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold">
                Included Highlights (one per line)
              </label>
              <textarea
                rows={4}
                value={popup.highlights.join('\n')}
                onChange={(e) =>
                  setPopup({
                    ...popup,
                    highlights: e.target.value
                      .split('\n')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full rounded-xl border border-[#DCE7F5] p-3"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-semibold">
                  Primary Button Label
                </label>
                <input
                  value={popup.primaryCtaText}
                  onChange={(e) =>
                    setPopup({ ...popup, primaryCtaText: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Primary Button URL
                </label>
                <input
                  value={popup.primaryCtaUrl}
                  onChange={(e) =>
                    setPopup({ ...popup, primaryCtaUrl: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  WhatsApp Button Label
                </label>
                <input
                  value={popup.whatsappCtaText}
                  onChange={(e) =>
                    setPopup({ ...popup, whatsappCtaText: e.target.value })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold">
                  Open Delay (ms)
                </label>
                <input
                  type="number"
                  value={popup.delayMs}
                  onChange={(e) =>
                    setPopup({ ...popup, delayMs: Number(e.target.value) || 0 })
                  }
                  className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
                />
              </div>
            </div>
          </form>

          {/* Live Preview */}
          <div className="rounded-2xl border border-[#DCE7F5] bg-white p-6 shadow-xs lg:col-span-5">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#4C6285]">
              Live Modal Preview
            </p>
            <div className="rounded-2xl border border-[#1274C0]/25 bg-gradient-to-br from-[#F7FAFF] to-white p-5 shadow-md">
              <span className="inline-block rounded-full bg-[#FFF4EB] px-3 py-1 text-[11px] font-bold text-[#FF6C00]">
                {popup.badgeText}
              </span>
              <h3 className="mt-3 font-display text-xl font-extrabold text-[#002060]">
                {popup.headline}{' '}
                <span className="text-[#1274C0] tabular-nums">
                  {popup.priceHighlight}
                </span>
              </h3>
              <p className="mt-2 text-xs text-[#4C6285]">{popup.description}</p>
              <ul className="mt-4 space-y-1.5">
                {popup.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-xs text-[#002060]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#1274C0]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="btn-orange-primary rounded-xl px-4 py-2 text-xs font-bold text-white">
                  {popup.primaryCtaText}
                </span>
                <span className="rounded-xl border border-[#DCE7F5] bg-white px-4 py-2 text-xs font-bold text-[#002060]">
                  {popup.whatsappCtaText}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
