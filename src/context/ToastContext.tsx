import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react';
import { isFeatureEnabled } from '../lib/featureFlags';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  message: string;
  variant?: ToastVariant;
  action?: ToastAction;
  durationMs?: number;
}

interface ToastItem extends Required<Pick<ToastOptions, 'message' | 'variant'>> {
  id: number;
  action?: ToastAction;
  durationMs: number;
}

interface ToastContextValue {
  showToast: (options: ToastOptions) => void;
  dismissToast: (id: number) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
  dismissToast: () => {},
});

const ToastRow: React.FC<{ item: ToastItem; onDismiss: (id: number) => void }> = ({
  item,
  onDismiss,
}) => {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(item.id), item.durationMs);
    return () => window.clearTimeout(timer);
  }, [item.id, item.durationMs, onDismiss]);

  const icon =
    item.variant === 'error' ? (
      <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
    ) : item.variant === 'info' ? (
      <Info className="h-4 w-4 shrink-0 text-[var(--brand-secondary)]" />
    ) : (
      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
    );

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto flex w-full max-w-sm items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] shadow-lg"
    >
      {icon}
      <span className="flex-1 leading-snug">{item.message}</span>
      {item.action && (
        <button
          type="button"
          onClick={() => {
            item.action?.onClick();
            onDismiss(item.id);
          }}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2 py-1 text-[11px] font-semibold text-[var(--brand-primary)] hover:border-[var(--brand-secondary)]"
        >
          <RotateCcw className="h-3 w-3" />
          <span>{item.action.label}</span>
        </button>
      )}
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="Dismiss notification"
        className="rounded p-0.5 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((options: ToastOptions) => {
    if (!isFeatureEnabled('publicToasts')) return;
    const id = Date.now() + Math.floor(Math.random() * 1000);
    const nextItem: ToastItem = {
      id,
      message: options.message,
      variant: options.variant ?? 'success',
      action: options.action,
      durationMs: options.durationMs ?? (options.action ? 5500 : 3000),
    };
    setToasts((prev) => [...prev.slice(-2), nextItem]);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      {toasts.length > 0 && (
        <div
          aria-label="Notifications"
          className="pointer-events-none fixed bottom-5 right-5 z-[9990] flex flex-col items-end gap-2 px-4 sm:px-0"
        >
          {toasts.map((item) => (
            <ToastRow key={item.id} item={item} onDismiss={dismissToast} />
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}
