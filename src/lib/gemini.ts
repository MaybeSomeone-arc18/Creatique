// lib/gemini.ts
import type { PresetId } from "@/types";

const VALID_PRESET_IDS: readonly string[] = ["golden", "mist", "noir", "bloom", "dusk"] as const;

export interface VibeResponse {
  quote: string;
  presetId: PresetId;
}

export async function askGeminiForVibe(vibeText: string): Promise<VibeResponse> {
  console.log(`[Gemini] askGeminiForVibe called with vibeText: "${vibeText}"`);

  const apiKey = process.env.GEMINI_API_KEY;
  console.log("[Gemini] key present?", !!apiKey);

  if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE") {
    const errorMsg = "Missing or placeholder GEMINI_API_KEY — set a real key in .env.local";
    console.error("[Gemini]", errorMsg);
    throw new Error(errorMsg);
  }

  const prompt = `You are the quote brain for Creatique, a phone-first app that overlays exactly one short quote on a user's photo.

INPUT: a "vibe" sentence from the user.

OUTPUT: strict JSON only — no markdown fences, no explanation, no extra text.
Format: {"quote": "...", "presetId": "golden" | "mist" | "noir" | "bloom" | "dusk"}

RULES:
- "quote": max 120 characters. Emotionally specific and modern. NOT generic inspirational poster ("live laugh love" etc.). Should feel like something a real person would caption on Instagram.
- No hate, self-harm, explicit, or sexual content.
- "presetId" mapping:
  - "noir": dark, melancholic, night, grayscale, urban edge
  - "golden": warm, sunset, nostalgic, cozy, amber
  - "mist": soft, quiet, dreamy, ethereal, calm
  - "bloom": bright, hopeful, colorful, joyful, vibrant
  - "dusk": in-between, bittersweet, reflective, twilight, longing

Respond with ONLY the JSON object. No markdown code fences. No explanation before or after.

User's vibe: "${vibeText}"`;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.9,
          maxOutputTokens: 1024,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              quote: { type: "STRING" },
              presetId: { type: "STRING", enum: ["golden", "mist", "noir", "bloom", "dusk"] },
            },
            required: ["quote", "presetId"],
          },
        },
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "");
      throw new Error(
        `Gemini API HTTP ${response.status} ${response.statusText}: ${errorBody.slice(0, 200)}`
      );
    }

    const data = await response.json();

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error(
        `Invalid Gemini response structure (no text in candidates[0].content.parts[0]). ` +
        `Keys: ${JSON.stringify(Object.keys(data || {}))}`
      );
    }

    console.log(`[Gemini] raw response text: "${text.slice(0, 300)}"`);

    let jsonStr = text.trim();
    if (jsonStr.startsWith("```")) {
      jsonStr = jsonStr.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "");
    }

    const startIdx = jsonStr.indexOf("{");
    const endIdx = jsonStr.lastIndexOf("}");
    if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
      throw new Error(`No JSON object found in Gemini response. Raw: "${text.slice(0, 200)}"`);
    }
    jsonStr = jsonStr.slice(startIdx, endIdx + 1);

    let parsed: { quote?: string; presetId?: string };
    try {
      parsed = JSON.parse(jsonStr);
    } catch (parseErr: unknown) {
      const msg = parseErr instanceof Error ? parseErr.message : String(parseErr);
      console.error("[Gemini] JSON parse error:", msg, "Raw text:", jsonStr);
      throw new Error(
        `Failed to JSON.parse Gemini output: ${msg}. Raw: "${jsonStr.slice(0, 200)}"`
      );
    }

    if (!parsed.quote || typeof parsed.quote !== "string") {
      throw new Error(
        `Gemini JSON missing or invalid "quote" field. Parsed: ${JSON.stringify(parsed)}`
      );
    }
    if (!parsed.presetId || typeof parsed.presetId !== "string") {
      throw new Error(
        `Gemini JSON missing or invalid "presetId" field. Parsed: ${JSON.stringify(parsed)}`
      );
    }

    const normalizedPresetId = parsed.presetId.toLowerCase().trim();
    if (!VALID_PRESET_IDS.includes(normalizedPresetId)) {
      console.warn(
        `[Gemini] Hallucinated presetId "${parsed.presetId}", defaulting to "golden"`
      );
    }
    const finalPresetId: PresetId = VALID_PRESET_IDS.includes(normalizedPresetId)
      ? (normalizedPresetId as PresetId)
      : "golden";

    const finalQuote = parsed.quote.slice(0, 120);

    const result: VibeResponse = {
      quote: finalQuote,
      presetId: finalPresetId,
    };

    console.log("[Gemini] askGeminiForVibe succeeded:", result);
    return result;
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[Gemini] askGeminiForVibe threw:", msg);
    throw error;
  }
}
