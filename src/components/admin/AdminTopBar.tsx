import React from 'react';
import { ExternalLink, Menu, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { API_BASE } from '../../lib/cmsApi';

interface AdminTopBarProps {
  title: string;
  onOpenMobileMenu: () => void;
}

export const AdminTopBar: React.FC<AdminTopBarProps> = ({ title, onOpenMobileMenu }) => {
  const { theme, toggleTheme } = useTheme();
  const isLive = Boolean(API_BASE);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--admin-border)] bg-[var(--admin-surface)]/85 px-4 backdrop-blur-md sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] text-[var(--admin-text-secondary)] hover:bg-[var(--admin-hover)] lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <h1 className="truncate font-display text-lg font-bold tracking-[-0.02em] text-[var(--admin-text)]">
          {title}
        </h1>

        <span
          className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10.5px] font-medium"
          style={{
            backgroundColor: isLive ? 'var(--admin-tertiary-soft)' : 'var(--admin-tinted)',
            color: isLive ? 'var(--admin-tertiary)' : 'var(--admin-text-muted)',
          }}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${isLive ? 'animate-pulse' : ''}`}
            style={{
              backgroundColor: isLive ? 'var(--admin-tertiary)' : 'var(--admin-text-muted)',
            }}
          />
          {isLive ? 'Cloudflare D1 Live' : 'Local Mode'}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] text-[var(--admin-text-secondary)] transition-colors hover:bg-[var(--admin-hover)] hover:text-[var(--admin-text)]"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--admin-text)] transition-colors hover:border-[var(--admin-border-strong)] hover:bg-[var(--admin-hover)]"
        >
          <span>View Live Site</span>
          <ExternalLink className="h-3.5 w-3.5 text-[var(--admin-text-muted)]" />
        </a>
      </div>
    </header>
  );
};
