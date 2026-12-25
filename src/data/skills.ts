import { apps, GAME_SLUGS } from './apps';
import { builtHref } from './projects';
import { marketStormReports } from './marketStorm';

/**
 * The skills on the About page, and the work that proves each one.
 *
 * ONE RULE, AND IT IS THE WHOLE POINT: a skill only appears here if there is
 * something a stranger can open that shows it being used. No aspirations, no
 * "familiar with", no self-assessed levels. If the receipts are not there, the
 * skill is not on the page — and the fix is to build something, not to soften
 * the wording.
 *
 * `scripts/test-skills.mjs` enforces it: every skill needs at least one piece
 * of evidence, every app slug has to resolve in `apps.ts`, and every article
 * has to be genuinely published (not staged, which renders on previews and
 * 404s on the live site).
 *
 * Apps are referenced BY SLUG rather than by URL, so the label and the link
 * are derived from `apps.ts` at build time. Rename an app and this follows.
 * That also means the /apps gallery and the arcade are not a separate showcase
 * sitting off to one side — they are the evidence, wired in directly.
 */

export type EvidenceKind =
  | 'app' // something running, on the /apps gallery
  | 'game' // an arcade cabinet — same gallery, different room
  | 'article' // a piece of writing about the work
  | 'site' // a live site or section
  | 'code'; // a file in a public repository

export interface Evidence {
  kind: EvidenceKind;
  label: string;
  href: string;
  /** A few words on what this particular link shows. */
  detail?: string;
}

export interface Skill {
  id: string;
  /** The term. Carries the credibility. */
  name: string;
  /**
   * The plain-language line, shown collapsed.
   *
   * Most people who land here do not have the vocabulary yet, and the term on
   * its own is a wall. This sentence is the one that has to work for them.
   */
  plain: string;
  /** Where it actually got used. Revealed on expand, first person, concrete. */
  used: string;
  /** App slugs from `apps.ts`. Resolved to links at build time. */
  apps?: string[];
  /** Everything that is not an app. */
  links?: Evidence[];
}

export interface SkillGroup {
  id: string;
  name: string;
  blurb: string;
  skills: Skill[];
}

const SITE = 'https://smartdisruptions.com';
const REPO =
  'https://github.com/smartDisruptions/web-smartDisruptions/blob/main';

const article = (slug: string, label: string, detail?: string): Evidence => ({
  kind: 'article',
  label,
  href: `/content/${slug}`,
  detail,
});

