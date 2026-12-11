// Builds public/live/: small baseline JPGs the live proxy passes to Runware as references
// (faces, venue plates, item thumbnails). Source: art/refs and art/raw (or public/media webp).
// Usage: node scripts/build-live.mjs [--variant cgi]
//   --variant cgi writes variants/cgi/live from art/cgi/refs, art/cgi/raw and variants/cgi/media.
//   Item thumbnails have no people in them, so the variant reuses the main set's.
import { readdirSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const args = process.argv.slice(2);
const variant = args.includes('--variant') ? args[args.indexOf('--variant') + 1] : null;
const ART = variant ? `art/${variant}` : 'art';
const MEDIA = variant ? `variants/${variant}/media` : 'public/media';
const out = variant ? `variants/${variant}/live` : 'public/live';
mkdirSync(`${out}/items`, { recursive: true });
const conv = (src, dst, w) => execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-vf', `scale=${w}:-2`, '-q:v', '4', dst]);
for (const p of ['alicia', 'daniel', 'theo', 'kai']) conv(`${ART}/refs/${p}.jpg`, `${out}/${p}.jpg`, 640);
const src = (code) => (existsSync(`${ART}/raw/${code}.jpg`) ? `${ART}/raw/${code}.jpg` : `${MEDIA}/${code}.webp`);
let n = 0;
for (const f of readdirSync(MEDIA)) {
  const code = f.replace(/\.webp$/, '');
  if (code.startsWith('VENUE.') || code.startsWith('LOOK.')) { conv(src(code), `${out}/${code}.jpg`, 720); n++; }
  if (code.startsWith('ITEM.') && !variant) { conv(src(code), `${out}/items/${code.slice(5)}.jpg`, 384); n++; }
}
console.log(`live assets: ${n + 4}${variant ? ' (items come from public/live/items)' : ''}`);
