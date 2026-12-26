import type { AuthUser, D1Database, Env } from './env';
import { SECURITY_HEADERS } from './security';

export function getCorsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get('Origin') || '';
  const allowed = (env.ALLOWED_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const allowOrigin = allowed.includes(origin) ? origin : '';

  return {
    ...(allowOrigin ? { 'Access-Control-Allow-Origin': allowOrigin } : {}),
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    'Access-Control-Expose-Headers': 'ETag',
    Vary: 'Origin',
  };
}

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

export function errorResponse(
  message: string,
  status = 400,
  extraHeaders: Record<string, string> = {}
): Response {
  return jsonResponse({ error: message }, status, extraHeaders);
}

export async function readJsonObject(
  request: Request
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; error: string }> {
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Invalid JSON payload: expected a JSON object.' };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, error: 'Malformed JSON request body.' };
  }
}

export function normalizeDoiUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^10\.\d{4,9}\/[^\s]+$/i.test(trimmed)) {
    return `https://doi.org/${trimmed}`;
  }
  if (/^doi:\s*10\.\d{4,9}\/[^\s]+$/i.test(trimmed)) {
    return `https://doi.org/${trimmed.replace(/^doi:\s*/i, '')}`;
  }
  if (/^https?:\/\/(dx\.)?doi\.org\/10\.\d{4,9}\/[^\s]+$/i.test(trimmed)) {
    return trimmed.replace(/^http:\/\/(dx\.)?doi\.org\//i, 'https://doi.org/').replace(/^https:\/\/dx\.doi\.org\//i, 'https://doi.org/');
  }
  return trimmed;
}

export function isValidDoiUrl(doiUrl: string): boolean {
  const normalized = normalizeDoiUrl(doiUrl);
  if (!normalized) return true;
  return /^https:\/\/doi\.org\/10\.\d{4,9}\/[^\s]+$/i.test(normalized);
}

export function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export const ALLOWED_MEDIA_MIMES: Record<string, string[]> = {
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/webp': ['webp'],
  'application/pdf': ['pdf'],
};

export function sanitizeSvg(svgContent: string): string | null {
  const lower = svgContent.toLowerCase();
  if (
    lower.includes('<script') ||
    lower.includes('javascript:') ||
    /\son[a-z]+\s*=/.test(lower) ||
    lower.includes('<foreignobject')
  ) {
    return null;
  }
  return svgContent;
}

export async function recordRevision(
  db: D1Database,
  entityType: string,
  entityId: string,
  snapshot: unknown,
  updatedBy: string,
  changeSummary?: string
): Promise<void> {
  const latest = await db
    .prepare(
      'SELECT MAX(version_number) as max_ver FROM content_revisions WHERE entity_type = ? AND entity_id = ?'
    )
    .bind(entityType, entityId)
    .first<{ max_ver: number | null }>();

  const nextVersion = (latest?.max_ver ?? 0) + 1;
  const revId = crypto.randomUUID();

  await db
    .prepare(
      `INSERT INTO content_revisions (id, entity_type, entity_id, version_number, snapshot_json, change_summary, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      revId,
      entityType,
      entityId,
      nextVersion,
      JSON.stringify(snapshot),
      changeSummary || null,
      updatedBy
    )
    .run();
}

export async function recordAudit(
  db: D1Database,
  actor: Pick<AuthUser, 'email' | 'role'>,
  action: string,
  entityType?: string,
  entityId?: string,
  details?: Record<string, unknown>
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO audit_logs (id, actor_email, actor_role, action, entity_type, entity_id, details_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      crypto.randomUUID(),
      actor.email,
      actor.role,
      action,
      entityType || null,
      entityId || null,
      details ? JSON.stringify(details) : null
    )
    .run();
}
