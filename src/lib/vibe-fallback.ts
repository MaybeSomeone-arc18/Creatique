// lib/vibe-fallback.ts
import { pickPresetForVibe } from "@/lib/style-presets";
import { pickQuoteForVibe } from "@/lib/quotes";
import type { PresetId } from "@/types";

export function pickRuleBasedVibe(vibeText: string): { quote: string; presetId: PresetId } {
  const presetMatch = pickPresetForVibe(vibeText);
  const quote = pickQuoteForVibe(vibeText, presetMatch.preset);
  
  return {
    quote,
    presetId: presetMatch.preset,
  };
}
