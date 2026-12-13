import React, { useState } from 'react';
import { Image as ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';
import { deleteAdminEntity, resolveMediaUrl, upsertAdminEntity } from '../../lib/cmsApi';
import { useCmsData } from '../../context/CmsDataContext';
import { AdminSlideDrawer } from './AdminSlideDrawer';
import { AdminConfirmModal } from './AdminConfirmModal';
import { ImageUploadField } from './ImageUploadField';

interface AdminActivitiesTabProps {
  items: Array<Record<string, unknown>>;
  loading: boolean;
  onItemsChange: (next: Array<Record<string, unknown>>) => void;
  onNotify: (msg: string, variant?: 'success' | 'error') => void;
  openCreateSignal?: number;
}

function createEmptyActivity(order: number): Record<string, unknown> {
  return {
    title: '',
    category: 'Lab Life',
    date_label: String(new Date().getFullYear()),
    location: 'University of Hyderabad',
    description: '',
    image_url: '',
    is_featured: 0,
    display_order: order,
    status: 'published',
  };
}

export const AdminActivitiesTab: React.FC<AdminActivitiesTabProps> = ({
  items,
  loading,
  onItemsChange,
  onNotify,
  openCreateSignal = 0,
}) => {
  const { refresh: refreshPublicCms } = useCmsData();
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);
  const [deleting, setDeleting] = useState(false);

  React.useEffect(() => {
    if (openCreateSignal > 0) {
      setEditing(createEmptyActivity(items.length + 1));
    }
  }, [openCreateSignal, items.length]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || saving) return;
    setSaving(true);
    try {
      const id = editing.id ? String(editing.id) : null;
      const res = await upsertAdminEntity('activities', id, {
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
      onNotify(id ? 'Activity updated.' : 'Activity photo added.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save activity.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    const id = String(deleteTarget.id);
    setDeleting(true);
    try {
      await deleteAdminEntity('activities', id);
      onItemsChange(items.filter((row) => String(row.id) !== id));
      setDeleteTarget(null);
      void refreshPublicCms();
      onNotify('Activity deleted.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete activity.', 'error');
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
            Activities &amp; Gallery
          </h2>
          <p className="mt-0.5 text-[13.5px] text-[var(--admin-text-muted)]">
            Showcase lab events, symposiums, workshops, and group photos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditing(createEmptyActivity(items.length + 1))}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors"
          style={{
            backgroundColor: 'var(--admin-primary)',
            color: 'var(--admin-on-primary)',
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Activity</span>
        </button>
      </div>

      {/* 3-Column Visual Photo Card Grid */}
      {loading && items.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 animate-pulse rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)]"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-10 text-center">
          <p className="text-sm font-medium text-[var(--admin-text)]">No gallery photos yet</p>
          <p className="mt-1 text-xs text-[var(--admin-text-muted)]">
            Click &ldquo;Add Activity&rdquo; to upload your first lab photo.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {items.map((item) => {
            const id = String(item.id);
            const imgUrl = item.image_url ? resolveMediaUrl(String(item.image_url)) : '';
            const category = String(item.category || 'Lab Life');
            const dateLabel = String(item.date_label || '');

            return (
              <div
                key={id}
                className="flex flex-col overflow-hidden rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] transition-all hover:border-[var(--admin-secondary)]"
              >
                <div className="relative h-36 w-full bg-[var(--admin-tinted)]">
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={String(item.title || 'Lab activity')}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[var(--admin-text-muted)]">
                      <ImageIcon className="h-8 w-8" />
                    </div>
                  )}
                  <span
                    className="absolute left-3 top-3 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold backdrop-blur-md"
                    style={{
                      backgroundColor: 'rgba(12, 33, 52, 0.78)',
                      color: '#F0F9FF',
                    }}
                  >
                    {category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div className="space-y-1">
                    {dateLabel && (
                      <div className="font-mono text-[10.5px] text-[var(--admin-text-muted)]">
                        {dateLabel}
                      </div>
                    )}
                    <h3 className="font-display text-sm font-bold text-[var(--admin-text)]">
                      {String(item.title || 'Untitled Activity')}
                    </h3>
                    {Boolean(item.description) && (
                      <p className="line-clamp-2 text-xs leading-relaxed text-[var(--admin-text-secondary)]">
                        {String(item.description)}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-1.5 border-t border-[var(--admin-border)] pt-3">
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
                      aria-label="Delete Activity"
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

      {/* Add / Edit Activity Slide-Over Drawer */}
      <AdminSlideDrawer
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit Activity' : 'Add Activity Photo'}
        subtitle="Displayed in the Lab Activities & Gallery"
      >
        {editing && (
          <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
            <ImageUploadField
              label="Activity Photo"
              value={String(editing.image_url || '')}
              folder="activities"
              onChange={(nextUrl) => setEditing({ ...editing, image_url: nextUrl })}
              onNotify={(msg) => onNotify(msg)}
            />

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Title
              </label>
              <input
                type="text"
                required
                value={String(editing.title || '')}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="e.g. Annual Computational Biology Symposium"
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Category
                </label>
                <input
                  type="text"
                  value={String(editing.category || 'Lab Life')}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  placeholder="Lab Life / Conference / Award"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Date
                </label>
                <input
                  type="text"
                  value={String(editing.date_label || '')}
                  onChange={(e) => setEditing({ ...editing, date_label: e.target.value })}
                  placeholder="e.g. Oct 2026"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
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
                placeholder="Caption or event highlights..."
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
                {saving ? 'Saving…' : editing.id ? 'Save Changes' : 'Add Activity'}
              </button>
            </div>
          </form>
        )}
      </AdminSlideDrawer>

      {/* Delete Confirmation Modal */}
      <AdminConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Activity?"
        message={`Are you sure you want to permanently delete "${String(
          deleteTarget?.title || 'this activity'
        )}"?`}
        isLoading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
