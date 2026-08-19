/**
 * Word placement/grid generation — word-search's own logic (project-constraints.md §3).
 * Deterministic: same (dateKey, boardSlug, words, size) always produces the same grid, per
 * blueprint.md §10.4. Also selects the puzzle's golden word (blueprint.md §6.1) from the same
 * rng stream, so puzzle-gen never needs a second, easy-to-desync rng call for it.
 */

import { createSeededRng, type SeededRng } from "@shared/lib/seed";

export type Direction = "E" | "W" | "N" | "S" | "NE" | "NW" | "SE" | "SW";

const DIRECTION_VECTORS: Record<Direction, [number, number]> = {
  E: [0, 1], W: [0, -1], N: [-1, 0], S: [1, 0],
  NE: [-1, 1], NW: [-1, -1], SE: [1, 1], SW: [1, -1],
};

const ALL_DIRECTIONS = Object.keys(DIRECTION_VECTORS) as Direction[];

export interface PlacedWord {
  word: string;
  row: number;
  col: number;
  direction: Direction;
}

export interface GeneratedGrid {
  size: number;
  grid: string[][];
  placements: PlacedWord[];
  /** Words that couldn't be placed after MAX_ATTEMPTS_PER_WORD retries — should be empty for a
      well-sized grid/word list; caller (puzzle-gen) should treat a non-empty array as a content bug. */
  unplaced: string[];
  /** One randomly-assigned found word, per blueprint.md §6.1 ("not visually distinct in the grid").
      Null only if every word failed to place. */
  goldenWord: string | null;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const MAX_ATTEMPTS_PER_WORD = 200;

function fitsAt(
  grid: (string | null)[][],
  word: string,
  row: number,
  col: number,
  [dr, dc]: [number, number],
  size: number
): boolean {
  const endRow = row + dr * (word.length - 1);
  const endCol = col + dc * (word.length - 1);
  if (endRow < 0 || endRow >= size || endCol < 0 || endCol >= size) return false;

  for (let i = 0; i < word.length; i++) {
    const existing = grid[row + dr * i][col + dc * i];
    if (existing !== null && existing !== word[i]) return false;
  }
  return true;
}

function place(
  grid: (string | null)[][],
  word: string,
  row: number,
  col: number,
  [dr, dc]: [number, number]
): void {
  for (let i = 0; i < word.length; i++) {
    grid[row + dr * i][col + dc * i] = word[i];
  }
}

/**
 * Generates a deterministic word-search grid for one board's daily puzzle. `words` should already
 * be uppercase, deduplicated, and pre-validated to fit within `size` by the caller (puzzle-gen
 * worker) — this function does not fetch or select words itself.
 */
export function generateGrid(
  words: string[],
  size: number,
  dateKey: string,
  boardSlug: string
): GeneratedGrid {
  const rng: SeededRng = createSeededRng(dateKey, boardSlug);
  const grid: (string | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));
  const placements: PlacedWord[] = [];
  const unplaced: string[] = [];

  // Longest words first — placing them last makes them far more likely to fail on a dense grid.
  const ordered = [...words].sort((a, b) => b.length - a.length);

  for (const rawWord of ordered) {
    const word = rawWord.toUpperCase();
    let placed = false;

    for (let attempt = 0; attempt < MAX_ATTEMPTS_PER_WORD && !placed; attempt++) {
      const direction = rng.pick(ALL_DIRECTIONS);
      const row = rng.nextInt(0, size - 1);
      const col = rng.nextInt(0, size - 1);
      const vector = DIRECTION_VECTORS[direction];

      if (fitsAt(grid, word, row, col, vector, size)) {
        place(grid, word, row, col, vector);
        placements.push({ word, row, col, direction });
        placed = true;
      }
    }

    if (!placed) unplaced.push(word);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === null) {
        grid[r][c] = rng.pick(ALPHABET);
      }
    }
  }

  const goldenWord = placements.length > 0 ? rng.pick(placements.map((p) => p.word)) : null;

  return {
    size,
    grid: grid as string[][],
    placements,
    unplaced,
    goldenWord,
  };
}