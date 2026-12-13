import React, { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import mmsLabLogo from '../../assets/mms-lab-logo.png';
import {
  Archive,
  Bell,
  BookOpen,
  Camera,
  CheckCircle2,
  Cpu,
  ExternalLink,
  EyeOff,
  FlaskConical,
  History,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  deleteAdminEntity,
  fetchAdminDashboard,
  fetchAdminMe,
  fetchRevisions,
  importPublicationsCsv,
  listAdminEntity,
  logoutAdmin,
  syncGoogleScholar,
  triggerWorkflowAction,
  upsertAdminEntity,
  type AdminUser,
  type DashboardPayload,
} from '../../lib/cmsApi';
import { SeoHead } from '../../components/common/SeoHead';
import { useCmsData } from '../../context/CmsDataContext';
import {
  AdminGovernancePanel,
  AdminMediaPanel,
  AdminSingletonEditor,
  AuditLogTable,
} from './AdminMediaAndSettings';
import { ImageUploadField } from '../../components/admin/ImageUploadField';

type AdminTab =
  | 'overview'
  | 'publications'
  | 'people'
  | 'pillars'
  | 'methods'
  | 'projects'
  | 'announcements'
  | 'activities'
  | 'media'
  | 'homepage'
  | 'settings'
  | 'contact'
  | 'governance';

const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'publications', label: 'Publications', icon: BookOpen },
  { id: 'people', label: 'People & Team', icon: Users },
  { id: 'pillars', label: 'Research Pillars', icon: FlaskConical },
  { id: 'methods', label: 'Methodologies', icon: Cpu },
  { id: 'projects', label: 'Projects & Grants', icon: Sparkles },
  { id: 'announcements', label: 'Announcements & News', icon: Bell },
  { id: 'activities', label: 'Activities & Gallery', icon: Camera },
  { id: 'media', label: 'Media Library (R2)', icon: ImageIcon },
  { id: 'homepage', label: 'Homepage Manager', icon: Home },
  { id: 'settings', label: 'Website Settings & SEO', icon: Settings },
  { id: 'contact', label: 'Contact & Opportunities', icon: Mail },
  { id: 'governance', label: 'Backups, Users & Logs', icon: Shield },
];

