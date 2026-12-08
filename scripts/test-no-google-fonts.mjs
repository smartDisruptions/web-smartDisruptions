// Fails if any page or stylesheet under public/ loads fonts from Google.
// The privacy page says the site sends visitors' details to no one but
// Vercel; a Google Fonts link hands Google every visitor's IP address.
// The fix for a new game: copy its fonts into public/fonts/g (see the
// README there) and link the local stylesheet instead.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const bad = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (/\.(html|css|js|mjs)$/.test(name)) {
      if (/fonts\.(googleapis|gstatic)\.com/.test(readFileSync(path, 'utf8')))
        bad.push(path);
    }
  }
}
walk('public');
if (bad.length) {
  console.error('These load fonts from Google:\n  ' + bad.join('\n  '));
  process.exit(1);
}
console.log('google fonts: none, every font is served from the site');
