-- Authored source for the users table (architecture-multigame-structure.md §2/§4).
-- Assembled into the flat root /migrations/0001_users.sql that Wrangler actually applies —
-- keep both copies identical; this one is the human-owned original, root is the applied copy.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  anon_token TEXT NOT NULL UNIQUE,
  display_name TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_users_anon_token ON users (anon_token);