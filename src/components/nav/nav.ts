/**
 * The site's sections, in tab order. The desktop header, the phone tab bar
 * and the footer all read this list, so a section is added in one place.
 * `tab` marks the ones in the phone tab bar, which holds five. `label` is the
 * word in the header and the footer; `short` is the word under the tab.
 *
 * Arcade and Videos share one phone tab, Play (November 2026, Josh's call:
 * no sixth tab). You play a game and you press play on a video, so one word
 * covers both, and a switch under the top bar moves between the two rooms
 * (PlayRooms.tsx). A wide window has room for both words, so the header
 * names each one. The 3D models (/models) joined as a third room in
 * November 2026: you pick them up and play with them.
 *
 * What I Built left the nav in October 2026, when its page was folded into
 * About (the work), so About took the last tab: on a phone it is Josh's
 * photo, the way an app's last tab is its profile.
 *
 * November 2026 (Josh's call): the work and the Writing swapped places. The
 * work is the second tab, named Apps (/apps). Writing sits where the work
 * was, as the first of About's two pages, so the About tab opens it and the
 * fusuma at its top slides to About Me.
 *
 * December 2026 (Josh's call): About got a page of its own (/about, why the
 * site exists). The About tab opens it, and the fusuma at its top slides on
 * to the person and then the writing.
 *
 * 2026-12-03 (Josh's call): About Me came off. The About page covers the
 * person, so the fusuma has two doors, the site and the writing.
 */
export type NavItem = {
  href: string;
  label: string;
  short: string;
  tab: boolean;
};

export const NAV: NavItem[] = [
  { href: '/', label: 'Home', short: 'Home', tab: true },
  { href: '/apps', label: 'Apps', short: 'Apps', tab: true },
  { href: '/learn', label: 'Learn', short: 'Learn', tab: true },
  { href: '/games', label: 'Arcade', short: 'Play', tab: true },
  { href: '/videos', label: 'Videos', short: 'Videos', tab: false },
  { href: '/models', label: 'Models', short: 'Models', tab: false },
  { href: '/about', label: 'About', short: 'About', tab: true },
];

/**
 * Top-level segments that belong to another section's tab. Market Storm left
 * the nav in October 2026 and became a section of the Writing page, so its
 * own page (/market-storm) and every report light Writing's tab, which is
 * About since November 2026. The guides are listed among Writing's field
 * notes, so they light it too.
 *
 * About is two pages: /about (the site and the person behind it) and
 * /content (the writing), so the Writing lights About. The work
 * is Apps (/apps): each thing's own page (/built/<slug>) lights Apps. The
 * three Build pages are the three tracks /learn promises ("websites, apps and
 * games"), so they light Learn.
 */
const PARENT: Record<string, string> = {
  content: '/about',
  'market-storm': '/about',
  guides: '/about',
  built: '/apps',
  'build-websites': '/learn',
  'build-apps': '/learn',
  'build-games': '/learn',
};

/**
 * The section a page belongs to ('/' for home), from the root layout's
 * selected segment (`useSelectedLayoutSegment()`). Active-tab styling reads
 * this rather than the address bar: the static 404 served for /content/nope
 * is the 404 page on the server and in the browser alike, so the tabs
 * hydrate without a mismatch.
 */
export function sectionOf(segment: string | null): string {
  if (segment === null) return '/';
  return PARENT[segment] ?? `/${segment}`;
}

/**
 * Sections that are a room inside another section's phone tab. Videos and
 * the 3D models live in the Play tab, whose own address is the Arcade's.
 */
const ROOM_OF: Record<string, string> = {
  '/videos': '/games',
  '/models': '/games',
};

/** The phone tab a section lights: its own, or the tab it is a room of. */
export function tabOf(section: string): string {
  return ROOM_OF[section] ?? section;
}

export function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Which way a tab change moves, so the page can slide the matching way. The
 * page you leave counts as its section, so a Market Storm report sits where
 * Writing does: Learn is forward from it, Home is back.
 */
export function direction(pathname: string, href: string): string[] {
  const here = sectionOf(pathname.split('/')[1] || null);
  const from = NAV.findIndex((n) => isActive(here, n.href));
  const to = NAV.findIndex((n) => n.href === href);
  if (from < 0 || to < 0 || from === to) return [];
  return [to > from ? 'nav-forward' : 'nav-back'];
}
