// Checks the newsletter before anyone gets it: every placeholder is filled,
// every picture and font it loads is in public/, the unsubscribe codes hold
// up, and the footer escapes what goes into it.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import {
  oneClickUrl,
  unsubscribePageUrl,
  unsubscribeToken,
  validToken,
} from '../src/lib/newsletter.ts';
import { ISSUES, renderIssue } from './newsletter/render.mjs';

const SITE = 'https://www.smartdisruptions.com';
const KEY = 'postgres://test-key';

// Codes: right address passes, any change fails, case doesn't matter.
const t = unsubscribeToken('Reader@Example.com', KEY);
assert.ok(validToken('reader@example.com', t, KEY));
assert.ok(!validToken('other@example.com', t, KEY));
assert.ok(!validToken('reader@example.com', t.slice(0, -1) + 'x', KEY));
assert.ok(!validToken('reader@example.com', '', KEY));
assert.ok(!validToken('reader@example.com', t, 'another-key'));
assert.equal(
  unsubscribePageUrl('a+b@x.com', KEY),
  `${SITE}/unsubscribe?e=a%2Bb%40x.com&t=${unsubscribeToken('a+b@x.com', KEY)}`
);
assert.ok(oneClickUrl('a@x.com', KEY).startsWith(`${SITE}/api/unsubscribe?e=`));

for (const issue of Object.keys(ISSUES)) {
  const unsub = unsubscribePageUrl('reader@example.com', KEY);
  const { html, text, subject } = renderIssue(issue, {
    site: SITE,
    address: '1 <Main> St & Co',
    unsubscribeUrl: unsub,
  });
  assert.ok(subject.length > 0);
  for (const body of [html, text])
    assert.ok(!body.includes('{{'), `issue ${issue}: unfilled placeholder`);
  assert.ok(
    !/fonts\.(googleapis|gstatic)\.com/.test(html),
    `issue ${issue}: Google Fonts`
  );
  assert.ok(
    html.includes('1 &lt;Main&gt; St &amp; Co'),
    `issue ${issue}: address not escaped`
  );
  assert.ok(
    html.includes(`href="${unsub.replaceAll('&', '&amp;')}"`),
    `issue ${issue}: no unsubscribe link`
  );
  assert.ok(
    text.includes(unsub),
    `issue ${issue}: no unsubscribe link in the text version`
  );

  const assets = [
    ...html.matchAll(
      /(?:src="|url\()https:\/\/www\.smartdisruptions\.com(\/email\/[^")]+)/g
    ),
  ].map((m) => m[1]);
  assert.ok(assets.length > 0, `issue ${issue}: no pictures found`);
  for (const a of assets)
    assert.ok(
      existsSync(`public${a}`),
      `issue ${issue}: public${a} is missing`
    );
  assert.ok(
    !/src="(?!https:)/.test(html),
    `issue ${issue}: a picture with a relative address`
  );
  console.log(
    `newsletter: issue ${issue} ok, ${assets.length} files from public/email`
  );
}
