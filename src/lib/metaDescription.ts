/**
 * The search-result snippet: the page's own words, cut to what Google shows.
 *
 * Google shows about 155 characters of a meta description and drops the
 * rest, so a 500-character excerpt (a Market Storm report's runs that long)
 * loses its ending mid-word. This keeps whole sentences while they fit,
 * else cuts at the last whole word and adds an ellipsis. Share cards keep the
 * full excerpt: LinkedIn and the rest show more, and wrap it themselves.
 */
const LIMIT = 158;

export function metaDescription(text: string): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= LIMIT) return t;
  // Whole sentences, as many as fit. A sentence ends at . ! or ? followed by
  // a space, so the points inside "$7.5B" or "1.3m" never end one.
  let out = '';
  for (const m of t.matchAll(/[.!?]+(?=\s)/g)) {
    const end = m.index + m[0].length;
    if (end > LIMIT) break;
    out = t.slice(0, end);
  }
  // One sentence too short to stand alone? Fall back to a word cut instead.
  if (out.length >= 70) return out;
  const cut = t.slice(0, LIMIT - 1);
  const word = cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:—–-]+$/, '');
  return `${word}…`;
}
