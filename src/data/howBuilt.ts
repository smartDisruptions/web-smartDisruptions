/**
 * How each thing was built: a short, honest account on its page under
 * /built/<slug>, written from the build's own record (Josh, December 2026).
 *
 * WHERE THE FACTS COME FROM: each entry was researched from the project's
 * git history and pull requests, and from Josh's own notes on the build.
 * Every number is counted from that record, never estimated. Where the record
 * is thin, the entry says less rather than filling the gap.
 *
 * VOICE: Josh's, first person, plain. The AI agents write the code; Josh
 * decides what gets built, judges it by using it, and says when it ships.
 * Each entry admits one thing that went wrong. No people are named.
 *
 * Games are left out on purpose: a game's page talks to someone who wants to
 * play it, not build it (Josh, 2026-10-24).
 */

export type HowBuilt = {
  /** When it was built, in plain words: "August to November 2026". */
  when: string;
  /** One or two sentences: the shape of the build. */
  lede: string;
  /** Three to five steps, in the order they happened. */
  steps: { title: string; body: string }[];
  /** What went wrong, or what had to be redone. One or two sentences. */
  snag: string;
  /** Two or three numbers, each counted from the record. */
  numbers: { value: string; label: string }[];
};

export const HOW_BUILT: Record<string, HowBuilt> = {
  /* ---------- Projects ---------- */

  'broom-blade': {
    when: 'August to November 2026',
    lede: 'Chores as a role-playing game, my own idea. AI agents wrote the code; I chose what to build and played it. In the autumn the game and its website were both rebuilt.',
    steps: [
      {
        title: 'A game in a day',
        body: 'Ten pull requests (reviewed batches of changes) merged in its first 24 hours.',
      },
      {
        title: 'One board, a parent’s say',
        body: 'In September every phone at home came to share one board, and chores started paying only once a parent accepts them.',
      },
      {
        title: 'Six looks, one new game',
        body: 'Claude drew six art styles side by side, then three more. Six artist agents built my pick to one contract, and on October 30 it replaced the old game.',
      },
      {
        title: 'Season 1, then the website',
        body: 'Nine artist agents drew new gear and monsters, and a simulator tuned each fight. Then the website was rebuilt from the game’s own art.',
      },
    ],
    snag: 'The new website’s first preview gave away every tool and boss in the game. It was cut back that day to the first dozen levels, and a test now catches leaks.',
    numbers: [
      { value: '77', label: 'Pull requests merged, game and website together' },
      { value: '9', label: 'Artist agents drawing Season 1 at once' },
    ],
  },

  'samurai-kitchen': {
    when: 'March to October 2026',
    lede: 'Claude Code wrote the code. I tried every preview, passed on the owner’s notes and said when things shipped. Online ordering was built in March but stayed switched off until late August.',
    steps: [
      {
        title: 'Built, then parked',
        body: 'In March the site got a Square checkout, but only the menu and the catering form went live.',
      },
      {
        title: 'Made safe first',
        body: 'In July a security review made the server, not the browser, set the amount charged.',
      },
      {
        title: 'Launched in one go',
        body: 'The pages were rebuilt, ordering learned the truck’s hours, and it all went live on 31 August as one pull request (one reviewed batch of changes).',
      },
    ],
    snag: 'After launch I caught a line at checkout promising points to people who wouldn’t get them. I asked for an audit of every claim on the site. It found five more, and all six were fixed.',
    numbers: [
      { value: '111', label: 'Commits in the launch pull request' },
      { value: '35', label: 'Pull requests merged in the week after launch' },
      { value: '11', label: 'Automated test suites' },
    ],
  },

  voltic: {
    when: 'August to November 2026',
    lede: 'VOLTIC began as a page of AI-generated photos. The can didn’t survive as AI video, so it became a 3D model, and in November the page was rebuilt around it.',
    steps: [
      {
        title: 'Generated photos first',
        body: 'On August 25, Claude built version 1 from AI-made images. The spin was an AI video of the can, played as you scroll.',
      },
      {
        title: 'The can goes 3D',
        body: 'That evening Claude rebuilt the can in 3D, wearing a label of real typed text, so every angle reads right.',
      },
      {
        title: 'Three renderers compared',
        body: 'Claude also rendered it in Blender. Side by side, I picked live 3D: about 250 KB, not 2 MB, and a smooth turn, not 6° steps.',
      },
      {
        title: 'Version 2, one can',
        body: 'In November one live can was made to travel the whole page, change flavor and crack open. I saw the preview and said ship it.',
      },
    ],
    snag: 'The AI video made up what it couldn’t see, down to 170 calories on a zero-calorie drink. Even pinned between two stills, it showed two different cans. So the rule became: model it, don’t prompt it.',
    numbers: [
      { value: '577', label: 'Credits spent on AI video first' },
      { value: '27', label: 'Commits in the first two days' },
    ],
  },

  moonbowl: {
    when: 'October 2026',
    lede: 'It began as a redesign for a real food truck’s site. I kept the design as my own template and cut every tie to the truck.',
    steps: [
      {
        title: 'A redesign first',
        body: 'I wanted it to blow me away and stay smooth on old phones. Five AI agents took an area each; a sixth tested speed and accessibility.',
      },
      {
        title: 'My notes',
        body: 'I gave notes on the preview. Five fixes followed, and one catering section was cut as too much.',
      },
      {
        title: 'A made-up truck',
        body: 'On October 12 the design moved onto Moonbowl Ramen, a truck I made up. Payments, texts, the database and the real photos and dishes came out.',
      },
      {
        title: 'A fresh start',
        body: 'The code began as one fresh commit (a saved snapshot), with none of the old history. A check for leftovers found nothing, and it went live that day.',
      },
    ],
    snag: 'Two AI photos had real brand names on bottles and were thrown out, and two more had stray print painted out. Every word in the final photos was checked.',
    numbers: [
      { value: '6', label: 'AI agents on the redesign' },
      { value: '1', label: 'Commit in its history, started fresh' },
      { value: '0', label: 'Mentions of the real truck left in its code' },
    ],
  },

  'gilt-and-lather': {
    when: 'October to November 2026',
    lede: 'It began as a redesign idea for a real local barbershop, then became a made-up shop I keep as my template.',
    steps: [
      {
        title: 'Built in three hours',
        body: 'The contract, design system and photos came first. Then four agents built the sections and the build tools, a fifth tightened the copy, and an old-phone tester went last.',
      },
      {
        title: 'Made up, on purpose',
        body: 'A week later the real shop’s name, people, address, links and reviews all came out. A script searched the text, file names and image data and found no trace.',
      },
      {
        title: 'Onto this site',
        body: 'It went up that day as a sample on my Build Websites page, after I approved the preview, and got its own page here in November.',
      },
    ],
    snag: 'On the slowed-down phone, the booking bar froze the page for up to 190 milliseconds each time it appeared or hid. Changing one style rule cut the worst scrolling stall to 33 milliseconds.',
    numbers: [
      {
        value: '3 hours',
        label: 'From the first commit to the first version merged',
      },
      { value: '16', label: 'Speed checks, all passing after the fix' },
      { value: '8', label: 'Pull requests merged' },
    ],
  },

  'net-price-calculator': {
    when: 'Summer 2026',
    lede: 'I built it at my day job with AI. The AI wrote the code and proposed each change, and each one needed my OK.',
    steps: [
      {
        title: 'A prototype first',
        body: 'The first version was a prototype. The rest was editing, one small change at a time.',
      },
      {
        title: 'One change, one OK',
        body: 'For each change, the AI read the exact code first and said what it would touch. Then it made the smallest edit it could.',
      },
      {
        title: 'Three layers of tests',
        body: 'After each edit: a check that the code was still valid, a test of that feature, and 23 checks proving the aid math still gave the same answers.',
      },
      {
        title: 'A cut and a full run',
        body: 'A what-if tool came out along the way. The round of edits closed with eight scenarios run from start to finish.',
      },
    ],
    snag: 'Some features failed their first tests, like the transfer-credit rules. They were fixed and tested again, and nothing counted as done until a test passed.',
    numbers: [
      { value: '3', label: 'Layers of tests behind every change' },
      {
        value: '27 of 27',
        label: 'Checks passing in eight scenarios at the end',
      },
      { value: '1 file', label: 'Holds the whole calculator, about 227 KB' },
    ],
  },

  /* ---------- Apps ---------- */

  'pomodoro-timer': {
    when: 'March and October 2026',
    lede: 'Version 1 was a Next.js timer from March. In October I asked for a rebuild around Patch, and it went live the same day.',
    steps: [
      {
        title: 'Version 1 in Next.js',
        body: 'A glowing timer ring, stats and a fullscreen mode, built in three days. Six of the last day’s seven commits fixed fullscreen and phones.',
      },
      {
        title: 'The ask for version 2',
        body: 'Stunning, interactive, and fast on an old, slow phone. So Next.js and React went, for one small page with no libraries.',
      },
      {
        title: 'Contract, then six agents',
        body: 'Claude wrote a contract (the rules for how the parts fit) and every line Patch says. Then six AI agents each built one part at once.',
      },
      {
        title: 'Checked, then shipped',
        body: '71 unit tests, plus 15 scripted runs at seven screen sizes. It merged on my word, and this page was rewritten that day.',
      },
    ],
    snag: 'On a slow phone, the timer waited about two seconds behind the room’s art. Now it shows first and the room fades in.',
    numbers: [
      { value: '6', label: 'AI agents building version 2 at once' },
      { value: '71', label: 'Unit tests on the timer engine' },
      {
        value: '4 hours',
        label: 'From the first version 2 commit to the merge',
      },
    ],
  },

  'spacex-mars': {
    when: 'March 2026, rebuilt in November 2026',
    lede: 'A quick experiment in March 2026, rebuilt from scratch in November: seven designs, one pick, live the same night.',
    steps: [
      {
        title: 'A March experiment',
        body: 'It went up in March 2026 under a SpaceX name and never went into git (the tool that keeps a project’s history). Its code exists only in that old deployment.',
      },
      {
        title: 'Seven designs first',
        body: 'In November Claude built seven designs as working pages on one orbit model, checked against textbook figures. Claude picked The Explainer. I picked Deep Space Cinema.',
      },
      {
        title: 'Built, checked, live',
        body: 'Half an hour later it was the app. A script ran it in a browser to check for errors and frame rate, and it went live that night.',
      },
    ],
    snag: 'When I tried Follow, it didn’t follow: it framed the whole system from far away. It was rebuilt as a chase camera that sits behind the ship.',
    numbers: [
      {
        value: '7',
        label: 'Designs built as working pages before I picked one',
      },
      { value: '9 hours', label: 'From the first design commit to live' },
      { value: '5', label: 'Pull requests merged since the rebuild began' },
    ],
  },

  'ai-diary': {
    when: 'March 2026, redesigned in November 2026',
    lede: 'Claude built the first version in one go in March 2026. It sat untouched until November, when I asked for a full redesign.',
    steps: [
      {
        title: 'All in one commit',
        body: 'The journal, the AI companion, the personality sketch and 129 automated tests landed as one commit (one saved batch of changes), live the same day.',
      },
      {
        title: 'A new look',
        body: 'Claude drew design boards in rounds: lanterns, then a firefly field, then a night stream. I picked the stream.',
      },
      {
        title: 'Choices about feelings',
        body: 'I asked if showing heavy days below the water could do harm. So mood shows as still or rippled water, never up or down, and crisis help is plain text with no call button.',
      },
    ],
    snag: 'The app needs an AI key that each person brings, and this page didn’t say so at first. Now it does, under Try it.',
    numbers: [
      { value: '4', label: 'Commits in the app’s whole history' },
      {
        value: '129 → 149',
        label: 'Automated tests, first version to redesign',
      },
      {
        value: '221 days',
        label: 'Between the first version and the redesign',
      },
    ],
  },

  'portfolio-ledger': {
    when: 'July to December 2026',
    lede: 'It started as one HTML file. In July it gained a daily snapshot, in September a run of builds, and in October a rebuild by six agents.',
    steps: [
      {
        title: 'A daily snapshot',
        body: 'Claude added a GitHub Action (a script GitHub runs on a schedule) that saves a snapshot every day, even when I don’t open the app.',
      },
      {
        title: 'A build per change',
        body: 'In September each pull request (one reviewed batch of changes) got the next build number. Several answered my notes: build 54 cut build 53’s cards back to the headline numbers.',
      },
      {
        title: 'Ledger 2, six agents',
        body: 'Claude wrote the core and a contract, then six agents built one part each, at once. A test checks the new Plan tab against the old one on 5,000 random scenarios.',
      },
      {
        title: 'A demo here',
        body: 'The same day it went up here as a demo, on a made-up portfolio with no real data.',
      },
    ],
    snag: 'On the first daily run, the stock price source turned GitHub’s servers away. Within the hour, each stock had a chain of sources to try.',
    numbers: [
      { value: '26', label: 'Builds in 19 days, one per pull request' },
      { value: '6', label: 'AI agents building Ledger 2 at once' },
      { value: '32', label: 'Pull requests merged, September to December' },
    ],
  },

  'inside-the-heart': {
    when: 'November 2026',
    lede: 'Claude built this lesson in its own project on my Mac, and it came to this site as one page.',
    steps: [
      {
        title: 'A heart made of math',
        body: 'The shape is a blend of simple math shapes, turned into a 3D surface in your browser. There are no model files to download.',
      },
      {
        title: 'Cut open in the background',
        body: 'The cut-open heart, with its hollow chambers, is built a slice at a time after the page starts.',
      },
      {
        title: 'Made for phones',
        body: 'The lub-dub is made in the browser, with an extra overtone so phone speakers can play it.',
      },
      {
        title: 'Onto this site',
        body: 'One pull request (a reviewed batch of changes) added it on November 12, with a link back to this page.',
      },
    ],
    snag: 'That pull request hit a site check that was already failing, because another game had no thumbnail on the About page. It fixed that too.',
    numbers: [
      { value: '84 KB', label: 'The lesson’s one file, not counting three.js' },
      { value: '60 fps', label: 'With the processor slowed six times' },
    ],
  },

  'variable-speed': {
    when: 'November 2026',
    lede: 'I built it so my son could practice algebra. Claude Code wrote the code; my own runs and his notes shaped the game.',
    steps: [
      {
        title: 'Five chips first',
        body: 'The first build had five chips, from signs up to one-step equations.',
      },
      {
        title: 'Targets from my runs',
        body: 'I couldn’t hit the first target of 30 on SIGN. It measured reading and tapping, not math, so it dropped to 16.',
      },
      {
        title: 'Falling problems',
        body: 'My son wanted problems that fall and blow something up. That was built the same day and became Play.',
      },
      {
        title: 'Checked before launch',
        body: 'A code review, plus accessibility checks on 14 screen sizes. What they found was fixed before launch.',
      },
    ],
    snag: 'A miss paused the clock, so misses were free and spamming answers set records. My son found it. Now every run has five shields.',
    numbers: [
      {
        value: '100,000',
        label: 'Generated problems checked, 0 wrong answer keys',
      },
      { value: '10', label: 'Bugs the code review found, all fixed' },
      { value: '17', label: 'Pull requests that changed the game’s code' },
    ],
  },

  ironwheel: {
    when: 'November 2026',
    lede: 'Five AI agents built the first version in under six hours, from one written plan. The next four days brought a QA round, a rebuilt first run, and going live here on my word.',
    steps: [
      {
        title: 'One contract, five builders',
        body: 'Claude wrote the spec and which agent owns which files. Then five agents built at once: the training model, the visuals, home and plan, the workout logger, and progress.',
      },
      {
        title: 'Three reviews',
        body: 'They covered training science, bugs and real use. The worst find: with a knee flagged as painful, the swaps turned a leg day into four Romanian deadlifts.',
      },
      {
        title: 'A QA round',
        body: 'A bug hunt, about ten simulated weeks of use as me, and an accessibility audit. One find: in kilograms it suggested 83.91 kg, a weight no plates can make.',
      },
    ],
    snag: 'My verdict on the first version was “overwhelmed”: nine setup screens, then a home three phones tall. The first run was rebuilt around four one-tap questions.',
    numbers: [
      { value: '47', label: 'Problems the first three reviews found' },
      { value: '37', label: 'Automated test files' },
      { value: 'Under 5 days', label: 'From the first commit to live here' },
    ],
  },

  'moonbowl-insights': {
    when: 'September to November 2026',
    lede: 'A private report for a real food truck’s owner came first. This copy runs it on a made-up truck.',
    steps: [
      {
        title: 'A private app',
        body: 'On September 4 Claude built it as its own app behind a passcode, apart from the truck’s website, and it went live that day.',
      },
      {
        title: 'Audits, then plain words',
        body: 'Claude audited its own advice in rounds. Then I asked for every sentence to be written for the owner, not an analyst.',
      },
      {
        title: 'Ten rounds of notes',
        body: 'My notes became ten pull requests (reviewed batches of changes): long tabs folded shut, one colour per tab, fewer words.',
      },
      {
        title: 'Onto Moonbowl',
        body: 'In November I said it was too much for an owner, so Home became one screen. A new build moved it onto a made-up truck and stops if a real name is left.',
      },
    ],
    snag: 'At first it compared days by total sales, so a short day looked weak and the advice built on that was wrong. I caught it before the owner saw it, and now days are compared per hour open.',
    numbers: [
      { value: '57', label: 'Commits in the first seven days' },
      { value: '10', label: 'Pull requests from my notes, in two days' },
      { value: '0', label: 'Words naming the real business in this demo' },
    ],
  },

  'siphon-and-seal': {
    when: 'November 2026',
    lede: 'I asked for two working models, a watch part and a flush toilet, and told the agents to blow me away. They built both in about 11 hours. Then I tried the toilet on my phone and sent it back twice.',
    steps: [
      {
        title: 'Two concepts, one builder',
        body: 'One agent drafted a concept as an engineer, one as an art director. A third merged them.',
      },
      {
        title: 'Three review rounds',
        body: 'Each round, two reviewers checked the physics, the looks and phone use, then a fixer worked through their notes. The last pair rated it 8 and 7 out of 10. My bar was 9.',
      },
      {
        title: 'Rebuilt for newcomers',
        body: 'On my phone the controls covered the toilet, and it read as too technical. Now they drag aside, and six mysteries lead you in.',
      },
      {
        title: 'Live the next day',
        body: 'It went live here on November 2, on my word.',
      },
    ],
    snag: 'The flush sounded like screechy white noise that kept going. Now the water sounds like bubbles made in the browser, and a test measures the sound after every change.',
    numbers: [
      { value: '24', label: 'AI agents in the first build, both models' },
      { value: '3', label: 'Rounds of review and fixes before I tried it' },
    ],
  },
};

export function getHowBuilt(slug: string): HowBuilt | undefined {
  return HOW_BUILT[slug];
}
