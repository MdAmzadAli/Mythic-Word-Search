# Project TODO

> Running list of deferred/placeholder items across the codebase. Maintained internally by the
> assistant and re-presented at the end of any turn that introduces or resolves an item.
> This file is the single source of truth for "what's left" — not the chat history.

## Pending

- [ ] `astro.config.mjs` → `site:` — confirm final production domain (placeholder: `https://mythicwordsearch.com`)
- [ ] `src/shared/config/site.ts` → `url` — must match the domain above exactly
- [ ] `src/shared/config/site.ts` → `ogImageDefault` — create the actual 1200×630 fallback OG image asset at `public/og-default.png`
- [ ] `src/shared/config/site.ts` → `twitterHandle` — confirm real handle once the account exists (placeholder: `@mythicwordsearch`)
- [ ] `src/shared/config/site.ts` → `contactEmail` — confirm real contact email (placeholder: `hello@mythicwordsearch.com`)
- [ ] `src/shared/config/site.ts` → `gaId` — fill in once a GA property is created (left blank intentionally; loader components must no-op on empty string)
- [ ] `src/shared/styles/theme.css` → `--font-display` / `--font-body` — replace placeholder fonts (Cinzel / Inter) with the actual licensed/self-hosted variable fonts
- [ ] SEO + FAQ **copy** for every board/static page — deferred until target keywords are provided (plumbing/JSON-LD already built)
- [ ] Sign-off on remaining flagged architecture decisions:
  - (a) static output + Cloudflare Pages Functions instead of the SSR adapter
  - (b) board tokens (`--board-*`) as plain CSS custom properties in `games/word-search/styles/` instead of inside Tailwind's `@theme` block *(tier tokens no longer part of this item — resolved, see Completed)*

- [ ] `src/games/word-search/components/views/HomeView.astro` → `currentStreak` is hardcoded to `0` — needs the real streak lookup once `workers/submit-result.ts` + `word_search_streaks` are wired up

- [ ] **Rendering-strategy decision needed** — static output can't contain a daily-changing puzzle at build time. 3 options written out in chat: (A) client-side fetch + JS-built grid [recommended], (B) scheduled daily rebuild, (C) `prerender = false` + reintroduce SSR adapter. Blocks `WordGrid`/`Timer`/`WordList`/`RevealPanel`/`BoardView` — not yet built.
- [ ] `src/pages/word-search/[slug].astro` is currently a PLACEHOLDER (fixes the `GetStaticPathsRequired` crash, but has no real gameplay) — superseded once the item above is resolved.
- [ ] `package.json` / `tsconfig.json` — add `@cloudflare/workers-types` devDependency + `"types": ["@cloudflare/workers-types"]`, needed for `functions/*.ts` to type-check (`D1Database`, `PagesFunction`).
- [ ] `workers/puzzle-gen.ts` → `getWordBankForCreature()` is a hardcoded placeholder (8 sample words) — no real content source exists yet for per-creature/category word banks. Needs a decision: new content collection, or a DB table.
- [ ] `workers/puzzle-gen.ts` → creature selection is `LIMIT 1` (always the same creature) — real "which creature rotates in today" logic not built.
- [ ] `workers/puzzle-gen.ts` → not wired to an actual Cloudflare Cron Trigger — currently only runs on-demand via the API's first request of the day.
- [ ] `public/_headers` → CSP uses `'unsafe-inline'` for scripts as an MVP tradeoff (PageShell's pre-paint theme script needs it) — should move to a nonce-based CSP later.

## Completed
- [x] Tier-color storage conflict between implemented code and blueprint.md §7.1 — resolved in favor of the blueprint: `config/tiers.ts` now stores a real `color` value per tier (not a `--tier-*` CSS token); `board-tokens.css` and `animations.css` updated to match (golden-burst now uses `--color-accent`).
