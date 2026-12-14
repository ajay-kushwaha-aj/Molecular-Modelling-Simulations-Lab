import React, { useState } from 'react';
import { Award, Calendar, DownloadCloud, Layers, Pencil, Plus, Trash2 } from 'lucide-react';
import { deleteAdminEntity, upsertAdminEntity } from '../../lib/cmsApi';
import { useCmsData } from '../../context/CmsDataContext';
import { FUNDED_PROJECTS } from '../../data/labData';
import { AdminSlideDrawer } from './AdminSlideDrawer';
import { AdminConfirmModal } from './AdminConfirmModal';
import { AdminSwitch } from './AdminSwitch';

interface AdminGrantsTabProps {
  items: Array<Record<string, unknown>>;
  loading: boolean;
  onItemsChange: (next: Array<Record<string, unknown>>) => void;
  onNotify: (msg: string, variant?: 'success' | 'error') => void;
}

const PILLAR_OPTIONS = [
  { id: 'silk', label: 'Pillar 01: Smart Materials – Spider Silk Hydrogels' },
  { id: 'cellulase', label: 'Pillar 02: Biofuel Production from Plant Biomass' },
  { id: 'caco3', label: 'Pillar 03: Biomimetic Mineralization & CO₂ Capture' },
];

function parseStringList(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map((x) => String(x).trim()).filter(Boolean);
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed.map((x) => String(x).trim()).filter(Boolean);
      } catch {
        // Fallback to comma split
      }
    }
    return trimmed
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function createEmptyGrant(order: number): Record<string, unknown> {
  return {
    title: '',
    pi_name: 'Dr. Moumita Saharay',
    agency_short: '',
    agency_full: '',
    amount: '',
    duration: '',
    start_date: '',
    end_date: '',
    project_status: '',
    related_pillar_id: '',
    description: '',
    associated_members_json: [],
    is_featured: 0,
    display_order: order,
    status: 'published',
  };
}

