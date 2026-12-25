import type { MetadataRoute } from 'next';
import { getPublishedPosts } from '@/lib/posts';
import { apps, BROOM_BLADE_ARCADE_SLUGS } from '@/data/apps';
import { projects, PROJECT_APP_SLUGS } from '@/data/projects';
import { marketStormReports } from '@/data/marketStorm';

const BASE = 'https://smartdisruptions.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${BASE}/content`, changeFrequency: 'daily', priority: 0.9 },
    {
      url: `${BASE}/content/archive`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    { url: `${BASE}/market-storm`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE}/apps`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE}/about`, changeFrequency: 'monthly', priority: 0.7 },
    {
      url: `${BASE}/build-websites`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    { url: `${BASE}/build-apps`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/build-games`, changeFrequency: 'monthly', priority: 0.7 },
    {
      url: `${BASE}/guides/claude-code-subscription-vs-api`,
      lastModified: '2026-10-05',
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    { url: `${BASE}/learn`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/videos`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/perimeter`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/models`, changeFrequency: 'monthly', priority: 0.6 },
    {
      url: `${BASE}/models/hunter-hand`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    { url: `${BASE}/games`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${BASE}/kiru/cast`, changeFrequency: 'monthly', priority: 0.4 },
    {
      url: `${BASE}/kiru/path-not-taken-cast`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/games/lantern-night`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/games/night-parade`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/games/tokaido-run`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/games/rooftop-run`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/games/neo-dojo-survivors`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/games/rhythm-and-blade`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    // The Moon Pearl, the first escape room (a single-file game like these).
    {
      url: `${BASE}/games/the-moon-pearl`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/games/moondrift`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/games/cosmo-outbound`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/games/rubble-rouser`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/games/tumbler`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/games/king-of-the-pole`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/games/seal-smack`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/demo/portfolio-ledger`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/demo/inside-the-heart`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/demo/variable-speed`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/demo/ironwheel`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/demo/moonbowl-insights`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE}/demo/siphon-and-seal`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    // The Broom & Blade Arcade's five machines.
    ...BROOM_BLADE_ARCADE_SLUGS.map((slug) => ({
      url: `${BASE}/games/${slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.4,
    })),
    { url: `${BASE}/games/archive`, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${BASE}/kiru`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/kanji`, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${BASE}/privacy`, changeFrequency: 'yearly', priority: 0.1 },
  ];

  const posts: MetadataRoute.Sitemap = getPublishedPosts().map((entry) => ({
    url: `${BASE}/content/${entry.slug}`,
    lastModified: new Date(entry.publishDate),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  // Every report, archived ones included: archiving takes a report off the
  // front, not off the web. An archived one is weighted below the reports at
  // the front and marked as rarely changing, since its words are final.
  // `yearly` rather than the protocol's `never` (its word for archived URLs)
  // because the page's archived note lists the current reports, so the page
  // still changes when they do.
  const reports: MetadataRoute.Sitemap = marketStormReports.map((report) => ({
    url: `${BASE}/market-storm/${report.slug}`,
    lastModified: new Date(report.publishDate),
    changeFrequency: report.archived ? 'yearly' : 'monthly',
    priority: report.archived ? 0.5 : 0.8,
  }));

  // One entry per page that actually exists under /built: the project pages,
  // plus every app that is not already covered by one.
  const projectPages: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${BASE}/built/${project.slug}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  const appPages: MetadataRoute.Sitemap = apps
    .filter(
      (app) =>
        !PROJECT_APP_SLUGS[app.slug] &&
        !projects.some((p) => p.slug === app.slug)
    )
    .map((app) => ({
      url: `${BASE}/built/${app.slug}`,
      changeFrequency: 'monthly',
      priority: 0.5,
    }));

  return [...staticRoutes, ...posts, ...reports, ...projectPages, ...appPages];
}
