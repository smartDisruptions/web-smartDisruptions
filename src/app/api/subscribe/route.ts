import { createHmac } from 'node:crypto';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';

// Email capture — writes straight to the site's own Postgres database.
//
// The database is a free Neon project added through Vercel's Storage tab,
// which puts its connection string in DATABASE_URL. That variable lives only
// in Vercel's settings: nothing in this repo or in the browser can read the
// list. Neon scales to zero when idle and wakes on the next query, so it
// can't fall asleep for good the way the old setup did.
//
// History (2026-11-16): signups used to go through a Supabase edge function
// in the `samurai-kitchen-funnel` project. That project paused in late August
// 2026 and every signup failed from then on, with nobody noticing. If this
// endpoint can't reach its database it logs loudly and says so, rather than
// pretending.
//
// One list for everyone. `source` only records which page someone signed up
// from, so we can see which surface works.

const SOURCES = new Set([
  'site',
  'post',
  'home',
  'market-storm',
  'websites',
  'apps',
  'games',
  'about',
]);

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Durable per-IP limit, held in the database so it applies across every
// serverless instance. The database never sees the address itself, only a
// keyed one-way code made from it (ipCode below), and codes older than two
// hours are cleared on every signup. The privacy page says exactly that, so
// keep the two in step.
const PER_IP_PER_HOUR = 5;

// Busy hours are logged at 200 signups. Only a real flood is refused, at
// 1,000 an hour: high enough that locking real people out would take ~200
// separate IPv4 addresses or IPv6 /64s each maxing out the per-IP limit, low
// enough that a script can't bury the list. This is a deliberate trade-off
// (an automated review argued both sides): the real fix is confirmation
// emails, which arrive with sending, after which only unconfirmed signups
// should count toward this ceiling.
const BUSY_HOUR = 200;
const FLOOD_HOUR = 1000;

// First-layer per-IP limit, in memory, per serverless instance. Cheap, and it
// turns away a burst before it costs a database round trip.
const hits = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000;

function rateLimited(ip: string): boolean {
  if (hits.size > 10_000) hits.clear(); // unbounded-growth guard
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= PER_IP_PER_HOUR) return true;
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

// Only the site's own pages may call this endpoint. Browsers always send an
// Origin header on fetch POSTs, so requiring a match blocks drive-by pages
// from making their visitors' browsers hammer the form (which would defeat
// per-IP rate limits by distributing across many IPs).
function allowedOrigin(origin: string | null): boolean {
  if (!origin) return false;
  if (
    origin === 'https://smartdisruptions.com' ||
    origin === 'https://www.smartdisruptions.com' ||
    origin === 'https://smart-disruptions-web.vercel.app'
  ) {
    return true;
  }
  // This project's Vercel preview deployments. Both ends are pinned: the
  // project's name in front and the team's slug at the back, so another
  // Vercel account's web-smart-disruptions-anything.vercel.app doesn't pass.
  return (
    origin.startsWith('https://web-smart-disruptions-') &&
    origin.endsWith('-smartdisruptions-projects.vercel.app')
  );
}

// The unit the per-IP limit counts. One IPv6 connection usually owns a whole
// /64 (2^64 addresses), so counting single IPv6 addresses would let one
// visitor rotate past the limit for free; IPv6 is grouped by its /64 prefix.
// IPv4 stays whole, so people sharing an office or phone network aren't
// lumped together. An IPv4 address written in IPv6 form (::ffff:1.2.3.4) is
// treated as IPv4.
function limitKey(ip: string): string {
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mapped) return mapped[1];
  if (!ip.includes(':')) return ip;
  const [head, tail = ''] = ip.toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups = ip.includes('::')
    ? [...left, ...Array(8 - left.length - right.length).fill('0'), ...right]
    : left;
  return (
    groups
      .slice(0, 4)
      .map((g) => (g || '0').replace(/^0+(?=.)/, ''))
      .join(':') + '::/64'
  );
}

// A keyed one-way code for the visitor's IP, so the rate-limit table never
// holds the address itself. The key is the database's own connection string:
// it is already secret and server-only, and anyone holding it could read the
// list anyway. If it rotates, codes change and the limit simply starts over.
function ipCode(ip: string, key: string): string {
  return createHmac('sha256', key).update(ip).digest('base64url');
}

