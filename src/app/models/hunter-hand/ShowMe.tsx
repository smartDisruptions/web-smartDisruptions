'use client';

import type { ReactNode } from 'react';
import { ASK_EVENT, type Ask } from './hand-words';

/** A button in the page's words that makes the hand do the thing they say.
    The stage listens for the event (HandLab.tsx). */
export default function ShowMe({
  ask,
  children,
}: {
  ask: Ask;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className="md-chip hh-show"
      onClick={() =>
        window.dispatchEvent(new CustomEvent<Ask>(ASK_EVENT, { detail: ask }))
      }
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 5v14l11-7z" />
      </svg>
      {children}
    </button>
  );
}
