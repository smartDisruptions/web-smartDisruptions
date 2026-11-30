/**
 * The Arcade's screens, made small ahead of time.
 *
 *   npm run arcade:thumbs        make any that are missing or out of date
 *   npm run test:arcade          check only; fails if one is missing or stale
 *
 * Every cabinet on /games and /games/archive shows its game's screenshot, and
 * the featured cabinet shows a wide one. The originals are 1200–1600 px, and
 * they went to every screen at that size: a phone downloaded about 520 KB
 * more than it drew (Lighthouse, 2026-11-30), Neo Dojo Survivors' 244 KB
 * screenshot alone to fill a box 317 px wide.
 *
 * So each is made here at 480 and 880 px wide (the featured one at 1280 too),
 * in the original's own proportions; the CSS crops them exactly as it crops
 * the original. The page lists them in `srcset` with the original last, so a
 * browser takes the smallest one that is still sharp at its screen's density:
 * 880 for a 317 px cabinet on a 2.75× phone, 480 for a 305 px one on a 1×
 * desktop. Nothing looks softer; the bytes just match the box. The same
 * approach, and the reason it isn't next/image, as scripts/make-wall-thumbs.mjs.
 *
 * arcade-thumbs.json (in src/app/games) maps each screenshot to its sizes and
 * the hash of the screenshot they were made from. A screenshot without an
 * entry yet falls back to the original alone: slower, never broken.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {
  apps,
  ARCADE_SLUGS,
  ARCADE_ARCHIVE_SLUGS,
  ARCADE_FEATURED_SCREEN,
} from '../src/data/apps.ts';

const QUALITY = 76;
const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public/images/arcade');
const MANIFEST = path.join(ROOT, 'src/app/games/arcade-thumbs.json');
const check = process.argv.includes('--check');

const cabinetScreens = [...ARCADE_SLUGS, ...ARCADE_ARCHIVE_SLUGS]
  .map((s) => apps.find((a) => a.slug === s)?.thumbnailUrl)
  .filter(Boolean);
/** [screenshot, widths to make] */
const jobs = [
  ...[...new Set(cabinetScreens)].map((src) => [src, [480, 880]]),
  [ARCADE_FEATURED_SCREEN, [480, 880, 1280]],
];

const hashOf = (file) =>
  createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 12);
/** /images/apps/tumbler-thumbnail.webp, 480 → /images/arcade/tumbler-thumbnail-480.webp */
const sizedFor = (src, w) =>
  `/images/arcade/${path.basename(src).replace(/\.[a-z0-9]+$/i, '')}-${w}.webp`;

const old = existsSync(MANIFEST)
  ? JSON.parse(readFileSync(MANIFEST, 'utf8'))
  : {};
const next = {};
const problems = [];
let made = 0;
if (!check) mkdirSync(OUT_DIR, { recursive: true });

for (const [src, widths] of jobs) {
  const file = path.join(ROOT, 'public', src);
  if (!existsSync(file)) {
    problems.push(`${src}: the screenshot itself is missing`);
    continue;
  }
  const hash = hashOf(file);
  const { width } = await sharp(file).metadata();
  const want = widths.filter((w) => w < width);
  const sizes = Object.fromEntries(want.map((w) => [w, sizedFor(src, w)]));
  const fresh =
    old[src]?.hash === hash &&
    JSON.stringify(Object.keys(old[src].sizes)) ===
      JSON.stringify(Object.keys(sizes)) &&
    Object.values(sizes).every((f) => existsSync(path.join(ROOT, 'public', f)));
  if (fresh) {
    next[src] = old[src];
    continue;
  }
  if (check) {
    problems.push(
      `${src}: ${old[src] ? 'its sizes were made from an older screenshot' : 'no sizes yet'}`
    );
    continue;
  }
  for (const w of want) {
    await sharp(file)
      .resize({ width: w })
      .webp({ quality: QUALITY, effort: 6 })
      .toFile(path.join(ROOT, 'public', sizes[w]));
    made++;
  }
  next[src] = { hash, width, sizes };
}

if (check) {
  if (problems.length) {
    console.error(
      `The Arcade's screen sizes are out of date (run npm run arcade:thumbs):\n  ${problems.join('\n  ')}`
    );
    process.exit(1);
  }
  console.log(`arcade screens: all ${jobs.length} present and current`);
} else {
  const sorted = Object.fromEntries(
    Object.keys(next)
      .sort()
      .map((k) => [k, next[k]])
  );
  writeFileSync(MANIFEST, JSON.stringify(sorted, null, 2) + '\n');
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  console.log(
    `arcade screens: made ${made} files for ${jobs.length} screenshots`
  );
}
