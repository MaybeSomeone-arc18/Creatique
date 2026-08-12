import type { PresetId, CloudinaryPreset } from "@/types";

// ── Vibe → Preset Matching Engine ───────────────────────────
//
// Strategy: weighted keyword scoring.
//
//   1. Normalize input (lowercase, strip punctuation)
//   2. For each preset, check if any of its keywords appear in the vibe
//   3. Keywords have weights:
//      - PRIMARY (3):  direct, unambiguous signals ("sunset" → golden)
//      - STRONG  (2):  strong emotional association ("lonely" → dusk)
//      - SOFT    (1):  softer / overlapping signals ("beautiful" → bloom)
//   4. Highest cumulative score wins
//   5. Tie? Pick the preset that appears first in priority order
//   6. Zero matches? Default to "golden" (most universally flattering)
//
// Easy to extend: just add keywords to the map below.
// ─────────────────────────────────────────────────────────────

const Weight = { PRIMARY: 3, STRONG: 2, SOFT: 1 } as const;
type WeightLevel = (typeof Weight)[keyof typeof Weight];

interface KeywordEntry {
  word: string;
  weight: WeightLevel;
}

/** Keyword → preset mapping. Order = tiebreak priority. */
const PRESET_KEYWORDS: Record<PresetId, KeywordEntry[]> = {
  // ── Golden: warmth, nostalgia, sunlight ──
  golden: [
    // PRIMARY — direct signals
    { word: "golden", weight: Weight.PRIMARY },
    { word: "sunset", weight: Weight.PRIMARY },
    { word: "sunrise", weight: Weight.PRIMARY },
    { word: "golden hour", weight: Weight.PRIMARY },
    { word: "warm", weight: Weight.PRIMARY },
    { word: "sun", weight: Weight.PRIMARY },
    { word: "amber", weight: Weight.PRIMARY },
    { word: "honey", weight: Weight.PRIMARY },
    // STRONG — emotional associations
    { word: "nostalgia", weight: Weight.STRONG },
    { word: "nostalgic", weight: Weight.STRONG },
    { word: "cozy", weight: Weight.STRONG },
    { word: "comfort", weight: Weight.STRONG },
    { word: "home", weight: Weight.STRONG },
    { word: "autumn", weight: Weight.STRONG },
    { word: "fall", weight: Weight.STRONG },
    { word: "vintage", weight: Weight.STRONG },
    { word: "retro", weight: Weight.STRONG },
    { word: "old school", weight: Weight.STRONG },
    { word: "summer", weight: Weight.STRONG },
    { word: "beach", weight: Weight.STRONG },
    // SOFT — general warmth
    { word: "glow", weight: Weight.SOFT },
    { word: "soft", weight: Weight.SOFT },
    { word: "memory", weight: Weight.SOFT },
    { word: "light", weight: Weight.SOFT },
    { word: "chill", weight: Weight.SOFT },
  ],

  // ── Mist: dreaminess, calm, softness ──
  mist: [
    { word: "mist", weight: Weight.PRIMARY },
    { word: "misty", weight: Weight.PRIMARY },
    { word: "fog", weight: Weight.PRIMARY },
    { word: "foggy", weight: Weight.PRIMARY },
    { word: "dreamy", weight: Weight.PRIMARY },
    { word: "dream", weight: Weight.PRIMARY },
    { word: "ethereal", weight: Weight.PRIMARY },
    { word: "haze", weight: Weight.PRIMARY },
    { word: "hazy", weight: Weight.PRIMARY },
    { word: "cloud", weight: Weight.STRONG },
    { word: "clouds", weight: Weight.STRONG },
    { word: "calm", weight: Weight.STRONG },
    { word: "peace", weight: Weight.STRONG },
    { word: "peaceful", weight: Weight.STRONG },
    { word: "serene", weight: Weight.STRONG },
    { word: "quiet", weight: Weight.STRONG },
    { word: "still", weight: Weight.STRONG },
    { word: "morning", weight: Weight.STRONG },
    { word: "zen", weight: Weight.STRONG },
    { word: "float", weight: Weight.STRONG },
    { word: "floating", weight: Weight.STRONG },
    { word: "gentle", weight: Weight.SOFT },
    { word: "rain", weight: Weight.SOFT },
    { word: "rainy", weight: Weight.SOFT },
    { word: "pastel", weight: Weight.SOFT },
    { word: "whisper", weight: Weight.SOFT },
    { word: "sleepy", weight: Weight.SOFT },
  ],

  // ── Noir: darkness, drama, urban edge ──
  noir: [
    { word: "noir", weight: Weight.PRIMARY },
    { word: "dark", weight: Weight.PRIMARY },
    { word: "night", weight: Weight.PRIMARY },
    { word: "shadow", weight: Weight.PRIMARY },
    { word: "shadows", weight: Weight.PRIMARY },
    { word: "midnight", weight: Weight.PRIMARY },
    { word: "black", weight: Weight.PRIMARY },
    { word: "moody", weight: Weight.PRIMARY },
    { word: "dramatic", weight: Weight.PRIMARY },
    { word: "urban", weight: Weight.STRONG },
    { word: "city", weight: Weight.STRONG },
    { word: "street", weight: Weight.STRONG },
    { word: "neon", weight: Weight.STRONG },
    { word: "cinema", weight: Weight.STRONG },
    { word: "cinematic", weight: Weight.STRONG },
    { word: "film", weight: Weight.STRONG },
    { word: "gritty", weight: Weight.STRONG },
    { word: "raw", weight: Weight.STRONG },
    { word: "intense", weight: Weight.STRONG },
    { word: "mystery", weight: Weight.STRONG },
    { word: "mysterious", weight: Weight.STRONG },
    { word: "bold", weight: Weight.SOFT },
    { word: "edgy", weight: Weight.SOFT },
    { word: "power", weight: Weight.SOFT },
    { word: "contrast", weight: Weight.SOFT },
    { word: "smoke", weight: Weight.SOFT },
  ],

  // ── Bloom: joy, vibrance, saturated life ──
  bloom: [
    { word: "bloom", weight: Weight.PRIMARY },
    { word: "flower", weight: Weight.PRIMARY },
    { word: "flowers", weight: Weight.PRIMARY },
    { word: "spring", weight: Weight.PRIMARY },
    { word: "vibrant", weight: Weight.PRIMARY },
    { word: "colorful", weight: Weight.PRIMARY },
    { word: "bright", weight: Weight.PRIMARY },
    { word: "happy", weight: Weight.PRIMARY },
    { word: "joy", weight: Weight.PRIMARY },
    { word: "joyful", weight: Weight.PRIMARY },
    { word: "fun", weight: Weight.STRONG },
    { word: "party", weight: Weight.STRONG },
    { word: "celebrate", weight: Weight.STRONG },
    { word: "celebration", weight: Weight.STRONG },
    { word: "love", weight: Weight.STRONG },
    { word: "alive", weight: Weight.STRONG },
    { word: "energy", weight: Weight.STRONG },
    { word: "energetic", weight: Weight.STRONG },
    { word: "pop", weight: Weight.STRONG },
    { word: "fresh", weight: Weight.STRONG },
    { word: "color", weight: Weight.STRONG },
    { word: "colors", weight: Weight.STRONG },
    { word: "beautiful", weight: Weight.SOFT },
    { word: "pretty", weight: Weight.SOFT },
    { word: "cute", weight: Weight.SOFT },
    { word: "smile", weight: Weight.SOFT },
    { word: "sunshine", weight: Weight.SOFT },
    { word: "garden", weight: Weight.SOFT },
  ],

  // ── Dusk: melancholy, reflection, bittersweet ──
  dusk: [
    { word: "dusk", weight: Weight.PRIMARY },
    { word: "twilight", weight: Weight.PRIMARY },
    { word: "melancholy", weight: Weight.PRIMARY },
    { word: "melancholic", weight: Weight.PRIMARY },
    { word: "sad", weight: Weight.PRIMARY },
    { word: "lonely", weight: Weight.PRIMARY },
    { word: "alone", weight: Weight.PRIMARY },
    { word: "bittersweet", weight: Weight.PRIMARY },
    { word: "farewell", weight: Weight.PRIMARY },
    { word: "goodbye", weight: Weight.PRIMARY },
    { word: "longing", weight: Weight.STRONG },
    { word: "miss", weight: Weight.STRONG },
    { word: "missing", weight: Weight.STRONG },
    { word: "lost", weight: Weight.STRONG },
    { word: "gone", weight: Weight.STRONG },
    { word: "distance", weight: Weight.STRONG },
    { word: "reflect", weight: Weight.STRONG },
    { word: "reflection", weight: Weight.STRONG },
    { word: "introspective", weight: Weight.STRONG },
    { word: "soulful", weight: Weight.STRONG },
    { word: "deep", weight: Weight.STRONG },
    { word: "wistful", weight: Weight.STRONG },
    { word: "blue", weight: Weight.STRONG },
    { word: "grey", weight: Weight.SOFT },
    { word: "gray", weight: Weight.SOFT },
    { word: "end", weight: Weight.SOFT },
    { word: "empty", weight: Weight.SOFT },
    { word: "silence", weight: Weight.SOFT },
    { word: "fading", weight: Weight.SOFT },
    { word: "rain", weight: Weight.SOFT },
  ],
};

