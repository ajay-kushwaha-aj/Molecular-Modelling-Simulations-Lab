export const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || '';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'EDITOR';
}

export interface DashboardPayload {
  stats: {
    totalPublications: number;
    totalTeamMembers: number;
    totalProjects: number;
    totalPillars: number;
    publishedAnnouncements: number;
    draftContent: number;
  };
  recentActivity: Array<{
    id: string;
    actor_email: string;
    actor_role: string;
    action: string;
    entity_type: string | null;
    entity_id: string | null;
    details_json?: string | null;
    created_at: string;
  }>;
}

export interface UsageStatsPayload {
  r2: {
    objectCount: number;
    usedBytes: number;
    limitBytes: number;
    percentUsed: number;
    alert80Percent: boolean;
  };
  d1FreeTier: {
    storageLimitGb: number;
    dailyReadsLimit: number;
    dailyWritesLimit: number;
  };
  workersFreeTier: {
    dailyRequestsLimit: number;
  };
}

async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  timeoutMs = 12000
): Promise<T> {
  const url = `${API_BASE}${path}`;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const method = (init.method || 'GET').toUpperCase();
  const isMutation = method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS';

  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      signal: init.signal ?? controller.signal,
      credentials: 'include',
      headers: {
        ...(init.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...(isMutation ? { 'X-Requested-With': 'fetch' } : {}),
        ...(init.headers || {}),
      },
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Server request timed out. Please check your connection and try again.');
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }

  if (!res.ok) {
    let errMsg = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data.error) errMsg = data.error;
    } catch {
      // ignore non-json error
    }
    throw new Error(errMsg);
  }

  return (await res.json()) as T;
}

export function resolveMediaUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/api/media/') && API_BASE) return `${API_BASE}${url}`;
  return url;
}

export async function fetchPublicBootstrap(
  bypassCache = false
): Promise<Record<string, unknown> | null> {
  if (!API_BASE) return null;
  if (bypassCache) {
    return apiFetch<Record<string, unknown>>(
      `/api/public/bootstrap?_ts=${Date.now()}`,
      { cache: 'no-store' },
      7000
    );
  }
  return apiFetch<Record<string, unknown>>(
    '/api/public/bootstrap',
    { cache: 'default' },
    7000
  );
}

export async function loginWithGoogle(
  credential: string,
  websiteUrl = ''
): Promise<{ user: AdminUser }> {
  return apiFetch<{ user: AdminUser }>('/api/auth/google', {
    method: 'POST',
    body: JSON.stringify({ credential, website_url: websiteUrl }),
  });
}

export async function logoutAdmin(): Promise<void> {
  await apiFetch('/api/auth/logout', { method: 'POST' });
}

export async function fetchAdminMe(): Promise<{ user: AdminUser }> {
  if (!API_BASE) {
    throw new Error('VITE_API_BASE_URL is not configured.');
  }
  return apiFetch<{ user: AdminUser }>('/api/auth/me', {}, 7000);
}

export async function fetchAdminDashboard(): Promise<DashboardPayload> {
  return apiFetch<DashboardPayload>('/api/admin/dashboard');
}

export async function fetchUsageStats(): Promise<UsageStatsPayload> {
  return apiFetch<UsageStatsPayload>('/api/admin/usage');
}

export async function listAdminEntity<T = Record<string, unknown>>(
  entity: string
): Promise<{ items: T[] }> {
  return apiFetch<{ items: T[] }>(`/api/admin/content/${entity}`);
}

