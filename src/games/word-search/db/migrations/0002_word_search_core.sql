-- Authored source for word-search's own tables (architecture-multigame-structure.md §2/§4).
-- Assembled into the flat root /migrations/0002_word_search_core.sql that Wrangler actually applies.
-- Table shapes match ./schema.sql exactly — see that file for the full "why" comments.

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

-- Seed the 4 MVP boards so puzzles/creatures have a valid FK target from day one.
-- active_category seeded from the DEFAULT category in config/boards.ts at time of writing —
-- this is a one-time bootstrap value; puzzle-gen's weekly rotation (blueprint.md §4) is what
-- actually keeps it current after this. See PROJECT_TODO.md re: keeping slug/name in sync with boards.ts.
INSERT INTO word_search_boards (slug, name, theme_hint, active_category) VALUES
  ('ember-trial', 'The Ember Trial', 'Fire/heat', 'Dragons, phoenixes, fire spirits'),
  ('tidewhisper', 'Tidewhisper', 'Ocean/water', 'Sea serpents, krakens, mer-creatures'),
  ('moonlit-grove', 'Moonlit Grove', 'Forest/night', 'Forest spirits, unicorns, wisps'),
  ('starfall-ruins', 'Starfall Ruins', 'Cosmic/ancient', 'Celestial beasts, griffins, star-creatures');