'use client';

import { useEffect, useRef } from 'react';

/**
 * The About page's one island (./page.tsx). Renders nothing. It marks the
 * stage live while it is on screen (its loops run only then) and walks once
 * through the four scenes, until the reader picks one. The page reads fine
 * without it: the picker is radio inputs and CSS.
 *
 * Under reduced motion nothing walks; the picker still works.
 */

const DWELL = 4200;

export default function AboutFX() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = anchor.current?.closest<HTMLElement>('.as-page');
    if (!page) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const undo: (() => void)[] = [];

    /* ── The stage ──────────────────────────────────────────────────── */
    const how = page.querySelector<HTMLElement>('.as-how');
    const stage = page.querySelector<HTMLElement>('.as-stage');
    const radios = [...page.querySelectorAll<HTMLInputElement>('.as-radio')];
    if (how && stage && radios.length) {
      let walking = !calm;
      let tick = 0;
      let steps = 0;
      let arrived = false;
      const stop = () => {
        walking = false;
        window.clearInterval(tick);
        how.removeAttribute('data-auto');
      };
      const step = () => {
        const i = radios.findIndex((r) => r.checked);
        radios[(i + 1) % radios.length].checked = true;
        // Once round, and it rests where it began.
        if (++steps >= radios.length) stop();
      };
      // The reader's own pick ends the walk (a script setting .checked
      // fires no change event, so only they can).
      how.addEventListener('change', stop);
      const io = new IntersectionObserver(
        ([e]) => {
          const on = e.isIntersecting;
          stage.toggleAttribute('data-live', on && !calm);
          // The first scene drew itself when the page loaded, long before
          // anyone scrolled here. Play it again the first time it is seen
          // (showing a scene is what starts its keyframes).
          if (on && !arrived && !calm) {
            arrived = true;
            const i = Math.max(
              0,
              radios.findIndex((r) => r.checked)
            );
            const scene = stage.children[i] as HTMLElement | undefined;
            if (scene) {
              scene.style.display = 'none';
              void scene.offsetWidth;
              scene.style.display = '';
            }
          }
          window.clearInterval(tick);
          if (!walking) return;
          how.toggleAttribute('data-auto', on);
          if (on) tick = window.setInterval(step, DWELL);
        },
        { threshold: 0.6 }
      );
      io.observe(stage);
      undo.push(() => {
        io.disconnect();
        window.clearInterval(tick);
        how.removeEventListener('change', stop);
      });
    }

    return () => {
      undo.forEach((fn) => fn());
    };
  }, []);

  return <span ref={anchor} hidden />;
}
