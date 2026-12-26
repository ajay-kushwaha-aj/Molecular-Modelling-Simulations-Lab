import React, { useMemo, useState } from 'react';
import { ExternalLink, Pencil, Plus, RefreshCw, Search, Trash2, Upload } from 'lucide-react';
import {
  deleteAdminEntity,
  importPublicationsCsv,
  upsertAdminEntity,
} from '../../lib/cmsApi';
import { useCmsData } from '../../context/CmsDataContext';
import { AdminSlideDrawer } from './AdminSlideDrawer';
import { validateCsvFile } from '../../utils/uploadValidation';
import { AdminConfirmModal } from './AdminConfirmModal';
import { AdminSwitch } from './AdminSwitch';

interface AdminPublicationsTabProps {
  items: Array<Record<string, unknown>>;
  loading: boolean;
  syncingScholar: boolean;
  onSyncScholar: () => void;
  onItemsChange: (next: Array<Record<string, unknown>>) => void;
  onReload: () => Promise<void>;
  onNotify: (msg: string, variant?: 'success' | 'error') => void;
  openCreateSignal?: number;
}

const PUB_CATEGORIES = [
  { id: 'All', label: 'All' },
  { id: 'silk', label: 'Silk Hydrogel' },
  { id: 'biofuels', label: 'Biofuels' },
  { id: 'biomimetic', label: 'Biomimetic' },
  { id: 'docking', label: 'Docking' },
] as const;

function parseAuthors(raw: unknown): string {
  if (!raw) return '';
  if (Array.isArray(raw)) return raw.map((a) => String(a)).join(', ');
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed.map((a) => String(a)).join(', ');
      } catch {
        return raw;
      }
    }
    return raw;
  }
  return String(raw);
}

