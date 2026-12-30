/**
 * Every video on /videos: the music videos, the short films drawn in code and
 * the game trailers. One list, so the page can sort it three ways: by kind, by
 * the Claude model that made it, and by what it is about.
 *
 * It is a benchmark as well as a library. Each video names the model that made
 * it, read from that work's own commits, so a viewer can pick a model and see
 * what it made. A new video is one new entry here; a new model or topic is one
 * new line in `makers` or `topics`.
 *
 * Each video's files live in its `dir` under public/:
 *   film.mp4      the full copy at the master's size, encoded to a quality
 *                 target so busy moments stay sharp (H.264, faststart)
 *   lite.mp4      a lighter copy (about 1 Mbps) for slow connections
 *   poster.webp   1280x720, the frame on the screen before play
 *   thumb.webp     640x360, the same frame for the library and for phones
 *   captions.vtt  the lyrics or the narration, timed (where it has words)
 * `scripts/video-encode.sh` makes the two copies from a master, and
 * `node scripts/video-assets.mjs` makes the two stills and prints a `tint`.
 */
export type VideoStep = { title: string; body: string };
export type LyricSection = { label: string; hook?: boolean; lines: string[] };

/** What kind of video it is. The kanji is the stamp on its card. */
export const kinds = [
  {
    id: 'music-video',
    label: 'Music videos',
    short: 'Music',
    one: 'Music video',
    kanji: '拍',
  },
  {
    id: 'code-film',
    label: 'Code films',
    short: 'Films',
    one: 'Code film',
    kanji: '光',
  },
  {
    id: 'game-trailer',
    label: 'Game trailers',
    short: 'Trailers',
    one: 'Game trailer',
    kanji: '遊',
  },
] as const;
export type KindId = (typeof kinds)[number]['id'];

/** The Claude model that made it. Newest model first. */
export const makers = [
  { id: 'fable-5-2', name: 'Claude Fable 5.2', short: 'Fable 5.2' },
  { id: 'opus-5-6', name: 'Claude Opus 5.6', short: 'Opus 5.6' },
  { id: 'opus-5-5', name: 'Claude Opus 5.5', short: 'Opus 5.5' },
] as const;
export type MakerId = (typeof makers)[number]['id'];

/** What it is about. `say` is how it reads inside the finder's sentence. */
export const topics = [
  { id: 'science', label: 'Science', say: 'science' },
  { id: 'math', label: 'Math', say: 'math' },
  { id: 'nature', label: 'Nature', say: 'nature' },
  { id: 'filmmaking', label: 'Filmmaking', say: 'filmmaking' },
  { id: 'rhythm', label: 'Rhythm', say: 'rhythm' },
  { id: 'stories', label: 'Stories', say: 'stories' },
  { id: 'work', label: 'Work and AI', say: 'work and AI' },
  { id: 'games', label: 'Games', say: 'games' },
] as const;
export type TopicId = (typeof topics)[number]['id'];

export type Video = {
  slug: string;
  kind: KindId;
  title: string;
  /** One line: what happens. */
  line: string;
  /** A short paragraph: what it's about, or what to notice. All of it true. */
  about: string;
  /** ISO date it was made. */
  date: string;
  /** Running time in seconds (may be fractional; shown as whole seconds). */
  seconds: number;
  maker: MakerId;
  topics: TopicId[];
  /** The public folder that holds its files. */
  dir: string;
  /** True when the folder has captions.vtt. */
  captions?: boolean;
  /** Two colours from its poster: the light it throws on the room. */
  tint: [string, string];
  facts: string[];
  /** What it cost to make, in plain words. */
  cost: string;
  steps: VideoStep[];
  lyrics?: LyricSection[];
};

const CHORUS_LIGHT = [
  'So I keep the light on, after everybody’s sleeping',
  'Keep the light on, got a family I’m keeping',
  'One more lesson, one more try',
  'I’ll learn it all before the morning light',
  'I keep the light on, keep the light on',
  'For you, for you',
];

const CHORUS_LEARN = [
  'Learn, unlearn, learn again',
  'The world won’t wait but it’s not the end',
  'Bend like the river, don’t break, just bend',
  'Learn, unlearn, learn again',
  'New tools, new rules, same heart, same hands',
  'Stay curious, that’s the plan',
  'Nobody’s got it all figured out, my friend',
  'So learn, unlearn, learn again',
];

/** How Opus 5.5's six films were made. They share one answer. */
const OPUS_FILM_STEPS: VideoStep[] = [
  {
    title: 'Opus 5.5 chose the films.',
    body: 'It picked every subject and every look, then gave each film to its own agent. All the work is in git, and every commit is co-authored by Claude Opus 5.5.',
  },
  {
    title: 'Code draws every frame.',
    body: 'Each shot is a small program that runs on the graphics chip (a shader) and works out the colour of every pixel. Every frame is drawn 4 to 16 times over and blended, which gives soft motion blur and clean edges.',
  },
  {
    title: 'The music is code too.',
    body: 'Every score is synthesized in the browser, note by note, on the same clock as the picture. There are no samples and no recordings.',
  },
  {
    title: 'Two notes from me.',
    body: 'I asked for the fox’s leap to be redrawn. Then 186,282 cut away about a second after each key sentence, so all six were re-cut to hold every line for about a second plus 0.3 seconds a word, checked by a script that reads each film the way a viewer does.',
  },
];
const FILM_COST =
  'Nothing. No image or video model was used, and no API credits were spent.';
const film = (style: string) => [
  style,
  'Every frame drawn by code',
  'Score synthesized in code',
  'No camera, no footage',
];

