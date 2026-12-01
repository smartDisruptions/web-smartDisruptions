import Kiru from '@/components/kiru/Kiru';
import { Seal } from '@/components/brand/Kanji';
import RooftopRun from '@/components/arcade/RooftopRun';
import RooftopPoster from './Poster';

/**
 * Kiru's Rooftop Run, the cabinet you play on the page: its marquee, the
 * screen (a poster until Start is pressed; the game is a separate chunk the
 * press fetches) and the deck with the blurb and the keys.
 *
 * It was the Arcade's featured cabinet until 2026-11-17, when Tumbler took
 * that spot and this one moved to its own page, /games/rooftop-run, behind a
 * cabinet in the row like every other game (Josh's call).
 */
export default function RooftopCabinet() {
  return (
    <section id="rooftop-run" className="rr" aria-labelledby="rr-title" data-market="">
      <Kiru pose="game" className="rr-kiru" />
      <div className="rr-cab">
        <div className="rr-marquee">
          <Seal char="速" className="rr-seal" />
          <div>
            <p className="rr-kick">
              Free play<span className="rr-kick-more"> · plays right here</span>
            </p>
            <h1 id="rr-title" className="rr-title font-display arc-neon" data-tube="red">
              Kiru&apos;s Rooftop Run
            </h1>
          </div>
        </div>
        <div className="rr-bezel">
          <RooftopRun poster={<RooftopPoster />} helpId="rr-help" />
        </div>
        <div className="rr-deck">
          <p className="rr-blurb">
            Run Kiru across the rooftops of the town below. Each of the six levels has its own song and its own way
            to move: run, kite, roll, parasol, dragon and shadow step. Every level hides three secret scrolls.
            Classic is an endless run, and Practice mode lets you drop checkpoints.
          </p>
          <div className="rr-how-box">
            <h2 className="rr-kick">How to play</h2>
            <p id="rr-help" className="rr-keys rr-how">
              <span className="rr-kbd">
                <span>
                  Press <kbd>Space</kbd> or{' '}
                  <kbd>
                    <span aria-hidden="true">↑</span>
                    <span className="sr-only">Up arrow</span>
                  </kbd>{' '}
                  to jump.
                </span>
              </span>
              <span className="rr-touch">Tap the screen to jump.</span>
              <span>Hold it down to keep jumping, or to climb.</span>
              <span className="rr-kbd">
                <span>
                  Press <kbd>P</kbd> to pause, and <kbd>M</kbd> to turn the sound on or off.
                </span>
              </span>
              <span className="rr-kbd">
                <span>
                  In Practice mode, press <kbd>C</kbd> to drop a checkpoint, and <kbd>X</kbd> to remove the last one.
                </span>
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
