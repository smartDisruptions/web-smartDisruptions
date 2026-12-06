import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { apps, getAppBySlug, GAME_SLUGS, type App } from '@/data/apps';
import {
  projects,
  getProjectBySlug,
  PROJECT_APP_SLUGS,
  type Project,
  type ProjectPart,
} from '@/data/projects';
import { Badge, Button, RevealOnScroll } from '@/components/ui';
import Kanji from '@/components/brand/Kanji';
import Kiru from '@/components/kiru/Kiru';
import { IconArrowRight, IconExternal } from '@/components/icons';
import Device from '@/components/built/Device';
import BuiltBackLink from '@/components/built/BuiltBackLink';
import { BackArrow, backTarget } from '@/components/built/back';
import {
  frameFor,
  hostOf,
  markFor,
  shotTransition,
  type FrameKind,
} from '@/components/built/media';
import { shareMeta } from '@/lib/shareCard';
import { getHowBuilt, type HowBuilt } from '@/data/howBuilt';
import '../built.css';
import { metaDescription } from '@/lib/metaDescription';

/**
 * One page per thing built. Two shapes behind one address:
 *
 * 1. A PROJECT (Broom & Blade, Samurai Kitchen, VOLTIC) —
 *    described part by part, because a project can be more than one thing.
 *    Broom & Blade is a game a family uses AND a website that explains it, and
 *    each half deserves its own description, its own link and its own evidence.
 *
 * 2. An APP from src/data/apps.ts — the smaller things, and the arcade games.
 *    This is the old /apps/[slug] page, moved here when /apps was removed.
 *
 * An app a project covers (PROJECT_APP_SLUGS in src/data/projects.ts) is
 * rendered once, as the project. Pages taken off the site redirect to /about
 * (the work, where What I Built's index lives since October 2026) from
 * next.config.ts.
 *
 * LOOK (Shadow Dojo): the hero is the thing itself, in a CSS device, with Kiru
 * peeking over the top of it. That device shares a view-transition name with
 * the thing's picture on /about (the ema rack and the games carry one; the
 * moving emaki can't), so the picture travels from the card into the hero. It
 * is the page's one high-priority image. Each part's receipts are stamped as
 * hanko seals; its bullets are led by vermilion marks.
 */

// Every real page is known at build time (publishing is a rebuild), so an
// unknown one is a plain static 404 rather than an on-demand render that
// Next can only finish in the browser.
export const dynamicParams = false;

export function generateStaticParams() {
  const projectSlugs = projects.map((p) => p.slug);
  const appSlugs = apps
    .map((a) => a.slug)
    // Covered by a project page, under the project's own slug.
    .filter((s) => !PROJECT_APP_SLUGS[s] && !projectSlugs.includes(s));
  return [...projectSlugs, ...appSlugs].map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  // Its own address as the canonical and the share link. Without one a
  // shared /built/<slug> card named the home page (the root's og:url), and the
  // ?from=arcade copies of each page read to Google as duplicates.
  const path = `/built/${slug}`;
  const project = getProjectBySlug(slug);
  if (project) {
    return {
      title: `${project.name} — SmartDisruptions`,
      description: metaDescription(project.summary),
      alternates: { canonical: path },
      ...shareMeta({ title: project.name, description: project.summary, path }),
    };
  }
  const app = getAppBySlug(slug);
  if (app) {
    return {
      title: `${app.name} — SmartDisruptions`,
      description: metaDescription(app.description),
      alternates: { canonical: path },
      ...shareMeta({ title: app.name, description: app.description, path }),
    };
  }
  return { title: 'What I built' };
}

function TopBack() {
  const { href, label } = backTarget(null);
  return (
    <Suspense
      fallback={
        <Link href={href} className="bt-back">
          <BackArrow />
          {label}
        </Link>
      }
    >
      <BuiltBackLink variant="top" />
    </Suspense>
  );
}

function BottomBack() {
  const { href, label } = backTarget(null);
  return (
    <Suspense
      fallback={
        <Button variant="secondary" size="lg" href={href}>
          <span aria-hidden="true">&larr;</span> {label}
        </Button>
      }
    >
      <BuiltBackLink variant="bottom" />
    </Suspense>
  );
}

