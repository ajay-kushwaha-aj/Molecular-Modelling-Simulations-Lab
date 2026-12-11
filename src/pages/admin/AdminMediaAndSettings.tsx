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
          const isLong =
            key.includes('json') ||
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
                  rows={key.includes('json') ? 4 : 2}
                  value={String(val ?? '')}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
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
          <div className="max-h-72 overflow-y-auto space-y-1.5 font-mono text-[11px]">
            {logs.map((log) => (
              <div
                key={String(log.id)}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)]/60 px-3 py-1.5"
              >
                <span>
                  <strong>{String(log.action)}</strong> · {String(log.entity_type || '')}{' '}
                  {String(log.entity_id || '')}
                </span>
                <span className="text-[var(--text-muted)]">
                  {String(log.actor_email)} · {String(log.created_at)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
