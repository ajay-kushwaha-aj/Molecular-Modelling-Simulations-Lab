import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  FolderKanban,
  FolderOpen,
  Image as ImageIcon,
  LayoutGrid,
  Loader2,
  LogOut,
  Mail,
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
  | 'contact'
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
  loggingOut?: boolean;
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
      { id: 'contact', label: 'Contact & Opportunities', icon: Mail },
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
  loggingOut = false,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusVisible, setIsFocusVisible] = useState(false);
  const leaveTimerRef = useRef<number | null>(null);
  const suppressHoverUntilLeaveRef = useRef(false);

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
    };
  }, []);

  const clearLeaveTimer = () => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  };

  const handlePointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    clearLeaveTimer();
    if (!suppressHoverUntilLeaveRef.current) {
      setIsHovered(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    if (!isHovered && !suppressHoverUntilLeaveRef.current) {
      clearLeaveTimer();
      setIsHovered(true);
    }
  };

  const handlePointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    suppressHoverUntilLeaveRef.current = false;
    clearLeaveTimer();
    leaveTimerRef.current = window.setTimeout(() => {
      setIsHovered(false);
    }, 60);
  };

  const handleTogglePin = () => {
    if (!collapsed) {
      suppressHoverUntilLeaveRef.current = true;
      clearLeaveTimer();
      setIsHovered(false);
    }
    onToggleCollapse();
  };

  // When pinned open (collapsed === false), stay expanded; otherwise expand smoothly on hover or keyboard focus
  const isDesktopExpanded = !collapsed || isHovered || isFocusVisible;
  const isFloatingExpanded = collapsed && isDesktopExpanded;

  const handleSelect = (tab: AdminTabId) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const renderSidebarBody = (expanded: boolean, isMobile = false, isFloating = false) => {
    const labelOpacityClass = expanded
      ? 'opacity-100 translate-x-0'
      : 'opacity-0 -translate-x-1 pointer-events-none';

    return (
      <div
        className={`flex h-full flex-col justify-between overflow-hidden border-r border-[var(--admin-border)] bg-[var(--admin-sidebar)] text-[var(--admin-text)] transition-[width,box-shadow] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          expanded ? 'w-[256px]' : 'w-[72px]'
        } ${
          isFloating
            ? 'shadow-[6px_0_28px_-10px_rgba(10,37,64,0.18)] dark:shadow-[8px_0_32px_-8px_rgba(0,0,0,0.5)]'
            : 'shadow-none'
        }`}
        style={{ willChange: 'width' }}
      >
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          {/* Brand Header — fixed icon slot prevents horizontal/vertical jump */}
          <div className="flex h-16 items-center justify-between gap-2 border-b border-[var(--admin-border)] px-[18px]">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--admin-border)] bg-white p-1 shadow-sm">
                <img
                  src={mmsLabLogo}
                  alt="MMS Lab Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div
                className={`min-w-0 whitespace-nowrap transition-all duration-200 ease-out ${labelOpacityClass}`}
              >
                <div className="truncate font-display text-sm font-bold tracking-[-0.02em] text-[var(--admin-text)]">
                  MMS Lab CMS
                </div>
                <div className="truncate font-mono text-[10px] text-[var(--admin-text-muted)]">
                  UoH · Admin Studio
                </div>
              </div>
            </div>

            {!isMobile && (
              <button
                type="button"
                onClick={handleTogglePin}
                title={collapsed ? 'Pin sidebar open' : 'Auto-collapse sidebar'}
                aria-label={collapsed ? 'Pin sidebar open' : 'Auto-collapse sidebar'}
                className={`hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--admin-border)] text-[var(--admin-text-muted)] transition-all duration-200 hover:bg-[var(--admin-hover)] hover:text-[var(--admin-text)] lg:inline-flex ${
                  expanded ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'
                }`}
              >
                {collapsed ? (
                  <PanelLeftOpen className="h-3.5 w-3.5" />
                ) : (
                  <PanelLeftClose className="h-3.5 w-3.5" />
                )}
              </button>
            )}

            {isMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close sidebar"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--admin-text-muted)] hover:bg-[var(--admin-hover)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Grouped Navigation — fixed row height & left icon alignment prevent jump */}
          <nav aria-label="Admin Navigation" className="space-y-4 px-3 py-4">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="space-y-1">
                <div className="flex h-5 items-center overflow-hidden px-3">
                  <span
                    className={`whitespace-nowrap font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--admin-text-muted)] transition-all duration-200 ${labelOpacityClass}`}
                  >
                    {group.label}
                  </span>
                </div>

                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    const count = item.countKey ? counts[item.countKey] : undefined;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        title={!expanded ? item.label : undefined}
                        aria-label={item.label}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => handleSelect(item.id)}
                        className={`flex h-10 w-full items-center justify-between gap-2.5 overflow-hidden rounded-xl px-4 text-left text-[13.5px] transition-colors ${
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
                        <span className="flex min-w-0 items-center gap-3">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span
                            className={`truncate whitespace-nowrap transition-all duration-200 ease-out ${labelOpacityClass}`}
                          >
                            {item.label}
                          </span>
                        </span>

                        {typeof count === 'number' && (
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium transition-all duration-200 ${
                              expanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
                            }`}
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

        {/* Bottom PI Profile Footer — avatar & sign-out aligned on left rail so both work when contracted or expanded */}
        <div className="shrink-0 border-t border-[var(--admin-border)] px-3 py-3">
          <div className="space-y-1.5">
            <div
              className={`flex items-center gap-3 overflow-hidden rounded-xl border px-[5px] py-1.5 transition-colors duration-200 ${
                expanded
                  ? 'border-[var(--admin-border)] bg-[var(--admin-canvas)]'
                  : 'border-transparent bg-transparent'
              }`}
            >
              <div
                title={!expanded ? user.name || 'Dr. Moumita Saharay' : undefined}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-xs font-bold"
                style={{
                  backgroundColor: 'var(--admin-primary)',
                  color: 'var(--admin-on-primary)',
                }}
              >
                {getInitials(user.name || 'Moumita Saharay')}
              </div>

              <div
                className={`min-w-0 flex-1 whitespace-nowrap transition-all duration-200 ease-out ${labelOpacityClass}`}
              >
                <div className="truncate text-xs font-semibold text-[var(--admin-text)]">
                  {user.name || 'Dr. Moumita Saharay'}
                </div>
                <div className="truncate font-mono text-[10px] text-[var(--admin-text-muted)]">
                  {getRoleLabel(user)}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              disabled={loggingOut}
              aria-busy={loggingOut}
              title={loggingOut ? 'Signing out…' : 'Sign Out'}
              aria-label={loggingOut ? 'Signing out' : 'Sign Out'}
              className="relative z-10 flex h-9 w-full cursor-pointer items-center gap-3 overflow-hidden rounded-xl border border-[var(--admin-border)] bg-[var(--admin-canvas)] px-[5px] text-xs font-semibold text-[var(--admin-text)] transition-colors duration-150 hover:border-[var(--admin-danger)] hover:bg-[var(--admin-danger-soft)] hover:text-[var(--admin-danger)] disabled:cursor-wait disabled:opacity-70"
            >
              <span className="flex h-full w-9 shrink-0 items-center justify-center">
                {loggingOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
              </span>
              <span
                className={`whitespace-nowrap transition-all duration-200 ease-out ${labelOpacityClass}`}
              >
                {loggingOut ? 'Signing out…' : 'Sign Out'}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Retractable Sticky Sidebar (expands smoothly on hover/keyboard focus without layout shift) */}
      <aside
        className={`hidden transition-[width] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] lg:sticky lg:top-0 lg:z-40 lg:block lg:h-screen lg:shrink-0 ${
          collapsed ? 'lg:w-[72px]' : 'lg:w-[256px]'
        }`}
      >
        <div
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onFocus={(e) => {
            if (e.target instanceof HTMLElement && e.target.matches(':focus-visible')) {
              setIsFocusVisible(true);
            }
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsFocusVisible(false);
            }
          }}
          className={`h-full ${collapsed ? 'absolute inset-y-0 left-0 z-40' : 'relative'}`}
        >
          {renderSidebarBody(isDesktopExpanded, false, isFloatingExpanded)}
        </div>
      </aside>

      {/* Mobile Slide-In Drawer Sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/40 backdrop-blur-[2px] lg:hidden"
          onClick={onCloseMobile}
        >
          <div className="h-full" onClick={(e) => e.stopPropagation()}>
            {renderSidebarBody(true, true)}
          </div>
        </div>
      )}
    </>
  );
};
