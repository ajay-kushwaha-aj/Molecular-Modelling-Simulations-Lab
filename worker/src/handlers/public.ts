import type { Env } from '../env';
import { SECURITY_HEADERS, sha256Hex } from '../security';
import { errorResponse } from '../utils';

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function handlePublicBootstrap(
  env: Env,
  corsHeaders: Record<string, string>,
  request?: Request
): Promise<Response> {
  const [
    settingsRow,
    homepageRow,
    pillarsRes,
    methodsRes,
    pubsRes,
    peopleRes,
    projectsRes,
    announcementsRes,
    activitiesRes,
    contactRow,
  ] = await Promise.all([
    env.DB.prepare('SELECT * FROM site_settings WHERE id = ?').bind('default').first<Record<string, unknown>>(),
    env.DB.prepare("SELECT * FROM homepage_content WHERE id = 'default' AND status = 'published'").first<Record<string, unknown>>(),
    env.DB.prepare("SELECT * FROM research_pillars WHERE status = 'published' ORDER BY display_order ASC").all<Record<string, unknown>>(),
    env.DB.prepare("SELECT * FROM computational_methods WHERE status = 'published' ORDER BY display_order ASC").all<Record<string, unknown>>(),
    env.DB.prepare("SELECT * FROM publications WHERE status = 'published' ORDER BY COALESCE(year, 0) DESC, datetime(COALESCE(published_at, created_at)) DESC, citations DESC").all<Record<string, unknown>>(),
    env.DB.prepare("SELECT * FROM people WHERE status = 'published' ORDER BY display_order ASC, full_name ASC").all<Record<string, unknown>>(),
    env.DB.prepare("SELECT * FROM projects WHERE status = 'published' ORDER BY display_order ASC").all<Record<string, unknown>>(),
    env.DB.prepare(
      "SELECT * FROM announcements WHERE ((status = 'published' AND (publish_date IS NULL OR publish_date = '' OR datetime(publish_date) <= datetime('now'))) OR (status = 'draft' AND publish_date IS NOT NULL AND publish_date != '' AND datetime(publish_date) <= datetime('now'))) AND (expiry_date IS NULL OR expiry_date = '' OR (length(trim(expiry_date)) = 10 AND expiry_date >= date('now')) OR (length(trim(expiry_date)) > 10 AND datetime(expiry_date) > datetime('now'))) ORDER BY is_featured DESC, created_at DESC"
    ).all<Record<string, unknown>>(),
    env.DB.prepare(
      "SELECT * FROM activities WHERE status = 'published' ORDER BY is_featured DESC, display_order ASC, created_at DESC"
    )
      .all<Record<string, unknown>>()
      .catch(() => ({ results: [] })),
    env.DB.prepare("SELECT * FROM contact_opportunities WHERE id = 'default' AND status = 'published'").first<Record<string, unknown>>(),
  ]);

  const payload = {
    settings: settingsRow
      ? {
          ...settingsRow,
          social_links: safeJsonParse(settingsRow.social_links_json as string, []),
          nav_items: safeJsonParse(settingsRow.nav_items_json as string, []),
          scholar_metrics: safeJsonParse(settingsRow.scholar_metrics_json as string, {}),
        }
      : null,
    homepage: homepageRow
      ? {
          ...homepageRow,
          metrics: safeJsonParse(homepageRow.metrics_json as string, []),
          sections_config: safeJsonParse(homepageRow.sections_config_json as string, []),
          highlights: safeJsonParse(homepageRow.highlights_json as string, []),
        }
      : null,
    pillars: (pillarsRes.results || []).map((p) => ({
      ...p,
      conceptualFlow: safeJsonParse(p.conceptual_flow_json as string, undefined),
      researchQuestions: safeJsonParse(p.research_questions_json as string, []),
      researchObjectives: safeJsonParse(p.research_objectives_json as string, []),
      computationalApproaches: safeJsonParse(p.computational_approaches_json as string, []),
      molecularSystems: safeJsonParse(p.molecular_systems_json as string, []),
      relatedPublicationIds: safeJsonParse(p.related_publication_ids_json as string, []),
    })),
    methods: (methodsRes.results || []).map((m) => ({
      ...m,
      shortLabel: m.short_label,
      computationalPurpose: m.computational_purpose,
      whatItInvestigates: safeJsonParse(m.what_it_investigates_json as string, []),
      verifiedSystems: m.verified_systems,
      labRelevance: m.lab_relevance,
      illustrationCaption: m.illustration_caption,
      relatedThemes: safeJsonParse(m.related_themes_json as string, []),
    })),
    publications: (pubsRes.results || []).map((pub) => ({
      id: pub.id,
      title: pub.title,
      authors: safeJsonParse(pub.authors_json as string, []),
      journal: pub.journal,
      year: pub.year,
      volume: pub.volume,
      issue: pub.issue,
      pageRange: pub.page_range,
      doiUrl: pub.doi_url,
      scholarUrl: pub.scholar_url,
      abstract: pub.abstract,
      publicationType: pub.publication_type,
      category: pub.category,
      relatedPillarId: pub.related_pillar_id,
      citations: pub.citations,
      impactFactor: pub.impact_factor,
      subjectArea: pub.subject_area,
      featuredArea: pub.featured_area,
      isFeatured: Boolean(pub.is_featured),
      pdfUrl: pub.pdf_url,
      publishedAt: pub.published_at || pub.created_at || null,
      createdAt: pub.created_at || null,
    })),
    people: (peopleRes.results || []).map((person) => ({
      ...person,
      detailed_bio: safeJsonParse(person.detailed_bio_json as string, []),
      education: safeJsonParse(person.education_json as string, []),
      experience: safeJsonParse(person.experience_json as string, []),
      research_interests: safeJsonParse(person.research_interests_json as string, []),
      selected_publication_ids: safeJsonParse(person.selected_publication_ids_json as string, []),
    })),
    projects: (projectsRes.results || []).map((proj) => ({
      ...proj,
      agencyShort: proj.agency_short,
      agency: proj.agency_full,
      pillarId: proj.related_pillar_id,
      associated_members: safeJsonParse(proj.associated_members_json as string, []),
    })),
    announcements: announcementsRes.results || [],
    activities: (activitiesRes.results || []).map((act) => ({
      id: act.id,
      title: act.title,
      category: act.category,
      dateLabel: act.date_label,
      location: act.location || undefined,
      description: act.description,
      imageUrl: act.image_url,
      isFeatured: Boolean(act.is_featured),
    })),
    contact: contactRow
      ? {
          ...contactRow,
          opportunity_tracks: safeJsonParse(contactRow.opportunity_tracks_json as string, []),
          application_guidelines: safeJsonParse(contactRow.application_guidelines_json as string, []),
        }
      : null,
  };

  const serialized = JSON.stringify(payload);
  const hash = (await sha256Hex(serialized)).slice(0, 20);
  const etag = `"${hash}"`;
  const url = request ? new URL(request.url) : null;
  const bypassCache = Boolean(url && url.searchParams.has('_ts'));

  const cacheHeaders: Record<string, string> = bypassCache
    ? { 'Cache-Control': 'no-store, must-revalidate', ETag: etag }
    : { 'Cache-Control': 'public, max-age=30, stale-while-revalidate=300', ETag: etag };

  if (!bypassCache && request?.headers.get('If-None-Match') === etag) {
    return new Response(null, {
      status: 304,
      headers: {
        ...SECURITY_HEADERS,
        ...corsHeaders,
        ...cacheHeaders,
      },
    });
  }

  return new Response(serialized, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...SECURITY_HEADERS,
      ...corsHeaders,
      ...cacheHeaders,
    },
  });
}