export const skillGroups: SkillGroup[] = [
  {
    id: 'ai',
    name: 'Working with AI',
    blurb:
      'Three years in, almost none of this is prompting any more. Each one came out of a build that needed it.',
    skills: [
      {
        id: 'context-engineering',
        name: 'Context engineering',
        plain:
          'Designing what the model knows before it is asked anything — the file it reads first, and what that file points at.',
        used: 'I got tired of re-explaining who I am at the start of every session, so I built a linked knowledge base with a documented retrieval policy: every note describes itself, and one command returns the whole map. Every AI session I run reads it first, on my laptop, in the cloud, and on my phone. I tested it cold once and it answered six of ten questions from the notes alone, citing where each answer came from — and the four it missed were things I had genuinely never written down.',
        links: [
          article(
            'stop-re-explaining-yourself-to-ai',
            'I stopped re-explaining myself to my AI',
            'the whole story, including the cold-start score'
          ),
          {
            kind: 'code',
            label: 'The instruction file that runs this site',
            href: `${REPO}/AGENTS.md`,
            detail: 'the same idea, applied to a codebase instead of a life',
          },
        ],
      },
      {
        id: 'multi-agent',
        name: 'Multi-agent orchestration',
        plain:
          'Splitting one question across parallel agents with different angles, then synthesising what comes back.',
        used: 'I turned a research method Stanford published into a tool I can invoke. It runs fourteen agents on one question — five perspectives interviewing each other against live search, then eight fact-checkers — and I pointed it at company earnings. Every report on the Market Storm section came out of it, and each one prints how many of its own claims survived checking.',
        links: [
          {
            kind: 'site',
            label: 'Market Storm',
            href: '/market-storm',
            // Counted, like the figure at the top of /about: it said "five"
            // long after there were thirteen.
            detail: `${marketStormReports.length} reports, all produced by the pipeline`,
          },
          {
            kind: 'site',
            label: 'A report, with its verification ledger',
            href: '/market-storm/msft-q4-fy2026',
            detail: 'confirmed / partly true / corrected, counted on the page',
          },
        ],
      },
      {
        id: 'adversarial-verification',
        name: 'Adversarial verification',
        plain:
          'A finding does not count until independent agents have tried to prove it wrong.',
        used: 'A model asked to check its own work agrees with itself, so the instruction has to be to refute, and the agents have to be different ones. On the Microsoft report it changed the headline rather than adding a caveat: the widely repeated line was that capex doubled while free cash flow stayed positive, and free cash flow had actually fallen. I have also run it on my own finished research and lost — seven of eight load-bearing claims came back corrected, and I shipped the corrections.',
        links: [
          {
            kind: 'site',
            label: 'The report whose headline the check rewrote',
            href: '/market-storm/msft-q4-fy2026',
          },
          article(
            'a-pipeline-with-no-server',
            'A pipeline with no server',
            'how the automated half of this fits together'
          ),
        ],
      },
      {
        id: 'directing-a-build',
        name: 'Directing a build, and rejecting the output',
        plain:
          'Asking for work, then measuring whether it was any good instead of accepting it because it looks finished.',
        used: 'I asked for ten image templates and kept four. What settled it was rendering both versions side by side rather than arguing about them, and measuring an instinct instead of acting on it — I thought the type would look wrong on a phone, and measuring showed a card renders at 341 pixels there, where 69% of the words were unreadable. The six I cut had each cleared a quality bar the AI wrote for itself.',
        apps: ['perimeter'],
        links: [
          {
            kind: 'code',
            label: 'The image generator and its four templates',
            href: `${REPO}/scripts/make-hero.mjs`,
            detail: 'including the written reasoning for the cut',
          },
          {
            kind: 'site',
            label: 'The images, in both themes',
            href: '/content',
          },
        ],
      },
      {
        id: 'generated-media',
        name: 'Art-directing generated imagery',
        plain:
          'Getting usable product photos, video and 3D out of AI image tools — on a fixed budget, with a plan for what they cannot do.',
        used: 'For VOLTIC, an energy drink that does not exist, every visual was generated: the hero can, the splash photography, a turntable video. The spend had a hard ceiling written into the code, so the pipeline stops before the budget does. And when no video model would render the tiny print on the back of the can, I stopped fighting it — the can became a real 3D model wearing a label typed in the site’s own fonts, so every angle is correct because it is built, not painted.',
        links: [
          {
            kind: 'site',
            label: 'VOLTIC',
            href: 'https://web-voltic.vercel.app',
            detail: 'the launch page, every image generated',
          },
          {
            kind: 'site',
            label: 'The write-up',
            href: '/built/voltic',
            detail: 'what is built into it, in plain language',
          },
        ],
      },
      {
        id: 'graduated-autonomy',
        name: 'Graduated autonomy',
        plain:
          'Every scheduled agent has a trust level. They reach a test build and hand me a pull request; production is a decision I make.',
        used: "I run scheduled agents with names and job descriptions — one tidies the knowledge base nightly, one sweeps it weekly, one drafts the day's writing before I wake up. The ceiling is deliberate. Making that last step automatic would be easy and I do not want it, because judgment is the part I keep.",
        links: [
          article(
            'took-it-apart-and-built-it-again',
            'I built my own dashboard, then took it apart',
            'why the thing that watches cannot live inside the thing it watches'
          ),
          article(
            'what-ai-handed-back',
            'What my AI handed back',
            'where the line between us actually falls'
          ),
        ],
      },
    ],
  },

  {
    id: 'engineering',
    name: 'Engineering',
    blurb:
      'Self-taught since 2008, an engineer by title since 2024. These are the ones with something running at the end of them.',
    skills: [
      {
        id: 'full-stack',
        name: 'Full-stack product build',
        plain:
          'Taking something from an idea to a working product other people can open — interface, data, deployment, the lot.',
        used: 'Most of what is in the gallery is this: a restaurant platform with a menu, a cart and a checkout; a journalling app wired to a language model; a focus timer with session analytics, a twelve-week heatmap and an achievement system. Different problems, same loop.',
        apps: ['samurai-kitchen', 'ai-diary', 'pomodoro-timer'],
      },
      {
        id: 'payments',
        name: 'Payments and third-party APIs',
        plain:
          'Wiring a real commercial system — a payment provider, a live product catalogue — into a product that handles money.',
        used: "I built ordering for a friend's food truck against his real Square catalogue rather than a copy in the codebase, because his kiosk already runs on it and any second copy is one that goes stale. That meant full support for his customisations — twenty-two modifier lists, with the prices resolved on the server so the browser cannot name its own. It went live with real money at the end of August 2026. The menu, the prices, the opening hours and what has sold out all come from his till now, refreshed every minute, so when he marks a dish sold out on the truck it greys out on the site before the next customer can order it. Two things I had been telling him were true turned out not to be until I tested them on the live site — the sold-out flag was never being read, and the menu was cached for hours — and both are fixed because I checked rather than assumed.",
        apps: ['samurai-kitchen'],
        links: [
          {
            kind: 'site',
            label: 'The live ordering page',
            href: 'https://samuraikitchencatering.com/order',
            detail: 'menu, prices and sold-outs straight from the till',
          },
          article(
            'food-truck-site-with-ai',
            "I built my friend's food truck site with AI",
            'what actually happened, including what I did not ship'
          ),
        ],
      },
      {
        id: 'oauth-connect',
        name: 'OAuth and encrypted credential storage',
        plain:
          'Letting a business connect its own account with one tap on the provider’s own page, so nobody ever copies or texts an access key — and keeping what comes back encrypted.',
        used: "Until launch the site ran on an access key carried by hand from Rob's Square dashboard to mine, and replacing it needed both of us on a call. So I built the connect flow: he tapped one link, approved on Square's own page, and the site switched over to his connection while I watched. No key was typed, copied or texted by anyone. The tokens sit encrypted at rest in a small Postgres database, a daily job renews them before they expire, and if the connection ever fails the code falls back to the old key, so no single dependency can take ordering down. Two of my own mistakes got caught before they mattered: a different encryption key per environment against one shared database, which would have made anything saved from a preview unreadable in production, and a job endpoint that only checked for a secret if one had been set — it had not, so it failed open. A second business can now connect without a line of code changing, which is the part I built it for.",
        apps: ['samurai-kitchen'],
        links: [
          {
            kind: 'site',
            label: 'samuraikitchencatering.com',
            href: 'https://samuraikitchencatering.com',
            detail: 'every item on it arrives through that connection',
          },
        ],
      },
      {
        id: 'hours-and-scheduling',
        name: 'Business hours, time zones and scheduling',
        plain:
          'Making a site keep the same hours as the business — closing checkout when the truck closes, and holding an order placed for later until it is due.',
        used: "A customer could have paid at three in the morning on a Sunday and the order would have sat unseen, so checkout reads Rob's opening hours from his own Square account and locks outside them. He edits his hours in his dashboard; a week off is just a week set to closed, which fails safe. Hours are harder than they look — overnight spans, the week wrapping, midnight in the wrong time zone — and twenty-two tests cover them. The rest came out of real use. Last orders stop thirty minutes before close, because a katsu takes time to fry. The footer once said Monday: Closed while checkout was happily taking Monday orders, because two parts of the site had two ideas of the hours; now there is one. And an order scheduled for six o'clock was landing on his terminal at noon, because Square treats a scheduled order with no prep time exactly like an immediate one — nothing in the documentation's labels said so, only its behaviour. I placed one order for later and watched it arrive under Upcoming instead of Active, which is the receipt.",
        apps: ['samurai-kitchen'],
        links: [
          {
            kind: 'site',
            label: 'The ordering page, outside opening hours',
            href: 'https://samuraikitchencatering.com/order',
            detail: 'says when it closes today, and when it reopens',
          },
        ],
      },
      {
        id: 'security',
        name: 'Security auditing and hardening',
        plain:
          "Going looking for the hole before someone else finds it, and reading a platform's defaults literally instead of trusting what they are called.",
        used: "Before publishing an article about my own tools I stopped and asked whether they could be attacked, and found my live task list — forty-three items — being served to anyone with the URL. I closed it in about sixty seconds with a reversible fix, then built the proper gate, and only restored the data after watching production actually deny the request. On the restaurant checkout, an audit nobody asked for found the server taking the charge amount from the browser. After that site went live I went looking again, on the live site rather than in the code: a scheduled endpoint was answering anyone with the owner's merchant details, because its check only ran if a secret existed and none did — it read as correct on the page and failed open in production. The same pass found no browser security headers at all, no rate limit on the two routes that move money, and a status page that told strangers whether the business was connected. All closed, then verified live: a ten-shot burst at checkout drew a 429.",
        apps: ['samurai-kitchen'],
        links: [
          article(
            'my-private-task-list-was-public',
            'I found my own task list on the open internet'
          ),
          article(
            'i-tried-to-break-my-friends-ai-site',
            "I tried to break my friend's AI-built site",
            'and deleted the hole instead of patching it'
          ),
        ],
      },
      {
        id: 'production-debugging',
        name: 'Debugging what only breaks in production',
        plain:
          'Finding a fault that cannot be reproduced on your own machine, by reasoning about where the code actually runs.',
        used: "An order total read $0.00 on the deployed build and was correct locally every time. My machine runs one long-lived process; the deployed one does not share memory between requests, and the mock state was sitting in it. Same category as a ten-minute build hang that turned out to be pages calling a live API while they were being built. The one that mattered most came after launch: the live card form was loading Square's test-mode script, so every test card had passed and no real card could — a hard-coded address that nothing in the build could catch. It took a real card at a real truck to find it, which is why the launch test was a real order and not a checklist.",
        apps: ['samurai-kitchen'],
        links: [
          article(
            'my-dashboard-said-published',
            'My dashboard said published. The URL said 404.',
            'the same lesson in a different disguise'
          ),
        ],
      },
      {
        id: 'idempotent-jobs',
        name: 'Automation that survives its own failure',
        plain:
          'Any job that can half-finish has to look for its own wreckage before it looks for new work.',
        used: 'Teaching a scheduler to publish without me took six failures, and five of them reported success. The worst flipped an article halfway, failed, and then went invisible to every later run because it was no longer due — reporting "nothing to do" over a permanently stuck state. The fix was a reconcile pass. It now opens and merges its own pull request with nobody watching. The newest one answers a question the food-truck owner actually asked — how long does a katsu take? — by syncing every order from his till into a database: watermarked, progress saved per page, time-boxed so a ninety-day backfill finishes across runs, and safe to re-run, so a later Ready tap just updates the row.',
        links: [
          article(
            'five-of-six-failures-said-success',
            'Five of my six failures reported success'
          ),
          article('a-pipeline-with-no-server', 'A pipeline with no server'),
        ],
      },
      {
        id: 'regression-tripwires',
        name: 'Regression tripwires',
        plain:
          'A cheap test that always runs, fenced around the part that must not change, so everything else can move fast.',
        used: 'At work this guards financial aid arithmetic — twenty-three assertions on every single change, because that is the part which is not allowed to be wrong. The same pattern runs on this site: a test refuses an article dated in the future, and another one refuses to ship a post with missing images, which immediately found two already-published posts with no social card. The food-truck site got the same fence after launch — checks on hours, encryption and pickup times, kept in the repository after the scratch copies quietly vanished — and one of them had been reading the wall clock and failing by time of day for weeks.',
        links: [
          {
            kind: 'code',
            label: 'The tests that guard this site',
            href: `${REPO}/scripts/test-posts.mjs`,
          },
        ],
      },
      {
        id: 'simulation',
        name: 'Physics, canvas and real-time rendering',
        plain:
          'Maths that has to hold up sixty times a second — orbital mechanics, cloth, collisions.',
        used: 'A Mars transfer simulation that models a real launch window, and a cloth simulator where every thread stretches, folds and tears. Both are hand-written with no game engine underneath, which is the only way I would have learned what the maths actually does. A 3D drink can renders live in the browser, spun by scroll or by hand. The newest rep is a heart you can cut open, built from math with no model files, its chambers squeezing in a real heartbeat’s order. Smaller, and in the Arcade: in Milk Bottle Knockdown every bottle on the shelf has its own position, speed and spin, and knows which bottle it stands on.',
        apps: ['spacex-mars', 'cloth-simulator', 'milk-bottle-knockdown', 'inside-the-heart'],
        links: [
          {
            kind: 'site',
            label: 'The VOLTIC can',
            href: 'https://web-voltic.vercel.app',
            detail: 'live 3D, spun by scroll',
          },
        ],
      },
      {
        id: 'game-dev',
        name: 'Game development',
        plain:
          'Game loops, collision, input, audio and the feel work that separates a demo from something worth playing.',
        used: "The arcade's front room is Kiru's games, Neo Dojo Survivors, a horde game ten AI agents built side by side and an autopilot then rebalanced by playing whole runs in fast-forward, Rhythm and Blade, a rhythm duel in pre-alpha whose every tile sits on a measured hit in its song, Cosmo's Moondrift, a 3D moonboarding game where a solver that drives the real player code proved every chasm can be cleared, Cosmo Outbound, a flight from a canyon floor to orbit on a real round planet with no loading screen between, Rubble Rouser, forty buildings that stand and fall by their structure, put in order of difficulty by measuring how easily each one comes down, Tumbler, a puzzle from a set of eighteen first levels: ten 1928 vault doors whose geared rings and latches a search checked position by position, King of the Pole, tetherball against thirteen kids, where the ball is a real weight on a rope that winds round the pole and the computer picks its swing by running the game's own physics ahead, and Seal Smack, 3D golf on the ice played by a seal, with a narrator who calls every shot and a layout check across seventeen screen sizes. Past them is the Lantern Theater, the escape rooms: The Moon Pearl, a whodunit where every lock opens with something you find in the room and every answer has two clues pointing at it. Downstairs is the Broom & Blade Arcade, Pip the guild mouse's room: five carnival games from the chore game I built for my family, where a finished chore earns the ticket for a round. The older cabinets are in its archive. One cabinet is a chore-tracker my family actually uses, chores as quests with gold and gear.",
        apps: ['lantern-night', 'neo-dojo-survivors', 'rhythm-and-blade', 'moondrift', 'cosmo-outbound', 'rubble-rouser', 'tumbler', 'king-of-the-pole', 'seal-smack', 'the-moon-pearl', 'hoop-quest', 'whack-a-dust-bunny', 'broom-blade'],
        links: [
          {
            kind: 'site',
            label: 'The arcade',
            href: '/games',
            detail: 'Kiru’s games up front, the escape rooms in the theater, Pip’s Broom & Blade Arcade downstairs, the older cabinets in the archive',
          },
        ],
      },
    ],
  },

  {
    id: 'design',
    name: 'Design and product',
    blurb:
      'Design and content was my first job at a university, before engineering. It is the half of this I had a head start on.',
    skills: [
      {
        id: 'design-systems',
        name: 'Design systems and theming',
        plain:
          'One set of named colours the whole site reads from, so a single switch re-themes everything without hunting for stragglers.',
        used: 'This site runs on semantic tokens rather than colour values scattered through components, which is what makes dark mode a switch instead of a rewrite. The palette is deliberately warm charcoal rather than black, because cold black would throw away the identity the light theme has.',
        links: [
          {
            kind: 'code',
            label: 'The design system, written down',
            href: `${REPO}/DESIGN.md`,
            detail: 'every rule that is a decision rather than a default',
          },
          { kind: 'site', label: 'The site itself', href: `${SITE}` },
        ],
      },
      {
        id: 'accessibility',
        name: 'Accessibility as a constraint that improves the design',
        plain:
          'Holding every colour to a contrast standard in both themes — and letting that push the design somewhere better.',
        used: "The arcade's bright red, yellow and blue fail contrast on a paper background, so every text use points at a darker ink. In dark mode those inks flip to the bright neon, which pops on the dark cabinet. A light-mode constraint turned into a dark-mode feature — the rule made it better rather than duller. Ironwheel went through a WCAG 2.2 AA audit and I fixed what it found: every status on the wheel and the muscle map is written in words as well as colour, and anything you delete by holding a button can be confirmed from a keyboard or a screen reader instead. Patch's Beats had the same check: every square and pad is a button with a spoken name and state, so a whole beat can be made by keyboard, switch or screen reader.",
        apps: ['ironwheel', 'patchs-beats'],
        links: [
          {
            kind: 'code',
            label: 'The ink flip, and why it exists',
            href: `${REPO}/DESIGN.md`,
          },
          { kind: 'site', label: 'The arcade, in both themes', href: '/games' },
        ],
      },
      {
        id: 'design-audit',
        name: 'Keeping AI-built work from looking AI-built',
        plain:
          'Running a rule-based auditor over finished pages, and writing down every place I decided it was wrong.',
        used: 'The first sweep lit up with every generated tell I had reached for by instinct: coloured rails on cards, tinted sub-panels, cramped table frames. I reworked each into plain headings, dividers and coloured text. Where the tool was wrong I overruled it by name, in writing, scoped so the same pattern elsewhere still gets caught — no suppression without a reason, and "intentional" is not a reason.',
        links: [
          {
            kind: 'code',
            label: 'How the audit runs, and what I overruled',
            href: `${REPO}/docs/impeccable.md`,
          },
        ],
      },
      {
        id: 'product-judgment',
        name: 'Finding the real constraint behind a request',
        plain:
          'Working out what someone actually needs, which is often not the feature they asked for.',
        used: 'I asked for my task board to be drag-reorderable and it already was. The real gap was different: card order lived only in each device\'s storage, so "make it draggable" and "set the order for me from somewhere else" were never the same feature, and only one of them was missing. Same instinct that turned "it flings when I drag slowly" into a diagnosis rather than a patch.',
        links: [
          article(
            'six-prompts-one-day',
            'I put an app on my home screen in a day',
            'the six prompts, and which three stood on earlier work'
          ),
        ],
      },
    ],
  },

  {
    id: 'shipping',
    name: 'Shipping and teaching',
    blurb:
      'The half that is not building. It took me longest and it is the part that actually compounds.',
    skills: [
      {
        id: 'client-work',
        name: 'Building for a real client',
        plain:
          'Their constraints, their data, their sign-off — and the parts you decide not to ship.',
        used: 'Robert has been a friend since high school and runs a Japanese catering business. Two calls on that job were mine rather than technical: I deleted a loyalty panel that promised points nothing awarded, and removed a review funnel that routed happy customers to Google and unhappy ones to a private form. Both were working features. Neither was honest. It went live with real payments at the end of August 2026. Then his first tap on Ready sent no text, because Square only texts orders its own products create — so rather than promise one, the success page now says to give your name at the window, and the text pipeline I built sits switched off until it is wired to a number. The calls since have been his, not mine: no menu photos, a classic list instead; last orders half an hour before close; take orders now, texts later.',
        apps: ['samurai-kitchen', 'moonbowl-insights'],
        links: [
          {
            kind: 'site',
            label: 'samuraikitchencatering.com',
            href: 'https://samuraikitchencatering.com',
            detail: 'his live site',
          },
        ],
      },
      {
        id: 'writing',
        name: 'Writing in public',
        plain:
          'Publishing how the work actually went, including the parts where I was wrong.',
        used: 'Fourteen articles so far, all about my own builds, and the ones people respond to are the ones where something broke. The rule I write to: if I cannot point at the thing, I do not say it.',
        links: [
          {
            kind: 'site',
            label: 'Everything I have written',
            href: '/content',
          },
          article(
            'you-dont-get-replaced-for-being-slow',
            "You don't get replaced for being slow"
          ),
        ],
      },
    ],
  },
];

