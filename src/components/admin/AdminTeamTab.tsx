import React, { useMemo, useState } from 'react';
import {
  Award,
  DownloadCloud,
  ExternalLink,
  Eye,
  GraduationCap,
  Mail,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import piPhoto from '../../assets/pi-moumita-saharay.jpg';
import { deleteAdminEntity, resolveMediaUrl, upsertAdminEntity } from '../../lib/cmsApi';
import { useCmsData } from '../../context/CmsDataContext';
import { ALUMNI_MEMBERS, PHD_SCHOLARS, type Scholar } from '../../data/labData';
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
  { category: 'FACULTY', title: 'Independent Research Collaborator', label: 'Collaborator / Faculty' },
  { category: 'ALUMNI', title: 'Alumni', label: 'Alumni' },
  { category: 'PI', title: 'Principal Investigator', label: 'Principal Investigator' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Safely parses JSON arrays (including accidental double-encoded strings)
 * or newline/comma-separated plain text into a clean string[].
 */
function parseFlexibleArray(raw: unknown, splitMode: 'lines' | 'comma' = 'lines'): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .map((entry) => {
        if (typeof entry === 'string') return entry.trim();
        if (entry && typeof entry === 'object') {
          const obj = entry as Record<string, unknown>;
          return [obj.degree || obj.role, obj.institution, obj.year || obj.period]
            .filter(Boolean)
            .join(', ');
        }
        return String(entry ?? '').trim();
      })
      .filter(Boolean);
  }
  if (typeof raw === 'string') {
    let current: unknown = raw.trim();
    if (!current) return [];
    // Unwrap up to 2 levels of JSON encoding if needed
    for (let depth = 0; depth < 2; depth++) {
      if (typeof current === 'string' && (current.startsWith('[') || current.startsWith('"'))) {
        try {
          current = JSON.parse(current);
        } catch {
          break;
        }
      }
    }
    if (Array.isArray(current)) {
      return parseFlexibleArray(current, splitMode);
    }
    const text = String(current ?? '').trim();
    if (!text) return [];
    return text
      .split(splitMode === 'comma' ? /,/ : /\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function arrayToText(raw: unknown, mode: 'lines' | 'comma'): string {
  return parseFlexibleArray(raw, mode).join(mode === 'comma' ? ', ' : '\n');
}

function inferCategoryFromRole(role: string): string {
  const r = role.toLowerCase();
  if (r.includes('alumni')) return 'ALUMNI';
  if (r.includes('postdoc')) return 'POSTDOC';
  if (r.includes('m.sc') || r.includes('master')) return 'MASTERS';
  if (r.includes('collaborator') || r.includes('faculty')) return 'FACULTY';
  if (r.includes('intern') || r.includes('assistant')) return 'ASSISTANT';
  if (r.includes('scientist') || r.includes('associate')) return 'ASSOCIATE';
  return 'PHD';
}

const FRONTEND_MEMBERS: Array<Scholar & { isAlumni?: boolean }> = [
  ...PHD_SCHOLARS,
  ...ALUMNI_MEMBERS.map((a) => ({
    id: a.id || a.name.toLowerCase().replace(/\s+/g, '-'),
    name: a.name,
    role: a.role || a.degree,
    topic: a.topic || a.degree,
    researchSummary: a.researchSummary,
    photoUrl: a.photoUrl,
    email: a.email,
    department: a.department,
    institution: a.institution || a.currentAffiliation,
    officeRoom: a.period,
    labRoom: a.labRoom,
    shortBio: a.shortBio,
    researchInterests: a.researchInterests,
    education: a.education,
    academicLinks: a.academicLinks,
    isAlumni: true,
  })),
];

function scholarToPayload(
  s: Scholar & { isAlumni?: boolean },
  displayOrder: number
): Record<string, unknown> {
  const linkedin = s.academicLinks?.find((l) => l.label.toLowerCase().includes('linkedin'))?.url || '';
  const scholar = s.academicLinks?.find((l) => l.label.toLowerCase().includes('scholar'))?.url || '';
  const orcid = s.academicLinks?.find((l) => l.label.toLowerCase().includes('orcid'))?.url || '';
  const website =
    s.academicLinks?.find(
      (l) =>
        !l.label.toLowerCase().includes('linkedin') &&
        !l.label.toLowerCase().includes('scholar') &&
        !l.label.toLowerCase().includes('orcid')
    )?.url || '';

  return {
    id: s.id,
    category: s.isAlumni ? 'ALUMNI' : inferCategoryFromRole(s.role),
    full_name: s.name,
    role_title: s.role,
    department: s.department || 'Department of Systems and Computational Biology',
    institution: s.institution || 'University of Hyderabad',
    research_topic: s.topic,
    short_bio: s.shortBio || '',
    detailed_bio_json: s.researchSummary ? s.researchSummary.split(/\n\n+/) : [],
    education_json: (s.education || []).map((edu) =>
      typeof edu === 'string'
        ? edu
        : [edu.degree, edu.institution, edu.year ? `(${edu.year})` : ''].filter(Boolean).join(', ')
    ),
    experience_json: [],
    research_interests_json: s.researchInterests || [],
    email: s.email || '',
    office_room: s.officeRoom || '',
    lab_room: s.labRoom || '',
    orcid_url: orcid,
    google_scholar_url: scholar,
    linkedin_url: linkedin,
    website_url: website,
    photo_url: s.photoUrl || '',
    display_order: displayOrder,
    status: 'published',
  };
}

function createEmptyMember(
  order: number,
  presetCategory: '' | 'PI' | 'ALUMNI' = ''
): Record<string, unknown> {
  return {
    category: presetCategory,
    full_name: '',
    role_title:
      presetCategory === 'PI'
        ? 'Principal Investigator'
        : presetCategory === 'ALUMNI'
          ? 'Alumni'
          : '',
    department: 'Department of Systems and Computational Biology',
    institution: 'University of Hyderabad',
    research_topic: '',
    short_bio: '',
    detailed_bio_text: '',
    education_text: '',
    experience_text: '',
    research_interests_text: '',
    email: '',
    office_room: String(new Date().getFullYear()),
    lab_room: '',
    orcid_url: '',
    google_scholar_url: '',
    linkedin_url: '',
    website_url: '',
    photo_url: '',
    display_order: order,
    status: 'published',
  };
}

function openEditorWithHydration(item: Record<string, unknown>): Record<string, unknown> {
  const nameLower = String(item.full_name || '').trim().toLowerCase();
  const staticMatch = FRONTEND_MEMBERS.find(
    (s) => s.id === String(item.id) || s.name.trim().toLowerCase() === nameLower
  );
  const fallback = staticMatch ? scholarToPayload(staticMatch, 0) : null;

  const pickStr = (key: string): string => {
    const val = String(item[key] ?? '').trim();
    if (val) return val;
    return fallback ? String(fallback[key] ?? '') : '';
  };

  const pickArrText = (key: string, mode: 'lines' | 'comma'): string => {
    const arr = parseFlexibleArray(item[key], mode);
    if (arr.length > 0) return arr.join(mode === 'comma' ? ', ' : '\n');
    return fallback ? arrayToText(fallback[key], mode) : '';
  };

  return {
    ...item,
    department: pickStr('department'),
    institution: pickStr('institution'),
    research_topic: pickStr('research_topic'),
    short_bio: pickStr('short_bio'),
    detailed_bio_text: pickArrText('detailed_bio_json', 'lines'),
    education_text: pickArrText('education_json', 'lines'),
    experience_text: pickArrText('experience_json', 'lines'),
    research_interests_text: pickArrText('research_interests_json', 'comma'),
    email: pickStr('email'),
    office_room: pickStr('office_room'),
    lab_room: pickStr('lab_room'),
    orcid_url: pickStr('orcid_url'),
    google_scholar_url: pickStr('google_scholar_url'),
    linkedin_url: pickStr('linkedin_url'),
    website_url: pickStr('website_url'),
    photo_url: pickStr('photo_url'),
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
  const [viewing, setViewing] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [syncingDefaults, setSyncingDefaults] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);
  const [deleting, setDeleting] = useState(false);

  React.useEffect(() => {
    if (openCreateSignal > 0) {
      setEditing(createEmptyMember(items.length + 1));
    }
  }, [openCreateSignal, items.length]);

  const membersNeedingSync = useMemo(
    () =>
      FRONTEND_MEMBERS.filter((s) => {
        const existing = items.find(
          (row) =>
            String(row.id) === s.id ||
            String(row.full_name || '').trim().toLowerCase() === s.name.trim().toLowerCase()
        );
        if (!existing) return true;
        if (s.isAlumni && String(existing.category || '').toUpperCase() !== 'ALUMNI') {
          return true;
        }
        return false;
      }),
    [items]
  );

  const handleImportFrontendMembers = async () => {
    if (syncingDefaults || membersNeedingSync.length === 0) return;
    setSyncingDefaults(true);
    try {
      const updatedMap = new Map<string, Record<string, unknown>>(
        items.map((row) => [String(row.id), row])
      );
      for (let i = 0; i < membersNeedingSync.length; i++) {
        const s = membersNeedingSync[i];
        const existing = items.find(
          (row) =>
            String(row.id) === s.id ||
            String(row.full_name || '').trim().toLowerCase() === s.name.trim().toLowerCase()
        );
        const payload = scholarToPayload(s, existing ? Number(existing.display_order || i + 1) : items.length + i + 1);
        const targetId = existing ? String(existing.id) : null;
        const res = await upsertAdminEntity('people', targetId, payload);
        updatedMap.set(String(res.item.id), res.item);
      }
      onItemsChange(Array.from(updatedMap.values()));
      void refreshPublicCms();
      onNotify(`Synced ${membersNeedingSync.length} member & alumni profile(s) with D1.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to sync members.', 'error');
    } finally {
      setSyncingDefaults(false);
    }
  };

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
        } ${item.email || ''} ${item.institution || ''}`.toLowerCase();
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
        detailed_bio_json: parseFlexibleArray(item.detailed_bio_json, 'lines'),
        education_json: parseFlexibleArray(item.education_json, 'lines'),
        experience_json: parseFlexibleArray(item.experience_json, 'lines'),
        research_interests_json: parseFlexibleArray(item.research_interests_json, 'comma'),
        selected_publication_ids_json: parseFlexibleArray(
          item.selected_publication_ids_json,
          'comma'
        ),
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
      const {
        detailed_bio_text,
        education_text,
        experience_text,
        research_interests_text,
        ...rest
      } = editing;

      const payload: Record<string, unknown> = {
        ...rest,
        detailed_bio_json: parseFlexibleArray(detailed_bio_text, 'lines'),
        education_json: parseFlexibleArray(education_text, 'lines'),
        experience_json: parseFlexibleArray(experience_text, 'lines'),
        research_interests_json: parseFlexibleArray(research_interests_text, 'comma'),
        selected_publication_ids_json: parseFlexibleArray(
          editing.selected_publication_ids_json,
          'comma'
        ),
        display_order: Number(editing.display_order || 0),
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
            Manage full scholar profiles, biographies, education, research interests, and links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {membersNeedingSync.length > 0 && (
            <button
              type="button"
              disabled={syncingDefaults}
              onClick={() => void handleImportFrontendMembers()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--admin-text)] transition-colors hover:border-[var(--admin-secondary)] hover:bg-[var(--admin-hover)] disabled:opacity-60"
            >
              <DownloadCloud className="h-3.5 w-3.5 text-[var(--admin-secondary)]" />
              <span>
                {syncingDefaults
                  ? 'Syncing…'
                  : `Sync Frontend Alumni & Members (${membersNeedingSync.length})`}
              </span>
            </button>
          )}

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
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--admin-text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, role, email, or research topic..."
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
        (() => {
          const piMembers = filtered.filter(
            (m) => String(m.category || '').toUpperCase() === 'PI'
          );
          const alumniMembers = filtered.filter(
            (m) => String(m.category || '').toUpperCase() === 'ALUMNI'
          );
          const teamMembers = filtered.filter((m) => {
            const cat = String(m.category || '').toUpperCase();
            return cat !== 'PI' && cat !== 'ALUMNI';
          });

          const renderMemberCard = (item: Record<string, unknown>) => {
            const id = String(item.id);
            const hydrated = openEditorWithHydration(item);
            const name = String(hydrated.full_name || 'Unnamed Member');
            const role = String(hydrated.role_title || 'Member');
            const joinedYear = hydrated.office_room ? String(hydrated.office_room) : '';
            const catUpper = String(item.category || '').toUpperCase();
            const isAlumni = catUpper === 'ALUMNI';
            const isPi = catUpper === 'PI';
            const photoUrl = hydrated.photo_url
              ? resolveMediaUrl(String(hydrated.photo_url))
              : isPi || name.toLowerCase().includes('moumita')
                ? piPhoto
                : '';

            return (
              <div
                key={id}
                className="group/card flex h-full flex-col justify-between rounded-2xl border border-[var(--admin-border-strong)]/70 bg-[var(--admin-surface)] shadow-sm shadow-black/5 dark:shadow-black/30 transition-all duration-200 hover:border-[var(--admin-secondary)]/80 hover:shadow-md"
              >
                {/* Clean Minimal Identity Header */}
                <div className="flex items-center gap-4 p-5">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={name}
                      className="h-14 w-14 shrink-0 rounded-xl border border-[var(--admin-border)] object-cover object-top"
                    />
                  ) : (
                    <div
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[var(--admin-border)] font-display text-base font-bold"
                      style={{
                        backgroundColor: 'var(--admin-tinted)',
                        color: 'var(--admin-primary)',
                      }}
                    >
                      {getInitials(name)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1">
                    <h3
                      title={name}
                      className="truncate font-display text-[15.5px] font-bold leading-snug tracking-[-0.02em] text-[var(--admin-text)]"
                    >
                      {name}
                    </h3>
                    <p
                      title={role}
                      className="truncate text-xs font-medium"
                      style={{ color: 'var(--admin-secondary)' }}
                    >
                      {role}
                    </p>
                    {joinedYear && (
                      <p className="truncate font-mono text-[10.5px] text-[var(--admin-text-muted)]">
                        {joinedYear}
                      </p>
                    )}
                  </div>
                </div>

                {/* Elevated Minimal Footer Bar */}
                <div className="flex items-center justify-between gap-2 rounded-b-2xl border-t border-[var(--admin-border)] bg-[var(--admin-canvas)]/45 px-5 py-3">
                  {isPi ? (
                    <span
                      className="inline-flex items-center rounded-md px-2.5 py-1 font-mono text-[10.5px] font-semibold"
                      style={{
                        backgroundColor: 'var(--admin-secondary-soft)',
                        color: 'var(--admin-secondary)',
                      }}
                    >
                      PI
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === id}
                      onClick={() => void handleToggleAlumni(item)}
                      title="Click to toggle Active / Alumni status"
                      className="inline-flex items-center rounded-md px-2.5 py-1 font-mono text-[10.5px] font-semibold transition-opacity hover:opacity-80 disabled:opacity-50"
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
                      {isAlumni ? 'Alumni' : 'Active'}
                    </button>
                  )}

                  <div className="flex items-center gap-1.5">
                    <div className="relative group">
                      <button
                        type="button"
                        onClick={() => setViewing(hydrated)}
                        aria-label={`View full profile of ${name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--admin-border)] bg-[var(--admin-surface)] text-[var(--admin-text-secondary)] transition-colors hover:border-[var(--admin-secondary)] hover:text-[var(--admin-secondary)]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <span
                        role="tooltip"
                        className="pointer-events-none absolute left-1/2 bottom-full z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--admin-border)] bg-[var(--admin-text)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--admin-surface)] opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                      >
                        View Profile
                      </span>
                    </div>

                    <div className="relative group">
                      <button
                        type="button"
                        onClick={() => setEditing(openEditorWithHydration(item))}
                        aria-label={`Edit ${name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--admin-border)] bg-[var(--admin-surface)] text-[var(--admin-text-secondary)] transition-colors hover:border-[var(--admin-secondary)] hover:text-[var(--admin-secondary)]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <span
                        role="tooltip"
                        className="pointer-events-none absolute left-1/2 bottom-full z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--admin-border)] bg-[var(--admin-text)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--admin-surface)] opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                      >
                        Edit
                      </span>
                    </div>

                    <div className="relative group">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Remove ${name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--admin-border)] bg-[var(--admin-surface)] text-[var(--admin-text-muted)] transition-colors hover:border-[var(--admin-danger)] hover:bg-[var(--admin-danger-soft)] hover:text-[var(--admin-danger)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <span
                        role="tooltip"
                        className="pointer-events-none absolute right-0 bottom-full z-30 mb-1.5 whitespace-nowrap rounded-md border border-[var(--admin-border)] bg-[var(--admin-text)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--admin-surface)] opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                      >
                        Remove
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          };

          return (
            <div className="space-y-8">
              {/* Section 1: Principal Investigator (PI) */}
              {(roleFilter === 'All' || piMembers.length > 0) && (
                <section className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--admin-border)] pb-2.5">
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-[var(--admin-secondary)]" />
                      <h3 className="font-display text-base font-bold text-[var(--admin-text)]">
                        Principal Investigator (PI)
                      </h3>
                      <span className="rounded-full bg-[var(--admin-tinted)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--admin-text-muted)]">
                        {piMembers.length}
                      </span>
                    </div>
                    {piMembers.length === 0 && (
                      <button
                        type="button"
                        onClick={() => setEditing(createEmptyMember(1, 'PI'))}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--admin-text)] hover:border-[var(--admin-secondary)]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add PI Profile</span>
                      </button>
                    )}
                  </div>
                  {piMembers.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {piMembers.map(renderMemberCard)}
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--admin-text-muted)]">
                      No PI record stored in D1 yet (using verified static PI profile on the website).
                    </p>
                  )}
                </section>
              )}

              {/* Section 2: Current Team Members & Scholars */}
              {(roleFilter !== 'ALUMNI' || teamMembers.length > 0) && (
                <section className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--admin-border)] pb-2.5">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-[var(--admin-tertiary)]" />
                      <h3 className="font-display text-base font-bold text-[var(--admin-text)]">
                        Team Members &amp; Scholars
                      </h3>
                      <span className="rounded-full bg-[var(--admin-tinted)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--admin-text-muted)]">
                        {teamMembers.length}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditing(createEmptyMember(items.length + 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--admin-text)] hover:border-[var(--admin-secondary)]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Team Member</span>
                    </button>
                  </div>
                  {teamMembers.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {teamMembers.map(renderMemberCard)}
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--admin-text-muted)]">
                      No active team members match the current filter.
                    </p>
                  )}
                </section>
              )}

              {/* Section 3: Lab Alumni */}
              {(roleFilter === 'All' || roleFilter === 'ALUMNI' || alumniMembers.length > 0) && (
                <section className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--admin-border)] pb-2.5">
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-[var(--admin-amber)]" />
                      <h3 className="font-display text-base font-bold text-[var(--admin-text)]">
                        Lab Alumni
                      </h3>
                      <span className="rounded-full bg-[var(--admin-tinted)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--admin-text-muted)]">
                        {alumniMembers.length}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditing(createEmptyMember(items.length + 1, 'ALUMNI'))}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--admin-text)] hover:border-[var(--admin-secondary)]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Alumni</span>
                    </button>
                  </div>
                  {alumniMembers.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {alumniMembers.map(renderMemberCard)}
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--admin-text-muted)]">
                      No alumni records in D1 yet. Click &ldquo;Add Alumni&rdquo; or &ldquo;Sync Frontend Alumni &amp; Members&rdquo;.
                    </p>
                  )}
                </section>
              )}
            </div>
          );
        })()
      )}

      {/* Add / Edit Member Slide-Over Drawer (All Frontend Sections) */}
      <AdminSlideDrawer
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit Lab Member' : 'Add Lab Member'}
        subtitle="All fields sync with the public Team profile view"
      >
        {editing && (
          <form onSubmit={(e) => void handleSave(e)} className="space-y-5">
            {/* Section 1: Photo & Identity */}
            <div className="space-y-3.5">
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
                  placeholder="e.g. Sayandeep Majumdar"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                    Role Category
                  </label>
                  <select
                    required
                    value={String(editing.category || '')}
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
                    <option value="" disabled>
                      Select Role Category
                    </option>
                    {ROLE_OPTIONS.map((opt) => (
                      <option key={opt.category} value={opt.category}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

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
              </div>
            </div>

            {/* Section 2: Affiliation & Contact */}
            <div className="space-y-3 border-t border-[var(--admin-border)] pt-4">
              <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--admin-text-muted)]">
                Affiliation &amp; Contact
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                    Department
                  </label>
                  <input
                    type="text"
                    value={String(editing.department || '')}
                    onChange={(e) => setEditing({ ...editing, department: e.target.value })}
                    placeholder="Dept. of Systems & Computational Biology"
                    className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                    Institution
                  </label>
                  <input
                    type="text"
                    value={String(editing.institution || '')}
                    onChange={(e) => setEditing({ ...editing, institution: e.target.value })}
                    placeholder="University of Hyderabad"
                    className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-3 sm:col-span-1">
                  <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                    Institutional Email
                  </label>
                  <input
                    type="email"
                    value={String(editing.email || '')}
                    onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                    placeholder="scholar@uohyd.ac.in"
                    className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                    Office / Year
                  </label>
                  <input
                    type="text"
                    value={String(editing.office_room || '')}
                    onChange={(e) => setEditing({ ...editing, office_room: e.target.value })}
                    placeholder="2023"
                    className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                    Lab Room
                  </label>
                  <input
                    type="text"
                    value={String(editing.lab_room || '')}
                    onChange={(e) => setEditing({ ...editing, lab_room: e.target.value })}
                    placeholder="SLS Lab"
                    className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Research, Biography & Education */}
            <div className="space-y-3 border-t border-[var(--admin-border)] pt-4">
              <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--admin-text-muted)]">
                Research, Biography &amp; Education
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Current Research Topic
                </label>
                <textarea
                  rows={2}
                  value={String(editing.research_topic || '')}
                  onChange={(e) => setEditing({ ...editing, research_topic: e.target.value })}
                  placeholder="Main thesis or research project title..."
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Research Summary (Detailed Biography, one paragraph per line)
                </label>
                <textarea
                  rows={3}
                  value={String(editing.detailed_bio_text || '')}
                  onChange={(e) => setEditing({ ...editing, detailed_bio_text: e.target.value })}
                  placeholder="Detailed summary of computational methods and research goals..."
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Short Biography
                </label>
                <textarea
                  rows={3}
                  value={String(editing.short_bio || '')}
                  onChange={(e) => setEditing({ ...editing, short_bio: e.target.value })}
                  placeholder="Academic background, previous degrees, and interests..."
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Education (one degree per line)
                </label>
                <textarea
                  rows={2}
                  value={String(editing.education_text || '')}
                  onChange={(e) => setEditing({ ...editing, education_text: e.target.value })}
                  placeholder="M.Sc. in Systems Biology, University of Hyderabad (2024)"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Experience (one role per line, optional)
                </label>
                <textarea
                  rows={2}
                  value={String(editing.experience_text || '')}
                  onChange={(e) => setEditing({ ...editing, experience_text: e.target.value })}
                  placeholder="Research Assistant, University of Hyderabad (2023–2025)"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Research Interests (comma-separated tags)
                </label>
                <input
                  type="text"
                  value={String(editing.research_interests_text || '')}
                  onChange={(e) =>
                    setEditing({ ...editing, research_interests_text: e.target.value })
                  }
                  placeholder="Molecular Dynamics, Machine Learning, Spider Silk"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>
            </div>

            {/* Section 4: Academic Profiles */}
            <div className="space-y-3 border-t border-[var(--admin-border)] pt-4">
              <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--admin-text-muted)]">
                Academic Profiles &amp; Links
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={String(editing.linkedin_url || '')}
                    onChange={(e) => setEditing({ ...editing, linkedin_url: e.target.value })}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-xs text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                    Google Scholar URL
                  </label>
                  <input
                    type="url"
                    value={String(editing.google_scholar_url || '')}
                    onChange={(e) =>
                      setEditing({ ...editing, google_scholar_url: e.target.value })
                    }
                    placeholder="https://scholar.google.com/..."
                    className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-xs text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                    ORCID URL
                  </label>
                  <input
                    type="url"
                    value={String(editing.orcid_url || '')}
                    onChange={(e) => setEditing({ ...editing, orcid_url: e.target.value })}
                    placeholder="https://orcid.org/..."
                    className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-xs text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                    Personal Website
                  </label>
                  <input
                    type="url"
                    value={String(editing.website_url || '')}
                    onChange={(e) => setEditing({ ...editing, website_url: e.target.value })}
                    placeholder="https://..."
                    className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-xs text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 5: Status & Order */}
            <div className="space-y-3 border-t border-[var(--admin-border)] pt-4">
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

              <div className="flex items-center justify-between rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3.5 py-2.5">
                <span className="text-xs font-medium text-[var(--admin-text)]">
                  Publish to public Team page
                </span>
                <AdminSwitch
                  checked={String(editing.status || 'published') === 'published'}
                  label="Publish to public Team page"
                  onChange={(pub) =>
                    setEditing({ ...editing, status: pub ? 'published' : 'draft' })
                  }
                />
              </div>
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

      {/* View Full Profile Slide-Over Drawer */}
      <AdminSlideDrawer
        isOpen={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={String(viewing?.full_name || 'Member Profile')}
        subtitle={String(viewing?.role_title || '')}
      >
        {viewing && (() => {
          const vName = String(viewing.full_name || 'Member');
          const vCat = String(viewing.category || '').toUpperCase();
          const vIsPi = vCat === 'PI' || vName.toLowerCase().includes('moumita');
          const vPhoto = viewing.photo_url
            ? resolveMediaUrl(String(viewing.photo_url))
            : vIsPi
              ? piPhoto
              : '';
          const vEducation = parseFlexibleArray(viewing.education_text, 'lines');
          const vExperience = parseFlexibleArray(viewing.experience_text, 'lines');
          const vDetailedBio = parseFlexibleArray(viewing.detailed_bio_text, 'lines');
          const vInterests = parseFlexibleArray(viewing.research_interests_text, 'comma');
          const vLinks = [
            { label: 'LinkedIn', url: String(viewing.linkedin_url || '') },
            { label: 'Google Scholar', url: String(viewing.google_scholar_url || '') },
            { label: 'ORCID', url: String(viewing.orcid_url || '') },
            { label: 'Website', url: String(viewing.website_url || '') },
          ].filter((l) => l.url);

          return (
            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-4">
                {vPhoto ? (
                  <img
                    src={vPhoto}
                    alt={vName}
                    className="h-20 w-20 shrink-0 rounded-2xl border border-[var(--admin-border)] object-cover object-top"
                  />
                ) : (
                  <div
                    className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[var(--admin-border)] font-display text-xl font-bold"
                    style={{
                      backgroundColor: 'var(--admin-tinted)',
                      color: 'var(--admin-primary)',
                    }}
                  >
                    {getInitials(vName)}
                  </div>
                )}

                <div className="min-w-0 space-y-1">
                  <span
                    className="inline-block rounded-md px-2 py-0.5 font-mono text-[10.5px] font-semibold"
                    style={{
                      backgroundColor: 'var(--admin-secondary-soft)',
                      color: 'var(--admin-secondary)',
                    }}
                  >
                    {String(viewing.role_title || viewing.category || 'Member')}
                  </span>
                  <h4 className="font-display text-lg font-bold text-[var(--admin-text)]">
                    {vName}
                  </h4>
                  {(Boolean(viewing.department) || Boolean(viewing.institution)) && (
                    <p className="text-xs text-[var(--admin-text-muted)]">
                      {[viewing.department, viewing.institution].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>
              </div>

              {(Boolean(viewing.email) || Boolean(viewing.office_room) || Boolean(viewing.lab_room)) && (
                <div className="space-y-1.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)] p-3.5 text-xs">
                  {Boolean(viewing.email) && (
                    <div className="flex items-center gap-2 text-[var(--admin-text-secondary)]">
                      <Mail className="h-3.5 w-3.5 text-[var(--admin-secondary)]" />
                      <span className="font-mono">{String(viewing.email)}</span>
                    </div>
                  )}
                  {(Boolean(viewing.office_room) || Boolean(viewing.lab_room)) && (
                    <div className="flex items-center gap-2 text-[var(--admin-text-muted)]">
                      <MapPin className="h-3.5 w-3.5 text-[var(--admin-secondary)]" />
                      <span className="font-mono">
                        {[
                          viewing.office_room ? `Office/Year: ${String(viewing.office_room)}` : '',
                          viewing.lab_room ? `Lab: ${String(viewing.lab_room)}` : '',
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {Boolean(viewing.research_topic) && (
                <div className="space-y-1">
                  <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--admin-secondary)]">
                    Current Research Topic
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--admin-text)]">
                    {String(viewing.research_topic)}
                  </p>
                </div>
              )}

              {vDetailedBio.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--admin-secondary)]">
                    Research Summary
                  </div>
                  {vDetailedBio.map((p, idx) => (
                    <p key={idx} className="text-xs leading-relaxed text-[var(--admin-text-secondary)]">
                      {p}
                    </p>
                  ))}
                </div>
              )}

              {Boolean(viewing.short_bio) && (
                <div className="space-y-1">
                  <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--admin-secondary)]">
                    Short Biography
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--admin-text-secondary)]">
                    {String(viewing.short_bio)}
                  </p>
                </div>
              )}

              {vEducation.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--admin-secondary)]">
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>Education</span>
                  </div>
                  <ul className="space-y-1 text-xs text-[var(--admin-text-secondary)]">
                    {vEducation.map((edu, idx) => (
                      <li key={idx}>• {edu}</li>
                    ))}
                  </ul>
                </div>
              )}

              {vExperience.length > 0 && (
                <div className="space-y-1.5">
                  <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--admin-secondary)]">
                    Experience
                  </div>
                  <ul className="space-y-1 text-xs text-[var(--admin-text-secondary)]">
                    {vExperience.map((exp, idx) => (
                      <li key={idx}>• {exp}</li>
                    ))}
                  </ul>
                </div>
              )}

              {vInterests.length > 0 && (
                <div className="space-y-2">
                  <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--admin-secondary)]">
                    Research Interests
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {vInterests.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg border border-[var(--admin-border)] bg-[var(--admin-tinted)]/60 px-2.5 py-1 font-mono text-[10.5px] text-[var(--admin-text)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {vLinks.length > 0 && (
                <div className="space-y-2">
                  <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[var(--admin-secondary)]">
                    Academic Links
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vLinks.map((lnk) => (
                      <a
                        key={lnk.label}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--admin-border)] px-2.5 py-1 font-mono text-[11px] text-[var(--admin-secondary)] hover:bg-[var(--admin-hover)]"
                      >
                        <span>{lnk.label}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 border-t border-[var(--admin-border)] pt-4">
                <button
                  type="button"
                  onClick={() => setViewing(null)}
                  className="rounded-xl border border-[var(--admin-border)] px-4 py-2 text-xs font-medium text-[var(--admin-text-secondary)] hover:bg-[var(--admin-hover)]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextEdit = { ...viewing };
                    setViewing(null);
                    setEditing(nextEdit);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--admin-primary)',
                    color: 'var(--admin-on-primary)',
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit Profile</span>
                </button>
              </div>
            </div>
          );
        })()}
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
