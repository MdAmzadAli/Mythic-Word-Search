/**
 * Word-search's own board registry — project-constraints.md §3 / blueprint.md §4.
 * Board accent CSS vars are defined in ../styles/board-tokens.css — this file only
 * references them by name, never duplicates a color value.
 */

export interface Board {
  slug: string;
  name: string;
  vibeHint: string;
  creatureCategory: string;
  accentVar: string;
  wordFoundAnimation: string;
  wordFoundSound: string;
}

export const boards = [
  {
    slug: "ember-trial",
    name: "The Ember Trial",
    vibeHint: "Fire/heat",
    creatureCategory: "Dragons, phoenixes, fire spirits",
    accentVar: "--board-ember",
    wordFoundAnimation: "ember-pulse",
    wordFoundSound: "ember-chime",
  },
  {
    slug: "tidewhisper",
    name: "Tidewhisper",
    vibeHint: "Ocean/water",
    creatureCategory: "Sea serpents, krakens, mer-creatures",
    accentVar: "--board-tide",
    wordFoundAnimation: "tide-ripple",
    wordFoundSound: "tide-chime",
  },
  {
    slug: "moonlit-grove",
    name: "Moonlit Grove",
    vibeHint: "Forest/night",
    creatureCategory: "Forest spirits, unicorns, wisps",
    accentVar: "--board-grove",
    wordFoundAnimation: "grove-shimmer",
    wordFoundSound: "grove-chime",
  },
  {
    slug: "starfall-ruins",
    name: "Starfall Ruins",
    vibeHint: "Cosmic/ancient",
    creatureCategory: "Celestial beasts, griffins, star-creatures",
    accentVar: "--board-starfall",
    wordFoundAnimation: "starfall-flare",
    wordFoundSound: "starfall-chime",
  },
] as const satisfies Board[];

export type BoardSlug = (typeof boards)[number]["slug"];