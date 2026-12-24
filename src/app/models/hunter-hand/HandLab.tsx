'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  ASK_EVENT,
  DIGITS,
  DIGIT_NAMES,
  FIRST_TRY,
  HAND,
  HOLDS,
  LOOKS,
  SIGNS,
  type Ask,
  type HandLook,
  type HoldId,
} from './hand-words';
import type { HandStage } from './hand-stage';

/**
 * The page's one big island: the hand on its stage, and everything you can
 * ask of it. The engine (hand-stage.ts, and three.js behind it) is fetched
 * after the page has painted; until it arrives, and if it can't start, the
 * stage shows a picture.
 *
 * The engine owns the pose. A finger bent on the model writes straight to
 * the sliders (refs), sixty times a second, without going through React.
 *
 * What is on the stage can be in the address (?sign=fist, ?hold=sword,
 * ?look=bones), so a link can point at one of them.
 */

const POSTER = '/models/hunter-hand/poster.webp';
const TOUR_MS = 1900;
const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const WRIST = [
  { name: 'Bend', min: -30, max: 60 },
  { name: 'Tilt', min: -22, max: 22 },
  { name: 'Roll', min: -80, max: 80 },
];

/** How far each finger is closed when the page opens, thumb first. */
const REST = [0.15, 0.2, 0.25, 0.3, 0.3];

/** What a screen reader reads out for a slider, in place of a bare number. */
const sayValue = (el: HTMLInputElement | null, say: string) =>
  el?.setAttribute('aria-valuetext', say);

