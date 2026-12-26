import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import mmsLabLogo from '../../assets/mms-lab-logo.png';
import {
  fetchAdminDashboard,
  fetchAdminMe,
  fetchUsageStats,
  listAdminEntity,
  logoutAdmin,
  syncGoogleScholar,
  type AdminUser,
  type DashboardPayload,
  type UsageStatsPayload,
} from '../../lib/cmsApi';
import { SeoHead } from '../../components/common/SeoHead';
import { useCmsData } from '../../context/CmsDataContext';
import { AdminSidebar, type AdminSidebarCounts, type AdminTabId } from '../../components/admin/AdminSidebar';
import { AdminTopBar } from '../../components/admin/AdminTopBar';
import { AdminOverviewTab } from '../../components/admin/AdminOverviewTab';
import { AdminNoticesTab } from '../../components/admin/AdminNoticesTab';
import { AdminTeamTab } from '../../components/admin/AdminTeamTab';
import { AdminPublicationsTab } from '../../components/admin/AdminPublicationsTab';
import { AdminGrantsTab } from '../../components/admin/AdminGrantsTab';
import { AdminActivitiesTab } from '../../components/admin/AdminActivitiesTab';
import { AdminAuditLogsTab } from '../../components/admin/AdminAuditLogsTab';
import { AdminToast, type AdminToastAction } from '../../components/admin/AdminToast';
import {
  AdminGovernancePanel,
  AdminMediaPanel,
  AdminSingletonEditor,
} from './AdminMediaAndSettings';

const TAB_TITLES: Record<AdminTabId, string> = {
  overview: 'Dashboard Overview',
  announcements: 'Notices & Alerts',
  publications: 'Publications',
  people: 'Team & Scholars',
  projects: 'Funded Grants',
  activities: 'Activities & Gallery',
  contact: 'Contact & Opportunities',
  media: 'Media Library',
  'audit-logs': 'Administrative Audit Logs',
  settings: 'Lab Settings',
};

type SettingsSubTab = 'settings' | 'homepage' | 'governance';

