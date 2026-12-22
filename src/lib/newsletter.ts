import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NeonQueryFunction } from '@neondatabase/serverless';

// Shared by the unsubscribe page, its API route and scripts/send-newsletter.mjs.
//
// Every newsletter email carries its own unsubscribe link. The link holds the
// address and a keyed code made from it, so only someone who got that email
// can take that address off the list. The key is the database's connection
// string, the same secret the signup route keys its rate-limit codes with: it
// is server-only, and anyone holding it could read the list anyway. If it
// rotates, old links stop working and the page says to reply instead.

// The www address, because the bare domain redirects there, and a mail app's
// one-tap Unsubscribe may not follow a redirect.
export const SITE_URL = 'https://www.smartdisruptions.com';

export function unsubscribeToken(email: string, key: string): string {
  return createHmac('sha256', key)
    .update(`unsubscribe:v1:${email.trim().toLowerCase()}`)
    .digest('base64url');
}

export function validToken(email: string, token: string, key: string): boolean {
  const want = Buffer.from(unsubscribeToken(email, key));
  const got = Buffer.from(token);
  return want.length === got.length && timingSafeEqual(want, got);
}

function query(email: string, key: string): string {
  const e = encodeURIComponent(email.trim().toLowerCase());
  return `e=${e}&t=${unsubscribeToken(email, key)}`;
}

// The link people click in the email: a page that asks before it acts, so a
// mail scanner that opens every link can't unsubscribe anyone.
export function unsubscribePageUrl(
  email: string,
  key: string,
  site = SITE_URL
): string {
  return `${site}/unsubscribe?${query(email, key)}`;
}

// The address mail apps POST to for their own one-tap Unsubscribe button
// (RFC 8058, sent in the List-Unsubscribe header).
export function oneClickUrl(
  email: string,
  key: string,
  site = SITE_URL
): string {
  return `${site}/api/unsubscribe?${query(email, key)}`;
}

// Which addresses have had which issue, so a send that stops halfway can be
// run again without anyone getting it twice. Idempotent, like the signup
// route's tables.
export async function ensureSendsTable(
  sql: NeonQueryFunction<false, false>
): Promise<void> {
  await sql`
    create table if not exists sd_newsletter_sends (
      issue text not null,
      email text not null,
      resend_id text,
      sent_at timestamptz not null default now(),
      primary key (issue, email)
    )`;
}

// Unsubscribing deletes the address outright, as the privacy page promises,
// along with the record of which issues it was sent.
export async function removeSubscriber(
  sql: NeonQueryFunction<false, false>,
  email: string
): Promise<void> {
  await ensureSendsTable(sql);
  await sql.transaction([
    sql`delete from sd_subscribers where email = ${email}`,
    sql`delete from sd_newsletter_sends where email = ${email}`,
  ]);
}
