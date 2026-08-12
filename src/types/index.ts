// ── Creatique Core Types ────────────────────────────────────

/** The 5 fixed style presets — each maps to a Cloudinary transformation + overlay style */
export type PresetId = "golden" | "mist" | "noir" | "bloom" | "dusk";

/** Metadata describing what each preset feels like, used for UI display */
export interface PresetMeta {
  id: PresetId;
  /** Short human label for the preset */
  label: string;
  /** One-line emotional description */
  mood: string;
  /** Emoji glyph for quick recognition */
  emoji: string;
  /** Dominant color hex — used for UI accents when this preset is active */
  accentColor: string;
}

/** Cloudinary transformation configuration for a preset */
export interface CloudinaryPreset {
  id: PresetId;
  description: string;
  /** Base image filters (e.g. "e_art:incognito", "e_tint:100:orange") */
  filters: string;
  /** Font size for the quote overlay */
  fontSize: number;
  /** Font weight/style params (e.g. "bold_center" or "center") */
  fontParams: string;
}

/** Full result returned by the vibe engine */
export interface VibeResult {
  preset: PresetId;
  /** The quote to overlay on the image */
  quote: string;
  /** Confidence score 0–1 for the preset match (useful for debugging) */
  confidence: number;
}

// ── API Contract: POST /api/vibe ────────────────────────────

/** Request body for POST /api/vibe */
export interface VibeRequest {
  /** The user's free-text vibe description (max 80 chars) */
  vibe: string;
  /**
   * Optional: user-provided custom quote. If set, we skip the quote bank
   * and use this directly. Enables the "write your own" flow.
   */
  customQuote?: string;
}

/** Response body from POST /api/vibe */
export interface VibeResponse {
  /** The matched style preset */
  preset: PresetId;
  /** The selected (or user-provided) quote */
  quote: string;
  /** Where the quote came from: Gemini AI, user-provided, or the curated fallback bank */
  quoteSource: "gemini" | "custom" | "curated-fallback";
  /** Confidence score 0–1 for the preset match */
  confidence: number;
  /** Debug: which keywords triggered the preset match */
  matchedKeywords: string[];
}

// ── Preset catalog ──────────────────────────────────────────

export const PRESET_CATALOG: Record<PresetId, PresetMeta> = {
  golden: {
    id: "golden",
    label: "Golden Hour",
    mood: "Warm, nostalgic, sun-kissed — like the last light of a perfect day",
    emoji: "🌅",
    accentColor: "#f59e0b",
  },
  mist: {
    id: "mist",
    label: "Soft Mist",
    mood: "Dreamy, ethereal, gentle — like waking up in a cloud",
    emoji: "🌫️",
    accentColor: "#94a3b8",
  },
  noir: {
    id: "noir",
    label: "Noir",
    mood: "Dark, moody, dramatic — shadows and city lights",
    emoji: "🌑",
    accentColor: "#6366f1",
  },
  bloom: {
    id: "bloom",
    label: "Bloom",
    mood: "Vibrant, joyful, alive — saturated colors and pure energy",
    emoji: "🌸",
    accentColor: "#ec4899",
  },
  dusk: {
    id: "dusk",
    label: "Dusk",
    mood: "Melancholic, reflective, bittersweet — twilight and quiet longing",
    emoji: "🌆",
    accentColor: "#8b5cf6",
  },
};
