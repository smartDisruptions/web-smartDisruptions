import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /**
   * Page changes run through the View Transitions API (React's
   * <ViewTransition> in the root layout): the page cross-fades and rises like
   * an app pushing a screen, the tab pill and the nav ink glide to their new
   * place. Browsers without the API navigate exactly as before.
   */
  experimental: {
    viewTransition: true,
  },
  /**
   * Videos never ride along in a server bundle. A post's images are read from
   * public/ by a path worked out at run time (content/post-extras.ts), so the
   * tracer packs all of public/ into every function that touches a post. The
   * video files pushed one of those past Vercel's 250 MB limit (277 MB,
   * 2026-11-16) and the deploy was refused. Nothing on the server reads these
   * folders: the CDN serves them.
   */
  outputFileTracingExcludes: {
    '/*': ['public/videos/**/*', 'public/films/**/*', 'public/perimeter/**/*'],
  },
  /**
   * The service worker must never be cached, or a fix to it could take days
   * to reach people. See public/sw.js.
   */
  async headers() {
    // Pictures, video files and 3D models in public/ keep their names when
    // they change rarely, if ever, so a browser may reuse its copy for a day,
    // then use it once more while it fetches a fresh one in the background.
    // Vercel's default for these was max-age=0, must-revalidate: a round trip
    // per image on every visit (audit, 2026-11-30). `:path+` needs at least one
    // segment, so the /videos and /models pages themselves are not matched.
    const media = 'public, max-age=86400, stale-while-revalidate=604800';
    return [
      ...[
        '/images/:path+',
        '/videos/:path+',
        '/films/:path+',
        '/perimeter/:path+',
        '/models/:path+',
      ].map((source) => ({
        source,
        headers: [{ key: 'Cache-Control', value: media }],
      })),
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/javascript; charset=utf-8',
          },
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
    ];
  },
  /**
   * Past designs of this site live in public/archive/<name>, each a static
   * export of its own commit (scripts/archive-site.mjs). The export names a
   * page content.html; these give it the address it had. Real files — the old
   * scripts, styles, images and the .txt data the old router fetches — are
   * served before any rewrite runs.
   */
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [
        // Perimeter: a movie theater that plays its three short films in
        // order. One static page and its files in public/perimeter (built by
        // theater/site.py in the film's own project). Linked from /videos and
        // /built/perimeter.
        { source: '/perimeter', destination: '/perimeter/index.html' },
        { source: '/archive/:name', destination: '/archive/:name/index.html' },
        { source: '/archive/:name/:a', destination: '/archive/:name/:a.html' },
        {
          source: '/archive/:name/:a/:b',
          destination: '/archive/:name/:a/:b.html',
        },
        // Kiru's Lantern Night: a single-file game in public/games, played at
        // the address its share card and canonical link give.
        {
          source: '/games/lantern-night',
          destination: '/games/lantern-night/index.html',
        },
        // Kiru's Night Parade: the same, one file in public/games.
        {
          source: '/games/night-parade',
          destination: '/games/night-parade/index.html',
        },
        // Kiru's Tōkaidō Run: the same, one file in public/games.
        {
          source: '/games/tokaido-run',
          destination: '/games/tokaido-run/index.html',
        },
        // The Neo Dojo Cast: Kiru's crew and his rogues, one static character
        // sheet in public/kiru/cast (its source is Tools/neo-dojo-cast in
        // josh-ai-builder-brain). Linked from /kiru.
        {
          source: '/kiru/cast',
          destination: '/kiru/cast/index.html',
        },
        // Kiru: Path Not Taken Cast: his story's cast, introduced without
        // spoilers, one static page in public/kiru/path-not-taken-cast (its
        // source is Tools/path-not-taken-cast in josh-ai-builder-brain, built
        // with --public). Linked from /kiru.
        {
          source: '/kiru/path-not-taken-cast',
          destination: '/kiru/path-not-taken-cast/index.html',
        },
        // Neo Dojo Survivors: the same, one file in public/games.
        {
          source: '/games/neo-dojo-survivors',
          destination: '/games/neo-dojo-survivors/index.html',
        },
        // Rhythm and Blade (pre-alpha; Path Not Taken until 2026-11-06): the
        // same page, and its six songs are MP3s beside it in songs/, each
        // fetched when its level is picked. Real files are served before this
        // rewrite runs, so they need no rule of their own.
        {
          source: '/games/rhythm-and-blade',
          destination: '/games/rhythm-and-blade/index.html',
        },
        // Cosmo's Moondrift: the same, one file in public/games, built in the
        // vault (Tools/cosmo-moondrift) with --site, which adds its share cards
        // and the way back to the Arcade on its title screen.
        {
          source: '/games/moondrift',
          destination: '/games/moondrift/index.html',
        },
        // Cosmo Outbound: the same, one file in public/games, built in the
        // vault (Tools/cosmo-outbound) with --site, which adds its share cards
        // and makes the title's "Smart Disruptions Arcade" the way back here.
        {
          source: '/games/cosmo-outbound',
          destination: '/games/cosmo-outbound/index.html',
        },
        // Rubble Rouser: the same, one file in public/games (its physics engine
        // inlined as WebAssembly), built in the vault (Tools/rubble-rouser) with
        // --site, which adds its share cards, links its title back here and
        // leaves out the developer settings.
        {
          source: '/games/rubble-rouser',
          destination: '/games/rubble-rouser/index.html',
        },
        // Tumbler: a puzzle from a set of eighteen first levels,
        // each one file in public/games, built in the vault with
        // Tools/puzzle-six/build-site.mjs, which adds their share cards and
        // points "‹ Arcade" back here.
        {
          source: '/games/tumbler',
          destination: '/games/tumbler/index.html',
        },
        // King of the Pole: tetherball against the kids from the story, one
        // file in public/games (the vault's Tools/tether-ball, built with
        // `--site public/games/king-of-the-pole`: the --prod game under its
        // site name, with its canonical and share card), and its fourteen
        // music tracks are scripts beside it in
        // music/, each fetched when it is about to play. Real files are served
        // before this rewrite runs, so they need no rule of their own.
        {
          source: '/games/king-of-the-pole',
          destination: '/games/king-of-the-pole/index.html',
        },
        // Portfolio Ledger: the public demo of my net-worth tracker, one file in
        // public/demo on made-up data (built from my private ledger's source
        // with --public, which leaves its real settings out). Its Home Screen
        // icon sits beside it as a real file.
        {
          source: '/demo/portfolio-ledger',
          destination: '/demo/portfolio-ledger/index.html',
        },
        // Gilt & Lather Barber Co.: a website for a barbershop that does not
        // exist, one of the Samples on /build-websites. Built in the vault
        // (Tools/gilt-and-lather) with --base=/demo/gilt-and-lather/, so its
        // images, icons and grain tile load from absolute paths beside it.
        {
          source: '/demo/gilt-and-lather',
          destination: '/demo/gilt-and-lather/index.html',
        },
        // Inside the Heart: a 3D heart lesson, one file in public/demo, built in
        // ~/Documents/src/beating-heart with tools/build-site.mjs, which adds its
        // share cards and links the lesson back to /built/inside-the-heart.
        {
          source: '/demo/inside-the-heart',
          destination: '/demo/inside-the-heart/index.html',
        },
        // Variable Speed: an algebra speed game, one file in public/demo, built in the
        // vault (Tools/variable-speed) with --site, which adds its share cards and
        // gives Settings a link back to /built/variable-speed.
        {
          source: '/demo/variable-speed',
          destination: '/demo/variable-speed/index.html',
        },
        // Ironwheel: a weightlifting app, one file in public/demo, built in the
        // vault (Tools/ironwheel) with --site, which adds its share cards and
        // gives Preferences → About a link back to /built/ironwheel.
        {
          source: '/demo/ironwheel',
          destination: '/demo/ironwheel/index.html',
        },
        // Siphon & Seal: a toilet sawn in half and run by a hydraulic model,
        // one file in public/demo, built in the vault (Tools/flush) with
        // --site, which adds its share cards and gives its About card a link
        // back to /built/siphon-and-seal.
        // Moonbowl Insights (Paper Crane Insights until 2026-11-13): the
        // owner's sales report on a made-up ramen truck, one file in public/demo. Built in the private insights repo
        // (npm run build:sample), which swaps the real business's name, site
        // and town for the invented truck's and refuses to write the file if
        // any of them are left in it.
        {
          source: '/demo/moonbowl-insights',
          destination: '/demo/moonbowl-insights/index.html',
        },
        {
          source: '/demo/siphon-and-seal',
          destination: '/demo/siphon-and-seal/index.html',
        },
        // The Moon Pearl, the first escape room: the same, one file in
        // public/games, built in the vault (Tools/moon-pearl) with --site, so
        // its 89 sounds load from /games/the-moon-pearl/audio/ beside it.
        {
          source: '/games/the-moon-pearl',
          destination: '/games/the-moon-pearl/index.html',
        },
        // Seal Smack, 3D golf with a seal: a Vite build of
        // ~/Documents/src/app-seal-smack (its `node tools/sd.mjs` builds it here), its
        // scripts in assets/ and 99 sounds in audio/. The page has
        // <base href="/games/seal-smack/">, so those load from beside it at
        // this slash-less address. Its own site is seal-smack.vercel.app.
        {
          source: '/games/seal-smack',
          destination: '/games/seal-smack/index.html',
        },
        // The Broom & Blade Arcade's five machines: the same, one file each.
        ...[
          'hoop-quest',
          'kid-volt-knockout',
          'whack-a-dust-bunny',
          'ring-toss',
          'milk-bottle-knockdown',
        ].map((name) => ({
          source: `/games/${name}`,
          destination: `/games/${name}/index.html`,
        })),
      ],
      fallback: [],
    };
  },
  /**
   * /apps and /websites were folded into /built on 2026-09-20, and /built
   * itself into /about (the work) in October 2026. Each thing keeps its own
   * page at /built/<slug>; only the index moved. These keep every old address
   * working — search results, anything Josh has shared, and the links inside
   * already-published articles — and send each straight to where it lives
   * now, never through a second redirect.
   *
   * Order matters: the named rules have to come before the /apps/:slug
   * catch-all, because Next takes the first match.
   */
  async redirects() {
    return [
      // Paper Crane Insights became Moonbowl Insights on 2026-11-13, so the
      // report and the ramen ordering site are one made-up truck. Old links land on it.
      {
        source: '/demo/paper-crane-insights',
        destination: '/demo/moonbowl-insights',
        permanent: true,
      },
      {
        source: '/demo/paper-crane-insights/:path*',
        destination: '/demo/moonbowl-insights',
        permanent: true,
      },
      {
        source: '/built/paper-crane-insights',
        destination: '/built/moonbowl-insights',
        permanent: true,
      },
      {
        source: '/apps/paper-crane-insights',
        destination: '/apps/moonbowl-insights',
        permanent: true,
      },
      // What I Built's index, folded into the work, which is the Apps page
      // (/apps) since November 2026. /apps itself redirected to /about until
      // then, so /about must never redirect back. It is the About page now
      // (app/about/page.tsx), a page of its own since December 2026.
      { source: '/built', destination: '/apps', permanent: true },
      // About Me came off the site on 2026-12-03 (Josh's call): the About
      // page (/about) now covers the person, so old links land there.
      { source: '/about-me', destination: '/about', permanent: true },
      // Pages taken off the site (Josh's call): five on 2026-10-07 and AUREUM
      // Snake on 2026-10-12. Their old addresses land on the work, on About,
      // instead of a 404.
      ...[
        'pembroke-file',
        'field-office',
        'grove',
        'pebble-kart',
        'going-traveling',
        'aureum-snake',
      ].flatMap((slug) => [
        { source: `/built/${slug}`, destination: '/apps', permanent: true },
        { source: `/apps/${slug}`, destination: '/apps', permanent: true },
      ]),
      // The Notebook design (this site's old look, kept as a static copy under
      // /archive/notebook) came off the site on 2026-11-17, Josh's call. Its
      // page and the copy itself land on the work, on About.
      { source: '/built/notebook', destination: '/apps', permanent: true },
      { source: '/archive/notebook', destination: '/apps', permanent: true },
      {
        source: '/archive/notebook/:path*',
        destination: '/apps',
        permanent: true,
      },
      // The two Pembroke File articles went with the game (Josh, 2026-10-07).
      ...['escape-room-ate-my-resume', 'escape-room-build-playbook'].map(
        (slug) => ({
          source: `/content/${slug}`,
          destination: '/content',
          permanent: true,
        })
      ),
      // Rhythm and Blade was Path Not Taken until 2026-11-06 (Josh's call). That
      // name now belongs to a different game, Kiru's story, which will want
      // these addresses back, so the redirects are temporary: a browser does
      // not keep them, and dropping them later frees the old slug.
      {
        source: '/games/path-not-taken',
        destination: '/games/rhythm-and-blade',
        permanent: false,
      },
      {
        source: '/built/path-not-taken',
        destination: '/built/rhythm-and-blade',
        permanent: false,
      },
      // The short films' first address. They live in the one video library
      // now (Josh's call, 2026-11-16), so /films opens it with the films picked.
      {
        source: '/films',
        destination: '/videos?kind=code-film',
        permanent: false,
      },
      { source: '/apps/:slug', destination: '/built/:slug', permanent: true },
      { source: '/websites', destination: '/apps', permanent: true },
      // The Writing page was paged (/content/page/2, …) until 2026-10-26. Its
      // front holds the current notes now, and every note that was on a
      // numbered page is in the archive.
      {
        source: '/content/page/:page',
        destination: '/content/archive',
        permanent: true,
      },
      // The Market Storm index was paged (/market-storm/page/2, …) until
      // 2026-10-09. It is one page now — the front, then the archive — and
      // everything that was on a numbered page is in the archive.
      {
        source: '/market-storm/page/:page',
        destination: '/market-storm#archive',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
