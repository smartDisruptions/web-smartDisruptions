import thumbs from './arcade-thumbs.json';

/**
 * The `srcset` for an Arcade screen: the sizes scripts/make-arcade-thumbs.mjs
 * made of it, then the original, so each screen takes the smallest file
 * that is still sharp at its density. Undefined (the original alone) for a
 * screenshot that has no sizes yet.
 */
type Entry = { width: number; sizes: Record<string, string> };

export function screenSrcSet(src: string): string | undefined {
  const t = (thumbs as Record<string, Entry>)[src];
  if (!t) return undefined;
  return [
    ...Object.entries(t.sizes).map(([w, file]) => `${file} ${w}w`),
    `${src} ${t.width}w`,
  ].join(', ');
}

/** A cabinet's screen: the column's width less its frame up to 700 px, then at most ~370 px. */
export const CABINET_SIZES = '(max-width: 699px) calc(100vw - 76px), 370px';
/** The featured cabinet's screen: nearly the page's width, at most ~1060 px. */
export const FEATURED_SIZES = '(max-width: 1199px) calc(100vw - 60px), 1060px';
