import type { Metadata } from 'next';
import Link from 'next/link';
import Kiru from '@/components/kiru/Kiru';
import Kanji, { Seal, Slash } from '@/components/brand/Kanji';
import SubscribeForm from '@/components/SubscribeForm';
import AboutSwitch from '@/components/about/AboutSwitch';
import AboutNext from '@/components/about/AboutNext';
import { counts } from '@/components/about/work/data';
import { shareMeta } from '@/lib/shareCard';
import AboutFX from './AboutFX';
import { SceneAgents, SceneMcp, SceneReview, SceneSkills } from './scenes';
import './about-site.css';

const TITLE = 'About — SmartDisruptions';
const DESCRIPTION =
  'Why this site exists: with a little time and learning, you can build amazing things. AI agents helped build all of it.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/about' },
  ...shareMeta({ title: TITLE, description: DESCRIPTION, path: '/about' }),
};

/**
 * About (/about) — the site (夢, "dream"). Why it exists, in as few words as
 * it takes (Josh's call, December 2026: "saying less is more"). It is where
 * the About tab lands; the fusuma at its top slides on to the person
 * (/about-me) and the writing (/content).
 *
 * Five short breaths:
 *
 *  1. the claim — you can build amazing things (the h1, the LCP). It fills
 *     the first screen on its own, the 夢 brushed large behind it, and a
 *     stroke inks downward into the next section. Kiru sat beside it until
 *     Josh's first look (2026-12-01): two ninjas on one phone screen, and the
 *     words lost the room. He now makes his entrance in the cut, below;
 *  2. the cut — what it used to take, which you can cut, and what it takes
 *     now. Kiru throws the first star so the reader sees how; the second line
 *     is theirs. Uncut, the section still reads whole;
 *  3. the stage — the four techniques the AI agents work with, one scene
 *     each. The picker is four radio inputs and CSS (:has), so it works
 *     before any script arrives;
 *  4. what they made — this site, the games and the apps, counted from the
 *     same lists the Apps page counts from;
 *  5. the list.
 *
 * Everything is rendered on the server. One small island (AboutFX) adds the
 * swipe, Kiru's throw and the stage's first walk through its scenes.
 *
 * This address showed the Apps page until now (it was the work's first
 * address, kept alive when the work moved to /apps). The site's redirects go
 * out with max-age=0, so no browser is still holding an old one.
 *
 * Every claim here is one the site already makes (/about-me) or Josh asked
 * for by name. Styles: ./about-site.css (as-).
 */

const TECHNIQUES = [
  {
    id: 'mcp',
    kanji: '繋',
    pick: 'MCP',
    name: 'MCP',
    line: 'It plugs tools into the AI. So it can act.',
    Scene: SceneMcp,
  },
  {
    id: 'agents',
    kanji: '影',
    pick: 'Agents',
    name: 'Multi-agent orchestration',
    line: 'Many agents. One plan. All at once.',
    Scene: SceneAgents,
  },
  {
    id: 'skills',
    kanji: '技',
    pick: 'Skills',
    name: 'Skills',
    line: 'Playbooks the AI learns once. Then reuses.',
    Scene: SceneSkills,
  },
  {
    id: 'review',
    kanji: '検',
    pick: 'Review',
    name: 'Review rounds',
    line: 'Agents check each other. Then I read every change.',
    Scene: SceneReview,
  },
] as const;

const MADE = [
  { href: '/', kanji: '場', big: 'This site' },
  { href: '/games', kanji: '遊', big: `${counts.games} games` },
  { href: '/apps', kanji: '器', big: `${counts.apps} apps` },
];

