# PROGRESS.md — Mythic Word Search / Multi-Game Platform

> **Purpose of this file**: a resuming AI (or human) should be able to read this file + the 3 spec
> docs (`project-constraints.md`, `architecture-multigame-structure.md`, `blueprint.md`) and
> continue work with zero missing context. This file answers "what exists, why it's built that way,
> and what's next" — the 3 spec docs answer "what SHOULD be built." `PROJECT_TODO.md` holds granular
> pending items (placeholders, sign-offs) — this file is the narrative/state summary.
>
> Last updated: end of the batch that shipped `src/pages/index.astro`, `404.astro`, and the
> shared layout/component layer (see "Batch 3" below). Update this file at the end of any turn
> that adds, changes, or completes implementation work — full rewrite, not an append, so it never
> drifts into a stale changelog.

---

## 1. Read this first — doc hierarchy

1. **`project-constraints.md`** — binding stack/UX/design-system/launch-checklist spec. Its own
   §3 (folder structure) is **superseded** by architecture-multigame-structure.md §2 — everything
   else in it still applies.
2. **`architecture-multigame-structure.md`** — the actual folder structure, cross-game registry
   pattern, DB namespacing, CSS import discipline, path aliases. Source of truth for "where does
   this file go."
3. **`blueprint.md`** — word-search's own product/mechanics/DB spec: gameplay formulas, reveal
   sequence, DB schema, build-order checklist.
4. **This file** — current implementation state + how to resume.
5. **`PROJECT_TODO.md`** — flat checklist of deferred placeholders and pending sign-offs. Check
   this before assuming something is "done" — a file can exist and still have a TODO against it
   (e.g. a placeholder domain).

**Output discipline reminder for whoever resumes this** (full rule in project-constraints.md §8):
project *code* files are delivered as copyable blocks with a PowerShell command for any
create/rename/delete/move. The 5 markdown files listed above are edited directly via file tools,
never handed over as copy-paste.

---

## 2. Current state in one paragraph

The project is Astro v7 (static output) + Tailwind v4 (CSS-first) + Cloudflare Pages/Functions/D1.
All foundational config, design tokens, the cross-game registry, word-search's own config/lib/DB
layer, and the shared layout + first composed word-search components are built and internally
consistent. **The homepage renders end-to-end** (`/` → `PageShell` → `HomeView` → 4 real
`BoardCard`s). **Nothing interactive is built yet** — no word grid, no timer, no puzzle generation,
no API routes, no actual gameplay. That's the next phase (see §6).

---

## 3. What exists — full file inventory

Status legend: ✅ built · ⚠️ built but has a tracked TODO against it (see `PROJECT_TODO.md`)

### Root config
| File | Purpose |
|---|---|
| `package.json` ✅ | Astro 7, Tailwind v4, `@astrojs/sitemap`, wrangler. Scripts include D1 migration commands. |
| `astro.config.mjs` ✅⚠️ | `output: "static"` (no SSR adapter — deliberate, see §5). Vite aliases (`@shared`, `@games`, `@word-search`) mirrored from tsconfig.json. Sitemap integration filters out `/profile` and any non-`"live"` game via `games.ts`. `site:` still the placeholder domain. |
| `tsconfig.json` ✅ | Same 3 aliases as astro.config.mjs, declared separately — **the two are not linked**, both must be updated if a 4th alias is ever added. |
| `wrangler.jsonc` ✅⚠️ | D1 binding `"DB"` → database name `mythic-db`. `database_id` is still `"REPLACE_WITH_REAL_D1_DATABASE_ID"` — **must** run `wrangler d1 create mythic-db` and paste the real ID before any DB-touching code can run, even locally. |
| `content.config.ts` ✅ | 5 collections registered: `shared-seo`, `shared-faq`, `word-search-seo`, `word-search-faq`, `word-search-creatures`. All currently **empty** (only `.gitkeep` files in their folders) — schema is live, content is not. |

