import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Bell, X } from 'lucide-react';
import { useCmsData } from '../../context/CmsDataContext';

const DISMISSED_NOTICE_KEY = 'mms_lab_dismissed_notice_id';

export const AnnouncementBar: React.FC = () => {
  const { announcements } = useCmsData();
  const [dismissedId, setDismissedId] = useState<string | null>(() => {
    try {
      return typeof window !== 'undefined'
        ? sessionStorage.getItem(DISMISSED_NOTICE_KEY)
        : null;
    } catch {
      return null;
    }
  });
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  if (announcements.length === 0) return null;

  const activeNotice = announcements[0];
  const currentNoticeKey = activeNotice?.id || activeNotice?.title || 'dismissed';

  if (dismissedId === currentNoticeKey || dismissedId === 'all') {
    return null;
  }

  const handleDismiss = () => {
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(DISMISSED_NOTICE_KEY, currentNoticeKey);
      }
    } catch {
      // Ignore storage restrictions
    }
    setDismissedId(currentNoticeKey);
  };

  return (
    <>
      <div
        role="region"
        aria-label="Latest Laboratory Announcement"
        className="border-b border-[var(--border-subtle)] bg-[var(--bg-band)]/75 text-xs"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-1 shrink-0 rounded-full bg-[var(--brand-primary)] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--bg-surface)]">
              <Bell className="h-3 w-3" />
              <span>{activeNotice.tag}</span>
            </span>
            <p className="truncate font-medium text-[var(--text-primary)]">{activeNotice.title}</p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeNotice.externalUrl ? (
              <a
                href={activeNotice.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--brand-secondary)] hover:underline"
              >
                <span>Read</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            ) : activeNotice.to ? (
              <Link
                to={activeNotice.to}
                className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--brand-secondary)] hover:underline"
              >
                <span>Details</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            ) : null}

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="font-mono text-[11px] font-semibold text-[var(--brand-primary)] hover:underline"
            >
              All Notices ({announcements.length})
            </button>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss announcement"
              title="Dismiss for this session"
              className="rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="all-notices-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
              <h2
                id="all-notices-heading"
                className="font-display text-xl font-bold text-[var(--text-primary)]"
              >
                Laboratory Announcements &amp; Updates
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close announcements modal"
                className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              {announcements.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)]/50 p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--brand-secondary)]">
                      {item.tag}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {item.dateLabel}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">{item.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
