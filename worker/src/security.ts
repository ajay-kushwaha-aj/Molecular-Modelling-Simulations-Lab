import type { D1Database, Env } from './env';

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

export const SECURITY_HEADERS: Record<string, string> = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
};

export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

export async function getClientIpHash(request: Request, secret: string): Promise<string> {
  const ip = getClientIp(request);
  return sha256Hex(`${ip}:${secret || 'mms-lab-default-salt'}`);
}

export async function timingSafeEqual(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(a)),
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i++) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

export async function recordSecurityEvent(
  db: D1Database,
  eventType: string,
  ipHash: string,
  details?: string
): Promise<void> {
  try {
    await db
      .prepare(
        'INSERT INTO security_audit_logs (id, event_type, ip_hash, details) VALUES (?, ?, ?, ?)'
      )
      .bind(crypto.randomUUID(), eventType, ipHash, details || null)
      .run();
  } catch {
    // Non-fatal if security table not yet migrated
  }
}

export async function checkLoginRateLimit(
  db: D1Database,
  ipHash: string
): Promise<{ blocked: boolean; retryAfterSeconds?: number }> {
  const row = await db
    .prepare('SELECT failed_count, first_failed_at, locked_until FROM login_attempts WHERE ip_hash = ?')
    .bind(ipHash)
    .first<{ failed_count: number; first_failed_at: string; locked_until: string | null }>();

  if (!row) return { blocked: false };

  const now = Date.now();
  if (row.locked_until) {
    const lockUntilMs = new Date(row.locked_until).getTime();
    if (lockUntilMs > now) {
      return {
        blocked: true,
        retryAfterSeconds: Math.ceil((lockUntilMs - now) / 1000),
      };
    }
    await db.prepare('DELETE FROM login_attempts WHERE ip_hash = ?').bind(ipHash).run();
    return { blocked: false };
  }

  const firstFailedMs = new Date(row.first_failed_at).getTime();
  if (now - firstFailedMs > WINDOW_MS) {
    await db.prepare('DELETE FROM login_attempts WHERE ip_hash = ?').bind(ipHash).run();
    return { blocked: false };
  }

  return { blocked: false };
}

export async function recordFailedLogin(db: D1Database, ipHash: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 350));

  const row = await db
    .prepare('SELECT failed_count, first_failed_at FROM login_attempts WHERE ip_hash = ?')
    .bind(ipHash)
    .first<{ failed_count: number; first_failed_at: string }>();

  const nowIso = new Date().toISOString();
  if (!row) {
    await db
      .prepare(
        'INSERT INTO login_attempts (ip_hash, failed_count, first_failed_at, locked_until) VALUES (?, 1, ?, NULL)'
      )
      .bind(ipHash, nowIso)
      .run();
    return;
  }

  const nextCount = row.failed_count + 1;
  const lockedUntil =
    nextCount >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCKOUT_MS).toISOString() : null;

  await db
    .prepare('UPDATE login_attempts SET failed_count = ?, locked_until = ? WHERE ip_hash = ?')
    .bind(nextCount, lockedUntil, ipHash)
    .run();
}

export async function clearLoginAttempts(db: D1Database, ipHash: string): Promise<void> {
  await db.prepare('DELETE FROM login_attempts WHERE ip_hash = ?').bind(ipHash).run();
}

export function verifyAllowedOrigin(request: Request, env: Env): boolean {
  if (request.method === 'GET' || request.method === 'HEAD' || request.method === 'OPTIONS') {
    return true;
  }

  // Defense-in-depth: reject cross-site Fetch Metadata requests immediately
  const secFetchSite = request.headers.get('Sec-Fetch-Site');
  const selfOrigin = new URL(request.url).origin;
  const allowedOrigins = new Set([
    selfOrigin,
    ...(env.ALLOWED_ORIGIN || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  ]);

  const originHeader = request.headers.get('Origin');
  if (originHeader) {
    if (!allowedOrigins.has(originHeader)) return false;
  } else {
    const refererHeader = request.headers.get('Referer');
    if (refererHeader) {
      try {
        if (!allowedOrigins.has(new URL(refererHeader).origin)) return false;
      } catch {
        return false;
      }
    } else {
      return false;
    }
  }

  if (secFetchSite === 'cross-site' && (!originHeader || !allowedOrigins.has(originHeader))) {
    return false;
  }

  return true;
}

export function verifyCsrfHeader(request: Request): boolean {
  if (request.method === 'GET' || request.method === 'HEAD' || request.method === 'OPTIONS') {
    return true;
  }
  const requestedWith = request.headers.get('X-Requested-With');
  return requestedWith === 'fetch' || requestedWith === 'XMLHttpRequest';
}

export function isValidEmail(email: unknown): boolean {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function isValidYear(year: unknown): boolean {
  if (year === null || year === undefined || year === '') return true;
  const num = Number(year);
  return Number.isInteger(num) && num >= 1950 && num <= 2100;
}

export const ALLOWED_CONTENT_STATUSES = new Set(['draft', 'published', 'archived']);
export const ALLOWED_ADMIN_ROLES = new Set(['ADMIN', 'EDITOR']);

export function sanitizeText(value: unknown, maxLength = 3000): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/<\s*(script|iframe|object|embed)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|iframe|object|embed)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .trim()
    .slice(0, maxLength);
}

export function validateSafeUrl(url: unknown): boolean {
  if (url === null || url === undefined) return true;
  const raw = String(url).trim();
  if (!raw) return true;
  if (raw.startsWith('/api/media/') || raw.startsWith('/')) return !raw.startsWith('//');
  const lower = raw.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:')
  ) {
    return false;
  }
  return lower.startsWith('https://') || lower.startsWith('http://');
}

export function validateMagicBytes(mimeType: string, bytes: Uint8Array): boolean {
  if (mimeType === 'image/jpeg') {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      bytes.length >= 4 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  if (mimeType === 'application/pdf') {
    return (
      bytes.length >= 5 &&
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46 &&
      bytes[4] === 0x2d
    );
  }
  return false;
}
