import type { AuthUser, Env } from '../env';
import {
  ALLOWED_MEDIA_MIMES,
  errorResponse,
  isValidDoiUrl,
  jsonResponse,
  recordAudit,
  recordRevision,
  normalizeDoiUrl,
  sanitizeFilename,
} from '../utils';
import {
  ALLOWED_CONTENT_STATUSES,
  isValidEmail,
  isValidYear,
  sanitizeText,
  validateMagicBytes,
  validateSafeUrl,
} from '../security';

const ENTITY_TABLES: Record<string, string> = {
  pillars: 'research_pillars',
  methods: 'computational_methods',
  publications: 'publications',
  people: 'people',
  projects: 'projects',
  announcements: 'announcements',
  activities: 'activities',
};

const MAX_IMAGE_BYTES = 600 * 1024; // 600 KB strict cap for raster images
const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB cap for PDFs

function ensureJsonString(value: unknown, fallback = '[]'): string {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return fallback;
    try {
      JSON.parse(trimmed);
      return trimmed;
    } catch {
      return JSON.stringify([trimmed]);
    }
  }
  return JSON.stringify(value);
}

export async function handleAdminDashboard(
  env: Env,
  corsHeaders: Record<string, string>
): Promise<Response> {
  const [pubs, people, projects, pillars, publishedAnn, drafts, recentLogs] = await Promise.all([
    env.DB.prepare("SELECT COUNT(*) as c FROM publications WHERE status != 'archived'").first<{ c: number }>(),
    env.DB.prepare("SELECT COUNT(*) as c FROM people WHERE status != 'archived'").first<{ c: number }>(),
    env.DB.prepare("SELECT COUNT(*) as c FROM projects WHERE status != 'archived'").first<{ c: number }>(),
    env.DB.prepare("SELECT COUNT(*) as c FROM research_pillars WHERE status != 'archived'").first<{ c: number }>(),
    env.DB.prepare("SELECT COUNT(*) as c FROM announcements WHERE status = 'published'").first<{ c: number }>(),
    env.DB.prepare(
      `SELECT (
        (SELECT COUNT(*) FROM publications WHERE status = 'draft') +
        (SELECT COUNT(*) FROM people WHERE status = 'draft') +
        (SELECT COUNT(*) FROM projects WHERE status = 'draft') +
        (SELECT COUNT(*) FROM research_pillars WHERE status = 'draft') +
        (SELECT COUNT(*) FROM computational_methods WHERE status = 'draft') +
        (SELECT COUNT(*) FROM announcements WHERE status = 'draft')
      ) as c`
    ).first<{ c: number }>(),
    env.DB.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 12').all<Record<string, unknown>>(),
  ]);

  return jsonResponse(
    {
      stats: {
        totalPublications: pubs?.c ?? 0,
        totalTeamMembers: people?.c ?? 0,
        totalProjects: projects?.c ?? 0,
        totalPillars: pillars?.c ?? 0,
        publishedAnnouncements: publishedAnn?.c ?? 0,
        draftContent: drafts?.c ?? 0,
      },
      recentActivity: recentLogs.results || [],
    },
    200,
    corsHeaders
  );
}

export async function handleListEntity(
  entity: string,
  env: Env,
  corsHeaders: Record<string, string>
): Promise<Response> {
  const table = ENTITY_TABLES[entity];
  if (!table) return errorResponse('Unknown content entity', 404, corsHeaders);

  const orderClause =
    entity === 'publications'
      ? 'ORDER BY year DESC, citations DESC'
      : entity === 'announcements'
        ? 'ORDER BY created_at DESC'
        : 'ORDER BY display_order ASC, created_at DESC';

  const res = await env.DB.prepare(`SELECT * FROM ${table} ${orderClause}`).all<Record<string, unknown>>();
  return jsonResponse({ items: res.results || [] }, 200, corsHeaders);
}

export async function handleGetSingleton(
  table: 'site_settings' | 'homepage_content' | 'contact_opportunities',
  env: Env,
  corsHeaders: Record<string, string>
): Promise<Response> {
  const row = await env.DB.prepare(`SELECT * FROM ${table} WHERE id = 'default'`).first<Record<string, unknown>>();
  return jsonResponse({ item: row }, 200, corsHeaders);
}

