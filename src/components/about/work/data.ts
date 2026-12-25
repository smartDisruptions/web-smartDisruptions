import { apps, GAME_SLUGS, getAppBySlug, type App } from '@/data/apps';
import {
  getProjectBySlug,
  kindsOfProject,
  projects,
  type Project,
  type ProjectPart,
} from '@/data/projects';
import { BUILT_COVERED, builtCatalogueApps } from '@/data/built';
import { FEATURED_SLUGS, SHOWCASE, type Showcase } from '@/data/showcase';
import type { WallItem } from '@/components/built/ArmoryWall';
import { markFor } from '@/components/built/media';

/**
 * The work on /about, as lists: what What I Built showed before it was
 * folded into About (October 2026). The receipt counts them and the wall
 * hangs them, its chips sorting them by the same rule (`kindsOf`), so the
 * counts and the plaques can't drift from each other. The underlying filters live in src/data/built.ts, which
 * the home page's receipts band counts from too.
 */

/** The anchor the wall sits under, which the receipt's lines open. */
export const WORK_IDS = {
  wall: 'wall',
} as const;

/** A project with a write-up, in the shape the four are drawn in. */
function fromProject(p: Project): Showcase {
  // The project's own picture is the website; a part with a different
  // picture (Broom & Blade's game) gets a second device beside it.
  const side = p.parts.find((part) => part.image !== p.image);
  return {
    slug: p.slug,
    name: p.name,
    eyebrow: p.eyebrow,
    summary: p.summary,
    kind: kindsOfProject(p).join(' + '),
    href: `/built/${p.slug}`,
    image: p.image,
    imageAlt: p.imageAlt,
    side: side && {
      image: side.image,
      imageAlt: side.imageAlt,
      kind: side.kind,
      href: side.href,
    },
    actions: p.parts.map((part) => ({
      label: part.linkLabel,
      href: part.href,
    })),
    more: { label: 'What is built into it', href: `/built/${p.slug}` },
  };
}

/**
 * The four I'd show you first, in Josh's order (src/data/showcase.ts): the
 * Arcade and Kiru, then Broom & Blade and Moonbowl Ramen from their write-ups.
 */
export const featured: Showcase[] = FEATURED_SLUGS.map((slug) => {
  const own = SHOWCASE.find((s) => s.slug === slug);
  if (own) return own;
  const project = getProjectBySlug(slug);
  if (!project) throw new Error(`featured: no project "${slug}"`);
  return fromProject(project);
});

export type CatalogueEntry = {
  key: string;
  name: string;
  description: string;
  thumbnail: string;
  liveUrl?: string;
  /** The live link's words ("Try it" when not given). */
  liveLabel?: string;
  /** Present when the thing has its own page under /built. */
  detailHref?: string;
  status: string;
  /** What the thing is ("Productivity", "Simulation", "Website"). */
  category: string;
  tech: string[];
};

/**
 * The projects with a write-up that are not among the four (Samurai Kitchen
 * since 2026-10-10, VOLTIC since 2026-10-12, Gilt & Lather since
 * 2026-11-05). Their category and three tech names come from the apps data
 * where they have an entry; VOLTIC and Gilt & Lather have no apps entry, so
 * they are given here. (The Notebook design, this site's old look, came off
 * the site on 2026-11-17, Josh's call.)
 */
const OWN_FACTS: Record<string, { category: string; tech: string[] }> = {
  voltic: {
    category: 'Website',
    tech: ['Vite', 'three.js'],
  },
  'gilt-and-lather': {
    category: 'Website',
    tech: ['HTML', 'esbuild', 'sharp'],
  },
  // Built at Josh's day job (2026-11-06); one file, no framework.
  'net-price-calculator': {
    category: 'Education',
    tech: ['JavaScript', 'HTML', 'CSS'],
  },
};

const otherProjects: CatalogueEntry[] = projects
  .filter((p) => !FEATURED_SLUGS.includes(p.slug))
  .map((p) => {
    const app = getAppBySlug(p.slug);
    const facts = OWN_FACTS[p.slug] ?? {
      category: app?.category ?? 'Website',
      tech: app?.techStack.slice(0, 3) ?? [],
    };
    return {
      key: p.slug,
      name: p.name,
      description: p.summary,
      thumbnail: p.image,
      liveUrl: p.parts[0]?.href,
      liveLabel: p.parts[0]?.linkLabel,
      detailHref: `/built/${p.slug}`,
      status: 'live',
      ...facts,
    };
  });

/** Everything else, in this order: the websites first, then the apps. */
const MORE_ORDER = [
  'samurai-kitchen',
  'voltic',
  'gilt-and-lather',
  'inside-the-heart',
  'variable-speed',
  'atlas-blitz',
  'patchs-beats',
  'ironwheel',
  'net-price-calculator',
  'siphon-and-seal',
  'portfolio-ledger',
  'moonbowl-insights',
  'pomodoro-timer',
  'spacex-mars',
  'ai-diary',
];
const rank = (key: string) => {
  const i = MORE_ORDER.indexOf(key);
  return i < 0 ? MORE_ORDER.length : i;
};

/**
 * Everything else: the projects that aren't among the four and the apps that
 * are neither a game nor a project. Anything new that MORE_ORDER doesn't name
 * yet goes last, in data order.
 */
