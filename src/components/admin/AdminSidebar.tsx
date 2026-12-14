import React from 'react';
import {
  Bell,
  BookOpen,
  FolderKanban,
  FolderOpen,
  Image as ImageIcon,
  LayoutGrid,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  Settings,
  Users,
  X,
} from 'lucide-react';
import mmsLabLogo from '../../assets/mms-lab-logo.png';
import type { AdminUser } from '../../lib/cmsApi';

export type AdminTabId =
  | 'overview'
  | 'announcements'
  | 'publications'
  | 'people'
  | 'projects'
  | 'activities'
  | 'media'
  | 'audit-logs'
  | 'settings';

export interface AdminSidebarCounts {
  announcements?: number;
  publications?: number;
  people?: number;
  projects?: number;
  activities?: number;
  media?: number;
}

interface AdminSidebarProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  counts: AdminSidebarCounts;
  user: AdminUser;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

interface NavGroup {
  label: string;
  items: Array<{
    id: AdminTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    countKey?: keyof AdminSidebarCounts;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'WORKSPACE',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutGrid },
      { id: 'announcements', label: 'Notices & Alerts', icon: Bell, countKey: 'announcements' },
    ],
  },
  {
    label: 'LAB CONTENT',
    items: [
      { id: 'publications', label: 'Publications', icon: BookOpen, countKey: 'publications' },
      { id: 'people', label: 'Team & Scholars', icon: Users, countKey: 'people' },
      { id: 'projects', label: 'Funded Grants', icon: FolderKanban, countKey: 'projects' },
      { id: 'activities', label: 'Activities & Gallery', icon: ImageIcon, countKey: 'activities' },
    ],
  },
  {
    label: 'SYSTEM',
    items: [
      { id: 'media', label: 'Media Library', icon: FolderOpen, countKey: 'media' },
      { id: 'audit-logs', label: 'Audit Logs', icon: ScrollText },
      { id: 'settings', label: 'Lab Settings', icon: Settings },
    ],
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getRoleLabel(user: AdminUser): string {
  const email = (user.email || '').toLowerCase();
  const name = (user.name || '').toLowerCase();
  const isPi = email.includes('moumita') || name.includes('moumita') || name.includes('saharay');
  if (isPi) return user.role === 'ADMIN' ? 'PI · Admin Access' : 'PI · Editor Access';
  return user.role === 'ADMIN' ? 'Student Member · Admin' : 'Editor Access';
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onSelectTab,
  counts,
  user,
  onLogout,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
}) => {
  const handleSelect = (tab: AdminTabId) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const renderSidebarBody = (isCollapsed: boolean) => (
    <div
      className={`flex h-full flex-col justify-between border-r border-[var(--admin-border)] bg-[var(--admin-sidebar)] text-[var(--admin-text)] transition-all duration-200 ${
        isCollapsed ? 'w-[76px]' : 'w-[256px]'
      }`}
    >
      <div>
        {/* Brand Header */}
        <div
          className={`flex border-b border-[var(--admin-border)] transition-all ${
            isCollapsed
              ? 'flex-col items-center gap-2.5 py-3.5 px-2'
              : 'h-16 items-center justify-between gap-2.5 px-4'
          }`}
        >
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'min-w-0 gap-3'}`}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--admin-border)] bg-white p-1 shadow-sm">
              <img
                src={mmsLabLogo}
                alt="MMS Lab Logo"
                className="h-full w-full object-contain"
              />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="truncate font-display text-sm font-bold tracking-[-0.02em] text-[var(--admin-text)]">
                  MMS Lab CMS
                </div>
                <div className="truncate font-mono text-[10px] text-[var(--admin-text-muted)]">
                  UoH · Admin Studio
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--admin-border)] text-[var(--admin-text-muted)] transition-colors hover:bg-[var(--admin-hover)] hover:text-[var(--admin-text)] lg:inline-flex"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-3.5 w-3.5" />
            ) : (
              <PanelLeftClose className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--admin-text-muted)] hover:bg-[var(--admin-hover)] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav aria-label="Admin Navigation" className={`space-y-5 py-5 ${isCollapsed ? 'px-2.5' : 'px-3'}`}>
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1.5">
              {!isCollapsed && (
                <div className="px-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--admin-text-muted)]">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  const count = item.countKey ? counts[item.countKey] : undefined;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={isCollapsed ? item.label : undefined}
                      aria-label={item.label}
                      onClick={() => handleSelect(item.id)}
                      className={`flex w-full items-center rounded-xl transition-colors ${
                        isCollapsed
                          ? 'justify-center px-2 py-2.5'
                          : 'justify-between gap-2.5 px-3 py-2 text-left text-[13.5px]'
                      } ${
                        isActive
                          ? 'font-semibold text-[var(--admin-primary)]'
                          : 'font-medium text-[var(--admin-text-secondary)] hover:bg-[var(--admin-hover)] hover:text-[var(--admin-text)]'
                      }`}
                      style={
                        isActive
                          ? { backgroundColor: 'var(--admin-secondary-soft)' }
                          : undefined
                      }
                    >
                      <span className={`flex items-center ${isCollapsed ? '' : 'min-w-0 gap-2.5'}`}>
                        <Icon className="h-4 w-4 shrink-0" />
                        {!isCollapsed && <span className="truncate">{item.label}</span>}
                      </span>

                      {!isCollapsed && typeof count === 'number' && (
                        <span
                          className="shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium"
                          style={{
                            backgroundColor: isActive
                              ? 'var(--admin-surface)'
                              : 'var(--admin-tinted)',
                            color: isActive
                              ? 'var(--admin-primary)'
                              : 'var(--admin-text-muted)',
                          }}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom PI Profile Footer */}
      <div className={`border-t border-[var(--admin-border)] ${isCollapsed ? 'p-2.5' : 'p-4'}`}>
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-2">
            <div
              title={user.name || 'Dr. Moumita Saharay'}
              className="flex h-9 w-9 items-center justify-center rounded-lg font-display text-xs font-bold"
              style={{
                backgroundColor: 'var(--admin-primary)',
                color: 'var(--admin-on-primary)',
              }}
            >
              {getInitials(user.name || 'Moumita Saharay')}
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--admin-border)] text-[var(--admin-text-muted)] transition-colors hover:bg-[var(--admin-danger-soft)] hover:text-[var(--admin-danger)]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)] p-2.5">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-xs font-bold"
              style={{
                backgroundColor: 'var(--admin-primary)',
                color: 'var(--admin-on-primary)',
              }}
            >
              {getInitials(user.name || 'Moumita Saharay')}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-[var(--admin-text)]">
                {user.name || 'Dr. Moumita Saharay'}
              </div>
              <div className="truncate font-mono text-[10px] text-[var(--admin-text-muted)]">
                {getRoleLabel(user)}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Sign Out"
              aria-label="Sign Out"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--admin-text-muted)] transition-colors hover:bg-[var(--admin-danger-soft)] hover:text-[var(--admin-danger)]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:shrink-0">
        {renderSidebarBody(collapsed)}
      </aside>

      {/* Mobile Slide-In Drawer Sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/40 backdrop-blur-[2px] lg:hidden"
          onClick={onCloseMobile}
        >
          <div className="h-full" onClick={(e) => e.stopPropagation()}>
            {renderSidebarBody(false)}
          </div>
        </div>
      )}
    </>
  );
};
