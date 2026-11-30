'use client';

import type { ComponentPropsWithoutRef } from 'react';

/**
 * An `<img>` that loads first on its own page, and only there.
 *
 * React turns any eager `<img>` a Server Component renders into a preload
 * hint, and that hint travels in the page's prefetch payload. The tab bar
 * prefetches the Arcade and Writing on every page, so every page used to
 * download the Arcade's 125 KB King of the Pole screenshot and both theme
 * copies of the featured guide's hero, about 200 KB with CSS, for pages the
 * reader hadn't opened (found 2026-11-30: "preloaded but not used" on 62 of
 * 78 pages).
 *
 * Rendered from a Client Component instead, the image is still in the
 * server-rendered HTML with its own `<link rel="preload">`, so a direct visit
 * loads it as early as before; the prefetch payload just stops carrying it.
 */
export default function PriorityImg(props: ComponentPropsWithoutRef<'img'>) {
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- a plain img on purpose (see above); callers pass alt
  return <img {...props} />;
}
