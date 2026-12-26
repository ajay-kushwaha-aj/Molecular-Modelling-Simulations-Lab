import React, { useState } from 'react';
import { Clock, ExternalLink, FileText, Link2, Pencil, Plus, Sparkles, Trash2, Upload, X } from 'lucide-react';
import {
  deleteAdminEntity,
  resolveMediaUrl,
  triggerWorkflowAction,
  uploadMediaAdmin,
  upsertAdminEntity,
} from '../../lib/cmsApi';
import { compressImageIfNeeded } from '../../utils/imageCompress';
import { validatePostCompressionFile, validatePreUploadFile } from '../../utils/uploadValidation';
import { useCmsData } from '../../context/CmsDataContext';
import { AdminSlideDrawer } from './AdminSlideDrawer';
import { AdminConfirmModal } from './AdminConfirmModal';
import { AdminSwitch } from './AdminSwitch';
import type { AdminToastAction } from './AdminToast';

interface AdminNoticesTabProps {
  items: Array<Record<string, unknown>>;
  loading: boolean;
  onItemsChange: (next: Array<Record<string, unknown>>) => void;
  onNotify: (msg: string, variant?: 'success' | 'error', action?: AdminToastAction) => void;
  openCreateSignal?: number;
}

const NOTICE_CATEGORIES = [
  'Publication',
  'Opportunity',
  'Event',
  'Grant',
  'Course',
  'Workshop / Seminar',
  'General Notice',
];

function createEmptyNotice(): Record<string, unknown> {
  return {
    title: '',
    summary: '',
    category: '',
    date_label: String(new Date().getFullYear()),
    is_featured: 1,
    external_url: '',
    internal_route: '',
    document_url: '',
    publish_date: '',
    expiry_date: '',
    status: 'published',
  };
}

