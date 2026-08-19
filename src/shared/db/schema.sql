-- Human-readable CURRENT-STATE reference only. Wrangler never applies this file directly — it
-- applies whatever's in the flat, numbered /migrations/ directory at the project root
-- (architecture-multigame-structure.md §4). Keep this in sync by hand whenever a migration changes it.

-- Cross-game identity — the ONLY unprefixed table, per architecture doc §4
-- ("Only `users` stays unprefixed — it's genuinely cross-game").
CREATE TABLE users (
  id TEXT PRIMARY KEY,                 -- UUID, matches the client anon token (shared/lib/anon-id.ts)
  anon_token TEXT NOT NULL UNIQUE,
  display_name TEXT,                   -- optional
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_users_anon_token ON users (anon_token);