/** How the three game trailers were made. They share one answer too. */
const TRAILER_STEPS: VideoStep[] = [
  {
    title: 'The game was filmed frame by frame.',
    body: 'Each game ran with no window, on a clock the script controls, and was filmed at 120 game frames a second with real inputs. Every shot came with a note marking the exact frame each hit lands on, read from the game’s own code.',
  },
  {
    title: 'Every big hit is pinned to a beat.',
    body: 'A cut is a beat grid plus clips. A hit is pinned to a beat, and the footage speeds up or slows down smoothly around it.',
  },
  {
    title: 'One program draws every frame.',
    body: 'A single page draws each frame from its number alone: the footage, the transitions (a blade slash, ink, a burn, a shatter) and the lens effects. Five browser pages rendered it side by side on the graphics chip.',
  },
  {
    title: 'The sound is the game’s own.',
    body: 'The music is the game’s own track and the hits are the game’s own sounds, placed on the frames they belong to, with whooshes and drums from my sound library on the cuts. The drum hits in each song were measured, and the song was moved a few thousandths of a second so the cuts sit on them.',
  },
];
const TRAILER_COST =
  'Nothing new. The games, their music and their sounds already existed.';

/** How Opus 5.5's three game trailers were made. They share one answer. */
const OPUS_TRAILER_STEPS: VideoStep[] = [
  {
    title: 'Opus 5.5 made the second set.',
    body: 'It got the same kind of ask as the first three trailers, which Fable 5.2 made: show off the game, land on the beat, blow me away. It picked a new idea, a new song or a new part of one, and mostly new moments for each game, and gave each game to its own agent.',
  },
  {
    title: 'The same footage, cut a new way.',
    body: 'Each game had been filmed frame by frame at 120 game frames a second, with every hit marked. Each new trailer is a fresh cut of that footage: a beat grid plus clips, with every big hit pinned to a beat or half-beat.',
  },
  {
    title: 'One program draws every frame.',
    body: 'The page that drew the first trailers draws these too, with something new for each: widescreen bars for Kiru, TV name plates and a yellow marker for Serious Slap Champion, and chapter titles in the game’s own style for Tether Ball.',
  },
  {
    title: 'The sound is the game’s own.',
    body: 'The music is the game’s own score and the hits are the game’s own sounds, with a few from my sound library and a few made in code. The drum or piano attacks in each song were measured so the cuts sit on them.',
  },
];

/** How Opus 5.6's science films were made. They share one answer. */
const OPUS56_FILM_STEPS: VideoStep[] = [
  {
    title: 'Opus 5.6 chose the films.',
    body: 'I asked for short films on real science and math, each in a different style. It picked every subject and every look, then gave each film to its own agent. All the work is in git, and every commit is co-authored by Claude Opus 5.6.',
  },
  {
    title: 'Code draws every frame.',
    body: 'Each film has its own small renderer or drawing program, written for it. Where it could, the film simulates the real thing instead of animating it by hand: grains on a plate, birds in a flock, a crystal growing. It was all rendered on four ordinary processor cores, with no graphics chip.',
  },
  {
    title: 'The score is code. The voice is not.',
    body: 'Each score is written in code, on the same clock as the picture, and mixed in 5.1 surround. This page plays the stereo mix. The narrator is an ElevenLabs voice, and the captions are the narration.',
  },
  {
    title: 'Every claim has a source.',
    body: 'Each film keeps a list of what it says and where that comes from, and a second list of what was slowed down, enlarged or simplified so you can see it.',
  },
];

/** How Fable 5.2's science films were made. They share one answer too. */
const FABLE_FILM_STEPS: VideoStep[] = [
  {
    title: 'Fable 5.2 chose the films.',
    body: 'The ask was six more, on new subjects, made in new ways. It picked every subject and every look, then gave each film to its own agent. All the work is in git, and every commit is co-authored by Claude Fable 5.2.',
  },
  {
    title: 'The subject makes the picture.',
    body: 'Each film is generated from the thing it is about. A chemical simulation is the paint, a published plate model moves the clay continents, a painted pot unrolls into a diagram, the pulsars’ own sound draws the screen, and a program sews a whole film stitch by stitch. Code draws every frame, on four ordinary processor cores.',
  },
  {
    title: 'The score is code. The voice is not.',
    body: 'Each score is written in code, on the same clock as the picture, and mixed in 5.1 surround. This page plays the stereo mix. The narrator is an ElevenLabs voice, and the captions are the narration.',
  },
  {
    title: 'Every claim has a source.',
    body: 'Each film keeps a list of what it says and where that comes from, and a second list of what was sped up, enlarged or simplified so you can see it. Spots and Stripes went back once: the first cheetah was weakly drawn, so it was redrawn and the whole film was rendered again.',
  },
];
/** How the Made You Look films were made: Fable 5.2 began them, Opus 5.6 finished them. */
const MADE_YOU_LOOK_STEPS: VideoStep[] = [
  {
    title: 'The brief was films that fool you.',
    body: 'I asked for educational films better than the last set, with more care in the picture, the editing and the sound. The answer was a series called Made You Look: each film plays a trick on you while it explains the trick.',
  },
  {
    title: 'Two models made them.',
    body: 'Claude Fable 5.2 chose the subjects and began all of them, one agent to a film, until it reached its usage limit. Claude Opus 5.6 took over the unfinished work, revised it and finished every film. They are filed under Opus 5.6 because it made the final cuts, and its name is on the commits.',
  },
  {
    title: 'Code draws every frame.',
    body: 'Each film has its own renderer or drawing program, written for it. There is no camera and no footage, and no image or video model was used.',
  },
  {
    title: 'The music is code. The voice and the effects are not.',
    body: 'Each score is composed in code on the same clock as the picture. The narrator and the sound effects are made with ElevenLabs. The sound is mixed in 5.1 surround, and this page plays the stereo mix, which is best on headphones.',
  },
  {
    title: 'Every claim has a source.',
    body: 'Each film keeps a list of what it says and where that comes from, and a second list of what was slowed down, enlarged or simplified so you can see it.',
  },
];
/** What a narrated science film cost: the narrator's voice and nothing else. */
const voiceCost = (credits: number) =>
  `About ${credits} ElevenLabs credits for the narrator’s voice. No image or video model was used.`;
/** The same, for a film whose sound effects came from ElevenLabs too. */
const voiceAndEffectsCost = (credits: number) =>
  `About ${credits} ElevenLabs credits for the voice and the sound effects. No image or video model was used.`;

