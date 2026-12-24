'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import {
  kindNames,
  modelBySlug,
  modelFile,
  models,
  type Model3D,
  type ModelKind,
} from '@/data/models';
import type { FocusName, Look, Stage, StageInfo } from './stage';

/**
 * The page's one island: the shelf of models, the stage, and everything you
 * can do to the model on it.
 *
 * The 3D engine (stage.ts, and three.js behind it) is fetched after the page
 * has painted, so the words and the pictures never wait for it. Until it
 * arrives, and if it can't start at all, the stage shows the model's picture.
 *
 * The sliders and the timeline are moved by the engine sixty times a second
 * while something is turning or playing, so they are written to directly
 * (refs) and never through React state.
 *
 * The model on the stage is in the address (?model=oni), so a link to this
 * page can point at one of them.
 */

type Step = 'game' | 'shape' | 'paint' | 'bones' | 'moves' | 'break';

const STEPS: { id: Step; label: string; n?: number }[] = [
  { id: 'game', label: 'In the game' },
  { id: 'shape', label: 'Shape', n: 1 },
  { id: 'paint', label: 'Paint', n: 2 },
  { id: 'bones', label: 'Bones', n: 3 },
  { id: 'moves', label: 'Moves', n: 4 },
  { id: 'break', label: 'Break it', n: 5 },
];

const LOOKS: Record<Step, [Look, boolean]> = {
  game: ['paint', false],
  shape: ['shape', false],
  paint: ['paint', false],
  bones: ['ghost', true],
  moves: ['ghost', true],
  break: ['paint', false],
};

const KINDS: ModelKind[] = ['character', 'weapon', 'prop'];
const SPEEDS = [1, 0.5, 0.25];
const num = new Intl.NumberFormat('en-US');

