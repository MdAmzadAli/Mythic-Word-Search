-- Human-readable CURRENT-STATE reference only — Wrangler applies /migrations/, not this file.
-- Table list and column shapes taken directly from blueprint.md §10.3.

-- One row per board. NOTE this is deliberately separate from games/word-search/config/boards.ts:
-- boards.ts holds STATIC UI identity (name, vibe hint, accent CSS var, animation/sound keys) baked
-- in at build time. This table exists for two reasons TS config can't cover: (1) it's the FK target
-- for word_search_puzzles/word_search_creatures below — a DB foreign key needs a DB-side row to
-- point at, not a TS export; (2) active_category ROTATES WEEKLY per blueprint.md §4 ("Categories
-- can rotate weekly per board") — that's mutable runtime state the puzzle-gen cron updates, which a
-- build-time TS file can't hold. `slug` here must always match a slug in boards.ts; nothing enforces
-- that automatically yet (see PROGRESS.md / PROJECT_TODO.md).
CREATE TABLE word_search_boards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  theme_hint TEXT NOT NULL,
  active_category TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- One row per day per board — the actual puzzle content. tier_thresholds is JSON, matching
-- lib/scoring.ts's TierThreshold[] shape exactly, e.g. [{"tierId":"legendary","maxTimeSec":60}, ...]
-- — open-ended by design (blueprint.md §7.1: "tiers are data-driven, not hardcoded"), so adding a
-- tier needs no migration here.
CREATE TABLE word_search_puzzles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  board_id INTEGER NOT NULL REFERENCES word_search_boards(id),
  date TEXT NOT NULL,                  -- "YYYY-MM-DD", UTC (blueprint.md §15)
  creature_id INTEGER NOT NULL REFERENCES word_search_creatures(id),
  grid_data TEXT NOT NULL,             -- JSON — lib/grid.ts's GeneratedGrid shape
  word_list TEXT NOT NULL,             -- JSON string[]
  tier_thresholds TEXT NOT NULL,       -- JSON TierThreshold[]
  golden_word TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (board_id, date)              -- exactly one puzzle per board per day
);

CREATE INDEX idx_word_search_puzzles_board_date ON word_search_puzzles (board_id, date);

-- One row per creature.
CREATE TABLE word_search_creatures (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  board_id INTEGER NOT NULL REFERENCES word_search_boards(id),
  base_silhouette_asset_url TEXT NOT NULL
);

-- One row per creature per tier — replaces fixed tier_overlay_*_url columns so adding/removing a
-- tier never requires a schema migration (blueprint.md §7.1). tier_id is a free-text match against
-- games/word-search/config/tiers.ts `id` — deliberately NOT an FK, since tiers are TS-config-owned,
-- not a DB table, by design.
CREATE TABLE word_search_creature_tier_assets (
  creature_id INTEGER NOT NULL REFERENCES word_search_creatures(id),
  tier_id TEXT NOT NULL,
  asset_url TEXT NOT NULL,
  PRIMARY KEY (creature_id, tier_id)
);

-- One row per user per puzzle completion — HIGH WRITE, kept lean per blueprint.md §10.3.
CREATE TABLE word_search_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL REFERENCES users(id),
  puzzle_id INTEGER NOT NULL REFERENCES word_search_puzzles(id),
  time_taken_sec INTEGER NOT NULL,
  mistakes INTEGER NOT NULL DEFAULT 0,
  golden_word_found INTEGER NOT NULL DEFAULT 0,  -- SQLite boolean convention: 0/1
  hint_used INTEGER NOT NULL DEFAULT 0,
  tier_awarded TEXT NOT NULL,           -- matches tiers.ts `id`
  completed_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_word_search_results_user ON word_search_results (user_id);
CREATE INDEX idx_word_search_results_puzzle ON word_search_results (puzzle_id);

-- One row per user per board — streak tracking.
CREATE TABLE word_search_streaks (
  user_id TEXT NOT NULL REFERENCES users(id),
  board_id INTEGER NOT NULL REFERENCES word_search_boards(id),
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_played_date TEXT,                -- "YYYY-MM-DD" UTC, null until first play
  PRIMARY KEY (user_id, board_id)
);