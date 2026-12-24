import type { Metadata } from 'next';
import Link from 'next/link';
import Kiru from '@/components/kiru/Kiru';
import LearnCard from '@/components/LearnCard';
import Kanji from '@/components/brand/Kanji';
import { shareMeta } from '@/lib/shareCard';
import { models, modelFile, totals } from '@/data/models';
import PlayRooms from '@/components/nav/PlayRooms';
import Viewer from './Viewer';
import './models.css';
import { metaDescription } from '@/lib/metaDescription';

const TITLE = '3D Models — SmartDisruptions';
const DESCRIPTION = `${totals.models} 3D models from a game I am building with a team of AI agents, on a turntable you can walk around. Play their moves, then take each one apart to see what a 3D model is made of, how the agents made these, and what each one cost.`;

export const metadata: Metadata = {
  title: TITLE,
  description: metaDescription(DESCRIPTION),
  alternates: { canonical: '/models' },
  ...shareMeta({ title: TITLE, description: DESCRIPTION, path: '/models' }),
};

/**
 * /models — the 3D models, on a stage you can walk around. 形 ("form", the
 * shape of a thing) is the page kanji, and Kiru sits on the stage to watch.
 *
 * One stage, one shelf. Pick a model, turn it, raise and lower the camera,
 * choose what it looks at, play its moves. The numbered tabs take it apart
 * (shape, paint, bones, moves) and say in plain words what each part is,
 * because the reader this page is for has never opened a 3D program.
 * Viewer.tsx is the page's one island and stage.ts is its engine; this file
 * is the static shell and the words under it.
 *
 * On a phone it is one of the Play tab's rooms, beside the Arcade and
 * Videos (PlayRooms). On a wide window the header names it (nav/nav.ts).
 *
 * The list lives in src/data/models.ts; the files in public/models/.
 * Styles: ./models.css (md-).
 */
const BASE = 'https://smartdisruptions.com';

const PIPE: { title: string; body: string; price: string }[] = [
  {
    title: 'Describe it, get a drawing',
    body: 'An agent writes the description and an AI image model draws it. For anything that matters I ask for six designs and keep one. A character needs two pictures, front and back, standing stiff with the arms out so nothing hides anything else.',
    price: 'About 3 cents a picture',
  },
  {
    title: 'Turn the drawing into a shape',
    body: 'An agent hands the pictures to Tripo, an AI 3D tool, which builds the shell of triangles and the paint that wraps it.',
    price: '$1.20 a character · 30 cents a prop',
  },
  {
    title: 'Give it a skeleton',
    body: 'The same tool finds the body inside the shape and puts 65 bones in it. Props skip this step.',
    price: '25 cents',
  },
  {
    title: 'Teach it to move',
    body: 'Stock moves (stand, walk, run, swing, fall) come with the skeleton. The acted ones, like a roar or a yawn, come from Mixamo, a library of moves recorded from real actors.',
    price: '10 cents a stock move · the library is free',
  },
  {
    title: 'Fix it, then put it in the game',
    body: 'Blender, a free 3D program, does the cutting and the repairs, run by scripts the agents write and not by hand. Then the game engine loads the file.',
    price: 'Free',
  },
];

const WORDS: { term: string; tab?: string; means: string }[] = [
  {
    term: 'Mesh',
    tab: 'tab 1, Shape',
    means: 'The shape: a hollow shell made of flat triangles.',
  },
  {
    term: 'Texture',
    tab: 'tab 2, Paint',
    means: 'The paint: one flat picture wrapped around the shell.',
  },
  {
    term: 'Rig',
    tab: 'tab 3, Bones',
    means:
      'The skeleton inside, plus a list of which bones each patch of the shell follows.',
  },
  {
    term: 'Animation',
    tab: 'tab 4, Moves',
    means: 'A recording of the bones moving. The shell comes along.',
  },
  {
    term: 'Game engine',
    means:
      'The program that draws all of it sixty times a second and decides what happens when you press a button. Mine is Godot, which is free.',
  },
  {
    term: 'Agent',
    means:
      'An AI that works on a job by itself: it plans, uses tools, writes code and checks it. I direct several; they did the steps above.',
  },
];

