-- Activities & Lab Gallery table for photos, events, conferences, and milestones
CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Lab Life',
  date_label TEXT NOT NULL DEFAULT '',
  location TEXT,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  is_featured INTEGER NOT NULL DEFAULT 0,
  display_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft',
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_by TEXT
);

CREATE INDEX IF NOT EXISTS idx_activities_status ON activities(status, display_order);