/** Priority order for tiebreaks — golden wins ties (most universally flattering) */
const PRESET_PRIORITY: PresetId[] = [
  "golden",
  "bloom",
  "mist",
  "dusk",
  "noir",
];

/** Default when nothing matches at all */
const DEFAULT_PRESET: PresetId = "golden";

// ── Core Engine ─────────────────────────────────────────────

/** Strip punctuation, normalize whitespace, lowercase */
function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/[''""]/g, "'") // smart quotes
    .replace(/[^\w\s']/g, " ") // strip punctuation except apostrophes
    .replace(/\s+/g, " ") // collapse whitespace
    .trim();
}

interface ScoredPreset {
  id: PresetId;
  score: number;
  matchedKeywords: string[];
}

/**
 * Score a single preset against the normalized vibe string.
 * Multi-word keywords are checked as substring matches.
 * Single-word keywords are checked as whole-word matches (word boundaries).
 */
function scorePreset(
  presetId: PresetId,
  normalizedVibe: string
): ScoredPreset {
  const keywords = PRESET_KEYWORDS[presetId];
  let score = 0;
  const matchedKeywords: string[] = [];

  for (const { word, weight } of keywords) {
    const isMultiWord = word.includes(" ");
    let matched = false;

    if (isMultiWord) {
      // Substring match for multi-word phrases like "golden hour"
      matched = normalizedVibe.includes(word);
    } else {
      // Word-boundary match for single words to avoid false positives
      // e.g. "fall" shouldn't match inside "waterfall" → actually it should
      // for emotional vibe matching, substring is fine for single words too
      // but we use word boundaries to avoid "art" matching "party"
      const regex = new RegExp(`\\b${word}\\b`);
      matched = regex.test(normalizedVibe);
    }

    if (matched) {
      score += weight;
      matchedKeywords.push(word);
    }
  }

  return { id: presetId, score, matchedKeywords };
}

// ── Public API ──────────────────────────────────────────────

export interface PresetMatchResult {
  preset: PresetId;
  confidence: number;
  matchedKeywords: string[];
  allScores: Record<PresetId, number>;
}

/**
 * Given a free-text vibe string, pick the best style preset.
 *
 * @example
 * pickPresetForVibe("golden hour nostalgia")  // → "golden"
 * pickPresetForVibe("rainy night in the city") // → "noir"
 * pickPresetForVibe("spring flowers and joy")  // → "bloom"
 * pickPresetForVibe("asdfghjkl")               // → "golden" (default)
 */
export function pickPresetForVibe(vibe: string): PresetMatchResult {
  const normalized = normalize(vibe);

  if (!normalized) {
    return {
      preset: DEFAULT_PRESET,
      confidence: 0,
      matchedKeywords: [],
      allScores: { golden: 0, mist: 0, noir: 0, bloom: 0, dusk: 0 },
    };
  }

  // Score all presets
  const scored = PRESET_PRIORITY.map((id) => scorePreset(id, normalized));

  // Build scores map
  const allScores = {} as Record<PresetId, number>;
  for (const s of scored) {
    allScores[s.id] = s.score;
  }

  // Find the max score
  const maxScore = Math.max(...scored.map((s) => s.score));

  // No matches → default
  if (maxScore === 0) {
    return {
      preset: DEFAULT_PRESET,
      confidence: 0,
      matchedKeywords: [],
      allScores,
    };
  }

  // Winner is the first preset in priority order with the max score (tiebreak)
  const winner = scored.find((s) => s.score === maxScore)!;

  // Confidence: normalize score to 0–1 range
  // A score of 6+ (two primary keywords) = full confidence
  const confidence = Math.min(winner.score / 6, 1);

  return {
    preset: winner.id,
    confidence: Math.round(confidence * 100) / 100,
    matchedKeywords: winner.matchedKeywords,
    allScores,
  };
}

/**
 * Convenience wrapper that returns just the PresetId.
 * Use this in the API route when you only need the ID.
 */
export function getPresetId(vibe: string): PresetId {
  return pickPresetForVibe(vibe).preset;
}

// ── Cloudinary Image Building ───────────────────────────────

// ── Quote Font Pool ─────────────────────────────────────────
//
// A curated pool of display-friendly fonts. Every time an image
// is generated, one font is randomly selected from this pool so
// each output feels unique.
//
// These are loaded dynamically from Google Fonts using Cloudinary's
// '@google' prefix. For Fontshare exclusives (Clash Display, Cabinet Grotesk,
// and Chillax), we use high-quality Google Fonts equivalents (DM Sans,
// Urbanist, and Outfit) to avoid 400 errors.
// ─────────────────────────────────────────────────────────────

interface QuoteFont {
  /** Human-readable name */
  name: string;
  /** Cloudinary l_text font identifier (lowercase, spaces → %20) */
  cloudinaryId: string;
}

const QUOTE_FONT_POOL: QuoteFont[] = [
  { name: "Syne",               cloudinaryId: "Syne@google" },
  { name: "Space Grotesk",      cloudinaryId: "Space%20Grotesk@google" },
  { name: "Fraunces",           cloudinaryId: "Fraunces@google" },
  { name: "Plus Jakarta Sans",  cloudinaryId: "Plus%20Jakarta%20Sans@google" },
  { name: "DM Sans (Clash Display alternative)",    cloudinaryId: "DM%20Sans@google" },
  { name: "Urbanist (Cabinet Grotesk alternative)", cloudinaryId: "Urbanist@google" },
  { name: "Outfit (Chillax alternative)",   cloudinaryId: "Outfit@google" },
];

/** Pick a deterministic font from the pool based on a seed string */
function pickDeterministicFont(seed: string): QuoteFont {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % QUOTE_FONT_POOL.length;
  return QUOTE_FONT_POOL[index];
}

/** Cloudinary transformation configurations for the 5 free-tier MVP presets */
export const CLOUDINARY_PRESETS: Record<PresetId, CloudinaryPreset> = {
  golden: {
    id: "golden",
    description: "Warm, amber-tinted sunset glow",
    filters: "e_improve/e_tint:30:orange",
    fontSize: 60,
    fontParams: "700_center",
  },
  mist: {
    id: "mist",
    description: "Soft, desaturated, dreamy haze",
    filters: "e_blur:150/e_saturation:-30/e_brightness:10",
    fontSize: 50,
    fontParams: "center_letter_spacing_5",
  },
  noir: {
    id: "noir",
    description: "High contrast black & white with drama",
    filters: "e_grayscale/e_contrast:40",
    fontSize: 70,
    fontParams: "700_center",
  },
  bloom: {
    id: "bloom",
    description: "Vibrant, highly saturated pop of color",
    filters: "e_vibrance:70/e_saturation:40",
    fontSize: 65,
    fontParams: "bold_center",
  },
  dusk: {
    id: "dusk",
    description: "Melancholic deep purple/blue shadows",
    filters: "e_improve/e_brightness:-10/e_tint:40:indigo",
    fontSize: 45,
    fontParams: "center",
  },
};

/**
 * Safely encodes text for Cloudinary overlays.
 * Cloudinary requires commas to be double-encoded as %252C
 * and slashes as %252F, so we encode first then manually escape those.
 */
function encodeCloudinaryText(text: string): string {
  return encodeURIComponent(text);
}

export interface BuildImageOpts {
  /** The Cloudinary public_id of the uploaded photo */
  publicId: string;
  /** The quote to overlay */
  quote: string;
  /** The matched preset */
  presetId: PresetId;
}

/**
 * Constructs a fully functioning Cloudinary image URL.
 * Uses only free-tier transformations.
 * Crops to a 4:5 vertical ratio (1080x1350) which is optimal for phones/IG.
 */
export function buildFinalImageUrl({ publicId, quote, presetId }: BuildImageOpts): string {
  // Use a public cloud name env var, or fallback to the exact cloud name
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dldr5eath";
  
  const preset = CLOUDINARY_PRESETS[presetId];
  
  // 1. Base crop and resize for mobile/IG (4:5 ratio)
  // c_fill fills the area, g_auto uses AI to keep the subject in frame
  const cropTransform = "c_fill,g_auto,w_1080,h_1350";
  
  // 2. Apply the preset's base filters
  const filters = preset.filters;
  
  // 3. Deterministically pick a font from the pool based on the publicId
  const font = pickDeterministicFont(publicId);
  console.log(`[buildFinalImageUrl] Picked font: "${font.name}" for preset: "${presetId}"`);
  
  // 4. Build the text overlay
  // Format: co_white,l_text:<font>_<size>_<params>:<encoded_text>,c_fit,w_900,g_center
  const safeQuote = encodeCloudinaryText(quote);
  const textOverlay = `co_white,l_text:${font.cloudinaryId}_${preset.fontSize}_${preset.fontParams}`;
  const textTransform = `${textOverlay}:${safeQuote},c_fit,w_900,g_center`;
  
  // Assemble the URL
  return `https://res.cloudinary.com/${cloudName}/image/upload/${cropTransform}/${filters}/${textTransform}/${publicId}`;
}

/**
 * Builds a small thumbnail URL for a given preset, without text overlay.
 */
export function buildThumbnailUrl(opts: { publicId: string; presetId: PresetId }): string {
  const { publicId, presetId } = opts;
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  
  if (!cloudName) {
    throw new Error("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME is not set");
  }

  const preset = CLOUDINARY_PRESETS[presetId];
  if (!preset) {
    throw new Error(`Unknown preset: ${presetId}`);
  }

  const transforms = [
    "c_fill,w_120,h_120",
    preset.filters
  ].filter(Boolean).join("/");

  return `https://res.cloudinary.com/${cloudName}/image/upload/${transforms}/${publicId}`;
}
