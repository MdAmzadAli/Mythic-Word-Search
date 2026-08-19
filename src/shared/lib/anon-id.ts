/**
 * Anonymous user identity — client-side only. Generates and persists a stable per-browser token,
 * used until/unless real auth is ever added (blueprint.md §15: "anonymous is recommended for MVP").
 *
 * NOT in either original folder tree — added because blueprint.md §13 Phase 1 requires it and every
 * game plus the cross-game /profile page needs the same one. See the flag at the top of this
 * response for the Reusability Test reasoning.
 */

const STORAGE_KEY = "mythic_anon_token";

function generateToken(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID — this is an identity handle, not a
  // secret, so a non-cryptographic fallback is acceptable.
  return `anon-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Returns the current browser's anonymous token, creating and persisting one on first call.
 * Client-side only — returns null during SSR/build (no localStorage then); caller must handle
 * null and retry once mounted in the browser.
 */
export function getOrCreateAnonToken(): string | null {
  if (typeof window === "undefined" || typeof window.localStorage === "undefined") {
    return null;
  }

  const existing = window.localStorage.getItem(STORAGE_KEY);
  if (existing) return existing;

  const token = generateToken();
  window.localStorage.setItem(STORAGE_KEY, token);
  return token;
}

/** Read-only accessor — does NOT create a token if one doesn't exist yet. */
export function getAnonToken(): string | null {
  if (typeof window === "undefined" || typeof window.localStorage === "undefined") return null;
  return window.localStorage.getItem(STORAGE_KEY);
}