export const AdminPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [navSearch, setNavSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [syncingScholar, setSyncingScholar] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    fetchAdminMe()
      .then((res) => {
        setUser(res.user);
        setCheckingAuth(false);
      })
      .catch(() => {
        navigate('/admin/login', { replace: true });
      });
  }, [navigate]);

  useEffect(() => {
    if (!user || activeTab !== 'overview') return;
    fetchAdminDashboard()
      .then(setDashboard)
      .catch(() => { });
  }, [user, activeTab]);

  const filteredNav = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    return q ? NAV_ITEMS.filter((i) => i.label.toLowerCase().includes(q)) : NAV_ITEMS;
  }, [navSearch]);

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  if (checkingAuth || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[var(--bg-page)]">
        <img
          src={mmsLabLogo}
          alt="Molecular Modelling & Simulations Lab"
          className="h-12 w-12 object-contain animate-pulse"
        />
        <p className="font-mono text-xs text-[var(--text-muted)]">
          Verifying laboratory session…
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-page)] text-[var(--text-primary)]">
      <SeoHead
        title="Admin CMS Portal | Molecular Modelling & Simulations Lab"
        description="CMS Dashboard for Molecular Modelling & Simulations Lab"
        canonicalPath="/admin"
      />

      {/* Dark Navy Academic Sidebar */}
      <aside
        className={`w-full ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-72'
          } lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto shrink-0 bg-[#082f49] text-sky-50 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10 transition-all duration-200`}
      >
        <div className={`${sidebarCollapsed ? 'p-3' : 'p-5'} space-y-5`}>
          <div className={`flex items-start ${sidebarCollapsed ? 'flex-col items-center gap-2' : 'justify-between gap-2'}`}>
            <div className={`flex items-center gap-3 ${sidebarCollapsed ? 'justify-center' : 'min-w-0'}`}>
              <img
                src={mmsLabLogo}
                alt="Molecular Modelling & Simulations Lab Logo"
                className="h-11 w-11 shrink-0 rounded-xl bg-white/95 p-1 object-contain shadow-sm"
              />
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-sky-300">
                    Cloudflare CMS
                  </span>
                  <h1 className="font-display text-sm font-bold leading-snug text-white mt-0.5">
                    Molecular Modelling &amp; Simulations Lab
                  </h1>
                  <p className="font-mono text-[11px] text-sky-200/80 mt-1 truncate">
                    {user.name} · <span className="text-sky-300 font-semibold">{user.role}</span>
                  </p>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              aria-label={sidebarCollapsed ? 'Expand navigation sidebar' : 'Collapse navigation sidebar'}
              className="hidden lg:inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/5 p-1.5 text-sky-200 hover:bg-white/15 hover:text-white transition-colors shrink-0"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>

          {!sidebarCollapsed && (
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-sky-300/70 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
                placeholder="Search modules..."
                aria-label="Search admin navigation"
                className="w-full rounded-xl bg-white/10 border border-white/15 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-sky-200/60 focus:outline-none focus:border-sky-300"
              />
            </div>
          )}

          <nav aria-label="Admin Modules" className="space-y-1">
            {filteredNav.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={sidebarCollapsed ? item.label : undefined}
                  aria-label={item.label}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center px-2 py-2.5' : 'gap-2.5 px-3 py-2 text-left'
                    } rounded-xl text-xs font-medium transition-colors ${isActive
                      ? 'bg-sky-500/25 text-white border border-sky-300/40'
                      : 'text-sky-100/80 hover:bg-white/10 hover:text-white'
                    }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className={`${sidebarCollapsed ? 'p-3' : 'p-5'} border-t border-white/10 space-y-2`}>
          <Link
            to="/"
            title={sidebarCollapsed ? 'View Public Website' : undefined}
            aria-label="View Public Website"
            className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center px-2 py-2' : 'justify-between px-3 py-2'
              } rounded-xl border border-white/15 text-xs text-sky-100 hover:bg-white/10`}
          >
            {!sidebarCollapsed && <span>View Public Website</span>}
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title={sidebarCollapsed ? 'Sign Out' : undefined}
            aria-label="Sign Out"
            className={`w-full flex items-center justify-center ${sidebarCollapsed ? 'px-2 py-2' : 'gap-2 px-3 py-2'
              } rounded-xl bg-white/10 text-xs font-semibold text-white hover:bg-red-500/30`}
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            {!sidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border border-[var(--brand-tertiary)]/50 bg-[var(--bg-surface)] px-4 py-3 text-xs font-medium text-[var(--text-primary)] shadow-lg flex items-center gap-2.5"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--brand-tertiary)]" />
            <span className="flex-1">{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="font-mono text-[10px] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              ✕
            </button>
          </div>
        )}

        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                Laboratory Overview
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                Live statistics from Cloudflare D1 and quick publishing actions.
              </p>
            </div>

            {dashboard && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { label: 'Publications', value: dashboard.stats.totalPublications },
                  { label: 'Team Members', value: dashboard.stats.totalTeamMembers },
                  { label: 'Projects', value: dashboard.stats.totalProjects },
                  { label: 'Pillars', value: dashboard.stats.totalPillars },
                  { label: 'Published News', value: dashboard.stats.publishedAnnouncements },
                  { label: 'Drafts', value: dashboard.stats.draftContent },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      {stat.label}
                    </span>
                    <div className="font-display text-2xl font-bold text-[var(--brand-primary)] mt-1">
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Quick Actions
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {(
                  [
                    { label: 'Add Publication', tab: 'publications' },
                    { label: 'Add Team Member', tab: 'people' },
                    { label: 'Add Project', tab: 'projects' },
                    { label: 'Create Announcement', tab: 'announcements' },
                    { label: 'Add Activity Photo', tab: 'activities' },
                    { label: 'Upload Media', tab: 'media' },
                    { label: 'Edit Homepage', tab: 'homepage' },
                  ] as const
                ).map((qa) => (
                  <button
                    key={qa.label}
                    type="button"
                    onClick={() => setActiveTab(qa.tab)}
                    className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-xs font-semibold text-[var(--brand-primary)] hover:border-[var(--brand-secondary)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{qa.label}</span>
                  </button>
                ))}
                <button
                  type="button"
                  disabled={syncingScholar}
                  onClick={async () => {
                    setSyncingScholar(true);
                    try {
                      const res = await syncGoogleScholar();
                      notify(
                        `Synced Google Scholar: ${res.totalPublications} papers, ${res.citationsAll} citations, h-index ${res.hIndexAll}.`
                      );
                      const dash = await fetchAdminDashboard();
                      setDashboard(dash);
                    } catch (err) {
                      notify(
                        err instanceof Error ? err.message : 'Google Scholar sync failed.'
                      );
                    } finally {
                      setSyncingScholar(false);
                    }
                  }}
                  className="tactile-btn inline-flex items-center gap-1.5 rounded-xl border border-[var(--brand-secondary)]/40 bg-[var(--brand-secondary)]/10 px-3.5 py-2 text-xs font-semibold text-[var(--brand-secondary)] hover:bg-[var(--brand-secondary)] hover:text-white disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncingScholar ? 'animate-spin' : ''}`} />
                  <span>{syncingScholar ? 'Syncing Scholar…' : 'Sync Google Scholar Now'}</span>
                </button>
              </div>
            </div>

            {dashboard && (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-3">
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Recent Administrative Activity
                </h3>
                <AuditLogTable logs={dashboard.recentActivity} maxHeightClass="max-h-80" />
              </div>
            )}
          </div>
        )}

        {(activeTab === 'publications' ||
          activeTab === 'people' ||
          activeTab === 'pillars' ||
          activeTab === 'methods' ||
          activeTab === 'projects' ||
          activeTab === 'announcements' ||
          activeTab === 'activities') && (
            <EntityManager key={activeTab} entity={activeTab} user={user} onNotify={notify} />
          )}

        {activeTab === 'media' && <AdminMediaPanel onNotify={notify} />}
        {activeTab === 'homepage' && <AdminSingletonEditor target="homepage" onNotify={notify} />}
        {activeTab === 'settings' && <AdminSingletonEditor target="settings" onNotify={notify} />}
        {activeTab === 'contact' && <AdminSingletonEditor target="contact" onNotify={notify} />}
        {activeTab === 'governance' && <AdminGovernancePanel user={user} onNotify={notify} />}
      </main>
    </div>
  );
};

