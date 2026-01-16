PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;
PRAGMA cache_size = -64000;

CREATE TABLE IF NOT EXISTS enhancements (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  original_code TEXT NOT NULL,
  enhanced_code TEXT NOT NULL,
  enhancement_type TEXT NOT NULL CHECK(enhancement_type IN ('performance', 'accessibility', 'quality')),
  explanation TEXT NOT NULL,
  impact TEXT NOT NULL CHECK(impact IN ('high', 'medium', 'low')),
  complexity TEXT NOT NULL CHECK(complexity IN ('simple', 'moderate', 'complex')),
  component_name TEXT,
  component_path TEXT,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  last_accessed INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
  access_count INTEGER NOT NULL DEFAULT 1,
  metadata TEXT,
  UNIQUE(original_code, enhancement_type)
);

CREATE INDEX IF NOT EXISTS idx_enhancements_type ON enhancements(enhancement_type);
CREATE INDEX IF NOT EXISTS idx_enhancements_created ON enhancements(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enhancements_accessed ON enhancements(last_accessed DESC);
CREATE INDEX IF NOT EXISTS idx_enhancements_component ON enhancements(component_name);

CREATE TABLE IF NOT EXISTS user_preferences (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  preference_key TEXT NOT NULL UNIQUE,
  preference_value TEXT NOT NULL,
  updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

INSERT OR IGNORE INTO user_preferences (preference_key, preference_value) VALUES
  ('preferred_enhancement_types', '{"performance": 0.33, "accessibility": 0.33, "quality": 0.34}'),
  ('rejected_patterns', '[]'),
  ('component_patterns', '[]');

CREATE TABLE IF NOT EXISTS enhancement_history (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  session_id TEXT NOT NULL,
  component_hash TEXT NOT NULL,
  variations_generated INTEGER NOT NULL DEFAULT 3,
  selected_variation_id TEXT REFERENCES enhancements(id),
  generation_time_ms INTEGER,
  preview_time_ms INTEGER,
  created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_history_session ON enhancement_history(session_id);
CREATE INDEX IF NOT EXISTS idx_history_created ON enhancement_history(created_at DESC);

CREATE TABLE IF NOT EXISTS schema_version (
  version INTEGER PRIMARY KEY,
  applied_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
);

INSERT OR IGNORE INTO schema_version (version) VALUES (1);
