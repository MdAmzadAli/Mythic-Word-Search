/**
 * Thin wrapper — architecture-multigame-structure.md §5. GET /api/word-search/puzzle?board=<slug>
 * Strips tier_thresholds before responding — the client must never see exact time cutoffs
 * (blueprint.md §10.1 anti-cheat).
 */

import { getOrCreateTodaysPuzzle } from "../../../src/games/word-search/workers/puzzle-gen";

interface Env {
  DB: D1Database;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const url = new URL(context.request.url);
  const boardSlug = url.searchParams.get("board");

  if (!boardSlug) {
    return new Response(JSON.stringify({ error: "Missing ?board=<slug>" }), { status: 400 });
  }

  try {
    const puzzle: any = await getOrCreateTodaysPuzzle(context.env.DB as any, boardSlug);
    const { tier_thresholds, ...safePuzzle } = puzzle;

    return new Response(JSON.stringify(safePuzzle), {
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), { status: 500 });
  }
};