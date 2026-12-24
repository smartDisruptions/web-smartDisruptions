import type { Metadata } from 'next';
import Link from 'next/link';
import Kiru from '@/components/kiru/Kiru';
import LearnCard from '@/components/LearnCard';
import Kanji from '@/components/brand/Kanji';
import PlayRooms from '@/components/nav/PlayRooms';
import { shareMeta } from '@/lib/shareCard';
import { metaDescription } from '@/lib/metaDescription';
import HandLab from './HandLab';
import ShowMe from './ShowMe';
import { HAND, SIGNS, type Ask } from './hand-words';
import '../models.css';
import './hunter-hand.css';

const TITLE = 'The Hunter’s Hand, a 3D hand you can bend — SmartDisruptions';
const DESCRIPTION = `Bend the fingers of a 3D hand from a game I am building with a team of AI agents. It has ${HAND.bones} bones, makes ${SIGNS.length} signs and grips a real sword. See how it was built, and the notes it took to get right.`;
const PATH = '/models/hunter-hand';

export const metadata: Metadata = {
  title: TITLE,
  description: metaDescription(DESCRIPTION),
  alternates: { canonical: PATH },
  ...shareMeta({
    title: TITLE,
    description: DESCRIPTION,
    path: PATH,
    image: {
      url: '/models/hunter-hand/share.jpg',
      width: 1200,
      height: 630,
      alt: 'The hunter’s gloved hand, closed round the hilt of a katana.',
    },
  }),
};

/**
 * /models/hunter-hand — one model, all the way down: the hunter's hand from
 * Lantern District, live on a stage, then what it can do, how it was built
 * and the rounds of notes that got it there. 手 ("hand") is the page kanji.
 *
 * HandLab.tsx is the stage and its controls, hand-stage.ts the 3D engine,
 * hand-data.json the game's own numbers (scripts/models/hand_data.py). The
 * "Show me" buttons in the words below drive the same stage.
 */

const CAN: { title: string; body: string; ask: Ask; show: string }[] = [
  {
    title: 'Bend one finger and leave the rest alone',
    body: 'Each finger’s skin follows its own bones. The colours show who moves what.',
    ask: { curl: [0.1, 0, 1, 0, 0], look: 'map' },
    show: 'Show me',
  },
  {
    title: `Make ${SIGNS.length} signs`,
    body: 'Point, halt, two of them, all clear. Everything a hunter needs to say without making a sound.',
    ask: { sign: 'relaxed', tour: true },
    show: 'Play them all',
  },
  {
    title: 'Lay its thumb on top',
    body: 'The thumb waits for the fingers to close, then wraps over them. It doesn’t pass through them.',
    ask: { sign: 'fist' },
    show: 'Make a fist',
  },
  {
    title: 'Hold a sword',
    body: 'Not posed near it: closed on it, a joint at a time, until each finger touches the hilt.',
    ask: { hold: 'sword' },
    show: 'Hand him the sword',
  },
  {
    title: 'Draw a bow',
    body: 'Left hand on the grip. Three fingers of the right on the string, with the arrow between the first two.',
    ask: { hold: 'draw' },
    show: 'Draw it',
  },
  {
    title: 'Catch a ledge',
    body: 'The palm lies on the wall and the fingertips hook over the edge. Jump short in the game and this is what saves you.',
    ask: { hold: 'ledge' },
    show: 'Grab the ledge',
  },
  {
    title: 'Bend its wrist without letting go',
    body: 'The grip stays on the hilt and the forearm swings, the way yours does.',
    ask: { hold: 'sword', wrist: [32, -14, 0] },
    show: 'Bend it',
  },
  {
    title: 'Be the other hand',
    body: 'Only the right one was built. The left is the same hand in a mirror, so a fix to one is a fix to both.',
    ask: { sign: 'open', mirror: true },
    show: 'Swap it',
  },
];

const DESIGNS: { file: string; alt: string; pick?: boolean }[] = [
  {
    file: 'design-a',
    alt: 'A black leather glove with a red and gold bracer.',
  },
  {
    file: 'design-b',
    alt: 'A glove whose fingers are jointed red lacquer plates.',
  },
  {
    file: 'design-c',
    alt: 'An archer’s glove with a pale leather thumb and first finger.',
  },
  {
    file: 'design-d',
    alt: 'Bare fingers, black wraps, red plates and a string of prayer beads.',
    pick: true,
  },
  {
    file: 'design-e',
    alt: 'A black glove with gold fingertips and a lantern crest.',
  },
  { file: 'design-f', alt: 'A heavy armoured gauntlet with clawed gold tips.' },
];

