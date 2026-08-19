/**
 * Score submission + validation — blueprint.md §10.1 anti-cheat: tier is ALWAYS computed here,
 * server-side, from the puzzle's own tier_thresholds — never trusted from the client. Relative
 * imports for the same reason as puzzle-gen.ts (see that file's header comment).
 */

import { calculateTier, type TierThreshold } from "../lib/scoring";
import { dateKeyUTC } from "../../../shared/lib/seed";
import type { D1Like } from "./puzzle-gen";

export interface SubmitResultInput {
  userId: string;
  puzzleId: number;
  boardId: number;
  timeTakenSec: number;
  mistakes: number;
  goldenWordFound: boolean;
  hintUsed: boolean;
}

export async function submitResult(db: D1Like, input: SubmitResultInput) {
  const puzzle = await db
    .prepare("SELECT tier_thresholds FROM word_search_puzzles WHERE id = ?")
    .bind(input.puzzleId)
    .first<{ tier_thresholds: string }>();
  if (!puzzle) throw new Error(`submit-result: unknown puzzle id ${input.puzzleId}`);

  const thresholds: TierThreshold[] = JSON.parse(puzzle.tier_thresholds);

  const tier = calculateTier({
    timeTakenSec: input.timeTakenSec,
    mistakes: input.mistakes,
    goldenWordFound: input.goldenWordFound,
    hintUsed: input.hintUsed,
    thresholds,
  });

  await db
    .prepare(
      `INSERT INTO word_search_results
       (user_id, puzzle_id, time_taken_sec, mistakes, golden_word_found, hint_used, tier_awarded)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      input.userId,
      input.puzzleId,
      input.timeTakenSec,
      input.mistakes,
      input.goldenWordFound ? 1 : 0,
      input.hintUsed ? 1 : 0,
      tier
    )
    .run();

  await updateStreak(db, input.userId, input.boardId);

  return { tier };
}

async function updateStreak(db: D1Like, userId: string, boardId: number) {
  const today = dateKeyUTC();
  const yesterday = dateKeyUTC(new Date(Date.now() - 86400000));

  const existing = await db
    .prepare("SELECT current_streak, longest_streak, last_played_date FROM word_search_streaks WHERE user_id = ? AND board_id = ?")
    .bind(userId, boardId)
    .first<{ current_streak: number; longest_streak: number; last_played_date: string | null }>();

  if (!existing) {
    await db
      .prepare(
        "INSERT INTO word_search_streaks (user_id, board_id, current_streak, longest_streak, last_played_date) VALUES (?, ?, 1, 1, ?)"
      )
      .bind(userId, boardId, today)
      .run();
    return;
  }

  if (existing.last_played_date === today) return; // already played today, no change

  const continuesStreak = existing.last_played_date === yesterday;
  const newCurrent = continuesStreak ? existing.current_streak + 1 : 1;
  const newLongest = Math.max(existing.longest_streak, newCurrent);

  await db
    .prepare(
      "UPDATE word_search_streaks SET current_streak = ?, longest_streak = ?, last_played_date = ? WHERE user_id = ? AND board_id = ?"
    )
    .bind(newCurrent, newLongest, today, userId, boardId)
    .run();
}