'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const DIR = '/videos/not-yet';

/**
 * The lighter copy (720p, about 1 Mbps) for a small screen or a slow or
 * data-saving connection, the full one for everything else. Safari reports no
 * connection, so there the screen's size decides.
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
  const slow =
    !!net &&
    (!!net.saveData ||
      (!!net.effectiveType && net.effectiveType !== '4g') ||
      (net.downlink ?? 10) < 5);
  const small = window.matchMedia('(max-width: 47.99rem)').matches;
  return `${DIR}/${slow || small ? 'lite.mp4' : 'film.mp4'}`;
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
        />
        {!started && (
          <button type="button" className="hm-film-start" onClick={play}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a sized
              WebP pair; next/image would add a request hop for nothing. */}
            <img
              src={`${DIR}/thumb.webp`}
              srcSet={`${DIR}/thumb.webp 640w, ${DIR}/poster.webp 1280w`}
              sizes="(min-width: 72rem) 69rem, (min-width: 40rem) 100vw, 60vw"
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