### `src/shared/` — cross-game
| File | Purpose |
|---|---|
| `styles/theme.css` ✅ | Core brand tokens in `@theme` (dark is the **default**, declared unconditionally). Tailwind v4 auto-generates utilities from these (`bg-accent`, `text-text`, `rounded-card`, `shadow-card`, `font-display`, etc.) — **do not** use `bg-[var(--color-accent)]` arbitrary syntax, use the auto-generated utility. `--font-display`/`--font-body` are still placeholder fonts (Cinzel/Inter). |
| `styles/light.css` ✅ | Light-mode override, `[data-theme="light"]`. Renamed from `dark.css` mid-project — filename now matches contents. |
| `config/site.ts` ✅⚠️ | Single source of site identity. `url`, `ogImageDefault`, `twitterHandle`, `contactEmail`, `gaId` are all still placeholders. |
| `config/games.ts` ✅ | Cross-game registry — currently just `word-search` (`status: "live"`). This is what `Header`, `Footer`, the sitemap filter, and (later) JSON-LD `ItemList` all read. |
| `lib/seed.ts` ✅ | Deterministic seeded RNG (`createSeededRng(dateKey, contextKey)` → `{ next, nextInt, shuffle, pick }`) + `dateKeyUTC()`. Zero domain knowledge — this is the one piece of "logic" that's legitimately shared. |
| `lib/anon-id.ts` ✅ | `getOrCreateAnonToken()` / `getAnonToken()` — client-only, localStorage key `mythic_anon_token`. **Not in the original folder trees** — added for blueprint.md §13's Phase 1 requirement, flagged and later added to architecture-multigame-structure.md's tree for real. |
| `ui/Button.astro` ✅ | `variant: primary/secondary/ghost`. Renders `<a>` if `href` given, else `<button>`. |
| `ui/Card.astro` ✅ | Generic container, `as` prop for tag, `padded` toggle. |
| `ui/Badge.astro` ✅ | `color` prop takes a raw CSS color **value** (not a token name) — this is what lets word-search's `TierBadge` pass `tiers.ts`'s real color without `Badge` knowing what a "tier" is. |
| `ui/IconButton.astro` ✅ | `ariaLabel` is a **required** prop, not optional. |
| `components/SEOHead.astro` ✅ | Takes `{ title, description, canonical?, ogImage?, noindex?, jsonLd? }`. Handles title-format, self-canonical default, OG/Twitter tags, and renders any JSON-LD passed in. **`FAQAccordion.astro` is NOT built yet** (listed in the architecture tree, still pending). |
| `layout/SkipLink.astro` ✅ | Jumps to `#main-content`. |
| `layout/Header.astro` ✅ | Reads `games.ts` only — never imports a specific game's folder. Nav only renders if >1 live game (currently hidden, since only word-search is live). |
| `layout/Footer.astro` ✅ | "More games" block from `games.ts`; static page links (about/privacy/terms/contact) — **those 4 pages don't exist yet**, so these links currently 404. |
| `layout/Container.astro` ✅ | Width-constrained wrapper. |
| `layout/PageShell.astro` ✅ | Root wrapper every page renders through. Imports `theme.css` + `light.css` globally (the **only** place they're imported). Inline pre-paint script reads `localStorage["mythic_theme"]` to avoid a flash of wrong theme — **no UI toggle component exists yet to actually set that key**, so it's currently always dark unless someone sets it manually via devtools. `<ClientRouter />` included per project-constraints.md §1 (not the deprecated `<ViewTransitions />`). |

### `src/games/word-search/`
| File | Purpose |
|---|---|
| `config/boards.ts` ✅ | 4 boards, static. `accentVar` references the CSS var name defined in `styles/board-tokens.css`. |
| `config/tiers.ts` ✅ | 4 tiers with a real `color` hex value per tier (resolved conflict — see §5). `rank` 0–3, `glow`/`shimmer` booleans. |
| `styles/board-tokens.css` ✅ | Plain CSS custom properties (not `@theme`) for `--board-ember/tide/grove/starfall` only. **No `--tier-*` properties** — removed after the tier-color resolution. |
| `styles/animations.css` ✅ | Per-board `@keyframes` (`burn`, `ripple`, `leaf-glow`, `star-streak`) + universal `golden-burst` (now uses `var(--color-accent)`, not a removed `--tier-legendary` token). Respects `prefers-reduced-motion`. **Not imported anywhere yet** — it's only wired in once `game/WordGrid.astro` exists. |
| `lib/seed.ts` — *(does not exist; word-search uses `@shared/lib/seed`)* | — |
| `lib/grid.ts` ✅ | `generateGrid(words, size, dateKey, boardSlug)` → `{ grid, placements, unplaced, goldenWord }`. 8-direction placement, deterministic, also selects the golden word from the same RNG stream. |
| `lib/scoring.ts` ✅ | `calculateTier({ timeTakenSec, mistakes, goldenWordFound, hintUsed, thresholds })` → `TierId`. Implements blueprint.md §6.3's exact formula (Legendary requires golden word AND time; hint locks to Common; mistakes tracked but unused for MVP). |
| `db/schema.sql` ✅ | Reference doc for all 6 word-search tables — includes the note explaining why `word_search_boards` exists as a DB table despite `config/boards.ts` already having board data (FK target + weekly-rotating `active_category`). |
| `db/migrations/0002_word_search_core.sql` ✅ | Authored migration. Seeds the 4 boards on creation. |
| `components/shared/BoardCard.astro` ✅ | Whole-card `<a>`, descriptive `aria-label` (not bare "Play"). |
| `components/shared/TierBadge.astro` ✅ | Wraps `Badge` with a tier's real color. Throws if given an unknown `tierId` (fail loud, not silent). |
| `components/shared/StreakFlame.astro` ✅ | Renders nothing at streak 0 (empty-state rule). |
| `components/views/HomeView.astro` ✅⚠️ | Renders the 4 `BoardCard`s. `currentStreak` is **hardcoded to `0`** — real streak lookup needs `workers/submit-result.ts` + `word_search_streaks` wired up first (tracked in `PROJECT_TODO.md`). |
| `components/game/*` | **Not built — blocked.** See §7 below: a rendering-strategy decision is needed first (static build can't contain a daily-changing puzzle). |
| `components/views/BoardView.astro` | **Not built — blocked, same reason.** |
| `components/views/CollectionView.astro`, `LeaderboardView.astro` | **Not built.** |
| `components/views/HowToPlayView.astro` ✅ | Built — real instructional content (not deferred SEO copy), lists tiers from `config/tiers.ts`. |
| `workers/puzzle-gen.ts` ✅⚠️ | Built. `getWordBankForCreature()` is a hardcoded placeholder (no real word-bank content source yet). Creature selection is `LIMIT 1` (no rotation logic). Not wired to an actual cron — generates on-demand on first API hit of the day. Uses relative imports, not the `@shared`/`@word-search` aliases (Wrangler's Functions bundler may not honor Vite's alias config — see `workers/submit-result.ts`'s same note). |
| `workers/submit-result.ts` ✅ | Built. Validates server-side via `lib/scoring.ts`, writes `word_search_results`, updates `word_search_streaks` (handles same-day replay, streak continuation/reset). |
| `functions/api/word-search/puzzle.ts` ✅⚠️ | Built. GET, strips `tier_thresholds` before responding (anti-cheat). Needs `@cloudflare/workers-types` added to the project for `D1Database`/`PagesFunction` types to resolve. |
| `functions/api/word-search/submit-result.ts` ✅⚠️ | Built. POST. Same `@cloudflare/workers-types` dependency. |

### Root `migrations/` (flat, Wrangler-applied copies)
`0001_users.sql` ✅, `0002_word_search_core.sql` ✅ — identical content to their authored sources under `shared/db/migrations/` and `games/word-search/db/migrations/` respectively. **Keep these two pairs manually in sync** — nothing automates the copy yet.

### `src/pages/`
| File | Purpose |
|---|---|
| `index.astro` ✅ | Renders `HomeView` directly (word-search IS the homepage today, per architecture doc §9). |
| `404.astro` ✅ | On-brand, `noindex`, links back home. |
| `500.astro` | **Not built.** |
| `word-search/[slug].astro`, `collection.astro`, `leaderboard.astro`, `how-to-play.astro` | **Not built.** |
| `profile.astro`, `privacy.astro`, `about.astro`, `terms.astro`, `contact.astro` | **Not built.** Footer already links to 4 of these — currently dead links. |

### `functions/api/word-search/`
Both built — see the `workers/`/`functions/` rows in the table above.

### `public/`
`robots.txt` ✅⚠️ (points at the placeholder domain's sitemap URL). Everything else — `logo.svg`, `favicon.svg`, `og-default.png`, all `sfx/word-search/<board>/*.mp3`, all creature art — **does not exist**. These are asset-creation tasks, not code tasks.

---

## 4. Contracts anything new must respect

These are the "load-bearing names" — get any of these wrong and something built earlier silently breaks:

- **Path aliases**: `@shared/*` → `src/shared/*`, `@games/*` → `src/games/*`, `@word-search/*` → `src/games/word-search/*`. Declared in **both** `tsconfig.json` and `astro.config.mjs` — a new alias needs both.
- **localStorage keys**: `mythic_anon_token` (anon-id.ts), `mythic_theme` (read by PageShell, **not yet written by anything** — whoever builds the theme toggle must use this exact key).
- **D1 binding name**: `"DB"` (wrangler.jsonc) — Pages Functions access it as `context.env.DB`.
- **`tier_thresholds` JSON shape** (stored on `word_search_puzzles`): array of `{ tierId: string, maxTimeSec: number }` — **camelCase**, matching `lib/scoring.ts`'s `TierThreshold` interface exactly, because it's serialized straight from/to that TS shape. (blueprint.md's original sketch showed snake_case — that was corrected during doc sync; don't reintroduce it.)
- **Tier color**: lives on `config/tiers.ts`'s `color` field (a real hex value), applied inline by components. There is **no `--tier-*` CSS custom property anywhere** — don't add one back (this was an actual conflict that got resolved; see §5).
- **Board accent color**: the opposite pattern — `--board-*` **are** real CSS custom properties, defined in `games/word-search/styles/board-tokens.css`, referenced by name (`accentVar: "--board-ember"`) from `config/boards.ts`.
- **Golden word**: selected inside `lib/grid.ts`'s `generateGrid()` (same RNG stream as placement), returned as `goldenWord` — not selected separately in the worker.
- **Date key**: always `@shared/lib/seed.ts`'s `dateKeyUTC()` — UTC `YYYY-MM-DD`, fixed daily reset per blueprint.md §15, never local user time.

---

## 5. Architecture decisions — resolved vs. still open

**Resolved during implementation:**
- Static Astro output + Cloudflare Pages Functions, **not** the `@astrojs/cloudflare` SSR adapter — matches `functions/api/` already being a Pages-Functions-shaped folder in the docs. Implemented; sign-off still formally pending in `PROJECT_TODO.md`.
- Dark is the unconditional default theme; `light.css` (renamed from `dark.css`) holds the override. Resolved and renamed.
- **Tier color conflict** — blueprint.md §7.1 said tier color should be a value on the tier object, applied inline, explicitly NOT a `--tier-*` CSS token. Early code did the opposite (added `--tier-*` tokens). **Caught, discussed, resolved in favor of the blueprint**: `tiers.ts` now has a `color` field, `board-tokens.css`'s tier block was deleted, `animations.css`'s golden-burst now uses `--color-accent` instead. Logged in `PROJECT_TODO.md`'s Completed section.

**Still open (see `PROJECT_TODO.md` for the authoritative list):**
- Sign-off on board tokens being plain CSS custom properties rather than inside Tailwind's `@theme` block.
- All the placeholder values in `site.ts`/`astro.config.mjs`/`wrangler.jsonc` (domain, OG image, GA ID, D1 database ID, social handles).
- Placeholder fonts in `theme.css`.
- SEO/FAQ **copy** — deferred pending keywords, per project-constraints.md §7/§8 (plumbing already built: `SEOHead`, `content.config.ts` schemas).

---

## 6. Exactly how to resume — next steps in order

**Blocking decision first**: static output can't contain a daily-changing puzzle baked in at build
time (`getStaticPaths()` runs once). Discovered while fixing a `GetStaticPathsRequired` crash on
`word-search/[slug].astro`. Three options were written out for the user: (A) client-side fetch +
JS-built grid on a static shell [recommended — no new infra, consistent with the static+Functions
decision], (B) scheduled daily rebuild [real infra for no real benefit here], (C) `prerender = false`
+ reintroduce an SSR adapter [reverses an already-made decision]. **Get this answered before
building anything in `components/game/` or `BoardView.astro`** — building them against the wrong
rendering model means redoing them. `word-search/[slug].astro` currently exists only as a
placeholder that stops the crash.

The homepage is a dead end without gameplay. Once the decision above is made, in dependency order:

1. **`games/word-search/components/game/`** — the actual interactive island(s): `WordGrid.astro` (client:load or similar hydration directive), `Timer.astro`, `WordList.astro`, `RevealPanel.astro`, `GoldenWordFX.astro`. This is where `styles/animations.css` finally gets imported (per the CSS-import-discipline rule — only within word-search's own component tree, never globally). Word-selection drag interaction is flagged in project-constraints.md §5 as "the highest-risk interaction" — needs real touch-testing, not just desktop click-drag.
2. **`games/word-search/workers/puzzle-gen.ts`** — calls `@shared/lib/seed`, `lib/grid.ts`, and reads `config/boards.ts` to produce a day's puzzle row (grid_data, word_list, tier_thresholds, golden_word) for insertion into `word_search_puzzles`. This is also where the tier threshold VALUES (legendary/rare/common max seconds) actually get computed as a function of grid size/word count, per blueprint.md §6.3 — that formula doesn't exist yet anywhere in the codebase.
3. **`games/word-search/workers/submit-result.ts`** — validates a client's submitted time/mistakes/golden-word-found server-side (anti-cheat, blueprint.md §10.1), calls `lib/scoring.ts`'s `calculateTier()`, writes to `word_search_results`, updates `word_search_streaks`.
4. **`functions/api/word-search/puzzle.ts`** and **`submit-result.ts`** — thin Pages Functions wrappers over the two workers above, per architecture doc §5's exact pattern.
5. **`components/views/BoardView.astro`** — wires the game components to the API, implements the 3-state board page (not started / in progress / already completed today) from blueprint.md §5.
6. **`pages/word-search/[slug].astro`** — thin route rendering `BoardView`.
7. Before or alongside 1–6: run `wrangler d1 create mythic-db`, paste the real ID into `wrangler.jsonc`, run the local migration (`npm run db:migrate:local`) so there's an actual database to develop against.
8. Remaining views/pages (collection, leaderboard, how-to-play, profile, static pages, 500.astro) — lower priority than the core loop, per blueprint.md §13's own phase ordering.

Before writing any of the above, re-read blueprint.md §6 (Core Gameplay Mechanics) and §7 (Creature Reveal System) in full — the exact reveal sequence (blur-decreases-linearly formula, the 0.5–1s pause before tier reveal, tier-then-color two-stage payoff) is detailed and easy to get subtly wrong from memory.
