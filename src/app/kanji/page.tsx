import type { Metadata } from 'next';
import Link from 'next/link';
import Kanji from '@/components/brand/Kanji';
import Kiru from '@/components/kiru/Kiru';
import { KANA, KANJI } from '@/data/kanji';
import { shareMeta } from '@/lib/shareCard';
import './kanji.css';

const TITLE = 'Every kanji on the site — SmartDisruptions';
const DESCRIPTION = `All ${KANJI.length} brush characters on Smart Disruptions: what each one means and where you’ll find it.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/kanji' },
  ...shareMeta({ title: 'Every kanji on the site', description: DESCRIPTION, path: '/kanji' }),
};

/**
 * /kanji — every Japanese character the site draws, what it means and where
 * it is (Josh, 2026-12-03). The list is src/data/kanji.ts, most-used first.
 *
 * Every glyph here is the same baked brush path the pages use (no font
 * loads), so a character looks exactly as it does where it lives. The strip
 * under the title jumps to each card. Server-rendered, no script.
 *
 * Styles: ./kanji.css (kj-).
 */

const sorted = [...KANJI].sort((a, b) => b.places.length - a.places.length);

export default function KanjiPage() {
  return (
    <div className="kj-page">
      <header className="kj-hero">
        <Kanji char="書" draw className="sd-watermark kj-mark" />
        <p className="sd-kicker">Every character on the site</p>
        <h1 className="kj-h1 font-display">The kanji.</h1>
        <p className="kj-lead font-read">
          {KANJI.length} brush characters live on Smart Disruptions. Here’s
          what each one means and where you’ll find it.
        </p>
        <p className="kj-small">
          They’re decoration: the English is always on the page beside them.
          Readings are the common ones, in romaji.
        </p>
        <Kiru pose="peek" className="kj-kiru" />
      </header>

      <nav className="kj-strip" aria-label="Jump to a character">
        {sorted.map((k, i) => (
          <a key={k.char} href={`#k-${i}`} className="kj-jump" title={k.meaning}>
            <Kanji char={k.char} className="kj-jump-k" />
            <span className="sr-only">{k.meaning}</span>
          </a>
        ))}
      </nav>

      <ol role="list" className="kj-grid">
        {sorted.map((k, i) => (
          <li key={k.char} id={`k-${i}`} className="kj-card sd-card">
            <div className="kj-top">
              <Kanji char={k.char} className="kj-glyph" title={k.char} />
              <span className="kj-count">
                {k.places.length} {k.places.length === 1 ? 'place' : 'places'}
              </span>
            </div>
            <h2 className="kj-meaning font-display">{k.meaning}</h2>
            <p className="kj-reading">{k.reading}</p>
            {k.note ? <p className="kj-note">{k.note}</p> : null}
            <ul role="list" className="kj-places">
              {k.places.map((pl) => (
                <li key={pl.label}>
                  <Link href={pl.href}>{pl.label}</Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <section className="kj-kana" aria-labelledby="kj-kana-title">
        <h2 id="kj-kana-title" className="kj-h2 font-display">
          And two bits of kana.
        </h2>
        <div className="kj-kana-row">
          <div className="kj-card sd-card">
            <div className="kj-top">
              <Kanji char={KANA.ru.char} className="kj-glyph" title={KANA.ru.char} />
            </div>
            <p className="kj-reading">{KANA.ru.reading}</p>
            <p className="kj-note">{KANA.ru.meaning}</p>
            <ul role="list" className="kj-places">
              {KANA.ru.places.map((pl) => (
                <li key={pl.label}>
                  <Link href={pl.href}>{pl.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="kj-card sd-card">
            <p className="kj-name" lang="ja">
              {KANA.name.text}
            </p>
            <p className="kj-reading">{KANA.name.reading}</p>
            <p className="kj-note">{KANA.name.meaning}</p>
            <ul role="list" className="kj-places">
              {KANA.name.places.map((pl) => (
                <li key={pl.label}>
                  <Link href={pl.href}>{pl.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