/** His own words from the sessions, trimmed but not rewritten. */
const ROUNDS: { said: string; did: string }[] = [
  {
    said: 'The thumb should be layered on top of the other fingers.',
    did: 'It went through them. The agent worked out where a closed thumb rests for 81 mixes of open and closed fingers, and the hand blends between those answers.',
  },
  {
    said: 'It’s like their fingers (ring and pinky especially) get warped. Is it rigged properly?',
    did: 'It wasn’t. The model had arrived with its fingers joined at the sides, like a mitten. A script cut each one free and gave it a side of its own.',
  },
  {
    said: 'The hand looks a little too shiny, like it’s wet.',
    did: 'The shine came off the skin.',
  },
  {
    said: 'Did you even check it? The thumbnail is still pointing at the camera.',
    did: 'Second time of asking. A thumb turns as it folds, so its nail should end up facing up, not out at you. Now it does.',
  },
  {
    said: 'Is this one of those things where we should have started with a better hand model to begin with?',
    did: 'So the agents built a second one, from a proper base hand, in the same glove. I looked at the two side by side through every sign, and kept the first.',
  },
  {
    said: 'We want it to look like he’s actually gripping these things.',
    did: 'The first grip was closed round a plain rod. Measured against the real hilt, two fingers were 10 to 15 millimetres off it. Now it is closed on the sword itself, and the middle of every finger is within about a millimetre.',
  },
  {
    said: 'He twists his hand at the last moment. This shouldn’t happen.',
    did: 'The hand was sliding round the hilt to suit the arm, 110 degrees of it. Now it picks one place to hold for the whole cut and keeps it.',
  },
  {
    said: 'It doesn’t look like his hands are grabbing the ledge at all.',
    did: 'Now the fingers hook over the real edge of the rock, then roll flat as he pulls himself up.',
  },
];

const num = new Intl.NumberFormat('en-US');