export default function ModelsPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: '3D models from Lantern District',
    itemListElement: models.map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': '3DModel',
        name: m.name,
        description: m.about,
        image: `${BASE}${modelFile(m, `thumb/${m.slug}.webp`)}`,
        encoding: {
          '@type': 'MediaObject',
          contentUrl: `${BASE}${modelFile(m, `${m.slug}.glb`)}`,
          encodingFormat: 'model/gltf-binary',
        },
        url: `${BASE}/models?model=${m.slug}`,
      },
    })),
  };

  return (
    <>
      <PlayRooms current="models" />
      <div className="md-page">
        {/* Static local data, JSON-encoded; < escaped so it can never close
            the script tag. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />

        <header className="md-hero">
          <Kanji char="形" draw className="sd-watermark md-mark" />
          <p className="sd-kicker">3D Models</p>
          <h1 className="md-h1 font-display">
            Pick one up and turn it around.
          </h1>
          <p className="md-lede font-read">
            {totals.models} models from Lantern District, a game I am building
            with a small team of AI agents. Turn them and play their moves. Then
            take each one apart to see how a 3D model works, and how the agents
            made these.
          </p>
        </header>

        <Viewer perch={<Kiru pose="sit" />} />

        <Link href="/models/hunter-hand" className="md-door">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/models/hunter-hand/make/grip.webp"
            alt=""
            width={900}
            height={720}
            loading="lazy"
            decoding="async"
          />
          <span>
            <strong className="font-display">The hunter’s hand</strong>
            <span className="font-read">
              The newest one, on a page of its own. Bend its fingers, hand it a
              sword, and see the notes it took to get right.
            </span>
            <em>
              Go and bend a finger <span aria-hidden="true">→</span>
            </em>
          </span>
        </Link>

        <section className="md-section" aria-labelledby="md-how">
          <h2 id="md-how" className="md-h2 font-display sd-brush-under">
            How these were made
          </h2>
          <p className="md-intro font-read">
            Every model here went through the same five steps. Each step is a
            job for an AI agent, with a written plan and the right tools. I set
            the direction and say yes. None of them was sculpted, painted or
            animated by hand.
          </p>
          <ol className="md-pipe" role="list">
            {PIPE.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p className="font-read">{step.body}</p>
                <p className="md-price">{step.price}</p>
              </li>
            ))}
          </ol>

          <div className="md-two">
            <div className="sd-sheet md-sheet">
              <h3>The agents built. I decided.</h3>
              <p className="font-read">
                <strong>My job:</strong> say what I wanted, pick from the
                options, play the game and give notes. Nothing went into the
                game without my word.
              </p>
              <p className="font-read">
                <strong>The agents’ job:</strong> the agents are Claude, the AI
                I build with. They wrote the descriptions, ran the image and 3D
                tools, wrote the Blender scripts and the game’s code, and fixed
                what I flagged. The image tool drew. The 3D tool built the
                shapes and the skeletons. Motion-capture actors performed the
                acted moves for Mixamo’s library, long before I borrowed them.
              </p>
              <p className="font-read">
                The {totals.models} models on this page cost about $15 in tool
                credits between them. That does not count Claude, or the hours.
              </p>
              <p className="font-read">
                How I run the agents is on the{' '}
                <Link href="/about">About page</Link>.
              </p>
            </div>

            <div className="sd-sheet md-sheet">
              <h3>The words, in plain English</h3>
              <dl className="md-words">
                {WORDS.map((w) => (
                  <div key={w.term}>
                    <dt>
                      {w.term}
                      {w.tab ? <small>{w.tab}</small> : null}
                    </dt>
                    <dd className="font-read">{w.means}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="md-section" aria-labelledby="md-wrong">
          <h2 id="md-wrong" className="md-h2 font-display sd-brush-under">
            What went wrong
          </h2>
          <p className="md-intro font-read">
            The five steps make it sound tidy. It took rounds: the agents build
            it, I play it and give notes, they build again. These are the things
            that did not work the first time.
          </p>
          <div className="sd-sheet md-sheet" style={{ marginTop: '1.5rem' }}>
            <ul className="md-wrong font-read" role="list">
              <li>
                <b>The first price was wrong.</b> I was told the first
                character’s shape would cost 30 cents. It cost $1.20.
              </li>
              <li>
                <b>One model arrived with no colour.</b> The Crow Tengu’s paint
                was a flat grey square. A script repainted it from the two
                drawings.
              </li>
              <li>
                <b>Borrowed moves faced the wrong way.</b> The 3D tool and the
                moves library disagree about which way is up and which way is
                forward. Left alone, a borrowed move plays with the oni lying
                flat, a quarter turn off.
              </li>
              <li>
                <b>Clubs were not held.</b> After playing, I said the small
                yokai’s clubs looked attached to their wrists. The grip was
                fixed in the game’s code.
              </li>
              <li>
                <b>Enemies stood like statues.</b> A model with a walk and an
                attack has nothing to do while it waits. Sixteen acted moves for
                waiting around (yawning, talking, warming hands) went in to fix
                it.
              </li>
            </ul>
          </div>
        </section>

        <LearnCard />
      </div>
    </>
  );
}
