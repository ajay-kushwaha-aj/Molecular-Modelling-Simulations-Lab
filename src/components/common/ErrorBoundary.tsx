import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { reportClientError } from '../../lib/errorTracker';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    reportClientError({
      message: error?.message || 'React boundary error',
      source: 'ErrorBoundary',
      stack: `${error?.stack || ''}\n${info.componentStack || ''}`,
      context: this.props.fallbackTitle || 'boundary',
    });
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: null });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        className="mx-auto flex min-h-[50vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center"
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <AlertTriangle className="h-6 w-6" strokeWidth={1.8} />
        </div>
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          {this.props.fallbackTitle || 'Something went wrong'}
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--text-muted)]">
          {this.state.errorMessage || 'We could not display this section right now.'}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={this.handleRetry}
            className="tactile-btn inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-white dark:text-[#06131F] hover:opacity-95"
          >
            <RefreshCw className="h-4 w-4" strokeWidth={1.9} />
            <span>Retry</span>
          </button>
          <button
            type="button"
            onClick={this.handleReload}
            className="tactile-btn rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--brand-secondary)]"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }
}