export const AdminPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { refresh: refreshPublicCms } = useCmsData();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const rawTab = searchParams.get('tab') as AdminTabId | null;
  const rawSub = searchParams.get('section');
  const activeTab: AdminTabId =
    rawTab === 'settings' && rawSub === 'contact'
      ? 'contact'
      : rawTab && rawTab in TAB_TITLES
        ? rawTab
        : 'overview';
  const settingsSubTab: SettingsSubTab =
    rawSub === 'homepage' || rawSub === 'governance'
      ? rawSub
      : 'settings';

  const setActiveTab = useCallback(
    (tab: AdminTabId) => {
      const next = new URLSearchParams(searchParams);
      if (tab === 'overview') {
        next.delete('tab');
      } else {
        next.set('tab', tab);
      }
      if (tab !== 'settings') {
        next.delete('section');
      }
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  const setSettingsSubTab = useCallback(
    (sub: SettingsSubTab) => {
      const next = new URLSearchParams(searchParams);
      next.set('tab', 'settings');
      if (sub === 'settings') {
        next.delete('section');
      } else {
        next.set('section', sub);
      }
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
    action?: AdminToastAction;
  } | null>(null);
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [usage, setUsage] = useState<UsageStatsPayload | null>(null);
  const [syncingScholar, setSyncingScholar] = useState(false);

  const [announcements, setAnnouncements] = useState<Array<Record<string, unknown>>>([]);
  const [publications, setPublications] = useState<Array<Record<string, unknown>>>([]);
  const [people, setPeople] = useState<Array<Record<string, unknown>>>([]);
  const [projects, setProjects] = useState<Array<Record<string, unknown>>>([]);
  const [activities, setActivities] = useState<Array<Record<string, unknown>>>([]);
  const [mediaCount, setMediaCount] = useState<number | undefined>(undefined);
  const [loadedEntities, setLoadedEntities] = useState<Record<string, boolean>>({});
  const [loadingEntity, setLoadingEntity] = useState<string | null>(null);
  const [entityError, setEntityError] = useState<string | null>(null);
  const [entityRetryNonce, setEntityRetryNonce] = useState(0);

  const [createSignals, setCreateSignals] = useState({
    announcements: 0,
    publications: 0,
    people: 0,
    activities: 0,
  });

  const notify = useCallback(
    (message: string, variant: 'success' | 'error' = 'success', action?: AdminToastAction) => {
      setToast({ message, variant, action });
    },
    []
  );

  const verifySession = useCallback(() => {
    setCheckingAuth(true);
    setAuthError(null);
    fetchAdminMe()
      .then((res) => {
        setUser(res.user);
        setCheckingAuth(false);
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : '';
        if (
          msg.includes('Not authenticated') ||
          msg.includes('Authentication required') ||
          msg.includes('401') ||
          msg.includes('not configured')
        ) {
          navigate('/admin/login', { replace: true });
          return;
        }
        setAuthError(msg || 'Unable to reach the admin server.');
        setCheckingAuth(false);
      });
  }, [navigate]);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  const loadDashboardStats = useCallback(() => {
    setDashboardError(null);
    fetchAdminDashboard()
      .then((res) => {
        setDashboard(res);
        setDashboardError(null);
      })
      .catch((err: unknown) => {
        setDashboardError(
          err instanceof Error ? err.message : 'Unable to load dashboard statistics.'
        );
      });
    fetchUsageStats()
      .then(setUsage)
      .catch(() => {});
  }, []);

  // Initial load: only lightweight dashboard stats (1 call) + usage in background
  useEffect(() => {
    if (!user) return;
    loadDashboardStats();
  }, [user, loadDashboardStats]);

  // On-demand entity loading when a tab is opened
  useEffect(() => {
    if (!user) return;
    setEntityError(null);
    if (
      activeTab !== 'announcements' &&
      activeTab !== 'publications' &&
      activeTab !== 'people' &&
      activeTab !== 'projects' &&
      activeTab !== 'activities'
    ) {
      return;
    }
    if (loadedEntities[activeTab]) return;

    let active = true;
    setLoadingEntity(activeTab);
    listAdminEntity(activeTab)
      .then((res) => {
        if (!active) return;
        if (activeTab === 'announcements') setAnnouncements(res.items);
        if (activeTab === 'publications') setPublications(res.items);
        if (activeTab === 'people') setPeople(res.items);
        if (activeTab === 'projects') setProjects(res.items);
        if (activeTab === 'activities') setActivities(res.items);
        setLoadedEntities((prev) => ({ ...prev, [activeTab]: true }));
        setEntityError(null);
      })
      .catch((err) => {
        if (active) {
          const msg = err instanceof Error ? err.message : `Failed to load ${activeTab}.`;
          setEntityError(msg);
          notify(msg, 'error');
        }
      })
      .finally(() => {
        if (active) setLoadingEntity(null);
      });

    return () => {
      active = false;
    };
  }, [user, activeTab, loadedEntities, entityRetryNonce, notify]);

  const handleSyncScholar = useCallback(async () => {
    if (syncingScholar) return;
    setSyncingScholar(true);
    try {
      const res = await syncGoogleScholar();
      notify(
        `Synced Google Scholar: ${res.totalPublications} papers, ${res.citationsAll} citations, h-index ${res.hIndexAll}.`
      );
      const [dash, pubRes] = await Promise.all([
        fetchAdminDashboard(),
        listAdminEntity('publications'),
      ]);
      setDashboard(dash);
      setPublications(pubRes.items);
      void refreshPublicCms();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Google Scholar sync failed.', 'error');
    } finally {
      setSyncingScholar(false);
    }
  }, [syncingScholar, notify, refreshPublicCms]);

  const handleQuickCreate = useCallback(
    (tab: 'publications' | 'people' | 'announcements' | 'activities') => {
      setActiveTab(tab);
      setCreateSignals((prev) => ({ ...prev, [tab]: prev[tab] + 1 }));
    },
    []
  );

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logoutAdmin();
      navigate('/admin/login', { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('401') || msg.includes('Not authenticated')) {
        navigate('/admin/login', { replace: true });
        return;
      }
      notify(msg || 'Unable to sign out. Please try again.', 'error');
    } finally {
      setLoggingOut(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="admin-cms-shell flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--admin-canvas)]">
        <img
          src={mmsLabLogo}
          alt="Molecular Modelling & Simulations Lab"
          className="h-12 w-12 animate-pulse object-contain"
        />
        <p className="font-mono text-xs text-[var(--admin-text-muted)]">
          Verifying laboratory session…
        </p>
      </div>
    );
  }

  if (authError || !user) {
    return (
      <div className="admin-cms-shell flex min-h-screen items-center justify-center bg-[var(--admin-canvas)] px-4">
        <div className="w-full max-w-sm space-y-4 rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-surface)] p-6 text-center shadow-sm">
          <img
            src={mmsLabLogo}
            alt="Molecular Modelling & Simulations Lab"
            className="mx-auto h-11 w-11 object-contain"
          />
          <div className="space-y-1">
            <h1 className="font-display text-lg font-bold text-[var(--admin-text)]">
              Connection Interrupted
            </h1>
            <p className="text-xs leading-relaxed text-[var(--admin-text-muted)]">
              {authError || 'Your session could not be verified.'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={verifySession}
              className="rounded-xl px-4 py-2 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--admin-primary)',
                color: 'var(--admin-on-primary)',
              }}
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/login', { replace: true })}
              className="rounded-xl border border-[var(--admin-border)] px-4 py-2 text-xs font-medium text-[var(--admin-text-secondary)] hover:bg-[var(--admin-hover)]"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const counts: AdminSidebarCounts = {
    announcements: loadedEntities.announcements
      ? announcements.length
      : dashboard?.stats.publishedAnnouncements,
    publications: loadedEntities.publications
      ? publications.length
      : dashboard?.stats.totalPublications,
    people: loadedEntities.people ? people.length : dashboard?.stats.totalTeamMembers,
    projects: loadedEntities.projects ? projects.length : dashboard?.stats.totalProjects,
    activities: loadedEntities.activities ? activities.length : undefined,
    media: mediaCount,
  };

  return (
    <div className="admin-cms-shell flex min-h-screen bg-[var(--admin-canvas)] text-[var(--admin-text)]">
      <SeoHead
        title="Admin CMS Portal | Molecular Modelling & Simulations Lab"
        description="CMS Dashboard for Molecular Modelling & Simulations Lab"
        canonicalPath="/admin"
      />

      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        counts={counts}
        user={user}
        onLogout={() => void handleLogout()}
        loggingOut={loggingOut}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopBar
          title={TAB_TITLES[activeTab]}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-5 sm:p-8 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
          {activeTab === 'overview' && dashboardError && (
            <div
              role="alert"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300"
            >
              <span>{dashboardError}</span>
              <button
                type="button"
                onClick={loadDashboardStats}
                className="rounded-lg border border-rose-500/35 bg-[var(--admin-surface)] px-3 py-1.5 font-semibold hover:bg-[var(--admin-hover)]"
              >
                Retry
              </button>
            </div>
          )}

          {entityError && (
            <div
              role="alert"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300"
            >
              <span>{entityError}</span>
              <button
                type="button"
                onClick={() => {
                  setEntityError(null);
                  setEntityRetryNonce((n) => n + 1);
                }}
                className="rounded-lg border border-rose-500/35 bg-[var(--admin-surface)] px-3 py-1.5 font-semibold hover:bg-[var(--admin-hover)]"
              >
                Retry
              </button>
            </div>
          )}

          {activeTab === 'overview' && (
            <AdminOverviewTab
              dashboard={dashboard}
              usage={usage}
              announcementsList={announcements}
              projectsList={projects}
              syncingScholar={syncingScholar}
              onSyncScholar={() => void handleSyncScholar()}
              onOpenNewNotice={() => handleQuickCreate('announcements')}
              onNavigateTab={setActiveTab}
              onQuickCreate={handleQuickCreate}
            />
          )}

          {activeTab === 'announcements' && (
            <AdminNoticesTab
              items={announcements}
              loading={loadingEntity === 'announcements'}
              onItemsChange={setAnnouncements}
              onNotify={notify}
              openCreateSignal={createSignals.announcements}
            />
          )}

          {activeTab === 'publications' && (
            <AdminPublicationsTab
              items={publications}
              loading={loadingEntity === 'publications'}
              syncingScholar={syncingScholar}
              onSyncScholar={() => void handleSyncScholar()}
              onItemsChange={setPublications}
              onReload={async () => {
                const res = await listAdminEntity('publications');
                setPublications(res.items);
              }}
              onNotify={notify}
              openCreateSignal={createSignals.publications}
            />
          )}

          {activeTab === 'people' && (
            <AdminTeamTab
              items={people}
              loading={loadingEntity === 'people'}
              onItemsChange={setPeople}
              onNotify={notify}
              openCreateSignal={createSignals.people}
            />
          )}

          {activeTab === 'projects' && (
            <AdminGrantsTab
              items={projects}
              loading={loadingEntity === 'projects'}
              onItemsChange={setProjects}
              onNotify={notify}
            />
          )}

          {activeTab === 'activities' && (
            <AdminActivitiesTab
              items={activities}
              loading={loadingEntity === 'activities'}
              onItemsChange={setActivities}
              onNotify={notify}
              openCreateSignal={createSignals.activities}
            />
          )}

          {activeTab === 'contact' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--admin-text)]">
                  Contact &amp; Opportunities
                </h2>
                <p className="mt-0.5 text-[13.5px] text-[var(--admin-text-muted)]">
                  Manage contact details, opportunity tracks, and enquiry page guidance.
                </p>
              </div>
              <AdminSingletonEditor target="contact" onNotify={notify} />
            </div>
          )}

          {activeTab === 'media' && (
            <AdminMediaPanel onNotify={notify} onCountChange={setMediaCount} />
          )}

          {activeTab === 'audit-logs' && (
            <AdminAuditLogsTab user={user} onNotify={notify} />
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--admin-text)]">
                    Lab Settings
                  </h2>
                  <p className="mt-0.5 text-[13.5px] text-[var(--admin-text-muted)]">
                    Configure lab identity, homepage metrics, and access control.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--admin-border)] pb-3">
                {(
                  [
                    { id: 'settings', label: 'General & SEO' },
                    { id: 'homepage', label: 'Homepage Manager' },
                    { id: 'governance', label: 'Users & Backups' },
                  ] as const
                ).map((sub) => {
                  const active = settingsSubTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSettingsSubTab(sub.id)}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'text-[var(--admin-primary)]'
                          : 'text-[var(--admin-text-secondary)] hover:bg-[var(--admin-hover)]'
                      }`}
                      style={
                        active ? { backgroundColor: 'var(--admin-secondary-soft)' } : undefined
                      }
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>

              {settingsSubTab === 'settings' && (
                <AdminSingletonEditor target="settings" onNotify={notify} />
              )}
              {settingsSubTab === 'homepage' && (
                <AdminSingletonEditor target="homepage" onNotify={notify} />
              )}
              {settingsSubTab === 'governance' && (
                <AdminGovernancePanel user={user} onNotify={notify} />
              )}
            </div>
          )}
        </main>
      </div>

      <AdminToast
        message={toast?.message ?? null}
        variant={toast?.variant ?? 'success'}
        action={toast?.action}
        onDismiss={() => setToast(null)}
      />
    </div>
  );
};
