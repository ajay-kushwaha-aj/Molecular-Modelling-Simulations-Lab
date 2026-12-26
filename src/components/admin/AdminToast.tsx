import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw, X } from 'lucide-react';

export interface AdminToastAction {
  label: string;
  onClick: () => void | Promise<void>;
}

export interface AdminToastProps {
  message: string | null;
  variant?: 'success' | 'error';
  action?: AdminToastAction;
  onDismiss: () => void;
}

export const AdminToast: React.FC<AdminToastProps> = ({
  message,
  variant = 'success',
  action,
  onDismiss,
}) => {
  useEffect(() => {
    if (!message) return;
    const durationMs = action ? 6000 : 3000;
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [message, action, onDismiss]);

  if (!message) return null;

  const isError = variant === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] px-4 py-2.5 text-xs font-medium text-[var(--admin-text)] shadow-lg"
    >
      {isError ? (
        <AlertCircle className="h-4 w-4 shrink-0 text-[var(--admin-danger)]" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--admin-tertiary)]" />
      )}
      <span className="flex-1 leading-snug">{message}</span>
      {action && (
        <button
          type="button"
          onClick={() => {
            void action.onClick();
            onDismiss();
          }}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-tinted)] px-2 py-1 text-[11px] font-semibold text-[var(--admin-primary)] transition-colors hover:bg-[var(--admin-hover)]"
        >
          <RotateCcw className="h-3 w-3" />
          <span>{action.label}</span>
        </button>
      )}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="rounded p-0.5 text-[var(--admin-text-muted)] transition-colors hover:text-[var(--admin-text)]"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
