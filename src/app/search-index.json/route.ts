import { getPublishedPosts } from '@/lib/posts';
import { isArchivedPost } from '@/lib/fieldNotes';
import { archivedReports, frontReports } from '@/data/marketStorm';
import { projects } from '@/data/projects';
import { apps, GAME_SLUGS } from '@/data/apps';
import { builtHref } from '@/data/projects';

/**
 * Everything the command palette (⌘K) can find, baked at build time into one
 * static JSON file. The palette fetches it on first open, so a visitor who
 * never searches never downloads it. Only published posts are listed — the
 * same gate the rest of the site uses.
 */
export const dynamic = 'force-static';

export type SearchItem = {
  t: string; // title
  u: string; // url
  k: 'Page' | 'Note' | 'Market Storm' | 'Built' | 'Arcade';
  d?: string; // one line of description
  x?: string; // extra words to match on, never shown
  a?: 1; // an archived note or Market Storm report: still found, ranked after the current ones, marked
};

export function GET() {
  // The sections first, in the nav's order: with an empty query the palette
  // lists every Page before anything else, so this is its table of contents.
  const items: SearchItem[] = [
    { t: 'Home', u: '/', k: 'Page', d: 'Start here' },
    {
      t: 'Writing',
      u: '/content',
      k: 'Page',
      d: 'Field notes from the bench, and Market Storm',
      x: 'notes articles posts market storm',
    },
    {
      t: 'Writing archive',
      u: '/content/archive',
      k: 'Page',
      d: 'My earlier field notes',
      x: 'archive older notes articles posts',
    },
    {
      t: 'Learn to build, together',
      u: '/learn',
      k: 'Page',
      d: 'Websites, apps and games, in plain words',
      x: 'learn newsletter email subscribe beginner course',
    },
    {
      t: 'Build websites',
      u: '/build-websites',
      k: 'Page',
      d: 'Learn to build websites with AI, in plain words',
      x: 'learn web site html css design newsletter email',
    },
    {
      t: 'Build apps',
      u: '/build-apps',
      k: 'Page',
      d: 'Learn to build apps with AI, in plain words',
      x: 'learn app mobile phone tool newsletter email',
    },
    {
      t: 'Build games',
      u: '/build-games',
      k: 'Page',
      d: 'Learn to build games with AI, in plain words',
      x: 'learn game games play canvas newsletter email',
    },
    {
      // What I Built is the Apps page now; the name still finds it, and
      // opens the wall that holds all of it.
      t: 'What I Built',
      u: '/apps#wall',
      k: 'Page',
      d: 'Websites, apps and games, live, on Apps',
      x: 'built projects websites apps work portfolio',
    },
    { t: 'Arcade', u: '/games', k: 'Page', d: 'Games you can play right now' },
    {
      // Not "Market Storm archive" any more: the archive is now the reports
      // that left the front, and this page leads with the ones that didn't.
      t: 'Market Storm',
      u: '/market-storm',
      k: 'Page',
      d: 'Every report: the AI market, read by a research method',
      x: 'storm reports earnings research thesis archive',
    },
    {
      t: 'Apps',
      u: '/apps',
      k: 'Page',
      d: 'The work: everything I built',
      x: 'apps builds built projects work about',
    },
    {
      t: 'Videos',
      u: '/videos',
      k: 'Page',
      d: 'Music videos, films drawn in code and game trailers, by Claude model',
      x: 'video videos music song lofi film films short movie animation shader code generative trailer trailers game showcase model benchmark compare claude opus 5.5 fable 5.2 keep the light on learn again lyrics 186,282 speed of light three against four fox moon rose window one drop escapement kiru tether ball slap champion seal smack golf',
    },
    {
      t: '3D Models',
      u: '/models',
      k: 'Page',
      d: 'Game characters, weapons and props on a turntable, taken apart and explained',
      x: '3d model models animation animations character rig skeleton bones mesh triangles texture paint viewer turntable rotate lantern district oni kappa tengu yokai keeper bow katana shotgun godot blender tripo mixamo how it was made',
    },
    {
      t: 'The Hunter’s Hand',
      u: '/models/hunter-hand',
      k: 'Page',
      d: 'A 3D hand you can bend, finger by finger, and how it was built',
      x: '3d hand fingers thumb wrist glove rig bones signs grip sword bow katana lantern district hunter interactive model',
    },
    {
      t: 'About Smart Disruptions',
      u: '/about',
      k: 'Page',
      d: 'What it is, how one person runs a team of AI agents, and who builds it',
      x: 'about me josh founder why mission purpose vision studio lab mcp multi-agent orchestration agents skills review claude stack email list',
    },
    {
      t: 'Every kanji on the site',
      u: '/kanji',
      k: 'Page',
      d: 'Each brush character, what it means and where it lives',
      x: 'kanji japanese characters meaning glossary brush seal hanko katakana hiragana symbols',
    },
    {
      t: 'Privacy',
      u: '/privacy',
      k: 'Page',
      d: 'What this site collects (very little)',
    },
    {
      t: 'Meet Kiru',
      u: '/kiru',
      k: 'Page',
      d: 'The ninja who lives on this site',
      x: 'mascot ninja',
    },
    {
      t: 'Claude Code subscription vs API credits',
      u: '/guides/claude-code-subscription-vs-api',
      k: 'Page',
      d: 'Most games never need the API',
      x: 'pricing plan pro max api tokens cost subscription guide',
    },
  ];

  // Archived notes stay findable (their pages are all still up), marked
  // like archived reports.
  for (const p of getPublishedPosts()) {
    items.push({
      t: p.title,
      u: `/content/${p.slug}`,
      k: 'Note',
      d: p.excerpt,
      x: [p.category, ...p.tags].join(' '),
      ...(isArchivedPost(p.slug) ? { a: 1 as const } : {}),
    });
  }
  // Every report, the front first in its order, then the archive. Archived
  // ones stay findable (their pages are all still up) but carry `a`, which the
  // palette marks and ranks after the current ones on an equal match.
  for (const r of [...frontReports(), ...archivedReports()]) {
    items.push({
      t: r.title,
      u: `/market-storm/${r.slug}`,
      k: 'Market Storm',
      d: r.excerpt,
      x: [r.ticker, r.company, ...(r.tags ?? []), r.archived && 'archived']
        .filter(Boolean)
        .join(' '),
      ...(r.archived ? { a: 1 as const } : {}),
    });
  }
  for (const p of projects) {
    items.push({ t: p.name, u: `/built/${p.slug}`, k: 'Built', d: p.summary });
  }
  const projectHrefs = new Set(projects.map((p) => `/built/${p.slug}`));
  for (const a of apps) {
    const href = builtHref(a.slug);
    if (projectHrefs.has(href)) continue;
    items.push({
      t: a.name,
      u: href,
      k: (GAME_SLUGS as readonly string[]).includes(a.slug)
        ? 'Arcade'
        : 'Built',
      d: a.description,
      x: `${a.category} ${a.techStack.join(' ')}`,
    });
  }

  return Response.json(items, {
    headers: {
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
