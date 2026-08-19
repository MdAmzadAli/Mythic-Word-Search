/**
 * Thin wrapper — architecture-multigame-structure.md §5. POST /api/word-search/submit-result
 * Body: { userId, puzzleId, boardId, timeTakenSec, mistakes, goldenWordFound, hintUsed }
 */

import { submitResult } from "../../../src/games/word-search/workers/submit-result";

interface Env {
  DB: D1Database;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const body = await context.request.json();
    const result = await submitResult(context.env.DB as any, body);
    return new Response(JSON.stringify(result), {
      headers: { "content-type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), { status: 500 });
  }
};