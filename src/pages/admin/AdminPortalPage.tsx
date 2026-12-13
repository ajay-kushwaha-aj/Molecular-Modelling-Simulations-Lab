import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import mmsLabLogo from '../../assets/mms-lab-logo.png';
import {
  fetchAdminDashboard,
  fetchAdminMe,
  fetchUsageStats,
  listAdminEntity,
  listMediaAdmin,
  logoutAdmin,
  syncGoogleScholar,
  type AdminUser,
  type DashboardPayload,
  type UsageStatsPayload,
} from '../../lib/cmsApi';
import { SeoHead } from '../../components/common/SeoHead';
import { AdminSidebar, type AdminSidebarCounts, type AdminTabId } from '../../components/admin/AdminSidebar';
import { AdminTopBar } from '../../components/admin/AdminTopBar';
import { AdminOverviewTab } from '../../components/admin/AdminOverviewTab';
import { AdminNoticesTab } from '../../components/admin/AdminNoticesTab';
import { AdminTeamTab } from '../../components/admin/AdminTeamTab';
import { AdminPublicationsTab } from '../../components/admin/AdminPublicationsTab';
import { AdminGrantsTab } from '../../components/admin/AdminGrantsTab';
import { AdminActivitiesTab } from '../../components/admin/AdminActivitiesTab';
import { AdminToast } from '../../components/admin/AdminToast';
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
  media: 'Media Library',
  settings: 'Lab Settings',
};

type SettingsSubTab = 'settings' | 'homepage' | 'contact' | 'governance';

export const AdminPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [settingsSubTab, setSettingsSubTab] = useState<SettingsSubTab>('settings');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(
    null
  );
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [usage, setUsage] = useState<UsageStatsPayload | null>(null);
  const [syncingScholar, setSyncingScholar] = useState(false);

  const [announcements, setAnnouncements] = useState<Array<Record<string, unknown>>>([]);
  const [publications, setPublications] = useState<Array<Record<string, unknown>>>([]);
  const [people, setPeople] = useState<Array<Record<string, unknown>>>([]);
  const [projects, setProjects] = useState<Array<Record<string, unknown>>>([]);
  const [activities, setActivities] = useState<Array<Record<string, unknown>>>([]);
  const [mediaCount, setMediaCount] = useState<number | undefined>(undefined);
  const [loadingEntities, setLoadingEntities] = useState(true);

  const [createSignals, setCreateSignals] = useState({
    announcements: 0,
    publications: 0,
    people: 0,
    activities: 0,
  });

  const notify = useCallback((message: string, variant: 'success' | 'error' = 'success') => {
    setToast({ message, variant });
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

  const loadAllData = useCallback(async () => {
    setLoadingEntities(true);
    try {
      const [dashRes, usageRes, annRes, pubRes, pplRes, projRes, actRes, mediaRes] =
        await Promise.allSettled([
          fetchAdminDashboard(),
          fetchUsageStats(),
          listAdminEntity('announcements'),
          listAdminEntity('publications'),
          listAdminEntity('people'),
          listAdminEntity('projects'),
          listAdminEntity('activities'),
          listMediaAdmin(),
        ]);

      if (dashRes.status === 'fulfilled') setDashboard(dashRes.value);
      if (usageRes.status === 'fulfilled') setUsage(usageRes.value);
      if (annRes.status === 'fulfilled') setAnnouncements(annRes.value.items);
      if (pubRes.status === 'fulfilled') setPublications(pubRes.value.items);
      if (pplRes.status === 'fulfilled') setPeople(pplRes.value.items);
      if (projRes.status === 'fulfilled') setProjects(projRes.value.items);
      if (actRes.status === 'fulfilled') setActivities(actRes.value.items);
      if (mediaRes.status === 'fulfilled') setMediaCount(mediaRes.value.items.length);
    } finally {
      setLoadingEntities(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    void loadAllData();
  }, [user, loadAllData]);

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
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Google Scholar sync failed.', 'error');
    } finally {
      setSyncingScholar(false);
    }
  }, [syncingScholar, notify]);

  const handleQuickCreate = useCallback(
    (tab: 'publications' | 'people' | 'announcements' | 'activities') => {
      setActiveTab(tab);
      setCreateSignals((prev) => ({ ...prev, [tab]: prev[tab] + 1 }));
    },
    []
  );

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  if (checkingAuth || !user) {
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

  const counts: AdminSidebarCounts = {
    announcements: announcements.length,
    publications: publications.length,
    people: people.length,
    projects: projects.length,
    activities: activities.length,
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
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopBar
          title={TAB_TITLES[activeTab]}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 p-5 sm:p-8">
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
              loading={loadingEntities}
              onItemsChange={setAnnouncements}
              onNotify={notify}
              openCreateSignal={createSignals.announcements}
            />
          )}

          {activeTab === 'publications' && (
            <AdminPublicationsTab
              items={publications}
              loading={loadingEntities}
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
              loading={loadingEntities}
              onItemsChange={setPeople}
              onNotify={notify}
              openCreateSignal={createSignals.people}
            />
          )}

          {activeTab === 'projects' && (
            <AdminGrantsTab
              items={projects}
              loading={loadingEntities}
              onItemsChange={setProjects}
              onNotify={notify}
            />
          )}

          {activeTab === 'activities' && (
            <AdminActivitiesTab
              items={activities}
              loading={loadingEntities}
              onItemsChange={setActivities}
              onNotify={notify}
              openCreateSignal={createSignals.activities}
            />
          )}

          {activeTab === 'media' && (
            <AdminMediaPanel onNotify={notify} onCountChange={setMediaCount} />
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--admin-text)]">
                    Lab Settings
                  </h2>
                  <p className="mt-0.5 text-[13.5px] text-[var(--admin-text-muted)]">
                    Configure lab identity, homepage metrics, contact page, and access control.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--admin-border)] pb-3">
                {(
                  [
                    { id: 'settings', label: 'General & SEO' },
                    { id: 'homepage', label: 'Homepage Manager' },
                    { id: 'contact', label: 'Contact & Opportunities' },
                    { id: 'governance', label: 'Users, Backups & Logs' },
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
              {settingsSubTab === 'contact' && (
                <AdminSingletonEditor target="contact" onNotify={notify} />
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
        onDismiss={() => setToast(null)}
      />
    </div>
  );
};
