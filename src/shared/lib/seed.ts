/**
 * Pure, deterministic RNG utilities — zero domain knowledge (architecture-multigame-structure.md §2:
 * "seed.ts # pure RNG, zero domain knowledge" — legitimately shared, not a speculative abstraction).
 *
 * Determinism contract: the SAME (dateKey, contextKey) pair MUST always produce the SAME sequence of
 * pseudo-random numbers, on server and client, forever — this is what makes daily puzzles reproducible
 * and debuggable (blueprint.md §10.4).
 */

/** Converts a string into a 32-bit unsigned integer hash (djb2 variant). Deterministic across platforms. */
function hashStringToSeed(input: string): number {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return hash >>> 0; // force unsigned 32-bit
}

/** mulberry32 — small, fast, deterministic PRNG. Fine for puzzle layout; NOT for anything security-sensitive. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface SeededRng {
  /** Next float in [0, 1). */
  next: () => number;
  /** Next integer in [min, max] inclusive. */
  nextInt: (min: number, max: number) => number;
  /** Fisher-Yates shuffle, returns a new array, does not mutate input. */
  shuffle: <T>(items: readonly T[]) => T[];
  /** Picks one random item from a non-empty array. */
  pick: <T>(items: readonly T[]) => T;
}

/**
 * Today's deterministic date key. UTC-based per blueprint.md §15's recommendation (fixed UTC
 * midnight reset, not local user midnight — simpler, avoids timezone edge cases).
 */
export function dateKeyUTC(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10); // "YYYY-MM-DD"
}

/**
 * Builds a SeededRng scoped to (dateKey, contextKey) — e.g. contextKey = board slug for
 * word-search, so each board gets an independent-but-reproducible daily sequence.
 */
export function createSeededRng(dateKey: string, contextKey: string): SeededRng {
  const seed = hashStringToSeed(`${dateKey}:${contextKey}`);
  const rand = mulberry32(seed);

  const next = () => rand();

  const nextInt = (min: number, max: number) => {
    if (max < min) throw new Error(`nextInt: max (${max}) < min (${min})`);
    return Math.floor(next() * (max - min + 1)) + min;
  };

  const shuffle = <T>(items: readonly T[]): T[] => {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = nextInt(0, i);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const pick = <T>(items: readonly T[]): T => {
    if (items.length === 0) throw new Error("pick: cannot pick from an empty array");
    return items[nextInt(0, items.length - 1)];
  };

  return { next, nextInt, shuffle, pick };
}