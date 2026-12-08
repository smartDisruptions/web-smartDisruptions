// Sends a newsletter issue to the site's subscribers through Resend.
//
//   npm run newsletter                         check settings, count the list, send nothing
//   npm run newsletter -- --preview out.html   also write the email as one reader gets it
//   npm run newsletter -- --to you@example.com send one test copy to that address only
//   npm run newsletter -- --all --confirm 42   send to everyone (42 = the count it printed)
//
// Add --issue 01 to pick an issue (01 is the default).
//
// Settings come from the environment, or from .env.local if it's there
// (`vercel env pull .env.local` writes one from the project's settings):
//
//   DATABASE_URL               the subscriber list (Neon), already in Vercel
//   RESEND_API_KEY             a Resend key with sending access
//   NEWSLETTER_POSTAL_ADDRESS  the postal address the law wants in the footer
//   NEWSLETTER_REPLY_TO        where replies go ("reply unsubscribe" must reach a person)
//   NEWSLETTER_FROM            optional, default below
//
// Nothing goes out without --to or --all. A full send needs --confirm with
// the exact number of people it is about to email, so a stray run can't do
// it. Every address that gets the issue is recorded, so if a send stops
// halfway, running it again only emails the people who didn't get it.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { neon } from '@neondatabase/serverless';
import {
  SITE_URL,
  ensureSendsTable,
  oneClickUrl,
  unsubscribePageUrl,
} from '../src/lib/newsletter.ts';
import { renderIssue } from './newsletter/render.mjs';

const DEFAULT_FROM =
  'Josh from Smart Disruptions <newsletter@smartdisruptions.com>';
const BATCH = 100; // Resend's most per batch call
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function args(argv) {
  const out = { issue: '01' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--all') out.all = true;
    else if (a === '--to') out.to = argv[++i];
    else if (a === '--confirm') out.confirm = Number(argv[++i]);
    else if (a === '--preview') out.preview = argv[++i];
    else if (a === '--issue') out.issue = argv[++i];
    else throw new Error(`Unknown option ${a}`);
  }
  if (out.all && out.to) throw new Error('Use --to or --all, not both.');
  return out;
}

function fail(msg) {
  console.error(`\n  ${msg}\n`);
  process.exit(1);
}

const opt = (() => {
  try {
    return args(process.argv.slice(2));
  } catch (err) {
    fail(err.message);
  }
})();

const env = process.env;
const site = env.NEWSLETTER_SITE_URL || SITE_URL;
const from = env.NEWSLETTER_FROM || DEFAULT_FROM;
const replyTo = env.NEWSLETTER_REPLY_TO;
const address = env.NEWSLETTER_POSTAL_ADDRESS?.trim();
const dbKey = env.DATABASE_URL;
const apiKey = env.RESEND_API_KEY;

const missing = [
  !dbKey && 'DATABASE_URL',
  !address && 'NEWSLETTER_POSTAL_ADDRESS',
  !replyTo && 'NEWSLETTER_REPLY_TO',
  (opt.to || opt.all) && !apiKey && 'RESEND_API_KEY',
].filter(Boolean);

function emailFor(to, { test = false } = {}) {
  const { subject, html, text } = renderIssue(opt.issue, {
    site,
    address,
    unsubscribeUrl: unsubscribePageUrl(to, dbKey, site),
  });
  return {
    from,
    to: [to],
    reply_to: replyTo,
    subject: test ? `[Test] ${subject}` : subject,
    html,
    text,
    headers: {
      'List-Unsubscribe': `<${oneClickUrl(to, dbKey, site)}>, <mailto:${replyTo}?subject=unsubscribe>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
    tags: [{ name: 'issue', value: `issue-${opt.issue}` }],
  };
}

async function sendBatch(emails, idempotencyKey) {
  const res = await fetch('https://api.resend.com/emails/batch', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify(emails),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      `Resend said ${res.status}: ${body.message ?? JSON.stringify(body)}`
    );
  }
  return body.data ?? [];
}

console.log(`\nNewsletter issue ${opt.issue}`);
console.log(`  from:     ${from}`);
console.log(`  reply to: ${replyTo ?? '(not set)'}`);
console.log(`  pictures: ${site}/email/issue-${opt.issue}/`);
if (missing.length)
  fail(`Missing settings: ${missing.join(', ')}. Nothing was sent.`);

if (opt.preview) {
  writeFileSync(opt.preview, emailFor('reader@example.com').html);
  console.log(`  wrote the email as a reader sees it to ${opt.preview}`);
}

if (opt.to) {
  const to = opt.to.trim().toLowerCase();
  if (!EMAIL_RE.test(to)) fail(`"${opt.to}" isn't an email address.`);
  const [sent] = await sendBatch(
    [emailFor(to, { test: true })],
    `sd-test-${Date.now()}`
  );
  console.log(
    `\n  Test copy sent to ${to} (Resend id ${sent?.id}). Nobody else got it.\n`
  );
  process.exit(0);
}

const sql = neon(dbKey);
await ensureSendsTable(sql);
const rows = await sql`
  select s.email from sd_subscribers s
  where s.email not like '%@example.com'
    and not exists (
      select 1 from sd_newsletter_sends n
      where n.issue = ${opt.issue} and n.email = s.email)
  order by s.id`;
const list = rows.map((r) => r.email).filter((e) => EMAIL_RE.test(e));
const [{ already }] = await sql`
  select count(*)::int as already from sd_newsletter_sends where issue = ${opt.issue}`;

console.log(
  `  waiting for this issue: ${list.length} (already sent: ${already})`
);

if (!opt.all) {
  console.log(
    list.length
      ? `\n  Nothing sent. To send to all ${list.length}: npm run newsletter -- --all --confirm ${list.length}\n`
      : '\n  Nothing sent, and nobody is waiting for this issue.\n'
  );
  process.exit(0);
}

if (opt.confirm !== list.length) {
  fail(
    `--confirm must be ${list.length}, the number of people this would email. Nothing was sent.`
  );
}

let done = 0;
for (let i = 0; i < list.length; i += BATCH) {
  const chunk = list.slice(i, i + BATCH);
  // The same people always make the same key, so if this batch went out but
  // the script died before recording it, Resend won't send it twice (for 24h).
  const key = `sd-issue-${opt.issue}-${createHash('sha256').update(chunk.join(',')).digest('hex').slice(0, 32)}`;
  let ids;
  try {
    ids = await sendBatch(
      chunk.map((to) => emailFor(to)),
      key
    );
  } catch (err) {
    fail(
      `${err.message}\n  Sent ${done} of ${list.length} before this. Run the same command again to carry on.`
    );
  }
  await sql.transaction(
    chunk.map(
      (email, j) => sql`
        insert into sd_newsletter_sends (issue, email, resend_id)
        values (${opt.issue}, ${email}, ${ids[j]?.id ?? null})
        on conflict do nothing`
    )
  );
  done += chunk.length;
  console.log(`  sent ${done} of ${list.length}`);
  if (i + BATCH < list.length) await new Promise((r) => setTimeout(r, 600));
}

console.log(`\n  Issue ${opt.issue} sent to ${done} people.\n`);