export async function handleUpsertEntity(
  entity: string,
  id: string | null,
  body: Record<string, unknown>,
  user: AuthUser,
  env: Env,
  corsHeaders: Record<string, string>
): Promise<Response> {
  const table = ENTITY_TABLES[entity];
  if (!table) return errorResponse('Unknown content entity', 404, corsHeaders);

  if (entity === 'publications' && typeof body.doi_url === 'string') {
    body.doi_url = normalizeDoiUrl(body.doi_url);
  }

  const urlFields = [
    'doi_url',
    'scholar_url',
    'pdf_url',
    'photo_url',
    'image_url',
    'featured_image_url',
    'document_url',
    'external_url',
    'internal_route',
    'orcid_url',
    'google_scholar_url',
    'linkedin_url',
    'website_url',
  ];
  for (const field of urlFields) {
    if (body[field] && !validateSafeUrl(body[field])) {
      return errorResponse(`Unsafe or invalid URL in field "${field}".`, 400, corsHeaders);
    }
  }
  for (const textField of [
    'title',
    'full_name',
    'name',
    'role_title',
    'journal',
    'abstract',
    'short_bio',
    'research_topic',
    'summary',
    'description',
    'full_content',
    'location',
  ]) {
    if (typeof body[textField] === 'string') {
      const maxLen =
        textField === 'description' || textField === 'full_content' || textField === 'abstract'
          ? 5000
          : 500;
      body[textField] = sanitizeText(body[textField], maxLen);
    }
  }

  // Content Editor publishing guard: only ADMIN can publish or archive; editors can only save drafts
  const requestedStatus = (body.status as string) || 'draft';
  if (!ALLOWED_CONTENT_STATUSES.has(requestedStatus)) {
    return errorResponse('Invalid status. Expected draft, published, or archived.', 400, corsHeaders);
  }
  if (user.role === 'EDITOR' && requestedStatus !== 'draft') {
    return errorResponse(
      'Editors can save drafts; publishing requires Principal Investigator (ADMIN) approval.',
      403,
      corsHeaders
    );
  }

  if (entity === 'publications') {
    if (body.year !== undefined && body.year !== null && body.year !== '' && !isValidYear(body.year)) {
      return errorResponse('Invalid publication year. Expected integer between 1950 and 2100.', 400, corsHeaders);
    }
    if (body.citations !== undefined && body.citations !== null && body.citations !== '') {
      const cit = Number(body.citations);
      if (!Number.isFinite(cit) || cit < 0 || !Number.isInteger(cit)) {
        return errorResponse('Citations count must be a non-negative integer.', 400, corsHeaders);
      }
    }
  }
  if (entity === 'people' && body.email && !isValidEmail(body.email)) {
    return errorResponse('Invalid email address in team profile.', 400, corsHeaders);
  }

  const recordId = id || (body.id as string) || `${entity}-${crypto.randomUUID().slice(0, 8)}`;
  const nowIso = new Date().toISOString();
  const publishedAt = requestedStatus === 'published' ? (body.published_at as string) || nowIso : null;

  if (entity === 'publications') {
    const rawDoiUrl = typeof body.doi_url === 'string' ? body.doi_url : '';
    const doiUrl = normalizeDoiUrl(rawDoiUrl);
    if (doiUrl && !isValidDoiUrl(doiUrl)) {
      return errorResponse(
        'Invalid DOI URL format. Expected https://doi.org/10.... or leave blank.',
        400,
        corsHeaders
      );
    }
    const existing = await env.DB.prepare('SELECT * FROM publications WHERE id = ?').bind(recordId).first();
    if (existing) {
      await recordRevision(env.DB, 'publications', recordId, existing, user.email, 'Updated publication');
      await env.DB.prepare(
        `UPDATE publications SET
          title = ?, authors_json = ?, journal = ?, year = ?, volume = ?, issue = ?,
          page_range = ?, doi_url = ?, scholar_url = ?, abstract = ?, publication_type = ?,
          category = ?, related_pillar_id = ?, citations = ?, impact_factor = ?,
          subject_area = ?, featured_area = ?, is_featured = ?, pdf_url = ?,
          status = ?, published_at = COALESCE(?, published_at), updated_by = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(
          String(body.title || ''),
          ensureJsonString(body.authors_json ?? body.authors, '[]'),
          String(body.journal || ''),
          body.year ? Number(body.year) : null,
          body.volume || null,
          body.issue || null,
          body.page_range || null,
          doiUrl || null,
          String(body.scholar_url || ''),
          body.abstract || null,
          String(body.publication_type || 'Journal Article'),
          String(body.category || 'biophysics'),
          body.related_pillar_id || null,
          Number(body.citations || 0),
          body.impact_factor || null,
          body.subject_area || null,
          body.featured_area || null,
          body.is_featured ? 1 : 0,
          body.pdf_url || null,
          requestedStatus,
          publishedAt,
          user.email,
          nowIso,
          recordId
        )
        .run();
    } else {
      await env.DB.prepare(
        `INSERT INTO publications (
          id, title, authors_json, journal, year, volume, issue, page_range, doi_url, scholar_url,
          abstract, publication_type, category, related_pillar_id, citations, impact_factor,
          subject_area, featured_area, is_featured, pdf_url, status, published_at, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          recordId,
          String(body.title || ''),
          ensureJsonString(body.authors_json ?? body.authors, '[]'),
          String(body.journal || ''),
          body.year ? Number(body.year) : null,
          body.volume || null,
          body.issue || null,
          body.page_range || null,
          doiUrl || null,
          String(body.scholar_url || ''),
          body.abstract || null,
          String(body.publication_type || 'Journal Article'),
          String(body.category || 'biophysics'),
          body.related_pillar_id || null,
          Number(body.citations || 0),
          body.impact_factor || null,
          body.subject_area || null,
          body.featured_area || null,
          body.is_featured ? 1 : 0,
          body.pdf_url || null,
          requestedStatus,
          publishedAt,
          user.email
        )
        .run();
    }

    if (body.show_in_notifications !== undefined) {
      const notifId = `pub-notif-${recordId}`;
      if (body.show_in_notifications && requestedStatus === 'published') {
        let authorsText = '';
        try {
          const parsedAuthors =
            typeof body.authors_json === 'string'
              ? JSON.parse(body.authors_json)
              : body.authors_json;
          if (Array.isArray(parsedAuthors)) {
            authorsText = parsedAuthors.map((a) => String(a).trim()).filter(Boolean).join(', ');
          }
        } catch {
          // Ignore malformed authors_json
        }
        const summaryParts = [
          authorsText,
          String(body.journal || '').trim(),
          body.year ? `(${body.year})` : '',
        ].filter(Boolean);
        const notifSummary = summaryParts.join(' · ') || 'New research publication released.';
        const notifUrl = (body.doi_url as string) || (body.scholar_url as string) || null;

        await env.DB.prepare(
          `INSERT INTO announcements (
            id, title, summary, category, date_label, external_url, internal_route,
            author_name, is_featured, status, published_at, updated_by
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 'published', ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            title = excluded.title,
            summary = excluded.summary,
            category = excluded.category,
            date_label = excluded.date_label,
            external_url = excluded.external_url,
            internal_route = excluded.internal_route,
            is_featured = 1,
            status = 'published',
            published_at = excluded.published_at,
            updated_by = excluded.updated_by,
            updated_at = datetime('now')`
        )
          .bind(
            notifId,
            `New Publication: ${String(body.title || '')}`,
            notifSummary,
            'New Publication',
            String(body.year || new Date().getFullYear()),
            notifUrl,
            '/publications',
            user.name,
            nowIso,
            user.email
          )
          .run();
      } else {
        await env.DB.prepare('DELETE FROM announcements WHERE id = ?').bind(notifId).run();
      }
    }
  } else if (entity === 'people') {
    const existing = await env.DB.prepare('SELECT * FROM people WHERE id = ?').bind(recordId).first();
    if (existing) {
      await recordRevision(env.DB, 'people', recordId, existing, user.email, 'Updated team profile');
      await env.DB.prepare(
        `UPDATE people SET
          category = ?, full_name = ?, role_title = ?, department = ?, institution = ?,
          research_topic = ?, short_bio = ?, detailed_bio_json = ?, education_json = ?,
          experience_json = ?, research_interests_json = ?, email = ?, office_room = ?,
          lab_room = ?, orcid_url = ?, google_scholar_url = ?, linkedin_url = ?, website_url = ?,
          photo_url = ?, selected_publication_ids_json = ?, display_order = ?,
          status = ?, published_at = COALESCE(?, published_at), updated_by = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(
          String(body.category || 'PHD'),
          String(body.full_name || ''),
          String(body.role_title || ''),
          body.department || null,
          body.institution || null,
          body.research_topic || null,
          body.short_bio || null,
          JSON.stringify(body.detailed_bio_json ?? []),
          JSON.stringify(body.education_json ?? []),
          JSON.stringify(body.experience_json ?? []),
          JSON.stringify(body.research_interests_json ?? []),
          body.email || null,
          body.office_room || null,
          body.lab_room || null,
          body.orcid_url || null,
          body.google_scholar_url || null,
          body.linkedin_url || null,
          body.website_url || null,
          body.photo_url || null,
          JSON.stringify(body.selected_publication_ids_json ?? []),
          Number(body.display_order || 0),
          requestedStatus,
          publishedAt,
          user.email,
          nowIso,
          recordId
        )
        .run();
    } else {
      await env.DB.prepare(
        `INSERT INTO people (
          id, category, full_name, role_title, department, institution, research_topic, short_bio,
          detailed_bio_json, education_json, experience_json, research_interests_json, email,
          office_room, lab_room, orcid_url, google_scholar_url, linkedin_url, website_url,
          photo_url, selected_publication_ids_json, display_order, status, published_at, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          recordId,
          String(body.category || 'PHD'),
          String(body.full_name || ''),
          String(body.role_title || ''),
          body.department || null,
          body.institution || null,
          body.research_topic || null,
          body.short_bio || null,
          JSON.stringify(body.detailed_bio_json ?? []),
          JSON.stringify(body.education_json ?? []),
          JSON.stringify(body.experience_json ?? []),
          JSON.stringify(body.research_interests_json ?? []),
          body.email || null,
          body.office_room || null,
          body.lab_room || null,
          body.orcid_url || null,
          body.google_scholar_url || null,
          body.linkedin_url || null,
          body.website_url || null,
          body.photo_url || null,
          JSON.stringify(body.selected_publication_ids_json ?? []),
          Number(body.display_order || 0),
          requestedStatus,
          publishedAt,
          user.email
        )
        .run();
    }
  } else if (entity === 'projects') {
    const existing = await env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(recordId).first();
    if (existing) {
      await recordRevision(env.DB, 'projects', recordId, existing, user.email, 'Updated project');
      await env.DB.prepare(
        `UPDATE projects SET
          title = ?, pi_name = ?, agency_short = ?, agency_full = ?, amount = ?, duration = ?,
          start_date = ?, end_date = ?, project_status = ?, description = ?, related_pillar_id = ?,
          associated_members_json = ?, image_url = ?, document_url = ?, is_featured = ?,
          display_order = ?, status = ?, published_at = COALESCE(?, published_at), updated_by = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(
          String(body.title || ''),
          String(body.pi_name || 'Dr. Moumita Saharay'),
          String(body.agency_short || ''),
          String(body.agency_full || ''),
          String(body.amount || ''),
          String(body.duration || ''),
          body.start_date || null,
          body.end_date || null,
          String(body.project_status || 'Active'),
          String(body.description || ''),
          body.related_pillar_id || null,
          JSON.stringify(body.associated_members_json ?? []),
          body.image_url || null,
          body.document_url || null,
          body.is_featured ? 1 : 0,
          Number(body.display_order || 0),
          requestedStatus,
          publishedAt,
          user.email,
          nowIso,
          recordId
        )
        .run();
    } else {
      await env.DB.prepare(
        `INSERT INTO projects (
          id, title, pi_name, agency_short, agency_full, amount, duration, start_date, end_date,
          project_status, description, related_pillar_id, associated_members_json, image_url,
          document_url, is_featured, display_order, status, published_at, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          recordId,
          String(body.title || ''),
          String(body.pi_name || 'Dr. Moumita Saharay'),
          String(body.agency_short || ''),
          String(body.agency_full || ''),
          String(body.amount || ''),
          String(body.duration || ''),
          body.start_date || null,
          body.end_date || null,
          String(body.project_status || 'Active'),
          String(body.description || ''),
          body.related_pillar_id || null,
          JSON.stringify(body.associated_members_json ?? []),
          body.image_url || null,
          body.document_url || null,
          body.is_featured ? 1 : 0,
          Number(body.display_order || 0),
          requestedStatus,
          publishedAt,
          user.email
        )
        .run();
    }
  } else if (entity === 'announcements') {
    const existing = await env.DB.prepare('SELECT * FROM announcements WHERE id = ?').bind(recordId).first();
    if (existing) {
      await recordRevision(env.DB, 'announcements', recordId, existing, user.email, 'Updated announcement');
      await env.DB.prepare(
        `UPDATE announcements SET
          title = ?, summary = ?, full_content = ?, category = ?, date_label = ?,
          featured_image_url = ?, document_url = ?, external_url = ?, internal_route = ?,
          publish_date = ?, expiry_date = ?, author_name = ?, is_featured = ?,
          status = ?, published_at = COALESCE(?, published_at), updated_by = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(
          String(body.title || ''),
          String(body.summary || ''),
          body.full_content || null,
          String(body.category || 'General Laboratory News'),
          String(body.date_label || ''),
          body.featured_image_url || null,
          body.document_url || null,
          body.external_url || null,
          body.internal_route || null,
          body.publish_date || null,
          body.expiry_date || null,
          body.author_name || user.name,
          body.is_featured ? 1 : 0,
          requestedStatus,
          publishedAt,
          user.email,
          nowIso,
          recordId
        )
        .run();
    } else {
      await env.DB.prepare(
        `INSERT INTO announcements (
          id, title, summary, full_content, category, date_label, featured_image_url, document_url,
          external_url, internal_route, publish_date, expiry_date, author_name, is_featured,
          status, published_at, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          recordId,
          String(body.title || ''),
          String(body.summary || ''),
          body.full_content || null,
          String(body.category || 'General Laboratory News'),
          String(body.date_label || ''),
          body.featured_image_url || null,
          body.document_url || null,
          body.external_url || null,
          body.internal_route || null,
          body.publish_date || null,
          body.expiry_date || null,
          body.author_name || user.name,
          body.is_featured ? 1 : 0,
          requestedStatus,
          publishedAt,
          user.email
        )
        .run();
    }
  } else if (entity === 'activities') {
    const existing = await env.DB.prepare('SELECT * FROM activities WHERE id = ?').bind(recordId).first();
    if (existing) {
      await recordRevision(env.DB, 'activities', recordId, existing, user.email, 'Updated activity photo');
      await env.DB.prepare(
        `UPDATE activities SET
          title = ?, category = ?, date_label = ?, location = ?, description = ?,
          image_url = ?, is_featured = ?, display_order = ?,
          status = ?, published_at = COALESCE(?, published_at), updated_by = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(
          String(body.title || ''),
          String(body.category || 'Lab Life'),
          String(body.date_label || ''),
          body.location || null,
          String(body.description || ''),
          String(body.image_url || ''),
          body.is_featured ? 1 : 0,
          Number(body.display_order || 0),
          requestedStatus,
          publishedAt,
          user.email,
          nowIso,
          recordId
        )
        .run();
    } else {
      await env.DB.prepare(
        `INSERT INTO activities (
          id, title, category, date_label, location, description, image_url,
          is_featured, display_order, status, published_at, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          recordId,
          String(body.title || ''),
          String(body.category || 'Lab Life'),
          String(body.date_label || ''),
          body.location || null,
          String(body.description || ''),
          String(body.image_url || ''),
          body.is_featured ? 1 : 0,
          Number(body.display_order || 0),
          requestedStatus,
          publishedAt,
          user.email
        )
        .run();
    }
  } else if (entity === 'pillars') {
    const existing = await env.DB.prepare('SELECT * FROM research_pillars WHERE id = ?').bind(recordId).first();
    if (existing) {
      await recordRevision(env.DB, 'research_pillars', recordId, existing, user.email, 'Updated research pillar');
      await env.DB.prepare(
        `UPDATE research_pillars SET
          slug = ?, number = ?, title = ?, subtitle = ?, description = ?, molecule_label = ?,
          accent = ?, scientific_background = ?, conceptual_flow_json = ?,
          research_questions_json = ?, research_objectives_json = ?, computational_approaches_json = ?,
          molecular_systems_heading = ?, molecular_systems_json = ?, related_publication_ids_json = ?,
          featured_image_url = ?, seo_title = ?, seo_description = ?, display_order = ?,
          status = ?, published_at = COALESCE(?, published_at), updated_by = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(
          String(body.slug || recordId),
          String(body.number || '01'),
          String(body.title || ''),
          String(body.subtitle || ''),
          String(body.description || ''),
          String(body.molecule_label || ''),
          String(body.accent || 'secondary'),
          String(body.scientific_background || ''),
          JSON.stringify(body.conceptual_flow_json ?? null),
          JSON.stringify(body.research_questions_json ?? []),
          JSON.stringify(body.research_objectives_json ?? []),
          JSON.stringify(body.computational_approaches_json ?? []),
          String(body.molecular_systems_heading || 'Molecular Systems'),
          JSON.stringify(body.molecular_systems_json ?? []),
          JSON.stringify(body.related_publication_ids_json ?? []),
          body.featured_image_url || null,
          body.seo_title || null,
          body.seo_description || null,
          Number(body.display_order || 0),
          requestedStatus,
          publishedAt,
          user.email,
          nowIso,
          recordId
        )
        .run();
    } else {
      await env.DB.prepare(
        `INSERT INTO research_pillars (
          id, slug, number, title, subtitle, description, molecule_label, accent,
          scientific_background, conceptual_flow_json, research_questions_json,
          research_objectives_json, computational_approaches_json, molecular_systems_heading,
          molecular_systems_json, related_publication_ids_json, featured_image_url, seo_title,
          seo_description, display_order, status, published_at, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          recordId,
          String(body.slug || recordId),
          String(body.number || '01'),
          String(body.title || ''),
          String(body.subtitle || ''),
          String(body.description || ''),
          String(body.molecule_label || ''),
          String(body.accent || 'secondary'),
          String(body.scientific_background || ''),
          JSON.stringify(body.conceptual_flow_json ?? null),
          JSON.stringify(body.research_questions_json ?? []),
          JSON.stringify(body.research_objectives_json ?? []),
          JSON.stringify(body.computational_approaches_json ?? []),
          String(body.molecular_systems_heading || 'Molecular Systems'),
          JSON.stringify(body.molecular_systems_json ?? []),
          JSON.stringify(body.related_publication_ids_json ?? []),
          body.featured_image_url || null,
          body.seo_title || null,
          body.seo_description || null,
          Number(body.display_order || 0),
          requestedStatus,
          publishedAt,
          user.email
        )
        .run();
    }
  } else if (entity === 'methods') {
    const existing = await env.DB.prepare('SELECT * FROM computational_methods WHERE id = ?').bind(recordId).first();
    if (existing) {
      await recordRevision(env.DB, 'computational_methods', recordId, existing, user.email, 'Updated methodology');
      await env.DB.prepare(
        `UPDATE computational_methods SET
          name = ?, short_label = ?, introduction = ?, computational_purpose = ?,
          what_it_investigates_json = ?, verified_systems = ?, lab_relevance = ?,
          illustration_caption = ?, related_themes_json = ?, image_url = ?, display_order = ?,
          status = ?, published_at = COALESCE(?, published_at), updated_by = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(
          String(body.name || ''),
          String(body.short_label || ''),
          String(body.introduction || ''),
          String(body.computational_purpose || ''),
          JSON.stringify(body.what_it_investigates_json ?? []),
          body.verified_systems || null,
          String(body.lab_relevance || ''),
          String(body.illustration_caption || ''),
          JSON.stringify(body.related_themes_json ?? []),
          body.image_url || null,
          Number(body.display_order || 0),
          requestedStatus,
          publishedAt,
          user.email,
          nowIso,
          recordId
        )
        .run();
    } else {
      await env.DB.prepare(
        `INSERT INTO computational_methods (
          id, name, short_label, introduction, computational_purpose, what_it_investigates_json,
          verified_systems, lab_relevance, illustration_caption, related_themes_json, image_url,
          display_order, status, published_at, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          recordId,
          String(body.name || ''),
          String(body.short_label || ''),
          String(body.introduction || ''),
          String(body.computational_purpose || ''),
          JSON.stringify(body.what_it_investigates_json ?? []),
          body.verified_systems || null,
          String(body.lab_relevance || ''),
          String(body.illustration_caption || ''),
          JSON.stringify(body.related_themes_json ?? []),
          body.image_url || null,
          Number(body.display_order || 0),
          requestedStatus,
          publishedAt,
          user.email
        )
        .run();
    }
  }

  await recordAudit(env.DB, user, id ? 'UPDATE' : 'CREATE', entity, recordId, {
    status: requestedStatus,
  });

  const saved = await env.DB.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(recordId).first();
  return jsonResponse({ item: saved }, id ? 200 : 201, corsHeaders);
}

export async function handleWorkflowAction(
  entity: string,
  id: string,
  action: 'publish' | 'unpublish' | 'archive' | 'restore',
  user: AuthUser,
  env: Env,
  corsHeaders: Record<string, string>
): Promise<Response> {
  const table = ENTITY_TABLES[entity];
  if (!table) return errorResponse('Unknown content entity', 404, corsHeaders);

  if (user.role === 'EDITOR' && (action === 'publish' || action === 'archive')) {
    return errorResponse('Only Principal Investigator (ADMIN) can publish or archive content.', 403, corsHeaders);
  }

  const existing = await env.DB.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(id).first();
  if (!existing) return errorResponse('Record not found', 404, corsHeaders);

  await recordRevision(env.DB, table, id, existing, user.email, `Workflow action: ${action}`);

  const nextStatus =
    action === 'publish'
      ? 'published'
      : action === 'archive'
        ? 'archived'
        : 'draft';

  const nowIso = new Date().toISOString();
  await env.DB.prepare(
    `UPDATE ${table} SET status = ?, published_at = CASE WHEN ? = 'published' THEN ? ELSE published_at END, updated_by = ?, updated_at = ? WHERE id = ?`
  )
    .bind(nextStatus, nextStatus, nowIso, user.email, nowIso, id)
    .run();

  await recordAudit(env.DB, user, action.toUpperCase(), entity, id, { nextStatus });
  const updated = await env.DB.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(id).first();
  return jsonResponse({ item: updated }, 200, corsHeaders);
}

export async function handleDeleteEntity(
  entity: string,
  id: string,
  user: AuthUser,
  env: Env,
  corsHeaders: Record<string, string>
): Promise<Response> {
  const table = ENTITY_TABLES[entity];
  if (!table) return errorResponse('Unknown content entity', 404, corsHeaders);

  if (user.role !== 'ADMIN') {
    return errorResponse('Only Principal Investigator (ADMIN) can permanently delete records.', 403, corsHeaders);
  }

  const existing = await env.DB.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(id).first();
  if (!existing) return errorResponse('Record not found', 404, corsHeaders);

  await recordRevision(env.DB, table, id, existing, user.email, 'Deleted record permanently');
  await env.DB.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(id).run();

  if (entity === 'publications') {
    await env.DB.prepare('DELETE FROM announcements WHERE id = ?').bind(`pub-notif-${id}`).run();
  }

  await recordAudit(env.DB, user, 'DELETE', entity, id);
  return jsonResponse({ ok: true, id }, 200, corsHeaders);
}

export async function handleMediaUpload(
  request: Request,
  user: AuthUser,
  env: Env,
  corsHeaders: Record<string, string>
): Promise<Response> {
  const formData = await request.formData();
  const file = formData.get('file');
  if (!file || typeof file === 'string') {
    return errorResponse('No file provided', 400, corsHeaders);
  }

  const uploaded = file as File;
  const maxAllowed = uploaded.type === 'application/pdf' ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (uploaded.size <= 0 || uploaded.size > maxAllowed) {
    return errorResponse(
      uploaded.type === 'application/pdf'
        ? 'PDF size must be 5 MB or less.'
        : 'Image size must be 600 KB or less (compress before uploading).',
      413,
      corsHeaders
    );
  }

  const allowedExts = ALLOWED_MEDIA_MIMES[uploaded.type];
  const ext = (uploaded.name.split('.').pop() || '').toLowerCase();
  if (!allowedExts || !allowedExts.includes(ext)) {
    return errorResponse(
      `Unsupported file type (${uploaded.type || ext}). Allowed: JPEG, PNG, WebP, PDF (SVG disallowed).`,
      400,
      corsHeaders
    );
  }

  const arrayBuf = await uploaded.arrayBuffer();
  if (!validateMagicBytes(uploaded.type, new Uint8Array(arrayBuf))) {
    return errorResponse(
      'File binary header does not match declared MIME type.',
      400,
      corsHeaders
    );
  }

  const folder = sanitizeFilename(String(formData.get('folder') || 'general')) || 'general';
  const safeName = sanitizeFilename(uploaded.name) || `upload.${ext}`;
  const r2Key = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeName}`;
  const altText = sanitizeText(formData.get('alt_text') || '', 250);
  const caption = sanitizeText(formData.get('caption') || '', 500);

  const mediaId = `media-${crypto.randomUUID().slice(0, 12)}`;
  const publicUrl = `/api/media/${encodeURIComponent(r2Key)}`;
  let storedPublicUrl = publicUrl;

  if (env.MEDIA_BUCKET) {
    await env.MEDIA_BUCKET.put(r2Key, arrayBuf, {
      httpMetadata: {
        contentType: uploaded.type,
        cacheControl: 'public, max-age=31536000, immutable',
      },
    });
  } else {
    const MAX_D1_FALLBACK_BYTES = 650 * 1024;
    if (uploaded.size > MAX_D1_FALLBACK_BYTES) {
      return errorResponse(
        'R2 storage is not enabled; file size must be 650 KB or less.',
        413,
        corsHeaders
      );
    }
    const bytes = new Uint8Array(arrayBuf);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    storedPublicUrl = `data:${uploaded.type};base64,${btoa(binary)}`;
  }

  await env.DB.prepare(
    `INSERT INTO media_assets (id, r2_key, filename, mime_type, size_bytes, folder, alt_text, caption, public_url, uploaded_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      mediaId,
      r2Key,
      uploaded.name,
      uploaded.type,
      uploaded.size,
      folder,
      altText,
      caption,
      storedPublicUrl,
      user.email
    )
    .run();

  await recordAudit(env.DB, user, 'MEDIA_UPLOAD', 'media_assets', mediaId, {
    filename: uploaded.name,
    size: uploaded.size,
    folder,
  });

  const saved = await env.DB.prepare('SELECT * FROM media_assets WHERE id = ?').bind(mediaId).first();
  return jsonResponse(
    { item: saved ? { ...saved, public_url: publicUrl } : { id: mediaId, public_url: publicUrl } },
    201,
    corsHeaders
  );
}

export async function handleBackupExport(
  user: AuthUser,
  env: Env,
  corsHeaders: Record<string, string>
): Promise<Response> {
  const tables = [
    'site_settings',
    'homepage_content',
    'research_pillars',
    'computational_methods',
    'publications',
    'people',
    'projects',
    'announcements',
    'media_assets',
    'contact_opportunities',
    'content_revisions',
  ];

  const dump: Record<string, unknown[]> = {};
  for (const t of tables) {
    const res = await env.DB.prepare(`SELECT * FROM ${t}`).all<Record<string, unknown>>();
    dump[t] = res.results || [];
  }

  await recordAudit(env.DB, user, 'BACKUP_EXPORT', 'database', 'all', {
    exportedAt: new Date().toISOString(),
  });

  return new Response(
    JSON.stringify(
      {
        exported_at: new Date().toISOString(),
        exported_by: user.email,
        tables: dump,
      },
      null,
      2
    ),
    {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="mms-lab-d1-backup-${new Date().toISOString().slice(0, 10)}.json"`,
      },
    }
  );
}

export async function handleUsageStats(
  env: Env,
  corsHeaders: Record<string, string>
): Promise<Response> {
  const mediaSummary = await env.DB.prepare(
    'SELECT COUNT(*) as count, COALESCE(SUM(size_bytes), 0) as total_bytes FROM media_assets'
  ).first<{ count: number; total_bytes: number }>();

  const totalBytes = mediaSummary?.total_bytes ?? 0;
  const r2LimitBytes = 10 * 1024 * 1024 * 1024; // 10 GB free tier

  return jsonResponse(
    {
      r2: {
        objectCount: mediaSummary?.count ?? 0,
        usedBytes: totalBytes,
        limitBytes: r2LimitBytes,
        percentUsed: Number(((totalBytes / r2LimitBytes) * 100).toFixed(4)),
        alert80Percent: totalBytes >= r2LimitBytes * 0.8,
      },
      d1FreeTier: {
        storageLimitGb: 5,
        dailyReadsLimit: 5_000_000,
        dailyWritesLimit: 100_000,
      },
      workersFreeTier: {
        dailyRequestsLimit: 100_000,
      },
    },
    200,
    corsHeaders
  );
}
