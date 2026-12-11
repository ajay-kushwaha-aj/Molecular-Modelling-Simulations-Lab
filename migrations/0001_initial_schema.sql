-- Migration 0001: Initial CMS Schema for Molecular Modelling & Simulations Lab (UoH)
-- Database: Cloudflare D1 (SQLite)

PRAGMA foreign_keys = ON;

-- 1. Admin Users & RBAC
CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('ADMIN', 'EDITOR')) DEFAULT 'EDITOR',
  is_active INTEGER NOT NULL DEFAULT 1,
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email);

-- 2. Auth Sessions (HttpOnly Cookie backed)
CREATE TABLE IF NOT EXISTS auth_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES admin_users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_auth_sessions_expires ON auth_sessions(expires_at);

-- 3. Website Settings (General, Branding, Navigation, SEO, Footer)
CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  lab_name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  pi_name TEXT NOT NULL,
  designation TEXT NOT NULL,
  department TEXT NOT NULL,
  school TEXT NOT NULL,
  institution TEXT NOT NULL,
  city_state_country TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  office_location TEXT NOT NULL,
  lab_location TEXT NOT NULL,
  google_scholar_url TEXT NOT NULL,
  google_maps_url TEXT NOT NULL,
  google_maps_embed_url TEXT NOT NULL,
  social_links_json TEXT NOT NULL DEFAULT '[]',
  nav_items_json TEXT NOT NULL DEFAULT '[]',
  seo_title TEXT NOT NULL,
  seo_description TEXT NOT NULL,
  footer_description TEXT NOT NULL,
  copyright_text TEXT NOT NULL,
  scholar_metrics_json TEXT NOT NULL DEFAULT '{}',
  updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 4. Homepage Content & Section Ordering