/** In the order the library shows them when nothing is sorted. */
/** How Fable 5.2 made the Seal Smack trailer. */
const SEAL_TRAILER_STEPS: VideoStep[] = [
  {
    title: 'Filmed a frame at a time.',
    body: 'The finished game was played on a stopped clock and photographed one frame at a time, so every shot is a smooth 60 frames a second whatever the computer could manage. Each smack, bounce and hole-out was marked with the frame it lands on.',
  },
  {
    title: 'Cut to the game’s own music.',
    body: 'The title theme runs at 80 beats a minute. Every cut sits on a beat, and the big moments are pinned to one: the smack lands on the drop.',
  },
  {
    title: 'The narrator, with captions.',
    body: 'The documentary voice is the game’s own, made with ElevenLabs when the game was. Each line is captioned on screen long enough to read, so it works with the sound off.',
  },
  {
    title: 'Two shapes.',
    body: 'It was cut twice, widescreen and upright for a phone, from the same filmed shots. This page plays the widescreen one.',
  },
];

export const videos: Video[] = [
  {
    slug: 'keep-the-light-on',
    kind: 'music-video',
    title: 'Keep the Light On',
    line: 'A dad, a desk lamp, and a job that keeps getting easier for the machines.',
    about:
      'He learned to code in 2023. Then the models started finishing his lines, then his files, then the whole design. So after his son is asleep he switches the lamp on and learns. He builds something he’s proud of, and the comments call it slop. He keeps going anyway, for the two people down the hall.',
    date: '2026-11-15',
    seconds: 174,
    maker: 'fable-5-2',
    topics: ['stories', 'work'],
    dir: '/videos/keep-the-light-on',
    captions: true,
    tint: ['#4ba0d2', '#d2834b'],
    cost: 'About $1.40 for the paintings and the animation, plus one song.',
    facts: [
      '25 paintings',
      '22 animated clips',
      '50 shots',
      'Every cut on the beat',
    ],
    steps: [
      {
        title: 'The song came first.',
        body: 'ElevenLabs Music wrote and sang it from the lyrics. It came back at exactly 80 beats per minute, with a timestamp for every sung word.',
      },
      {
        title: 'One sheet for the whole family.',
        body: 'The dad, the mom and the son were painted once, side by side. Every scene after that was painted with that sheet as its reference, so they stay the same three foxes in all 25 paintings. Six scenes were refused by the image model’s own filter and had to be repainted from another angle.',
      },
      {
        title: 'Each painting got one stage direction.',
        body: 'An image-to-video model (it takes a still picture and returns a few seconds of it moving) was handed a painting and a line like “the tower wobbles and falls, the little fox laughs”. A clip cost two to five cents, and all 22 were used.',
      },
      {
        title: 'Drawn on threes.',
        body: 'The clips come back small and soft. A second model redraws each frame sharp, and each drawing is then held for three frames, the way hand-drawn animation is shot. The camera still moves on every frame.',
      },
      {
        title: 'His screen is live code.',
        body: 'Everything on his monitor is drawn by a program, timed to the word being sung: the code that finishes itself, the bars climbing past the line marked “my job”, the three comments.',
      },
      {
        title: 'Cut to the beat.',
        body: 'Every cut lands on the beat. The lamp clicks on the word “on”. The seasons change outside the same window, and the lyrics are typed like comments in his editor.',
      },
    ],
    lyrics: [
      {
        label: 'Verse 1',
        lines: [
          'Twenty twenty-three, I learned to write code',
          'Late nights, hello world, a brand new road',
          'Got the job, got the badge, felt the door swing wide',
          'Told my wife “we made it,” with our kid by my side',
          'Then a chat box started finishing my lines',
          'First a function, then a file, then the whole design',
          'Every few months there’s a smarter one',
          'Doing in a minute what took me a month',
          'ChatGPT, Anthropic, they don’t sleep, they don’t tire',
          'Every update’s reaching one rung higher',
          'I read the release notes like weather reports',
          'Storm rolling in, and I’m still on the shore',
        ],
      },
      { label: 'Chorus', hook: true, lines: CHORUS_LIGHT },
      {
        label: 'Verse 2',
        lines: [
          'Clock out at five, then the real shift starts',
          'Dinner, bath time, glow-in-the-dark stars',
          'We build a tower out of blocks on the floor',
          'He laughs when it falls, says “Daddy, one more”',
          'I read him his story, I turn out his light',
          'Then walk down the hall to my desk for the night',
          'Prompts and agents, tabs and docs',
          'Teaching myself while I’m watching the clock',
          '’Cause the math in my head never lets me rest',
          'Rent, food, shoes, what if I’m next',
          'If I don’t learn this fast, if I fall behind',
          'How do I look my family in the eye',
        ],
      },
      {
        label: 'Bridge',
        lines: [
          'Now I can build things I never could before',
          'A game, a little world, I open up the door',
          'I post it up and wait, then the comments drop',
          '“It’s slop.” “Just slop.” “AI slop.”',
          'Nobody claps, nobody stays',
          'One little window in a great big wave',
          'But down the hall there’s a night-light on',
          'And a small voice saying “Dad, you made that one?”',
        ],
      },
      {
        label: 'Last chorus',
        hook: true,
        lines: [
          'So I keep the light on, let ’em call it what they want',
          'Keep the light on, for my wife and for my son',
          'One more lesson, one more try',
          'I’m still here in the morning light',
          'I keep the light on, keep the light on',
          'For you, for you',
        ],
      },
    ],
  },
  {
    slug: 'the-room',
    kind: 'code-film',
    title: 'The Room',
    line: 'Echoes build a cathedral in the dark. Then the lights come on.',
    about:
      'You start in the dark and still know the place is huge and made of stone. The film shows how two ears work that out, and how a film mixer fakes it with one dry handclap. Until the end, the only light comes from sound: stone, tile and snow show up where a wave has just touched them. Wear headphones.',
    date: '2026-12-28',
    seconds: 90,
    maker: 'opus-5-6',
    topics: ['science', 'filmmaking'],
    dir: '/films/opus-5-6/the-room',
    captions: true,
    tint: ['#d2794b', '#cbbc52'],
    cost: voiceAndEffectsCost(400),
    facts: [
      'Best on headphones',
      'Every echo worked out from the shape of its room',
      'Sound waves light the walls',
      'One handclap, three rooms',
    ],
    steps: MADE_YOU_LOOK_STEPS,
  },
  {
    slug: 'little-green-men',
    kind: 'code-film',
    title: 'Little Green Men',
    line: 'In 1967 a graduate student found a tick in the sky every 1.337 seconds. Here 22 real pulsars play together.',
    about:
      'Jocelyn Bell’s pen draws the first pulsar on chart paper. Then the screen turns to green phosphor, and every glowing shape on it is drawn by the sound you are hearing. Each of the 22 stars plays at its true spin rate, from one turn every 1.337 seconds up to hundreds a second.',
    date: '2026-12-22',
    seconds: 87.5,
    maker: 'fable-5-2',
    topics: ['science', 'rhythm'],
    dir: '/films/fable-5-2/little-green-men',
    captions: true,
    tint: ['#4bd260', '#d2a94b'],
    cost: voiceCost(260),
    facts: [
      'Chart paper, then a phosphor screen',
      '22 real pulsars at their true spin rates',
      'The sound draws every shape',
      'One beat is 1.337 seconds',
    ],
    steps: FABLE_FILM_STEPS,
  },
  {
    slug: 'speed-of-light',
    kind: 'code-film',
    title: '186,282',
    line: 'One red photon crosses ever-larger distances until the numbers say it: everything you see is the past.',
    about:
      'A title sequence on a 16 × 9 grid. The Moon shot runs in real time and to scale, so the light takes the true 1.28 seconds to cross, and the score is tuned so one note sits at exactly 186.282 Hz.',
    date: '2026-11-15',
    seconds: 108,
    maker: 'opus-5-5',
    topics: ['science'],
    dir: '/films/opus-5-5/speed-of-light',
    tint: ['#e2412a', '#7f8aa8'],
    cost: FILM_COST,
    facts: film('Swiss graphic'),
    steps: OPUS_FILM_STEPS,
  },
  {
    slug: 'what-sand-hears',
    kind: 'code-film',
    title: 'What Sand Hears',
    line: 'Sand on a singing steel plate runs from the places that move and settles where the plate stays still.',
    about:
      'Every note draws its own figure. The film first works out how a real 40 cm steel plate can ring, then throws 260,000 grains onto it and lets them find the lines. Nobody places them.',
    date: '2026-12-22',
    seconds: 82,
    maker: 'opus-5-6',
    topics: ['science'],
    dir: '/films/opus-5-6/what-sand-hears',
    captions: true,
    tint: ['#d29d4b', '#bacb52'],
    cost: voiceCost(250),
    facts: [
      'Photoreal close-up',
      '260,000 simulated grains of sand',
      'The plate’s true notes, worked out first',
      'The sound is built from the same vibrations',
    ],
    steps: OPUS56_FILM_STEPS,
  },
  {
    slug: 'kiru',
    kind: 'game-trailer',
    title: 'Kiru',
    line: 'A perfect dodge in slow motion, then fire, ice and lightning, cut to the game’s battle theme.',
    about:
      'The drop, the crowd, Kage, and all three ultimates. Look for the blade that cuts the frame in two, and the giant bolt landing on the song’s last note.',
    date: '2026-11-15',
    seconds: 20.4,
    maker: 'fable-5-2',
    topics: ['games'],
    dir: '/videos/kiru',
    tint: ['#4b5cd2', '#e63845'],
    cost: TRAILER_COST,
    facts: [
      'Real gameplay',
      'Music: Ashen Shrine, the game’s battle theme',
      '168 beats a minute',
      '60 frames a second',
    ],
    steps: TRAILER_STEPS,
  },
  {
    slug: 'the-score',
    kind: 'code-film',
    title: 'The Score',
    line: 'A man walks down a corridor to a door. The same ten seconds play under four different scores.',
    about:
      'The picture never changes between the four plays, only the music. In the middle the film shows what the music did: tempo, major and minor, tension, low and high, and silence, all acted out in the light of the same corridor.',
    date: '2026-12-28',
    seconds: 96,
    maker: 'opus-5-6',
    topics: ['filmmaking'],
    dir: '/films/opus-5-6/the-score',
    captions: true,
    tint: ['#d2814b', '#cbc352'],
    cost: voiceAndEffectsCost(320),
    facts: [
      'Film noir, lit from behind one door',
      'The same frames, four times',
      'One eight-note theme in all four scores',
      'Played on recordings of real orchestra players',
    ],
    steps: MADE_YOU_LOOK_STEPS,
  },
  {
    slug: 'spots-and-stripes',
    kind: 'code-film',
    title: 'Spots and Stripes',
    line: 'One small rule from Alan Turing grows a cheetah’s spots, a zebrafish’s stripes and an angelfish that adds stripes as it grows.',
    about:
      'Painted live in watercolour on one sheet of paper. Every pattern is a real simulation of two chemicals, one that makes more of itself and one that holds it back, and the simulation is the paint. The narrow tail turns spots into rings without being told to.',
    date: '2026-12-22',
    seconds: 86,
    maker: 'fable-5-2',
    topics: ['science', 'math', 'nature'],
    dir: '/films/fable-5-2/spots-and-stripes',
    captions: true,
    tint: ['#d2a44b', '#4b6ad2'],
    cost: voiceCost(260),
    facts: [
      'Ink and watercolour',
      'A chemical simulation is the paint',
      'Nothing drawn by hand inside the animals',
      'Score for cello, clarinet and prepared piano',
    ],
    steps: FABLE_FILM_STEPS,
  },
  {
    slug: 'kiru-the-lesson',
    kind: 'game-trailer',
    title: 'Kiru: The Lesson',
    line: 'Master Hideo’s one lesson in the dojo, then the duel with Kage where it pays off.',
    about:
      '“Let him strike first. Then answer.” Three swords gather in the quiet, Kage comes, a log takes the cut, and the counter lands. The frame opens wide for the three ultimates, then the music stops for a bar of silence before the last cut shows.',
    date: '2026-11-22',
    seconds: 26.2,
    maker: 'opus-5-5',
    topics: ['games'],
    dir: '/videos/kiru-the-lesson',
    tint: ['#4bbbd2', '#5276cb'],
    cost: TRAILER_COST,
    facts: [
      'Real gameplay',
      'Music: Crimson Moon, from the game’s score',
      '176 beats a minute',
      'Widescreen bars that open for the ultimates',
    ],
    steps: OPUS_TRAILER_STEPS,
  },
  {
    slug: 'six',
    kind: 'code-film',
    title: 'Six',
    line: 'One speck of dust falls through a winter cloud and grows into a six-armed jewel.',
    about:
      'Every flat crystal in the film was grown, not drawn: a program follows water vapour drifting, freezing and sticking, and all six arms answer the same air at once. The ice is clear. The colour comes from lamps outside the frame, as in snowflake photography.',
    date: '2026-12-22',
    seconds: 82,
    maker: 'opus-5-6',
    topics: ['science', 'nature'],
    dir: '/films/opus-5-6/six',
    captions: true,
    tint: ['#435fda', '#7a4bd3'],
    cost: voiceCost(270),
    facts: [
      'Clear ice under coloured lamps',
      'Every flat crystal grown by simulation',
      'Light bent through the ice, front and back',
      'Six voices in the score, one for each arm',
    ],
    steps: OPUS56_FILM_STEPS,
  },
  {
    slug: 'fox-and-the-moon',
    kind: 'code-film',
    title: 'The Fox and the Moon',
    line: 'A young fox who can’t sleep spends a year trying to catch the moon in a mountain lake.',
    about:
      'Brush and ink on rice paper that is generated too. The moon is never painted: it is always the bare paper the brush went around.',
    date: '2026-11-15',
    seconds: 88,
    maker: 'opus-5-5',
    topics: ['stories', 'nature'],
    dir: '/films/opus-5-5/fox-and-the-moon',
    tint: ['#cba052', '#8d98b3'],
    cost: FILM_COST,
    facts: film('Ink and wash'),
    steps: OPUS_FILM_STEPS,
  },
  {
    slug: 'the-color',
    kind: 'code-film',
    title: 'The Color',
    line: 'A lemon on your screen is bright yellow, and there is almost certainly no yellow light in it.',
    about:
      'One unbroken move flies into a lemon until the picture breaks into bars of red, green and blue. Later the camera flies back out and the yellow returns in front of you. In between, the film shows why your eye accepts the trade, and why magenta has no wavelength of its own.',
    date: '2026-12-28',
    seconds: 90,
    maker: 'opus-5-6',
    topics: ['science', 'filmmaking'],
    dir: '/films/opus-5-6/the-color',
    captions: true,
    tint: ['#2d51f1', '#e9d235'],
    cost: voiceAndEffectsCost(420),
    facts: [
      'A still life, with every ray of light traced',
      'The screen redrawn bar by bar',
      'A white beam split one nanometre at a time',
      'Red, green and blue each have an instrument',
    ],
    steps: MADE_YOU_LOOK_STEPS,
  },
  {
    slug: 'drift',
    kind: 'code-film',
    title: 'Drift',
    line: 'A clay globe, a clay seafloor and a clay mountain range show how the continents move.',
    about:
      'Alfred Wegener said the continents drift and could not say how. The answer was stripes on the ocean floor. The globe is real data, 233 plate pieces moved by a published reconstruction, and each strip of new seafloor takes its colour from the real record of the Earth’s magnetic field flipping.',
    date: '2026-12-22',
    seconds: 86,
    maker: 'fable-5-2',
    topics: ['science'],
    dir: '/films/fable-5-2/drift',
    captions: true,
    tint: ['#d2864b', '#4ba7d2'],
    cost: voiceCost(280),
    facts: [
      'Stop-motion clay',
      '233 plate pieces on a published plate model',
      'Stripes from the real magnetic record',
      '12 poses a second, like stop motion',
    ],
    steps: FABLE_FILM_STEPS,
  },
  {
    slug: 'the-foley',
    kind: 'code-film',
    title: 'The Foley',
    line: 'A rider gallops through a storm to a door. Then you see what was really making the noise.',
    about:
      'The horse is a coconut, the thunder is a sheet of steel and the rain is bacon. Film sound people call this Foley, after Jack Foley of Universal. Halfway through, the film plays you two sets of hooves and only one is a horse. The sounds here were generated to match each prop. Nobody stood in a room with a coconut.',
    date: '2026-12-28',
    seconds: 94,
    maker: 'opus-5-6',
    topics: ['filmmaking'],
    dir: '/films/opus-5-6/the-foley',
    captions: true,
    tint: ['#d2814b', '#4b7cd2'],
    cost: voiceAndEffectsCost(530),
    facts: [
      'A storybook storm, then a lamplit studio',
      'Each hoof lands on the frame you hear it',
      'Two rooms you can hear: a wet hall and a dry booth',
      'Every sound effect generated',
    ],
    steps: MADE_YOU_LOOK_STEPS,
  },
  {
    slug: 'learn-again',
    kind: 'music-video',
    title: 'Learn Again',
    line: 'The next five years of work, as one unbroken zoom through 24 paintings.',
    about:
      'A lofi forecast: the jobs that fade quietly, the ones that don’t, and the one skill that outlasts both. The camera dives through a screen in every scene into the next, without a cut, then rewinds the whole way home.',
    date: '2026-11-15',
    seconds: 168,
    maker: 'fable-5-2',
    topics: ['work'],
    dir: '/videos/learn-again',
    captions: true,
    tint: ['#de8340', '#4b9bd2'],
    cost: 'About $1 of paintings, plus one song.',
    facts: [
      '24 paintings',
      'One unbroken shot',
      '23 dives',
      'Every dive on a bar line',
    ],
    steps: [
      {
        title: 'The song came first.',
        body: 'ElevenLabs Music composed it from a section-by-section plan and the lyrics. It came back at exactly 80 beats per minute, with a timestamp for every sung word.',
      },
      {
        title: 'Every painting hides a green screen.',
        body: 'Each scene was painted with one flat green rectangle in it: a monitor, a billboard, a train window, a picture frame.',
      },
      {
        title: 'The next painting goes inside it.',
        body: 'Code cuts out the green, finds its four corners, and maps the next painting into that shape in perspective. Repeat 23 times and you have one image nested 23 levels deep.',
      },
      {
        title: 'The paintings have depth.',
        body: 'A depth model estimates how far away every pixel is, so the chair in front slides past the city behind it when the camera drifts.',
      },
      {
        title: 'The camera follows the beat.',
        body: 'Each dive lands on a bar line. Lamps and screens glow on the kick, the frame nudges on the snare, and each lyric appears on the frame it is sung.',
      },
      {
        title: 'Then it rewinds.',
        body: 'In the last chorus the camera pulls back out through all 23 worlds, one per beat, to the desk where it started. The night turns to morning.',
      },
    ],
    lyrics: [
      {
        label: 'Verse 1',
        lines: [
          'Monday morning, same desk, same screen',
          'Inbox answers itself, know what I mean',
          'No pink slips, no alarms, no scene',
          'Just an empty chair where a job had been',
          'They don’t fire you, they just don’t replace',
          'Quiet cuts, slow fade, no trace',
          'First rung of the ladder went missing somehow',
          'Kids at the bottom asking, where do we start now',
          'It takes the tasks first, piece by piece',
          'Three used to do it, now it’s one with a team',
          'Of machines that never sleep or eat',
          'Five years coming, feel it under your feet',
        ],
      },
      { label: 'Chorus', hook: true, lines: CHORUS_LEARN },
      {
        label: 'Verse 2',
        lines: [
          'Plumber’s still booked and the nurse on call',
          'Hands in the real world don’t fade at all',
          'Trust is a thing that a model can’t sign',
          'Somebody’s name’s gotta go on the line',
          'So be the one who can brief the machine',
          'Check what comes back and know what it means',
          'Taste is the edge and judgment’s the key',
          'Ask better questions, that’s the new degree',
          'Don’t mourn the task, go find the need',
          'Teach what you learn, plant it like a seed',
          'One person now with a crew in the cloud',
          'Small can be mighty, say it out loud',
        ],
      },
      {
        label: 'Bridge',
        lines: [
          'Nobody knows how fast this goes',
          'Hold each other close',
          'We’ve done this before, every time it turned',
          'We adapt, we learn',
        ],
      },
    ],
  },
  {
    slug: 'never-before',
    kind: 'code-film',
    title: 'Never Before',
    line: 'Shuffle a deck of cards properly and you are almost certainly holding an order that has never existed.',
    about:
      'A small heist film about one number, 52 factorial. One warm lamp, green felt, smoke. The shuffles are real: each riffle is simulated card by card with the model mathematicians use, and the same landing times make the sound.',
    date: '2026-12-22',
    seconds: 78,
    maker: 'opus-5-6',
    topics: ['math'],
    dir: '/films/opus-5-6/never-before',
    captions: true,
    tint: ['#d2ba4b', '#5bd24b'],
    cost: voiceCost(280),
    facts: [
      '1970s heist film',
      '52 card faces drawn in code',
      'Every riffle simulated card by card',
      '7,107 decks in one shot',
    ],
    steps: OPUS56_FILM_STEPS,
  },
  {
    slug: 'escapement',
    kind: 'code-film',
    title: 'Escapement',
    line: 'A blueprint draws itself to show how a mechanical watch keeps time, eight ticks a second.',
    about:
      'The mainspring winds, the gear train carries the energy, and the escapement lets it out in equal steps while the balance swings back and forth four times a second.',
    date: '2026-11-15',
    seconds: 96,
    maker: 'opus-5-5',
    topics: ['science'],
    dir: '/films/opus-5-5/escapement',
    tint: ['#368ce8', '#473fdf'],
    cost: FILM_COST,
    facts: film('Living blueprint'),
    steps: OPUS_FILM_STEPS,
  },
  {
    slug: 'the-shadow-at-noon',
    kind: 'code-film',
    title: 'The Shadow at Noon',
    line: 'Around 240 BC, Eratosthenes measured the whole Earth with one short shadow.',
    about:
      'The story is painted round a Greek pot, black figures on orange clay, turning under museum light. Then the painted band unrolls and bends into his diagram, with the geometry to scale: 7.2 degrees, one fiftieth of a circle. The pot is invented. The measurement is not.',
    date: '2026-12-22',
    seconds: 80,
    maker: 'fable-5-2',
    topics: ['science', 'math', 'stories'],
    dir: '/films/fable-5-2/the-shadow-at-noon',
    captions: true,
    tint: ['#d9a444', '#bad24c'],
    cost: voiceCost(260),
    facts: [
      'Greek black-figure vase',
      'The frieze is repainted every frame',
      'Geometry to scale: 7.2°, one fiftieth',
      'Lyre, reed pipe and frame drum, made in code',
    ],
    steps: FABLE_FILM_STEPS,
  },
  {
    slug: 'tether-ball',
    kind: 'game-trailer',
    title: 'Tether Ball: King of the Pole',
    line: 'The new kid crosses the yard to take the pole from three legends.',
    about:
      'VS slams on the drop, then a rally, the specials and the three legends, and the rope winds up. The lyrics land word by word, and the ball hits the pole on the last “pole”.',
    date: '2026-11-15',
    seconds: 20.9,
    maker: 'fable-5-2',
    topics: ['games'],
    dir: '/videos/tether-ball',
    tint: ['#e7eb33', '#86e23c'],
    cost: TRAILER_COST,
    facts: [
      'Real gameplay',
      'Music: the game’s own song',
      '92 beats a minute',
      '60 frames a second',
    ],
    steps: TRAILER_STEPS,
  },
  {
    slug: 'one-lap',
    kind: 'code-film',
    title: 'One Lap',
    line: 'Ride with one red blood cell on its trip around your body, in real time.',
    about:
      'Sixty seconds: out of the heart, through a capillary too narrow for it, up through the veins, past the air in a lung, and back. The cells are simulated. They tumble, push each other aside and fold up to fit. The heart beats 64 times a minute and the music counts to it.',
    date: '2026-12-22',
    seconds: 75,
    maker: 'opus-5-6',
    topics: ['science'],
    dir: '/films/opus-5-6/one-lap',
    captions: true,
    tint: ['#d2654b', '#cbaa52'],
    cost: voiceCost(260),
    facts: [
      'Inside living tissue',
      'A 60-second lap, in real time',
      'Up to about 1,500 simulated cells',
      'Heart and score at 64 beats a minute',
    ],
    steps: OPUS56_FILM_STEPS,
  },
  {
    slug: 'tether-ball-story-mode',
    kind: 'game-trailer',
    title: 'Tether Ball: Story Mode',
    line: 'The new kid’s story in the game’s own chapters, from the first face-off to YOU WIN!',
    about:
      'Piano and violin under the chapter card and Yuji’s line, then the VS card slams on the drop and the specials land one to a beat, two of them at 240 frames a second. Look for the tape stopping when Kage wins, and the music crashing back on the pole slam.',
    date: '2026-11-22',
    seconds: 27.4,
    maker: 'opus-5-5',
    topics: ['games'],
    dir: '/videos/tether-ball-story-mode',
    tint: ['#e7d437', '#9bde3f'],
    cost: TRAILER_COST,
    facts: [
      'Real gameplay',
      'Music: the game’s own song, the orchestral trap take',
      '75 beats a minute',
      'Two shots at 240 frames a second',
    ],
    steps: OPUS_TRAILER_STEPS,
  },
  {
    slug: 'the-dance-floor',
    kind: 'code-film',
    title: 'The Dance Floor',
    line: 'In a dark hive, a bee tells her sisters where the flowers are by dancing an angle.',
    about:
      'A paper honeycomb unfolds into the countryside to show how they read it. The dance is computed, not posed, and the hive turning into the landscape is one scene seen by one moving camera, so the angle she dances is the same angle on the map.',
    date: '2026-12-22',
    seconds: 82,
    maker: 'opus-5-6',
    topics: ['science', 'nature'],
    dir: '/films/opus-5-6/the-dance-floor',
    captions: true,
    tint: ['#c0d24b', '#7acb52'],
    cost: voiceCost(280),
    facts: [
      'Cut-paper theatre',
      '700 paper hexagons',
      'The dance is computed, not posed',
      'Score in 3/4 at the bee’s own tempo',
    ],
    steps: OPUS56_FILM_STEPS,
  },
  {
    slug: 'three-against-four',
    kind: 'code-film',
    title: 'Three Against Four',
    line: 'Every shape is an instrument, and the screen is the score.',
    about:
      'Red, yellow and blue on warm paper. The red circle plays three notes a bar, the blue square four and the yellow triangle five; they only meet on the bar line, and every cut lands on one of those shared beats.',
    date: '2026-11-15',
    seconds: 69,
    maker: 'opus-5-5',
    topics: ['rhythm'],
    dir: '/films/opus-5-5/three-against-four',
    tint: ['#3377ea', '#e2412a'],
    cost: FILM_COST,
    facts: film('Bauhaus visual music'),
    steps: OPUS_FILM_STEPS,
  },
  {
    slug: 'four-hundred',
    kind: 'code-film',
    title: 'Four Hundred',
    line: 'A thumb hides a tree, a coin hides a plate, and the Moon hides the Sun.',
    about:
      'Why total eclipses happen, and why they won’t always. The Sun is about 400 times wider than the Moon and about 400 times farther away. A picture book in five flat inks, where the only thing that isn’t flat is the corona.',
    date: '2026-12-22',
    seconds: 85,
    maker: 'opus-5-6',
    topics: ['science'],
    dir: '/films/opus-5-6/four-hundred',
    captions: true,
    tint: ['#4b7ed2', '#6652cb'],
    cost: voiceCost(280),
    facts: [
      'Mid-century picture book',
      'Five flat inks',
      'A corona traced along magnetic field lines',
      'Score: a jazz waltz, written in code',
    ],
    steps: OPUS56_FILM_STEPS,
  },
  {
    slug: 'one-drop',
    kind: 'code-film',
    title: 'One Drop',
    line: 'A whole living world, glowing in the dark inside one drop of pond water.',
    about:
      'Glass diatoms, rolling Volvox with daughter colonies inside, a rotifer whose crown spins like a wheel, and a water flea whose heart you can watch beating.',
    date: '2026-11-15',
    seconds: 81,
    maker: 'opus-5-5',
    topics: ['science', 'nature'],
    dir: '/films/opus-5-5/one-drop',
    tint: ['#d2a44b', '#4bd2c4'],
    cost: FILM_COST,
    facts: film('Darkfield microscope'),
    steps: OPUS_FILM_STEPS,
  },
  {
    slug: 'seven-neighbors',
    kind: 'code-film',
    title: 'Seven Neighbors',
    line: 'Twenty thousand starlings, no leader, and one rule: follow your seven nearest neighbors.',
    about:
      'A flight simulation of 20,000 birds in which each one steers only by the seven nearest. The falcon’s alarm passes from neighbor to neighbor the same way. Printed like a risograph, in three inks that never quite line up.',
    date: '2026-12-22',
    seconds: 79,
    maker: 'opus-5-6',
    topics: ['science', 'nature'],
    dir: '/films/opus-5-6/seven-neighbors',
    captions: true,
    tint: ['#de5040', '#d6a348'],
    cost: voiceCost(240),
    facts: [
      'Risograph print',
      '20,000 simulated starlings',
      'Three inks, printed plate by plate',
      '84 voices that tune to their neighbors',
    ],
    steps: OPUS56_FILM_STEPS,
  },
  {
    slug: 'serious-slap-champion',
    kind: 'game-trailer',
    title: 'Serious Slap Champion',
    line: 'A slapping contest from the first “No.” to the trophy, with every slap on a beat.',
    about:
      '“No.” He slaps you. Your first big hit, everyone hits back, the arena, the champion knocks you out, then the last slap and the trophy. The music goes muffled when you get slapped, and stops dead before the final blow.',
    date: '2026-11-15',
    seconds: 21,
    maker: 'fable-5-2',
    topics: ['games'],
    dir: '/videos/serious-slap-champion',
    tint: ['#f32b33', '#e98d35'],
    cost: TRAILER_COST,
    facts: [
      'Real gameplay',
      'Music: the game’s lo-fi koto beat',
      '80 beats a minute',
      '60 frames a second',
    ],
    steps: TRAILER_STEPS,
  },
  {
    slug: 'the-motor-in-your-thumb',
    kind: 'code-film',
    title: 'The Motor in Your Thumb',
    line: 'Wiggle your thumb, then fall into the muscle that moved it, down to the spinning machine that makes its fuel.',
    about:
      'The machine is ATP synthase, a real rotary motor about twenty nanometres tall. Everything in the film, the hand and the title included, is built from soft painted beads. The motor is slowed about 200 times so you can see it step.',
    date: '2026-12-22',
    seconds: 76.5,
    maker: 'opus-5-6',
    topics: ['science'],
    dir: '/films/opus-5-6/the-motor-in-your-thumb',
    captions: true,
    tint: ['#4bd2c7', '#d75547'],
    cost: voiceCost(300),
    facts: [
      'Molecular illustration',
      'Up to two million beads a frame',
      'About 7,400 motors in one mitochondrion',
      'Slowed about 200 times',
    ],
    steps: OPUS56_FILM_STEPS,
  },
  {
    slug: 'serious-slap-champion-fight-night',
    kind: 'game-trailer',
    title: 'Serious Slap Champion: Fight Night',
    line: 'A deadpan sports broadcast: seven opponents, seven name plates, and a piano that never flinches.',
    about:
      'Dad believes in you, Grandpa has one tooth, and the champion is undefeated, right up to the song’s last chord. Watch for the yellow circle round a flying tooth, and whose name is on the final plate.',
    date: '2026-11-22',
    seconds: 30,
    maker: 'opus-5-5',
    topics: ['games'],
    dir: '/videos/serious-slap-champion-fight-night',
    tint: ['#d54c48', '#ce964f'],
    cost: TRAILER_COST,
    facts: [
      'Real gameplay',
      'Music: Sunrise, the game’s piano-and-violin theme',
      '76 beats a minute',
      'Every cut a hard cut on the beat',
    ],
    steps: OPUS_TRAILER_STEPS,
  },
  {
    slug: 'seal-smack',
    kind: 'game-trailer',
    title: 'Seal Smack: The Blubber Open',
    line: 'Golf’s coldest major, played by a seal who hits the ball with his tail.',
    about:
      'A perfect drive in slow motion, a golden fish, a bounce off four tonnes of sleeping blubber and a penguin who will remember this, then a birdie under the aurora. The narrator calls it all like a nature documentary.',
    date: '2026-12-14',
    seconds: 30,
    maker: 'fable-5-2',
    topics: ['games'],
    dir: '/videos/seal-smack',
    tint: ['#644bd2', '#d24b83'],
    cost: TRAILER_COST,
    facts: [
      'Real gameplay',
      'Music: the game’s title theme',
      '80 beats a minute',
      '60 frames a second',
    ],
    steps: SEAL_TRAILER_STEPS,
  },
  {
    slug: 'handed-down',
    kind: 'code-film',
    title: 'Handed Down',
    line: 'Monarch butterflies fly back to a forest in Mexico that none of them has ever seen.',
    about:
      'It takes three or four short-lived generations to fly north, and then a single long-lived one flies the whole way back. Told entirely in embroidery: a program lays about 56,000 stitches one at a time, and unpicks the generations that die. At the end 2,943 stitched butterflies lift off the cloth.',
    date: '2026-12-22',
    seconds: 86,
    maker: 'fable-5-2',
    topics: ['science', 'nature'],
    dir: '/films/fable-5-2/handed-down',
    captions: true,
    tint: ['#d29e4b', '#4b5fd2'],
    cost: 'About 300 ElevenLabs credits for the narrator’s voice and the sewing sounds. No image or video model was used.',
    facts: [
      'Embroidery on linen',
      'About 56,000 stitches, laid one at a time',
      'Every stitch a thread with its own shadow',
      'Sewing sounds from ElevenLabs',
    ],
    steps: FABLE_FILM_STEPS,
  },
  {
    slug: 'rose-window',
    kind: 'code-film',
    title: 'Rose Window',
    line: 'A tree’s whole year, told in one window by a single day’s sun.',
    about:
      'Dawn is spring, noon is summer, the afternoon is autumn and dusk is winter. Then the camera pulls back into the stone nave as the window’s colours slide across the floor.',
    date: '2026-11-15',
    seconds: 77.5,
    maker: 'opus-5-5',
    topics: ['nature'],
    dir: '/films/opus-5-5/rose-window',
    tint: ['#ec7b31', '#5141dd'],
    cost: FILM_COST,
    facts: film('Stained glass'),
    steps: OPUS_FILM_STEPS,
  },
];

export const videoHref = (v: Video) => `/videos#${v.slug}`;
export const videoFile = (
  v: Video,
  name: 'film.mp4' | 'lite.mp4' | 'poster.webp' | 'thumb.webp' | 'captions.vtt'
) => `${v.dir}/${name}`;

export const kindOf = (v: Video) => kinds.find((k) => k.id === v.kind)!;
export const makerOf = (v: Video) => makers.find((m) => m.id === v.maker)!;

/** "1:48" (whole seconds: a film can run 77.5 s) */
export const runTime = (s: number) =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** "8 min 39 s", for a total. */
export const longTime = (s: number) => {
  const t = Math.round(s);
  return t < 60 ? `${t} s` : `${Math.floor(t / 60)} min ${t % 60} s`;
};
