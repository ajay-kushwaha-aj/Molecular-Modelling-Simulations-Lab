import React from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Database,
  FolderKanban,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { DashboardPayload, UsageStatsPayload } from '../../lib/cmsApi';
import type { AdminTabId } from './AdminSidebar';
import { useCmsData } from '../../context/CmsDataContext';
import { GoogleScholarIcon } from '../common/GoogleScholarIcon';
import { AuditLogTable } from '../../pages/admin/AdminMediaAndSettings';

interface AdminOverviewTabProps {
  dashboard: DashboardPayload | null;
  usage: UsageStatsPayload | null;
  announcementsList: Array<Record<string, unknown>>;
  projectsList: Array<Record<string, unknown>>;
  syncingScholar: boolean;
  onSyncScholar: () => void;
  onOpenNewNotice: () => void;
  onNavigateTab: (tab: AdminTabId) => void;
  onQuickCreate: (tab: 'publications' | 'people' | 'announcements' | 'activities') => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  dashboard,
  usage,
  announcementsList,
  projectsList,
  syncingScholar,
  onSyncScholar,
  onOpenNewNotice,
  onNavigateTab,
  onQuickCreate,
}) => {
  const { scholarMetrics } = useCmsData();

  const activeNoticesCount =
    announcementsList.length > 0
      ? announcementsList.filter((a) => String(a.status || 'published') === 'published').length
      : (dashboard?.stats.publishedAnnouncements ?? 0);
  const totalNoticesCount =
    announcementsList.length > 0
      ? announcementsList.length
      : (dashboard?.stats.publishedAnnouncements ?? 0);
  const pinnedNoticesCount = announcementsList.filter(
    (a) => Boolean(a.is_featured) && String(a.status || 'published') === 'published'
  ).length;
  const activeGrantsCount =
    projectsList.length > 0
      ? projectsList.filter(
          (p) => String(p.project_status || 'Active').toLowerCase() === 'active'
        ).length
      : (dashboard?.stats.totalProjects ?? 0);

  const kpis: Array<{
    label: string;
    value: string | number;
    subtext: string;
    tab: AdminTabId;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      label: 'Publications',
      value: dashboard?.stats.totalPublications ?? scholarMetrics.totalPublications,
      subtext: `${scholarMetrics.citationsAll} citations · h-index ${scholarMetrics.hIndexAll}`,
      tab: 'publications',
      icon: BookOpen,
    },
    {
      label: 'Lab Members',
      value: dashboard?.stats.totalTeamMembers ?? '—',
      subtext: 'Active scholars & alumni',
      tab: 'people',
      icon: Users,
    },
    {
      label: 'Sponsored Grants',
      value: dashboard?.stats.totalProjects ?? projectsList.length,
      subtext: `${activeGrantsCount} active funded projects`,
      tab: 'projects',
      icon: FolderKanban,
    },
    {
      label: 'Active Notices',
      value:
        announcementsList.length > 0
          ? `${activeNoticesCount} / ${totalNoticesCount}`
          : activeNoticesCount,
      subtext:
        announcementsList.length > 0
          ? `${pinnedNoticesCount} marked as NEW`
          : 'Published on notice board',
      tab: 'announcements',
      icon: Bell,
    },
  ];

  const r2UsedMb = usage ? (usage.r2.usedBytes / (1024 * 1024)).toFixed(1) : null;
  const recentLogs = dashboard?.recentActivity?.slice(0, 6) ?? [];

  return (
    <div className="space-y-6">
      {/* Row 1: Greeting & Primary Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--admin-text)]">
            {getGreeting()}, Dr. Saharay
          </h2>
          <p className="mt-0.5 text-[13.5px] text-[var(--admin-text-muted)]">
            Manage publications, lab members, sponsored grants, and public notices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={syncingScholar}
            onClick={onSyncScholar}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--admin-text)] transition-colors hover:border-[var(--admin-secondary)] hover:bg-[var(--admin-hover)] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncingScholar ? 'animate-spin' : ''}`} />
            <span>{syncingScholar ? 'Syncing Scholar…' : 'Sync Google Scholar'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewNotice}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--admin-primary)',
              color: 'var(--admin-on-primary)',
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Publish Notice</span>
          </button>
        </div>
      </div>

      {/* Row 2: 4 Uniform Clickable KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigateTab(kpi.tab)}
              className="group flex flex-col justify-between rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-5 text-left transition-all hover:border-[var(--admin-secondary)] hover:bg-[var(--admin-hover)]"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="font-mono text-[10.5px] font-medium uppercase tracking-wider text-[var(--admin-text-muted)]">
                  {kpi.label}
                </span>
                <Icon className="h-4 w-4 text-[var(--admin-secondary)] transition-transform group-hover:scale-105" />
              </div>
              <div className="mt-2.5 font-display text-2xl font-bold tracking-[-0.02em] text-[var(--admin-text)]">
                {kpi.value}
              </div>
              <div className="mt-1 font-mono text-[11px] text-[var(--admin-text-muted)]">
                {kpi.subtext}
              </div>
            </button>
          );
        })}
      </div>

      {/* Row 3: Quick Actions & System Health */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-6 lg:col-span-7">
          <div>
            <h3 className="font-display text-base font-bold tracking-[-0.02em] text-[var(--admin-text)]">
              Quick Actions
            </h3>
            <p className="mt-0.5 text-xs text-[var(--admin-text-muted)]">
              Jump straight into adding new laboratory content.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(
              [
                {
                  title: 'Add Publication',
                  desc: 'Log a journal paper or DOI',
                  tab: 'publications' as const,
                  icon: BookOpen,
                },
                {
                  title: 'Add Lab Member',
                  desc: 'Add Ph.D. scholar, fellow or alumni',
                  tab: 'people' as const,
                  icon: Users,
                },
                {
                  title: 'Post Announcement',
                  desc: 'Publish a notice to the Home Notice Board',
                  tab: 'announcements' as const,
                  icon: Bell,
                },
                {
                  title: 'Upload Lab Photo',
                  desc: 'Add an activity or gallery moment',
                  tab: 'activities' as const,
                  icon: ImageIcon,
                },
              ] as const
            ).map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.title}
                  type="button"
                  onClick={() => onQuickCreate(action.tab)}
                  className="flex items-start gap-3 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)]/60 p-3.5 text-left transition-colors hover:border-[var(--admin-secondary)] hover:bg-[var(--admin-hover)]"
                >
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: 'var(--admin-secondary-soft)',
                      color: 'var(--admin-secondary)',
                    }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[var(--admin-text)]">
                      + {action.title}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-[var(--admin-text-muted)]">
                      {action.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-6 lg:col-span-5">
          <div>
            <h3 className="font-display text-base font-bold tracking-[-0.02em] text-[var(--admin-text)]">
              System Health
            </h3>
            <p className="mt-0.5 text-xs text-[var(--admin-text-muted)]">
              Cloudflare edge infrastructure &amp; session security.
            </p>
          </div>

          <div className="mt-4 divide-y divide-[var(--admin-border)]">
            <div className="flex items-center justify-between gap-3 py-3 first:pt-0">
              <div className="flex items-center gap-2.5 text-xs text-[var(--admin-text-secondary)]">
                <Database className="h-4 w-4 text-[var(--admin-secondary)]" />
                <span>Database Engine</span>
              </div>
              <span className="font-mono text-[11px] font-medium text-[var(--admin-text)]">
                Cloudflare D1 (SQLite)
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-2.5 text-xs text-[var(--admin-text-secondary)]">
                <ShieldCheck className="h-4 w-4 text-[var(--admin-tertiary)]" />
                <span>Auth &amp; Session</span>
              </div>
              <span
                className="rounded-full px-2 py-0.5 font-mono text-[10.5px] font-medium"
                style={{
                  backgroundColor: 'var(--admin-tertiary-soft)',
                  color: 'var(--admin-tertiary)',
                }}
              >
                HttpOnly Cookie · Active
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-2.5 text-xs text-[var(--admin-text-secondary)]">
                <GoogleScholarIcon className="h-4 w-4 text-[var(--admin-secondary)]" />
                <span>Google Scholar Sync</span>
              </div>
              <span className="font-mono text-[11px] text-[var(--admin-text-muted)]">
                {scholarMetrics.lastUpdated || 'Ready'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-3 last:pb-0">
              <div className="flex items-center gap-2.5 text-xs text-[var(--admin-text-secondary)]">
                <ImageIcon className="h-4 w-4 text-[var(--admin-secondary)]" />
                <span>Media Storage (R2)</span>
              </div>
              <span className="font-mono text-[11px] text-[var(--admin-text)]">
                {usage ? `${usage.r2.objectCount} files · ${r2UsedMb} MB` : 'Connected'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: Recent Administrative Activity & Google Scholar Impact Snapshot */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-6 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[var(--admin-secondary)]" />
              <h3 className="font-display text-base font-bold tracking-[-0.02em] text-[var(--admin-text)]">
                Recent Administrative Activity
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('audit-logs')}
              className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[var(--admin-secondary)] hover:underline"
            >
              <span>View All Logs</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <AuditLogTable logs={recentLogs} maxHeightClass="max-h-64" />
        </div>

        <div className="flex flex-col justify-between rounded-[14px] border border-[var(--admin-border)] bg-[var(--admin-surface)] p-6 lg:col-span-4">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[var(--admin-tertiary)]" />
              <h3 className="font-display text-base font-bold tracking-[-0.02em] text-[var(--admin-text)]">
                Scholar Impact Snapshot
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-[var(--admin-text-muted)]">
              Live bibliometric indicators for Dr. Moumita Saharay.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              { label: 'Total Citations', value: scholarMetrics.citationsAll },
              { label: 'Since 2021', value: scholarMetrics.citationsSince2021 },
              { label: 'h-index (All)', value: scholarMetrics.hIndexAll },
              { label: 'i10-index (All)', value: scholarMetrics.i10IndexAll },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)]/60 p-3.5"
              >
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--admin-text-muted)]">
                  {item.label}
                </div>
                <div className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-[var(--admin-text)]">
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[var(--admin-border)] pt-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--admin-text-muted)]">
              <Award className="h-3.5 w-3.5 text-[var(--admin-secondary)]" />
              <span>{scholarMetrics.totalPublications} Indexed Papers</span>
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('publications')}
              className="font-mono text-[11px] font-semibold text-[var(--admin-secondary)] hover:underline"
            >
              Manage →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
