-- Flat, root-level copy — the ONLY thing `wrangler d1 migrations apply` reads (architecture-multigame-structure.md §4).
-- Sourced from src/games/word-search/db/migrations/0002_word_search_core.sql — keep both identical.

CREATE TABLE IF NOT EXISTS word_search_boards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  theme_hint TEXT NOT NULL,
  active_category TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS word_search_creatures (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  board_id INTEGER NOT NULL REFERENCES word_search_boards(id),
  base_silhouette_asset_url TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS word_search_puzzles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  board_id INTEGER NOT NULL REFERENCES word_search_boards(id),
  date TEXT NOT NULL,
  creature_id INTEGER NOT NULL REFERENCES word_search_creatures(id),
  grid_data TEXT NOT NULL,
  word_list TEXT NOT NULL,
  tier_thresholds TEXT NOT NULL,
  golden_word TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (board_id, date)
);

CREATE INDEX IF NOT EXISTS idx_word_search_puzzles_board_date ON word_search_puzzles (board_id, date);

CREATE TABLE IF NOT EXISTS word_search_creature_tier_assets (
  creature_id INTEGER NOT NULL REFERENCES word_search_creatures(id),
  tier_id TEXT NOT NULL,
  asset_url TEXT NOT NULL,
  PRIMARY KEY (creature_id, tier_id)
);

CREATE TABLE IF NOT EXISTS word_search_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL REFERENCES users(id),
  puzzle_id INTEGER NOT NULL REFERENCES word_search_puzzles(id),
  time_taken_sec INTEGER NOT NULL,
  mistakes INTEGER NOT NULL DEFAULT 0,
  golden_word_found INTEGER NOT NULL DEFAULT 0,
  hint_used INTEGER NOT NULL DEFAULT 0,
  tier_awarded TEXT NOT NULL,
  completed_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_word_search_results_user ON word_search_results (user_id);
CREATE INDEX IF NOT EXISTS idx_word_search_results_puzzle ON word_search_results (puzzle_id);

CREATE TABLE IF NOT EXISTS word_search_streaks (
  user_id TEXT NOT NULL REFERENCES users(id),
  board_id INTEGER NOT NULL REFERENCES word_search_boards(id),
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_played_date TEXT,
  PRIMARY KEY (user_id, board_id)
);

INSERT INTO word_search_boards (slug, name, theme_hint, active_category) VALUES
  ('ember-trial', 'The Ember Trial', 'Fire/heat', 'Dragons, phoenixes, fire spirits'),
  ('tidewhisper', 'Tidewhisper', 'Ocean/water', 'Sea serpents, krakens, mer-creatures'),
  ('moonlit-grove', 'Moonlit Grove', 'Forest/night', 'Forest spirits, unicorns, wisps'),
  ('starfall-ruins', 'Starfall Ruins', 'Cosmic/ancient', 'Celestial beasts, griffins, star-creatures');