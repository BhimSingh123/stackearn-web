'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  FileText,
  Film,
  Image as ImageIcon,
  Search,
  Upload,
  X,
} from 'lucide-react';
import type { MediaAssetRecord } from '@/packages/shared-types/src/index';
import { useAdminAuth } from './AdminAuthContext';

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  mediaTypeFilter?: 'all' | 'image' | 'video' | 'document';
}

export default function MediaPickerModal({
  open,
  onClose,
  onSelect,
  mediaTypeFilter = 'image',
}: MediaPickerModalProps) {
  const { apiFetch } = useAdminAuth();
  const [items, setItems] = useState<MediaAssetRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>(mediaTypeFilter);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (typeFilter !== 'all') params.set('type', typeFilter);
    if (search.trim()) params.set('search', search.trim());
    const res = await apiFetch<MediaAssetRecord[]>(
      `/api/v1/media?${params.toString()}`
    );
    if (res.ok && res.data) {
      setItems(res.data);
    } else if (res.error) {
      setError(res.error);
    }
    setLoading(false);
  }, [apiFetch, typeFilter, search]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadMedia();
    });
    return () => {
      active = false;
    };
  }, [open, loadMedia]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('altText', file.name);
    const res = await apiFetch<MediaAssetRecord>('/api/v1/media', {
      method: 'POST',
      body: formData,
    });
    setUploading(false);
    e.target.value = '';
    if (res.ok && res.data) {
      setItems((prev) => [res.data!, ...prev]);
      onSelect(res.data.url);
      onClose();
    } else {
      setError(res.error || 'Failed to upload asset.');
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002060]/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#DCE7F5] px-5 py-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#002060]">
              Select Media Asset
            </h3>
            <p className="text-xs text-[#4C6285]">
              Pick an existing website asset or upload a new file.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#4C6285] hover:bg-[#EFF5FE] hover:text-[#002060]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE7F5] bg-[#F7FAFF] px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'image', 'video', 'document'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  typeFilter === t
                    ? 'bg-[#1274C0] text-white'
                    : 'border border-[#DCE7F5] bg-white text-[#4C6285] hover:text-[#002060]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#4C6285]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search media..."
                className="h-8 rounded-lg border border-[#DCE7F5] bg-white pl-8 pr-3 text-xs text-[#002060] focus:border-[#1274C0] focus:outline-none"
              />
            </div>

            <input
              ref={fileRef}
              type="file"
              onChange={handleUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#FF6C00] px-3 text-xs font-semibold text-white hover:bg-[#e55f00] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? 'Uploading...' : 'Upload New'}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mx-5 mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="py-12 text-center text-sm text-[#4C6285]">
              Loading media library...
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#4C6285]">
              No matching assets found.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item.url);
                    onClose();
                  }}
                  className="group relative flex flex-col overflow-hidden rounded-xl border border-[#DCE7F5] bg-white text-left transition-all hover:border-[#1274C0] hover:shadow-md"
                >
                  <div className="relative flex h-28 w-full items-center justify-center overflow-hidden bg-[#EFF5FE]">
                    {item.mediaType === 'image' ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.url}
                        alt={item.altText || item.filename}
                        className="h-full w-full object-cover"
                      />
                    ) : item.mediaType === 'video' ? (
                      <Film className="h-8 w-8 text-[#1274C0]" />
                    ) : (
                      <FileText className="h-8 w-8 text-[#1274C0]" />
                    )}
                    <span className="absolute right-2 top-2 hidden h-6 w-6 items-center justify-center rounded-full bg-[#1274C0] text-white group-hover:flex">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-semibold text-[#002060]">
                      {item.originalName || item.filename}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#4C6285]">
                      <ImageIcon className="h-3 w-3" />
                      <span className="truncate">{item.url}</span>
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
