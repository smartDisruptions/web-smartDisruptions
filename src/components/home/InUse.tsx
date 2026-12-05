import Link from 'next/link';
import { getProjectBySlug } from '@/data/projects';
import { IconArrowRight } from '@/components/icons';

/**
 * Three things in real use, between the hero and the four doors (Josh,
 * December 2026). The headline says "here's what we built"; this is the
 * first of it, on the page before any door is opened: a food truck's
 * ordering site, a university's calculator, and the chore game a family
 * plays.
 *
 * Still cards, on purpose. The reel of builds (October 2026) and the
 * receipts marquee (November 2026) both came off this page for noise, so
 * nothing here moves on its own.
 *
 * Each name, line and screenshot is the project's own record in
 * src/data/projects.ts, the same one /built/<slug> reads, so the two can't
 * drift apart. Only "who uses it" is said here.
 *
 * A grid of three on a wide window. On a phone, one row you swipe, each
 * card snapping into place with the next one's edge showing (home.css).
 */
const IN_USE = [
  { slug: 'samurai-kitchen', who: 'A food truck' },
  { slug: 'net-price-calculator', who: 'A university' },
  { slug: 'broom-blade', who: 'A family' },
].map(({ slug, who }) => {
  const project = getProjectBySlug(slug);
  if (!project) throw new Error(`InUse: no project "${slug}"`);
  return { who, project };
});

export default function InUse() {
  return (
    <section
      aria-labelledby="hm-use"
      className="sd-defer mx-auto max-w-6xl px-5 pt-14 sm:px-6 sm:pt-20"
      style={{ containIntrinsicSize: 'auto 520px' }}
    >
      <div className="sd-reveal">
        <p className="sd-kicker">In real use</p>
        <h2 id="hm-use" className="font-display mt-3 text-4xl sm:text-5xl">
          Things people use.
        </h2>
      </div>
      {/* The reveal is on the row, not on each card: on a phone the row
          scrolls sideways, and a card's view() timeline would bind to it. */}
      <div className="sd-reveal">
        <ul className="hm-uses" role="list">
          {IN_USE.map(({ who, project: p }) => (
            <li key={p.slug}>
              <Link href={`/built/${p.slug}`} className="sd-card hm-use">
                {/* The words below name it, so the screenshot stays quiet
                    for a screen reader. */}
                <img
                  src={p.image}
                  alt=""
                  width={p.imageWidth}
                  height={p.imageHeight}
                  loading="lazy"
                  decoding="async"
                  className="hm-use-shot"
                />
                <span className="hm-use-text">
                  <span className="hm-use-who">{who}</span>
                  <span className="font-display hm-use-name">{p.name}</span>
                  <span className="hm-use-line">{p.summary}</span>
                </span>
                <IconArrowRight size={20} className="hm-use-arrow" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
