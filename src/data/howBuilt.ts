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
 * Games got theirs too (Josh, 2026-12-05). On a game's page it sits below How
 * to play and is written for a curious player: no other commercial game is named.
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

  'atlas-blitz': {
    when: 'December 2026',
    lede: 'My son had a quiz coming on Africa and the Middle East. I sent Claude photos of his nine worksheet pages and asked for a fun game that drills the repetitions and teaches him fast. He played it that night.',
    steps: [
      {
        title: 'From the worksheets',
        body: 'Every country and fact is from his sheets. A few of his blanks were wrong, so the game uses the right answers.',
      },
      {
        title: 'Taught first, then drilled',
        body: 'A new country glows before it is asked, a new fact is shown whole, and a miss comes back two questions later.',
      },
      {
        title: 'A voice for every line',
        body: 'The next day an AI voice recorded every question, choice and answer. Each clip is named after its exact words, so a line that changes goes quiet instead of reading the old words.',
      },
      {
        title: 'Public on my word',
        body: 'It went online the same day, first behind a login, then open to anyone once I said so.',
      },
    ],
    snag: 'On his first play a miss could leave him stuck: the Next button fell below the screen, and a tiny country had to be tapped to go on. That night, Next stayed on screen, the map learned to pinch and zoom, and a tap between small countries zooms in instead of guessing.',
    numbers: [
      { value: '964', label: 'Lines recorded, one clip each' },
      { value: '2', label: 'Days from his worksheets to a public link' },
    ],
  },

  'patchs-beats': {
    when: 'December 2026',
    lede: 'I asked for a beat maker built for the phone: simple, easy, and very good at the basics, with good-sounding instruments from Haiti, Nigeria and the Philippines. It was built, checked and put online in one day.',
    steps: [
      {
        title: 'Six previews',
        body: 'Claude showed me six ways to play it. I kept the grid and the big pads, and asked for Patch bigger so we can see her dance.',
      },
      {
        title: 'Its own app',
        body: 'It began as one room of a bigger art-and-music studio. Then it got its own app, with Patch’s wardrobe and optional parts for longer songs.',
      },
      {
        title: 'Bands and songs',
        body: 'An Igbo ensemble and a modern drum kit joined the first nine instruments. Thirteen starter songs followed, each with a dance of its own, then saving, share links and music files.',
      },
      {
        title: 'Bugs and access',
        body: 'Claude hunted bugs with real taps on six screen sizes, then checked it against the web’s accessibility rules. Every square is now a button with a spoken name, usable by keyboard and screen reader.',
      },
    ],
    snag: 'One bug was left on purpose. With every row lit on every step, a phone can’t play every note, so some get skipped. The shaker and bells give way first; the drums and gong never do.',
    numbers: [
      { value: '13', label: 'Starter songs, each with its own dance' },
      { value: '18', label: 'Bugs found, all but one fixed' },
    ],
  },

  /* ---------- Games ---------- */

  'king-of-the-pole': {
    when: 'October to November 2026',
    lede: 'It began as a grey test of how hitting a ball on a rope feels, and grew from my notes each time I played it.',
    steps: [
      {
        title: 'A grey feel test',
        body: 'On October 13, AI agents built six parts in parallel, from the physics to the sound, to one written plan. A cross-check of how they fit fixed seven defects.',
      },
      {
        title: 'Opponents, then notes',
        body: 'Kage-X from my Neo Dojo cast became the opponent, and Kiru my avatar. Then I played it and asked for changes: specials, fire, a playground, music.',
      },
      {
        title: 'Kids for opponents',
        body: 'I wrote the kids of this playground, and they became the opponents.',
      },
      {
        title: 'A website and a check',
        body: 'In November: its own website, a check for bugs, older browsers and accessibility, then the Arcade’s featured spot on November 25, until Seal Smack took it on December 15.',
      },
    ],
    snag: 'One kid’s stomp froze the game. Each camera push-in redrew the players onto new drawing surfaces, 114 in one round, until Safari refused more. Now the drawings are reused.',
    numbers: [
      { value: '45', label: 'Changes I asked for, October 14 to 24' },
      { value: '48', label: 'Sections in the plan the agents build from' },
    ],
  },
  'lantern-night': {
    when: 'October 2026',
    lede: 'It grew out of the flick in Hoop Quest, my basketball game: the same throw, starring Kiru.',
    steps: [
      {
        title: 'Tuned by a simulator',
        body: 'Before anyone played, a simulator ran the first version’s throws over every rope. It found a lantern no throw could reach, so the throw power changed.',
      },
      {
        title: 'Made for both screens',
        body: 'The same evening it got a wide scene across the water, made for a computer as much as a phone.',
      },
      {
        title: 'Into the Arcade',
        body: 'I checked it in a preview of the site and said yes. It went live on October 3.',
      },
      {
        title: 'Tuned by hand',
        body: 'On October 5 I called it too hard. It got a wider opening, a light pull toward the lantern and gentler wind, and the settings I picked became the defaults.',
      },
    ],
    snag: 'It went live too hard: a casual player lit about one throw in six on a phone. The first try at a lantern pull could drag a good throw into the wrong lantern, so it was redone.',
    numbers: [
      {
        value: '16% → 32%',
        label: 'Casual hit rate on a phone, before and after',
      },
      {
        value: '32 hours',
        label: 'From the first version to live in the Arcade',
      },
    ],
  },
  'night-parade': {
    when: 'October 2026',
    lede: 'I asked for a whack-a-mole like Whack-a-Dust-Bunny, with Kiru leaping between the holes. It kept that game’s rules and went live two days after the first commit.',
    steps: [
      {
        title: 'One plan, stand-ins first',
        body: 'Claude wrote one plan every part had to follow, and a rough stand-in for each part, so the whole game ran from the first minute.',
      },
      {
        title: 'A checker, then a re-check',
        body: 'One agent played it hunting for problems and logged 20. The builders fixed their own parts, and a last agent re-checked all 20.',
      },
      {
        title: 'Sideways and desktop',
        body: 'After I played it, I asked for proper sideways and desktop layouts. On a phone turned sideways, the wells grew from about 48 to 75 pixels.',
      },
      {
        title: 'Into the Arcade',
        body: 'It became cabinet #02 on October 3, the same file the agents tested.',
      },
    ],
    snag: 'In the first version the Parade Lord fell in about a second and a half. Now he blocks every third strike, and the fight lasts four to six seconds.',
    numbers: [
      { value: '2 days', label: 'From the first commit to live in the Arcade' },
      { value: '20', label: 'Problems a checker agent found before launch' },
    ],
  },
  'tokaido-run': {
    when: 'October 2026',
    lede: 'I asked for a three-lane runner starring Kiru and set the bar at “blow me away.” AI agents wrote the code. I played it and said when it shipped.',
    steps: [
      {
        title: 'A skeleton first',
        body: 'Before the agents began, Claude wrote a working skeleton: a slot for every part, and a contract saying who owns which files.',
      },
      {
        title: 'Ten parts, one game',
        body: 'Each agent built its part in its own copy of the code. Joining them found bugs none could see alone, like every kanji drawn 28% too low.',
      },
      {
        title: 'Into the Arcade',
        body: 'I read the preview and put it third in the Arcade.',
      },
    ],
    snag: 'On my first play, the tunnel of red gates over the road hid what was coming. The same day the gates moved to the side, beside an open road.',
    numbers: [
      { value: '2 h 32 min', label: 'First commit to first built game' },
      { value: '72', label: 'Commits (saved changes) in the first build' },
      {
        value: '12',
        label: 'Pull requests (reviewed batches) changing the game',
      },
    ],
  },
  'rooftop-run': {
    when: 'October and November 2026',
    lede: 'It began as a small endless run on the Arcade page. The same day I asked for a game with much more in it.',
    steps: [
      {
        title: 'The plan first',
        body: 'One session wrote the plan before any level existed: the level format, how the parts fit together, and each level’s song sections.',
      },
      {
        title: 'Ten agents, one plan',
        body: 'Ten AI agents split the work: physics, the game loop, scenery, Kiru’s six moves, music, menus, testing, and three level designers.',
      },
      {
        title: 'Played, then live',
        body: 'Two rounds of testing found problems, fixed before I saw it. I played a private preview, said yes, and it went live on October 3.',
      },
      {
        title: 'A cabinet of its own',
        body: 'On November 17 it got its own Arcade cabinet and page.',
      },
    ],
    snag: 'With the processor slowed four times, one frame mid-run took almost a second: the game was redrawing its scenery at a new quality level while you played. Now it only changes quality when you die, pause or start a run, and the worst frame is 83 milliseconds.',
    numbers: [
      { value: '10', label: 'AI agents building to one written plan' },
      {
        value: 'Under 7 hours',
        label: 'From the written plan to the last testing fix',
      },
      {
        value: '±33 ms',
        label: 'Tightest timing a tap gets, on the hardest levels',
      },
    ],
  },
  'neo-dojo-survivors': {
    when: 'October to November 2026',
    lede: 'Ten AI agents built the first version in a day. The next day went to my notes from playing it.',
    steps: [
      {
        title: 'Skeleton first',
        body: 'First, Claude built a working engine and a contract: the rules each agent’s part had to follow.',
      },
      {
        title: 'Ten agents, one fix pass',
        body: 'All ten merged with no code conflicts. A last pass fixed what none could see alone, like a boss that killed a level-13 player in 12 seconds.',
      },
      {
        title: 'Played, then tuned by me',
        body: 'My first verdict: “You get too powerful and level up too quickly.” After the rebalance, my own glow and XP settings from a developer panel became the defaults.',
      },
      {
        title: 'A November audit',
        body: 'Two code reviews found seven bugs. One could turn a win over the final boss into a loss.',
      },
    ],
    snag: 'The Back button in Settings never worked: nothing was wired to it, and the tests only pressed Esc. I found it on my phone. The tests now tap it.',
    numbers: [
      { value: '13', label: 'Pull requests merged for this game' },
      {
        value: '14',
        label: 'Rounds of three autopilot runs to set the balance',
      },
      {
        value: '21 → 0',
        label: 'Accessibility failures, before and after the audit',
      },
    ],
  },
  'rhythm-and-blade': {
    when: 'October to November 2026',
    lede: 'A test for a bigger game: a sword fight played to music. AI agents wrote the code. I played each version and sent notes.',
    steps: [
      {
        title: 'A hard first day',
        body: 'On October 2 the first version was too hard to start. That day the hit window widened, and a traced sword stroke was built, then cut.',
      },
      {
        title: 'Coded songs, then recordings',
        body: 'Ten agents each wrote a level with a coded song. I turned two down. On October 5, three AI-made film-score tracks replaced every coded song.',
      },
      {
        title: 'I picked the sounds',
        body: 'A hidden settings drawer let me try 144 sounds. My picks became the defaults.',
      },
      {
        title: 'Three hearts, still unfinished',
        body: 'Six levels went live October 6. In November, three hearts replaced one-miss death. The opponent is still a grey stand-in.',
      },
    ],
    snag: 'In round ten I said the fast dodges didn’t match the song. Only two blows per burst hit anything in the music, so they were moved onto the beat.',
    numbers: [
      { value: '21', label: 'Rounds of my requests in the first five days' },
      { value: '11', label: 'Levels with coded songs, built and then cut' },
      { value: '4', label: 'Site releases, the last a wording pass' },
    ],
  },
  moondrift: {
    when: 'October to November 2026',
    lede: 'I asked for an endless boarding game starring Cosmo, with one-touch jumps and a first-person camera. The first version took a day. The next five were me playing it and asking for more.',
    steps: [
      {
        title: 'Built in a day',
        body: 'Claude wrote a working skeleton, then six agents filled in their parts. That evening most chasms could be ridden across without a jump, so they were resized.',
      },
      {
        title: 'Tricks, then orbs',
        body: 'I asked for flick tricks, then glowing orbs to swing from. I wasn’t sure if an orb should be held, tapped or automatic, so all three are a setting.',
      },
      {
        title: 'Into the Arcade',
        body: 'It became cabinet #06 on 24 October, and the skin store followed that evening.',
      },
    ],
    snag: 'On my phone the ground vanished, and the tests, which draw the game in software, never caught it. After one fix my phone still had no ground, so the game now checks its ground at startup and falls back to a simpler look.',
    numbers: [
      { value: '19', label: 'Pull requests merged, game and website together' },
      {
        value: '6 days',
        label: 'From the first commit to the last gameplay change',
      },
    ],
  },
  'cosmo-outbound': {
    when: 'October to November 2026',
    lede: 'I asked for a small flight prototype starring Cosmo: fast near the ground, a climb to space with no cut, and a warp. It grew from my notes after each play.',
    steps: [
      {
        title: 'Keep the planet small',
        body: 'Claude’s research called a no-cut climb to orbit the riskiest part. On a small planet, it worked on day one.',
      },
      {
        title: 'Agents in three rounds',
        body: 'Claude built the engine, then agents worked to written contracts: four on the first version, three on combat, three on water and worlds.',
      },
      {
        title: 'Drawn before built',
        body: 'I called the buttons terrible, so Claude drew four layouts and I picked one. The star map was my pick of six drawn designs.',
      },
      {
        title: 'Arcade, then an audit',
        body: 'It joined the site’s Arcade on 24 October. A November audit fixed ten bugs.',
      },
    ],
    snag: 'In the first battles the raiders kept getting on my tail, and slower turns weren’t enough. Two fixes later they still chase me but are too clumsy to stay there, and a test fails if any enemy out-turns Cosmo.',
    numbers: [
      { value: '29', label: 'Pull requests merged, game and website together' },
      { value: '6', label: 'Star map designs drawn before I picked one' },
    ],
  },
  'rubble-rouser': {
    when: 'October 2026',
    lede: 'My own idea: bring buildings down with a rocket launcher. Six rounds in four days, each started by a note from me.',
    steps: [
      {
        title: 'Ten buildings first',
        body: 'A lead AI agent built the engine while three more made the screens, sound and levels to one written plan. A test bot played every level at a player’s pace.',
      },
      {
        title: 'Thirty more buildings',
        body: 'Two more rounds added fifteen buildings each, and a fifth warhead, the demolition charge.',
      },
      {
        title: 'Re-ordered by measurement',
        body: 'I said some late buildings toppled too easily, so the agents measured all forty and re-ordered them. The Treehouse went from level 11 to 5.',
      },
      {
        title: 'Steel and concrete give',
        body: 'Later I found steel and concrete too tough. Now a rocket does almost three times the damage to steel.',
      },
    ],
    snag: 'In my first play I shot out three of the water tower’s four legs and it stayed up. The physics checked that weight could reach the ground, not that it balanced. Now it checks both.',
    numbers: [
      {
        value: '4 days',
        label: 'October 21 to 24, first commit to the Arcade',
      },
      { value: '6', label: 'Rounds, each from a note I wrote' },
      { value: '9', label: 'Pull requests merged, game and site together' },
    ],
  },
  tumbler: {
    when: 'November 2026',
    lede: 'Tumbler was one level until I picked it for the Arcade. Then, in one night, it grew to fifteen vaults and was cut back to ten.',
    steps: [
      {
        title: 'Research, then one level',
        body: 'Claude studied the most popular phone puzzle games. Then AI agents, six at a time, each built one first level to a shared written plan. Tumbler was in the second six.',
      },
      {
        title: 'Picked for the Arcade',
        body: 'Of the eighteen, I picked Tumbler and Blueline, a drawing puzzle. Blueline is still waiting.',
      },
      {
        title: 'Latches, not more gears',
        body: 'I asked for five vaults, then ten more. Each gear ties two rings into one move, so the harder vaults got latches instead.',
      },
      {
        title: 'Live and featured',
        body: 'It went live on November 17 and was the Arcade’s featured game until King of the Pole took the spot on November 25.',
      },
    ],
    snag: 'Scoring by turns alone made trying things out cost stars, and a finger slipping on release did too. A timer was turned down for the same reason. Now each star is its own goal.',
    numbers: [
      { value: '9 days', label: 'From the first level to live in the Arcade' },
      {
        value: '7 hours',
        label: 'From five vaults, to fifteen, to the final ten',
      },
    ],
  },
  'seal-smack': {
    when: 'December 2026',
    lede: 'One line asked for a 3D seal-smacking game with golf mechanics, and to be blown away by the visuals, gameplay and sound. It went live the same day.',
    steps: [
      {
        title: 'One contract, then the parts',
        body: 'Claude wrote one plan for how every part talks to the others: the course, the ball’s physics, the seal, the swing and the sound. Then the parts were built to it.',
      },
      {
        title: 'Sound on a budget',
        body: 'I gave it up to 20,000 ElevenLabs credits. It spent 5,791 on 99 sounds: the music, the effects and a narrator who comments on every shot.',
      },
      {
        title: 'A trailer, and every screen size',
        body: 'Next came a 30-second trailer of real gameplay and a layout check across 17 screen sizes, from a small phone to an ultrawide monitor.',
      },
      {
        title: 'Three rounds of feel',
        body: 'I asked how to make it feel better without slowing it down. Of 24 ideas, 19 went in over three rounds, from a freeze on every smack to a kid mode.',
      },
    ],
    snag: 'Filming the trailer showed two things the tests missed: the default aim on the second hole pointed straight over the pond, and a white glare hid the seal on the night greens. Both were fixed before it went live.',
    numbers: [
      { value: '1 day', label: 'From the one-line ask to live, with all three rounds' },
      { value: '99 sounds', label: 'Made with ElevenLabs for 5,791 credits' },
    ],
  },
  perimeter: {
    when: 'December 2026',
    lede: 'I asked for one two-minute science fiction film. AI agents wrote the code that draws it; I watched every version, sent notes and picked. Five days later it was three episodes and a theater.',
    steps: [
      {
        title: 'Three takes, two episodes',
        body: 'I asked for three different versions and meant to keep one. Black Box and Unbroken worked so well back to back that they became episodes one and two.',
      },
      {
        title: 'Every frame from code',
        body: 'The ships, the station and the pilots are 3D scenes built and lit by scripts in Blender. The voices are ElevenLabs.',
      },
      {
        title: 'I chose by looking',
        body: 'Ten pilot designs, six flight suits, three camera styles for the last episode. Each came as a page of choices, side by side, and I picked one.',
      },
      {
        title: 'A place to watch it',
        body: 'Three episodes needed a room: a curtain, seats, and an ending that offers you the next one. It was tested on 20 screen sizes and played right through.',
      },
      {
        title: 'Drawn again, sharper',
        body: 'Last, I asked what would make it look more premium. Episodes two and three were redrawn in full HD with new light, the upgrades I picked from side-by-side tests.',
      },
    ],
    snag: 'My first episode three didn’t work. Five versions were finished, and I liked none of them: they repeated what you already knew. We threw the story out and started again.',
    numbers: [
      { value: '5 days', label: 'From the first brief to three episodes in a theater' },
      { value: '9.3k frames', label: 'Across the three films, credits included' },
    ],
  },
  'the-moon-pearl': {
    when: 'October to November 2026',
    lede: 'It replaced an earlier escape room whose story I found hard to follow. AI agents wrote the code; I played each version and gave notes.',
    steps: [
      {
        title: 'The story first',
        body: 'Claude wrote every line, answer and hint into one file, so no agent could invent a clue. Simple stand-in parts played the whole game before any art existed.',
      },
      {
        title: 'Checked, then live',
        body: 'A last review caught four mistakes. One was a dial that already showed half its answer. Two days after I asked, it opened the Arcade’s Escape Rooms.',
      },
      {
        title: 'A new star',
        body: 'Next I swapped the hero, Patch, for Mei from King of the Pole, grown up. Her first look had sideburns. I picked curtain bangs from six fixes.',
      },
      {
        title: 'Her own choice',
        body: 'In November I asked that nobody lock Mei in. Now she shuts the door herself.',
      },
    ],
    snag: 'I saw an arm bend the wrong way at the elbow. Ten poses had the same fault, so a new check now tests 1,500 arms.',
    numbers: [
      {
        value: '4',
        label: 'Releases to the site, each merged after I read a preview',
      },
      { value: '66', label: 'Wrong-way elbows the new check found, all fixed' },
    ],
  },
  'hoop-quest': {
    when: 'September to October 2026',
    lede: 'I asked for a basketball game you flick with a finger, in Broom & Blade’s colors. Claude Code wrote it; I played it and gave notes.',
    steps: [
      {
        title: 'Same-day first version',
        body: 'Built September 17. My first play sent the ball rocketing, so most of that day’s changes were to how a shot feels.',
      },
      {
        title: 'A booth on the chore board',
        body: 'Next it joined the chore game’s board: a ticket buys a round that pays gold.',
      },
      {
        title: 'A simulator, then my thumb',
        body: 'A simulator running the game’s flight code found the shots floaty. I tuned it on my phone with hidden sliders; my numbers became the default.',
      },
      {
        title: 'More exciting',
        body: 'I asked for bigger callouts, life in the background and a cheering mouse. That brought the streak ladder, the bats and Pip.',
      },
    ],
    snag: 'At first a round on the board cost a real ticket and paid nothing, and a tuning gear on screen let anyone change the physics. Claude caught both; both were fixed September 20.',
    numbers: [
      { value: '5', label: 'Pull requests (batches of changes) on day one' },
      { value: '3', label: 'Scoring rules tried in one day' },
    ],
  },
  'kid-volt-knockout': {
    when: 'September to November 2026',
    lede: 'It started as one fight against Disco Danny. Two months later it was a ladder of five fighters, tuned by bots.',
    steps: [
      {
        title: 'Research, then one fight',
        body: 'Claude wrote up how a classic 1990s boxing game shows each punch coming. In the same session it built round one: punches on the beat, and a sparkle where Danny’s open.',
      },
      {
        title: 'Into the Arcade',
        body: 'Bots played it to a win and a loss on an emulated iPhone. In October a free-play copy joined the Broom & Blade Arcade, after I read the preview.',
      },
      {
        title: 'Sharper, then five',
        body: 'In November both fighters were redrawn at twice the detail. Danny became a coaching first round, and his old settings went to the third fighter, El Cometa.',
      },
    ],
    snag: 'The first build’s arms stretched to reach a punch. That same day they became two fixed-length bones, and a punch now moves the whole body.',
    numbers: [
      {
        value: '3,000',
        label: 'Bot fights run to check each fighter is harder',
      },
      {
        value: '0 of 150',
        label: 'Fights a beginner bot won against El Cometa',
      },
      {
        value: '8',
        label: 'Pull requests: 4 where it was built, 4 on this site',
      },
    ],
  },
  'whack-a-dust-bunny': {
    when: 'September to October 2026',
    lede: 'It began as a carnival booth in Broom & Blade, the chore game I built for my family. Claude built it in one afternoon, and my notes reshaped it four times.',
    steps: [
      {
        title: 'A brief first',
        body: 'The brief: a 45-second round, nine holes big enough for small thumbs, golden bunnies, and Pip, the mouse you must not bonk.',
      },
      {
        title: 'Longer and louder',
        body: 'I asked for longer and more exciting. Version 2 ran 75 seconds, with surprise events, powers, and a sneezy bunny that pops every hole.',
      },
      {
        title: 'Add them all',
        body: 'From a list of next ideas I said add them all, from bunnies that fight back to carnival music.',
      },
      {
        title: 'Free play on this site',
        body: 'In October it came here with four other Broom & Blade games, rewritten for free play with no tickets or gold.',
      },
    ],
    snag: 'My first round paid too much gold, and in my second I didn’t miss a bunny. Points were halved, and bunnies now duck after 0.85 seconds, not 1.3.',
    numbers: [
      { value: '5', label: 'Builds in one afternoon, the first to version 3' },
      { value: '9', label: 'Full rounds a test bot played before it shipped' },
    ],
  },
  'ring-toss': {
    when: 'September to October 2026',
    lede: 'When I said Hoop Quest felt like a carnival game, the chore board grew a fair. Ring Toss, its second booth, took Hoop Quest’s flick, scoreboard and Pip, and was merged the same day.',
    steps: [
      {
        title: 'Twenty rings, then thirty',
        body: 'The first cut had 20 rings for 20 bottles. That afternoon it went to 30, with bonuses for a full row, a full column and all four corners.',
      },
      {
        title: 'Checked by script',
        body: 'A test dropped rings onto chosen bottles through the game’s real landing code, to prove each bonus pays once, at the right moment.',
      },
      {
        title: 'Lighter for phones',
        body: 'For this site the gold and its coin rain came out, and the glows are drawn from images made once, not blurred again every frame.',
      },
    ],
    snag: 'The first bonuses were too quiet. I asked for more excitement: fill every row and everything should go buck wild. So each filled row now gets louder, and the plain clean-sweep bonus became the BLACKOUT.',
    numbers: [
      { value: '30', label: 'Rings a round, up from 20' },
      {
        value: '41 → 4',
        label: 'Blur passes in a typical frame, before and after',
      },
    ],
  },
  'milk-bottle-knockdown': {
    when: 'September to October 2026',
    lede: 'It began as a written brief, so one Claude session could build it while another built a different booth.',
    steps: [
      {
        title: 'A brief first',
        body: 'It set the flick, physics faked for drama, and the scoring: 15 balls, big bonuses, a third of the score as gold on the chore board.',
      },
      {
        title: '“Not enough spectacle”',
        body: 'My note on an early version. Now bottles shatter into glass and milk, hits freeze for a beat, and big knocks get a replay.',
      },
      {
        title: 'Longer round, smaller pay',
        body: 'After a cut to 10 balls, rounds felt too short. It went to 20, and only this booth pays a sixth of the score.',
      },
      {
        title: 'Into the arcade',
        body: 'In October five agents in parallel, on one plan, brought the booths here: Pip, the room, the machines, and two on the games.',
      },
    ],
    snag: 'My first round on the brief’s numbers paid 78 gold, so the pay was cut that day. The fair’s rules now say a bot tests the pay before a booth ships.',
    numbers: [
      { value: '15 → 10 → 20', label: 'Balls a round, across three versions' },
      { value: '12–21', label: 'Gold a bot’s round paid after the cuts' },
    ],
  },
  'cloth-simulator': {
    when: 'March 2026, rebuilt in October 2026',
    lede: 'The March version was 2D cloth you could drag, tear and burn. In October I asked for a rebuild from scratch that holds 60 frames a second on an old phone.',
    steps: [
      {
        title: 'A contract, eight agents',
        body: 'A written contract set who owns each part and a time budget per frame. Each agent worked in its own copy of the code; a lead agent merged them.',
      },
      {
        title: 'Timed on a slow processor',
        body: 'Tests slowed the processor four times and lit fires mid-run. That caught three every-other-frame jobs all landing on the same frames. Now they take turns.',
      },
      {
        title: 'My notes, same day',
        body: 'I played it and sent notes. Now tilt follows real gravity, a flicked cloth doesn’t stick to itself, and it opens on a still shop curtain.',
      },
    ],
    snag: 'Every test proved the cloth could swing, tear and pool; none proved it could stop. On my first play denim moved with no wind, so the physics was fixed and a test now checks it comes to rest.',
    numbers: [
      {
        value: '16 hours',
        label: 'From the written contract to the rebuild going live',
      },
      {
        value: '11 of 24',
        label: 'Test flicks that stuck to themselves before the fix',
      },
    ],
  },
};

export function getHowBuilt(slug: string): HowBuilt | undefined {
  return HOW_BUILT[slug];
}