// The tables create themselves on the first signup an instance handles, so a
// fresh database needs no setup step. Every statement is idempotent.
let schemaReady: Promise<void> | null = null;

function ensureSchema(sql: NeonQueryFunction<false, false>): Promise<void> {
  schemaReady ??= (async () => {
    await sql`
      create table if not exists sd_subscribers (
        id bigint generated always as identity primary key,
        email text not null unique,
        source text not null default 'site',
        created_at timestamptz not null default now()
      )`;
    await sql`
      create table if not exists sd_subscribe_hits (
        id bigint generated always as identity primary key,
        ip text not null,
        ts timestamptz not null default now()
      )`;
    await sql`
      create index if not exists sd_subscribe_hits_ip_ts
        on sd_subscribe_hits (ip, ts)`;
  })().catch((err) => {
    schemaReady = null; // try again on the next request
    throw err;
  });
  return schemaReady;
}

const TOO_MANY = 'Too many attempts — try again later.';
const BROKEN = 'Something went wrong — try again in a minute.';
// Not a blip a minute will fix: the site isn't set up to take signups.
const PAUSED = 'Signups are paused right now. Please check back soon.';

export async function POST(request: Request) {
  if (!allowedOrigin(request.headers.get('origin'))) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  let body: { email?: unknown; source?: unknown; company?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  // Valid JSON that isn't an object (null, a number, a list) used to throw
  // below and come back as a 500.
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  // Honeypot: real people never see this field; bots fill it. Pretend success.
  if (body.company) {
    return NextResponse.json({ ok: true });
  }

  const email = (typeof body.email === 'string' ? body.email : '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 320) {
    return NextResponse.json(
      { error: 'That does not look like an email address.' },
      { status: 400 },
    );
  }

  const source =
    typeof body.source === 'string' && SOURCES.has(body.source) ? body.source : 'site';

  const ip = limitKey(
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown',
  );
  if (rateLimited(ip)) {
    return NextResponse.json({ error: TOO_MANY }, { status: 429 });
  }

  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('[subscribe] DATABASE_URL is not set — signups are failing');
    return NextResponse.json({ error: PAUSED }, { status: 503 });
  }

  try {
    const sql = neon(url);
    await ensureSchema(sql);
    const code = ipCode(ip, url);

    // One transaction. The advisory lock serialises signups from the same
    // address, so two requests fired at once can't both read "4 so far" and
    // both get in. The check, the hit and the signup are then one statement:
    // the subscriber row is only written if the hit was allowed. A repeat
    // signup succeeds quietly, so the form never reveals whether an address
    // is already on the list.
    const [, , [result]] = await sql.transaction([
      sql`delete from sd_subscribe_hits where ts < now() - interval '2 hours'`,
      sql`select pg_advisory_xact_lock(hashtext(${code}))`,
      sql`
        with gate as (
          select
            (select count(*) from sd_subscribe_hits
              where ip = ${code} and ts > now() - interval '1 hour')
              < ${PER_IP_PER_HOUR}
            and (select count(*) from sd_subscribers
              where created_at > now() - interval '1 hour')
              < ${FLOOD_HOUR} as ok
        ), hit as (
          insert into sd_subscribe_hits (ip)
          select ${code} from gate where ok
          returning 1
        ), joined as (
          insert into sd_subscribers (email, source)
          select ${email}, ${source} from hit
          on conflict (email) do nothing
          returning 1
        )
        select
          (select count(*) from hit)::int as allowed,
          (select count(*) from sd_subscribers
            where created_at > now() - interval '1 hour')::int as this_hour`,
    ]);

    if (result.allowed === 0) {
      return NextResponse.json({ error: TOO_MANY }, { status: 429 });
    }
    if (result.this_hour >= BUSY_HOUR) {
      console.warn(
        `[subscribe] ${result.this_hour} signups in the last hour — check for junk`,
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[subscribe] database error', err);
    return NextResponse.json({ error: BROKEN }, { status: 502 });
  }
}
