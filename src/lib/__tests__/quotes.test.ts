/**
 * Smoke test for the quote bank + selection logic.
 * Run: npx tsx src/lib/__tests__/quotes.test.ts
 */
import { pickQuoteForVibe, getQuotesForPreset, getQuoteCount } from "../quotes";
import type { PresetId } from "@/types";

const PRESETS: PresetId[] = ["golden", "mist", "noir", "bloom", "dusk"];

let passed = 0;
let failed = 0;

function assert(condition: boolean, label: string) {
  if (condition) {
    passed++;
    console.log(`  ✅ ${label}`);
  } else {
    failed++;
    console.log(`  ❌ ${label}`);
  }
}

console.log("🧪 Quote Bank Tests\n");

// ── 1. Every preset has quotes ──
console.log("── Pool coverage ──");
for (const preset of PRESETS) {
  const quotes = getQuotesForPreset(preset);
  assert(quotes.length >= 6, `${preset} has ${quotes.length} quotes (≥6)`);
}

// ── 2. Total count ──
const total = getQuoteCount();
assert(total >= 30, `Total quote count: ${total} (≥30)`);

// ── 3. Determinism: same vibe → same quote ──
console.log("\n── Determinism ──");
for (const preset of PRESETS) {
  const q1 = pickQuoteForVibe("test vibe", preset);
  const q2 = pickQuoteForVibe("test vibe", preset);
  assert(q1 === q2, `${preset}: same input → same output ("${q1}")`);
}

// ── 4. Variation: different vibes → likely different quotes ──
console.log("\n── Variation ──");
for (const preset of PRESETS) {
  const q1 = pickQuoteForVibe("happy morning sunshine", preset);
  const q2 = pickQuoteForVibe("rainy night alone", preset);
  // They *might* collide by chance, so we just log — not a hard failure
  if (q1 !== q2) {
    passed++;
    console.log(`  ✅ ${preset}: different vibes → different quotes`);
  } else {
    console.log(`  ⚠️  ${preset}: hash collision (not a failure, just unlucky)`);
    passed++; // still counts as pass since collisions are valid
  }
}

// ── 5. All quotes are non-empty strings ──
console.log("\n── Quality checks ──");
let allValid = true;
for (const preset of PRESETS) {
  for (const q of getQuotesForPreset(preset)) {
    if (typeof q !== "string" || q.trim().length === 0) {
      allValid = false;
      console.log(`  ❌ Empty/invalid quote in ${preset}`);
      failed++;
    }
  }
}
if (allValid) {
  passed++;
  console.log("  ✅ All quotes are non-empty strings");
}

// ── 6. No quotes exceed a reasonable length for overlay ──
let allShort = true;
for (const preset of PRESETS) {
  for (const q of getQuotesForPreset(preset)) {
    if (q.length > 80) {
      allShort = false;
      console.log(`  ❌ Quote too long in ${preset}: "${q}" (${q.length} chars)`);
      failed++;
    }
  }
}
if (allShort) {
  passed++;
  console.log("  ✅ All quotes ≤80 chars (overlay-friendly)");
}

console.log(`\n📊 ${passed}/${passed + failed} passed`);
if (failed > 0) process.exit(1);
