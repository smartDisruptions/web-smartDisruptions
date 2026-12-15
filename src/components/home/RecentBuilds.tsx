import Link from 'next/link';
import { getAppBySlug } from '@/data/apps';
import { sizeOf } from '@/components/built/media';
import { IconArrowRight } from '@/components/icons';

/**
 * The three newest builds, between the hero and the four doors (Josh,
 * 2026-12-06). It replaced "In real use" (a food truck, a university and a
 * family, 2026-12-05), whose claim still stands on /about; this one keeps the
 * page that says "here's what we built" showing the latest of it.
 *
 * Kept by hand, newest first. Build dates only go to the month, so a sort
 * would have to guess between ties: when a new app goes on the site, it goes
 * at the front here and the last card comes off.
 *
 * Still cards, on purpose. The reel of builds (October 2026) and the
 * receipts marquee (November 2026) both came off this page for noise, so
 * nothing here moves on its own.
 *
 * The name, screenshot and month are the app's own record in
 * src/data/apps.ts, the same one /built/<slug> reads, so the two can't drift
 * apart. Only the short line is said here: an app's description is written
 * for its own page and runs too long for a card.
 *
 * A grid of three on a wide window. On a phone, one row you swipe, each
 * card snapping into place with the next one's edge showing (home.css).
 */
const RECENT = [
  {
    slug: 'seal-smack',
    line: 'Golf in Antarctica, played by a seal who smacks the ball with his tail.',
  },
  {
    slug: 'atlas-blitz',
    line: 'A phone game that drills every country and fact for a geography quiz.',
  },
  {
    slug: 'patchs-beats',
    line: 'A beat maker with drums, bells and gongs from Haiti, Nigeria and the Philippines.',
  },
].map(({ slug, line }) => {
  const app = getAppBySlug(slug);
  if (!app) throw new Error(`RecentBuilds: no app "${slug}"`);
  return { line, app };
});

/** '2026-12' → 'December 2026'. */
function monthOf(buildDate: string) {
  const [year, month] = buildDate.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function RecentBuilds() {
  return (
    <section
      aria-labelledby="hm-use"
      className="sd-defer mx-auto max-w-6xl px-5 pt-14 sm:px-6 sm:pt-20"
      style={{ containIntrinsicSize: 'auto 520px' }}
    >
      <div className="sd-reveal">
        <p className="sd-kicker">Recently built</p>
        <h2 id="hm-use" className="font-display mt-3 text-4xl sm:text-5xl">
          What we built recently.
        </h2>
      </div>
      {/* The reveal is on the row, not on each card: on a phone the row
          scrolls sideways, and a card's view() timeline would bind to it. */}
      <div className="sd-reveal">
        <ul className="hm-uses" role="list">
          {RECENT.map(({ line, app }) => {
            const [width, height] = sizeOf(app.thumbnailUrl);
            return (
              <li key={app.slug}>
                <Link href={`/built/${app.slug}`} className="sd-card hm-use">
                  {/* The words below name it, so the screenshot stays quiet
                      for a screen reader. */}
                  <img
                    src={app.thumbnailUrl}
                    alt=""
                    width={width}
                    height={height}
                    loading="lazy"
                    decoding="async"
                    className="hm-use-shot"
                  />
                  <span className="hm-use-text">
                    <span className="hm-use-who">{monthOf(app.buildDate)}</span>
                    <span className="font-display hm-use-name">{app.name}</span>
                    <span className="hm-use-line">{line}</span>
                  </span>
                  <IconArrowRight size={20} className="hm-use-arrow" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
