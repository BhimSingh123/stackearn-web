'use client';

import { useCallback, useEffect, useState } from 'react';
import { Save, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { FooterConfig } from '@/packages/shared-types/src/index';

export default function AdminFooterPage() {
  const { apiFetch } = useAdminAuth();
  const [footer, setFooter] = useState<FooterConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadFooter = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<FooterConfig>('/api/v1/footer');
    if (res.ok && res.data) setFooter(res.data);
    setLoading(false);
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadFooter();
    });
    return () => {
      active = false;
    };
  }, [loadFooter]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!footer) return;
    setSaving(true);
    const res = await apiFetch<FooterConfig>('/api/v1/footer', {
      method: 'PUT',
      body: JSON.stringify(footer),
    });
    setSaving(false);
    if (res.ok && res.data) {
      setFooter(res.data);
      setFeedback('Footer content, links, and social profiles updated.');
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const linksToText = (arr: Array<{ label: string; href: string }>) =>
    arr.map((i) => `${i.label} | ${i.href}`).join('\n');

  const textToLinks = (text: string) =>
    text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, href] = line.split('|').map((s) => s.trim());
        return { label: label || 'Link', href: href || '/' };
      });

  return (
    <AdminShell
      title="Footer Management"
      subtitle="Update company description, address, phone, email, social links, and footer columns."
      requiredPermission="footer:manage"
    >
      {feedback && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-[#1274C0]/30 bg-[#EFF5FE] px-4 py-2.5 text-xs font-semibold text-[#002060]">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {loading || !footer ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center text-xs text-[#4C6285]">
          Loading footer configuration...
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFF5FE] pb-4">
            <label className="inline-flex items-center gap-2 font-bold text-[#002060]">
              <input
                type="checkbox"
                checked={footer.showFeaturedApp}
                onChange={(e) =>
                  setFooter({ ...footer, showFeaturedApp: e.target.checked })
                }
              />
              <span>Display Beego Live Banner Inside Footer</span>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-4 font-bold text-white"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Updating...' : 'Update Footer'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Company Name</label>
              <input
                value={footer.companyName}
                onChange={(e) =>
                  setFooter({ ...footer, companyName: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Phone Display</label>
              <input
                value={footer.phoneDisplay}
                onChange={(e) =>
                  setFooter({ ...footer, phoneDisplay: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Contact Email</label>
              <input
                value={footer.email}
                onChange={(e) =>
                  setFooter({ ...footer, email: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Copyright Text</label>
              <input
                value={footer.copyrightText}
                onChange={(e) =>
                  setFooter({ ...footer, copyrightText: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">
                Company Description
              </label>
              <textarea
                rows={3}
                value={footer.description}
                onChange={(e) =>
                  setFooter({ ...footer, description: e.target.value })
                }
                className="w-full rounded-xl border border-[#DCE7F5] p-3"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Office Address</label>
              <textarea
                rows={3}
                value={footer.address}
                onChange={(e) =>
                  setFooter({ ...footer, address: e.target.value })
                }
                className="w-full rounded-xl border border-[#DCE7F5] p-3"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block font-semibold">
                Quick Links (Label | /path)
              </label>
              <textarea
                rows={6}
                value={linksToText(footer.quickLinks)}
                onChange={(e) =>
                  setFooter({ ...footer, quickLinks: textToLinks(e.target.value) })
                }
                className="w-full rounded-xl border border-[#DCE7F5] p-3 font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">
                Service Links (Label | /path)
              </label>
              <textarea
                rows={6}
                value={linksToText(footer.serviceLinks)}
                onChange={(e) =>
                  setFooter({
                    ...footer,
                    serviceLinks: textToLinks(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-[#DCE7F5] p-3 font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">
                Solution Links (Label | /path)
              </label>
              <textarea
                rows={6}
                value={linksToText(footer.solutionLinks)}
                onChange={(e) =>
                  setFooter({
                    ...footer,
                    solutionLinks: textToLinks(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-[#DCE7F5] p-3 font-mono text-[11px]"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCE7F5] bg-[#F7FAFF] p-4">
            <h3 className="mb-3 font-display text-sm font-bold text-[#002060]">
              Social Media Profiles
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {footer.socialLinks.map((soc, idx) => (
                <div
                  key={soc.platform}
                  className="flex items-center gap-2 rounded-xl border border-[#DCE7F5] bg-white p-2.5"
                >
                  <input
                    type="checkbox"
                    checked={soc.enabled}
                    onChange={(e) => {
                      const next = [...footer.socialLinks];
                      next[idx] = { ...next[idx], enabled: e.target.checked };
                      setFooter({ ...footer, socialLinks: next });
                    }}
                  />
                  <span className="w-20 font-bold capitalize text-[#002060]">
                    {soc.platform}
                  </span>
                  <input
                    value={soc.url}
                    onChange={(e) => {
                      const next = [...footer.socialLinks];
                      next[idx] = { ...next[idx], url: e.target.value };
                      setFooter({ ...footer, socialLinks: next });
                    }}
                    className="h-8 flex-1 rounded-lg border border-[#DCE7F5] px-2.5"
                  />
                </div>
              ))}
            </div>
          </div>
        </form>
      )}
    </AdminShell>
  );
}
