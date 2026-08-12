/**
 * Quick smoke test for the vibe → preset engine.
 * Run: npx tsx src/lib/__tests__/style-presets.test.ts
 */
import { pickPresetForVibe } from "../style-presets";

const TEST_CASES: [string, string][] = [
  // ── Golden ──
  ["golden hour nostalgia", "golden"],
  ["warm sunset on the beach", "golden"],
  ["cozy autumn morning", "golden"],
  ["vintage summer", "golden"],

  // ── Mist ──
  ["dreamy foggy morning", "mist"],
  ["floating in the clouds", "mist"],
  ["peaceful and serene", "mist"],
  ["hazy ethereal vibes", "mist"],

  // ── Noir ──
  ["dark city night", "noir"],
  ["moody neon streets", "noir"],
  ["cinematic shadows", "noir"],
  ["midnight mystery", "noir"],

  // ── Bloom ──
  ["spring flowers and joy", "bloom"],
  ["vibrant colorful energy", "bloom"],
  ["happy celebration", "bloom"],
  ["bright and alive", "bloom"],

  // ── Dusk ──
  ["lonely twilight", "dusk"],
  ["sad and missing you", "dusk"],
  ["bittersweet farewell", "dusk"],
  ["melancholy reflection", "dusk"],

  // ── Edge cases ──
  ["asdfghjkl", "golden"],         // gibberish → default
  ["", "golden"],                   // empty → default
  ["   ", "golden"],                // whitespace → default
  ["rainy night city", "noir"],    // rain overlaps mist+dusk, but night+city → noir
];

let passed = 0;
let failed = 0;

console.log("🧪 Vibe → Preset Engine Tests\n");

for (const [vibe, expected] of TEST_CASES) {
  const result = pickPresetForVibe(vibe);
  const ok = result.preset === expected;

  if (ok) {
    passed++;
    console.log(`  ✅ "${vibe}" → ${result.preset} (${result.confidence})`);
  } else {
    failed++;
    console.log(
      `  ❌ "${vibe}" → ${result.preset} (expected ${expected})`,
      `\n     scores:`,
      result.allScores,
      `\n     matched:`,
      result.matchedKeywords
    );
  }
}

console.log(`\n📊 ${passed}/${passed + failed} passed`);

if (failed > 0) {
  process.exit(1);
}