function caption(step: Step, m: Model3D): string {
  const tris = num.format(m.triangles);
  switch (step) {
    case 'game':
      return 'This is how it looks in the game. Drag to walk around it. Then work through the numbered tabs to take it apart.';
    case 'shape':
      return `Under the paint is a hollow shell made of ${tris} flat triangles. Nothing on it is truly curved: small triangles only look curved from a distance. More triangles make a smoother shape, and more work for the computer.`;
    case 'paint':
      return `The colour is one flat picture, ${num.format(m.paint)} pixels square, wrapped around the shell like the label on a tin. That is the picture in the corner. It looks scrambled because the shell was cut into small patches so it could lie flat.${m.skins ? ' Swap the picture and the same shape becomes a different character.' : ''}${m.surface ? ' Two more pictures, laid out the same way, say where it is bumpy and where it shines. Press “Colour only” to see it without them.' : ''}`;
    case 'bones':
      return m.bones
        ? `Inside is a skeleton of ${m.bones} bones. Nobody moves ${tris} triangles by hand. Each patch of the shell is tied to the bones nearest it, and follows them.`
        : 'This one has no skeleton, because nothing on it bends. A skeleton is only worth adding to something that has to move like a body.';
    case 'moves':
      return m.bones
        ? 'A move is a recording of bone angles over time, a little like sheet music. Pick one below and watch the bones drive the shell. Any character with the same skeleton can play the same recording.'
        : 'With no skeleton there is nothing to play. When this moves in the game, code moves the whole thing, turns it, or swaps it for something else.';
    case 'break':
      return `The whole one never really breaks. There is a second model, cut ahead of time into ${m.shards?.pieces} pieces, and the game swaps it in. Drag the slider to pull the pieces apart.`;
  }
}

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Viewer({ perch }: { perch?: ReactNode }) {
  const [slug, setSlug] = useState(models[0].slug);
  const model = modelBySlug(slug) ?? models[0];

  const [step, setStep] = useState<Step>('game');
  const [info, setInfo] = useState<StageInfo | null>(null);
  const [ready, setReady] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [tries, setTries] = useState(0);
  const [failed, setFailed] = useState<'webgl' | 'file' | null>(null);
  const [clip, setClip] = useState('idle');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [skin, setSkin] = useState(0);
  const [surface, setSurface] = useState(true);
  const [spin, setSpin] = useState(false);
  const [focus, setFocus] = useState<FocusName | null>('whole');
  const [broken, setBroken] = useState(0);
  const [touched, setTouched] = useState(false);

  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const stageBox = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const shelf = useRef<HTMLElement>(null);
  const [stuck, setStuck] = useState(false);
  const sheet = useRef<HTMLCanvasElement>(null);
  const turnIn = useRef<HTMLInputElement>(null);
  const heightIn = useRef<HTMLInputElement>(null);
  const focusIn = useRef<HTMLInputElement>(null);
  const zoomIn = useRef<HTMLInputElement>(null);
  const timeIn = useRef<HTMLInputElement>(null);
  const timeOut = useRef<HTMLSpanElement>(null);

  const loaded = ready === model.slug;
  const steps = useMemo(
    () => STEPS.filter((s) => s.id !== 'break' || model.shards),
    [model]
  );
  const groups = useMemo(
    () =>
      KINDS.map((kind) => ({
        kind,
        list: models.filter((m) => m.kind === kind),
      })),
    []
  );

  // ── Start the engine, once, after the page has painted ──────────────────
  const [engine, setEngine] = useState(0);
  useEffect(() => {
    let dead = false;
    let made: Stage | null = null;
    const start = async () => {
      try {
        const { Stage } = await import('./stage');
        if (dead || !canvas.current) return;
        // `say` is what a screen reader reads out in place of the bare number.
        const set = (el: HTMLInputElement | null, v: number, say: string) => {
          if (!el) return;
          if (document.activeElement !== el) el.value = String(v);
          if (el.getAttribute('aria-valuetext') !== say)
            el.setAttribute('aria-valuetext', say);
        };
        const share = (el: HTMLInputElement | null, v: number) => {
          const low = Number(el?.min ?? 0);
          const part = (v - low) / (Number(el?.max ?? 1) - low || 1);
          return `${Math.round(Math.min(1, Math.max(0, part)) * 100)} percent`;
        };
        made = new Stage(canvas.current, {
          onView: (v) => {
            const zoom = -v.distance;
            set(turnIn.current, v.turn, `${Math.round(v.turn)} degrees`);
            set(heightIn.current, v.height, share(heightIn.current, v.height));
            set(focusIn.current, v.focusY, share(focusIn.current, v.focusY));
            set(zoomIn.current, zoom, share(zoomIn.current, zoom));
          },
          onTime: (t, d) => {
            if (timeIn.current) {
              timeIn.current.max = String(d);
              set(
                timeIn.current,
                t,
                `${t.toFixed(1)} of ${d.toFixed(1)} seconds`
              );
            }
            if (timeOut.current)
              timeOut.current.textContent = `${t.toFixed(1)} of ${d.toFixed(1)} s`;
          },
          onGrab: () => {
            setSpin(false);
            setTouched(true);
          },
          onPick: () => setFocus(null),
        });
        stage.current = made;
        setEngine((n) => n + 1);
      } catch {
        if (!dead) setFailed('webgl');
      }
    };
    // After first paint: the words and pictures never wait for the engine.
    const later = window.setTimeout(() => void start(), 120);
    return () => {
      dead = true;
      window.clearTimeout(later);
      made?.dispose();
      stage.current = null;
    };
  }, []);

  // On a phone the stage pins under the top bar while the controls scroll
  // beneath it. A marker just above it says when it has reached the bar.
  useEffect(() => {
    const mark = pin.current;
    if (!mark) return;
    const io = new IntersectionObserver(
      ([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 120),
      { rootMargin: '-66px 0px 0px 0px' }
    );
    io.observe(mark);
    return () => io.disconnect();
  }, []);

  // ── The address names the model ─────────────────────────────────────────
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get('model');
    if (asked && modelBySlug(asked)) setSlug(asked);
    setSpin(!reducedMotion());
  }, []);

  const choose = useCallback((next: string) => {
    setSlug(next);
    const url = new URL(window.location.href);
    if (next === models[0].slug) url.searchParams.delete('model');
    else url.searchParams.set('model', next);
    window.history.replaceState(null, '', url);
    // On a phone the shelf is above the stage; bring the stage into view.
    const box = stageBox.current;
    if (box && box.getBoundingClientRect().top < 0)
      box.scrollIntoView({ block: 'start', behavior: 'auto' });
  }, []);

  // ── Put the chosen model on the stage ───────────────────────────────────
  useEffect(() => {
    const s = stage.current;
    if (!s) return;
    let dead = false;
    setProgress(0);
    setInfo(null);
    setSkin(0);
    setSurface(true);
    setBroken(0);
    setFocus('whole');
    setFailed((f) => (f === 'file' ? null : f));
    setStep((st) => (st === 'break' && !model.shards ? 'game' : st));
    s.load({
      url: modelFile(model, `${model.slug}.glb`),
      bytes: model.kb * 1024,
      float: model.float,
      gleam: model.gleam,
      string: model.string,
      onProgress: (p) => !dead && setProgress(p),
    })
      .then((got) => {
        if (dead) return;
        setInfo(got);
        setReady(model.slug);
        const first = model.clips?.[0]?.id;
        if (first) {
          setClip(first);
          setPlaying(!reducedMotion());
        } else setPlaying(false);
      })
      .catch((e: unknown) => {
        if (dead || (e as { stale?: boolean } | null)?.stale) return;
        setFailed('file');
      });
    return () => {
      dead = true;
    };
  }, [model, engine, tries]);

  // ── Keep the stage in step with the controls ────────────────────────────
  useEffect(() => {
    if (!loaded) return;
    const [look, bones] = LOOKS[step];
    stage.current?.setLook(look, bones);
  }, [step, loaded]);

  useEffect(() => {
    if (!loaded || !model.clips) return;
    stage.current?.setClip(clip, playing);
  }, [clip, playing, loaded, model]);

  useEffect(() => {
    stage.current?.setSpeed(speed);
  }, [speed, loaded]);

  useEffect(() => {
    stage.current?.setSpin(spin);
  }, [spin, engine]);

  useEffect(() => {
    if (!loaded || !model.skins) return;
    const file = model.skins[skin]?.file;
    let dead = false;
    stage.current
      ?.setSkin(file ? modelFile(model, `skin/${file}.webp`) : null)
      .then(() => !dead && drawSheet())
      .catch(() => {});
    return () => {
      dead = true;
    };
    // drawSheet reads refs only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skin, loaded, model]);

  useEffect(() => {
    if (!loaded || !model.surface) return;
    stage.current?.setSurface(surface || step !== 'paint');
  }, [surface, step, loaded, model]);

  useEffect(() => {
    if (!loaded || !model.shards) return;
    void stage.current?.setBreak(step === 'break' ? broken : 0, {
      url: modelFile(model, `${model.shards.file}.glb`),
      inner: model.shards.inner,
    });
  }, [broken, step, loaded, model]);

  // The paint, flat: copy the model's own picture into the corner card.
  const drawSheet = useCallback(() => {
    const c = sheet.current;
    const img = stage.current?.paintImage();
    if (!c || !img) return;
    const g = c.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
  }, []);
  useEffect(() => {
    if (step === 'paint' && loaded) drawSheet();
  }, [step, loaded, drawSheet]);

  const nudge = (way: number) => {
    const el = shelf.current;
    el?.scrollBy({
      left: way * el.clientWidth * 0.7,
      behavior: reducedMotion() ? 'auto' : 'smooth',
    });
  };
  // Keep the chosen tile in sight along the shelf (never scrolls the page).
  useEffect(() => {
    const el = shelf.current;
    const tile = el?.querySelector<HTMLElement>(`[data-slug="${model.slug}"]`);
    if (!el || !tile) return;
    const a = tile.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    if (a.left < b.left + 16 || a.right > b.right - 16)
      el.scrollBy({ left: a.left - b.left - b.width / 2 + a.width / 2 });
  }, [model]);

  const lookAt = (name: FocusName) => {
    setFocus(name);
    setSpin(false);
    stage.current?.focus(name);
  };

  const isChar = model.kind === 'character';
  const spots: [FocusName, string][] = isChar
    ? [
        ['whole', 'All of it'],
        ['top', 'Head'],
        ['hands', 'Hands'],
        ['bottom', 'Feet'],
      ]
    : [
        ['whole', 'All of it'],
        ['top', 'Top'],
        ['bottom', 'Base'],
      ];
  const top = info ? Math.max(2, info.height + 0.3) : 2.3;
  const thumb = modelFile(model, `thumb/${model.slug}.webp`);
  const movesFromLibrary = model.clips?.some((c) => c.from === 'mixamo');

  return (
    <section className="md-room" aria-label="The models">
      {/* ── The shelf ─────────────────────────────────────────────────── */}
      <div className="md-shelf-wrap">
        <button
          type="button"
          className="md-nudge"
          data-side="left"
          aria-label="Earlier models"
          onClick={() => nudge(-1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button
          type="button"
          className="md-nudge"
          data-side="right"
          aria-label="More models"
          onClick={() => nudge(1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
        <nav className="md-shelf" aria-label="Pick a model" ref={shelf}>
          {/* The hunter's hand has a page of its own: bending fingers, signs
              and grips are more than this stage does. So it is a link, first
              on the shelf, and wider than a tile so it doesn't read as one
              more thing to put on the stage. */}
          <div className="md-group">
            <h2 className="md-group-name">New</h2>
            <Link href="/models/hunter-hand" className="md-tile md-tile-page">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/models/hunter-hand/thumb.webp"
                alt=""
                width={280}
                height={280}
                decoding="async"
              />
              <span>
                <b>The hunter’s hand</b>
                <em>
                  Bend its fingers <i aria-hidden="true">→</i>
                </em>
              </span>
            </Link>
          </div>
          {groups.map(({ kind, list }) => (
            <div className="md-group" key={kind}>
              <h2 className="md-group-name">
                {kindNames[kind].many}
                <span>{list.length}</span>
              </h2>
              <ul className="md-row" role="list">
                {list.map((m) => (
                  <li key={m.slug}>
                    <button
                      type="button"
                      className="md-tile"
                      aria-pressed={m.slug === model.slug}
                      data-slug={m.slug}
                      onClick={() => {
                        // Picking the one that failed asks for it again.
                        if (failed === 'file' && m.slug === model.slug)
                          setTries((n) => n + 1);
                        choose(m.slug);
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={modelFile(m, `thumb/${m.slug}.webp`)}
                        alt=""
                        width={280}
                        height={280}
                        // Most of the shelf is scrolled off to the side, so
                        // its pictures wait until they come near (~115 KB).
                        loading="lazy"
                        decoding="async"
                      />
                      <span>{m.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="md-main">
        {/* ── The stage ───────────────────────────────────────────── */}
        <div className="md-pin" ref={pin} aria-hidden="true" />
        <div
          className="md-stage"
          ref={stageBox}
          data-loaded={loaded || undefined}
          data-step={step}
          data-stuck={stuck || undefined}
        >
          {perch ? <div className="md-perch">{perch}</div> : null}
          <div className="md-glow" aria-hidden="true" />
          <canvas
            ref={canvas}
            className="md-canvas"
            role="img"
            aria-label={`${model.name}, in 3D. Drag to turn it, or use the camera sliders below.`}
          />
          {!loaded ? (
            <div className="md-wait">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumb} alt="" width={280} height={280} />
              {failed ? (
                <div className="md-wait-note" role="alert">
                  {failed === 'webgl' ? (
                    'This browser could not start the 3D view. The picture, the drawing and the notes are all still here.'
                  ) : (
                    <>
                      That model did not load.
                      <button
                        type="button"
                        className="md-chip"
                        onClick={() => setTries((n) => n + 1)}
                      >
                        Try again
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div
                  className="md-bar"
                  role="progressbar"
                  aria-label={`Loading ${model.name}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress * 100)}
                >
                  <span style={{ scale: `${Math.max(0.04, progress)} 1` }} />
                </div>
              )}
            </div>
          ) : null}

          {loaded && !touched && step === 'game' ? (
            <p className="md-hint" aria-hidden="true">
              Drag to turn · pinch to zoom
              <span> · double-tap a spot to look at it</span>
            </p>
          ) : null}

          <div className="md-tools">
            <button
              type="button"
              className="md-tool"
              aria-pressed={spin}
              onClick={() => setSpin((s) => !s)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4h-4" />
              </svg>
              Spin
            </button>
            <button
              type="button"
              className="md-tool"
              onClick={() => {
                setFocus('whole');
                stage.current?.reset();
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
              </svg>
              Reset
            </button>
          </div>

          {step === 'paint' && loaded ? (
            <figure className="md-flat">
              <canvas ref={sheet} width={320} height={320} />
              <figcaption>The paint, laid flat</figcaption>
            </figure>
          ) : null}
        </div>

        <div className="md-controls">
          <header className="md-title" aria-live="polite">
            <p className="sd-kicker">
              {kindNames[model.kind].one} · Lantern District
            </p>
            <h2 className="md-name font-display">{model.name}</h2>
            <p className="md-role">{model.role}</p>
          </header>

          {/* ── Take it apart ───────────────────────────────────────── */}
          <div className="md-panel md-layers">
            <h3 className="md-label">Take it apart</h3>
            <div className="md-steps" role="group" aria-label="Take it apart">
              {steps.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="md-step"
                  aria-pressed={step === s.id}
                  onClick={() => {
                    setStep(s.id);
                    if (s.id === 'moves' && model.clips) setPlaying(true);
                    if (s.id === 'break') {
                      setSpin(false);
                      setBroken((b) => b || 0.55);
                    }
                  }}
                >
                  {s.n ? <b>{s.n}</b> : null}
                  {s.label}
                </button>
              ))}
            </div>
            <p className="md-caption font-read" aria-live="polite">
              {caption(step, model)}
            </p>
            {step === 'paint' && model.skins ? (
              <div className="md-chips" role="group" aria-label="Paint">
                {model.skins.map((sk, i) => (
                  <button
                    key={sk.label}
                    type="button"
                    className="md-chip"
                    aria-pressed={skin === i}
                    onClick={() => setSkin(i)}
                  >
                    {sk.label}
                  </button>
                ))}
              </div>
            ) : null}
            {step === 'paint' && model.surface ? (
              <div className="md-chips" role="group" aria-label="Surface">
                <button
                  type="button"
                  className="md-chip"
                  aria-pressed={surface}
                  onClick={() => setSurface(true)}
                >
                  Bumps and shine
                </button>
                <button
                  type="button"
                  className="md-chip"
                  aria-pressed={!surface}
                  onClick={() => setSurface(false)}
                >
                  Colour only
                </button>
              </div>
            ) : null}
            {step === 'break' && model.shards ? (
              <label className="md-slide">
                <span>Whole</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={broken}
                  onChange={(e) => setBroken(Number(e.target.value))}
                  aria-label="How far apart the pieces are"
                />
                <span>In pieces</span>
              </label>
            ) : null}
          </div>

          {/* ── Moves ───────────────────────────────────────────────── */}
          {model.clips ? (
            <div className="md-panel md-moves">
              <h3 className="md-label">
                Moves <span>{model.clips.length}</span>
              </h3>
              <div
                className="md-chips md-clips"
                role="group"
                aria-label="Moves"
              >
                {model.clips.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="md-chip"
                    data-from={c.from}
                    aria-pressed={clip === c.id}
                    onClick={() => {
                      setClip(c.id);
                      setPlaying(true);
                    }}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <div className="md-transport">
                <button
                  type="button"
                  className="md-play"
                  aria-label={playing ? 'Pause' : 'Play'}
                  onClick={() => setPlaying((p) => !p)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {playing ? (
                      <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
                    ) : (
                      <path d="M8 5v14l11-7z" />
                    )}
                  </svg>
                </button>
                <input
                  ref={timeIn}
                  className="md-time"
                  type="range"
                  min={0}
                  max={info?.clips[clip] ?? 1}
                  step={0.01}
                  defaultValue={0}
                  aria-label="Scrub through the move"
                  onPointerDown={() => setPlaying(false)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Tab' && e.key !== 'Shift') setPlaying(false);
                  }}
                  onInput={(e) =>
                    stage.current?.seek(Number(e.currentTarget.value))
                  }
                />
                <span className="md-clock" ref={timeOut}>
                  0.0 s
                </span>
                <button
                  type="button"
                  className="md-speed"
                  aria-label={`Speed: ${speed} times. Press to change.`}
                  onClick={() =>
                    setSpeed(
                      SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]
                    )
                  }
                >
                  {speed === 1 ? '1×' : speed === 0.5 ? '½×' : '¼×'}
                </button>
              </div>
              <p className="md-legend">
                <i data-from="tripo" /> A stock move that came with the
                skeleton.
                {movesFromLibrary ? (
                  <>
                    {' '}
                    <i data-from="mixamo" /> An acted move from a free library.
                  </>
                ) : null}
              </p>
            </div>
          ) : null}

          {/* ── Camera ──────────────────────────────────────────────── */}
          <div className="md-panel md-camera">
            <h3 className="md-label">Camera</h3>
            <div className="md-chips" role="group" aria-label="Look at">
              <span className="md-chips-lead">Look at</span>
              {spots.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className="md-chip"
                  aria-pressed={focus === id}
                  onClick={() => lookAt(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="md-sliders">
              <label className="md-slide">
                <span>Walk around</span>
                <input
                  ref={turnIn}
                  type="range"
                  min={-180}
                  max={180}
                  step={1}
                  defaultValue={24}
                  onInput={(e) => {
                    setSpin(false);
                    stage.current?.setTurn(Number(e.currentTarget.value));
                  }}
                />
              </label>
              <label className="md-slide">
                <span>Camera height</span>
                <input
                  ref={heightIn}
                  type="range"
                  min={0.04}
                  max={4.6}
                  step={0.01}
                  defaultValue={1.5}
                  onInput={(e) =>
                    stage.current?.setHeight(Number(e.currentTarget.value))
                  }
                />
              </label>
              <label className="md-slide">
                <span>Focus height</span>
                <input
                  ref={focusIn}
                  type="range"
                  min={0}
                  max={top}
                  step={0.01}
                  defaultValue={1}
                  onInput={(e) => {
                    setFocus(null);
                    stage.current?.setFocusY(Number(e.currentTarget.value));
                  }}
                />
              </label>
              <label className="md-slide">
                <span>Zoom</span>
                <input
                  ref={zoomIn}
                  type="range"
                  min={-11}
                  max={-0.55}
                  step={0.01}
                  defaultValue={-6}
                  onInput={(e) =>
                    stage.current?.setDistance(-Number(e.currentTarget.value))
                  }
                />
              </label>
            </div>
            <p className="md-legend">
              Camera height moves where you stand. Focus height moves what you
              look at. Double-tap any spot on the model to look straight at it.
            </p>
          </div>
        </div>
      </div>

      {/* ── The card: what it is and how it was made ────────────────── */}
      <article className="md-card sd-sheet">
        <div className="md-card-a">
          <h3 className="md-sub">What it is</h3>
          <p className="md-about font-read">{model.about}</p>

          <dl className="md-facts">
            <div>
              <dt>Triangles</dt>
              <dd>{num.format(model.triangles)}</dd>
            </div>
            <div>
              <dt>Bones</dt>
              <dd>{model.bones || 'None'}</dd>
            </div>
            <div>
              <dt>Paint</dt>
              <dd>
                {num.format(model.paint)}
                <small> px</small>
              </dd>
            </div>
            <div>
              <dt>Moves</dt>
              <dd>{model.clips?.length ?? 'None'}</dd>
            </div>
            <div>
              <dt>Download</dt>
              <dd>
                {model.kb >= 1000
                  ? (model.kb / 1024).toFixed(1)
                  : num.format(model.kb)}
                <small>{model.kb >= 1000 ? ' MB' : ' KB'}</small>
              </dd>
            </div>
          </dl>
          <p className="md-cost">
            <b>What it cost</b>
            {model.cost}
          </p>
          {model.next ? (
            <Link href={model.next.href} className="md-next">
              {model.next.line}
              <em>
                {model.next.go} <span aria-hidden="true">→</span>
              </em>
            </Link>
          ) : null}
        </div>

        <div className="md-card-b">
          <h3 className="md-sub">How this one was made</h3>
          <figure className="md-drawing">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={model.slug}
              src={modelFile(model, `drawing/${model.slug}.webp`)}
              alt={model.drawing}
              loading="lazy"
              decoding="async"
            />
            <figcaption>
              It started as this drawing, made by an AI image model from a
              description. The 3D shape was built from it.
            </figcaption>
          </figure>
          <ul className="md-made font-read">
            {model.made.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </article>
    </section>
  );
}