export async function upsertAdminEntity<T = Record<string, unknown>>(
  entity: string,
  id: string | null,
  payload: Record<string, unknown>
): Promise<{ item: T }> {
  return apiFetch<{ item: T }>(
    id ? `/api/admin/content/${entity}/${id}` : `/api/admin/content/${entity}`,
    {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export async function triggerWorkflowAction(
  entity: string,
  id: string,
  action: 'publish' | 'unpublish' | 'archive' | 'restore'
): Promise<{ item: Record<string, unknown> }> {
  return apiFetch<{ item: Record<string, unknown> }>(
    `/api/admin/content/${entity}/${id}/${action}`,
    { method: 'POST' }
  );
}

export async function deleteAdminEntity(
  entity: string,
  id: string
): Promise<{ ok: boolean; id: string }> {
  return apiFetch<{ ok: boolean; id: string }>(
    `/api/admin/content/${entity}/${id}`,
    { method: 'DELETE' }
  );
}

export async function getSingletonAdmin(
  name: 'settings' | 'homepage' | 'contact'
): Promise<{ item: Record<string, unknown> }> {
  return apiFetch<{ item: Record<string, unknown> }>(`/api/admin/${name}`);
}

export async function updateSingletonAdmin(
  name: 'settings' | 'homepage' | 'contact',
  payload: Record<string, unknown>
): Promise<{ item: Record<string, unknown> }> {
  return apiFetch<{ item: Record<string, unknown> }>(`/api/admin/${name}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function listMediaAdmin(): Promise<{ items: Array<Record<string, unknown>> }> {
  return apiFetch<{ items: Array<Record<string, unknown>> }>('/api/admin/media');
}

export async function uploadMediaAdmin(
  file: File,
  folder: string,
  altText: string,
  caption: string
): Promise<{ item: Record<string, unknown> }> {
  const form = new FormData();
  form.append('file', file);
  form.append('folder', folder);
  form.append('alt_text', altText);
  form.append('caption', caption);
  return apiFetch<{ item: Record<string, unknown> }>('/api/admin/media/upload', {
    method: 'POST',
    body: form,
  });
}

export async function updateMediaMetaAdmin(
  id: string,
  payload: { alt_text?: string; caption?: string; filename?: string }
): Promise<void> {
  await apiFetch(`/api/admin/media/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteMediaAdmin(id: string): Promise<void> {
  await apiFetch(`/api/admin/media/${id}`, { method: 'DELETE' });
}

export async function importPublicationsCsv(
  rows: Array<Record<string, unknown>>
): Promise<{ imported: number; skipped: number }> {
  return apiFetch<{ imported: number; skipped: number }>('/api/admin/publications/import-csv', {
    method: 'POST',
    body: JSON.stringify({ rows }),
  });
}

export async function fetchAuditLogs(): Promise<{ items: Array<Record<string, unknown>> }> {
  return apiFetch<{ items: Array<Record<string, unknown>> }>('/api/admin/audit-logs');
}

export async function listAdminUsers(): Promise<{ items: Array<Record<string, unknown>> }> {
  return apiFetch<{ items: Array<Record<string, unknown>> }>('/api/admin/users');
}

export async function createAdminUser(payload: {
  email: string;
  name: string;
  role: 'ADMIN' | 'EDITOR';
}): Promise<void> {
  await apiFetch('/api/admin/users', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateAdminUser(
  id: string,
  payload: { role?: 'ADMIN' | 'EDITOR'; is_active?: number }
): Promise<void> {
  await apiFetch(`/api/admin/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
}

export async function fetchRevisions(
  entityType: string,
  entityId: string
): Promise<{ items: Array<Record<string, unknown>> }> {
  return apiFetch<{ items: Array<Record<string, unknown>> }>(
    `/api/admin/revisions/${entityType}/${entityId}`
  );
}

export interface ScholarSyncResponse {
  ok: boolean;
  syncedAt: string;
  authorId: string;
  totalPublications: number;
  citationsAll: number;
  citationsSince2021: number;
  hIndexAll: number;
  hIndexSince2021: number;
  i10IndexAll: number;
  i10IndexSince2021: number;
  updatedPublicationRows: number;
}

export async function syncGoogleScholar(): Promise<ScholarSyncResponse> {
  return apiFetch<ScholarSyncResponse>('/api/admin/scholar/sync', {
    method: 'POST',
  });
}
