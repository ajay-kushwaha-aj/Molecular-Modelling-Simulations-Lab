import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  HardDrive,
  Image as ImageIcon,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  API_BASE,
  createAdminUser,
  deleteMediaAdmin,
  fetchAuditLogs,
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

export const AdminMediaPanel: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [folder, setFolder] = useState('general');
  const [altText, setAltText] = useState('');
  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = async () => {
    const res = await listMediaAdmin();
    setItems(res.items);
  };

  useEffect(() => {
    void load();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    setUploading(true);
    try {
      const file = await compressImageIfNeeded(rawFile);
      await uploadMediaAdmin(file, folder, altText, caption);
      setAltText('');
      setCaption('');
      await load();
      onNotify(`Uploaded "${file.name}" to Cloudflare R2.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}" from Cloudflare R2?`)) return;
    try {
      await deleteMediaAdmin(id);
      await load();
      onNotify(`Deleted "${name}".`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete blocked.');
    }
  };

  const handleEditAlt = async (id: string, currentAlt: string) => {
    const nextAlt = window.prompt('Edit accessible alt text:', currentAlt);
    if (nextAlt === null) return;
    await updateMediaMetaAdmin(id, { alt_text: nextAlt });
    await load();
    onNotify('Updated media alt text.');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
          Upload Media to Cloudflare R2
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block font-mono text-xs mb-1 text-[var(--text-muted)]">Folder</label>
            <select
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            >
              <option value="general">general</option>
              <option value="team">team</option>
              <option value="research">research</option>
              <option value="publications">publications</option>
              <option value="announcements">announcements</option>
            </select>
          </div>
          <div>
            <label className="block font-mono text-xs mb-1 text-[var(--text-muted)]">
              Alt Text (Accessibility)
            </label>
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Descriptive alt text..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-mono text-xs mb-1 text-[var(--text-muted)]">
              Caption (Optional)
            </label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Figure caption..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            />
          </div>
        </div>
        <label className="tactile-btn inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--bg-surface)]">
          <Upload className="h-4 w-4" />
          <span>{uploading ? 'Uploading…' : 'Choose JPG / PNG / WebP / SVG / PDF (Max 10MB)'}</span>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.svg,.pdf"
            onChange={handleUpload}
            disabled={uploading}
            className="sr-only"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => {
          const id = String(item.id);
          const url = resolveMediaUrl(String(item.public_url));
          const mime = String(item.mime_type || '');
          return (
            <div
              key={id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                {mime.startsWith('image/') ? (
                  <img
                    src={url}
                    alt={String(item.alt_text || item.filename)}
                    className="h-36 w-full rounded-xl object-cover border border-[var(--border-subtle)]"
                  />
                ) : (
                  <div className="h-36 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-band)]/50 flex items-center justify-center">
                    <ImageIcon className="h-8 w-8 text-[var(--brand-secondary)]" />
                  </div>
                )}
                <p className="font-mono text-xs font-semibold truncate text-[var(--text-primary)]">
                  {String(item.filename)}
                </p>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">
                  Alt: {String(item.alt_text || 'Not set')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(url);
                    setCopiedId(id);
                    setTimeout(() => setCopiedId(null), 1500);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 font-mono text-[11px]"
                >
                  {copiedId === id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedId === id ? 'Copied' : 'URL'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleEditAlt(id, String(item.alt_text || ''))}
                  className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 font-mono text-[11px]"
                >
                  Edit Alt
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(id, String(item.filename))}
                  className="ml-auto rounded-lg border border-red-500/30 px-2.5 py-1 font-mono text-[11px] text-red-600"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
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
    return <p className="text-xs text-[var(--text-muted)]">No activity logs recorded yet.</p>;
  }

  return (
    <div className={`overflow-x-auto overflow-y-auto ${maxHeightClass} rounded-xl border border-[var(--border-subtle)]`}>
      <table className="w-full text-left border-collapse text-xs">
        <thead className="sticky top-0 z-10 bg-[var(--bg-band)] text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
          <tr>
            <th className="px-3.5 py-2.5 font-semibold">Action</th>
            <th className="px-3.5 py-2.5 font-semibold">Target / Changes</th>
            <th className="px-3.5 py-2.5 font-semibold">User (Gmail)</th>
            <th className="px-3.5 py-2.5 font-semibold">IP Address</th>
            <th className="px-3.5 py-2.5 font-semibold">Date &amp; Time (IST)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-subtle)]/60 bg-[var(--bg-surface)]">
          {logs.map((log) => {
            const action = String(log.action || '');
            const { ip, summary } = extractAuditDetails(log.details_json);
            const actionBadge =
              action === 'LOGIN'
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : action === 'DELETE'
                  ? 'bg-red-500/15 text-red-700 dark:text-red-300'
                  : action === 'PUBLISH' || action === 'CREATE'
                    ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                    : action === 'UNPUBLISH' || action === 'ARCHIVE'
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : 'bg-[var(--bg-band)] text-[var(--text-primary)]';

            return (
              <tr key={String(log.id)} className="hover:bg-[var(--bg-page)]/60 transition-colors">
                <td className="px-3.5 py-2.5 whitespace-nowrap">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${actionBadge}`}
                  >
                    {action}
                  </span>
                </td>
                <td className="px-3.5 py-2.5 text-[var(--text-primary)]">
                  <div className="font-mono text-[11px]">
                    {String(log.entity_type || 'system')}
                    {log.entity_id ? ` · ${String(log.entity_id)}` : ''}
                  </div>
                  {summary && (
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{summary}</div>
                  )}
                </td>
                <td className="px-3.5 py-2.5 font-mono text-[11px] text-[var(--text-primary)] whitespace-nowrap">
                  {String(log.actor_email || '—')}
                </td>
                <td className="px-3.5 py-2.5 font-mono text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                  {ip || '—'}
                </td>
                <td className="px-3.5 py-2.5 font-mono text-[11px] text-[var(--text-muted)] whitespace-nowrap">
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

  // 1. Array of strings -> clean "one per line" plain text box
  if (Array.isArray(parsed) && (parsed.length === 0 || typeof parsed[0] === 'string')) {
    const template = SINGLETON_ARRAY_TEMPLATES[fieldKey];
    if (parsed.length === 0 && template) {
      parsed = [];
    } else {
      const linesText = (parsed as unknown[]).map((x) => String(x ?? '')).join('\n');
      return (
        <div className="md:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/50 p-4 space-y-2">
          <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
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
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>
      );
    }
  }

  // 2. Array of objects -> Graphical card rows with Add & Remove buttons
  if (Array.isArray(parsed)) {
    const rows = parsed as Array<Record<string, unknown>>;
    const template =
      SINGLETON_ARRAY_TEMPLATES[fieldKey] ||
      (rows[0]
        ? Object.fromEntries(Object.keys(rows[0]).map((k) => [k, typeof rows[0][k] === 'boolean' ? true : '']))
        : { title: '', description: '' });

    const updateRows = (nextRows: Array<Record<string, unknown>>) => {
      onChange(JSON.stringify(nextRows));
    };

    return (
      <div className="md:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/50 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
            {humanTitle}
          </span>
          <button
            type="button"
            onClick={() => updateRows([...rows, { ...template }])}
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--brand-primary)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--bg-surface)]"
          >
            <Plus className="h-3 w-3" />
            <span>Add Item</span>
          </button>
        </div>
        {rows.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">No items yet. Click &ldquo;Add Item&rdquo; to create one.</p>
        ) : (
          <div className="space-y-3">
            {rows.map((row, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                    Item #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateRows(rows.filter((_, i) => i !== idx))}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2 py-0.5 font-mono text-[10px] text-red-600 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Remove</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {Object.keys(row).map((prop) => {
                    const propVal = row[prop];
                    if (typeof propVal === 'boolean') {
                      return (
                        <label key={prop} className="inline-flex items-center gap-2 text-xs font-medium pt-1">
                          <input
                            type="checkbox"
                            checked={propVal}
                            onChange={(e) => {
                              const next = [...rows];
                              next[idx] = { ...row, [prop]: e.target.checked };
                              updateRows(next);
                            }}
                            className="h-4 w-4 accent-[var(--brand-primary)]"
                          />
                          <span className="capitalize">{prop.replace(/_/g, ' ')}</span>
                        </label>
                      );
                    }
                    const isWide = prop === 'description' || String(propVal ?? '').length > 60;
                    return (
                      <div key={prop} className={isWide ? 'sm:col-span-2' : ''}>
                        <label className="block font-mono text-[10px] uppercase text-[var(--text-muted)] mb-1">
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
                            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-1.5 text-xs"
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
                            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-1.5 text-xs"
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

  // 3. Key-value object -> Clean grid of labeled inputs
  if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    return (
      <div className="md:col-span-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/50 p-4 space-y-3">
        <span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
          {humanTitle}
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {Object.keys(obj).map((prop) => (
            <div key={prop}>
              <label className="block font-mono text-[10px] uppercase text-[var(--text-muted)] mb-1">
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
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 4. Fallback plain text
  return (
    <div className="md:col-span-2">
      <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-1">
        {humanTitle}
      </label>
      <textarea
        rows={3}
        value={String(value ?? '')}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm text-[var(--text-primary)]"
      />
    </div>
  );
};

export const AdminSingletonEditor: React.FC<{
  target: 'homepage' | 'settings' | 'contact';
  onNotify: (msg: string) => void;
}> = ({ target, onNotify }) => {
  const [form, setForm] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSingletonAdmin(target)
      .then((res) => setForm(res.item))
      .catch((err) => onNotify(err instanceof Error ? err.message : 'Failed to load.'));
  }, [target, onNotify]);

  if (!form) return <p className="font-mono text-xs text-[var(--text-muted)]">Loading…</p>;

  const editableKeys = Object.keys(form).filter(
    (k) => !['id', 'updated_at', 'updated_by', 'published_at'].includes(k)
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateSingletonAdmin(target, form);
      setForm(res.item);
      onNotify(`Saved ${target} configuration.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold capitalize text-[var(--text-primary)]">
          {target} Manager
        </h2>
        <button
          type="submit"
          disabled={saving}
          className="tactile-btn rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--bg-surface)]"
        >
          {saving ? 'Saving…' : 'Save & Publish'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <div key={key} className="md:col-span-2">
                <label className="inline-flex items-center gap-2.5 cursor-pointer rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={Boolean(val)}
                    onChange={(e) => setForm({ ...form, [key]: e.target.checked ? 1 : 0 })}
                    className="h-4 w-4 accent-[var(--brand-primary)]"
                  />
                  <span>Show Contact &amp; Enquiry Form on Public Contact Page</span>
                </label>
              </div>
            );
          }
          const isLong =
            key.includes('description') ||
            key.includes('disclaimer') ||
            String(val ?? '').length > 90;
          return (
            <div key={key} className={isLong ? 'md:col-span-2' : ''}>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-1">
                {key.replace(/_/g, ' ')}
              </label>
              {isLong ? (
                <textarea
                  rows={2}
                  value={String(val ?? '')}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm text-[var(--text-primary)]"
                />
              ) : (
                <input
                  type="text"
                  value={String(val ?? '')}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm text-[var(--text-primary)]"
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
  onNotify: (msg: string) => void;
}> = ({ user, onNotify }) => {
  const [users, setUsers] = useState<Array<Record<string, unknown>>>([]);
  const [logs, setLogs] = useState<Array<Record<string, unknown>>>([]);
  const [usage, setUsage] = useState<UsageStatsPayload | null>(null);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'ADMIN' | 'EDITOR'>('EDITOR');

  const load = async () => {
    const uRes = await fetchUsageStats();
    setUsage(uRes);
    if (user.role === 'ADMIN') {
      const [usersRes, logsRes] = await Promise.all([listAdminUsers(), fetchAuditLogs()]);
      setUsers(usersRes.items);
      setLogs(logsRes.items);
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
      onNotify(err instanceof Error ? err.message : 'Failed to add user.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Backup & Usage Monitor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-[var(--brand-secondary)]" />
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Cloudflare Free-Tier Usage Monitor
            </h2>
          </div>
          {usage && (
            <div className="space-y-2 text-xs font-mono text-[var(--text-muted)]">
              <p>
                R2 Storage: {(usage.r2.usedBytes / (1024 * 1024)).toFixed(2)} MB / 10,240 MB (
                {usage.r2.percentUsed}%) · {usage.r2.objectCount} objects
              </p>
              <p>D1 Allowance: 5 GB storage · 5M reads/day · 100k writes/day</p>
              <p>Workers Allowance: 100,000 requests/day</p>
              {usage.r2.alert80Percent && (
                <p className="text-amber-600 font-semibold">
                  Warning: R2 usage has exceeded 80% of the free-tier allowance!
                </p>
              )}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Independent Backups &amp; Exports
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Download a complete portable JSON snapshot of all D1 tables or export publications to
            CSV for off-Cloudflare archival.
          </p>
          <div className="flex flex-wrap gap-3">
            {user.role === 'ADMIN' && (
              <a
                href={`${API_BASE}/api/admin/backup/export`}
                className="tactile-btn inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--bg-surface)]"
              >
                <Download className="h-4 w-4" />
                <span>Download Full D1 Backup (JSON)</span>
              </a>
            )}
            <a
              href={`${API_BASE}/api/admin/publications/export-csv`}
              className="tactile-btn inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)]"
            >
              <Download className="h-4 w-4" />
              <span>Export Publications (CSV)</span>
            </a>
          </div>
        </div>
      </div>

      {/* Authorized Users (ADMIN only) */}
      {user.role === 'ADMIN' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Authorized Google Allowlist &amp; Roles
          </h2>
          <form onSubmit={handleAddUser} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="email"
              required
              placeholder="Google email..."
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Full name..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as 'ADMIN' | 'EDITOR')}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            >
              <option value="EDITOR">EDITOR (Drafts &amp; Media)</option>
              <option value="ADMIN">ADMIN (Full PI Access)</option>
            </select>
            <button
              type="submit"
              className="tactile-btn inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--bg-surface)]"
            >
              <Plus className="h-4 w-4" />
              <span>Authorize User</span>
            </button>
          </form>

          <div className="space-y-2">
            {users.map((u) => (
              <div
                key={String(u.id)}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">{String(u.name)}</span>{' '}
                  <span className="font-mono text-[var(--text-muted)]">({String(u.email)})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[var(--bg-band)] px-2.5 py-0.5 font-mono text-[11px] font-semibold">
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
                    className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 font-mono text-[11px]"
                  >
                    {u.is_active === 1 ? 'Active (Disable)' : 'Disabled (Enable)'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Audit Logs (ADMIN only) */}
      {user.role === 'ADMIN' && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Administrative Audit Logs
          </h2>
          <AuditLogTable logs={logs} maxHeightClass="max-h-96" />
        </div>
      )}
    </div>
  );
};
