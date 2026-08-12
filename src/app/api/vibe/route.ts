// app/api/vibe/route.ts
import { NextResponse } from "next/server";
import { askGeminiForVibe } from "@/lib/gemini";
import { pickRuleBasedVibe } from "@/lib/vibe-fallback";
import type { VibeRequest } from "@/types";

/**
 * POST /api/vibe
 *
 * Takes a vibe string, attempts Gemini-powered quote + preset generation.
 * Falls back to deterministic rule-based matching if Gemini fails.
 *
 * Response shape: { quote, presetId, preset, quoteSource }
 *   - preset is an alias for presetId (backward compat with frontend using data.preset)
 */
export async function POST(request: Request) {
  console.log("GEMINI KEY EXISTS:", !!process.env.GEMINI_API_KEY);
  try {
    const body = (await request.json()) as VibeRequest;

    // ── Validate input ──
    if (!body.vibe || typeof body.vibe !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'vibe' field" },
        { status: 400 }
      );
    }

    // Allow up to 200 chars for richer Gemini context (was 80)
    const vibeText = body.vibe.trim().slice(0, 200);

    if (vibeText.length === 0) {
      return NextResponse.json(
        { error: "'vibe' cannot be empty" },
        { status: 400 }
      );
    }

    console.log(`[vibe route] Received vibe: "${vibeText}"`);

    // ── Attempt Gemini First ──
    try {
      const { quote, presetId } = await askGeminiForVibe(vibeText);

      console.log("[vibe route] ✅ Gemini success — presetId:", presetId, "quote:", quote);

      return NextResponse.json({
        quote,
        presetId,
        preset: presetId,          // backward compat: frontend reads data.preset
        quoteSource: "gemini",
      });
    } catch (geminiError: unknown) {
      const errMsg = geminiError instanceof Error ? geminiError.message : String(geminiError);
      console.error("[vibe route] ❌ Gemini error, using fallback:", geminiError);

      // ── Fallback to Rule-based ──
      const fallback = pickRuleBasedVibe(vibeText);

      // Handle custom quote override
      const hasCustomQuote =
        body.customQuote &&
        typeof body.customQuote === "string" &&
        body.customQuote.trim().length > 0;

      const finalQuote = hasCustomQuote
        ? body.customQuote!.trim().slice(0, 200)
        : fallback.quote;

      const source = hasCustomQuote ? "custom" : "curated-fallback";

      console.log(
        `[vibe route] Fallback result — source: "${source}", presetId: "${fallback.presetId}", quote: "${finalQuote}"`
      );

      return NextResponse.json({
        quote: finalQuote,
        presetId: fallback.presetId,
        preset: fallback.presetId,  // backward compat
        quoteSource: source,
      });
    }
  } catch (err: unknown) {
    console.error("[vibe route] ❌ Failed to parse request body", err);
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}
