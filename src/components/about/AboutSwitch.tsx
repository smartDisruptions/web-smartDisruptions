import Link from 'next/link';
import Kanji from '@/components/brand/Kanji';
import SwitchFX from './SwitchFX';
import './switch.css';

export type AboutSide = 'site' | 'person' | 'writing';

const SIDES = [
  { id: 'site', href: '/about', label: 'The site', kanji: '夢' },
  { id: 'person', href: '/about-me', label: 'The person', kanji: '私' },
  { id: 'writing', href: '/content', label: 'The writing', kanji: '書' },
] as const;

/**
 * The fusuma: About's three pages as sliding paper doors in a lacquer
 * frame. The door (washi, with its pull) stands over the page you are on;
 * tap another side and it slides across while the page follows. The site
 * (why it exists, /about) comes first and is where the About tab lands,
 * then the person, then the writing (Josh's call, December 2026; it was
 * two doors, the writing and the person, before that).
 *
 * Two real links in a nav, so a keyboard, a screen reader and a browser
 * without JavaScript all get the same switch. SwitchFX only adds the slide:
 * for the navigation a tap starts, the door and its labels carry
 * view-transition names, so the door glides across in one movement while
 * the page under it slides in the door's direction (the root layout maps
 * the nav-forward / nav-back types to sd-fwd / sd-back).
 *
 * Used at the top of /about, /about-me and /content. Styles: ./switch.css
 * (au-fsm-).
 */
export default function AboutSwitch({ current }: { current: AboutSide }) {
  const at = SIDES.findIndex((side) => side.id === current);
  return (
    <div className="au-fsm-wrap">
      <nav className="au-fsm" aria-label="About pages" data-on={current}>
        <span className="au-fsm-door" aria-hidden>
          <i className="au-fsm-pull au-fsm-pull-l" />
          <i className="au-fsm-pull au-fsm-pull-r" />
        </span>
        {SIDES.map((side, i) => {
          const here = side.id === current;
          return (
            <Link
              key={side.id}
              href={side.href}
              data-id={side.id}
              className="au-fsm-tab"
              aria-current={here ? 'page' : undefined}
              prefetch={here ? false : undefined}
              transitionTypes={
                here ? undefined : [i > at ? 'nav-forward' : 'nav-back']
              }
            >
              <Kanji char={side.kanji} className="au-fsm-k" />
              <span>{side.label}</span>
            </Link>
          );
        })}
        <SwitchFX />
      </nav>
    </div>
  );
}
