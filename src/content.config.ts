import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

/**
 * Single registration point (Astro requirement — architecture-multigame-structure.md §2/§3.3/§3.4).
 * Each collection's loader `base` points at its physical owner folder (shared vs. word-search-owned),
 * per the SEO/FAQ ownership split. Same schema regardless of owner so SEOHead/FAQAccordion never
 * branch on which folder a given entry came from.
 */

const seoSchema = z.object({
  title: z.string(),
  description: z.string().min(50).max(160),
  canonical: z.string().optional(),
  ogImage: z.string().optional(),
  noindex: z.boolean().default(false),
});

const faqSchema = z.object({
  question: z.string(),
  answer: z.string(),
  group: z.string().optional(),
});

const creatureSchema = z.object({
  name: z.string(),
  category: z.string(),
  boardSlug: z.string(), // must match a slug in games/word-search/config/boards.ts
  baseSilhouetteAsset: z.string(),
});

// --- shared/content/ — site-wide only: homepage/hub, about, privacy, terms, contact ---
const sharedSeo = defineCollection({
  loader: glob({ pattern: "**/*.{md,json}", base: "./src/shared/content/seo" }),
  schema: seoSchema,
});

const sharedFaq = defineCollection({
  loader: glob({ pattern: "**/*.{md,json}", base: "./src/shared/content/faq" }),
  schema: faqSchema,
});

// --- games/word-search/content/ — board pages, collection, leaderboard, how-to-play + gameplay FAQs ---
const wordSearchSeo = defineCollection({
  loader: glob({ pattern: "**/*.{md,json}", base: "./src/games/word-search/content/seo" }),
  schema: seoSchema,
});

const wordSearchFaq = defineCollection({
  loader: glob({ pattern: "**/*.{md,json}", base: "./src/games/word-search/content/faq" }),
  schema: faqSchema,
});

const wordSearchCreatures = defineCollection({
  loader: glob({ pattern: "**/*.{md,json}", base: "./src/games/word-search/content/creatures" }),
  schema: creatureSchema,
});

export const collections = {
  "shared-seo": sharedSeo,
  "shared-faq": sharedFaq,
  "word-search-seo": wordSearchSeo,
  "word-search-faq": wordSearchFaq,
  "word-search-creatures": wordSearchCreatures,
};