/** Portrait devices sit narrower in a column; the CSS reads this. */
function tallness(frame: FrameKind) {
  return frame === 'phone'
    ? 'phone'
    : frame === 'tablet-tall'
      ? 'tablet'
      : undefined;
}

/** The anchor for a part: "The game" -> "the-game". */
function partId(part: ProjectPart) {
  return part.heading.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

/**
 * A receipt as a hanko. "176 KB" stamps as a stacked number and unit, the way
 * a seal stacks its characters; a short value is stamped whole.
 */
function Hanko({ value }: { value: string }) {
  const [head, ...rest] = value.split(' ');
  const tail = rest.join(' ');
  const len = head.length <= 3 ? undefined : 'm';
  return (
    <dt className="bt-hanko" data-len={len}>
      {tail ? (
        <span className="bt-hanko-stack">
          <span>{head}</span>
          <span className="bt-hanko-unit">{tail}</span>
        </span>
      ) : (
        value
      )}
    </dt>
  );
}

/** The hero: words on one side, the thing itself on the other. */
function DetailHero({
  slug,
  frame,
  src,
  alt,
  url,
  children,
}: {
  slug: string;
  frame: FrameKind;
  src: string;
  alt: string;
  url?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bt-dhero">
      <div className="sd-watermark bt-dhero-mark">
        <Kanji char={markFor(slug)} draw />
      </div>
      <div className="relative mx-auto max-w-6xl px-5 pt-5 sm:px-6 sm:pt-8">
        <TopBack />
        <div className="bt-dhero-grid mt-4 sm:mt-6">
          <div className="bt-dhero-media" data-tall={tallness(frame)}>
            <Device
              frame={frame}
              src={src}
              alt={alt}
              url={url}
              priority
              sizes={
                tallness(frame)
                  ? '(min-width: 1024px) 340px, 70vw'
                  : '(min-width: 1024px) 620px, 92vw'
              }
              style={shotTransition(slug)}
            />
            <Kiru pose="peek" className="bt-peek" />
          </div>
          <div className="bt-dhero-copy">{children}</div>
        </div>
      </div>
    </section>
  );
}

function Part({
  part,
  i,
  count,
}: {
  part: ProjectPart;
  i: number;
  count: number;
}) {
  const frame = frameFor(part.image, part.kind);
  const flip = i % 2 === 1;
  return (
    <section id={partId(part)} className="bt-part">
      <div className="bt-part-grid sd-reveal" data-flip={flip || undefined}>
        <a
          href={part.href}
          className="bt-stage bt-open bt-power sd-print sd-tilt"
          data-tone={(i + 1) % 4}
          data-tall={tallness(frame)}
        >
          <span className="bt-stage-mark" aria-hidden="true">
            <Kanji char={part.kind === 'Website' ? '作' : '遊'} />
          </span>
          <Device
            frame={frame}
            src={part.image}
            alt={part.imageAlt}
            url={hostOf(part.href)}
            sizes={
              tallness(frame)
                ? '(min-width: 1024px) 300px, 56vw'
                : '(min-width: 1024px) 520px, 86vw'
            }
          />
        </a>
        <div>
          <p className="sd-kicker">
            {count > 1 ? `Part ${i + 1} of ${count} · ${part.kind}` : part.kind}
          </p>
          <h2 className="font-display sd-brush-under mt-3 text-4xl text-text-primary sm:text-5xl">
            {part.heading}
          </h2>
          <p className="font-read mt-6 text-xl leading-[1.6] text-text-primary">
            {part.what}
          </p>
          <p className="font-read mt-4 max-w-[58ch] text-[1.05rem] leading-[1.75] text-text-secondary">
            {part.body}
          </p>
          <div className="mt-7">
            <Button href={part.href} size="lg">
              {part.linkLabel}
              <IconExternal size={17} />
            </Button>
          </div>
        </div>
      </div>

      <div className="bt-details">
        <RevealOnScroll className="sd-sheet p-6 sm:p-8">
          <h3 className="font-display text-2xl text-[var(--sd-pen-ink)]">
            What it does
          </h3>
          <ul className="bt-bullets font-read mt-5 max-w-[62ch] text-[1.05rem] leading-[1.7] text-text-secondary">
            {part.bullets.map((b) => (
              <li key={b.slice(0, 32)}>{b}</li>
            ))}
          </ul>
        </RevealOnScroll>
        <div>
          <h3 className="bt-sr">Numbers for {part.heading.toLowerCase()}</h3>
          <dl className="bt-receipts">
            {part.receipts.map((r) => (
              <div key={r.label} className="bt-receipt sd-reveal">
                <Hanko value={r.value} />
                <dd>{r.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/**
 * How it was built: the build's own record, told short (src/data/howBuilt.ts).
 * The steps run down a vermilion rail; beside them, the numbers stamped as
 * hanko like a part's receipts, and the one thing that went wrong on a paper
 * slip, because a build story with no failure in it is a sales page.
 */
function HowItWasBuilt({ how }: { how: HowBuilt }) {
  return (
    <section aria-labelledby="bt-how-title" className="bt-how">
      <div className="sd-reveal">
        <p className="sd-kicker">The build · {how.when}</p>
        <h2
          id="bt-how-title"
          className="font-display sd-brush-under mt-3 text-4xl text-text-primary sm:text-5xl"
        >
          How it was built
        </h2>
        <p className="font-read mt-6 max-w-[62ch] text-xl leading-[1.6] text-text-primary">
          {how.lede}
        </p>
      </div>
      <div className="bt-how-grid">
        <RevealOnScroll className="sd-sheet p-6 sm:p-8">
          <ol className="bt-steps font-read" role="list">
            {how.steps.map((step, i) => (
              <li key={step.title} className="bt-step">
                <span className="bt-step-n font-display" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="bt-step-title font-display">{step.title}</h3>
                <p className="bt-step-body">{step.body}</p>
              </li>
            ))}
          </ol>
        </RevealOnScroll>
        <div className="bt-how-side">
          <h3 className="bt-sr">Numbers from the build</h3>
          <dl className="bt-receipts">
            {how.numbers.map((r) => (
              <div key={r.label} className="bt-receipt sd-reveal">
                <Hanko value={r.value} />
                <dd>{r.label}</dd>
              </div>
            ))}
          </dl>
          <div className="sd-note bt-snag sd-reveal">
            <h3 className="bt-snag-h font-display">What went wrong</h3>
            <p className="font-read bt-snag-p">{how.snag}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A project, described one part at a time. */
function ProjectPage({ project }: { project: Project }) {
  const many = project.parts.length > 1;
  const how = getHowBuilt(project.slug);

  return (
    <div className="bt pb-16">
      <DetailHero
        slug={project.slug}
        frame="laptop"
        src={project.image}
        alt={project.imageAlt}
      >
        <p className="sd-kicker">{project.eyebrow}</p>
        <h1 className="font-display mt-3 text-[3rem] leading-[1.02] text-text-primary sm:text-6xl lg:text-[4.2rem]">
          {project.name}
        </h1>
        <p className="font-read mt-5 text-xl leading-[1.6] text-text-secondary">
          {project.summary}
        </p>

        {/* When a project is more than one thing, say so before the reader
            has to work it out from the headings. */}
        {many && (
          <p className="font-read mt-4 text-lg leading-[1.7] text-text-primary">
            There are two parts to this one, and they are described separately
            below.
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {project.parts.map((part, pi) => (
            <Button
              key={part.heading}
              href={part.href}
              variant={pi === 0 ? 'primary' : 'secondary'}
            >
              {part.linkLabel}
              <IconExternal size={16} />
            </Button>
          ))}
        </div>
        {many && (
          <nav aria-label="Parts" className="bt-jumps mt-4">
            {project.parts.map((part) => (
              <a
                key={part.heading}
                href={`#${partId(part)}`}
                className="bt-jump"
              >
                {part.heading}
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M12 5v14M6 13l6 6 6-6" />
                </svg>
              </a>
            ))}
          </nav>
        )}
      </DetailHero>

      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        {project.parts.map((part, i) => (
          <div
            key={part.heading}
            className={i === 0 ? 'mt-16 sm:mt-24' : 'mt-24 sm:mt-32'}
          >
            <Part part={part} i={i} count={project.parts.length} />
          </div>
        ))}

        {how && (
          <div className="mt-24 sm:mt-32">
            <HowItWasBuilt how={how} />
          </div>
        )}

        <div className="mt-20 flex flex-col items-center gap-4 text-center">
          <Kiru pose="bow" className="h-28 w-auto" />
          <BottomBack />
        </div>
      </div>
    </div>
  );
}

/**
 * The smaller things and the arcade games. Was /apps/[slug].
 *
 * A game's page talks to someone who wants to play it, not build it (Josh,
 * 2026-10-24): a short teaser instead of a tour of the mechanics, a Play
 * button, How to play, and none of the feature tour (what it does, what it is
 * built with, the write-ups). Below How to play it does get the short "How it
 * was built" story, for the player who wonders (Josh, 2026-12-05).
 */
function AppPage({ app }: { app: App }) {
  const frame = frameFor(app.thumbnailUrl, 'web-app');
  const game = GAME_SLUGS.includes(app.slug);
  const how = getHowBuilt(app.slug);
  return (
    <div className="bt pb-16">
      <DetailHero
        slug={app.slug}
        frame={frame}
        src={app.thumbnailUrl}
        alt={`${app.name} screenshot`}
        url={hostOf(app.liveUrl)}
      >
        <p className="sd-kicker">{app.category}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="font-display text-[2.7rem] leading-[1.04] text-text-primary sm:text-6xl lg:text-[3.9rem]">
            {app.name}
          </h1>
          <Badge variant={app.status === 'live' ? 'accent' : 'secondary'}>
            {app.status}
          </Badge>
        </div>
        {/* The button comes before the long description, so on a phone it
            is on the first screen rather than a long scroll down. Beside it,
            more quietly, the thing's own website when it has one. */}
        {(app.liveUrl || app.siteUrl) && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {app.liveUrl && (
              <Button href={app.liveUrl} size="lg">
                {game ? 'Play' : 'Try it'}
                <IconExternal size={17} />
              </Button>
            )}
            {app.siteUrl && (
              <a
                href={app.siteUrl}
                target="_blank"
                rel="noopener"
                className="bt-jump"
              >
                Visit the website
                <span className="sr-only">
                  {' '}
                  for {app.name} (opens in a new tab)
                </span>
                <IconExternal />
              </a>
            )}
          </div>
        )}
        {app.setupNote && (
          <p className="mt-4 max-w-xl rounded-2xl border border-border bg-surface px-4 py-3 text-[15px] leading-relaxed text-text-secondary">
            <span className="font-bold text-text-primary">
              Before you try it:
            </span>{' '}
            {app.setupNote}
          </p>
        )}
        <p className="font-read mt-6 text-lg leading-[1.75] text-text-secondary">
          {app.longDescription}
        </p>
      </DetailHero>

      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        {app.screenshotUrls.length > 0 && (
          <section className="mt-16 sm:mt-24" aria-labelledby="bt-screens">
            <h2 id="bt-screens" className="sd-kicker">
              Screenshots
            </h2>
            {/* It scrolls sideways on a phone, so it takes focus: arrow keys
                then scroll it for someone without a touch screen. */}
            <ul
              className="bt-gallery mt-6"
              role="list"
              tabIndex={0}
              aria-label={`${app.name} screenshots`}
            >
              {app.screenshotUrls.map((url, i) => (
                <li key={url} className="sd-reveal">
                  <Device
                    frame={frameFor(url, 'web-app')}
                    src={url}
                    alt={`${app.name} screenshot ${i + 1} of ${app.screenshotUrls.length}`}
                    url={hostOf(app.liveUrl)}
                    sizes="(min-width: 640px) 33vw, 86vw"
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        {game ? (
          <>
            {app.howToPlay && <HowToPlay how={app.howToPlay} />}
            {how && (
              <div className="mt-20 sm:mt-28">
                <HowItWasBuilt how={how} />
              </div>
            )}
          </>
        ) : (
          <>
            <div className="bt-details mt-14 sm:mt-20">
              <RevealOnScroll className="sd-sheet p-6 sm:p-8">
                <h2 className="font-display text-2xl text-[var(--sd-pen-ink)]">
                  What it does
                </h2>
                <ul className="bt-bullets font-read mt-5 max-w-[62ch] text-[1.05rem] leading-[1.7] text-text-secondary">
                  {app.outcomes.map((outcome) => (
                    <li key={outcome}>{outcome}</li>
                  ))}
                </ul>
              </RevealOnScroll>
              <RevealOnScroll className="sd-sheet p-6 sm:p-8">
                <h2 className="sd-kicker">Built with</h2>
                <ul className="mt-4 flex flex-wrap gap-2" role="list">
                  {app.techStack.map((tech) => (
                    <li key={tech}>
                      <Badge variant="accent">{tech}</Badge>
                    </li>
                  ))}
                </ul>
              </RevealOnScroll>
            </div>

            {how && (
              <div className="mt-20 sm:mt-28">
                <HowItWasBuilt how={how} />
              </div>
            )}

            <RevealOnScroll>
              <div className="relative mx-auto mt-28 max-w-lg">
                <Kiru
                  pose="read"
                  className="pointer-events-none absolute -top-[5.6rem] right-5 h-28 w-auto"
                />
                <div className="sd-note px-7 pt-9 pb-8 text-center">
                  <p
                    className="sd-kicker"
                    style={{
                      color:
                        'color-mix(in srgb, var(--sd-sticky-ink) 80%, transparent)',
                    }}
                  >
                    Learn together
                  </p>
                  <p className="font-display mt-3 text-3xl leading-tight sm:text-4xl">
                    Let&rsquo;s learn to build websites, apps and games.
                  </p>
                  <p className="mt-3 text-[15px] leading-relaxed text-[var(--sd-sticky-ink)]/80">
                    No hype. Just learning together.
                  </p>
                  <Link
                    href="/learn"
                    className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[var(--sd-sticky-ink)] px-7 py-2 font-bold text-[var(--sd-sticky-ink)] transition-[translate,scale,background-color] duration-300 hover:-translate-y-0.5 hover:bg-[var(--sd-sticky-ink)]/5 active:scale-[0.97]"
                  >
                    Learn with me
                    <IconArrowRight size={18} />
                  </Link>
                </div>
              </div>
            </RevealOnScroll>
          </>
        )}

        <div className="mt-16 text-center">
          <BottomBack />
        </div>
      </div>
    </div>
  );
}

/**
 * A game's controls: what it plays on, then one column for each way to play
 * it (touch or a mouse, the keyboard, a controller), with each thing you do
 * and how.
 */
function HowToPlay({ how }: { how: NonNullable<App['howToPlay']> }) {
  return (
    <RevealOnScroll className="sd-sheet mt-14 p-6 sm:mt-20 sm:p-8">
      <h2 className="font-display text-2xl text-[var(--sd-pen-ink)]">
        How to play
      </h2>
      <p className="font-read mt-2 max-w-[62ch] text-[1.05rem] leading-[1.6] text-text-secondary">
        {how.on}
      </p>
      <div className="bt-ways mt-7">
        {how.ways.map((way) => (
          <section key={way.device} className="bt-way">
            <h3 className="sd-kicker">{way.device}</h3>
            <dl className="bt-controls font-read mt-3 text-[1.05rem] leading-[1.6]">
              {way.controls.map((c) => (
                <div key={c.action} className="bt-control">
                  <dt>{c.action}</dt>
                  <dd>{keycaps(c.how)}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </RevealOnScroll>
  );
}

/** Each `key` in a control's text, drawn as a keycap. */
function keycaps(how: string) {
  return how.split('`').map((part, i) =>
    i % 2 ? (
      <kbd key={i} className="bt-key">
        {part}
      </kbd>
    ) : (
      part
    )
  );
}

export default async function BuiltDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const project = getProjectBySlug(slug);
  if (project) return <ProjectPage project={project} />;

  const app = getAppBySlug(slug);
  if (!app) notFound();

  return <AppPage app={app} />;
}
