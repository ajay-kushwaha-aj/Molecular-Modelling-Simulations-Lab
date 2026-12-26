import { API_BASE } from './cmsApi';
import { isFeatureEnabled } from './featureFlags';

const MAX_REPORTS_PER_SESSION = 5;
let sentCount = 0;
const seenFingerprints = new Set<string>();
let installed = false;

export interface ErrorReportPayload {
  message: string;
  source?: string;
  route?: string;
  stack?: string;
  context?: string;
}

export function reportClientError(payload: ErrorReportPayload): void {
  if (!isFeatureEnabled('errorTracking')) return;
  if (sentCount >= MAX_REPORTS_PER_SESSION) return;

  const message = (payload.message || 'Unknown error').slice(0, 400);
  const source = (payload.source || 'client').slice(0, 120);
  const route = (payload.route || (typeof window !== 'undefined' ? window.location.pathname : '/')).slice(0, 160);
  const fingerprint = `${source}:${route}:${message}`;

  if (seenFingerprints.has(fingerprint)) return;
  seenFingerprints.add(fingerprint);
  sentCount += 1;

  if (import.meta.env.DEV) {
    console.error('[MMS Lab ErrorTracker]', { message, source, route, context: payload.context });
  }

  if (!API_BASE || typeof window === 'undefined') return;

  const body = JSON.stringify({
    message,
    source,
    route,
    stack: payload.stack ? payload.stack.slice(0, 1200) : '',
    context: payload.context ? payload.context.slice(0, 120) : '',
  });

  try {
    void fetch(`${API_BASE}/api/public/telemetry/error`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'fetch',
      },
      body,
      keepalive: true,
    }).catch(() => {
      // Telemetry failures must never cascade
    });
  } catch {
    // Ignore telemetry transport errors
  }
}

export function installGlobalErrorTracking(): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  window.addEventListener('error', (event) => {
    reportClientError({
      message: event.message || 'Uncaught window error',
      source: event.filename ? `${event.filename}:${event.lineno}:${event.colno}` : 'window.error',
      stack: event.error instanceof Error ? event.error.stack : undefined,
      context: 'window.onerror',
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    reportClientError({
      message: reason instanceof Error ? reason.message : String(reason || 'Unhandled promise rejection'),
      source: 'unhandledrejection',
      stack: reason instanceof Error ? reason.stack : undefined,
      context: 'promise',
    });
  });
}
