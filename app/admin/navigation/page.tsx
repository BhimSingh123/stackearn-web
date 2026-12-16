'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Save, Trash2, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { NavigationConfig } from '@/packages/shared-types/src/index';

export default function AdminNavigationPage() {
  const { apiFetch } = useAdminAuth();
  const [nav, setNav] = useState<NavigationConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadNav = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<NavigationConfig>('/api/v1/navigation');
    if (res.ok && res.data) setNav(res.data);
    setLoading(false);
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadNav();
    });
    return () => {
      active = false;
    };
  }, [loadNav]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nav) return;
    setSaving(true);
    const res = await apiFetch<NavigationConfig>('/api/v1/navigation', {
      method: 'PUT',
      body: JSON.stringify(nav),
    });
    setSaving(false);
    if (res.ok && res.data) {
      setNav(res.data);
      setFeedback('Header navigation & primary CTA updated.');
    } else if (res.error) {
      setFeedback(res.error);
    }
  };

  const addLink = () => {
    if (!nav) return;
    setNav({
      ...nav,
      headerLinks: [
        ...nav.headerLinks,
        {
          id: `nav-${Date.now()}`,
          label: 'New Link',
          href: '/',
          enabled: true,
          order: nav.headerLinks.length + 1,
        },
      ],
    });
  };

  return (
    <AdminShell
      title="Navigation Management"
      subtitle="Control header navigation links, dropdown menus, and primary CTA button."
      requiredPermission="navigation:manage"
    >
      {feedback && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-[#1274C0]/30 bg-[#EFF5FE] px-4 py-2.5 text-xs font-semibold text-[#002060]">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback('')}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {loading || !nav ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center text-xs text-[#4C6285]">
          Loading navigation settings...
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-2xl border border-[#DCE7F5] bg-white p-6 text-xs shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFF5FE] pb-4">
            <div className="flex flex-wrap gap-5">
              <label className="inline-flex items-center gap-2 font-bold text-[#002060]">
                <input
                  type="checkbox"
                  checked={nav.showServicesDropdown}
                  onChange={(e) =>
                    setNav({ ...nav, showServicesDropdown: e.target.checked })
                  }
                />
                <span>Enable Services Dropdown</span>
              </label>
              <label className="inline-flex items-center gap-2 font-bold text-[#002060]">
                <input
                  type="checkbox"
                  checked={nav.showIndustriesDropdown}
                  onChange={(e) =>
                    setNav({
                      ...nav,
                      showIndustriesDropdown: e.target.checked,
                    })
                  }
                />
                <span>Enable Industries Dropdown</span>
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-4 font-bold text-white"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : 'Save Navigation'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">
                Header CTA Button Text
              </label>
              <input
                value={nav.primaryCtaLabel}
                onChange={(e) =>
                  setNav({ ...nav, primaryCtaLabel: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">
                Header CTA Button URL
              </label>
              <input
                value={nav.primaryCtaHref}
                onChange={(e) =>
                  setNav({ ...nav, primaryCtaHref: e.target.value })
                }
                className="h-9 w-full rounded-xl border border-[#DCE7F5] px-3"
              />
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#002060]">
                Header Menu Items
              </h3>
              <button
                type="button"
                onClick={addLink}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCE7F5] px-3 py-1.5 font-semibold text-[#1274C0]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Link</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {nav.headerLinks.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 items-center gap-2 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] p-3 sm:grid-cols-12"
                >
                  <label className="flex items-center gap-2 sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={item.enabled}
                      onChange={(e) => {
                        const next = [...nav.headerLinks];
                        next[idx] = { ...next[idx], enabled: e.target.checked };
                        setNav({ ...nav, headerLinks: next });
                      }}
                    />
                    <span className="font-semibold">Enabled</span>
                  </label>
                  <input
                    value={item.label}
                    onChange={(e) => {
                      const next = [...nav.headerLinks];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setNav({ ...nav, headerLinks: next });
                    }}
                    placeholder="Label"
                    className="h-8 rounded-lg border border-[#DCE7F5] bg-white px-2.5 sm:col-span-3"
                  />
                  <input
                    value={item.href}
                    onChange={(e) => {
                      const next = [...nav.headerLinks];
                      next[idx] = { ...next[idx], href: e.target.value };
                      setNav({ ...nav, headerLinks: next });
                    }}
                    placeholder="/path"
                    className="h-8 rounded-lg border border-[#DCE7F5] bg-white px-2.5 sm:col-span-4"
                  />
                  <input
                    type="number"
                    value={item.order}
                    onChange={(e) => {
                      const next = [...nav.headerLinks];
                      next[idx] = {
                        ...next[idx],
                        order: Number(e.target.value) || 1,
                      };
                      setNav({ ...nav, headerLinks: next });
                    }}
                    className="h-8 rounded-lg border border-[#DCE7F5] bg-white px-2.5 sm:col-span-2"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const next = nav.headerLinks.filter((_, i) => i !== idx);
                      setNav({ ...nav, headerLinks: next });
                    }}
                    className="inline-flex h-8 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </form>
      )}
    </AdminShell>
  );
}