export async function handleServeMedia(
  r2Key: string,
  env: Env,
  corsHeaders: Record<string, string>
): Promise<Response> {
  if (env.MEDIA_BUCKET) {
    const object = await env.MEDIA_BUCKET.get(r2Key);
    if (object) {
      const contentType = object.httpMetadata?.contentType || 'application/octet-stream';
      const headers = new Headers(corsHeaders);
      headers.set('Content-Type', contentType);
      headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      if (object.httpEtag) {
        headers.set('ETag', object.httpEtag);
      }
      headers.set('X-Content-Type-Options', 'nosniff');
      if (!contentType.includes('pdf')) {
        headers.set('Content-Security-Policy', "default-src 'none'; sandbox");
      }
      return new Response(object.body, { status: 200, headers });
    }
  }

  const row = await env.DB.prepare(
    'SELECT mime_type, public_url, filename FROM media_assets WHERE r2_key = ? LIMIT 1'
  )
    .bind(r2Key)
    .first<{ mime_type: string; public_url: string; filename: string }>();

  if (row && typeof row.public_url === 'string' && row.public_url.startsWith('data:')) {
    const commaIdx = row.public_url.indexOf(',');
    if (commaIdx > 0) {
      const base64 = row.public_url.slice(commaIdx + 1);
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      const contentType = row.mime_type || 'application/octet-stream';
      const safeFilename = (row.filename || 'attachment').replace(/["\r\n]/g, '');
      const headers = new Headers(corsHeaders);
      headers.set('Content-Type', contentType);
      headers.set('Content-Disposition', `inline; filename="${safeFilename}"`);
      headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      headers.set('X-Content-Type-Options', 'nosniff');
      if (!contentType.includes('pdf')) {
        headers.set('Content-Security-Policy', "default-src 'none'; sandbox");
      }
      return new Response(bytes, { status: 200, headers });
    }
  }

  return errorResponse('Media asset not found', 404, corsHeaders);
}
