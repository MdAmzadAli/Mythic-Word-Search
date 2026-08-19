/**
 * Tier identity + visual mapping only — project-constraints.md §3 ("tier definitions,
 * thresholds formula refs, tier token refs"). The actual threshold FORMULA (time + accuracy
 * → tier) lives in ../lib/scoring.ts, computed server-side per blueprint.md §10.4 — this
 * file deliberately does not duplicate that logic, only the tier metadata scoring.ts resolves to.
 */

export interface Tier {
  id: string;
  label: string;
  /** 0 = lowest (Faded) .. 3 = highest (Legendary) — used for sort/compare, not display. */
  rank: number;
  /** Real color value, applied inline by the rendering component — blueprint.md §7.1's explicit
      decision ("not a --tier-* CSS token per tier"). Do not add a --tier-* custom property back. */
  color: string;
  glow: boolean;
  shimmer: boolean;
}

export const tiers = [
  { id: "faded", label: "Faded", rank: 0, color: "#6b6b76", glow: false, shimmer: false },
  { id: "common", label: "Common", rank: 1, color: "#cfd2d6", glow: false, shimmer: false },
  { id: "rare", label: "Rare", rank: 2, color: "#4fc3e8", glow: true, shimmer: false },
  { id: "legendary", label: "Legendary", rank: 3, color: "#f2b632", glow: true, shimmer: true },
] as const satisfies Tier[];

export type TierId = (typeof tiers)[number]["id"];