const ENTITY_CACHE: Record<string, Array<Record<string, unknown>>> = {};

const EntityManager: React.FC<{
  entity: 'publications' | 'people' | 'pillars' | 'methods' | 'projects' | 'announcements' | 'activities';
  user: AdminUser;
  onNotify: (msg: string) => void;
}> = ({ entity, user, onNotify }) => {
  const [items, setItems] = useState<Array<Record<string, unknown>>>(() => ENTITY_CACHE[entity] || []);
  const [loadingList, setLoadingList] = useState(!ENTITY_CACHE[entity]);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft' | 'archived'>('all');
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [revisions, setRevisions] = useState<Array<Record<string, unknown>> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);
  const [deleteConfirmChecked, setDeleteConfirmChecked] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const { refresh: refreshPublicCms } = useCmsData();

  const load = useCallback(async () => {
    try {
      const res = await listAdminEntity(entity);
      ENTITY_CACHE[entity] = res.items;
      setItems(res.items);
    } finally {
      setLoadingList(false);
    }
  }, [entity]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return items.filter((item) => {
      if (editing?.id && String(item.id) === String(editing.id)) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (q) {
        const hay = `${item.title || ''} ${item.full_name || ''} ${item.name || ''} ${item.journal || ''} ${item.category || ''} ${item.email || ''} ${item.id || ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [items, deferredSearch, statusFilter, editing?.id]);

  const getTitle = (item: Record<string, unknown>) =>
    String(item.title || item.full_name || item.name || item.id);

  const formatJsonFieldAsPlainText = (raw: unknown, mode: 'lines' | 'comma'): string => {
    if (raw === null || raw === undefined) return '';
    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (!trimmed.startsWith('[')) return raw;
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed
            .map((entry) => {
              if (typeof entry === 'string') return entry;
              if (entry && typeof entry === 'object') {
                const obj = entry as Record<string, unknown>;
                return [obj.degree || obj.role, obj.institution, obj.year || obj.period]
                  .filter(Boolean)
                  .join(', ');
              }
              return String(entry ?? '');
            })
            .filter(Boolean)
            .join(mode === 'comma' ? ', ' : '\n');
        }
      } catch {
        return raw;
      }
    }
    return String(raw);
  };

  const plainTextToJsonArray = (raw: unknown, mode: 'lines' | 'comma'): string => {
    const str = String(raw ?? '').trim();
    if (!str) return '[]';
    if (str.startsWith('[')) {
      try {
        const parsed = JSON.parse(str);
        if (Array.isArray(parsed)) return JSON.stringify(parsed);
      } catch {
        // Fall through to plain text split
      }
    }
    const parts = str
      .split(mode === 'comma' ? /,/ : /\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    return JSON.stringify(parts);
  };

  const handleSave = async (e: React.FormEvent, targetStatus: 'draft' | 'published') => {
    e.preventDefault();
    if (!editing || saving) return;
    setSaving(true);
    try {
      const id = editing.id ? String(editing.id) : null;
      const payload: Record<string, unknown> = { ...editing, status: targetStatus };
      const commaJsonKeys = new Set([
        'authors_json',
        'research_interests_json',
        'related_themes_json',
        'related_publication_ids_json',
      ]);
      for (const k of Object.keys(payload)) {
        if (k.endsWith('_json')) {
          const val = payload[k];
          if (typeof val === 'string' && val.trim().startsWith('{')) {
            // Preserve valid JSON objects as-is
            continue;
          }
          payload[k] = plainTextToJsonArray(val, commaJsonKeys.has(k) ? 'comma' : 'lines');
        }
      }
      const savedRes = await upsertAdminEntity(entity, id, payload);
      const savedItem = savedRes.item;
      setItems((prev) => {
        const next = id
          ? prev.map((row) => (String(row.id) === id ? savedItem : row))
          : [savedItem, ...prev];
        ENTITY_CACHE[entity] = next;
        return next;
      });
      setEditing(null);
      void refreshPublicCms();
      onNotify(
        targetStatus === 'published'
          ? `Published ${entity} record successfully.`
          : `Saved ${entity} record as draft.`
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleWorkflow = async (id: string, action: 'publish' | 'unpublish' | 'archive' | 'restore') => {
    if (busyId) return;
    setBusyId(id);
    try {
      const res = await triggerWorkflowAction(entity, id, action);
      setItems((prev) => {
        const next = prev.map((row) => (String(row.id) === id ? res.item : row));
        ENTITY_CACHE[entity] = next;
        return next;
      });
      void refreshPublicCms();
      onNotify(`Action "${action}" completed.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusyId(null);
    }
  };

  const openDeleteModal = (item: Record<string, unknown>) => {
    setDeleteTarget(item);
    setDeleteConfirmChecked(false);
    setDeleteConfirmText('');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (!deleteConfirmChecked || deleteConfirmText.trim().toUpperCase() !== 'DELETE') return;
    const deletedId = String(deleteTarget.id);
    try {
      await deleteAdminEntity(entity, deletedId);
      setItems((prev) => {
        const next = prev.filter((row) => String(row.id) !== deletedId);
        ENTITY_CACHE[entity] = next;
        return next;
      });
      setDeleteTarget(null);
      setDeleteConfirmChecked(false);
      setDeleteConfirmText('');
      void refreshPublicCms();
      onNotify('Record permanently deleted.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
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
    try {
      const res = await importPublicationsCsv(parsed);
      await load();
      onNotify(`CSV Import: ${res.imported} imported, ${res.skipped} skipped.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'CSV import failed.');
    } finally {
      e.target.value = '';
    }
  };

  const openRevisions = async (id: string) => {
    const tableMap: Record<string, string> = {
      pillars: 'research_pillars',
      methods: 'computational_methods',
    };
    const res = await fetchRevisions(tableMap[entity] || entity, id);
    setRevisions(res.items);
  };

  const createEmptyTemplate = (): Record<string, unknown> => {
    if (entity === 'publications') {
      return {
        title: '',
        authors_json: '["M. Saharay"]',
        journal: '',
        year: new Date().getFullYear(),
        doi_url: '',
        scholar_url: '',
        publication_type: 'Journal Article',
        category: 'biophysics',
        citations: 0,
      };
    }
    if (entity === 'people') {
      return {
        category: 'PHD',
        full_name: '',
        role_title: 'Ph.D. Scholar',
        department: 'Department of Systems and Computational Biology',
        institution: 'University of Hyderabad',
        research_topic: '',
        short_bio: '',
        education_json: '',
        research_interests_json: '',
        email: '',
        office_room: '',
        lab_room: '',
        orcid_url: '',
        google_scholar_url: '',
        linkedin_url: '',
        website_url: '',
        photo_url: '',
        display_order: items.length + 1,
      };
    }
    if (entity === 'projects') {
      return {
        title: '',
        pi_name: 'Dr. Moumita Saharay',
        agency_short: '',
        agency_full: '',
        amount: '',
        duration: '',
        project_status: 'Active',
        description: '',
        display_order: items.length + 1,
      };
    }
    if (entity === 'activities') {
      return {
        title: '',
        category: 'Lab Life',
        date_label: String(new Date().getFullYear()),
        location: 'University of Hyderabad',
        description: '',
        image_url: '',
        is_featured: 0,
        display_order: items.length + 1,
      };
    }
    return {
      title: '',
      summary: '',
      category: 'Event',
      date_label: String(new Date().getFullYear()),
      is_featured: 0,
      external_url: '',
      internal_route: '',
      expiry_date: '',
    };
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold capitalize text-[var(--text-primary)]">
          Manage {entity}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {entity === 'publications' && (
            <label className="tactile-btn cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold">
              <Upload className="h-3.5 w-3.5" />
              <span>Import CSV</span>
              <input type="file" accept=".csv" onChange={handleCsvUpload} className="sr-only" />
            </label>
          )}
          <button
            type="button"
            onClick={() => setEditing(createEmptyTemplate())}
            className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--bg-surface)]"
          >
            <Plus className="h-4 w-4" />
            <span>Add New</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${entity}...`}
          className="flex-1 min-w-[220px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs"
        >
          <option value="all">All Statuses ({items.length})</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Editor Modal / Drawer */}
      {editing && (
        <form
          onSubmit={(e) => handleSave(e, 'draft')}
          className="rounded-2xl border-2 border-[var(--brand-secondary)] bg-[var(--bg-surface)] p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">
              {editing.id ? 'Edit Record' : 'Create New Record'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="font-mono text-xs text-[var(--text-muted)] hover:underline"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.keys(editing)
              .filter(
                (k) =>
                  ![
                    'id',
                    'created_at',
                    'updated_at',
                    'updated_by',
                    'published_at',
                    'status',
                    'show_in_notifications',
                    ...(entity === 'people' ? ['selected_publication_ids_json'] : []),
                  ].includes(k)
              )
              .map((key) => {
                const val = editing[key];
                const isUploadField =
                  key === 'photo_url' ||
                  key === 'image_url' ||
                  key === 'featured_image_url' ||
                  key === 'document_url' ||
                  key === 'pdf_url';
                if (isUploadField) {
                  return (
                    <div key={key} className="md:col-span-2">
                      <ImageUploadField
                        label={key.replace(/_/g, ' ')}
                        value={String(val ?? '')}
                        folder={entity}
                        onChange={(nextUrl) => setEditing({ ...editing, [key]: nextUrl })}
                        onNotify={onNotify}
                      />
                    </div>
                  );
                }
                if (entity === 'people' && key === 'category') {
                  const peopleCategories = [
                    { value: 'PHD', label: 'Ph.D. Scholar' },
                    { value: 'MASTERS', label: 'Master’s / Project Student' },
                    { value: 'POSTDOC', label: 'Postdoctoral Fellow' },
                    { value: 'ASSOCIATE', label: 'Research Associate' },
                    { value: 'ASSISTANT', label: 'Project Assistant' },
                    { value: 'FACULTY', label: 'Faculty / Collaborator' },
                    { value: 'ALUMNI', label: 'Alumni' },
                    { value: 'PI', label: 'Principal Investigator' },
                  ];
                  return (
                    <div key={key}>
                      <label className="block font-mono text-[10.5px] uppercase text-[var(--text-muted)] mb-1">
                        Member Category
                      </label>
                      <select
                        value={String(val ?? 'PHD')}
                        onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                      >
                        {peopleCategories.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }
                if (
                  entity === 'people' &&
                  (key === 'education_json' ||
                    key === 'research_interests_json' ||
                    key === 'detailed_bio_json' ||
                    key === 'experience_json')
                ) {
                  const isComma = key === 'research_interests_json';
                  const humanLabel =
                    key === 'education_json'
                      ? 'Education (plain text, one degree per line)'
                      : key === 'research_interests_json'
                        ? 'Research Interests (comma-separated)'
                        : key === 'detailed_bio_json'
                          ? 'Detailed Biography (one paragraph per line)'
                          : 'Experience (one role per line)';
                  const placeholder =
                    key === 'education_json'
                      ? 'M.Sc. in Physics, University of Hyderabad (2022)\nB.Sc. in Physics, Calcutta University (2020)'
                      : key === 'research_interests_json'
                        ? 'Molecular Dynamics, Spider Silk, Enhanced Sampling'
                        : '';
                  const plainVal = formatJsonFieldAsPlainText(val, isComma ? 'comma' : 'lines');
                  return (
                    <div key={key} className="md:col-span-2">
                      <label className="block font-mono text-[10.5px] uppercase text-[var(--text-muted)] mb-1">
                        {humanLabel}
                      </label>
                      <textarea
                        rows={isComma ? 2 : 3}
                        value={plainVal}
                        placeholder={placeholder}
                        onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                      />
                    </div>
                  );
                }
                if (entity === 'announcements' && (key === 'expiry_date' || key === 'publish_date')) {
                  return (
                    <div key={key}>
                      <label className="block font-mono text-[10.5px] uppercase text-[var(--text-muted)] mb-1">
                        {key === 'expiry_date'
                          ? 'Expiry Date (Optional — auto-hides after this date)'
                          : 'Publish Date (Optional)'}
                      </label>
                      <input
                        type="date"
                        value={String(val ?? '').slice(0, 10)}
                        onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                      />
                    </div>
                  );
                }
                if (entity === 'announcements' && key === 'is_featured') {
                  return (
                    <div key={key} className="md:col-span-2">
                      <label className="inline-flex items-center gap-2.5 cursor-pointer rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs font-medium">
                        <input
                          type="checkbox"
                          checked={Boolean(val)}
                          onChange={(e) => setEditing({ ...editing, [key]: e.target.checked ? 1 : 0 })}
                          className="h-4 w-4 accent-[var(--brand-primary)]"
                        />
                        <span>Highlight with &ldquo;NEW&rdquo; badge on Home Notice Board</span>
                      </label>
                    </div>
                  );
                }
                if (entity === 'announcements' && key === 'category') {
                  const announcementCategories = [
                    'Event',
                    'Course',
                    'Workshop / Seminar',
                    'Opportunity',
                    'Grant / Funding',
                    'Award / Achievement',
                    'General Notice',
                  ];
                  const currentVal = String(val ?? 'Event');
                  const isCustom = !announcementCategories.includes(currentVal);
                  return (
                    <div key={key} className={isCustom ? 'md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-3' : ''}>
                      <div>
                        <label className="block font-mono text-[10.5px] uppercase text-[var(--text-muted)] mb-1">
                          Notification Tag
                        </label>
                        <select
                          value={isCustom ? 'Others' : currentVal}
                          onChange={(e) => {
                            const next = e.target.value;
                            setEditing({
                              ...editing,
                              [key]: next === 'Others' ? '' : next,
                            });
                          }}
                          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                        >
                          {announcementCategories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                          <option value="Others">Others (Custom Tag)</option>
                        </select>
                      </div>
                      {isCustom && (
                        <div>
                          <label className="block font-mono text-[10.5px] uppercase text-[var(--text-muted)] mb-1">
                            Custom Tag Name
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Conference, Admission, Holiday"
                            value={currentVal}
                            onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                          />
                        </div>
                      )}
                    </div>
                  );
                }
                if (key.endsWith('_json')) {
                  const isComma =
                    key === 'authors_json' ||
                    key === 'research_interests_json' ||
                    key === 'related_themes_json' ||
                    key === 'related_publication_ids_json';
                  const cleanLabel = key.replace(/_json$/, '').replace(/_/g, ' ');
                  const hint = isComma ? '(comma-separated)' : '(one item per line)';
                  const plainVal = formatJsonFieldAsPlainText(val, isComma ? 'comma' : 'lines');
                  return (
                    <div key={key} className="md:col-span-2">
                      <label className="block font-mono text-[10.5px] uppercase text-[var(--text-muted)] mb-1">
                        {cleanLabel} {hint}
                      </label>
                      <textarea
                        rows={isComma ? 2 : 3}
                        value={plainVal}
                        onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                      />
                    </div>
                  );
                }
                const isLong =
                  key.includes('abstract') ||
                  key.includes('full_content') ||
                  key.includes('bio') ||
                  key.includes('description') ||
                  key.includes('summary') ||
                  key.includes('background') ||
                  key.includes('introduction') ||
                  key.includes('purpose') ||
                  key.includes('relevance');
                const isLargeBox = key.includes('abstract') || key.includes('full_content');
                return (
                  <div key={key} className={isLong ? 'md:col-span-2' : ''}>
                    <label className="block font-mono text-[10.5px] uppercase text-[var(--text-muted)] mb-1">
                      {key.replace(/_/g, ' ')}
                    </label>
                    {isLong ? (
                      <textarea
                        rows={isLargeBox ? 6 : 3}
                        value={typeof val === 'string' ? val : JSON.stringify(val ?? '')}
                        onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm resize-y min-h-[96px]"
                      />
                    ) : (
                      <input
                        type="text"
                        value={String(val ?? '')}
                        onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
                      />
                    )}
                  </div>
                );
              })}
          </div>

          {entity === 'publications' && (
            <label className="inline-flex items-center gap-2.5 cursor-pointer rounded-xl border border-[var(--brand-secondary)]/40 bg-[var(--bg-page)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={Boolean(editing.show_in_notifications)}
                onChange={(e) =>
                  setEditing({ ...editing, show_in_notifications: e.target.checked ? 1 : 0 })
                }
                className="h-4 w-4 accent-[var(--brand-primary)]"
              />
              <span>
                Also announce on Home Notice Board as a <strong>NEW</strong> Latest Publication (when published)
              </span>
            </label>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="tactile-btn rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save as Draft'}
            </button>
            {user.role === 'ADMIN' && (
              <button
                type="button"
                disabled={saving}
                onClick={(e) => void handleSave(e, 'published')}
                className="tactile-btn rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--bg-surface)] disabled:opacity-50"
              >
                {saving ? 'Publishing…' : 'Save & Publish'}
              </button>
            )}
          </div>
        </form>
      )}

      {/* Revisions Modal */}
      {revisions && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold">Revision History</h3>
            <button
              type="button"
              onClick={() => setRevisions(null)}
              className="font-mono text-xs text-[var(--text-muted)]"
            >
              Close
            </button>
          </div>
          {revisions.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">No previous revisions recorded yet.</p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {revisions.map((rev) => (
                <div
                  key={String(rev.id)}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-mono font-semibold">v{String(rev.version_number)}</span> ·{' '}
                    {String(rev.change_summary || 'Snapshot')} ·{' '}
                    <span className="text-[var(--text-muted)]">{String(rev.updated_by)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const snap = JSON.parse(String(rev.snapshot_json)) as Record<string, unknown>;
                      setEditing(snap);
                      setRevisions(null);
                      onNotify(`Loaded v${String(rev.version_number)} into editor. Review and save to restore.`);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 font-mono text-[11px]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Load Snapshot</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Double-Authentication Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border-2 border-red-500/50 bg-[var(--bg-surface)] p-6 shadow-xl space-y-4">
            <div className="space-y-1">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-red-600">
                Double Authentication Required
              </span>
              <h3 id="delete-confirm-title" className="font-display text-lg font-bold text-[var(--text-primary)]">
                Permanently Delete Record?
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                You are about to permanently delete{' '}
                <strong className="text-[var(--text-primary)]">{getTitle(deleteTarget)}</strong>. This
                action removes it from the live database immediately.
              </p>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs">
              <input
                type="checkbox"
                checked={deleteConfirmChecked}
                onChange={(e) => setDeleteConfirmChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-red-600"
              />
              <span>Step 1: I confirm I want to permanently delete this item.</span>
            </label>

            <div>
              <label className="block font-mono text-[10.5px] uppercase text-[var(--text-muted)] mb-1">
                Step 2: Type DELETE to confirm
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="Type DELETE"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 font-mono text-sm"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 font-mono text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!deleteConfirmChecked || deleteConfirmText.trim().toUpperCase() !== 'DELETE'}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 font-mono text-xs font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Permanently Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      <div className="space-y-2.5">
        {loadingList && filtered.length === 0 && (
          <div className="space-y-2.5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-16 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 animate-pulse"
              />
            ))}
          </div>
        )}
        {filtered.map((item) => {
          const id = String(item.id);
          const status = String(item.status || 'published');
          return (
            <div
              key={id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${status === 'published'
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : status === 'draft'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                      }`}
                  >
                    {status}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)] truncate">
                    {id}
                  </span>
                </div>
                <p className="font-display text-sm font-bold text-[var(--text-primary)] truncate">
                  {getTitle(item)}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <div className="relative group">
                  <button
                    type="button"
                    onClick={() => setEditing(item)}
                    aria-label="Edit"
                    className="inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-primary)] hover:border-[var(--brand-secondary)] hover:text-[var(--brand-secondary)] transition-colors"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute left-1/2 bottom-full z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--text-primary)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--bg-surface)] opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  >
                    Edit
                  </span>
                </div>

                <div className="relative group">
                  <button
                    type="button"
                    onClick={() => void openRevisions(id)}
                    aria-label="Revision History"
                    className="inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-primary)] hover:border-[var(--brand-secondary)] hover:text-[var(--brand-secondary)] transition-colors"
                  >
                    <History className="h-3.5 w-3.5" />
                  </button>
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute left-1/2 bottom-full z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--text-primary)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--bg-surface)] opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                  >
                    Revisions
                  </span>
                </div>

                {user.role === 'ADMIN' && status !== 'published' && (
                  <div className="relative group">
                    <button
                      type="button"
                      disabled={busyId === id}
                      onClick={() => void handleWorkflow(id, 'publish')}
                      aria-label="Publish"
                      className="inline-flex items-center justify-center rounded-lg bg-[var(--brand-primary)] p-2 text-[var(--bg-surface)] disabled:opacity-50 transition-opacity"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute left-1/2 bottom-full z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--text-primary)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--bg-surface)] opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                    >
                      {busyId === id ? 'Publishing…' : 'Publish'}
                    </span>
                  </div>
                )}

                {status === 'published' && (
                  <div className="relative group">
                    <button
                      type="button"
                      disabled={busyId === id}
                      onClick={() => void handleWorkflow(id, 'unpublish')}
                      aria-label="Unpublish"
                      className="inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-primary)] hover:border-amber-500/60 hover:text-amber-600 disabled:opacity-50 transition-colors"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                    </button>
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute left-1/2 bottom-full z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--text-primary)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--bg-surface)] opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                    >
                      {busyId === id ? 'Updating…' : 'Unpublish'}
                    </span>
                  </div>
                )}

                {user.role === 'ADMIN' && status !== 'archived' && (
                  <div className="relative group">
                    <button
                      type="button"
                      disabled={busyId === id}
                      onClick={() => void handleWorkflow(id, 'archive')}
                      aria-label="Archive"
                      className="inline-flex items-center justify-center rounded-lg border border-amber-500/35 p-2 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 disabled:opacity-50 transition-colors"
                    >
                      <Archive className="h-3.5 w-3.5" />
                    </button>
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute left-1/2 bottom-full z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--text-primary)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--bg-surface)] opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                    >
                      Archive
                    </span>
                  </div>
                )}

                {user.role === 'ADMIN' && (
                  <div className="relative group">
                    <button
                      type="button"
                      onClick={() => openDeleteModal(item)}
                      aria-label="Delete Permanently"
                      className="inline-flex items-center justify-center rounded-lg border border-red-500/40 bg-red-500/10 p-2 text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute right-0 bottom-full z-30 mb-1.5 whitespace-nowrap rounded-md bg-red-600 px-2 py-0.5 font-mono text-[10px] font-semibold text-white opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                    >
                      Delete
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
