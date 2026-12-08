import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import Kiru from '@/components/kiru/Kiru';
import Kanji, { Seal } from '@/components/brand/Kanji';
import { shareMeta } from '@/lib/shareCard';
import './privacy.css';

const DESCRIPTION =
  'What this site collects (very little), what I do with it (send you guides, a newsletter and course news, if you asked for them), and how to be removed (just ask).';

export const metadata: Metadata = {
  title: 'Privacy — SmartDisruptions',
  description: DESCRIPTION,
  alternates: { canonical: '/privacy' },
  ...shareMeta({ title: 'Privacy', description: DESCRIPTION, path: '/privacy' }),
};

// Plain-language privacy page. Everything stated here must stay TRUE of the
// actual system — if the data handling changes, this page changes with it.
//
// Shadow Dojo: 秘 ("secret") is the page kanji, Kiru keeps it with a finger to
// his lips, and the policy sits on a sheet in the reading face. Styles:
// ./privacy.css (pv-*).

/** Line icons for the four section heads — same 24px grid as the site's set. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <span className="pv-ico" aria-hidden>
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
      >
        {children}
      </svg>
    </span>
  );
}

const MAIL = (
  <>
    <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
    <path d="m4.5 7.5 7.5 5.5 7.5-5.5" />
  </>
);
const SHIELD = (
  <>
    <path d="M12 3.5 19 6v5.2c0 4.3-2.9 7.6-7 9.3-4.1-1.7-7-5-7-9.3V6z" />
    <path d="m9 12 2.2 2.2L15.2 10" />
  </>
);
const STEPS = (
  <>
    <ellipse cx="8.2" cy="7.4" rx="2.5" ry="3.5" />
    <circle cx="8.6" cy="13.7" r="1.7" />
    <ellipse cx="15.8" cy="10.6" rx="2.5" ry="3.5" />
    <circle cx="15.4" cy="16.9" r="1.7" />
  </>
);
const SERVER = (
  <>
    <rect x="4" y="4" width="16" height="6.5" rx="2" />
    <rect x="4" y="13.5" width="16" height="6.5" rx="2" />
    <path d="M7.5 7.25h.01M7.5 16.75h.01M11 7.25h5M11 16.75h5" />
  </>
);

export default function PrivacyPage() {
  return (
    <div className="pv-page pb-6">
      <div className="pv-top">
        <header className="pv-hero">
          <Kanji char="秘" className="sd-watermark pv-mark" />
          <div className="relative">
            <p className="sd-kicker">What the site keeps</p>
            <div className="pv-title-row">
              <Kanji char="秘" draw className="pv-kanji" />
              <h1 className="pv-h1 font-display">Privacy</h1>
            </div>
            <p className="pv-updated">Last updated: December 8, 2026</p>
          </div>
          <div className="pv-ninja">
            <Kiru pose="shh" />
          </div>
        </header>
      </div>

      <article className="pv-sheet sd-sheet font-read">
        <p className="pv-intro">
          I keep this simple because the site is simple. Here is everything it
          collects and what happens to it.
        </p>

        <section className="pv-sec" aria-labelledby="pv-subscribe">
          <div className="pv-sec-head">
            <Icon>{MAIL}</Icon>
            <h2 id="pv-subscribe" className="font-display">
              If you subscribe
            </h2>
          </div>
          <div className="pv-sec-body">
            <p>
              I store the email address you give me, which page you signed up
              from, when, and which newsletters it has been sent. That&rsquo;s
              it. I use it to send you new guides, my newsletter now and then,
              and news of courses I put out. I never sell it. The only other
              company that sees it is Resend, the service that delivers the
              emails.
            </p>
            <p>
              Want out? Tap Unsubscribe at the bottom of any email I send, or
              reply &ldquo;unsubscribe&rdquo; to it, and your address is
              deleted. You can also ask me what I have
              stored about you — the honest answer will be &ldquo;your email
              address.&rdquo;
            </p>
          </div>
        </section>

        <section className="pv-sec" aria-labelledby="pv-spam">
          <div className="pv-sec-head">
            <Icon>{SHIELD}</Icon>
            <h2 id="pv-spam" className="font-display">
              Spam protection
            </h2>
          </div>
          <div className="pv-sec-body">
            <p>
              To stop bots from flooding the signup form, the site keeps a
              scrambled, one-way code made from the network address a signup
              came from — never the address itself. Codes older than two hours
              are deleted the next time anyone signs up.
            </p>
          </div>
        </section>

        <section className="pv-sec" aria-labelledby="pv-visiting">
          <div className="pv-sec-head">
            <Icon>{STEPS}</Icon>
            <h2 id="pv-visiting" className="font-display">
              Just visiting
            </h2>
          </div>
          <div className="pv-sec-body">
            <p>
              The site uses Vercel Analytics — aggregate, cookieless page counts
              so I can see which posts people read — and Vercel Speed
              Insights, which measures how fast each page loads (the timings,
              the page and the kind of connection). Neither uses cookies or
              identifies you, and there are no ad trackers here.
            </p>
            <p>
              Most of the games and apps save progress in your own browser, and
              nothing leaves your device. Three are different: Broom &amp; Blade keeps a household&rsquo;s
              board on a server so the whole family can share it; AI Diary
              sends your entries to the AI model you pick, through OpenRouter;
              and Samurai Kitchen sends your order to Square, which takes the
              payment.
            </p>
          </div>
        </section>

        <section className="pv-sec" aria-labelledby="pv-where">
          <div className="pv-sec-head">
            <Icon>{SERVER}</Icon>
            <h2 id="pv-where" className="font-display">
              Where it lives
            </h2>
          </div>
          <div className="pv-sec-body">
            <p>
              The site runs on Vercel; the subscriber list lives in a private
              database that only the site&rsquo;s own server can reach. Nothing
              in your browser can read it. I wrote up how I think about this
              —{' '}
              <Link href="/content/i-tried-to-break-my-friends-ai-site">
                security is kind of a thing here
              </Link>
              .
            </p>
          </div>
        </section>

        <div className="pv-sign">
          <p>If any of this changes, this page changes first.</p>
          <Seal char="秘" className="pv-seal" />
        </div>
      </article>
    </div>
  );
}
