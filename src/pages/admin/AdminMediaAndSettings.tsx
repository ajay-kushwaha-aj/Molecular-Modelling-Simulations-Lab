import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  HardDrive,
  Image as ImageIcon,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  API_BASE,
  createAdminUser,
  deleteMediaAdmin,
  fetchUsageStats,
  getSingletonAdmin,
  listAdminUsers,
  listMediaAdmin,
  resolveMediaUrl,
  updateAdminUser,
  updateMediaMetaAdmin,
  updateSingletonAdmin,
  uploadMediaAdmin,
  type AdminUser,
  type UsageStatsPayload,
} from '../../lib/cmsApi';
import { compressImageIfNeeded } from '../../utils/imageCompress';
import { validatePostCompressionFile, validatePreUploadFile } from '../../utils/uploadValidation';
import { useCmsData } from '../../context/CmsDataContext';
import { AdminConfirmModal } from '../../components/admin/AdminConfirmModal';
import { AdminSlideDrawer } from '../../components/admin/AdminSlideDrawer';
import { AdminSwitch } from '../../components/admin/AdminSwitch';

type NotifyFn = (msg: string, variant?: 'success' | 'error') => void;

export const AdminMediaPanel: React.FC<{
  onNotify: NotifyFn;
  onCountChange?: (count: number) => void;
}> = ({ onNotify, onCountChange }) => {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [folder, setFolder] = useState('general');
  const [altText, setAltText] = useState('');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [editingMeta, setEditingMeta] = useState<{
    id: string;
    filename: string;
    alt_text: string;
    caption: string;
  } | null>(null);
  const [savingMeta, setSavingMeta] = useState(false);

  const load = async () => {
    try {
      const res = await listMediaAdmin();
      setItems(res.items);
      onCountChange?.(res.items.length);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;

    const preCheck = validatePreUploadFile(rawFile, { allowPdf: true });
    if (!preCheck.ok) {
      onNotify(preCheck.error || 'Unsupported file.', 'error');
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const file = await compressImageIfNeeded(rawFile);
      const postCheck = validatePostCompressionFile(file);
      if (!postCheck.ok) {
        onNotify(postCheck.error || 'File exceeds size limit.', 'error');
        return;
      }
      await uploadMediaAdmin(file, folder, altText, caption);
      setAltText('');
      setCaption('');
      await load();
      onNotify(`Uploaded "${file.name}".`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    const id = String(deleteTarget.id);
    const name = String(deleteTarget.filename || 'file');
    setDeleting(true);
    try {
      await deleteMediaAdmin(id);
      setDeleteTarget(null);
      await load();
      onNotify(`Deleted "${name}".`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete blocked.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMeta || savingMeta) return;
    setSavingMeta(true);
    try {
      await updateMediaMetaAdmin(editingMeta.id, {
        alt_text: editingMeta.alt_text,
        caption: editingMeta.caption,
      });
      setEditingMeta(null);
      await load();
      onNotify('Updated media metadata.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setSavingMeta(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--admin-text)]">
          Media Library
        </h2>
        <p className="mt-0.5 text-[13.5px] text-[var(--admin-text-muted)]">
          Upload images or PDFs to Cloudflare R2 and copy URLs for lab content.
        </p>
      </div>

      {/* Upload Card */}
      <div className="space-y-4 rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
              Folder
            </label>
            <select
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
            >
              <option value="general">general</option>
              <option value="people">people</option>
              <option value="activities">activities</option>
              <option value="research">research</option>
              <option value="publications">publications</option>
              <option value="announcements">announcements</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
              Alt Text (Accessibility)
            </label>
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Descriptive alt text..."
              className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
              Caption (Optional)
            </label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Figure caption..."
              className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
            />
          </div>
        </div>

        <label
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90"
          style={{
            backgroundColor: 'var(--admin-primary)',
            color: 'var(--admin-on-primary)',
          }}
        >
          <Upload className="h-4 w-4" />
          <span>{uploading ? 'Compressing & Uploading…' : 'Upload JPG / PNG / WebP / PDF'}</span>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.pdf"
            onChange={(e) => void handleUpload(e)}
            disabled={uploading}
            className="sr-only"
          />
        </label>
      </div>

      {/* Media Grid */}
      {loading && items.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-56 animate-pulse rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)]"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-10 text-center">
          <p className="text-sm font-medium text-[var(--admin-text)]">No media files yet</p>
          <p className="mt-1 text-xs text-[var(--admin-text-muted)]">
            Upload an image or PDF above to store it in Cloudflare R2.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const id = String(item.id);
            const url = resolveMediaUrl(String(item.public_url));
            const mime = String(item.mime_type || '');

            return (
              <div
                key={id}
                className="flex flex-col justify-between gap-3 rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-4 transition-colors hover:border-[var(--admin-secondary)]"
              >
                <div className="space-y-2.5">
                  {mime.startsWith('image/') ? (
                    <img
                      src={url}
                      alt={String(item.alt_text || item.filename)}
                      className="h-36 w-full rounded-xl border border-[var(--admin-border)] object-cover"
                    />
                  ) : (
                    <div className="flex h-36 w-full items-center justify-center rounded-xl border border-[var(--admin-border)] bg-[var(--admin-tinted)]">
                      <ImageIcon className="h-8 w-8 text-[var(--admin-secondary)]" />
                    </div>
                  )}
                  <p className="truncate font-mono text-xs font-semibold text-[var(--admin-text)]">
                    {String(item.filename)}
                  </p>
                  <p className="line-clamp-2 text-xs text-[var(--admin-text-muted)]">
                    Alt: {String(item.alt_text || 'Not set')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-[var(--admin-border)] pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(url);
                      setCopiedId(id);
                      onNotify('Media URL copied to clipboard.');
                      setTimeout(() => setCopiedId(null), 1500);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--admin-border)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--admin-text-secondary)] transition-colors hover:bg-[var(--admin-hover)]"
                  >
                    {copiedId === id ? (
                      <Check className="h-3 w-3 text-[var(--admin-tertiary)]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    <span>{copiedId === id ? 'Copied' : 'Copy URL'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setEditingMeta({
                        id,
                        filename: String(item.filename || ''),
                        alt_text: String(item.alt_text || ''),
                        caption: String(item.caption || ''),
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--admin-border)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--admin-text-secondary)] transition-colors hover:bg-[var(--admin-hover)]"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Edit Alt</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${String(item.filename)}`}
                    className="ml-auto inline-flex items-center justify-center rounded-lg border border-[var(--admin-border)] p-1.5 text-[var(--admin-text-muted)] transition-colors hover:border-[var(--admin-danger)] hover:bg-[var(--admin-danger-soft)] hover:text-[var(--admin-danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Metadata Drawer */}
      <AdminSlideDrawer
        isOpen={Boolean(editingMeta)}
        onClose={() => setEditingMeta(null)}
        title="Edit Media Metadata"
        subtitle={editingMeta?.filename}
      >
        {editingMeta && (
          <form onSubmit={(e) => void handleSaveMeta(e)} className="space-y-4">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Accessible Alt Text
              </label>
              <input
                type="text"
                value={editingMeta.alt_text}
                onChange={(e) => setEditingMeta({ ...editingMeta, alt_text: e.target.value })}
                placeholder="Describe the image for screen readers..."
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Caption
              </label>
              <textarea
                rows={3}
                value={editingMeta.caption}
                onChange={(e) => setEditingMeta({ ...editingMeta, caption: e.target.value })}
                placeholder="Optional figure caption..."
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[var(--admin-border)] pt-4">
              <button
                type="button"
                onClick={() => setEditingMeta(null)}
                className="rounded-xl border border-[var(--admin-border)] px-4 py-2 text-xs font-medium text-[var(--admin-text-secondary)] hover:bg-[var(--admin-hover)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingMeta}
                className="rounded-xl px-4 py-2 text-xs font-semibold transition-opacity disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--admin-primary)',
                  color: 'var(--admin-on-primary)',
                }}
              >
                {savingMeta ? 'Saving…' : 'Save Metadata'}
              </button>
            </div>
          </form>
        )}
      </AdminSlideDrawer>

      {/* Delete Confirmation Modal */}
      <AdminConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Media File?"
        message={`Are you sure you want to permanently delete "${String(
          deleteTarget?.filename || 'this file'
        )}" from Cloudflare R2?`}
        isLoading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

function formatLogTimestamp(raw: unknown): string {
  const str = String(raw ?? '').trim();
  if (!str) return '';
  const iso = str.includes('T') ? str : `${str.replace(' ', 'T')}Z`;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return str;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function extractAuditDetails(detailsJson: unknown): { ip: string | null; summary: string } {
  if (!detailsJson) return { ip: null, summary: '' };
  try {
    const parsed =
      typeof detailsJson === 'string'
        ? (JSON.parse(detailsJson) as Record<string, unknown>)
        : (detailsJson as Record<string, unknown>);
    const ip = typeof parsed?.ip === 'string' && parsed.ip ? parsed.ip : null;
    const summaryParts: string[] = [];
    if (parsed?.status) summaryParts.push(`status: ${String(parsed.status)}`);
    if (parsed?.nextStatus) summaryParts.push(`status → ${String(parsed.nextStatus)}`);
    if (parsed?.key) summaryParts.push(`file: ${String(parsed.key)}`);
    if (parsed?.imported !== undefined) summaryParts.push(`imported: ${String(parsed.imported)}`);
    if (parsed?.publicationsSynced !== undefined)
      summaryParts.push(`pubs: ${String(parsed.publicationsSynced)}`);
    return { ip, summary: summaryParts.join(' · ') };
  } catch {
    return { ip: null, summary: '' };
  }
}

export const AuditLogTable: React.FC<{
  logs: Array<Record<string, unknown>>;
  maxHeightClass?: string;
}> = ({ logs, maxHeightClass = 'max-h-96' }) => {
  if (logs.length === 0) {
    return <p className="text-xs text-[var(--admin-text-muted)]">No activity logs recorded yet.</p>;
  }

  return (
    <div
      className={`overflow-x-auto overflow-y-auto ${maxHeightClass} rounded-xl border border-[var(--admin-border)]`}
    >
      <table className="w-full border-collapse text-left text-xs">
        <thead className="sticky top-0 z-10 border-b border-[var(--admin-border)] bg-[var(--admin-tinted)] font-mono text-[10px] uppercase tracking-wider text-[var(--admin-text-muted)]">
          <tr>
            <th className="px-3.5 py-2.5 font-semibold">Action</th>
            <th className="px-3.5 py-2.5 font-semibold">Target / Changes</th>
            <th className="px-3.5 py-2.5 font-semibold">User</th>
            <th className="px-3.5 py-2.5 font-semibold">IP Address</th>
            <th className="px-3.5 py-2.5 font-semibold">Date &amp; Time</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--admin-border)] bg-[var(--admin-surface)]">
          {logs.map((log) => {
            const action = String(log.action || '');
            const { ip, summary } = extractAuditDetails(log.details_json);
            const badgeStyle =
              action === 'LOGIN'
                ? { backgroundColor: 'var(--admin-tertiary-soft)', color: 'var(--admin-tertiary)' }
                : action === 'DELETE'
                  ? { backgroundColor: 'var(--admin-danger-soft)', color: 'var(--admin-danger)' }
                  : action === 'PUBLISH' || action === 'CREATE'
                    ? {
                        backgroundColor: 'var(--admin-secondary-soft)',
                        color: 'var(--admin-secondary)',
                      }
                    : action === 'UNPUBLISH' || action === 'ARCHIVE'
                      ? { backgroundColor: 'var(--admin-amber-soft)', color: 'var(--admin-amber)' }
                      : { backgroundColor: 'var(--admin-tinted)', color: 'var(--admin-text)' };

            return (
              <tr key={String(log.id)} className="transition-colors hover:bg-[var(--admin-hover)]">
                <td className="whitespace-nowrap px-3.5 py-2.5">
                  <span
                    className="inline-flex rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase"
                    style={badgeStyle}
                  >
                    {action}
                  </span>
                </td>
                <td className="px-3.5 py-2.5 text-[var(--admin-text)]">
                  <div className="font-mono text-[11px]">
                    {String(log.entity_type || 'system')}
                    {log.entity_id ? ` · ${String(log.entity_id)}` : ''}
                  </div>
                  {summary && (
                    <div className="mt-0.5 text-[11px] text-[var(--admin-text-muted)]">{summary}</div>
                  )}
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] text-[var(--admin-text)]">
                  {String(log.actor_email || '—')}
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] text-[var(--admin-text-muted)]">
                  {ip || '—'}
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] text-[var(--admin-text-muted)]">
                  {formatLogTimestamp(log.created_at)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

const SINGLETON_ARRAY_TEMPLATES: Record<string, Record<string, unknown>> = {
  social_links_json: { label: '', url: '' },
  nav_items_json: { label: '', path: '/' },
  metrics_json: { label: '', value: '', detail: '' },
  sections_config_json: { id: '', label: '', visible: true, order: 1 },
  opportunity_tracks_json: { status: 'Enquiries Welcome', title: '', description: '' },
};

const StructuredJsonGuiField: React.FC<{
  fieldKey: string;
  value: unknown;
  onChange: (nextJsonString: string) => void;
}> = ({ fieldKey, value, onChange }) => {
  const humanTitle = fieldKey.replace(/_json$/, '').replace(/_/g, ' ');
  let parsed: unknown = null;
  if (typeof value === 'string' && value.trim()) {
    try {
      parsed = JSON.parse(value);
    } catch {
      parsed = null;
    }
  } else if (value && typeof value === 'object') {
    parsed = value;
  }

  if (Array.isArray(parsed) && (parsed.length === 0 || typeof parsed[0] === 'string')) {
    const template = SINGLETON_ARRAY_TEMPLATES[fieldKey];
    if (parsed.length === 0 && template) {
      parsed = [];
    } else {
      const linesText = (parsed as unknown[]).map((x) => String(x ?? '')).join('\n');
      return (
        <div className="space-y-2 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)]/50 p-4 md:col-span-2">
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--admin-text)]">
            {humanTitle} (one item per line)
          </label>
          <textarea
            rows={Math.min(6, Math.max(3, parsed.length + 1))}
            value={linesText}
            onChange={(e) => {
              const items = e.target.value
                .split(/\r?\n/)
                .map((s) => s.trim())
                .filter(Boolean);
              onChange(JSON.stringify(items));
            }}
            className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
          />
        </div>
      );
    }
  }

  if (Array.isArray(parsed)) {
    const rows = parsed as Array<Record<string, unknown>>;
    const template =
      SINGLETON_ARRAY_TEMPLATES[fieldKey] ||
      (rows[0]
        ? Object.fromEntries(
            Object.keys(rows[0]).map((k) => [k, typeof rows[0][k] === 'boolean' ? true : ''])
          )
        : { title: '', description: '' });

    const updateRows = (nextRows: Array<Record<string, unknown>>) => {
      onChange(JSON.stringify(nextRows));
    };

    return (
      <div className="space-y-3 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)]/50 p-4 md:col-span-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--admin-text)]">
            {humanTitle}
          </span>
          <button
            type="button"
            onClick={() => updateRows([...rows, { ...template }])}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--admin-primary)',
              color: 'var(--admin-on-primary)',
            }}
          >
            <Plus className="h-3 w-3" />
            <span>Add Item</span>
          </button>
        </div>

        {rows.length === 0 ? (
          <p className="text-xs text-[var(--admin-text-muted)]">
            No items yet. Click &ldquo;Add Item&rdquo; to create one.
          </p>
        ) : (
          <div className="space-y-3">
            {rows.map((row, idx) => (
              <div
                key={idx}
                className="space-y-2.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold uppercase text-[var(--admin-text-muted)]">
                    Item #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateRows(rows.filter((_, i) => i !== idx))}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--admin-border)] px-2 py-0.5 font-mono text-[10px] text-[var(--admin-danger)] hover:bg-[var(--admin-danger-soft)]"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Remove</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {Object.keys(row).map((prop) => {
                    const propVal = row[prop];
                    if (typeof propVal === 'boolean') {
                      return (
                        <div key={prop} className="flex items-center gap-2.5 pt-1">
                          <AdminSwitch
                            checked={propVal}
                            label={prop.replace(/_/g, ' ')}
                            onChange={(checked) => {
                              const next = [...rows];
                              next[idx] = { ...row, [prop]: checked };
                              updateRows(next);
                            }}
                          />
                          <span className="text-xs font-medium capitalize text-[var(--admin-text)]">
                            {prop.replace(/_/g, ' ')}
                          </span>
                        </div>
                      );
                    }
                    const isWide = prop === 'description' || String(propVal ?? '').length > 60;
                    return (
                      <div key={prop} className={isWide ? 'sm:col-span-2' : ''}>
                        <label className="mb-1 block font-mono text-[10px] uppercase text-[var(--admin-text-muted)]">
                          {prop.replace(/_/g, ' ')}
                        </label>
                        {isWide ? (
                          <textarea
                            rows={2}
                            value={String(propVal ?? '')}
                            onChange={(e) => {
                              const next = [...rows];
                              next[idx] = { ...row, [prop]: e.target.value };
                              updateRows(next);
                            }}
                            className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-2.5 py-1.5 text-xs text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                          />
                        ) : (
                          <input
                            type="text"
                            value={String(propVal ?? '')}
                            onChange={(e) => {
                              const next = [...rows];
                              next[idx] = { ...row, [prop]: e.target.value };
                              updateRows(next);
                            }}
                            className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-2.5 py-1.5 text-xs text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    return (
      <div className="space-y-3 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)]/50 p-4 md:col-span-2">
        <span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--admin-text)]">
          {humanTitle}
        </span>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
          {Object.keys(obj).map((prop) => (
            <div key={prop}>
              <label className="mb-1 block font-mono text-[10px] uppercase text-[var(--admin-text-muted)]">
                {prop.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ')}
              </label>
              <input
                type={typeof obj[prop] === 'number' ? 'number' : 'text'}
                value={String(obj[prop] ?? '')}
                onChange={(e) => {
                  const nextVal =
                    typeof obj[prop] === 'number' ? Number(e.target.value || 0) : e.target.value;
                  onChange(JSON.stringify({ ...obj, [prop]: nextVal }));
                }}
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-2.5 py-1.5 text-xs text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="md:col-span-2">
      <label className="mb-1 block text-[12px] font-medium capitalize text-[var(--admin-text-secondary)]">
        {humanTitle}
      </label>
      <textarea
        rows={3}
        value={String(value ?? '')}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
      />
    </div>
  );
};

export const AdminSingletonEditor: React.FC<{
  target: 'homepage' | 'settings' | 'contact';
  onNotify: NotifyFn;
}> = ({ target, onNotify }) => {
  const { refresh: refreshPublicCms } = useCmsData();
  const [form, setForm] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(null);
    getSingletonAdmin(target)
      .then((res) => setForm(res.item))
      .catch((err) => onNotify(err instanceof Error ? err.message : 'Failed to load.', 'error'));
  }, [target, onNotify]);

  if (!form) {
    return (
      <div className="h-64 animate-pulse rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-6" />
    );
  }

  const editableKeys = Object.keys(form).filter(
    (k) => !['id', 'updated_at', 'updated_by', 'published_at'].includes(k)
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateSingletonAdmin(target, form);
      setForm(res.item);
      void refreshPublicCms();
      onNotify(`Saved ${target} settings.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSave(e)}
      className="space-y-5 rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-6"
    >
      <div className="flex items-center justify-between border-b border-[var(--admin-border)] pb-4">
        <h3 className="font-display text-lg font-bold capitalize tracking-[-0.02em] text-[var(--admin-text)]">
          {target === 'settings'
            ? 'General Lab & SEO Settings'
            : target === 'homepage'
              ? 'Homepage Hero & Metrics'
              : 'Contact & Opportunities'}
        </h3>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl px-4 py-2 text-xs font-semibold transition-opacity disabled:opacity-50"
          style={{
            backgroundColor: 'var(--admin-primary)',
            color: 'var(--admin-on-primary)',
          }}
        >
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {editableKeys.map((key) => {
          const val = form[key];
          if (key.endsWith('_json')) {
            return (
              <StructuredJsonGuiField
                key={key}
                fieldKey={key}
                value={val}
                onChange={(nextJson) => setForm({ ...form, [key]: nextJson })}
              />
            );
          }
          if (key === 'show_contact_form') {
            return (
              <div
                key={key}
                className="flex items-center justify-between rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-4 py-3 md:col-span-2"
              >
                <span className="text-xs font-medium text-[var(--admin-text)]">
                  Show Contact &amp; Enquiry Form on Public Contact Page
                </span>
                <AdminSwitch
                  checked={Boolean(val)}
                  label="Show Contact Form"
                  onChange={(checked) => setForm({ ...form, [key]: checked ? 1 : 0 })}
                />
              </div>
            );
          }
          const isLong =
            key.includes('description') ||
            key.includes('disclaimer') ||
            String(val ?? '').length > 90;
          return (
            <div key={key} className={isLong ? 'md:col-span-2' : ''}>
              <label className="mb-1 block text-[12px] font-medium capitalize text-[var(--admin-text-secondary)]">
                {key.replace(/_/g, ' ')}
              </label>
              {isLong ? (
                <textarea
                  rows={2}
                  value={String(val ?? '')}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              ) : (
                <input
                  type="text"
                  value={String(val ?? '')}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              )}
            </div>
          );
        })}
      </div>
    </form>
  );
};

export const AdminGovernancePanel: React.FC<{
  user: AdminUser;
  onNotify: NotifyFn;
}> = ({ user, onNotify }) => {
  const [users, setUsers] = useState<Array<Record<string, unknown>>>([]);
  const [usage, setUsage] = useState<UsageStatsPayload | null>(null);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'ADMIN' | 'EDITOR'>('EDITOR');

  const load = async () => {
    const uRes = await fetchUsageStats();
    setUsage(uRes);
    if (user.role === 'ADMIN') {
      const usersRes = await listAdminUsers();
      setUsers(usersRes.items);
    }
  };

  useEffect(() => {
    void load();
  }, [user.role]);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createAdminUser({ email: newEmail, name: newName, role: newRole });
      setNewEmail('');
      setNewName('');
      await load();
      onNotify('Authorized user added to allowlist.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to add user.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-6">
          <div className="flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-[var(--admin-secondary)]" />
            <h3 className="font-display text-base font-bold text-[var(--admin-text)]">
              Cloudflare Free-Tier Usage
            </h3>
          </div>
          {usage && (
            <div className="space-y-2 font-mono text-xs text-[var(--admin-text-muted)]">
              <p>
                R2 Storage: {(usage.r2.usedBytes / (1024 * 1024)).toFixed(2)} MB / 10,240 MB (
                {usage.r2.percentUsed}%) · {usage.r2.objectCount} objects
              </p>
              <p>D1 Allowance: 5 GB storage · 5M reads/day · 100k writes/day</p>
              <p>Workers Allowance: 100,000 requests/day</p>
              {usage.r2.alert80Percent && (
                <p className="font-semibold" style={{ color: 'var(--admin-amber)' }}>
                  Warning: R2 usage has exceeded 80% of the free-tier allowance.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4 rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-6">
          <h3 className="font-display text-base font-bold text-[var(--admin-text)]">
            Independent Backups &amp; Exports
          </h3>
          <p className="text-xs text-[var(--admin-text-muted)]">
            Download a portable JSON snapshot of all D1 tables or export publications to CSV.
          </p>
          <div className="flex flex-wrap gap-3">
            {user.role === 'ADMIN' && (
              <a
                href={`${API_BASE}/api/admin/backup/export`}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--admin-primary)',
                  color: 'var(--admin-on-primary)',
                }}
              >
                <Download className="h-4 w-4" />
                <span>Full D1 Backup (JSON)</span>
              </a>
            )}
            <a
              href={`${API_BASE}/api/admin/publications/export-csv`}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] px-4 py-2 text-xs font-semibold text-[var(--admin-text)] hover:bg-[var(--admin-hover)]"
            >
              <Download className="h-4 w-4" />
              <span>Export Publications (CSV)</span>
            </a>
          </div>
        </div>
      </div>

      {user.role === 'ADMIN' && (
        <div className="space-y-4 rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-6">
          <h3 className="font-display text-base font-bold text-[var(--admin-text)]">
            Authorized Google Allowlist &amp; Roles
          </h3>
          <form onSubmit={(e) => void handleAddUser(e)} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <input
              type="email"
              required
              placeholder="Google email..."
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)]"
            />
            <input
              type="text"
              required
              placeholder="Full name..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)]"
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as 'ADMIN' | 'EDITOR')}
              className="rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)]"
            >
              <option value="EDITOR">EDITOR (Drafts &amp; Media)</option>
              <option value="ADMIN">ADMIN (Full PI Access)</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--admin-primary)',
                color: 'var(--admin-on-primary)',
              }}
            >
              <Plus className="h-4 w-4" />
              <span>Authorize User</span>
            </button>
          </form>

          <div className="space-y-2">
            {users.map((u) => (
              <div
                key={String(u.id)}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--admin-border)] px-4 py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-[var(--admin-text)]">{String(u.name)}</span>{' '}
                  <span className="font-mono text-[var(--admin-text-muted)]">({String(u.email)})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[var(--admin-tinted)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--admin-text)]">
                    {String(u.role)}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await updateAdminUser(String(u.id), {
                        is_active: u.is_active === 1 ? 0 : 1,
                      });
                      await load();
                    }}
                    className="rounded-lg border border-[var(--admin-border)] px-2.5 py-1 font-mono text-[11px] text-[var(--admin-text-secondary)] hover:bg-[var(--admin-hover)]"
                  >
                    {u.is_active === 1 ? 'Active (Disable)' : 'Disabled (Enable)'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