CREATE TABLE IF NOT EXISTS homepage_content (
  id TEXT PRIMARY KEY DEFAULT 'default',
  hero_badge TEXT NOT NULL,
  hero_title TEXT NOT NULL,
  hero_subtitle_accent TEXT NOT NULL,
  hero_description TEXT NOT NULL,
  primary_cta_label TEXT NOT NULL,
  primary_cta_url TEXT NOT NULL,
  secondary_cta_label TEXT NOT NULL,
  secondary_cta_url TEXT NOT NULL,
  metrics_json TEXT NOT NULL DEFAULT '[]',
  sections_config_json TEXT NOT NULL DEFAULT '[]',
  highlights_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')) DEFAULT 'published',
  published_at TEXT,
  updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 5. Research Pillars
CREATE TABLE IF NOT EXISTS research_pillars (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  number TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  description TEXT NOT NULL,
  molecule_label TEXT NOT NULL,
  accent TEXT NOT NULL DEFAULT 'secondary',
  scientific_background TEXT NOT NULL,
  conceptual_flow_json TEXT,
  research_questions_json TEXT NOT NULL DEFAULT '[]',
  research_objectives_json TEXT NOT NULL DEFAULT '[]',
  computational_approaches_json TEXT NOT NULL DEFAULT '[]',
  molecular_systems_heading TEXT NOT NULL,
  molecular_systems_json TEXT NOT NULL DEFAULT '[]',
  related_publication_ids_json TEXT NOT NULL DEFAULT '[]',
  featured_image_url TEXT,
  seo_title TEXT,
  seo_description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')) DEFAULT 'published',
  published_at TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_research_pillars_status_order ON research_pillars(status, display_order);

-- 6. Computational Methodologies
CREATE TABLE IF NOT EXISTS computational_methods (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short_label TEXT NOT NULL,
  introduction TEXT NOT NULL,
  computational_purpose TEXT NOT NULL,
  what_it_investigates_json TEXT NOT NULL DEFAULT '[]',
  verified_systems TEXT,
  lab_relevance TEXT NOT NULL,
  illustration_caption TEXT NOT NULL,
  related_themes_json TEXT NOT NULL DEFAULT '[]',
  image_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')) DEFAULT 'published',
  published_at TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_methods_status_order ON computational_methods(status, display_order);

-- 7. Publications
CREATE TABLE IF NOT EXISTS publications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  authors_json TEXT NOT NULL DEFAULT '[]',
  journal TEXT NOT NULL,
  year INTEGER,
  volume TEXT,
  issue TEXT,
  page_range TEXT,
  doi_url TEXT,
  scholar_url TEXT NOT NULL,
  abstract TEXT,
  publication_type TEXT NOT NULL DEFAULT 'Journal Article',
  category TEXT NOT NULL DEFAULT 'biophysics',
  related_pillar_id TEXT,
  citations INTEGER NOT NULL DEFAULT 0,
  impact_factor TEXT,
  subject_area TEXT,
  featured_area TEXT,
  is_featured INTEGER NOT NULL DEFAULT 0,
  pdf_url TEXT,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')) DEFAULT 'published',
  published_at TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_publications_status_year ON publications(status, year DESC);
CREATE INDEX IF NOT EXISTS idx_publications_category ON publications(category);

-- 8. People (PI, Faculty, PhD Scholars, Masters, Postdocs, Alumni)
CREATE TABLE IF NOT EXISTS people (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (
    category IN ('PI', 'FACULTY', 'POSTDOC', 'PHD', 'MASTERS', 'ASSOCIATE', 'ASSISTANT', 'ALUMNI')
  ),
  full_name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  department TEXT,
  institution TEXT,
  research_topic TEXT,
  short_bio TEXT,
  detailed_bio_json TEXT NOT NULL DEFAULT '[]',
  education_json TEXT NOT NULL DEFAULT '[]',
  experience_json TEXT NOT NULL DEFAULT '[]',
  research_interests_json TEXT NOT NULL DEFAULT '[]',
  email TEXT,
  office_room TEXT,
  lab_room TEXT,
  orcid_url TEXT,
  google_scholar_url TEXT,
  linkedin_url TEXT,
  website_url TEXT,
  photo_url TEXT,
  selected_publication_ids_json TEXT NOT NULL DEFAULT '[]',
  display_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')) DEFAULT 'published',
  published_at TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_people_status_cat_order ON people(status, category, display_order);

-- 9. Research Projects & Grants
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  pi_name TEXT NOT NULL,
  agency_short TEXT NOT NULL,
  agency_full TEXT NOT NULL,
  amount TEXT NOT NULL,
  duration TEXT NOT NULL,
  start_date TEXT,
  end_date TEXT,
  project_status TEXT NOT NULL CHECK (project_status IN ('Active', 'Completed')) DEFAULT 'Active',
  description TEXT NOT NULL,
  related_pillar_id TEXT,
  associated_members_json TEXT NOT NULL DEFAULT '[]',
  image_url TEXT,
  document_url TEXT,
  is_featured INTEGER NOT NULL DEFAULT 0,
  display_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')) DEFAULT 'published',
  published_at TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_projects_status_order ON projects(status, display_order);

-- 10. Announcements, News & Events
CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  full_content TEXT,
  category TEXT NOT NULL DEFAULT 'General Laboratory News',
  date_label TEXT NOT NULL,
  featured_image_url TEXT,
  document_url TEXT,
  external_url TEXT,
  internal_route TEXT,
  publish_date TEXT,
  expiry_date TEXT,
  author_name TEXT,
  is_featured INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')) DEFAULT 'published',
  published_at TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_announcements_status ON announcements(status, created_at DESC);

-- 11. Media Library (backed by Cloudflare R2)
CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  r2_key TEXT NOT NULL UNIQUE,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  folder TEXT NOT NULL DEFAULT 'general',
  alt_text TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  public_url TEXT NOT NULL,
  uploaded_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_media_folder ON media_assets(folder, created_at DESC);

-- 12. Contact & Opportunities Configuration
CREATE TABLE IF NOT EXISTS contact_opportunities (
  id TEXT PRIMARY KEY DEFAULT 'default',
  contact_email TEXT NOT NULL,
  office_location TEXT NOT NULL,
  lab_location TEXT NOT NULL,
  show_contact_form INTEGER NOT NULL DEFAULT 1,
  opportunity_tracks_json TEXT NOT NULL DEFAULT '[]',
  application_guidelines_json TEXT NOT NULL DEFAULT '[]',
  disclaimer_text TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')) DEFAULT 'published',
  published_at TEXT,
  updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 13. Content Revisions (Version History & Restore)
CREATE TABLE IF NOT EXISTS content_revisions (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  version_number INTEGER NOT NULL,
  snapshot_json TEXT NOT NULL,
  change_summary TEXT,
  updated_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_revisions_entity ON content_revisions(entity_type, entity_id, version_number DESC);

-- 14. Admin Audit Logs (Protected, non-public)
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_email TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id TEXT,
  details_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);