export default function HunterHandPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': '3DModel',
    name: 'The hunter’s hand, from Lantern District',
    description: DESCRIPTION,
    url: `https://smartdisruptions.com${PATH}`,
    image: 'https://smartdisruptions.com/models/hunter-hand/share.jpg',
    encoding: {
      '@type': 'MediaObject',
      contentUrl: `https://smartdisruptions.com${HAND.file}`,
      encodingFormat: 'model/gltf-binary',
    },
  };

  return (
    <>
      <PlayRooms current="models" />
      <div className="md-page">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />

        <header className="md-hero">
          <Kanji char="手" draw className="sd-watermark md-mark" />
          <Link href="/models" className="hh-back">
            <span aria-hidden="true">←</span> All the 3D models
          </Link>
          <h1 className="md-h1 font-display">Go on, bend a finger.</h1>
          <p className="md-lede font-read">
            This is the hunter’s hand from Lantern District, a game I am
            building with a small team of AI agents. In a first-person game your
            hands are most of what you ever see of yourself, so this one had to
            be good. Take hold of a finger and pull.
          </p>
        </header>

        <HandLab perch={<Kiru pose="wave" />} />

        <section className="md-section" aria-labelledby="hh-can">
          <h2 id="hh-can" className="md-h2 font-display sd-brush-under">
            What it can do
          </h2>
          <p className="md-intro font-read">
            Every button here moves the hand on the stage, so you can check the
            words against it.
          </p>
          <ul className="hh-can" role="list">
            {CAN.map((c) => (
              <li key={c.title}>
                <h3>{c.title}</h3>
                <p className="font-read">{c.body}</p>
                <ShowMe ask={c.ask}>{c.show}</ShowMe>
              </li>
            ))}
          </ul>
        </section>

        <section className="md-section" aria-labelledby="hh-how">
          <h2 id="hh-how" className="md-h2 font-display sd-brush-under">
            How it was built
          </h2>
          <p className="md-intro font-read">
            It started with a question one evening: could we have hands with
            real fingers, that could make signs? The hands in the game then were
            two fists that never opened. Two and a half hours later I was
            watching a new hand close its fingers, and sending back notes.
            Getting it right took the rest of that night and all of the next
            day.
          </p>

          <ol className="hh-steps" role="list">
            <li className="hh-step">
              <div className="hh-step-words">
                <h3>Draw six, pick one</h3>
                <p className="font-read">
                  An agent wrote six descriptions and an AI image model drew
                  them. I picked the bare fingers and the prayer beads.
                </p>
                <p className="hh-when">About 20 cents for the six</p>
              </div>
              <figure className="hh-pic">
                <ul className="hh-six" role="list">
                  {DESIGNS.map((d) => (
                    <li key={d.file} data-pick={d.pick || undefined}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/models/hunter-hand/make/${d.file}.webp`}
                        alt={d.alt}
                        width={360}
                        height={580}
                        loading="lazy"
                        decoding="async"
                      />
                      {d.pick ? <b>My pick</b> : null}
                    </li>
                  ))}
                </ul>
              </figure>
            </li>

            <li className="hh-step">
              <div className="hh-step-words">
                <h3>Draw it again, open, from both sides</h3>
                <p className="font-read">
                  I asked for a man’s hand with a bigger forearm. The fingers
                  are drawn apart on purpose: a 3D tool can only build what it
                  can see, and it can’t see between two fingers that touch.
                </p>
              </div>
              <figure className="hh-pic">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/models/hunter-hand/make/drawing.webp"
                  alt="The chosen hand drawn twice, from the back and from the palm, fingers open."
                  width={900}
                  height={829}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </li>

            <li className="hh-step">
              <div className="hh-step-words">
                <h3>Turn the drawing into a shape</h3>
                <p className="font-read">
                  Tripo, an AI 3D tool, built the shell from the two drawings:{' '}
                  {num.format(HAND.rawTriangles)} triangles and the paint that
                  wraps them. It looked right and could do nothing. It had no
                  bones, so it was a statue of a hand.
                </p>
                <p className="hh-when">About 30 cents</p>
                <div className="hh-row">
                  <ShowMe ask={{ sign: 'open', look: 'shape' }}>
                    See the shape
                  </ShowMe>
                </div>
              </div>
              <figure className="hh-pic" data-cut>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/models/hunter-hand/make/shape.webp"
                  alt="The hand in bare clay with every triangle’s edge inked on it."
                  width={900}
                  height={720}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </li>

            <li className="hh-step">
              <div className="hh-step-words">
                <h3>Put twenty bones in it</h3>
                <p className="font-read">
                  An agent wrote a script for Blender, a free 3D program. It
                  finds the fingers, cuts them apart, places each joint where a
                  real hand has one, and decides which bones every patch of skin
                  follows. It also cuts the skin finer, to{' '}
                  {num.format(HAND.triangles)} triangles, so a knuckle has
                  something to bend with.
                </p>
                <p className="hh-when">Free</p>
                <div className="hh-row">
                  <ShowMe ask={{ sign: 'claw', look: 'bones' }}>
                    See the bones
                  </ShowMe>
                  <ShowMe ask={{ sign: 'open', look: 'map' }}>
                    See who moves what
                  </ShowMe>
                </div>
              </div>
              <figure className="hh-pic" data-cut>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/models/hunter-hand/make/bones.webp"
                  alt="The hand made see-through, with its twenty bones drawn inside it in red."
                  width={900}
                  height={720}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </li>

            <li className="hh-step">
              <div className="hh-step-words">
                <h3>Close it round the real thing</h3>
                <p className="font-read">
                  A pose made by eye looks fine until there is a sword in it. So
                  a script lays the game’s own sword across the palm and shuts
                  each finger one joint at a time, from the knuckle out, until
                  that part of the finger touches. Then the thumb. The bow and
                  the ledge were done the same way.
                </p>
                <div className="hh-row">
                  <ShowMe ask={{ hold: 'first' }}>The first try</ShowMe>
                  <ShowMe ask={{ hold: 'sword' }}>How it is now</ShowMe>
                </div>
              </div>
              <figure className="hh-pic" data-cut>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/models/hunter-hand/make/grip.webp"
                  alt="The hand closed round the red-wrapped hilt of the katana."
                  width={900}
                  height={720}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </li>
          </ol>
        </section>

        <section className="md-section" aria-labelledby="hh-rounds">
          <h2 id="hh-rounds" className="md-h2 font-display sd-brush-under">
            What I said, and what changed
          </h2>
          <p className="md-intro font-read">
            I didn’t sculpt it, rig it or write its code. I looked at it, played
            with it and said what was wrong. These are some of my notes, in my
            own words, and what the agents did about each.
          </p>
          <ol className="hh-rounds" role="list">
            {ROUNDS.map((r) => (
              <li key={r.said}>
                <p className="hh-said">“{r.said}”</p>
                <p className="hh-did font-read">{r.did}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="md-section" aria-labelledby="hh-numbers">
          <h2 id="hh-numbers" className="md-h2 font-display sd-brush-under">
            The numbers
          </h2>
          <dl className="md-facts hh-numbers">
            <div>
              <dt>Bones</dt>
              <dd>{HAND.bones}</dd>
            </div>
            <div>
              <dt>Triangles</dt>
              <dd>{num.format(HAND.triangles)}</dd>
            </div>
            <div>
              <dt>Signs</dt>
              <dd>{SIGNS.length}</dd>
            </div>
            <div>
              <dt>Download</dt>
              <dd>
                1.0<small> MB</small>
              </dd>
            </div>
            <div>
              <dt>Tool credits</dt>
              <dd>
                <small>about </small>$1.20
              </dd>
            </div>
          </dl>
          <p className="md-intro font-read">
            The $1.20 paid for 19 drawings and two shapes: this hand, and a
            woman’s to match it. It does not count Claude, or the hours. The
            agents are Claude; how I run them is on the{' '}
            <Link href="/about" className="hh-link">
              About page
            </Link>
            .
          </p>
        </section>

        <LearnCard />
      </div>
    </>
  );
}
