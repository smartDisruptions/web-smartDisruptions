'use client';

import { useEffect, useRef } from 'react';

/**
 * The About page's one island (./page.tsx). Renders nothing; it adds three
 * things to markup the server already drew, each of which the page reads
 * fine without:
 *
 *  1. The cut. A swipe across a line of "It used to take" cuts it where the
 *     finger crossed; a tap, a click or the keyboard cuts it too. The cut is
 *     two custom properties (where the blade met each edge of the line) and
 *     aria-pressed; the halves and the stroke are CSS.
 *  2. Kiru's throw. Once, when the lines are on screen, his star flies
 *     across the first one and cuts it, so the reader sees what a line can
 *     do; then the hint hands over the second. The flight is one
 *     transform-only animation, measured from where he and the line really
 *     are, so it holds at any width.
 *  3. The stage. It marks the stage live while it is on screen (its loops
 *     run only then) and walks once through the four scenes, until the
 *     reader picks one.
 *
 * Under reduced motion nothing flies and nothing walks: the lines still cut
 * on a tap, and the picker still works (it is radio inputs and CSS).
 */

const DWELL = 4200;
const pressed = (el: Element) => el.getAttribute('aria-pressed') === 'true';

export default function AboutFX() {
  const anchor = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const page = anchor.current?.closest<HTMLElement>('.as-page');
    if (!page) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const undo: (() => void)[] = [];
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) =>
      timers.push(window.setTimeout(fn, ms));

    /* ── 1. The cut ─────────────────────────────────────────────────── */
    const box = page.querySelector<HTMLElement>('.as-cut');
    const list = page.querySelector<HTMLElement>('.as-olds');
    const words = [...page.querySelectorAll<HTMLElement>('.as-old')];

    /**
     * Cut a line where the blade met its left and right edges (yl, yr: % of
     * its height, top to bottom), drawn from the side the blade came from.
     */
    const cut = (
      el: HTMLElement,
      yl: number,
      yr: number,
      from = 'left',
      byHand = true
    ) => {
      if (!box || pressed(el)) return;
      const r = el.getBoundingClientRect();
      // Keep the blade on the letters: a cut that only grazes a corner
      // leaves a line that looks untouched.
      const mid = Math.min(68, Math.max(34, (yl + yr) / 2));
      const half = Math.min(34, Math.max(-34, (yr - yl) / 2));
      const l = mid - half;
      const rr = mid + half;
      const angle =
        (Math.atan2(((rr - l) / 100) * r.height, r.width) * 180) / Math.PI;
      el.style.setProperty('--yl', `${l.toFixed(1)}%`);
      el.style.setProperty('--yr', `${rr.toFixed(1)}%`);
      el.style.setProperty('--mid', `${mid.toFixed(1)}%`);
      el.style.setProperty('--ang', `${angle.toFixed(2)}deg`);
      el.style.setProperty('--from', from);
      el.setAttribute('aria-pressed', 'true');
      // A phone only buzzes for a touch, so Kiru's own cut stays quiet.
      if (byHand) navigator.vibrate?.(10);
      if (words.every(pressed)) {
        box.removeAttribute('data-turn');
        box.setAttribute('data-done', '');
      }
    };

    if (box && list && words.length) {
      // A tap, a click, Enter or Space: a clean diagonal, a different one
      // for each line.
      const onClick = (e: MouseEvent) => {
        const el = (e.target as Element | null)?.closest<HTMLElement>(
          '.as-old'
        );
        if (!el) return;
        const i = words.indexOf(el);
        if (i % 2 === 0) cut(el, 66, 36);
        else cut(el, 38, 64, 'right');
      };

      // A swipe: the line from where the pointer went down to where it is
      // now. Once that line has crossed 40% of a word's width, it is cut
      // along it.
      let start: { x: number; y: number; id: number } | null = null;
      const onDown = (e: PointerEvent) => {
        start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      };
      const onMove = (e: PointerEvent) => {
        if (!start || e.pointerId !== start.id) return;
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        if (Math.abs(dx) < 24) return;
        const slope = dy / dx;
        const lo = Math.min(start.x, e.clientX);
        const hi = Math.max(start.x, e.clientX);
        for (const el of words) {
          if (pressed(el)) continue;
          const r = el.getBoundingClientRect();
          const over = Math.min(hi, r.right) - Math.max(lo, r.left);
          if (over < r.width * 0.4) continue;
          const at = (x: number) => start!.y + slope * (x - start!.x);
          const yMid = at((Math.max(lo, r.left) + Math.min(hi, r.right)) / 2);
          if (yMid < r.top - 8 || yMid > r.bottom + 8) continue;
          cut(
            el,
            ((at(r.left) - r.top) / r.height) * 100,
            ((at(r.right) - r.top) / r.height) * 100,
            dx > 0 ? 'left' : 'right'
          );
        }
      };
      const onUp = () => {
        start = null;
      };
      list.addEventListener('click', onClick);
      box.addEventListener('pointerdown', onDown);
      box.addEventListener('pointermove', onMove);
      box.addEventListener('pointerup', onUp);
      box.addEventListener('pointercancel', onUp);
      undo.push(() => {
        list.removeEventListener('click', onClick);
        box.removeEventListener('pointerdown', onDown);
        box.removeEventListener('pointermove', onMove);
        box.removeEventListener('pointerup', onUp);
        box.removeEventListener('pointercancel', onUp);
      });

      /* ── 2. Kiru's throw ──────────────────────────────────────────── */
      const star = box.querySelector<SVGSVGElement>('.as-star');
      const thrower = box.querySelector<SVGSVGElement>('.as-thrower');
      const handOver = () => {
        if (!words.every(pressed)) box.setAttribute('data-turn', '');
      };
      const throwStar = () => {
        const first = words[0];
        if (pressed(first)) return handOver();
        if (calm || !star || !thrower || !star.animate) return handOver();
        const b = box.getBoundingClientRect();
        const k = thrower.getBoundingClientRect();
        const w = first.getBoundingClientRect();
        // His star sits at (250, 112) of a 280 × 240 box, and he is flipped.
        const p0 = {
          x: k.left + (k.width * 30) / 280,
          y: k.top + (k.height * 112) / 240,
        };
        // Into the line just past its last letter, out past its first.
        const p1 = { x: w.right + 14, y: w.top + w.height * 0.4 };
        const p2 = { x: w.left - 70, y: w.top + w.height * 0.62 };
        const at = (p: { x: number; y: number }, turn: number) =>
          `translate(${(p.x - b.left).toFixed(1)}px, ${(p.y - b.top).toFixed(1)}px) rotate(${turn}deg)`;
        box.setAttribute('data-thrown', '');
        const flight = star.animate(
          [
            { transform: at(p0, 0), opacity: 1, easing: 'ease-in' },
            {
              transform: at(p1, -260),
              opacity: 1,
              offset: 0.26,
              easing: 'linear',
            },
            { transform: at(p2, -1100), opacity: 1, offset: 0.9 },
            { transform: at({ x: p2.x - 40, y: p2.y + 6 }, -1300), opacity: 0 },
          ],
          { duration: 760, fill: 'both' }
        );
        // The blade is in the middle of the line a little over halfway.
        later(() => {
          const y = (x: number) =>
            p1.y + ((p2.y - p1.y) * (x - p1.x)) / (p2.x - p1.x);
          cut(
            first,
            ((y(w.left) - w.top) / w.height) * 100,
            ((y(w.right) - w.top) / w.height) * 100,
            'right',
            false
          );
        }, 420);
        later(handOver, 900);
        later(() => box.removeAttribute('data-thrown'), 1500);
        undo.push(() => flight.cancel());
      };
      const seen = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          seen.disconnect();
          later(throwStar, 550);
        },
        // Well inside the screen, clear of the top bar and the tab bar, so
        // the throw happens where the reader is looking.
        { threshold: 0.9, rootMargin: '-72px 0px -140px 0px' }
      );
      seen.observe(list);
      undo.push(() => seen.disconnect());
    }

    /* ── 3. The stage ───────────────────────────────────────────────── */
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
      timers.forEach((t) => window.clearTimeout(t));
      undo.forEach((fn) => fn());
    };
  }, []);

  return <span ref={anchor} hidden />;
}