export default function HandLab({ perch }: { perch?: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const stage = useRef<HandStage | null>(null);
  const curlIn = useRef<(HTMLInputElement | null)[]>([]);
  const spreadIn = useRef<HTMLInputElement>(null);
  const wristIn = useRef<(HTMLInputElement | null)[]>([]);
  const curl = useRef(REST);
  const wrist = useRef([0, 0, 0]);

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState<'webgl' | 'file' | null>(null);
  const [tries, setTries] = useState(0);
  const [progress, setProgress] = useState(0);
  const [touched, setTouched] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [sign, setSign] = useState<string | null>('relaxed');
  const [hold, setHold] = useState<HoldId | null>(null);
  const [look, setLook] = useState<HandLook>('game');
  const [mirror, setMirror] = useState(false);
  const [spin, setSpin] = useState(false);
  const [tour, setTour] = useState(false);

  const writeWrist = (w: number[]) => {
    wrist.current = w.slice();
    w.forEach((v, i) => {
      const el = wristIn.current[i];
      if (el) el.value = String(v);
      sayValue(el, `${Math.round(v)} degrees`);
    });
  };
  const writeCurl = (c: number[]) => {
    curl.current = c.slice();
    c.forEach((v, i) => {
      const el = curlIn.current[i];
      if (el) el.value = String(v);
      sayValue(el, `${Math.round(v * 100)} percent closed`);
    });
  };
  const writeSpread = (deg: number) => {
    if (spreadIn.current) spreadIn.current.value = String(deg);
    sayValue(spreadIn.current, `${deg} degrees`);
  };

  const showSign = useCallback((id: string) => {
    const got = stage.current?.sign(id);
    setSign(id);
    setHold(null);
    if (!got) return;
    writeCurl(got.curl);
    writeWrist(got.wrist);
    writeSpread(got.spread);
  }, []);

  const showHold = useCallback(
    (id: HoldId | null) => {
      setTour(false);
      if (!id) return showSign('relaxed');
      setHold(id);
      setSign(null);
      writeWrist([0, 0, 0]);
      stage.current?.hold(id).catch(() => {
        // The sword or the bow did not arrive: back to the empty hand.
        setHold((now) => (now === id ? null : now));
        setSign((now) => now ?? 'relaxed');
      });
    },
    [showSign]
  );

  // ── The engine ──────────────────────────────────────────────────────────
  useEffect(() => {
    let dead = false;
    let made: HandStage | null = null;
    setFailed(null);
    setProgress(0);
    const start = async () => {
      try {
        const { HandStage } = await import('./hand-stage');
        if (dead || !canvas.current) return;
        made = new HandStage(canvas.current, {
          onCurl: (c) => {
            writeCurl(c);
            setSign(null);
          },
          onTouch: () => {
            setTouched(true);
            setTour(false);
            setSpin(false);
          },
        });
        stage.current = made;
        await made.load(
          HAND.file,
          HAND.kb * 1024,
          (p) => !dead && setProgress(p)
        );
        if (dead) return;
        setReady(true);
        const q = new URLSearchParams(window.location.search);
        const h = q.get('hold');
        const s = q.get('sign');
        const l = q.get('look');
        if (LOOKS.some((x) => x.id === l)) setLook(l as HandLook);
        if (h === 'first' || HOLDS.some((x) => x.id === h))
          showHold(h as HoldId);
        else if (SIGNS.some((x) => x.id === s)) showSign(s!);
        else made.playRipple();
      } catch (e) {
        console.error(e);
        if (!dead) setFailed(made ? 'file' : 'webgl');
      }
    };
    // After the first paint, so the words never wait for it.
    const t = setTimeout(start, 60);
    return () => {
      dead = true;
      clearTimeout(t);
      made?.dispose();
      stage.current = null;
    };
  }, [showHold, showSign, tries]);

  useEffect(() => stage.current?.setLook(look), [look, ready]);
  useEffect(() => stage.current?.setSpin(spin), [spin, ready]);
  useEffect(() => stage.current?.setMirror(mirror), [mirror, ready]);

  // Every sign in turn. It stops when anything is touched.
  useEffect(() => {
    if (!tour || !ready) return;
    let i = SIGNS.findIndex((s) => s.id === 'relaxed');
    const next = () => {
      i = (i + 1) % SIGNS.length;
      showSign(SIGNS[i].id);
    };
    next();
    const t = setInterval(next, TOUR_MS);
    return () => clearInterval(t);
  }, [tour, ready, showSign]);

  // ── "Show me", from the words further down ──────────────────────────────
  useEffect(() => {
    const on = (e: Event) => {
      const ask = (e as CustomEvent<Ask>).detail;
      setTouched(true);
      setTour(!!ask.tour);
      setLook(ask.look ?? 'game');
      setMirror(!!ask.mirror);
      if (ask.hold) showHold(ask.hold);
      else if (ask.sign) showSign(ask.sign);
      if (ask.curl) {
        stage.current?.setCurl(ask.curl);
        writeCurl(ask.curl);
        setSign(null);
        setHold(null);
      }
      if (ask.wrist) {
        const w = ask.wrist;
        // After the grip has closed, so the bend is seen and not just found.
        setTimeout(
          () => {
            writeWrist(w);
            stage.current?.setWrist(w);
          },
          ask.hold ? 1100 : 0
        );
      }
      document.getElementById('hand')?.scrollIntoView({
        block: 'start',
        behavior: reducedMotion() ? 'auto' : 'smooth',
      });
    };
    window.addEventListener(ASK_EVENT, on);
    return () => window.removeEventListener(ASK_EVENT, on);
  }, [showHold, showSign]);

  // On a phone the stage pins under the top bar; the bar's own hiding moves it.
  useEffect(() => {
    const mark = pin.current;
    if (!mark) return;
    const io = new IntersectionObserver(
      ([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 80),
      { rootMargin: '-66px 0px 0px 0px' }
    );
    io.observe(mark);
    return () => io.disconnect();
  }, []);

  const bendAll = () => {
    const c = curlIn.current.map((el) => Number(el?.value ?? 0));
    writeCurl(c);
    stage.current?.setCurl(c);
    setSign(null);
    setHold(null);
    setTour(false);
  };
  const turnWrist = () => {
    const w = wristIn.current.map((el) => Number(el?.value ?? 0));
    writeWrist(w);
    stage.current?.setWrist(w);
    setTour(false);
  };

  const shownSign = SIGNS.find((s) => s.id === sign);
  const shownHold = HOLDS.find(
    (h) => h.id === (hold === 'first' ? 'sword' : hold)
  );
  const name = shownHold?.name ?? shownSign?.name ?? 'Your own pose';
  const say =
    hold === 'first'
      ? FIRST_TRY
      : (shownHold?.say ??
        shownSign?.say ??
        'You made this one. Tap a finger to open or close it.');
  const lookNow = LOOKS.find((l) => l.id === look)!;

  return (
    <section className="hh-lab" id="hand" aria-label="The hand">
      <div className="md-main">
        <div className="md-pin" ref={pin} aria-hidden="true" />
        <div
          className="md-stage hh-stage"
          ref={box}
          data-stuck={stuck || undefined}
        >
          {perch ? <div className="md-perch">{perch}</div> : null}
          <div className="md-glow" aria-hidden="true" />
          <canvas
            ref={canvas}
            className="md-canvas hh-canvas"
            role="img"
            aria-label="The hunter’s hand, in 3D. Drag a finger to bend it, or drag anywhere else to turn the hand. The buttons and sliders beside it do the same things."
          />
          {!ready ? (
            <div className="md-wait hh-wait">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={POSTER} alt="" width={800} height={800} />
              {failed ? (
                <div className="md-wait-note" role="alert">
                  {failed === 'webgl' ? (
                    'This browser could not start the 3D view. The drawings and the story below are all still here.'
                  ) : (
                    <>
                      The hand did not load.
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
                  aria-label="Loading the hand"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress * 100)}
                >
                  <span style={{ scale: `${Math.max(0.04, progress)} 1` }} />
                </div>
              )}
            </div>
          ) : null}
          {ready && !touched ? (
            <p className="md-hint hh-hint" aria-hidden="true">
              Drag a finger to bend it · drag anywhere else to turn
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
                setSpin(false);
                stage.current?.reset();
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
              </svg>
              Reset
            </button>
            <button
              type="button"
              className="md-tool"
              aria-pressed={mirror}
              onClick={() => setMirror((m) => !m)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 4v16M8 8l-4 4 4 4M16 8l4 4-4 4" />
              </svg>
              Mirror
            </button>
          </div>
        </div>

        <div className="md-controls">
          <header className="md-title hh-now" aria-live="polite">
            <h2 className="md-name font-display">{name}</h2>
            <p className="md-role">{say}</p>
          </header>

          <div className="md-panel">
            <h3 className="md-label">
              Signs <span>{SIGNS.length}</span>
            </h3>
            <div className="md-chips" role="group" aria-label="Signs">
              <button
                type="button"
                className="md-chip hh-tour"
                aria-pressed={tour}
                onClick={() => {
                  setTouched(true);
                  setTour((t) => !t);
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d={tour ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M8 5v14l11-7z'}
                  />
                </svg>
                {tour ? 'Stop' : 'Play them all'}
              </button>
              {SIGNS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="md-chip"
                  aria-pressed={sign === s.id}
                  onClick={() => {
                    setTour(false);
                    showSign(s.id);
                  }}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="md-panel">
            <h3 className="md-label">Give it something to hold</h3>
            <div
              className="md-chips"
              role="group"
              aria-label="Give it something to hold"
            >
              {HOLDS.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className="md-chip"
                  aria-pressed={shownHold?.id === h.id}
                  onClick={() => showHold(h.id)}
                >
                  {h.name}
                </button>
              ))}
              <button
                type="button"
                className="md-chip"
                aria-pressed={!hold}
                onClick={() => hold && showHold(null)}
              >
                Nothing
              </button>
            </div>
            {hold === 'sword' || hold === 'first' ? (
              <div className="md-chips" role="group" aria-label="Which fit">
                <span className="md-chips-lead">The fit</span>
                <button
                  type="button"
                  className="md-chip"
                  aria-pressed={hold === 'first'}
                  onClick={() => showHold('first')}
                >
                  First try
                </button>
                <button
                  type="button"
                  className="md-chip"
                  aria-pressed={hold === 'sword'}
                  onClick={() => showHold('sword')}
                >
                  In the game
                </button>
              </div>
            ) : null}
          </div>

          <div className="md-panel">
            <h3 className="md-label">Look inside</h3>
            <div className="md-chips" role="group" aria-label="Look inside">
              {LOOKS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className="md-chip"
                  aria-pressed={look === l.id}
                  onClick={() => setLook(l.id)}
                >
                  {l.name}
                </button>
              ))}
            </div>
            <p className="hh-look font-read" aria-live="polite">
              {lookNow.say}
            </p>
          </div>

          <div className="md-panel">
            <h3 className="md-label">Bend it yourself</h3>
            <div className="hh-sliders">
              {DIGITS.map((d, i) => (
                <label className="md-slide" key={d}>
                  <span>{DIGIT_NAMES[d]}</span>
                  <input
                    ref={(el) => {
                      curlIn.current[i] = el;
                    }}
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    defaultValue={REST[i]}
                    aria-valuetext={`${Math.round(REST[i] * 100)} percent closed`}
                    onInput={bendAll}
                  />
                </label>
              ))}
              <label className="md-slide">
                <span>Spread</span>
                <input
                  ref={spreadIn}
                  type="range"
                  min={-5}
                  max={16}
                  step={0.5}
                  defaultValue={0}
                  aria-valuetext="0 degrees"
                  onInput={(e) => {
                    const deg = Number(e.currentTarget.value);
                    bendAll();
                    writeSpread(deg);
                    stage.current?.setSpread(deg);
                  }}
                />
              </label>
            </div>
            <h3 className="md-label hh-wrist">Wrist</h3>
            <div className="hh-sliders">
              {WRIST.map((w, i) => (
                <label className="md-slide" key={w.name}>
                  <span>{w.name}</span>
                  <input
                    ref={(el) => {
                      wristIn.current[i] = el;
                    }}
                    type="range"
                    min={w.min}
                    max={w.max}
                    step={1}
                    defaultValue={0}
                    aria-valuetext="0 degrees"
                    onInput={turnWrist}
                  />
                </label>
              ))}
            </div>
            <p className="md-legend">
              The wrist works while he is holding something, too: the grip stays
              put and the forearm moves.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
