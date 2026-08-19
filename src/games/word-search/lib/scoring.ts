/**
 * Tier calculation — resolves a completed puzzle's raw result into a TierId, following
 * blueprint.md §6.3's exact formula. Threshold VALUES live per-puzzle (word_search_puzzles.tier_thresholds,
 * JSON), computed server-side in workers/puzzle-gen.ts from grid size/word count — this file only
 * contains comparison logic, never a hardcoded time number.
 */

import { tiers, type TierId } from "@word-search/config/tiers";

/** Matches word_search_puzzles.tier_thresholds (JSON column) — blueprint.md §10.3. */
export interface TierThreshold {
  tierId: string;
  maxTimeSec: number;
}

export interface ScoringInput {
  timeTakenSec: number;
  /** Tracked but NOT applied to tier calculation for MVP — blueprint.md §6.3 lists mistakes as
      "optional to track for MVP; can start unused." Kept here so the field exists once it's wired up. */
  mistakes: number;
  goldenWordFound: boolean;
  /** Using a hint locks the max achievable tier to "common" — blueprint.md §6.4 (soft penalty). */
  hintUsed: boolean;
  thresholds: TierThreshold[];
}

const FALLBACK_TIER: TierId = "faded";

function thresholdFor(tierId: string, thresholds: TierThreshold[]): number | null {
  return thresholds.find((t) => t.tierId === tierId)?.maxTimeSec ?? null;
}

/**
 * Resolves the tier per blueprint.md §6.3:
 *   Legendary: time <= legendary_threshold AND golden_word_found == true
 *   Rare:      time <= rare_threshold
 *   Common:    time <= normal_threshold
 *   Faded:     time > normal_threshold (or hints used)
 */
export function calculateTier(input: ScoringInput): TierId {
  const { timeTakenSec, goldenWordFound, hintUsed, thresholds } = input;

  if (hintUsed) return "common"; // hard cap regardless of time, per §6.4

  const legendaryMax = thresholdFor("legendary", thresholds);
  const rareMax = thresholdFor("rare", thresholds);
  const commonMax = thresholdFor("common", thresholds);

  if (legendaryMax !== null && timeTakenSec <= legendaryMax && goldenWordFound) {
    return "legendary";
  }
  if (rareMax !== null && timeTakenSec <= rareMax) {
    return "rare";
  }
  if (commonMax !== null && timeTakenSec <= commonMax) {
    return "common";
  }
  return FALLBACK_TIER;
}

/** Highest-to-lowest, sourced from config/tiers.ts rank — for leaderboard sort/compare. */
export const TIER_RANK_ORDER: TierId[] = tiers
  .slice()
  .sort((a, b) => b.rank - a.rank)
  .map((t) => t.id as TierId);