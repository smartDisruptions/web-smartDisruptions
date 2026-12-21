// Every page under /built posts with its own picture (src/lib/shareCard.ts,
// buildCard). This fails when a build is added without one, so a new game
// never falls back to a picture that isn't there.
import { existsSync } from 'node:fs';
import { apps } from '../src/data/apps.ts';
import { projects, PROJECT_APP_SLUGS } from '../src/data/projects.ts';

const projectSlugs = projects.map((p) => p.slug);
const slugs = [
  ...projectSlugs,
  ...apps
    .map((a) => a.slug)
    .filter((s) => !PROJECT_APP_SLUGS[s] && !projectSlugs.includes(s)),
];
const missing = slugs.filter(
  (s) => !existsSync(`public/images/apps/${s}-og.jpg`)
);
if (missing.length) {
  console.error(
    `Missing share picture (public/images/apps/<slug>-og.jpg, 1200 x 630) for: ${missing.join(', ')}`
  );
  process.exit(1);
}
console.log(`share cards: ${slugs.length} builds, each with its own picture`);
