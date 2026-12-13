import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface AdminToastProps {
  message: string | null;
  variant?: 'success' | 'error';
  onDismiss: () => void;
}

export const AdminToast: React.FC<AdminToastProps> = ({
  message,
  variant = 'success',
  onDismiss,
}) => {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, 2800);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss]);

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