function normalizeDoiInput(raw: unknown): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^10\.\d{4,9}\/[^\s]+$/i.test(trimmed)) {
    return `https://doi.org/${trimmed}`;
  }
  if (/^doi:\s*10\.\d{4,9}\/[^\s]+$/i.test(trimmed)) {
    return `https://doi.org/${trimmed.replace(/^doi:\s*/i, '')}`;
  }
  if (/^https?:\/\/(dx\.)?doi\.org\/10\.\d{4,9}\/[^\s]+$/i.test(trimmed)) {
    return trimmed
      .replace(/^http:\/\/(dx\.)?doi\.org\//i, 'https://doi.org/')
      .replace(/^https:\/\/dx\.doi\.org\//i, 'https://doi.org/');
  }
  return trimmed;
}

function createEmptyPublication(): Record<string, unknown> {
  return {
    title: '',
    authors_json: 'M. Saharay',
    journal: '',
    year: new Date().getFullYear(),
    doi_url: '',
    scholar_url: '',
    publication_type: 'Journal Article',
    category: '',
    citations: 0,
    abstract: '',
    show_in_notifications: 0,
    status: 'published',
  };
}

export const AdminPublicationsTab: React.FC<AdminPublicationsTabProps> = ({
  items,
  loading,
  syncingScholar,
  onSyncScholar,
  onItemsChange,
  onReload,
  onNotify,
  openCreateSignal = 0,
}) => {
  const { refresh: refreshPublicCms } = useCmsData();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('All');
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);
  const [deleting, setDeleting] = useState(false);

  React.useEffect(() => {
    if (openCreateSignal > 0) {
      setEditing(createEmptyPublication());
    }
  }, [openCreateSignal]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const cat = String(item.category || '').toLowerCase();
      if (catFilter !== 'All') {
        if (catFilter === 'docking') {
          if (!cat.includes('dock') && !cat.includes('biophys')) return false;
        } else if (!cat.includes(catFilter)) {
          return false;
        }
      }
      if (q) {
        const hay = `${item.title || ''} ${item.journal || ''} ${item.year || ''} ${parseAuthors(
          item.authors_json
        )}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [items, search, catFilter]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || saving) return;
    setSaving(true);
    try {
      const id = editing.id ? String(editing.id) : null;
      const authorsArr = parseAuthors(editing.authors_json)
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);

      const payload: Record<string, unknown> = {
        ...editing,
        doi_url: normalizeDoiInput(editing.doi_url),
        authors_json: JSON.stringify(authorsArr),
        year: Number(editing.year || new Date().getFullYear()),
        citations: Number(editing.citations || 0),
        status: editing.status || 'published',
      };

      const res = await upsertAdminEntity('publications', id, payload);
      const savedItem = res.item;
      onItemsChange(
        id
          ? items.map((row) => (String(row.id) === id ? savedItem : row))
          : [savedItem, ...items]
      );
      setEditing(null);
      void refreshPublicCms();
      onNotify(id ? 'Publication updated.' : 'Publication added.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save publication.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    const id = String(deleteTarget.id);
    setDeleting(true);
    try {
      await deleteAdminEntity('publications', id);
      onItemsChange(items.filter((row) => String(row.id) !== id));
      setDeleteTarget(null);
      void refreshPublicCms();
      onNotify('Publication deleted.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete publication.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const csvCheck = validateCsvFile(file);
    if (!csvCheck.ok) {
      onNotify(csvCheck.error || 'Invalid CSV file.', 'error');
      e.target.value = '';
      return;
    }
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter(Boolean);
      const parsed = lines.slice(1).map((line) => {
        const cols = line.split(',').map((c) => c.replace(/^"|"$/g, '').trim());
        return {
          title: cols[0] || '',
          authors: (cols[1] || '').split(';').map((a) => a.trim()).filter(Boolean),
          journal: cols[2] || '',
          year: cols[3] ? Number(cols[3]) : undefined,
          doi_url: cols[4] || '',
          scholar_url: cols[5] || '',
          category: cols[6] || 'biophysics',
        };
      });
      const res = await importPublicationsCsv(parsed);
      await onReload();
      onNotify(`CSV Import: ${res.imported} imported, ${res.skipped} skipped.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'CSV import failed.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--admin-text)]">
            Publications
          </h2>
          <p className="mt-0.5 text-[13.5px] text-[var(--admin-text-muted)]">
            Manage peer-reviewed journal articles, DOIs, and Google Scholar metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] px-3 py-2 text-xs font-medium text-[var(--admin-text-secondary)] transition-colors hover:bg-[var(--admin-hover)]">
            <Upload className="h-3.5 w-3.5" />
            <span>Import CSV</span>
            <input type="file" accept=".csv" onChange={(e) => void handleCsvUpload(e)} className="sr-only" />
          </label>

          <button
            type="button"
            disabled={syncingScholar}
            onClick={onSyncScholar}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--admin-text)] transition-colors hover:border-[var(--admin-secondary)] hover:bg-[var(--admin-hover)] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncingScholar ? 'animate-spin' : ''}`} />
            <span>{syncingScholar ? 'Syncing…' : 'Sync Scholar'}</span>
          </button>

          <button
            type="button"
            onClick={() => setEditing(createEmptyPublication())}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--admin-primary)',
              color: 'var(--admin-on-primary)',
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Paper</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--admin-text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, author, journal, or year..."
            className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] py-2 pl-9 pr-3 text-[13.5px] text-[var(--admin-text)] placeholder:text-[var(--admin-text-muted)] focus:border-[var(--admin-secondary)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PUB_CATEGORIES.map((cat) => {
            const active = catFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCatFilter(cat.id)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[var(--admin-secondary)] text-[var(--admin-primary)]'
                    : 'border-[var(--admin-border)] bg-[var(--admin-surface)] text-[var(--admin-text-secondary)] hover:bg-[var(--admin-hover)]'
                }`}
                style={active ? { backgroundColor: 'var(--admin-secondary-soft)' } : undefined}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Separated Elevated Publication Cards */}
      {loading && items.length === 0 ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-surface)] p-5"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--admin-border-strong)]/65 bg-[var(--admin-surface)] p-10 text-center shadow-sm">
          <p className="text-sm font-medium text-[var(--admin-text)]">No publications found</p>
          <p className="mt-1 text-xs text-[var(--admin-text-muted)]">
            Try adjusting your search or category filter, or add a new paper.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const id = String(item.id);
            const year = item.year ? String(item.year) : '—';
            const citations = Number(item.citations || 0);
            const category = String(item.category || 'biophysics');
            const authors = parseAuthors(item.authors_json);
            const journal = String(item.journal || '');
            const doiUrl = item.doi_url ? String(item.doi_url) : '';
            const hasAbstract = Boolean(item.abstract && String(item.abstract).trim());

            return (
              <article
                key={id}
                className="group relative flex flex-col gap-4 rounded-2xl border border-[var(--admin-border-strong)]/65 bg-[var(--admin-surface)] p-5 shadow-sm shadow-black/5 dark:shadow-black/25 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--admin-secondary)] hover:bg-[var(--admin-hover)] hover:shadow-lg hover:shadow-sky-500/10 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-3.5 bottom-3.5 w-[3px] origin-center rounded-r-full bg-[var(--admin-secondary)] opacity-0 scale-y-50 transition-all duration-200 group-hover:opacity-100 group-hover:scale-y-100"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="rounded-md px-2 py-0.5 font-mono text-[10.5px] font-bold"
                      style={{
                        backgroundColor: 'var(--admin-primary)',
                        color: 'var(--admin-on-primary)',
                      }}
                    >
                      {year}
                    </span>

                    <span
                      className="rounded-md px-2 py-0.5 font-mono text-[10.5px] font-medium"
                      style={{
                        backgroundColor: 'var(--admin-secondary-soft)',
                        color: 'var(--admin-secondary)',
                      }}
                    >
                      {citations} Citations
                    </span>

                    <span
                      className="rounded-md px-2 py-0.5 font-mono text-[10.5px] font-medium capitalize"
                      style={{
                        backgroundColor: 'var(--admin-tertiary-soft)',
                        color: 'var(--admin-tertiary)',
                      }}
                    >
                      {category}
                    </span>

                    {hasAbstract && (
                      <span className="rounded-md border border-[var(--admin-border)] bg-[var(--admin-canvas)]/60 px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--admin-text-muted)]">
                        Abstract
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-[15px] font-bold leading-snug text-[var(--admin-text)] transition-colors duration-200 group-hover:text-[var(--admin-primary)]">
                    {String(item.title || 'Untitled Paper')}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs leading-relaxed">
                    {authors && (
                      <span className="text-[var(--admin-text-secondary)]">{authors}</span>
                    )}
                    {authors && journal && (
                      <span className="text-[var(--admin-text-muted)]">·</span>
                    )}
                    {journal && (
                      <em className="font-medium text-[var(--admin-text-muted)]">{journal}</em>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-end gap-1.5 border-t border-[var(--admin-border)]/70 pt-3 sm:border-t-0 sm:pt-0">
                  {doiUrl && (
                    <a
                      href={doiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open DOI"
                      aria-label="Open DOI"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)]/50 text-[var(--admin-text-muted)] transition-colors hover:border-[var(--admin-secondary)] hover:text-[var(--admin-secondary)]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...item,
                        authors_json: parseAuthors(item.authors_json),
                      })
                    }
                    title="Edit Paper"
                    aria-label="Edit Paper"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)]/50 text-[var(--admin-text-secondary)] transition-colors hover:border-[var(--admin-secondary)] hover:text-[var(--admin-secondary)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    title="Delete Paper"
                    aria-label="Delete Paper"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--admin-border)] bg-[var(--admin-canvas)]/50 text-[var(--admin-text-muted)] transition-colors hover:border-[var(--admin-danger)] hover:bg-[var(--admin-danger-soft)] hover:text-[var(--admin-danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Paper Slide-Over Drawer */}
      <AdminSlideDrawer
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Edit Publication' : 'Add Publication'}
        subtitle="Saved directly to Cloudflare D1"
      >
        {editing && (
          <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Paper Title
              </label>
              <textarea
                rows={2}
                required
                value={String(editing.title || '')}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Full publication title..."
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Authors (comma-separated)
              </label>
              <input
                type="text"
                required
                value={parseAuthors(editing.authors_json)}
                onChange={(e) => setEditing({ ...editing, authors_json: e.target.value })}
                placeholder="S. Bhattacharjee, M. Saharay"
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Journal / Venue
                </label>
                <input
                  type="text"
                  required
                  value={String(editing.journal || '')}
                  onChange={(e) => setEditing({ ...editing, journal: e.target.value })}
                  placeholder="J. Phys. Chem. B"
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Year
                </label>
                <input
                  type="number"
                  required
                  value={String(editing.year || new Date().getFullYear())}
                  onChange={(e) => setEditing({ ...editing, year: Number(e.target.value) })}
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 font-mono text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Category
                </label>
                <select
                  required
                  value={String(editing.category || '')}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                >
                  <option value="" disabled>
                    Select Research Category
                  </option>
                  <option value="silk">Silk Hydrogel</option>
                  <option value="biofuels">Biofuels</option>
                  <option value="biomimetic">Biomimetic</option>
                  <option value="docking">Docking</option>
                  <option value="biophysics">Biophysics</option>
                  <option value="co2">CO₂ Capture</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                  Citations
                </label>
                <input
                  type="number"
                  min={0}
                  value={String(editing.citations ?? 0)}
                  onChange={(e) => setEditing({ ...editing, citations: Number(e.target.value) })}
                  className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 font-mono text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                DOI URL
              </label>
              <input
                type="text"
                value={String(editing.doi_url || '')}
                onChange={(e) => setEditing({ ...editing, doi_url: e.target.value })}
                placeholder="https://doi.org/10.1021/... or 10.1021/..."
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 font-mono text-[12.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[var(--admin-text-secondary)]">
                Abstract (Optional)
              </label>
              <textarea
                rows={3}
                value={String(editing.abstract || '')}
                onChange={(e) => setEditing({ ...editing, abstract: e.target.value })}
                placeholder="Paper abstract or key findings..."
                className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13.5px] text-[var(--admin-text)] focus:border-[var(--admin-secondary)] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-3.5 py-2.5">
              <span className="text-xs font-medium text-[var(--admin-text-secondary)]">
                Also post on Home Notice Board
              </span>
              <AdminSwitch
                checked={Boolean(editing.show_in_notifications)}
                label="Also post on Home Notice Board"
                onChange={(next) =>
                  setEditing({ ...editing, show_in_notifications: next ? 1 : 0 })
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
                {saving ? 'Saving…' : editing.id ? 'Save Changes' : 'Publish Paper'}
              </button>
            </div>
          </form>
        )}
      </AdminSlideDrawer>

      {/* Delete Confirmation Modal */}
      <AdminConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Publication?"
        message={`Are you sure you want to permanently delete "${String(
          deleteTarget?.title || 'this paper'
        )}"?`}
        isLoading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