/* ── Derived ────────────────────────────────────────────────────────────── */

export interface ResolvedEvidence extends Evidence {
  /** True for same-site paths, which route through next/link. */
  internal: boolean;
}

const appBySlug = new Map(apps.map((a) => [a.slug, a]));

/**
 * Every game on the site (the Arcade's front room and its archive), so an app
 * can be labelled as a game rather than a tool. Read from apps.ts, not retyped.
 */
const ARCADE = new Set<string>(GAME_SLUGS);

/**
 * Everything that backs one skill, apps first.
 *
 * The apps come from `apps.ts` rather than being retyped here, so the gallery
 * and this page can never disagree about what something is called.
 */
export function evidenceFor(skill: Skill): ResolvedEvidence[] {
  const fromApps: ResolvedEvidence[] = (skill.apps ?? []).flatMap((slug) => {
    const app = appBySlug.get(slug);
    if (!app) return [];
    return [
      {
        kind: ARCADE.has(slug) ? ('game' as const) : ('app' as const),
        label: app.name,
        href: builtHref(app.slug),
        detail: app.techStack.slice(0, 3).join(' · '),
        internal: true,
      },
    ];
  });

  const rest: ResolvedEvidence[] = (skill.links ?? []).map((l) => ({
    ...l,
    internal: l.href.startsWith('/'),
  }));

  return [...fromApps, ...rest];
}

export const allSkills: Skill[] = skillGroups.flatMap((g) => g.skills);

/** The counts printed above the list. Derived, so they cannot drift. */
export function skillTotals() {
  const evidence = allSkills.flatMap(evidenceFor);
  return {
    skills: allSkills.length,
    apps: apps.length,
    games: ARCADE.size,
    receipts: new Set(evidence.map((e) => e.href)).size,
  };
}
