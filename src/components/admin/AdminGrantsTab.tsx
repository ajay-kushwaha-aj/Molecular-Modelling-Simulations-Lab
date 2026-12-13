import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { deleteAdminEntity, upsertAdminEntity } from '../../lib/cmsApi';
import { useCmsData } from '../../context/CmsDataContext';
import { AdminSlideDrawer } from './AdminSlideDrawer';
import { AdminConfirmModal } from './AdminConfirmModal';

interface AdminGrantsTabProps {
  items: Array<Record<string, unknown>>;
  loading: boolean;
  onItemsChange: (next: Array<Record<string, unknown>>) => void;
  onNotify: (msg: string, variant?: 'success' | 'error') => void;
}

function createEmptyGrant(order: number): Record<string, unknown> {
  return {
    title: '',
    pi_name: 'Dr. Moumita Saharay',
    agency_short: '',
    agency_full: '',
    amount: '',
    duration: '',
    project_status: 'Active',
    description: '',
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
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || saving) return;
    setSaving(true);
    try {
      const id = editing.id ? String(editing.id) : null;
      const res = await upsertAdminEntity('projects', id, {
        ...editing,
        status: editing.status || 'published',
      });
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
            Manage sponsored research projects, funding agencies, and grant durations.
          </p>
        </div>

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

      {/* 2-Column Card Grid */}
      {loading && items.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-44 animate-pulse rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-5"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-10 text-center">
          <p className="text-sm font-medium text-[var(--admin-text)]">No grants recorded</p>
          <p className="mt-1 text-xs text-[var(--admin-text-muted)]">
            Click &ldquo;Add Grant&rdquo; to add a sponsored research project.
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

            return (
              <div
                key={id}
                className="flex flex-col justify-between gap-4 rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-5 transition-all hover:border-[var(--admin-secondary)]"
              >
                <div className="space-y-2.5">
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

                  {sponsor && (
                    <p className="text-xs font-medium text-[var(--admin-secondary)]">{sponsor}</p>
                  )}

                  {Boolean(item.description) && (
                    <p className="line-clamp-2 text-xs leading-relaxed text-[var(--admin-text-muted)]">
                      {String(item.description)}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[var(--admin-border)] pt-3">
                  <span className="font-mono text-[11px] text-[var(--admin-text-muted)]">
                    {duration || 'Duration not set'}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditing({ ...item })}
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
        subtitle="Displayed on the Research & Funding page"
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
                placeholder="Project title..."
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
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
                  placeholder="SERB / DBT / IoE"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Status
                </label>
                <select
                  value={String(editing.project_status || 'Active')}
                  onChange={(e) => setEditing({ ...editing, project_status: e.target.value })}
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                </select>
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
                placeholder="Science and Engineering Research Board (SERB)"
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Grant Amount
                </label>
                <input
                  type="text"
                  value={String(editing.amount || '')}
                  onChange={(e) => setEditing({ ...editing, amount: e.target.value })}
                  placeholder="₹42.5 Lakhs"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 font-mono text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Duration
                </label>
                <input
                  type="text"
                  value={String(editing.duration || '')}
                  onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
                  placeholder="2023 – 2026"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 font-mono text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Description
              </label>
              <textarea
                rows={3}
                value={String(editing.description || '')}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Brief summary of grant objectives..."
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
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
