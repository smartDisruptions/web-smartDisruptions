'use client';

import { lazy, Suspense, useEffect, useRef, useState } from 'react';

// The dialog (7 KB) and the index it fetches stay out of the page's own
// load. The dialog's code is fetched once the page is idle, so the first
// open doesn't wait on it: lazy-loaded at the moment of opening, the first
// open took 1.3–1.9 s even on a fast desktop, and keys typed in that gap were
// lost (audit, 2026-11-30). Once loaded it renders directly, never suspending.
type Dialog = typeof import('./PaletteDialog').default;
let loaded: Dialog | null = null;
const loadDialog = () =>
  import('./PaletteDialog').then((m) => {
    loaded = m.default;
    return m;
  });
const LazyDialog = lazy(loadDialog);

/**
 * ⌘K / Ctrl+K, "/" or the header's search button opens the command palette.
 * This shell is a few hundred bytes; everything else arrives on first use.
 */
export default function PaletteTrigger() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  // Each opening is a fresh dialog (empty query, first result selected).
  const [session, setSession] = useState(0);
  const openRef = useRef(false);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Warm the dialog's code when the browser has nothing else to do.
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => void loadDialog(), { timeout: 4000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(() => void loadDialog(), 2500);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const show = () => {
      if (!openRef.current) setSession((n) => n + 1);
      setMounted(true);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      const typing =
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (openRef.current) setOpen(false);
        else show();
      } else if (e.key === '/' && !typing) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('sd:palette', show);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('sd:palette', show);
    };
  }, []);

  if (!mounted) return null;
  const PaletteDialog = loaded ?? LazyDialog;
  return (
    <Suspense fallback={null}>
      <PaletteDialog key={session} open={open} onClose={() => setOpen(false)} />
    </Suspense>
  );
}
