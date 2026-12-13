import type { AuthUser, Env } from '../env';
import { errorResponse, jsonResponse, recordAudit } from '../utils';

interface SerpApiCitedByRow {
  citations?: { all?: number; [key: string]: number | undefined };
  h_index?: { all?: number; [key: string]: number | undefined };
  i10_index?: { all?: number; [key: string]: number | undefined };
}

interface SerpApiArticle {
  title?: string;
  cited_by?: { value?: number | null };
}

interface SerpApiAuthorResponse {
  cited_by?: {
    table?: SerpApiCitedByRow[];
  };
  articles?: SerpApiArticle[];
  error?: string;
}

export interface ScholarSyncResult {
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

function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function extractSinceValue(
  obj: { all?: number; [key: string]: number | undefined } | undefined,
  fallback: number
): number {
  if (!obj) return fallback;
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith('since_') && typeof value === 'number') {
      return value;
    }
  }
  return fallback;
}

function extractAuthorId(scholarUrl: string | null | undefined): string | null {
  if (!scholarUrl) return null;
  try {
    const parsed = new URL(scholarUrl);
    return parsed.searchParams.get('user');
  } catch {
    return null;
  }
}

export async function syncGoogleScholarMetrics(
  env: Env,
  actor?: AuthUser
): Promise<ScholarSyncResult> {
  if (!env.SERPAPI_KEY) {
    throw new Error('SERPAPI_KEY is not configured in Cloudflare Worker secrets.');
  }

  const settingsRow = await env.DB.prepare(
    'SELECT google_scholar_url, scholar_metrics_json FROM site_settings WHERE id = ?'
  )
    .bind('default')
    .first<{ google_scholar_url?: string; scholar_metrics_json?: string }>();

  const authorId =
    env.GOOGLE_SCHOLAR_AUTHOR_ID?.trim() ||
    extractAuthorId(settingsRow?.google_scholar_url) ||
    'plnN8WAAAAAJ';

  if (!/^[a-zA-Z0-9_-]{6,32}$/.test(authorId)) {
    throw new Error('Invalid Google Scholar author ID format.');
  }

  const apiUrl = new URL('https://serpapi.com/search.json');
  apiUrl.searchParams.set('engine', 'google_scholar_author');
  apiUrl.searchParams.set('author_id', authorId);
  apiUrl.searchParams.set('hl', 'en');
  apiUrl.searchParams.set('num', '100');
  apiUrl.searchParams.set('api_key', env.SERPAPI_KEY);

  const res = await fetch(apiUrl.toString(), {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`SerpApi request failed with HTTP ${res.status}`);
  }

  const payload = (await res.json()) as SerpApiAuthorResponse;
  if (payload.error) {
    throw new Error(`SerpApi error: ${payload.error}`);
  }

  const table = payload.cited_by?.table || [];
  const citationsRow = table.find((r) => r.citations)?.citations;
  const hIndexRow = table.find((r) => r.h_index)?.h_index;
  const i10IndexRow = table.find((r) => r.i10_index)?.i10_index;

  let prevMetrics: Record<string, unknown> = {};
  if (settingsRow?.scholar_metrics_json) {
    try {
      prevMetrics = JSON.parse(settingsRow.scholar_metrics_json) as Record<string, unknown>;
    } catch {
      prevMetrics = {};
    }
  }

  const articles = payload.articles || [];
  const citationsAll = citationsRow?.all ?? Number(prevMetrics.citationsAll || 0);
  const citationsSince2021 = extractSinceValue(
    citationsRow,
    Number(prevMetrics.citationsSince2021 || 0)
  );
  const hIndexAll = hIndexRow?.all ?? Number(prevMetrics.hIndexAll || 0);
  const hIndexSince2021 = extractSinceValue(
    hIndexRow,
    Number(prevMetrics.hIndexSince2021 || 0)
  );
  const i10IndexAll = i10IndexRow?.all ?? Number(prevMetrics.i10IndexAll || 0);
  const i10IndexSince2021 = extractSinceValue(
    i10IndexRow,
    Number(prevMetrics.i10IndexSince2021 || 0)
  );

  // Sync individual publication citation counts where titles match
  let updatedPublicationRows = 0;
  if (articles.length > 0) {
    const dbPubs = await env.DB.prepare(
      'SELECT id, title, citations FROM publications'
    ).all<{ id: string; title: string; citations: number }>();

    const articleMap = new Map<string, number>();
    for (const art of articles) {
      if (art.title && typeof art.cited_by?.value === 'number') {
        articleMap.set(normalizeTitle(art.title), art.cited_by.value);
      }
    }

    const statements = [];
    for (const pub of dbPubs.results || []) {
      const liveCitations = articleMap.get(normalizeTitle(pub.title));
      if (typeof liveCitations === 'number' && liveCitations !== pub.citations) {
        statements.push(
          env.DB.prepare(
            "UPDATE publications SET citations = ?, updated_at = datetime('now'), updated_by = ? WHERE id = ?"
          ).bind(liveCitations, actor?.email || 'scholar-cron', pub.id)
        );
      }
    }

    if (statements.length > 0) {
      await env.DB.batch(statements);
      updatedPublicationRows = statements.length;
    }
  }

  const pubCountRow = await env.DB.prepare(
    "SELECT COUNT(*) AS cnt FROM publications WHERE status = 'published'"
  ).first<{ cnt: number }>();

  const totalPublications = Math.max(articles.length, Number(pubCountRow?.cnt || 0));
  const syncedAt = new Date().toISOString();
  const formattedDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const nextScholarMetrics = {
    totalPublications,
    citationsAll,
    citationsSince2021,
    hIndexAll,
    hIndexSince2021,
    i10IndexAll,
    i10IndexSince2021,
    sourceName: 'Google Scholar (Auto-synced)',
    lastUpdated: `${formattedDate} (UTC)`,
  };

  await env.DB.prepare(
    "UPDATE site_settings SET scholar_metrics_json = ?, updated_at = datetime('now'), updated_by = ? WHERE id = 'default'"
  )
    .bind(JSON.stringify(nextScholarMetrics), actor?.email || 'scholar-cron')
    .run();

  // Also keep Homepage "Google Scholar" hero metric card in sync
  const homepageRow = await env.DB.prepare(
    "SELECT metrics_json FROM homepage_content WHERE id = 'default'"
  ).first<{ metrics_json?: string }>();

  if (homepageRow?.metrics_json) {
    try {
      const metrics = JSON.parse(homepageRow.metrics_json) as Array<{
        value: string;
        label: string;
        detail: string;
      }>;
      const updatedMetrics = metrics.map((m) =>
        m.label.toLowerCase().includes('scholar')
          ? {
              ...m,
              value: `${totalPublications} Papers`,
              detail: `${citationsAll} Citations · h-index ${hIndexAll}`,
            }
          : m
      );
      await env.DB.prepare(
        "UPDATE homepage_content SET metrics_json = ?, updated_at = datetime('now'), updated_by = ? WHERE id = 'default'"
      )
        .bind(JSON.stringify(updatedMetrics), actor?.email || 'scholar-cron')
        .run();
    } catch {
      // Ignore malformed homepage metrics JSON
    }
  }

  if (actor) {
    await recordAudit(env.DB, actor, 'SCHOLAR_SYNC', 'site_settings', 'default', {
      totalPublications,
      citationsAll,
      hIndexAll,
      updatedPublicationRows,
    });
  }

  return {
    syncedAt,
    authorId,
    totalPublications,
    citationsAll,
    citationsSince2021,
    hIndexAll,
    hIndexSince2021,
    i10IndexAll,
    i10IndexSince2021,
    updatedPublicationRows,
  };
}

export async function handleScholarSync(
  user: AuthUser,
  env: Env,
  corsHeaders: Record<string, string>
): Promise<Response> {
  try {
    // 5-minute cooldown guard to prevent accidental SerpApi quota exhaustion
    const lastSync = await env.DB.prepare(
      "SELECT created_at FROM audit_logs WHERE action = 'SCHOLAR_SYNC' ORDER BY created_at DESC LIMIT 1"
    ).first<{ created_at: string }>();

    if (lastSync?.created_at) {
      const elapsedMs = Date.now() - new Date(`${lastSync.created_at}Z`).getTime();
      if (!Number.isNaN(elapsedMs) && elapsedMs >= 0 && elapsedMs < 5 * 60 * 1000) {
        const waitSec = Math.ceil((5 * 60 * 1000 - elapsedMs) / 1000);
        return errorResponse(
          `Google Scholar was recently synced. Please wait ${waitSec}s before syncing again.`,
          429,
          corsHeaders
        );
      }
    }

    const result = await syncGoogleScholarMetrics(env, user);
    return jsonResponse({ ok: true, ...result }, 200, corsHeaders);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Google Scholar sync failed';
    return errorResponse(message, 502, corsHeaders);
  }
}
