// Builds public/live/: small baseline JPGs the live proxy passes to Runware as references
// (faces, venue plates, item thumbnails). Source: art/refs and art/raw (or public/media webp).
import { readdirSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const out = 'public/live';
mkdirSync(`${out}/items`, { recursive: true });
const conv = (src, dst, w) => execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-vf', `scale=${w}:-2`, '-q:v', '4', dst]);
for (const p of ['alicia', 'daniel', 'theo', 'kai']) conv(`art/refs/${p}.jpg`, `${out}/${p}.jpg`, 640);
const src = (code) => (existsSync(`art/raw/${code}.jpg`) ? `art/raw/${code}.jpg` : `public/media/${code}.webp`);
let n = 0;
for (const f of readdirSync('public/media')) {
  const code = f.replace(/\.webp$/, '');
  if (code.startsWith('VENUE.') || code.startsWith('LOOK.')) { conv(src(code), `${out}/${code}.jpg`, 720); n++; }
  if (code.startsWith('ITEM.')) { conv(src(code), `${out}/items/${code.slice(5)}.jpg`, 384); n++; }
}
console.log(`live assets: ${n + 4}`);
