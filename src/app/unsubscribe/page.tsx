import type { Metadata } from 'next';
import Kiru from '@/components/kiru/Kiru';
import Button from '@/components/ui/Button';
import { validToken } from '@/lib/newsletter';

// Where the Unsubscribe link at the bottom of every newsletter email lands.
// It asks first and only acts when the button is pressed, because mail
// scanners open every link in an email and must not unsubscribe anyone.
// The button posts to /api/unsubscribe, which deletes the address and sends
// the person back here with ?done=1.

export const metadata: Metadata = {
  title: 'Unsubscribe — SmartDisruptions',
  robots: { index: false, follow: false },
};

const CSS = `
.us-page{display:grid;place-items:center;padding:3rem 1rem 5rem}
.us-sheet{max-width:34rem;width:100%;padding:2.25rem 2rem 2.5rem;text-align:center}
.us-kiru{width:7.5rem;margin:0 auto 1rem}
.us-h1{font-size:clamp(1.6rem,5vw,2.1rem);line-height:1.15;margin:.4rem 0 .9rem}
.us-p{color:var(--sd-text-secondary,#4f5468);font-size:1.05rem;line-height:1.6;margin:0 0 1.4rem}
.us-email{color:var(--sd-text-primary,#15172b);font-weight:700;word-break:break-all}
`;

type Search = Promise<{ [key: string]: string | string[] | undefined }>;

function one(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v) ?? '';
}

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Search;
}) {
  const q = await searchParams;
  const email = one(q.e).trim().toLowerCase();
  const token = one(q.t);
  const key = process.env.DATABASE_URL;

  let state: 'ask' | 'done' | 'bad' | 'down';
  if (one(q.done)) state = 'done';
  else if (one(q.down)) state = 'down';
  else if (!key) state = email && token ? 'down' : 'bad';
  else state = email && token && validToken(email, token, key) ? 'ask' : 'bad';

  return (
    <div className="us-page">
      <style href="sd-unsubscribe" precedence="medium">
        {CSS}
      </style>
      <div className="us-sheet sd-sheet font-read">
        <div className="us-kiru">
          <Kiru pose={state === 'done' ? 'wave' : 'shh'} />
        </div>
        <p className="sd-kicker">The newsletter</p>

        {state === 'ask' && (
          <>
            <h1 className="us-h1 font-display">Unsubscribe?</h1>
            <p className="us-p">
              This takes <span className="us-email">{email}</span> off the Smart
              Disruptions list and deletes it. No more emails.
            </p>
            <form method="post" action="/api/unsubscribe">
              <input type="hidden" name="e" value={email} />
              <input type="hidden" name="t" value={token} />
              <Button size="lg">Unsubscribe me</Button>
            </form>
          </>
        )}

        {state === 'done' && (
          <>
            <h1 className="us-h1 font-display">You&rsquo;re off the list.</h1>
            <p className="us-p">
              Your address is deleted and you won&rsquo;t get another email.
              Thanks for reading.
            </p>
            <Button href="/" variant="secondary">
              Back to the site
            </Button>
          </>
        )}

        {state === 'bad' && (
          <>
            <h1 className="us-h1 font-display">
              That link doesn&rsquo;t work.
            </h1>
            <p className="us-p">
              Use the Unsubscribe link at the bottom of the newsletter email, or
              reply &ldquo;unsubscribe&rdquo; to it and I&rsquo;ll take you off
              by hand.
            </p>
          </>
        )}

        {state === 'down' && (
          <>
            <h1 className="us-h1 font-display">Something went wrong.</h1>
            <p className="us-p">
              Try the link again in a minute, or reply &ldquo;unsubscribe&rdquo;
              to the email and I&rsquo;ll take you off by hand.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
