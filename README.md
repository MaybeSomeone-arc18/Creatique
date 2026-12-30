# Creatique

I take a lot of photos and never know what to write on them. Creatique takes one photo and one line of feeling, and gives the photo back with a single short quote on it in one of five styles.

It is a phone-first web app with four screens: upload, name the vibe, wait, download.

## How it works

1. You pick a photo. It uploads from the browser straight to Cloudinary with an unsigned preset.
2. You type the vibe as a sentence.
3. `POST /api/vibe` asks Gemini for a quote of at most 120 characters and one preset id, as strict JSON. If the key is missing or the call fails, `pickRuleBasedVibe` answers instead: a weighted keyword scorer picks the preset in `src/lib/style-presets.ts`, and `src/lib/quotes.ts` picks a quote from a hand-written bank.
4. The finished image is a Cloudinary transformation URL: filters plus a text overlay per preset, built in `buildFinalImageUrl`. The server never touches pixels.

The five presets are `golden`, `mist`, `noir`, `bloom` and `dusk`.

## Stack

Next.js 16 with the App Router, React 19, Tailwind 4, TypeScript. No database and no accounts. Nothing a visitor uploads or types is stored on the server.

## Run it

```bash
cp .env.example .env.local   # fill in the three values below
npm install
npm run dev                  # http://localhost:3000
```

| Variable | What it is |
|:---|:---|
| `GEMINI_API_KEY` | Server side only. Read in `src/lib/gemini.ts`. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloud name used for the upload and for every transformation URL. |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Unsigned upload preset. |

## Tests

The quote bank and the preset scorer have smoke tests in `src/lib/__tests__/`. They run as plain scripts:

```bash
npx tsx src/lib/__tests__/quotes.test.ts
npx tsx src/lib/__tests__/style-presets.test.ts
```

There is no `test` script in `package.json` yet, so nothing runs them automatically.

## What is rough

- The quote is only as good as the model's mood that day. The fallback is a keyword table, so similar inputs get the same line.
- The preset pick is a weighted keyword score, not a learned model. `golden` is the default when nothing matches.
- The image only exists as a Cloudinary URL. There is no local renderer, so the app needs a Cloudinary account to do anything at all.
