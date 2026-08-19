-- Flat, root-level copy — the ONLY thing `wrangler d1 migrations apply` reads (architecture-multigame-structure.md §4).
-- Sourced from src/shared/db/migrations/0001_users.sql — keep both identical.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  anon_token TEXT NOT NULL UNIQUE,
  display_name TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_users_anon_token ON users (anon_token);