export const AdminGrantsTab: React.FC<AdminGrantsTabProps> = ({
  items,
  loading,
  onItemsChange,
  onNotify,
}) => {
  const { refresh: refreshPublicCms } = useCmsData();
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [syncingDefaults, setSyncingDefaults] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);
  const [deleting, setDeleting] = useState(false);

  const missingFrontendGrants = FUNDED_PROJECTS.filter(
    (fg) =>
      !items.some(
        (row) =>
          String(row.id) === fg.id ||
          String(row.title || '').trim().toLowerCase() === fg.title.trim().toLowerCase()
      )
  );

  const handleSyncFrontendGrants = async () => {
    if (syncingDefaults || missingFrontendGrants.length === 0) return;
    setSyncingDefaults(true);
    try {
      const created: Array<Record<string, unknown>> = [];
      for (let i = 0; i < missingFrontendGrants.length; i++) {
        const fg = missingFrontendGrants[i];
        const res = await upsertAdminEntity('projects', null, {
          id: fg.id,
          title: fg.title,
          pi_name: fg.role || 'Principal Investigator (PI)',
          agency_short: fg.sponsor.split(',')[0].trim(),
          agency_full: fg.sponsor,
          amount: fg.amount,
          duration: fg.duration,
          project_status: fg.status,
          related_pillar_id: fg.pillarId,
          description: `${fg.pillarLabel} · ${fg.sponsor} (${fg.duration})`,
          associated_members_json: [],
          is_featured: fg.status === 'Active' ? 1 : 0,
          display_order: items.length + i + 1,
          status: 'published',
        });
        created.push(res.item);
      }
      onItemsChange([...items, ...created]);
      void refreshPublicCms();
      onNotify(`Imported ${created.length} grant(s) from frontend data.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to import grants.', 'error');
    } finally {
      setSyncingDefaults(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || saving) return;
    setSaving(true);
    try {
      const id = editing.id ? String(editing.id) : null;
      const payload: Record<string, unknown> = {
        ...editing,
        associated_members_json: parseStringList(editing.associated_members_json),
        is_featured: editing.is_featured ? 1 : 0,
        display_order: Number(editing.display_order || 0),
        status: editing.status || 'published',
      };
      const res = await upsertAdminEntity('projects', id, payload);
      const savedItem = res.item;
      onItemsChange(
        id
          ? items.map((row) => (String(row.id) === id ? savedItem : row))
          : [savedItem, ...items]
      );
      setEditing(null);
      void refreshPublicCms();
      onNotify(id ? 'Grant updated.' : 'Grant added.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save grant.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    const id = String(deleteTarget.id);
    setDeleting(true);
    try {
      await deleteAdminEntity('projects', id);
      onItemsChange(items.filter((row) => String(row.id) !== id));
      setDeleteTarget(null);
      void refreshPublicCms();
      onNotify('Grant deleted.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete grant.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--admin-text)]">
            Funded Grants
          </h2>
          <p className="mt-0.5 text-[13.5px] text-[var(--admin-text-muted)]">
            Manage active and completed extramural &amp; institutional research grants.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {missingFrontendGrants.length > 0 && (
            <button
              type="button"
              disabled={syncingDefaults}
              onClick={() => void handleSyncFrontendGrants()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--admin-text)] transition-colors hover:border-[var(--admin-secondary)] hover:bg-[var(--admin-hover)] disabled:opacity-60"
            >
              <DownloadCloud className="h-3.5 w-3.5 text-[var(--admin-secondary)]" />
              <span>
                {syncingDefaults
                  ? 'Importing…'
                  : `Import Frontend Grants (${missingFrontendGrants.length})`}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setEditing(createEmptyGrant(items.length + 1))}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--admin-primary)',
              color: 'var(--admin-on-primary)',
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Grant</span>
          </button>
        </div>
      </div>

      {/* 2-Column Card Grid */}
      {loading && items.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-48 animate-pulse rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-5"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-10 text-center">
          <p className="text-sm font-medium text-[var(--admin-text)]">No grants recorded in D1</p>
          <p className="mt-1 text-xs text-[var(--admin-text-muted)]">
            Click &ldquo;Import Frontend Grants&rdquo; or &ldquo;Add Grant&rdquo; to populate grants.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => {
            const id = String(item.id);
            const isActive =
              String(item.project_status || 'Active').toLowerCase() === 'active';
            const amount = String(item.amount || '—');
            const sponsor = String(item.agency_full || item.agency_short || '');
            const duration = String(item.duration || '');
            const piRole = String(item.pi_name || 'Principal Investigator (PI)');
            const pillarMatch = PILLAR_OPTIONS.find((p) => p.id === String(item.related_pillar_id || ''));

            return (
              <div
                key={id}
                className="flex flex-col justify-between gap-4 rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-5 transition-all hover:border-[var(--admin-secondary)]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold"
                      style={
                        isActive
                          ? {
                              backgroundColor: 'var(--admin-tertiary-soft)',
                              color: 'var(--admin-tertiary)',
                            }
                          : {
                              backgroundColor: 'var(--admin-tinted)',
                              color: 'var(--admin-text-muted)',
                            }
                      }
                    >
                      {isActive ? 'Active Grant' : 'Completed'}
                    </span>

                    <span className="font-mono text-sm font-bold text-[var(--admin-text)]">
                      {amount}
                    </span>
                  </div>

                  <h3 className="font-display text-[15px] font-bold leading-snug text-[var(--admin-text)]">
                    {String(item.title || 'Untitled Grant')}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    {sponsor && (
                      <span className="font-medium text-[var(--admin-secondary)]">{sponsor}</span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[var(--admin-text-muted)]">
                      <Award className="h-3.5 w-3.5" />
                      {piRole}
                    </span>
                  </div>

                  {pillarMatch && (
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-tinted)]/50 px-2.5 py-1 font-mono text-[10.5px] text-[var(--admin-text-secondary)]">
                      <Layers className="h-3 w-3 shrink-0 text-[var(--admin-secondary)]" />
                      <span className="truncate">{pillarMatch.label}</span>
                    </div>
                  )}

                  {Boolean(item.description) && (
                    <p className="line-clamp-2 text-xs leading-relaxed text-[var(--admin-text-muted)]">
                      {String(item.description)}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[var(--admin-border)] pt-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--admin-text-muted)]">
                    <Calendar className="h-3.5 w-3.5" />
                    {duration || 'Duration not set'}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...item,
                          associated_members_json: parseStringList(item.associated_members_json),
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--admin-border)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--admin-text-secondary)] transition-colors hover:border-[var(--admin-secondary)] hover:text-[var(--admin-secondary)]"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label="Delete Grant"
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--admin-border)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--admin-text-muted)] transition-colors hover:border-[var(--admin-danger)] hover:bg-[var(--admin-danger-soft)] hover:text-[var(--admin-danger)]"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Grant Slide-Over Drawer */}
      <AdminSlideDrawer
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit Grant' : 'Add Funded Grant'}
        subtitle="Displayed on the Research & Funding sections"
      >
        {editing && (
          <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Grant Title
              </label>
              <textarea
                rows={2}
                required
                value={String(editing.title || '')}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Computational Approach to Produce Smart Materials from Spider Silk Protein"
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Grant Status
                </label>
                <select
                  required
                  value={String(editing.project_status || '')}
                  onChange={(e) => setEditing({ ...editing, project_status: e.target.value })}
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                >
                  <option value="" disabled>
                    Select Grant Status
                  </option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Role / PI
                </label>
                <input
                  type="text"
                  value={String(editing.pi_name || '')}
                  onChange={(e) => setEditing({ ...editing, pi_name: e.target.value })}
                  placeholder="Principal Investigator (PI)"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Sponsor Short Code
                </label>
                <input
                  type="text"
                  required
                  value={String(editing.agency_short || '')}
                  onChange={(e) => setEditing({ ...editing, agency_short: e.target.value })}
                  placeholder="CSIR / IoE / SERB"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Sanctioned Amount
                </label>
                <input
                  type="text"
                  value={String(editing.amount || '')}
                  onChange={(e) => setEditing({ ...editing, amount: e.target.value })}
                  placeholder="₹26,00,000"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 font-mono text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Full Sponsor Name
              </label>
              <input
                type="text"
                value={String(editing.agency_full || '')}
                onChange={(e) => setEditing({ ...editing, agency_full: e.target.value })}
                placeholder="CSIR, India / Institute of Eminence, Government of India"
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Duration Label
                </label>
                <input
                  type="text"
                  value={String(editing.duration || '')}
                  onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
                  placeholder="2025–2028"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 font-mono text-[13px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Start Date
                </label>
                <input
                  type="date"
                  value={String(editing.start_date || '').slice(0, 10)}
                  onChange={(e) => setEditing({ ...editing, start_date: e.target.value })}
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-2.5 py-2 text-xs text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  End Date
                </label>
                <input
                  type="date"
                  value={String(editing.end_date || '').slice(0, 10)}
                  onChange={(e) => setEditing({ ...editing, end_date: e.target.value })}
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-2.5 py-2 text-xs text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Aligned Research Pillar
              </label>
              <select
                required
                value={String(editing.related_pillar_id || '')}
                onChange={(e) => setEditing({ ...editing, related_pillar_id: e.target.value })}
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              >
                <option value="" disabled>
                  Select Research Pillar
                </option>
                {PILLAR_OPTIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Associated Team Members (comma-separated)
              </label>
              <input
                type="text"
                value={parseStringList(editing.associated_members_json).join(', ')}
                onChange={(e) =>
                  setEditing({ ...editing, associated_members_json: e.target.value })
                }
                placeholder="e.g. Aarti Kumari, Shubhashree Barik"
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Grant Description &amp; Objectives
              </label>
              <textarea
                rows={3}
                value={String(editing.description || '')}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Summary of grant objectives, methodology, and expected outcomes..."
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3.5 py-2.5">
              <span className="text-xs font-medium text-[var(--admin-text-secondary)]">
                Highlight as Featured Grant
              </span>
              <AdminSwitch
                checked={Boolean(editing.is_featured)}
                label="Highlight as Featured Grant"
                onChange={(next) => setEditing({ ...editing, is_featured: next ? 1 : 0 })}
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[var(--admin-border)] pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-[var(--admin-border)] px-4 py-2 text-xs font-medium text-[var(--admin-text-secondary)] hover:bg-[var(--admin-hover)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl px-4 py-2 text-xs font-semibold transition-opacity disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--admin-primary)',
                  color: 'var(--admin-on-primary)',
                }}
              >
                {saving ? 'Saving…' : editing.id ? 'Save Changes' : 'Add Grant'}
              </button>
            </div>
          </form>
        )}
      </AdminSlideDrawer>

      {/* Delete Confirmation Modal */}
      <AdminConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Grant?"
        message={`Are you sure you want to permanently delete "${String(
          deleteTarget?.title || 'this grant'
        )}"?`}
        isLoading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
