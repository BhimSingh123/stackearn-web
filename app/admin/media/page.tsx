'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Film,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import type { MediaAssetRecord } from '@/packages/shared-types/src/index';

export default function AdminMediaPage() {
  const { apiFetch, hasPermission } = useAdminAuth();
  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAssetRecord | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const loadAssets = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (typeFilter !== 'all') params.set('type', typeFilter);
    if (search.trim()) params.set('search', search.trim());
    const res = await apiFetch<MediaAssetRecord[]>(
      `/api/v1/media?${params.toString()}`
    );
    if (res.ok && res.data) setAssets(res.data);
    setLoading(false);
  }, [apiFetch, typeFilter, search]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadAssets();
    });
    return () => {
      active = false;
    };
  }, [loadAssets]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setFeedback('');

    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('altText', file.name);
      const res = await apiFetch<MediaAssetRecord>('/api/v1/media', {
        method: 'POST',
        body: fd,
      });
      if (!res.ok) {
        setFeedback(res.error || `Failed to upload ${file.name}`);
      }
    }

    setUploading(false);
    e.target.value = '';
    setFeedback('Media upload completed.');
    void loadAssets();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/v1/media/${deleteTarget.id}`, {
      method: 'DELETE',
    });
    setDeleting(false);
    if (res.ok) {
      setFeedback(`Deleted ${deleteTarget.originalName || deleteTarget.filename}.`);
      setDeleteTarget(null);
      void loadAssets();
    } else if (res.error) {
      setFeedback(res.error);
      setDeleteTarget(null);
    }
  };

  const copyUrl = async (asset: MediaAssetRecord) => {
    await navigator.clipboard.writeText(asset.url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <AdminShell
      title="Media Library"
      subtitle="Upload, organize, copy URLs, and manage images, videos, and project documents."
      requiredPermission="media:read"
      actions={
        hasPermission('media:upload') && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="btn-orange-primary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold text-white whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? 'Uploading...' : 'Upload Files'}</span>
            </button>
          </>
        )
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

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE7F5] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap gap-2">
          {(['all', 'image', 'video', 'document'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize ${
                typeFilter === t
                  ? 'bg-[#1274C0] text-white'
                  : 'border border-[#DCE7F5] bg-[#F7FAFF] text-[#4C6285]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#4C6285]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search media files..."
            className="h-9 w-64 rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] pl-9 pr-3 text-xs text-[#002060]"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-8 text-center text-xs text-[#4C6285]">
          Loading media library...
        </div>
      ) : assets.length === 0 ? (
        <div className="rounded-2xl border border-[#DCE7F5] bg-white p-10 text-center text-xs text-[#4C6285]">
          No media assets found. Upload an image, video, or PDF above.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white shadow-xs"
            >
              <div className="flex h-36 items-center justify-center overflow-hidden bg-[#EFF5FE]">
                {asset.mediaType === 'image' ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset.url}
                    alt={asset.altText || asset.filename}
                    className="h-full w-full object-cover"
                  />
                ) : asset.mediaType === 'video' ? (
                  <Film className="h-9 w-9 text-[#1274C0]" />
                ) : (
                  <FileText className="h-9 w-9 text-[#1274C0]" />
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between p-3 text-xs">
                <div>
                  <p className="truncate font-bold text-[#002060]">
                    {asset.originalName || asset.filename}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-[#4C6285] tabular-nums">
                    {(asset.sizeBytes / 1024).toFixed(1)} KB · {asset.mediaType}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => copyUrl(asset)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#DCE7F5] py-1 text-[11px] font-semibold text-[#1274C0] hover:border-[#1274C0]"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                  {hasPermission('media:delete') && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(asset)}
                      className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                      title="Delete Asset"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media Asset"
        message={
          deleteTarget
            ? `Permanently delete "${deleteTarget.originalName || deleteTarget.filename}"? Pages referencing its URL may lose this asset.`
            : ''
        }
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </AdminShell>
  );
}
