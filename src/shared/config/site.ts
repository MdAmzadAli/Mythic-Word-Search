/**
 * Single source of truth for site identity — project-constraints.md §6.
 * SEOHead, Header, Footer, share-card generation, and JSON-LD all read from here.
 * Changing the name/logo/tagline anywhere on the site = edit this file only.
 */

export const site = {
  name: "Mythic Word Search",
  tagline: "One word search a day. Which creature will you find?",
  description:
    "A daily themed word search with a hidden creature reveal, rarity tiers, and streaks.",

  // TODO: confirm final production domain — must match `site` in astro.config.mjs exactly
  url: "https://mythicwordsearch.com",

  logo: "/logo.svg",
  favicon: "/favicon.svg",

  // 1200x630, per project-constraints.md §7 SEO checklist — fallback only, pages should
  // override with their own og:image where they have one (e.g. board-specific art)
  ogImageDefault: "/og-default.png",

  // TODO: fill once accounts exist
  twitterHandle: "@mythicwordsearch",
  contactEmail: "hello@mythicwordsearch.com",

  // TODO: fill once GA property is created. Loader components must no-op on an empty string
  // rather than error, so this file can ship blank without breaking the build.
  gaId: "",
} as const;

export type Site = typeof site;