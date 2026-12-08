import type { Metadata } from 'next';
import Link from 'next/link';
import Kiru from '@/components/kiru/Kiru';
import Kanji from '@/components/brand/Kanji';
import SubscribeForm from '@/components/SubscribeForm';
import AboutSwitch from '@/components/about/AboutSwitch';
import AboutNext from '@/components/about/AboutNext';
import PriorityImg from '@/components/PriorityImg';
import { counts } from '@/components/about/work/data';
import { shareMeta } from '@/lib/shareCard';
import AboutFX from './AboutFX';
import { SceneAgents, SceneMcp, SceneReview, SceneSkills } from './scenes';
import './about-site.css';

const TITLE = 'About — SmartDisruptions';
const DESCRIPTION =
  'Smart Disruptions is a small product studio and an applied AI lab: one person directing a team of AI agents to build real websites, apps and games.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/about' },
  ...shareMeta({ title: TITLE, description: DESCRIPTION, path: '/about' }),
};

/**
 * About (/about) — the site (夢, "dream"). What Smart Disruptions is, how it
 * works, why it exists and what it is trying to prove. Rebuilt on
 * 2026-12-03 from Josh's outline (eight parts: mission, how it works, the
 * human role, what we build, philosophy, the bigger vision, the founder,
 * technology and transparency), replacing the December 1 "say less" page.
 *
 * His one standing ask for it: aspirational, but keep what the system does
 * today apart from what it is working toward. So the agents' jobs carry a
 * status, the vision section has a "today / toward" split, and the
 * transparency section marks what is published and what is still coming.
 *
 * Every claim is one the site already made (the old /about-me, /apps,
 * /videos) or is in his own record. About Me came off the site on
 * 2026-12-03 (Josh: this page covers it); /about-me redirects here.
 * The list does not send anything yet, so the join card promises nothing
 * more than "when there's something worth showing".
 *
 * Server-rendered. One island (AboutFX) walks the stage through its scenes.
 * Styles: ./about-site.css (as-).
 */

const TECHNIQUES = [
  {
    id: 'mcp',
    kanji: '繋',
    pick: 'MCP',
    name: 'MCP',
    line: 'Plugs real tools into the AI, so it can act, not just answer.',
    Scene: SceneMcp,
  },
  {
    id: 'agents',
    kanji: '影',
    pick: 'Agents',
    name: 'Multi-agent orchestration',
    line: 'Several agents, one written plan, working at the same time.',
    Scene: SceneAgents,
  },
  {
    id: 'skills',
    kanji: '技',
    pick: 'Skills',
    name: 'Skills',
    line: 'Playbooks the agents learn once and reuse every time.',
    Scene: SceneSkills,
  },
  {
    id: 'review',
    kanji: '検',
    pick: 'Review',
    name: 'Review rounds',
    line: 'Agents check each other’s work. Then I check it.',
    Scene: SceneReview,
  },
] as const;

/** What the agents do, and whether it runs every day or is still growing. */
const JOBS = [
  {
    kanji: '繋',
    name: 'Connect',
    line: 'Agents reach GitHub, Vercel, Figma, voice and 3D services through MCP.',
    live: true,
  },
  {
    kanji: '帳',
    name: 'Remember',
    line: 'A knowledge vault holds my preferences, rules and past decisions. Every session starts knowing them.',
    live: true,
  },
  {
    kanji: '探',
    name: 'Research',
    line: 'Agents look at a question from several sides before I decide.',
    live: false,
  },
  {
    kanji: '形',
    name: 'Design',
    line: 'Several designs drawn side by side. I pick one before anything is built.',
    live: true,
  },
  {
    kanji: '築',
    name: 'Build',
    line: 'Agents write the code from one plan, each on its own branch.',
    live: true,
  },
  {
    kanji: '検',
    name: 'Test',
    line: 'Bots play the games and audits measure them before I see a build.',
    live: true,
  },
  {
    kanji: '守',
    name: 'Maintain',
    line: 'Older products get fixes and speed-ups the same way.',
    live: false,
  },
  {
    kanji: '技',
    name: 'Make skills',
    line: 'A process that works becomes a written skill the agents reuse.',
    live: true,
  },
  {
    kanji: '書',
    name: 'Write it down',
    line: 'Each finished procedure goes into a build journal, step by step.',
    live: true,
  },
];