export default function AboutSitePage() {
  return (
    <div className="as-page">
      <AboutSwitch current="site" />

      {/* 1 ─ The claim */}
      <section className="as-hero" aria-labelledby="as-title">
        <Kanji char="夢" draw className="sd-watermark as-mark" />
        <div className="as-hero-words">
          <p className="sd-kicker">About this site</p>
          <h1 id="as-title" className="as-h1 font-display">
            <span className="as-h1-line">You can build</span>{' '}
            <span className="as-h1-line">
              <Slash text="amazing things." delay={0.15} />
            </span>
          </h1>
          <p className="as-lead font-read">I made this site to show you.</p>
        </div>
        {/* A brush stroke that inks itself downward: the way on. */}
        <span className="as-down" aria-hidden />
      </section>

      {/* 2 ─ The cut */}
      <section className="as-cut" aria-label="What it takes">
        <div className="as-cut-head">
          <p className="sd-kicker">It used to take</p>
          <Kiru pose="throw" flip className="as-thrower" />
        </div>
        <ul role="list" className="as-olds">
          <li>
            <button
              type="button"
              className="as-old font-display"
              data-text="A lot of money."
              aria-pressed="false"
              aria-describedby="as-hint"
            >
              <span className="as-old-t">A lot of money.</span>
              <i className="as-old-s" aria-hidden />
            </button>
          </li>
          <li>
            <button
              type="button"
              className="as-old font-display"
              data-text="A big company."
              aria-pressed="false"
              aria-describedby="as-hint"
            >
              <span className="as-old-t">A big company.</span>
              <i className="as-old-s" aria-hidden />
            </button>
          </li>
        </ul>
        <p className="as-hint" id="as-hint">
          <span className="as-hint-t">Your turn. Cut it.</span>
          <Seal char="切" className="as-hint-seal" />
        </p>

        <p className="sd-kicker as-now-k">Now it takes</p>
        <ul role="list" className="as-news font-display">
          <li>
            <span className="as-new">A little time.</span>
          </li>
          <li>
            <span className="as-new">A little learning.</span>
          </li>
        </ul>

        {/* The star Kiru throws (AboutFX flies it across the first line). */}
        <svg
          viewBox="-16 -16 32 32"
          className="as-star"
          aria-hidden
          focusable="false"
        >
          <path
            d="M0-15L3.4-3.4 15 0 3.4 3.4 0 15-3.4 3.4-15 0-3.4-3.4Z"
            className="as-star-b"
          />
          <circle r="2.6" className="as-star-c" />
        </svg>
      </section>

      {/* 3 ─ The stage */}
      <section className="as-how" aria-labelledby="as-how-title">
        <p className="sd-kicker">How it gets made</p>
        <h2 id="as-how-title" className="as-h2 font-display">
          AI agents helped build all of it.
        </h2>
        <p className="as-sub font-read">Four techniques do the work.</p>

        <div className="as-stage">
          {TECHNIQUES.map(({ id, Scene }) => (
            <div key={id} className="as-scene" data-scene={id}>
              <Scene />
            </div>
          ))}
        </div>

        <fieldset className="as-picks">
          <legend className="sr-only">Pick a technique</legend>
          {TECHNIQUES.map((t, i) => (
            <span key={t.id} className="as-pick-cell">
              <input
                type="radio"
                name="as-technique"
                id={`as-t-${t.id}`}
                value={t.id}
                defaultChecked={i === 0}
                className="as-radio"
              />
              <label htmlFor={`as-t-${t.id}`} className="as-pick">
                <Kanji char={t.kanji} className="as-pick-k" />
                <span>{t.pick}</span>
              </label>
            </span>
          ))}
        </fieldset>

        <ol role="list" className="as-says">
          {TECHNIQUES.map((t) => (
            <li key={t.id} className="as-say" data-say={t.id}>
              <h3 className="as-say-name font-display">{t.name}</h3>
              <p className="as-say-line font-read">{t.line}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 4 ─ What they made */}
      <section className="as-made" aria-labelledby="as-made-title">
        <p className="sd-kicker">What they made</p>
        <h2 id="as-made-title" className="as-h2 font-display">
          All of this.
        </h2>
        <ul role="list" className="as-doors">
          {MADE.map((m) => (
            <li key={m.href} className="sd-reveal">
              <Link href={m.href} className="as-door sd-card">
                <Kanji char={m.kanji} className="as-door-k" />
                <span className="as-door-big font-display">{m.big}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 5 ─ The list */}
      <section className="as-join" aria-labelledby="as-join-title">
        <div className="as-join-card sd-sheet sd-reveal">
          <Kiru pose="peek" className="as-join-kiru" />
          <h2 id="as-join-title" className="as-h2 font-display">
            Want more?
          </h2>
          <p className="as-sub font-read">
            Join the email list for exclusive content.
          </p>
          <SubscribeForm
            source="about"
            cta="Join the list"
            done="You’re in. Welcome."
            className="as-join-form"
          />
        </div>
      </section>

      <AboutNext to="person" />
      <AboutFX />
    </div>
  );
}