export const catalogue: CatalogueEntry[] = [
  ...otherProjects,
  ...builtCatalogueApps.map((app) => ({
    key: app.slug,
    name: app.name,
    description: app.description,
    thumbnail: app.thumbnailUrl,
    liveUrl: app.liveUrl,
    detailHref: `/built/${app.slug}`,
    status: app.status,
    category: app.category,
    tech: app.techStack.slice(0, 3),
  })),
].sort((a, b) => rank(a.key) - rank(b.key));

/**
 * The games: every game the Arcade shows (its front room, the Broom & Blade
 * Arcade and the archive), in the Arcade's own order, less any one a project
 * already covers (Broom & Blade). Each has its own page at /built/<slug>;
 * `liveUrl` is where it plays.
 */
export const games: App[] = GAME_SLUGS.filter(
  (slug) => !BUILT_COVERED.has(slug)
)
  .map((slug) => apps.find((a) => a.slug === slug))
  .filter((a): a is App => a !== undefined);

const projectParts = projects.flatMap((p) => p.parts);
const partsOf = (kind: ProjectPart['kind']) =>
  projectParts.filter((part) => part.kind === kind).length;
/** Projects that also count as a kind none of their parts is (`alsoKinds`). */
const alsoOf = (kind: ProjectPart['kind']) =>
  projects.filter(
    (p) =>
      p.alsoKinds?.includes(kind) && !p.parts.some((part) => part.kind === kind)
  ).length;

/**
 * What the receipt counts (Josh's call, 2026-10-21): websites, apps and
 * games, nothing else. A project counts once for each of its parts, so
 * Broom & Blade is a website and a game, as the Arcade's archive and the home
 * page's "games in the arcade" already count it. A project also counts once
 * for each of its `alsoKinds`, so Broom & Blade is an app too (Josh,
 * 2026-11-06). The Arcade and Kiru are parts of this site rather than things
 * of their own, so neither is counted; the Arcade's games are, one by one.
 */
export const counts = {
  websites: partsOf('Website') + alsoOf('Website'),
  apps: partsOf('App') + alsoOf('App') + builtCatalogueApps.length,
  games: partsOf('Game') + alsoOf('Game') + games.length,
};

/**
 * The wall's chips, besides All (Josh, 2026-10-26). Other media (Josh,
 * 2026-11-17) holds what is neither a website, an app nor a game: Kiru, the
 * character, the Videos page and Perimeter, a series of short films. The receipt still counts only websites,
 * apps and games, so none of them adds to it.
 */
export type WorkKind = 'games' | 'apps' | 'websites' | 'media';

/** The slugs among the four that hang under Other media. */
const MEDIA_SLUGS = new Set(['kiru']);

/**
 * Other media that isn't one of the four: the Videos page, which isn't an
 * app but is on the wall all the same (Josh, 2026-11-17), and Perimeter.
 */
const otherMedia: WallItem[] = [
  {
    key: 'videos',
    name: 'Videos',
    kind: 'Films & music videos',
    href: '/videos',
    src: '/images/websites/videos.webp',
    mark: markFor('videos'),
    groups: ['media'],
  },
  {
    key: 'perimeter',
    name: 'Perimeter',
    kind: 'Three short films',
    href: '/built/perimeter',
    src: '/images/apps/perimeter-thumbnail.webp',
    mark: markFor('perimeter'),
    groups: ['media'],
  },
];
const KIND_OF: Record<ProjectPart['kind'], WorkKind> = {
  Website: 'websites',
  App: 'apps',
  Game: 'games',
};

/**
 * Which of the wall's chips find a thing, by the receipt's rule (`counts`):
 * a project is each kind it has a part of, plus its `alsoKinds`, so Broom &
 * Blade is under Websites, Games and Apps; an app that isn't a project is an
 * app; a game is a game. The Arcade and Kiru are parts of this site, not
 * things of their own, so they are under All only, as the receipt doesn't
 * count them.
 */
const kindsOf = (slug: string, otherwise: WorkKind[] = []): WorkKind[] => {
  const project = getProjectBySlug(slug);
  if (!project) return otherwise;
  return kindsOfProject(project).map((kind) => KIND_OF[kind]);
};

/**
 * Everything on one wall: the four, the other media, everything else, then
 * the games. Each
 * plaque opens the thing's own page (one without a page would open the
 * thing itself, in a new tab).
 */
export const wall: WallItem[] = [
  ...featured.map((f) => ({
    key: f.slug,
    name: f.name,
    kind: f.kind,
    href: f.href,
    src: f.image,
    mark: markFor(f.slug),
    groups: MEDIA_SLUGS.has(f.slug) ? ['media'] : kindsOf(f.slug),
  })),
  ...otherMedia,
  ...catalogue.map((c) => ({
    key: c.key,
    name: c.name,
    kind: c.category,
    href: c.detailHref ?? c.liveUrl ?? '/apps',
    external: !c.detailHref,
    src: c.thumbnail,
    mark: markFor(c.key),
    groups: kindsOf(c.key, ['apps']),
  })),
  ...games.map((g) => ({
    key: g.slug,
    name: g.name,
    kind: g.category,
    href: `/built/${g.slug}`,
    src: g.thumbnailUrl,
    mark: markFor(g.slug),
    groups: ['games'],
  })),
];
