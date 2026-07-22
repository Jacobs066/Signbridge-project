/**
 * scripts/ingest-wlasl.js
 *
 * Bootstraps word-bank clips from the WLASL-processed dataset (Kaggle:
 * risangbaskoro/wlasl-processed) so the app can play real video before any
 * self-recording happens. WLASL entries are marked as placeholders in
 * `notes` -- see README "Bootstrapping with WLASL" -- since they come from
 * different signers/setups per clip and are expected to be replaced by
 * self-recorded clips later (SIGNBRIDGE_CONTEXT.md #2).
 *
 * Expects a local extraction of the dataset containing:
 *   <dataset>/WLASL_v0.3.json
 *   <dataset>/videos/<video_id>.mp4   (or start_kit/videos/<video_id>.mp4)
 *
 * Usage:
 *   node scripts/ingest-wlasl.js --dataset ./wlasl-processed
 *   node scripts/ingest-wlasl.js --dataset ./wlasl-processed --expand --limit 50
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, '..');

function parseArgs(argv) {
  const args = { expand: false, limit: Infinity };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dataset') args.dataset = argv[++i];
    else if (a === '--expand') args.expand = true;
    else if (a === '--limit') args.limit = Number(argv[++i]);
    else if (a === '--out-dir') args.outDir = argv[++i];
  }
  return args;
}

function findVideosDir(datasetDir) {
  const candidates = ['videos', path.join('start_kit', 'videos')];
  for (const candidate of candidates) {
    const full = path.join(datasetDir, candidate);
    if (fs.existsSync(full)) return full;
  }
  throw new Error(
    `Could not find a videos/ folder under ${datasetDir}. ` +
    `Checked: ${candidates.join(', ')}. Pass the extracted dataset root via --dataset.`
  );
}

function computeDurationMs(instance) {
  const { frame_start, frame_end, fps } = instance;
  if (!fps || frame_end == null || frame_end < 0 || frame_start == null) return null;
  const frames = frame_end - frame_start;
  if (frames <= 0) return null;
  return Math.round((frames / fps) * 1000);
}

function pickInstance(instances, videosDir) {
  for (const instance of instances) {
    const candidate = path.join(videosDir, `${instance.video_id}.mp4`);
    if (fs.existsSync(candidate)) return { instance, src: candidate };
  }
  return null;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.dataset) {
    console.error('Usage: node scripts/ingest-wlasl.js --dataset <path-to-wlasl-processed> [--expand] [--limit N]');
    process.exit(1);
  }

  const datasetDir = path.resolve(args.dataset);
  const metadataPath = path.join(datasetDir, 'WLASL_v0.3.json');
  if (!fs.existsSync(metadataPath)) {
    console.error(`Missing ${metadataPath}. --dataset must point at the extracted WLASL-processed folder.`);
    process.exit(1);
  }

  const videosDir = findVideosDir(datasetDir);
  const glossList = JSON.parse(fs.readFileSync(metadataPath, 'utf-8'));

  const glossMap = new Map();
  for (const entry of glossList) {
    glossMap.set(entry.gloss.toLowerCase(), entry.instances || []);
  }

  const wordsPath = path.join(repoRoot, 'src/data/words.json');
  const wordsBank = JSON.parse(fs.readFileSync(wordsPath, 'utf-8'));

  const outDir = args.outDir
    ? path.resolve(args.outDir)
    : path.join(repoRoot, 'public/signs/words');
  fs.mkdirSync(outDir, { recursive: true });

  let matched = 0;
  let copied = 0;
  let skippedNoVideo = 0;
  const noMatch = [];

  for (const entry of wordsBank.entries) {
    if (entry.status === 'recorded') continue;

    const gloss = entry.english_variants.find((v) => glossMap.has(v));
    if (!gloss) {
      noMatch.push(entry.gloss);
      continue;
    }
    matched++;

    const picked = pickInstance(glossMap.get(gloss), videosDir);
    if (!picked) {
      skippedNoVideo++;
      console.warn(`No downloadable video found for gloss "${gloss}" (${entry.id}) -- all instances missing.`);
      continue;
    }

    const filename = path.basename(entry.filepath);
    const destPath = path.join(outDir, filename);
    fs.copyFileSync(picked.src, destPath);
    copied++;

    const duration = computeDurationMs(picked.instance);
    entry.duration_ms = duration ?? entry.duration_ms;
    entry.neutral_start = false;
    entry.neutral_end = false;
    entry.status = 'recorded';
    entry.notes = 'WLASL placeholder -- pending re-record per SIGNBRIDGE_CONTEXT.md #2';
  }

  let added = 0;
  if (args.expand) {
    const existingGlosses = new Set(
      wordsBank.entries.flatMap((e) => e.english_variants)
    );
    for (const [gloss, instances] of glossMap.entries()) {
      if (added >= args.limit) break;
      if (existingGlosses.has(gloss)) continue;

      const picked = pickInstance(instances, videosDir);
      if (!picked) continue;

      const id = `word_${gloss.replace(/[^a-z0-9]+/g, '_')}`;
      const filename = `${gloss.replace(/[^a-z0-9]+/g, '_')}.mp4`;
      const destPath = path.join(outDir, filename);
      fs.copyFileSync(picked.src, destPath);

      wordsBank.entries.push({
        id,
        type: 'word',
        gloss: gloss.toUpperCase(),
        english_variants: [gloss],
        filepath: `signs/words/${filename}`,
        duration_ms: computeDurationMs(picked.instance) ?? 600,
        neutral_start: false,
        neutral_end: false,
        status: 'recorded',
        verified_by: '',
        notes: 'WLASL placeholder -- pending re-record per SIGNBRIDGE_CONTEXT.md #2',
      });
      added++;
      copied++;
    }
  }

  fs.writeFileSync(wordsPath, JSON.stringify(wordsBank, null, 2) + '\n');

  console.log(`Matched ${matched} existing entries to WLASL glosses, copied ${copied} clips.`);
  if (skippedNoVideo) console.log(`${skippedNoVideo} matched glosses had no downloadable video instance.`);
  if (args.expand) console.log(`Added ${added} new entries via --expand.`);
  if (noMatch.length) console.log(`No WLASL gloss found for: ${noMatch.join(', ')}`);
}

main();
