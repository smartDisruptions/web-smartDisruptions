import type { Metadata } from 'next';

/**
 * The site's share card: src/app/opengraph-image.tsx (and twitter-image.tsx),
 * Kiru's head on the night skyline.
 *
 * A page that sets its own `openGraph` replaces the root's wholesale, image
 * included, so it has to name the card again or a shared link renders with
 * no picture (/market-storm did, until October 2026). A page that sets none
 * keeps the card but also the root's `og:url`, which is the home page:
 * Facebook and LinkedIn treat that as the link, so a shared /learn opened
 * the home page. `shareMeta` gives a page both: its own title, words and
 * address, and the site card. /kiru spells the same thing out by hand.
 */
export const SITE_CARD = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: 'SmartDisruptions — building real things with AI, in public',
};

/**
 * A build's own share picture: 1200 x 630, at /images/apps/<slug>-og.jpg.
 * Every page under /built has one (scripts/test-share-cards.mjs fails the
 * build's checks when one is missing), so a link to a game or an app posts
 * with that game or app in the picture and not the site card.
 */
export function buildCard(slug: string, name: string) {
  return {
    url: `/images/apps/${slug}-og.jpg`,
    width: 1200,
    height: 630,
    alt: `${name}, on SmartDisruptions`,
  };
}

export function shareMeta({
  title,
  description,
  path,
  image,
}: {
  title: string;
  description: string;
  /** The page's own path, e.g. '/learn' (made absolute by metadataBase). */
  path: string;
  /** The page's own picture, in place of the site card (see buildCard). */
  image?: { url: string; width: number; height: number; alt: string };
}): Pick<Metadata, 'openGraph' | 'twitter'> {
  return {
    openGraph: {
      title,
      description,
      url: path,
      siteName: 'SmartDisruptions',
      type: 'website',
      locale: 'en_US',
      images: [image ?? SITE_CARD],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image ?? { ...SITE_CARD, url: '/twitter-image' }],
    },
  };
}
