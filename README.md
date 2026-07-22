# SignBridge

ASL Text & Speech-to-Sign web app. Type or speak a sentence and watch it played back as a
sequence of ASL sign clips, resolved through a sentence → phrase → word → fingerspell
priority cascade.

## Tech Stack

- React + Vite
- Tailwind CSS
- Web Speech API (speech input, Chrome/Edge only)
- Vitest (resolver test suite)
- Self-recorded ASL clip dataset (see below) — not WLASL

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Run the dev server

```bash
npm run dev
```

Open http://localhost:5173

The app works immediately with zero recorded clips: every sign bank entry starts as
`status: "pending"` and renders as a gloss-labeled placeholder card instead of a video, so
the full resolution/playback pipeline can be exercised before any filming happens.

### 3. Run tests

```bash
npm run test
```

## Dataset: five banks, not one dictionary

Signs live in `src/data/{sentences,phrases,words,numbers,letters}.json`, each an array of
entries shaped like:

```json
{
  "id": "word_happy",
  "type": "word",
  "gloss": "HAPPY",
  "english_variants": ["happy"],
  "filepath": "signs/words/happy.mp4",
  "duration_ms": 600,
  "neutral_start": true,
  "neutral_end": true,
  "status": "pending",
  "verified_by": "",
  "notes": ""
}
```

See `SIGNBRIDGE_CONTEXT.md` (repo root, one level up) for the full schema and *recording
standards* — camera setup, neutral start/end pose, framing — that make stitched clips look
like one continuous motion instead of a jump cut. Follow those before recording anything.

`letters.json` and `numbers.json` are generated, not hand-written:

```bash
npm run generate:banks
```

regenerates them from `scripts/generate-letter-number-banks.js`. `words.json`,
`phrases.json`, and `sentences.json` are hand-curated — edit them directly.

## Bootstrapping with WLASL (optional)

Before any self-recording happens, you can populate the word bank with real video from
the [WLASL-processed dataset](https://www.kaggle.com/datasets/risangbaskoro/wlasl-processed)
(Kaggle) so the app plays actual clips instead of gloss placeholders:

1. Download and extract the dataset locally (Kaggle account required). You should end up
   with a folder containing `WLASL_v0.3.json` and a `videos/` subfolder of `.mp4` files.
2. Run:
   ```bash
   npm run ingest:wlasl -- --dataset /path/to/wlasl-processed
   ```
   This matches existing `words.json` entries to WLASL glosses by `english_variants`,
   copies the first available clip for each into `public/signs/words/`, and flips
   `status` to `"recorded"`.
3. Add `--expand` (optionally with `--limit N`) to also pull in WLASL glosses that aren't
   already in the word bank, appending new entries instead of only filling existing ones.

**This is a bootstrap, not the end state.** WLASL clips come from many different signers
with inconsistent framing/background/lighting and no shared neutral start/end pose — the
exact problem `SIGNBRIDGE_CONTEXT.md` #2 documents self-recording as the fix for. Every
WLASL-sourced entry is tagged `notes: "WLASL placeholder -- pending re-record..."` and gets
`neutral_start`/`neutral_end` set to `false`, so they're easy to find and swap out later —
follow the "Adding a recorded clip" steps below to replace them one at a time with
self-recorded footage, same as any other pending entry.

WLASL is licensed under C-UDA (academic/non-commercial use only) — fine for development
and demos, not for a commercial deployment. Also note that mixing WLASL and self-recorded
clips within the same played-back sentence will look visually inconsistent (different
signers, no matching neutral pose) until enough of the bank has been replaced.

## Adding a recorded clip

1. Record the sign per the standards in `SIGNBRIDGE_CONTEXT.md` #2.
2. Trim to just the sign motion (neutral pose at both ends), drop the file into
   `public/signs/<words|phrases|sentences|letters|numbers>/`.
3. Find (or add) the entry in the matching bank JSON file, point `filepath` at the new
   file, set an accurate `duration_ms`, and flip `status` to `"recorded"`.
4. Fill in `verified_by` once someone's checked the sign against a reliable ASL reference.

The in-app "Progress" panel (header button) shows recorded-vs-pending counts per bank, plus
every word that's fallen through to fingerspelling this session — that list is your
prioritized recording backlog.

## Resolution priority

Highest to lowest, per `SIGNBRIDGE_CONTEXT.md` #1 and implemented in `src/utils/resolver.js`:

1. Exact sentence match
2. Phrase/chunk match
3. Word-by-word (normalized + lemmatized), numbers via their own bank
4. Fingerspelling fallback, letter by letter

Word-by-word fallback follows English word order, not native ASL grammar — a known,
documented limitation (see `SIGNBRIDGE_CONTEXT.md` #8). Only sentence/phrase entries are
signed in correct ASL order.

## Deployment (Vercel)

```bash
npm run build
npx vercel --prod
```

Real recorded clips are large binaries and gitignored (`public/signs/**/*.mp4`) — only the
JSON banks and folder structure are tracked. If clips exceed Vercel's 100MB free limit, host
them on a CDN (e.g. Cloudflare R2) and point `filepath` at the absolute URL instead.

## Browser Compatibility

| Feature | Chrome | Edge | Firefox | Safari |
|---|---|---|---|---|
| Sign playback | ✅ | ✅ | ✅ | ✅ |
| Speech input | ✅ | ✅ | ❌ | ❌ |

## Known limitations

- Word-by-word fallback follows English word order, not ASL grammar (see above).
- Fingerspelling triggers whenever a word isn't in any bank yet — not a judgment about
  whether it "should" have a dedicated sign.
- Non-manual markers, classifiers/spatial grammar, and full text-to-ASL-gloss translation
  are explicitly out of scope (`SIGNBRIDGE_CONTEXT.md` #8).

## Future Extensions

- Ghanaian Sign Language (GSL) support
- Offline PWA mode
- Pose-based avatar rendering (`SIGNBRIDGE_PRD.md` Phase 7)
