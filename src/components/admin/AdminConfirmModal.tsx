import React, { useEffect, useRef, useState } from 'react';
import { Check, Loader2, Trash2 } from 'lucide-react';

export interface AdminConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

type DeletePhase = 'idle' | 'deleting' | 'completed';

export const AdminConfirmModal: React.FC<AdminConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Delete',
  isLoading = false,
  onConfirm,
  onCancel,
}) => {
  const [rendered, setRendered] = useState(isOpen);
  const [phase, setPhase] = useState<DeletePhase>('idle');
  const [progress, setProgress] = useState(0);
  const wasLoadingRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      if (isLoading) {
        wasLoadingRef.current = true;
        setPhase('deleting');
      } else {
        wasLoadingRef.current = false;
        setPhase('idle');
        setProgress(0);
      }
      return;
    }

    // Parent closed the modal immediately after async delete resolved — show a brief
    // 100% completion state inside the button before closing.
    if (wasLoadingRef.current && !isLoading) {
      wasLoadingRef.current = false;
      setPhase('completed');
      setProgress(100);

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const closeTimer = window.setTimeout(
        () => {
          setRendered(false);
          setPhase('idle');
          setProgress(0);
        },
        prefersReduced ? 80 : 460
      );
      return () => window.clearTimeout(closeTimer);
    }

    setRendered(false);
    setPhase('idle');
    setProgress(0);
  }, [isOpen, isLoading]);

  // Smoothly advance left-to-right progress while the delete request is in flight.
  useEffect(() => {
    if (phase !== 'deleting') return;

    const startTime = performance.now();
    setProgress(12);
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const next = Math.min(88, Math.round(12 + 76 * (1 - Math.exp(-elapsed / 420))));
      setProgress(next);
      if (next < 88) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase]);

  useEffect(() => {
    if (!rendered) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase === 'idle') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rendered, phase, onCancel]);

  if (!rendered) return null;

  const isBusy = phase !== 'idle';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isBusy) onCancel();
      }}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-surface)] p-6 text-[var(--admin-text)] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-200"
            style={
              phase === 'completed'
                ? { backgroundColor: 'rgba(16, 185, 129, 0.14)', color: '#10b981' }
                : { backgroundColor: 'var(--admin-danger-soft)', color: 'var(--admin-danger)' }
            }
          >
            {phase === 'completed' ? (
              <Check className="h-5 w-5" />
            ) : (
              <Trash2 className="h-5 w-5" />
            )}
          </div>
          <div className="min-w-0 space-y-1">
            <h3
              id="admin-confirm-title"
              className="font-display text-base font-bold tracking-[-0.02em] text-[var(--admin-text)]"
            >
              {phase === 'completed' ? 'Deleted Successfully' : title}
            </h3>
            <p className="text-[13.5px] leading-relaxed text-[var(--admin-text-secondary)]">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="rounded-lg border border-[var(--admin-border)] px-3.5 py-2 text-xs font-medium text-[var(--admin-text-secondary)] transition-colors hover:bg-[var(--admin-hover)] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={onConfirm}
            style={{
              backgroundColor:
                phase === 'idle'
                  ? 'var(--admin-danger)'
                  : phase === 'completed'
                    ? '#059669'
                    : '#7f1d1d',
            }}
            className="relative inline-flex min-w-[126px] items-center justify-center overflow-hidden rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors duration-200 hover:opacity-95 disabled:cursor-wait"
          >
            {/* Left-to-right progress fill bar inside the delete button */}
            {phase !== 'idle' && (
              <span
                aria-hidden="true"
                style={{ width: `${progress}%` }}
                className={`pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-200 ease-out ${
                  phase === 'completed'
                    ? 'bg-emerald-500'
                    : 'bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#f87171]'
                }`}
              />
            )}

            <span className="relative z-10 inline-flex items-center gap-1.5 tabular-nums">
              {phase === 'completed' ? (
                <>
                  <Check className="h-3.5 w-3.5" strokeWidth={2.25} />
                  <span>Deleted</span>
                </>
              ) : phase === 'deleting' ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Deleting… {progress}%</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{confirmLabel}</span>
                </>
              )}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
