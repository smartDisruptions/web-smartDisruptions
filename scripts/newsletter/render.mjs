// Fills in a newsletter issue for one reader. Used by send-newsletter.mjs and
// its test. Each issue is an HTML file and a plain-text file in this folder;
// its pictures and the title font live under public/email/ so mail apps can
// load them from the site.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));

export const ISSUES = {
  '01': {
    subject: 'Five new things to play from Smart Disruptions',
  },
};

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderIssue(issue, { site, address, unsubscribeUrl }) {
  if (!ISSUES[issue])
    throw new Error(`No issue "${issue}" in scripts/newsletter`);
  const html = readFileSync(path.join(HERE, `issue-${issue}.html`), 'utf8')
    .replaceAll('{{SITE}}', site)
    .replaceAll('{{POSTAL_ADDRESS}}', escapeHtml(address))
    .replaceAll('{{UNSUBSCRIBE_URL}}', escapeHtml(unsubscribeUrl));
  const text = readFileSync(path.join(HERE, `issue-${issue}.txt`), 'utf8')
    .replaceAll('{{POSTAL_ADDRESS}}', address)
    .replaceAll('{{UNSUBSCRIBE_URL}}', unsubscribeUrl);
  return { subject: ISSUES[issue].subject, html, text };
}
