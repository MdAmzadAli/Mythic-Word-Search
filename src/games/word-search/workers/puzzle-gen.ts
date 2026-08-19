/**
 * Daily puzzle generation. Not wired to an actual Cloudflare Cron Trigger yet (tracked below) —
 * callable on-demand instead: functions/api/word-search/puzzle.ts calls getOrCreateTodaysPuzzle()
 * and generates-on-first-request if the cron hasn't run, so the site never serves a missing puzzle.
 *
 * Uses RELATIVE imports, not the @shared/@word-search aliases — see the note in chat above this
 * batch: this file is only ever imported by functions/*.ts, bundled separately by Wrangler.
 *
 * KNOWN GAP — word banks: there is no content source yet for "which words belong to which
 * creature/category." getWordBankForCreature() below is a clearly-marked placeholder so this file
 * is runnable end-to-end. Replace once the real content model is decided (tracked below).
 */

import { generateGrid } from "../lib/grid";
import { dateKeyUTC } from "../../../shared/lib/seed";
import { boards } from "../config/boards";

export interface D1Like {
  prepare: (query: string) => {
    bind: (...args: unknown[]) => {
      first: <T = unknown>() => Promise<T | null>;
      run: () => Promise<unknown>;
      all: <T = unknown>() => Promise<{ results: T[] }>;
    };
  };
}

interface TierThreshold {
  tierId: string;
  maxTimeSec: number;
}

const GRID_SIZE = 12; // blueprint.md §6.1 MVP default

/** PLACEHOLDER — see KNOWN GAP above. Returns 8-10 words per blueprint.md §6.1. */
function getWordBankForCreature(_creatureCategory: string): string[] {
  return ["DRAGON", "EMBER", "FLAME", "SCALE", "TALON", "SPARK", "BLAZE", "ASH"]; // TODO: real word bank
}

/** blueprint.md §6.3: thresholds computed server-side as a function of word count. */
function computeTierThresholds(wordCount: number): TierThreshold[] {
  const baseline = wordCount * 12; // heuristic — tune once real playtesting data exists
  return [
    { tierId: "legendary", maxTimeSec: Math.round(baseline * 0.6) },
    { tierId: "rare", maxTimeSec: Math.round(baseline * 0.85) },
    { tierId: "common", maxTimeSec: baseline },
  ];
}

export async function getOrCreateTodaysPuzzle(db: D1Like, boardSlug: string) {
  const board = boards.find((b) => b.slug === boardSlug);
  if (!board) throw new Error(`puzzle-gen: unknown board slug "${boardSlug}"`);

  const dateKey = dateKeyUTC();

  const boardRow = await db
    .prepare("SELECT id, active_category FROM word_search_boards WHERE slug = ?")
    .bind(boardSlug)
    .first<{ id: number; active_category: string }>();
  if (!boardRow) throw new Error(`puzzle-gen: board "${boardSlug}" not seeded in DB`);

  const existing = await db
    .prepare("SELECT * FROM word_search_puzzles WHERE board_id = ? AND date = ?")
    .bind(boardRow.id, dateKey)
    .first();
  if (existing) return existing;

  // MVP: takes any creature row for this board. Full "next unseen creature" rotation logic is a
  // follow-up — tracked below.
  const creature = await db
    .prepare("SELECT id, name, category, base_silhouette_asset_url FROM word_search_creatures WHERE board_id = ? LIMIT 1")
    .bind(boardRow.id)
    .first<{ id: number; name: string; category: string; base_silhouette_asset_url: string }>();
  if (!creature) throw new Error(`puzzle-gen: no creatures seeded for board "${boardSlug}" yet`);

  const words = getWordBankForCreature(creature.category);
  const generated = generateGrid(words, GRID_SIZE, dateKey, boardSlug);
  if (generated.unplaced.length > 0) {
    throw new Error(`puzzle-gen: failed to place words: ${generated.unplaced.join(", ")}`);
  }

  const thresholds = computeTierThresholds(words.length);

  await db
    .prepare(
      `INSERT INTO word_search_puzzles
       (board_id, date, creature_id, grid_data, word_list, tier_thresholds, golden_word)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      boardRow.id,
      dateKey,
      creature.id,
      JSON.stringify(generated),
      JSON.stringify(words),
      JSON.stringify(thresholds),
      generated.goldenWord
    )
    .run();

  return db
    .prepare("SELECT * FROM word_search_puzzles WHERE board_id = ? AND date = ?")
    .bind(boardRow.id, dateKey)
    .first();
}