function toLocalDatetimeInput(raw: unknown): string {
  const str = String(raw ?? '').trim();
  if (!str) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return `${str}T23:59`;
  }
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(str)
    ? `${str.replace(' ', 'T')}Z`
    : str;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return str.slice(0, 16);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function formatScheduledLabel(raw: unknown): string {
  const str = String(raw ?? '').trim();
  if (!str) return '';
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export const AdminNoticesTab: React.FC<AdminNoticesTabProps> = ({
  items,
  loading,
  onItemsChange,
  onNotify,
  openCreateSignal = 0,
}) => {
  const { refresh: refreshPublicCms } = useCmsData();
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);
  const [deleting, setDeleting] = useState(false);

  React.useEffect(() => {
    if (openCreateSignal > 0) {
      setEditing(createEmptyNotice());
    }
  }, [openCreateSignal]);

  const handleToggleVisibility = async (item: Record<string, unknown>, nextVisible: boolean) => {
    const id = String(item.id);
    if (busyId) return;
    setBusyId(id);
    try {
      const res = await triggerWorkflowAction(
        'announcements',
        id,
        nextVisible ? 'publish' : 'unpublish'
      );
      onItemsChange(items.map((row) => (String(row.id) === id ? res.item : row)));
      void refreshPublicCms();
      onNotify(
        nextVisible ? 'Notice is now visible on the website.' : 'Notice hidden from website.',
        'success',
        {
          label: 'Undo',
          onClick: async () => {
            try {
              const reverted = await triggerWorkflowAction(
                'announcements',
                id,
                nextVisible ? 'unpublish' : 'publish'
              );
              onItemsChange(items.map((row) => (String(row.id) === id ? reverted.item : row)));
              void refreshPublicCms();
              onNotify('Visibility change undone.');
            } catch (undoErr) {
              onNotify(
                undoErr instanceof Error ? undoErr.message : 'Could not undo visibility change.',
                'error'
              );
            }
          },
        }
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update visibility.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleNew = async (item: Record<string, unknown>) => {
    const id = String(item.id);
    const nextNew = !Boolean(item.is_featured);
    if (busyId) return;
    setBusyId(id);
    try {
      const saved = await upsertAdminEntity('announcements', id, {
        ...item,
        is_featured: nextNew ? 1 : 0,
      });

      onItemsChange(
        items.map((row) => (String(row.id) === id ? saved.item : row))
      );
      void refreshPublicCms();
      onNotify(
        nextNew
          ? 'Marked notice as NEW on Notice Board.'
          : 'Removed NEW badge from notice.',
        'success',
        {
          label: 'Undo',
          onClick: async () => {
            try {
              const reverted = await upsertAdminEntity('announcements', id, {
                ...saved.item,
                is_featured: nextNew ? 0 : 1,
              });
              onItemsChange(items.map((row) => (String(row.id) === id ? reverted.item : row)));
              void refreshPublicCms();
              onNotify('NEW badge change undone.');
            } catch (undoErr) {
              onNotify(
                undoErr instanceof Error ? undoErr.message : 'Could not undo change.',
                'error'
              );
            }
          },
        }
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update NEW status.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile || !editing) return;

    const preCheck = validatePreUploadFile(rawFile, { allowPdf: true });
    if (!preCheck.ok) {
      onNotify(preCheck.error || 'Unsupported file.', 'error');
      e.target.value = '';
      return;
    }

    setUploadingFile(true);
    try {
      const fileToUpload = await compressImageIfNeeded(rawFile);
      const postCheck = validatePostCompressionFile(fileToUpload);
      if (!postCheck.ok) {
        onNotify(postCheck.error || 'File exceeds size limit.', 'error');
        return;
      }
      const res = await uploadMediaAdmin(
        fileToUpload,
        'notices',
        String(editing.title || fileToUpload.name),
        ''
      );
      const url = String(res.item.public_url || '');
      setEditing((prev) => (prev ? { ...prev, document_url: url } : prev));
      onNotify(`Attached "${fileToUpload.name}" to notice.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to upload file.', 'error');
    } finally {
      setUploadingFile(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || saving) return;
    setSaving(true);
    try {
      const id = editing.id ? String(editing.id) : null;
      const isNew = Boolean(editing.is_featured);

      const isPublished = (editing.status || 'published') === 'published';
      const hasSchedule = !isPublished && Boolean(String(editing.publish_date || '').trim());

      const payload: Record<string, unknown> = {
        ...editing,
        status: editing.status || 'published',
        publish_date: isPublished ? '' : editing.publish_date || '',
        is_featured: isNew ? 1 : 0,
      };
      const res = await upsertAdminEntity('announcements', id, payload);
      const savedItem = res.item;

      const updatedList = id
        ? items.map((row) => (String(row.id) === id ? savedItem : row))
        : [savedItem, ...items];

      onItemsChange(updatedList);
      setEditing(null);
      void refreshPublicCms();
      onNotify(
        isPublished
          ? id
            ? 'Notice updated & published.'
            : 'Notice published.'
          : hasSchedule
            ? 'Notice scheduled for auto-publish.'
            : 'Notice saved as draft.'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save notice.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    const id = String(deleteTarget.id);
    setDeleting(true);
    try {
      const snapshot = deleteTarget;
      await deleteAdminEntity('announcements', id);
      const remaining = items.filter((row) => String(row.id) !== id);
      onItemsChange(remaining);
      setDeleteTarget(null);
      void refreshPublicCms();
      onNotify('Notice deleted.', 'success', {
        label: 'Undo',
        onClick: async () => {
          try {
            const restored = await upsertAdminEntity('announcements', id, snapshot);
            onItemsChange([restored.item, ...remaining]);
            void refreshPublicCms();
            onNotify('Notice restored.');
          } catch (undoErr) {
            onNotify(
              undoErr instanceof Error ? undoErr.message : 'Could not restore notice.',
              'error'
            );
          }
        },
      });
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete notice.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--admin-text)]">
            Notices &amp; Alerts
          </h2>
          <p className="mt-0.5 text-[13.5px] text-[var(--admin-text-muted)]">
            Toggle visibility or mark notices as NEW to highlight them on the website Notice Board.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditing(createEmptyNotice())}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors"
          style={{
            backgroundColor: 'var(--admin-primary)',
            color: 'var(--admin-on-primary)',
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Publish Notice</span>
        </button>
      </div>

      {/* Single-Card List */}
      <div className="overflow-hidden rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)]">
        {loading && items.length === 0 ? (
          <div className="divide-y divide-[var(--admin-border)]">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-20 animate-pulse bg-[var(--admin-surface)] p-5" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[var(--admin-text)]">No notices yet</p>
            <p className="mt-1 text-xs text-[var(--admin-text-muted)]">
              Click &ldquo;Publish Notice&rdquo; to post an announcement on the website.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--admin-border)]">
            {items.map((item) => {
              const id = String(item.id);
              const isVisible = String(item.status || 'published') === 'published';
              const isPinned = Boolean(item.is_featured);
              const hasLink = Boolean(item.external_url || item.internal_route);
              const hasDocument = Boolean(item.document_url);
              const isBusy = busyId === id;

              return (
                <div
                  key={id}
                  className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-[var(--admin-hover)]/60 sm:flex-row sm:items-center sm:justify-between"
                >
                  {/* Left Info */}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-medium"
                        style={{
                          backgroundColor: 'var(--admin-secondary-soft)',
                          color: 'var(--admin-secondary)',
                        }}
                      >
                        {String(item.category || 'Notice')}
                      </span>

                      {!isVisible && (
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold"
                          style={{
                            backgroundColor: 'var(--admin-tinted)',
                            color: 'var(--admin-text-muted)',
                          }}
                        >
                          {item.publish_date ? (
                            <>
                              <Clock className="h-3 w-3" />
                              <span>Scheduled · {formatScheduledLabel(item.publish_date)}</span>
                            </>
                          ) : (
                            <span>Draft</span>
                          )}
                        </span>
                      )}

                      {isPinned && (
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold"
                          style={{
                            backgroundColor: 'var(--admin-amber-soft)',
                            color: 'var(--admin-amber)',
                          }}
                        >
                          <Sparkles className="h-3 w-3" />
                          NEW
                        </span>
                      )}

                      {Boolean(item.date_label) && (
                        <span className="font-mono text-[11px] text-[var(--admin-text-muted)]">
                          {String(item.date_label)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-display text-[14.5px] font-bold text-[var(--admin-text)]">
                        {String(item.title || 'Untitled Notice')}
                      </h3>
                      {hasLink && (
                        <span
                          title={String(item.external_url || item.internal_route)}
                          className="inline-flex shrink-0 items-center text-[var(--admin-secondary)]"
                        >
                          {item.external_url ? (
                            <ExternalLink className="h-3.5 w-3.5" />
                          ) : (
                            <Link2 className="h-3.5 w-3.5" />
                          )}
                        </span>
                      )}
                      {hasDocument && (
                        <span
                          title="Attached File"
                          className="inline-flex shrink-0 items-center text-[var(--admin-tertiary)]"
                        >
                          <FileText className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>

                    {Boolean(item.summary) && (
                      <p className="line-clamp-1 text-xs text-[var(--admin-text-muted)]">
                        {String(item.summary)}
                      </p>
                    )}
                  </div>

                  {/* Right Controls */}
                  <div className="flex shrink-0 flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-[var(--admin-text-muted)]">
                        {isVisible ? 'Visible' : 'Hidden'}
                      </span>
                      <AdminSwitch
                        checked={isVisible}
                        disabled={isBusy}
                        label={`Toggle visibility for ${String(item.title || 'notice')}`}
                        onChange={(next) => void handleToggleVisibility(item, next)}
                      />
                    </div>

                    <div className="h-4 w-px bg-[var(--admin-border)]" />

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleNew(item)}
                      title={isPinned ? 'Remove NEW badge' : 'Mark as NEW'}
                      aria-label={isPinned ? 'Remove NEW badge' : 'Mark as NEW'}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 font-mono text-[10.5px] font-semibold transition-colors disabled:opacity-50"
                      style={
                        isPinned
                          ? {
                              borderColor: 'var(--admin-amber)',
                              backgroundColor: 'var(--admin-amber-soft)',
                              color: 'var(--admin-amber)',
                            }
                          : {
                              borderColor: 'var(--admin-border)',
                              color: 'var(--admin-text-muted)',
                            }
                      }
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>NEW</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditing({ ...item })}
                      title="Edit Notice"
                      aria-label="Edit Notice"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--admin-border)] text-[var(--admin-text-secondary)] transition-colors hover:border-[var(--admin-secondary)] hover:text-[var(--admin-secondary)]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      title="Delete Notice"
                      aria-label="Delete Notice"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--admin-border)] text-[var(--admin-text-muted)] transition-colors hover:border-[var(--admin-danger)] hover:bg-[var(--admin-danger-soft)] hover:text-[var(--admin-danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Slide-Over Drawer */}
      <AdminSlideDrawer
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit Notice' : 'Publish New Notice'}
        subtitle="Changes sync immediately to the public Notice Board"
      >
        {editing && (
          <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
            {/* Highlighted Mark as NEW card */}
            <div
              className="flex items-center justify-between gap-3 rounded-xl border p-3.5"
              style={{
                borderColor: editing.is_featured ? 'var(--admin-amber)' : 'var(--admin-border)',
                backgroundColor: editing.is_featured
                  ? 'var(--admin-amber-soft)'
                  : 'var(--admin-tinted)',
              }}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--admin-text)]">
                  <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--admin-amber)' }} />
                  <span>Mark as &ldquo;NEW&rdquo; Notice</span>
                </div>
                <p className="mt-0.5 text-[11.5px] text-[var(--admin-text-muted)]">
                  Show NEW badge on Home Notice Board
                </p>
              </div>
              <AdminSwitch
                checked={Boolean(editing.is_featured)}
                label="Mark as NEW Notice"
                onChange={(next) => setEditing({ ...editing, is_featured: next ? 1 : 0 })}
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Notice Title
              </label>
              <input
                type="text"
                required
                value={String(editing.title || '')}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="e.g. Ph.D. & Project Fellow Positions Open"
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Category
                </label>
                <select
                  required
                  value={
                    editing.category
                      ? NOTICE_CATEGORIES.includes(String(editing.category))
                        ? String(editing.category)
                        : 'General Notice'
                      : ''
                  }
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                >
                  <option value="" disabled>
                    Select Notice Category
                  </option>
                  {NOTICE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Date Label
                </label>
                <input
                  type="text"
                  value={String(editing.date_label || '')}
                  onChange={(e) => setEditing({ ...editing, date_label: e.target.value })}
                  placeholder="e.g. Dec 2026"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Summary
              </label>
              <textarea
                rows={3}
                required
                value={String(editing.summary || '')}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                placeholder="Brief details for the notice board..."
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  External URL (Optional)
                </label>
                <input
                  type="url"
                  value={String(editing.external_url || '')}
                  onChange={(e) => setEditing({ ...editing, external_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Internal Route (Optional)
                </label>
                <input
                  type="text"
                  value={String(editing.internal_route || '')}
                  onChange={(e) => setEditing({ ...editing, internal_route: e.target.value })}
                  placeholder="/publications"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Attachment File (Optional — PDF, JPEG, PNG, WebP)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-[var(--admin-border-strong)] bg-[var(--admin-tinted)]/40 px-3.5 py-2 text-xs font-semibold text-[var(--admin-primary)] transition-colors hover:border-[var(--admin-secondary)] hover:bg-[var(--admin-hover)]">
                  <Upload className="h-3.5 w-3.5 shrink-0" />
                  <span>{uploadingFile ? 'Uploading…' : 'Upload File'}</span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={(e) => void handleAttachmentUpload(e)}
                    disabled={uploadingFile}
                    className="sr-only"
                  />
                </label>

                {Boolean(editing.document_url) && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-surface)] px-2.5 py-1.5 text-xs">
                    <a
                      href={resolveMediaUrl(String(editing.document_url))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[var(--admin-secondary)] hover:underline"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Preview File</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, document_url: '' })}
                      title="Remove attachment"
                      aria-label="Remove attachment"
                      className="rounded p-0.5 text-[var(--admin-text-muted)] hover:text-rose-500"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
              <input
                type="text"
                value={String(editing.document_url || '')}
                onChange={(e) => setEditing({ ...editing, document_url: e.target.value })}
                placeholder="Or paste an uploaded file / PDF URL..."
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] placeholder:text-[var(--admin-text-muted)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-[12px] font-medium text-[var(--admin-text-secondary)]">
                <Clock className="h-3.5 w-3.5 text-[var(--admin-secondary)]" />
                <span>Expiry Date &amp; Time (Optional — auto-hides after expiry)</span>
              </label>
              <input
                type="datetime-local"
                value={toLocalDatetimeInput(editing.expiry_date)}
                onChange={(e) => {
                  const val = e.target.value;
                  setEditing({
                    ...editing,
                    expiry_date: val ? new Date(val).toISOString() : '',
                  });
                }}
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div className="space-y-3 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3.5 py-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-medium text-[var(--admin-text)]">
                    Publish immediately to website
                  </span>
                  <p className="text-[11px] text-[var(--admin-text-muted)]">
                    Turn off to save as a draft or schedule for later
                  </p>
                </div>
                <AdminSwitch
                  checked={String(editing.status || 'published') === 'published'}
                  label="Publish immediately"
                  onChange={(next) =>
                    setEditing({
                      ...editing,
                      status: next ? 'published' : 'draft',
                      publish_date: next ? '' : editing.publish_date || '',
                    })
                  }
                />
              </div>

              {String(editing.status || 'published') !== 'published' && (
                <div className="border-t border-[var(--admin-border)] pt-3">
                  <label className="mb-1 flex items-center gap-1.5 text-[12px] font-medium text-[var(--admin-text-secondary)]">
                    <Clock className="h-3.5 w-3.5 text-[var(--admin-secondary)]" />
                    <span>Schedule Auto-Publish (Optional Date &amp; Time)</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={toLocalDatetimeInput(editing.publish_date)}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditing({
                        ...editing,
                        publish_date: val ? new Date(val).toISOString() : '',
                      });
                    }}
                    className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-[var(--admin-text-muted)]">
                    Leave blank to keep as a manual draft, or set a date &amp; time to auto-publish.
                  </p>
                </div>
              )}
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
                {saving
                  ? 'Saving…'
                  : String(editing.status || 'published') !== 'published'
                    ? String(editing.publish_date || '').trim()
                      ? 'Schedule Draft'
                      : 'Save as Draft'
                    : editing.id
                      ? 'Save & Publish'
                      : 'Publish Notice'}
              </button>
            </div>
          </form>
        )}
      </AdminSlideDrawer>

      {/* Delete Confirmation Modal */}
      <AdminConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Notice?"
        message={`Are you sure you want to permanently delete "${String(
          deleteTarget?.title || 'this notice'
        )}"?`}
        isLoading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