const MINE = [
  ['Set the vision', 'What gets built, and who it’s for.'],
  ['Direct the agents', 'The plan, the roles, who works on what.'],
  ['Hold the bar', 'I only ship work I’m proud of.'],
  ['Make the big calls', 'Architecture, tools and trade-offs.'],
  ['Judge it by using it', 'I play it, watch it, use it. Then I give notes.'],
  ['Approve every release', 'Nothing goes live without my word.'],
];

const THEIRS = [
  'Research the options',
  'Draft the designs',
  'Write the code',
  'Test and measure it',
  'Fix what I flag',
  'Write down how it was done',
];

const BUILD = [
  {
    kanji: '場',
    name: 'Websites',
    count: counts.websites,
    line: 'Real sites for real businesses, like a food truck’s online ordering with card payments.',
    href: '/apps',
  },
  {
    kanji: '器',
    name: 'Apps',
    count: counts.apps,
    line: 'Useful tools: an order report for a restaurant, a portfolio ledger, a focus timer.',
    href: '/apps',
  },
  {
    kanji: '遊',
    name: 'Games',
    count: counts.games,
    line: 'Browser and phone games, and 3D games in Godot. A few made with my son.',
    href: '/games',
  },
  {
    kanji: '流',
    name: 'Simulations',
    line: 'A Mars launch window, cloth you can cut, a heart that beats in the right order.',
    href: '/apps',
  },
  {
    kanji: '輪',
    name: 'Automations',
    line: 'Agent routines that draft, check and hand me only the steps that need me.',
  },
  {
    kanji: '創',
    name: 'Experiments',
    line: 'Films and music videos made in code, each labelled with the AI model that made it.',
    href: '/videos',
  },
];

const RULES = [
  ['Try many, keep one', 'I ask for six designs or ten ideas, then pick the best.'],
  ['Prototypes worth showing', 'A rough draft is fine. A rough release isn’t.'],
  ['Round after round', 'Build it, use it, give notes, build again.'],
  ['A person steers', 'AI does the work. A person sets the direction and says yes.'],
  ['Learn it once', 'Every process that works is written down, so it’s never figured out twice.'],
  ['Built to be used', 'If nobody uses it, it isn’t done.'],
];

const TODAY = [
  'Several agent sessions building one product at once, each in its own lane.',
  'Agents that remember me, my rules and my past work between sessions.',
  'Bots that test games and sites before I look.',
  'Products in real use by a business, a university and a family.',
];

const TOWARD = [
  'Agents that keep older products healthy with less of me.',
  'Bigger projects with more agents, held to the same bar.',
  'Publishing the numbers: time, cost and rounds for every build.',
  'Teaching the method, so you can do it too.',
];

const STACK = [
  ['Models', ['Claude Opus', 'Claude Fable', 'Image, video and 3D models']],
  ['Agents', ['Claude Code', 'Agent teams', 'Custom skills', 'MCP connectors']],
  ['Memory', ['Knowledge vault', 'Memory files', 'Build journal']],
  ['Build', ['Next.js', 'Vercel', 'Supabase', 'Godot', 'Blender']],
  ['Media', ['ElevenLabs voices', 'Tripo 3D', 'HyperFrames video']],
  ['Testing', ['Playwright', 'Test bots', 'Audits']],
] as const;

