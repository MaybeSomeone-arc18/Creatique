import type { PresetId } from "@/types";

// ── Curated Quote Bank ──────────────────────────────────────
//
// ~8 quotes per preset, hand-picked for Instagram aesthetics.
// Short, punchy, lowercase-friendly — designed to look good
// overlaid on a photo in a single line or two.
//
// To extend: just add more strings to any array.
// To swap in an LLM: replace pickQuoteForVibe() internals,
// keep the same (vibe: string, presetId: PresetId) → string contract.
// ─────────────────────────────────────────────────────────────

const QUOTE_BANK: Record<PresetId, string[]> = {
  golden: [
    "chasing light, finding gold",
    "some moments just glow different",
    "the sun knew what it was doing",
    "warm like the memories we keep",
    "golden hours, golden hearts",
    "let the light do the talking",
    "this is what forever feels like",
    "sun-soaked and unbothered",
  ],

  mist: [
    "somewhere between awake and dreaming",
    "soft things take time",
    "let the quiet in",
    "drifting, and that's okay",
    "some feelings have no edges",
    "lost in the gentle blur",
    "breathe in the stillness",
    "not all who wander are lost, some are floating",
  ],

  noir: [
    "shadows tell the real story",
    "built different, lit different",
    "the city doesn't sleep and neither do i",
    "dark enough to see the stars",
    "some things hit harder in black and white",
    "chaos looks good on me",
    "midnight mindset",
    "silence is the loudest flex",
  ],

  bloom: [
    "alive and way too colorful to ignore",
    "growing into something beautiful",
    "this energy is non-negotiable",
    "bloom where they said you couldn't",
    "too bright to dim, too real to fake",
    "main character energy, no filter needed",
    "joy is a radical act",
    "color me unapologetic",
  ],

  dusk: [
    "some goodbyes are just slow sunsets",
    "missing you in every shade of blue",
    "beautiful things end, and that's the beauty",
    "the sky grieves in purple too",
    "half here, half somewhere else",
    "even the day has to let go",
    "i carry you in the in-between",
    "fading light, lingering feelings",
  ],
};

// ── Selection Logic ─────────────────────────────────────────

/**
 * Simple seeded hash from a string — gives us deterministic-ish
 * quote selection for the same vibe text, so a user who retries
 * with the same words gets the same quote (feels intentional).
 *
 * NOT cryptographic — just a fast mixer for index selection.
 */
function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/**
 * Pick a quote for a given vibe string and preset.
 *
 * Selection strategy:
 * - Uses a simple hash of the vibe string to pick an index
 * - Same vibe text → same quote (deterministic, feels intentional)
 * - Different vibe text → usually a different quote
 *
 * @param vibe - The user's raw vibe text (used for index hashing)
 * @param presetId - The matched preset (determines which quote pool)
 * @returns A quote string from the curated bank
 *
 * @example
 * pickQuoteForVibe("golden hour nostalgia", "golden")
 * // → "chasing light, finding gold" (deterministic for this input)
 */
export function pickQuoteForVibe(vibe: string, presetId: PresetId): string {
  const pool = QUOTE_BANK[presetId];
  const index = simpleHash(vibe.toLowerCase().trim()) % pool.length;
  return pool[index];
}

/**
 * Get all quotes for a preset — useful for UI that shows alternatives
 * or lets the user browse the pool.
 */
export function getQuotesForPreset(presetId: PresetId): string[] {
  return [...QUOTE_BANK[presetId]];
}

/**
 * Total number of quotes in the bank — useful for stats/debug.
 */
export function getQuoteCount(): number {
  return Object.values(QUOTE_BANK).reduce((sum, pool) => sum + pool.length, 0);
}
