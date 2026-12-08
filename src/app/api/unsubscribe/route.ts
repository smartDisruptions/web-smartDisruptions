import { neon } from '@neondatabase/serverless';
import { NextResponse } from 'next/server';
import { removeSubscriber, validToken } from '@/lib/newsletter';

// Takes an address off the newsletter list. Two callers:
//
// 1. The form on /unsubscribe, after the person presses the button. It posts
//    the address and code as form fields and is sent back to the page.
// 2. A mail app's own Unsubscribe button. It POSTs to the List-Unsubscribe
//    address from the email header, with the address and code in the query
//    and "List-Unsubscribe=One-Click" as the body (RFC 8058). It gets a plain
//    200, since nobody is looking at a page.
//
// No origin check: mail apps post from their own servers. The keyed code is
// what proves the request came from the person's own email.

export async function POST(request: Request) {
  const url = new URL(request.url);
  let email = url.searchParams.get('e') ?? '';
  let token = url.searchParams.get('t') ?? '';
  let fromForm = false;

  const type = request.headers.get('content-type') ?? '';
  if (
    type.includes('application/x-www-form-urlencoded') ||
    type.includes('multipart/form-data')
  ) {
    const form = await request.formData().catch(() => null);
    if (form?.has('e')) {
      fromForm = true;
      email = String(form.get('e') ?? '');
      token = String(form.get('t') ?? '');
    }
  }
  email = email.trim().toLowerCase();

  const back = (state: string) =>
    NextResponse.redirect(new URL(`/unsubscribe?${state}`, request.url), 303);

  const key = process.env.DATABASE_URL;
  if (!key) {
    console.error('[unsubscribe] DATABASE_URL is not set');
    return fromForm
      ? back('down=1')
      : NextResponse.json({ error: 'Unavailable.' }, { status: 503 });
  }

  if (
    !email ||
    !token ||
    email.length > 320 ||
    !validToken(email, token, key)
  ) {
    return fromForm
      ? back('bad=1')
      : NextResponse.json({ error: 'Invalid link.' }, { status: 400 });
  }

  try {
    await removeSubscriber(neon(key), email);
  } catch (err) {
    console.error('[unsubscribe] database error', err);
    return fromForm
      ? back('down=1')
      : NextResponse.json({ error: 'Try again later.' }, { status: 502 });
  }

  return fromForm ? back('done=1') : NextResponse.json({ ok: true });
}