export default function AboutSitePage() {
  return (
    <div className="as-page">
      <AboutSwitch current="site" />

      {/* The claim */}
      <section className="as-hero" aria-labelledby="as-title">
        <Kanji char="夢" draw className="sd-watermark as-mark" />
        <div className="as-hero-words">
          <p className="sd-kicker">About Smart Disruptions</p>
          <h1 id="as-title" className="as-h1 font-display">
            <span className="as-h1-line">One person.</span>{' '}
            <span className="as-h1-line">A team of AI agents.</span>{' '}
            <span className="as-h1-line">
              <span className="as-h1-try">Things you can try today.</span>
            </span>
          </h1>
          <p className="as-lead font-read">
            A small product studio and an applied AI lab, in one.
          </p>
        </div>
        <span className="as-down" aria-hidden />
      </section>

      {/* 1 ─ The mission */}
      <section className="as-sec" aria-labelledby="as-why">
        <p className="sd-kicker">The mission</p>
        <h2 id="as-why" className="as-h2 font-display">
          Find out what one person can build by directing AI well.
        </h2>
        <div className="as-prose font-read">
          <p>
            Smart Disruptions exists to explore what happens when human
            creativity and AI work together to build digital products.
          </p>
          <p>
            Not demos. Things people use. A food truck takes orders with card
            payments. A university runs a net price calculator. My son and I
            play the games.
          </p>
          <p>
            <strong>The products matter. But how they get built is the real
            experiment.</strong>
          </p>
        </div>
      </section>

      {/* 2 ─ How it works */}
      <section className="as-sec as-how" aria-labelledby="as-how-title">
        <p className="sd-kicker">How it works</p>
        <h2 id="as-how-title" className="as-h2 font-display">
          I run a small team of AI agents.
        </h2>
        <p className="as-sub font-read">
          Each one gets a written plan, the right tools and a clear job. Four
          techniques hold it together.
        </p>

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

      <section className="as-sec as-wide" aria-labelledby="as-jobs-title">
        <h3 id="as-jobs-title" className="as-h3 font-display">
          What the agents do
        </h3>
        <p className="as-key">
          <span className="as-tag as-tag-live">Every day</span>
          <span className="as-tag">Still growing</span>
        </p>
        <ol role="list" className="as-jobs">
          {JOBS.map((j) => (
            <li key={j.name} className="as-job">
              <Kanji char={j.kanji} className="as-job-k" />
              <div>
                <p className="as-job-top">
                  <span className="as-job-name font-display">{j.name}</span>
                  <span className={j.live ? 'as-tag as-tag-live' : 'as-tag'}>
                    {j.live ? 'Every day' : 'Growing'}
                  </span>
                </p>
                <p className="as-job-line">{j.line}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="as-now font-read">
          <strong>Right now:</strong> a 3D game has three agent sessions
          working on it at once. One builds the hero, one the maps, one the
          enemies. Each works on its own branch and tells the others when it
          merges.
        </p>
      </section>

      {/* 3 ─ The human role */}
      <section className="as-sec as-wide" aria-labelledby="as-role">
        <p className="sd-kicker">The human role</p>
        <h2 id="as-role" className="as-h2 font-display">
          The AI builds. I decide.
        </h2>
        <p className="as-sub font-read">
          This isn’t typing a prompt and shipping whatever comes back. My job
          is the part AI can’t own.
        </p>
        <div className="as-split">
          <div className="as-side as-side-me sd-card">
            <Kanji char="私" className="as-side-k" />
            <h3 className="as-side-h font-display">My job</h3>
            <ul role="list" className="as-mine">
              {MINE.map(([a, b]) => (
                <li key={a}>
                  <strong>{a}.</strong> {b}
                </li>
              ))}
            </ul>
          </div>
          <div className="as-side as-side-them sd-card">
            <Kanji char="影" className="as-side-k" />
            <h3 className="as-side-h font-display">The agents’ job</h3>
            <ul role="list" className="as-theirs">
              {THEIRS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4 ─ What we build */}
      <section className="as-sec as-wide" aria-labelledby="as-build">
        <p className="sd-kicker">What I build</p>
        <h2 id="as-build" className="as-h2 font-display">
          Six kinds of things.
        </h2>
        <ul role="list" className="as-kinds">
          {BUILD.map((b) => {
            const inner = (
              <>
                <span className="as-kind-top">
                  <Kanji char={b.kanji} className="as-kind-k" />
                  {b.count ? (
                    <span className="as-kind-n">{b.count}</span>
                  ) : null}
                </span>
                <span className="as-kind-name font-display">{b.name}</span>
                <span className="as-kind-line">{b.line}</span>
              </>
            );
            return (
              <li key={b.name}>
                {b.href ? (
                  <Link href={b.href} className="as-kind sd-card">
                    {inner}
                  </Link>
                ) : (
                  <div className="as-kind sd-card">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* 5 ─ The development philosophy */}
      <section className="as-sec as-wide" aria-labelledby="as-rules">
        <p className="sd-kicker">How I work</p>
        <h2 id="as-rules" className="as-h2 font-display">
          Six rules I build by.
        </h2>
        <ol role="list" className="as-rules">
          {RULES.map(([a, b]) => (
            <li key={a} className="as-rule">
              <h3 className="as-rule-h font-display">{a}</h3>
              <p className="as-rule-p">{b}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 6 ─ The bigger vision */}
      <section className="as-vision" aria-labelledby="as-vision-title">
        <div className="as-vision-in">
          <Kanji char="光" className="as-vision-k" />
          <p className="sd-kicker">The bigger vision</p>
          <h2 id="as-vision-title" className="as-quote font-display">
            How much can one person accomplish by directing AI well?
          </h2>
          <p className="as-vision-sub font-read">
            Smart Disruptions is an ongoing experiment to find out. The goal
            isn’t only better products. It’s better ways of building them.
          </p>
          <div className="as-ledger">
            <div>
              <h3 className="as-ledger-h">Working today</h3>
              <ul role="list">
                {TODAY.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="as-ledger-h as-ledger-next">Working toward</h3>
              <ul role="list">
                {TOWARD.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 7 ─ About the founder */}
      <section className="as-sec as-wide" aria-labelledby="as-founder">
        <p className="sd-kicker">The founder</p>
        <div className="as-founder">
          <PriorityImg
            src="/images/josh.webp"
            alt="Josh Escusa"
            width={320}
            height={320}
            decoding="async"
            loading="lazy"
            className="as-photo"
          />
          <div>
            <h2 id="as-founder" className="as-h2 font-display">
              Josh Escusa.
            </h2>
            <p className="as-role">AI-native developer and systems builder</p>
            <div className="as-prose font-read">
              <p>
                I taught myself to build websites in 2008. Today I do
                enterprise software development at a university: big
                databases and the systems that run on them.
              </p>
              <p>
                AI became part of every workday around 2023. Since then my
                work has moved from writing the code to directing the agents
                that write it.
              </p>
              <p>
                What I care about most is orchestration: how to organize AI so
                one person can take on work that used to need a team. I think
                that’s where software is going. I’d rather learn it by
                building.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8 ─ Technology and transparency */}
      <section className="as-sec as-wide" aria-labelledby="as-stack-title">
        <p className="sd-kicker">Under the hood</p>
        <h2 id="as-stack-title" className="as-h2 font-display">
          What it’s built with.
        </h2>
        <dl className="as-stack">
          {STACK.map(([group, items]) => (
            <div key={group} className="as-stack-row">
              <dt className="as-stack-dt">{group}</dt>
              <dd className="as-stack-dd">
                {items.map((i) => (
                  <span key={i} className="as-chip">
                    {i}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <div className="as-open">
          <Link href="/videos" className="as-open-card sd-card">
            <span className="as-tag as-tag-live">Published</span>
            <span className="as-open-h font-display">Model by model</span>
            <span className="as-open-p">
              Every video is labelled with the AI model that made it, so you
              can compare them.
            </span>
          </Link>
          <Link href="/learn" className="as-open-card sd-card">
            <span className="as-tag">Coming</span>
            <span className="as-open-h font-display">How to build it</span>
            <span className="as-open-p">
              Step-by-step guides to building websites, apps and games with
              AI.
            </span>
          </Link>
          <div className="as-open-card sd-card">
            <span className="as-tag">Coming</span>
            <span className="as-open-h font-display">The numbers</span>
            <span className="as-open-p">
              Time, cost and review rounds for each build. And the failures,
              with what changed because of them.
            </span>
          </div>
        </div>
      </section>

      {/* Follow along */}
      <section className="as-join" aria-labelledby="as-join-title">
        <div className="as-join-card sd-sheet sd-reveal">
          <Kiru pose="peek" className="as-join-kiru" />
          <h2 id="as-join-title" className="as-h2 font-display">
            Follow along.
          </h2>
          <p className="as-sub font-read">
            Join the email list. I’ll write when there’s something worth
            showing.
          </p>
          <SubscribeForm
            source="about"
            cta="Join the list"
            done="You’re in. Welcome."
            className="as-join-form"
          />
        </div>
      </section>

      <AboutNext to="work" />
      <AboutFX />
    </div>
  );
}
