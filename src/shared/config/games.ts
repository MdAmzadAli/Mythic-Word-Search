/**
 * Cross-game registry — architecture-multigame-structure.md §3.1.
 * Header, Footer, the future homepage hub, sitemap generation (astro.config.mjs), and
 * ItemList/WebSite JSON-LD all read this file. Adding/hiding/removing a game is a
 * one-file edit — nothing else should ever hardcode a list of games.
 */

export type GameStatus = "live" | "coming-soon" | "deprecated";

export interface GameEntry {
  slug: string;
  name: string;
  tagline: string;
  /** Short, generic description — ItemList/OG fallback copy when a page has no more specific override. */
  seoDescription: string;
  status: GameStatus;
  homeUrl: string;
  navIcon: string;
  /** CSS var name (defined in that game's own tokens file) used as the fallback accent when no board is active. */
  accentVar: string;
}

export const games = [
  {
    slug: "word-search",
    name: "Mythic Word Search",
    tagline: "One word search a day. Which creature will you find?",
    seoDescription:
      "A daily word search with a creature-reveal twist — find every word to uncover a mythical creature and earn a rarity tier.",
    status: "live",
    homeUrl: "/word-search",
    navIcon: "grid",
    accentVar: "--board-ember",
  },
  // { slug: "crossword", name: "...", status: "coming-soon", ... } — add here, nothing else, to tease it
] as const satisfies GameEntry[];

export type GameSlug = (typeof games)[number]["slug"];