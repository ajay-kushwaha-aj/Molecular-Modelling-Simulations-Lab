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
  recordAudit,
  recordRevision,
} from './utils';
import {
  checkLoginRateLimit,
  clearLoginAttempts,
  getClientIp,
  getClientIpHash,
  recordFailedLogin,
  recordSecurityEvent,
  verifyAllowedOrigin,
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
      // 1. Health Check
      if (path === '/api/health' && request.method === 'GET') {
        return jsonResponse({ status: 'ok', service: 'mms-lab-cms-worker' }, 200, cors);
      }

      // 2. Public Bootstrap & Media Delivery
      if (path === '/api/public/bootstrap' && request.method === 'GET') {
        return await handlePublicBootstrap(env, cors);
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

        const body = (await request.json()) as { credential?: string; website_url?: string };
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
          const body = (await request.json()) as { email?: string; name?: string; role?: 'ADMIN' | 'EDITOR' };
          if (!body.email || !body.name) return errorResponse('Email and name are required', 400, cors);
          const id = `user-${crypto.randomUUID().slice(0, 8)}`;
          const role = body.role === 'ADMIN' ? 'ADMIN' : 'EDITOR';
          await env.DB.prepare(
            'INSERT INTO admin_users (id, email, name, role, is_active) VALUES (?, ?, ?, ?, 1)'
          )
            .bind(id, body.email.trim().toLowerCase(), body.name.trim(), role)
            .run();
          await recordAudit(env.DB, user, 'USER_CREATE', 'admin_users', id, { email: body.email, role });
          return jsonResponse({ ok: true, id }, 201, cors);
        }

        if (path.startsWith('/api/admin/users/') && request.method === 'PUT') {
          if (user.role !== 'ADMIN') return errorResponse('ADMIN role required', 403, cors);
          const targetId = path.slice('/api/admin/users/'.length);
          const body = (await request.json()) as { role?: 'ADMIN' | 'EDITOR'; is_active?: number };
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
            const body = (await request.json()) as Record<string, unknown>;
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
                String(body.lab_name || ''),
                String(body.short_name || ''),
                String(body.tagline || ''),
                String(body.pi_name || ''),
                String(body.designation || ''),
                String(body.department || ''),
                String(body.school || ''),
                String(body.institution || ''),
                String(body.city_state_country || ''),
                String(body.email || ''),
                String(body.phone || ''),
                String(body.office_location || ''),
                String(body.lab_location || ''),
                String(body.google_scholar_url || ''),
                String(body.google_maps_url || ''),
                String(body.google_maps_embed_url || ''),
                JSON.stringify(body.social_links_json ?? []),
                JSON.stringify(body.nav_items_json ?? []),
                String(body.seo_title || ''),
                String(body.seo_description || ''),
                String(body.footer_description || ''),
                String(body.copyright_text || ''),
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
            const body = (await request.json()) as Record<string, unknown>;
            const status = (body.status as string) || 'published';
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
                String(body.hero_badge || ''),
                String(body.hero_title || ''),
                String(body.hero_subtitle_accent || ''),
                String(body.hero_description || ''),
                String(body.primary_cta_label || ''),
                String(body.primary_cta_url || ''),
                String(body.secondary_cta_label || ''),
                String(body.secondary_cta_url || ''),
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
            const body = (await request.json()) as Record<string, unknown>;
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
                String(body.contact_email || ''),
                String(body.office_location || ''),
                String(body.lab_location || ''),
                body.show_contact_form ? 1 : 0,
                JSON.stringify(body.opportunity_tracks_json ?? []),
                JSON.stringify(body.application_guidelines_json ?? []),
                String(body.disclaimer_text || ''),
                String(body.status || 'published'),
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
          const body = (await request.json()) as {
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
          const rows = body.rows || [];
          let imported = 0;
          let skipped = 0;
          for (const row of rows) {
            if (!row.title || !row.journal) {
              skipped++;
              continue;
            }
            if (row.doi_url && !isValidDoiUrl(row.doi_url)) {
              skipped++;
              continue;
            }
            const existing = await env.DB.prepare('SELECT id FROM publications WHERE lower(title) = ?')
              .bind(row.title.trim().toLowerCase())
              .first();
            if (existing) {
              skipped++;
              continue;
            }
            const id = `pub-${crypto.randomUUID().slice(0, 8)}`;
            await env.DB.prepare(
              `INSERT INTO publications (id, title, authors_json, journal, year, doi_url, scholar_url, category, status, updated_by)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?)`
            )
              .bind(
                id,
                row.title.trim(),
                JSON.stringify(row.authors || []),
                row.journal.trim(),
                row.year || null,
                row.doi_url || null,
                row.scholar_url || '',
                row.category || 'biophysics',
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
            const body = (await request.json()) as Record<string, unknown>;
            return await handleUpsertEntity(entity, null, body, user, env, cors);
          }
          if (segments.length === 2 && request.method === 'PUT') {
            const body = (await request.json()) as Record<string, unknown>;
            return await handleUpsertEntity(entity, id, body, user, env, cors);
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
