import type { AuthUser, Env } from './env';
import {
  clearSessionCookie,
  createSessionCookie,
  getAuthenticatedUser,
  isEmailAllowlisted,
  parseCookie,
  verifyGoogleIdToken,
} from './auth';
import {
  handleAdminDashboard,
  handleBackupExport,
  handleDeleteEntity,
  handleGetSingleton,
  handleListEntity,
  handleMediaUpload,
  handleUpsertEntity,
  handleUsageStats,
  handleWorkflowAction,
} from './handlers/admin';
import { handlePublicBootstrap, handleServeMedia } from './handlers/public';
import { handleScholarSync, syncGoogleScholarMetrics } from './handlers/scholarSync';
import {
  errorResponse,
  getCorsHeaders,
  isValidDoiUrl,
  jsonResponse,
  readJsonObject,
  recordAudit,
  recordRevision,
} from './utils';
import {
  ALLOWED_ADMIN_ROLES,
  ALLOWED_CONTENT_STATUSES,
  checkLoginRateLimit,
  clearLoginAttempts,
  getClientIp,
  getClientIpHash,
  isValidEmail,
  isValidYear,
  recordFailedLogin,
  recordSecurityEvent,
  sanitizeText,
  validateSafeUrl,
  verifyAllowedOrigin,
  verifyCsrfHeader,
} from './security';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const cors = getCorsHeaders(request, env);
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    const path = url.pathname;
    const isHttps = url.protocol === 'https:';
    const noStoreHeaders =
      path.startsWith('/api/auth/') || path.startsWith('/api/admin/')
        ? { ...cors, 'Cache-Control': 'no-store' }
        : cors;

    try {
      // Global body size guard
      const contentLength = Number(request.headers.get('Content-Length') || 0);
      const maxBodyBytes = path === '/api/admin/media/upload' ? 6_000_000 : 1_500_000;
      if (contentLength > maxBodyBytes) {
        return errorResponse('Payload too large', 413, noStoreHeaders);
      }

      // CSRF & Origin Guard for state-changing requests
      if (!verifyAllowedOrigin(request, env)) {
        return errorResponse('Forbidden: Cross-site request origin rejected.', 403, noStoreHeaders);
      }
      if (!verifyCsrfHeader(request)) {
        return errorResponse('Forbidden: Missing required CSRF protection header.', 403, noStoreHeaders);
      }
      // 1. Health Check (probes D1 database connectivity and R2 binding)
      if (path === '/api/health' && request.method === 'GET') {
        const startedAt = Date.now();
        let dbStatus: 'ok' | 'error' = 'ok';
        let dbLatencyMs = 0;
        try {
          await env.DB.prepare('SELECT 1').first();
          dbLatencyMs = Date.now() - startedAt;
        } catch {
          dbStatus = 'error';
          dbLatencyMs = Date.now() - startedAt;
        }
        const healthy = dbStatus === 'ok';
        return jsonResponse(
          {
            status: healthy ? 'ok' : 'degraded',
            service: 'mms-lab-cms-worker',
            environment: env.ENVIRONMENT || 'production',
            timestamp: new Date().toISOString(),
            checks: {
              database: { status: dbStatus, latencyMs: dbLatencyMs },
              mediaBucket: { configured: Boolean(env.MEDIA_BUCKET) },
            },
          },
          healthy ? 200 : 503,
          { ...cors, 'Cache-Control': 'no-store' }
        );
      }

      // 1b. Client Error Telemetry (sanitized structured logging for Cloudflare Observability)
      if (path === '/api/public/telemetry/error' && request.method === 'POST') {
        const parsedTelemetry = await readJsonObject(request);
        if (!parsedTelemetry.ok) {
          return errorResponse(parsedTelemetry.error, 400, cors);
        }
        const ipHash = await getClientIpHash(request, env.SESSION_SECRET || '');
        const message = sanitizeText(parsedTelemetry.data.message, 400);
        const source = sanitizeText(parsedTelemetry.data.source, 120);
        const route = sanitizeText(parsedTelemetry.data.route, 160);
        const context = sanitizeText(parsedTelemetry.data.context, 120);
        const stack = sanitizeText(parsedTelemetry.data.stack, 1200);

        if (!message) {
          return errorResponse('Missing error message.', 400, cors);
        }

        console.error(
          JSON.stringify({
            type: 'CLIENT_ERROR',
            environment: env.ENVIRONMENT || 'production',
            route,
            source,
            context,
            message,
            stack,
            ipHash: ipHash.slice(0, 12),
            timestamp: new Date().toISOString(),
          })
        );
        return jsonResponse({ ok: true }, 202, { ...cors, 'Cache-Control': 'no-store' });
      }

      // 2. Public Bootstrap & Media Delivery
      if (path === '/api/public/bootstrap' && request.method === 'GET') {
        return await handlePublicBootstrap(env, cors, request);
      }

      if (path.startsWith('/api/media/') && request.method === 'GET') {
        const key = decodeURIComponent(path.slice('/api/media/'.length));
        if (!key || key.includes('..')) {
          return errorResponse('Invalid media key', 400, cors);
        }
        return await handleServeMedia(key, env, cors);
      }

      // 3. Google OAuth Authentication (Rate-Limited + Honeypot Protected)
      if (path === '/api/auth/google' && request.method === 'POST') {
        if (!env.GOOGLE_CLIENT_ID) {
          return errorResponse('Authentication provider is not configured.', 500, noStoreHeaders);
        }

        const ipHash = await getClientIpHash(request, env.SESSION_SECRET || '');
        const rateStatus = await checkLoginRateLimit(env.DB, ipHash);
        if (rateStatus.blocked) {
          await recordSecurityEvent(env.DB, 'LOGIN_RATE_LIMITED', ipHash);
          return errorResponse(
            'Too many failed login attempts. Please try again in 15 minutes.',
            429,
            {
              ...noStoreHeaders,
              'Retry-After': String(rateStatus.retryAfterSeconds || 900),
            }
          );
        }

        const parsedAuthBody = await readJsonObject(request);
        if (!parsedAuthBody.ok) {
          return errorResponse(parsedAuthBody.error, 400, noStoreHeaders);
        }
        const body = parsedAuthBody.data as { credential?: string; website_url?: string };
        if (body.website_url && body.website_url.trim().length > 0) {
          await recordSecurityEvent(env.DB, 'HONEYPOT_TRIGGERED', ipHash);
          return errorResponse('Invalid login request.', 400, noStoreHeaders);
        }

        if (!body.credential) {
          await recordFailedLogin(env.DB, ipHash);
          return errorResponse('Missing Google ID token credential.', 400, noStoreHeaders);
        }

        let googlePayload;
        try {
          googlePayload = await verifyGoogleIdToken(body.credential, env.GOOGLE_CLIENT_ID);
        } catch {
          await recordFailedLogin(env.DB, ipHash);
          await recordSecurityEvent(env.DB, 'INVALID_GOOGLE_TOKEN', ipHash);
          return errorResponse('Invalid or expired Google credential.', 401, noStoreHeaders);
        }

        const email = googlePayload.email.toLowerCase();

        let userRow = await env.DB.prepare(
          'SELECT id, email, name, role, is_active FROM admin_users WHERE lower(email) = ?'
        )
          .bind(email)
          .first<{
            id: string;
            email: string;
            name: string;
            role: 'ADMIN' | 'EDITOR';
            is_active: number;
          }>();

        if (!userRow && isEmailAllowlisted(email, env)) {
          const newId = `admin-${crypto.randomUUID().slice(0, 8)}`;
          const displayName = googlePayload.name || email.split('@')[0];
          await env.DB.prepare(
            "INSERT INTO admin_users (id, email, name, role, is_active, last_login_at) VALUES (?, ?, ?, 'ADMIN', 1, datetime('now'))"
          )
            .bind(newId, email, displayName)
            .run();
          userRow = { id: newId, email, name: displayName, role: 'ADMIN', is_active: 1 };
        }

        if (!userRow || userRow.is_active !== 1) {
          await recordFailedLogin(env.DB, ipHash);
          await recordSecurityEvent(env.DB, 'UNAUTHORIZED_EMAIL', ipHash, email);
          return errorResponse(
            'Access denied: Your Google account is not on the authorized laboratory allowlist.',
            403,
            noStoreHeaders
          );
        }

        await clearLoginAttempts(env.DB, ipHash);
        await env.DB.prepare("UPDATE admin_users SET last_login_at = datetime('now') WHERE id = ?")
          .bind(userRow.id)
          .run();

        const authUser: AuthUser = {
          id: userRow.id,
          email: userRow.email,
          name: userRow.name,
          role: userRow.role,
        };

        const cookieHeader = await createSessionCookie(authUser, env, isHttps);
        await recordAudit(env.DB, authUser, 'LOGIN', 'auth', authUser.id, {
          ip: getClientIp(request),
        });

        return jsonResponse({ user: authUser }, 200, {
          ...noStoreHeaders,
          'Set-Cookie': cookieHeader,
        });
      }

      if (path === '/api/auth/logout' && request.method === 'POST') {
        const user = await getAuthenticatedUser(request, env);
        const rawCookie = parseCookie(request, 'mms_admin_session');
        if (rawCookie) {
          const sessionId = rawCookie.split('.')[0];
          await env.DB.prepare('DELETE FROM auth_sessions WHERE id = ?').bind(sessionId).run();
        }
        if (user) {
          await recordAudit(env.DB, user, 'LOGOUT', 'auth', user.id, {
            ip: getClientIp(request),
          });
        }
        return jsonResponse({ ok: true }, 200, {
          ...cors,
          'Set-Cookie': clearSessionCookie(isHttps),
        });
      }

      if (path === '/api/auth/me' && request.method === 'GET') {
        const user = await getAuthenticatedUser(request, env);
        if (!user) {
          return errorResponse('Not authenticated', 401, cors);
        }
        return jsonResponse({ user }, 200, cors);
      }

      // 4. Protected Admin API Routes
      if (path.startsWith('/api/admin/')) {
        const user = await getAuthenticatedUser(request, env);
        if (!user) {
          return errorResponse('Authentication required', 401, cors);
        }

        if (path === '/api/admin/dashboard' && request.method === 'GET') {
          return await handleAdminDashboard(env, cors);
        }

        if (path === '/api/admin/usage' && request.method === 'GET') {
          return await handleUsageStats(env, cors);
        }

        if (path === '/api/admin/scholar/sync' && request.method === 'POST') {
          return await handleScholarSync(user, env, cors);
        }

        if (path === '/api/admin/backup/export' && request.method === 'GET') {
          if (user.role !== 'ADMIN') {
            return errorResponse('Only Principal Investigator (ADMIN) can export full backups.', 403, cors);
          }
          return await handleBackupExport(user, env, cors);
        }

        if (path === '/api/admin/audit-logs' && request.method === 'GET') {
          if (user.role !== 'ADMIN') {
            return errorResponse('Only Principal Investigator (ADMIN) can view audit logs.', 403, cors);
          }
          const logs = await env.DB.prepare(
            'SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100'
          ).all();
          return jsonResponse({ items: logs.results || [] }, 200, cors);
        }

        // Admin Users RBAC
        if (path === '/api/admin/users' && request.method === 'GET') {
          if (user.role !== 'ADMIN') return errorResponse('ADMIN role required', 403, cors);
          const users = await env.DB.prepare('SELECT id, email, name, role, is_active, last_login_at, created_at FROM admin_users ORDER BY created_at ASC').all();
          return jsonResponse({ items: users.results || [] }, 200, cors);
        }

        if (path === '/api/admin/users' && request.method === 'POST') {
          if (user.role !== 'ADMIN') return errorResponse('ADMIN role required', 403, cors);
          const parsedBody = await readJsonObject(request);
          if (!parsedBody.ok) return errorResponse(parsedBody.error, 400, cors);
          const body = parsedBody.data as { email?: string; name?: string; role?: string };
          const cleanEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
          const cleanName = sanitizeText(body.name, 120);
          if (!isValidEmail(cleanEmail) || !cleanName) {
            return errorResponse('A valid email address and name are required.', 400, cors);
          }
          if (body.role !== undefined && !ALLOWED_ADMIN_ROLES.has(body.role)) {
            return errorResponse('Invalid role. Expected ADMIN or EDITOR.', 400, cors);
          }
          const id = `user-${crypto.randomUUID().slice(0, 8)}`;
          const role = body.role === 'ADMIN' ? 'ADMIN' : 'EDITOR';
          await env.DB.prepare(
            'INSERT INTO admin_users (id, email, name, role, is_active) VALUES (?, ?, ?, ?, 1)'
          )
            .bind(id, cleanEmail, cleanName, role)
            .run();
          await recordAudit(env.DB, user, 'USER_CREATE', 'admin_users', id, { email: cleanEmail, role });
          return jsonResponse({ ok: true, id }, 201, cors);
        }

        if (path.startsWith('/api/admin/users/') && request.method === 'PUT') {
          if (user.role !== 'ADMIN') return errorResponse('ADMIN role required', 403, cors);
          const targetId = path.slice('/api/admin/users/'.length);
          const parsedBody = await readJsonObject(request);
          if (!parsedBody.ok) return errorResponse(parsedBody.error, 400, cors);
          const body = parsedBody.data as { role?: string; is_active?: number };
          if (body.role !== undefined && !ALLOWED_ADMIN_ROLES.has(body.role)) {
            return errorResponse('Invalid role. Expected ADMIN or EDITOR.', 400, cors);
          }
          if (body.is_active !== undefined && body.is_active !== 0 && body.is_active !== 1) {
            return errorResponse('Invalid is_active value. Expected 0 or 1.', 400, cors);
          }
          await env.DB.prepare(
            "UPDATE admin_users SET role = COALESCE(?, role), is_active = COALESCE(?, is_active), updated_at = datetime('now') WHERE id = ?"
          )
            .bind(body.role ?? null, body.is_active ?? null, targetId)
            .run();
          await recordAudit(env.DB, user, 'USER_UPDATE', 'admin_users', targetId, body);
          return jsonResponse({ ok: true }, 200, cors);
        }

        // Site Settings
        if (path === '/api/admin/settings') {
          if (request.method === 'GET') {
            return await handleGetSingleton('site_settings', env, cors);
          }
          if (request.method === 'PUT') {
            if (user.role !== 'ADMIN') return errorResponse('ADMIN role required', 403, cors);
            const parsedBody = await readJsonObject(request);
            if (!parsedBody.ok) return errorResponse(parsedBody.error, 400, cors);
            const body = parsedBody.data;
            if (body.email && !isValidEmail(body.email)) {
              return errorResponse('Invalid email address in site settings.', 400, cors);
            }
            for (const urlField of ['google_scholar_url', 'google_maps_url', 'google_maps_embed_url']) {
              if (body[urlField] && !validateSafeUrl(body[urlField])) {
                return errorResponse(`Unsafe or invalid URL in "${urlField}".`, 400, cors);
              }
            }
            const existing = await env.DB.prepare("SELECT * FROM site_settings WHERE id = 'default'").first();
            if (existing) {
              await recordRevision(env.DB, 'site_settings', 'default', existing, user.email, 'Updated website settings');
            }
            await env.DB.prepare(
              `UPDATE site_settings SET
                lab_name = ?, short_name = ?, tagline = ?, pi_name = ?, designation = ?,
                department = ?, school = ?, institution = ?, city_state_country = ?,
                email = ?, phone = ?, office_location = ?, lab_location = ?,
                google_scholar_url = ?, google_maps_url = ?, google_maps_embed_url = ?,
                social_links_json = ?, nav_items_json = ?, seo_title = ?, seo_description = ?,
                footer_description = ?, copyright_text = ?, scholar_metrics_json = ?,
                updated_by = ?, updated_at = datetime('now')
               WHERE id = 'default'`
            )
              .bind(
                sanitizeText(body.lab_name, 200),
                sanitizeText(body.short_name, 80),
                sanitizeText(body.tagline, 300),
                sanitizeText(body.pi_name, 160),
                sanitizeText(body.designation, 200),
                sanitizeText(body.department, 200),
                sanitizeText(body.school, 200),
                sanitizeText(body.institution, 200),
                sanitizeText(body.city_state_country, 200),
                typeof body.email === 'string' ? body.email.trim() : '',
                sanitizeText(body.phone, 60),
                sanitizeText(body.office_location, 240),
                sanitizeText(body.lab_location, 240),
                String(body.google_scholar_url || '').trim(),
                String(body.google_maps_url || '').trim(),
                String(body.google_maps_embed_url || '').trim(),
                JSON.stringify(body.social_links_json ?? []),
                JSON.stringify(body.nav_items_json ?? []),
                sanitizeText(body.seo_title, 200),
                sanitizeText(body.seo_description, 500),
                sanitizeText(body.footer_description, 600),
                sanitizeText(body.copyright_text, 240),
                JSON.stringify(body.scholar_metrics_json ?? {}),
                user.email
              )
              .run();
            await recordAudit(env.DB, user, 'SETTINGS_UPDATE', 'site_settings', 'default');
            return await handleGetSingleton('site_settings', env, cors);
          }
        }

        // Homepage Content
        if (path === '/api/admin/homepage') {
          if (request.method === 'GET') {
            return await handleGetSingleton('homepage_content', env, cors);
          }
          if (request.method === 'PUT') {
            const parsedBody = await readJsonObject(request);
            if (!parsedBody.ok) return errorResponse(parsedBody.error, 400, cors);
            const body = parsedBody.data;
            const status = (body.status as string) || 'published';
            if (!ALLOWED_CONTENT_STATUSES.has(status)) {
              return errorResponse('Invalid status. Expected draft, published, or archived.', 400, cors);
            }
            for (const ctaUrl of ['primary_cta_url', 'secondary_cta_url']) {
              if (body[ctaUrl] && !validateSafeUrl(body[ctaUrl])) {
                return errorResponse(`Unsafe or invalid URL in "${ctaUrl}".`, 400, cors);
              }
            }
            if (user.role === 'EDITOR' && status === 'published') {
              return errorResponse('Editors can save drafts; publishing requires ADMIN role.', 403, cors);
            }
            const existing = await env.DB.prepare("SELECT * FROM homepage_content WHERE id = 'default'").first();
            if (existing) {
              await recordRevision(env.DB, 'homepage_content', 'default', existing, user.email, 'Updated homepage');
            }
            await env.DB.prepare(
              `UPDATE homepage_content SET
                hero_badge = ?, hero_title = ?, hero_subtitle_accent = ?, hero_description = ?,
                primary_cta_label = ?, primary_cta_url = ?, secondary_cta_label = ?, secondary_cta_url = ?,
                metrics_json = ?, sections_config_json = ?, highlights_json = ?,
                status = ?, published_at = CASE WHEN ? = 'published' THEN datetime('now') ELSE published_at END,
                updated_by = ?, updated_at = datetime('now')
               WHERE id = 'default'`
            )
              .bind(
                sanitizeText(body.hero_badge, 180),
                sanitizeText(body.hero_title, 240),
                sanitizeText(body.hero_subtitle_accent, 180),
                sanitizeText(body.hero_description, 1000),
                sanitizeText(body.primary_cta_label, 80),
                String(body.primary_cta_url || '').trim(),
                sanitizeText(body.secondary_cta_label, 80),
                String(body.secondary_cta_url || '').trim(),
                JSON.stringify(body.metrics_json ?? []),
                JSON.stringify(body.sections_config_json ?? []),
                JSON.stringify(body.highlights_json ?? []),
                status,
                status,
                user.email
              )
              .run();
            await recordAudit(env.DB, user, 'HOMEPAGE_UPDATE', 'homepage_content', 'default', { status });
            return await handleGetSingleton('homepage_content', env, cors);
          }
        }

        // Contact & Opportunities
        if (path === '/api/admin/contact') {
          if (request.method === 'GET') {
            return await handleGetSingleton('contact_opportunities', env, cors);
          }
          if (request.method === 'PUT') {
            const parsedBody = await readJsonObject(request);
            if (!parsedBody.ok) return errorResponse(parsedBody.error, 400, cors);
            const body = parsedBody.data;
            if (body.contact_email && !isValidEmail(body.contact_email)) {
              return errorResponse('Invalid contact email address.', 400, cors);
            }
            const status = String(body.status || 'published');
            if (!ALLOWED_CONTENT_STATUSES.has(status)) {
              return errorResponse('Invalid status. Expected draft, published, or archived.', 400, cors);
            }
            const existing = await env.DB.prepare("SELECT * FROM contact_opportunities WHERE id = 'default'").first();
            if (existing) {
              await recordRevision(env.DB, 'contact_opportunities', 'default', existing, user.email, 'Updated contact & opportunities');
            }
            await env.DB.prepare(
              `UPDATE contact_opportunities SET
                contact_email = ?, office_location = ?, lab_location = ?, show_contact_form = ?,
                opportunity_tracks_json = ?, application_guidelines_json = ?, disclaimer_text = ?,
                status = ?, updated_by = ?, updated_at = datetime('now')
               WHERE id = 'default'`
            )
              .bind(
                typeof body.contact_email === 'string' ? body.contact_email.trim() : '',
                sanitizeText(body.office_location, 240),
                sanitizeText(body.lab_location, 240),
                body.show_contact_form ? 1 : 0,
                JSON.stringify(body.opportunity_tracks_json ?? []),
                JSON.stringify(body.application_guidelines_json ?? []),
                sanitizeText(body.disclaimer_text, 1000),
                status,
                user.email
              )
              .run();
            await recordAudit(env.DB, user, 'CONTACT_UPDATE', 'contact_opportunities', 'default');
            return await handleGetSingleton('contact_opportunities', env, cors);
          }
        }

        // Publications CSV Export & Import
        if (path === '/api/admin/publications/export-csv' && request.method === 'GET') {
          const rows = await env.DB.prepare('SELECT * FROM publications ORDER BY year DESC').all<Record<string, unknown>>();
          const header = 'id,title,authors,journal,year,doi_url,scholar_url,publication_type,category,citations,status';
          const csvLines = (rows.results || []).map((r) => {
            const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
            return [
              esc(r.id),
              esc(r.title),
              esc(r.authors_json),
              esc(r.journal),
              esc(r.year),
              esc(r.doi_url),
              esc(r.scholar_url),
              esc(r.publication_type),
              esc(r.category),
              esc(r.citations),
              esc(r.status),
            ].join(',');
          });
          return new Response([header, ...csvLines].join('\n'), {
            status: 200,
            headers: {
              ...cors,
              'Content-Type': 'text/csv; charset=utf-8',
              'Content-Disposition': 'attachment; filename="mms-lab-publications.csv"',
            },
          });
        }

        if (path === '/api/admin/publications/import-csv' && request.method === 'POST') {
          const parsedBody = await readJsonObject(request);
          if (!parsedBody.ok) return errorResponse(parsedBody.error, 400, cors);
          const body = parsedBody.data as {
            rows?: Array<{
              title: string;
              authors: string[];
              journal: string;
              year?: number;
              doi_url?: string;
              scholar_url?: string;
              category?: string;
            }>;
          };
          if (!Array.isArray(body.rows)) {
            return errorResponse('Invalid CSV import payload: expected rows array.', 400, cors);
          }
          if (body.rows.length > 500) {
            return errorResponse('CSV import batch exceeds maximum of 500 rows.', 413, cors);
          }
          const rows = body.rows;
          let imported = 0;
          let skipped = 0;
          for (const row of rows) {
            const cleanTitle = sanitizeText(row?.title, 500);
            const cleanJournal = sanitizeText(row?.journal, 300);
            if (!cleanTitle || !cleanJournal) {
              skipped++;
              continue;
            }
            if (row.year !== undefined && !isValidYear(row.year)) {
              skipped++;
              continue;
            }
            if (row.doi_url && !isValidDoiUrl(row.doi_url)) {
              skipped++;
              continue;
            }
            if (row.scholar_url && !validateSafeUrl(row.scholar_url)) {
              skipped++;
              continue;
            }
            const existing = await env.DB.prepare('SELECT id FROM publications WHERE lower(title) = ?')
              .bind(cleanTitle.toLowerCase())
              .first();
            if (existing) {
              skipped++;
              continue;
            }
            const safeAuthors = Array.isArray(row.authors)
              ? row.authors.map((a) => sanitizeText(a, 120)).filter(Boolean).slice(0, 100)
              : [];
            const id = `pub-${crypto.randomUUID().slice(0, 8)}`;
            await env.DB.prepare(
              `INSERT INTO publications (id, title, authors_json, journal, year, doi_url, scholar_url, category, status, updated_by)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?)`
            )
              .bind(
                id,
                cleanTitle,
                JSON.stringify(safeAuthors),
                cleanJournal,
                row.year ? Number(row.year) : null,
                row.doi_url ? String(row.doi_url).trim() : null,
                row.scholar_url ? String(row.scholar_url).trim() : '',
                sanitizeText(row.category || 'biophysics', 80) || 'biophysics',
                user.email
              )
              .run();
            imported++;
          }
          await recordAudit(env.DB, user, 'CSV_IMPORT', 'publications', 'batch', { imported, skipped });
          return jsonResponse({ imported, skipped }, 200, cors);
        }

        // Media Library
        if (path === '/api/admin/media' && request.method === 'GET') {
          const rows = await env.DB.prepare('SELECT * FROM media_assets ORDER BY created_at DESC').all();
          return jsonResponse({ items: rows.results || [] }, 200, cors);
        }

        if (path === '/api/admin/media/upload' && request.method === 'POST') {
          return await handleMediaUpload(request, user, env, cors);
        }

        if (path.startsWith('/api/admin/media/') && request.method === 'PUT') {
          const mediaId = path.slice('/api/admin/media/'.length);
          const body = (await request.json()) as { alt_text?: string; caption?: string; filename?: string };
          await env.DB.prepare(
            "UPDATE media_assets SET alt_text = COALESCE(?, alt_text), caption = COALESCE(?, caption), filename = COALESCE(?, filename), updated_at = datetime('now') WHERE id = ?"
          )
            .bind(body.alt_text ?? null, body.caption ?? null, body.filename ?? null, mediaId)
            .run();
          await recordAudit(env.DB, user, 'MEDIA_UPDATE', 'media_assets', mediaId);
          return jsonResponse({ ok: true }, 200, cors);
        }

        if (path.startsWith('/api/admin/media/') && request.method === 'DELETE') {
          const mediaId = path.slice('/api/admin/media/'.length);
          const asset = await env.DB.prepare('SELECT * FROM media_assets WHERE id = ?')
            .bind(mediaId)
            .first<{ id: string; r2_key: string; public_url: string }>();
          if (!asset) return errorResponse('Media asset not found', 404, cors);

          // Check references in published records before deleting
          const refCheck = await env.DB.prepare(
            `SELECT (
              (SELECT COUNT(*) FROM people WHERE photo_url = ? AND status = 'published') +
              (SELECT COUNT(*) FROM projects WHERE (image_url = ? OR document_url = ?) AND status = 'published') +
              (SELECT COUNT(*) FROM announcements WHERE (featured_image_url = ? OR document_url = ?) AND status = 'published') +
              (SELECT COUNT(*) FROM research_pillars WHERE featured_image_url = ? AND status = 'published')
            ) as refs`
          )
            .bind(
              asset.public_url,
              asset.public_url,
              asset.public_url,
              asset.public_url,
              asset.public_url,
              asset.public_url
            )
            .first<{ refs: number }>();

          if ((refCheck?.refs ?? 0) > 0) {
            return errorResponse(
              'Cannot delete media that is currently referenced by published content. Replace or unpublish first.',
              409,
              cors
            );
          }

          if (env.MEDIA_BUCKET) {
            await env.MEDIA_BUCKET.delete(asset.r2_key);
          }
          await env.DB.prepare('DELETE FROM media_assets WHERE id = ?').bind(mediaId).run();
          await recordAudit(env.DB, user, 'MEDIA_DELETE', 'media_assets', mediaId, { key: asset.r2_key });
          return jsonResponse({ ok: true }, 200, cors);
        }

        // Revisions & Restore
        if (path.startsWith('/api/admin/revisions/') && request.method === 'GET') {
          const parts = path.slice('/api/admin/revisions/'.length).split('/');
          if (parts.length !== 2) return errorResponse('Invalid revisions path', 400, cors);
          const [entityType, entityId] = parts;
          const rows = await env.DB.prepare(
            'SELECT * FROM content_revisions WHERE entity_type = ? AND entity_id = ? ORDER BY version_number DESC LIMIT 25'
          )
            .bind(entityType, entityId)
            .all();
          return jsonResponse({ items: rows.results || [] }, 200, cors);
        }

        // Generic Content CRUD & Workflow: /api/admin/content/:entity(/:id(/:action))
        if (path.startsWith('/api/admin/content/')) {
          const segments = path.slice('/api/admin/content/'.length).split('/').filter(Boolean);
          const [entity, id, action] = segments;

          if (segments.length === 1 && request.method === 'GET') {
            return await handleListEntity(entity, env, cors);
          }
          if (segments.length === 1 && request.method === 'POST') {
            const parsedBody = await readJsonObject(request);
            if (!parsedBody.ok) return errorResponse(parsedBody.error, 400, cors);
            return await handleUpsertEntity(entity, null, parsedBody.data, user, env, cors);
          }
          if (segments.length === 2 && request.method === 'PUT') {
            const parsedBody = await readJsonObject(request);
            if (!parsedBody.ok) return errorResponse(parsedBody.error, 400, cors);
            return await handleUpsertEntity(entity, id, parsedBody.data, user, env, cors);
          }
          if (segments.length === 2 && request.method === 'DELETE') {
            return await handleDeleteEntity(entity, id, user, env, cors);
          }
          if (
            segments.length === 3 &&
            request.method === 'POST' &&
            (action === 'publish' || action === 'unpublish' || action === 'archive' || action === 'restore')
          ) {
            return await handleWorkflowAction(entity, id, action, user, env, cors);
          }
        }

        return errorResponse('Admin endpoint not found', 404, cors);
      }

      return errorResponse('Not found', 404, noStoreHeaders);
    } catch {
      return errorResponse('Internal server error', 500, noStoreHeaders);
    }
  },

  async scheduled(_controller: unknown, env: Env, ctx: { waitUntil: (p: Promise<unknown>) => void }): Promise<void> {
    ctx.waitUntil(
      syncGoogleScholarMetrics(env).catch((err) => {
        console.error('Scheduled Google Scholar sync failed:', err);
      })
    );
  },
};
