'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const DIR = '/videos/not-yet';

/**
 * Three copies. film.mp4 is the full one (1080p, about 7 Mbps). phone.mp4 is
 * 720p at about 2.3 Mbps, for a small screen or a middling connection: sharp on
 * a phone, and it holds up when the games move fast. lite.mp4 (about 1 Mbps)
 * goes blocky there, so it is only for a data saver or a truly slow line.
 * Safari reports no connection, so there the screen's size decides.
 */
function source() {
  const net = (
    navigator as Navigator & {
      connection?: {
        saveData?: boolean;
        effectiveType?: string;
        downlink?: number;
      };
    }
  ).connection;
  if (net?.saveData || (net?.effectiveType ?? '4g') !== '4g')
    return `${DIR}/lite.mp4`;
  const middling = (net?.downlink ?? 10) < 8;
  const small = window.matchMedia('(max-width: 47.99rem)').matches;
  return `${DIR}/${middling || small ? 'phone.mp4' : 'film.mp4'}`;
}

/**
 * Not Yet, right under the hero (Josh, December 2026). The hero says "I run a
 * team of AI agents. Here's what we built."; this shows how: one typed
 * sentence, the agents build it, and it isn't done until he stops saying
 * "Not yet."
 *
 * It never plays on its own. The film needs its sound, and the reel and the
 * receipts marquee both came off this page for noise. Until someone presses
 * play the page fetches one still and no video.
 */
export default function HomeFilm() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  function play() {
    const el = video.current;
    if (!el) return;
    // Committed first, so the player is on screen to take the focus the
    // button is about to lose. play() has to run inside this tap.
    flushSync(() => setStarted(true));
    el.src = source();
    el.focus({ preventScroll: true });
    el.play().catch(() => {});
  }

  /** That copy failed: carry on from the same moment in the lightest one. */
  function lighter() {
    const el = video.current;
    if (!el?.src || el.src.endsWith('lite.mp4')) return;
    const at = el.currentTime;
    el.src = `${DIR}/lite.mp4`;
    el.currentTime = at;
    el.play().catch(() => {});
  }

  return (
    <section
      aria-labelledby="hm-film"
      className="mx-auto max-w-6xl px-5 pt-14 sm:px-6 sm:pt-20"
    >
      <p className="sd-kicker">How it gets made</p>
      <h2 id="hm-film" className="font-display mt-3 text-4xl sm:text-5xl">
        It starts with one sentence.
      </h2>
      <p className="font-read mt-4 max-w-2xl text-[1.08rem] leading-relaxed text-text-secondary">
        The agents build it. I keep saying &ldquo;Not yet&rdquo; until it&apos;s
        right.
      </p>
      <div className="hm-film sd-print">
        <video
          ref={video}
          controls
          playsInline
          preload="none"
          width={1280}
          height={720}
          tabIndex={started ? 0 : -1}
          aria-label="Not Yet, a video about how a game gets made, 1 minute 19 seconds"
          onError={lighter}
        >
          <track
            kind="captions"
            src={`${DIR}/captions.vtt`}
            srcLang="en"
            label="English"
          />
        </video>
        {!started && (
          <button type="button" className="hm-film-start" onClick={play}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a sized
              WebP pair; next/image would add a request hop for nothing. */}
            <img
              src={`${DIR}/thumb.webp`}
              srcSet={`${DIR}/thumb.webp 640w, ${DIR}/poster.webp 1280w`}
              sizes="(min-width: 72rem) 69rem, 100vw"
              width={1280}
              height={720}
              alt=""
              loading="lazy"
              decoding="async"
            />
            <span className="hm-film-label">
              <span className="hm-film-play" aria-hidden="true" />
              <span>
                Watch the video
                <span className="hm-film-time">1 min 19 s, with sound</span>
              </span>
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
