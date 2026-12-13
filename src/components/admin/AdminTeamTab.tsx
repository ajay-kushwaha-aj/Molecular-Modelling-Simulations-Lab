import React, { useMemo, useState } from 'react';
import { Mail, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { deleteAdminEntity, resolveMediaUrl, upsertAdminEntity } from '../../lib/cmsApi';
import { useCmsData } from '../../context/CmsDataContext';
import { AdminSlideDrawer } from './AdminSlideDrawer';
import { AdminConfirmModal } from './AdminConfirmModal';
import { AdminSwitch } from './AdminSwitch';
import { ImageUploadField } from './ImageUploadField';

interface AdminTeamTabProps {
  items: Array<Record<string, unknown>>;
  loading: boolean;
  onItemsChange: (next: Array<Record<string, unknown>>) => void;
  onNotify: (msg: string, variant?: 'success' | 'error') => void;
  openCreateSignal?: number;
}

const ROLE_FILTERS = [
  { id: 'All', label: 'All' },
  { id: 'PHD', label: 'PhD Scholar' },
  { id: 'POSTDOC', label: 'Postdoc' },
  { id: 'MASTERS', label: 'M.Sc. / Project Fellow' },
  { id: 'INTERN', label: 'Intern' },
  { id: 'ALUMNI', label: 'Alumni' },
] as const;

const ROLE_OPTIONS = [
  { category: 'PHD', title: 'Ph.D. Scholar', label: 'PhD Scholar' },
  { category: 'POSTDOC', title: 'Postdoctoral Fellow', label: 'Postdoc' },
  { category: 'MASTERS', title: 'M.Sc. / Project Fellow', label: 'M.Sc. / Project Fellow' },
  { category: 'ASSISTANT', title: 'Intern / Research Trainee', label: 'Intern' },
  { category: 'ASSOCIATE', title: 'Research Associate', label: 'Research Associate' },
  { category: 'ALUMNI', title: 'Alumni', label: 'Alumni' },
  { category: 'PI', title: 'Principal Investigator', label: 'Principal Investigator' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function createEmptyMember(order: number): Record<string, unknown> {
  return {
    category: 'PHD',
    full_name: '',
    role_title: 'Ph.D. Scholar',
    department: 'Department of Systems and Computational Biology',
    institution: 'University of Hyderabad',
    research_topic: '',
    short_bio: '',
    email: '',
    office_room: String(new Date().getFullYear()),
    photo_url: '',
    display_order: order,
    status: 'published',
  };
}

export const AdminTeamTab: React.FC<AdminTeamTabProps> = ({
  items,
  loading,
  onItemsChange,
  onNotify,
  openCreateSignal = 0,
}) => {
  const { refresh: refreshPublicCms } = useCmsData();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);
  const [deleting, setDeleting] = useState(false);

  React.useEffect(() => {
    if (openCreateSignal > 0) {
      setEditing(createEmptyMember(items.length + 1));
    }
  }, [openCreateSignal, items.length]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const cat = String(item.category || '').toUpperCase();
      const roleTitle = String(item.role_title || '').toLowerCase();

      if (roleFilter !== 'All') {
        if (roleFilter === 'INTERN') {
          if (!roleTitle.includes('intern') && cat !== 'ASSISTANT') return false;
        } else if (roleFilter === 'MASTERS') {
          if (
            cat !== 'MASTERS' &&
            !roleTitle.includes('m.sc') &&
            !roleTitle.includes('project')
          ) {
            return false;
          }
        } else if (cat !== roleFilter) {
          return false;
        }
      }

      if (q) {
        const hay = `${item.full_name || ''} ${item.role_title || ''} ${
          item.research_topic || ''
        } ${item.email || ''}`.toLowerCase();
        return hay.includes(q);
      }

      return true;
    });
  }, [items, search, roleFilter]);

  const handleToggleAlumni = async (item: Record<string, unknown>) => {
    const id = String(item.id);
    if (busyId) return;
    setBusyId(id);
    const isAlumni = String(item.category || '').toUpperCase() === 'ALUMNI';
    const nextCategory = isAlumni ? 'PHD' : 'ALUMNI';
    const nextRoleTitle = isAlumni
      ? item.role_title === 'Alumni'
        ? 'Ph.D. Scholar'
        : String(item.role_title || 'Ph.D. Scholar')
      : String(item.role_title || 'Alumni');

    try {
      const res = await upsertAdminEntity('people', id, {
        ...item,
        category: nextCategory,
        role_title: nextRoleTitle,
        status: item.status || 'published',
      });
      onItemsChange(items.map((row) => (String(row.id) === id ? res.item : row)));
      void refreshPublicCms();
      onNotify(
        isAlumni
          ? `${String(item.full_name)} marked as Active Member.`
          : `${String(item.full_name)} moved to Alumni.`
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update status.', 'error');
    } finally {
      setBusyId(null);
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
        status: editing.status || 'published',
      };
      const res = await upsertAdminEntity('people', id, payload);
      const savedItem = res.item;
      onItemsChange(
        id
          ? items.map((row) => (String(row.id) === id ? savedItem : row))
          : [savedItem, ...items]
      );
      setEditing(null);
      void refreshPublicCms();
      onNotify(id ? 'Team member updated.' : 'Team member added.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save member.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    const id = String(deleteTarget.id);
    setDeleting(true);
    try {
      await deleteAdminEntity('people', id);
      onItemsChange(items.filter((row) => String(row.id) !== id));
      setDeleteTarget(null);
      void refreshPublicCms();
      onNotify('Team member removed.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to remove member.', 'error');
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
            Team &amp; Scholars
          </h2>
          <p className="mt-0.5 text-[13.5px] text-[var(--admin-text-muted)]">
            Manage Ph.D. scholars, postdoctoral fellows, project students, and lab alumni.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditing(createEmptyMember(items.length + 1))}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors"
          style={{
            backgroundColor: 'var(--admin-primary)',
            color: 'var(--admin-on-primary)',
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Member</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--admin-text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, role, or research topic..."
            className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] py-2 pl-9 pr-3 text-[13.5px] text-[var(--admin-text)] placeholder:text-[var(--admin-text-muted)] focus:border-[var(--admin-secondary)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ROLE_FILTERS.map((rf) => {
            const active = roleFilter === rf.id;
            return (
              <button
                key={rf.id}
                type="button"
                onClick={() => setRoleFilter(rf.id)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[var(--admin-secondary)] text-[var(--admin-primary)]'
                    : 'border-[var(--admin-border)] bg-[var(--admin-surface)] text-[var(--admin-text-secondary)] hover:bg-[var(--admin-hover)]'
                }`}
                style={
                  active ? { backgroundColor: 'var(--admin-secondary-soft)' } : undefined
                }
              >
                {rf.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3-Column Responsive Card Grid */}
      {loading && items.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-48 animate-pulse rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-5"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-10 text-center">
          <p className="text-sm font-medium text-[var(--admin-text)]">No matching members</p>
          <p className="mt-1 text-xs text-[var(--admin-text-muted)]">
            Try clearing your search or role filter, or add a new lab member.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const id = String(item.id);
            const name = String(item.full_name || 'Unnamed Member');
            const role = String(item.role_title || 'Member');
            const topic = String(item.research_topic || item.short_bio || '');
            const email = item.email ? String(item.email) : '';
            const joinedYear = item.office_room ? String(item.office_room) : '';
            const photoUrl = item.photo_url ? resolveMediaUrl(String(item.photo_url)) : '';
            const isAlumni = String(item.category || '').toUpperCase() === 'ALUMNI';

            return (
              <div
                key={id}
                className="flex flex-col justify-between gap-4 rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-5 transition-all hover:border-[#0284C7]"
              >
                {/* Top Row */}
                <div className="flex items-start gap-3.5">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={name}
                      className="h-[52px] w-[52px] shrink-0 rounded-xl border border-[var(--admin-border)] object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-xl border border-[var(--admin-border)] font-display text-sm font-bold"
                      style={{
                        backgroundColor: 'var(--admin-tinted)',
                        color: 'var(--admin-primary)',
                      }}
                    >
                      {getInitials(name)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate font-display text-[15px] font-bold tracking-[-0.02em] text-[var(--admin-text)]">
                        {name}
                      </h3>
                      {joinedYear && (
                        <span className="shrink-0 font-mono text-[10.5px] text-[var(--admin-text-muted)]">
                          {joinedYear}
                        </span>
                      )}
                    </div>
                    <p
                      className="mt-0.5 truncate text-xs font-medium"
                      style={{ color: 'var(--admin-secondary)' }}
                    >
                      {role}
                    </p>
                  </div>
                </div>

                {/* Middle: Research Topic + Optional Email */}
                <div className="space-y-2">
                  <p className="line-clamp-2 text-xs leading-relaxed text-[var(--admin-text-secondary)]">
                    {topic || 'Computational biophysics & molecular dynamics research.'}
                  </p>
                  {email && (
                    <a
                      href={`mailto:${email}`}
                      className="inline-flex max-w-full items-center gap-1.5 truncate font-mono text-[11px] text-[var(--admin-text-muted)] hover:text-[var(--admin-secondary)]"
                    >
                      <Mail className="h-3 w-3 shrink-0" />
                      <span className="truncate">{email}</span>
                    </a>
                  )}
                </div>

                {/* Bottom Footer */}
                <div className="flex items-center justify-between gap-2 border-t border-[var(--admin-border)] pt-3">
                  <button
                    type="button"
                    disabled={busyId === id}
                    onClick={() => void handleToggleAlumni(item)}
                    title="Click to toggle Active / Alumni status"
                    className="rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-medium transition-opacity hover:opacity-80 disabled:opacity-50"
                    style={
                      isAlumni
                        ? {
                            backgroundColor: 'var(--admin-tinted)',
                            color: 'var(--admin-text-muted)',
                          }
                        : {
                            backgroundColor: 'var(--admin-tertiary-soft)',
                            color: 'var(--admin-tertiary)',
                          }
                    }
                  >
                    {isAlumni ? 'Alumni' : 'Active Member'}
                  </button>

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
                      aria-label={`Remove ${name}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--admin-border)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--admin-text-muted)] transition-colors hover:border-[var(--admin-danger)] hover:bg-[var(--admin-danger-soft)] hover:text-[var(--admin-danger)]"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Member Slide-Over Drawer */}
      <AdminSlideDrawer
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit Lab Member' : 'Add Lab Member'}
        subtitle="Profile appears on the public People page"
      >
        {editing && (
          <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
            <ImageUploadField
              label="Member Photo"
              value={String(editing.photo_url || '')}
              folder="people"
              onChange={(nextUrl) => setEditing({ ...editing, photo_url: nextUrl })}
              onNotify={(msg) => onNotify(msg)}
            />

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={String(editing.full_name || '')}
                onChange={(e) => setEditing({ ...editing, full_name: e.target.value })}
                placeholder="e.g. Subhajit Bhattacharjee"
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Role Category
                </label>
                <select
                  value={String(editing.category || 'PHD')}
                  onChange={(e) => {
                    const cat = e.target.value;
                    const match = ROLE_OPTIONS.find((r) => r.category === cat);
                    setEditing({
                      ...editing,
                      category: cat,
                      role_title: match ? match.title : editing.role_title,
                    });
                  }}
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.category} value={opt.category}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Joined Year / Period
                </label>
                <input
                  type="text"
                  value={String(editing.office_room || '')}
                  onChange={(e) => setEditing({ ...editing, office_room: e.target.value })}
                  placeholder="e.g. 2023 or 2021–2025"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Display Role Title
                </label>
                <input
                  type="text"
                  value={String(editing.role_title || '')}
                  onChange={(e) => setEditing({ ...editing, role_title: e.target.value })}
                  placeholder="e.g. Ph.D. Scholar"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={String(editing.email || '')}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                  placeholder="scholar@uohyd.ac.in"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Research Topic
              </label>
              <textarea
                rows={3}
                value={String(editing.research_topic || '')}
                onChange={(e) => setEditing({ ...editing, research_topic: e.target.value })}
                placeholder="Describe molecular systems, simulation methods, or thesis focus..."
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3.5 py-2.5">
              <div>
                <span className="text-xs font-medium text-[var(--admin-text)]">
                  Active Lab Member
                </span>
                <p className="text-[11px] text-[var(--admin-text-muted)]">
                  Turn off to list under Alumni
                </p>
              </div>
              <AdminSwitch
                checked={String(editing.category || '').toUpperCase() !== 'ALUMNI'}
                label="Active Lab Member"
                onChange={(active) =>
                  setEditing({
                    ...editing,
                    category: active ? 'PHD' : 'ALUMNI',
                  })
                }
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
                {saving ? 'Saving…' : editing.id ? 'Save Changes' : 'Add Member'}
              </button>
            </div>
          </form>
        )}
      </AdminSlideDrawer>

      {/* Delete Confirmation Modal */}
      <AdminConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Remove Lab Member?"
        message={`Are you sure you want to remove "${String(
          deleteTarget?.full_name || 'this member'
        )}" from the directory?`}
        confirmLabel="Remove"
        isLoading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
