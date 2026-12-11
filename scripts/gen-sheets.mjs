// Character reference sheets for the CGI copy: one white-background studio sheet per character, everyone in
// plain grey basics, approved by the art director before any scene uses them.
// Usage: node scripts/gen-sheets.mjs [--only daniel,theo] [--model bfl:flux@3-image-klein] [--n 2] [--tag test]
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { runware, download } from './runware.mjs';

const args = process.argv.slice(2);
const arg = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const MODEL = arg('--model') ?? 'bfl:flux@3-image-klein';
const N = Number(arg('--n') ?? 2);
const TAG = arg('--tag') ?? MODEL.replace(/[:@]/g, '_');
const OUT = 'art/cgi/sheets';
const refs = JSON.parse(await readFile('art/cgi/refs/uploaded.json', 'utf8'));

export const CAST = {
  daniel: { ref: 'daniel', who: 'Daniel, a Korean-American man of 24, tall with a lean athletic build, soft oval face, warm dark brown eyes, thick soft dark brown hair swept to the side, a kind open expression' },
  theo: { ref: 'theo', who: 'Theo, a Korean man of 24, slim and wiry, tousled ash-golden blond hair, dark brown eyes, small gold hoop earrings, a playful half-smile' },
  kai: { ref: 'kai', keep: 'face', who: 'Kai, a Korean man of 26, tall and broad-shouldered with an elegant build, dark purple wavy curls (a deep plum-violet, clearly purple, not black) falling over his brow, dark grey-green eyes, a faint scar through his right eyebrow, a reserved expression' },
  gwen: { ref: null, who: 'Gwen, a woman of 21, petite and energetic, East Asian and white mixed heritage, a sharp chin-length blond bob with blunt bangs and one bold metallic-gold streak at the front, bright dark eyes, a single long feather earring dangling from her left ear, freckles, a mischievous grin' },
  connor: { ref: null, who: 'Connor, a white Irish-American man of 28, broad and solid like a former college linebacker, a short buzzcut of sandy brown hair, light stubble, blue eyes, a strong straight nose, a protective big-brother look' },
  maya: { ref: null, who: 'Maya, a Mexican-American woman of 55, warm and graceful, medium height, long dark wavy hair with a silver streak at the front, honey-brown eyes, laugh lines, warm olive skin, a loving smile' },
  maya_young: { ref: null, who: 'Maya, a Mexican-American woman of 38, warm and graceful, medium height, long dark wavy hair without any grey, honey-brown eyes, warm olive skin, a loving smile' },
};

const sheetPrompt = (c) => `Character reference turnaround sheet for a premium 3D CGI otome romance game: polished real-time Unreal Engine 5 style character render, not a photograph, smooth stylised skin, strand-rendered hair, natural realistic eyes (never glowing).
The character: ${c.who}.
Layout on a pure white seamless studio background with soft even studio light: the same person shown six times, all the same height and scale, evenly spaced and not overlapping. Top row, left to right: full body front view, full body three-quarter view, full body left side profile, full body back view, each standing straight in a relaxed neutral pose with arms slightly away from the body, hands relaxed with five fingers, feet visible on the floor. To the right: two head-and-shoulders close-ups stacked, one facing front, one in side profile.
Clothing in every view: plain matte light-grey basics only, a fitted grey crew-neck t-shirt, straight grey trousers and plain grey sneakers, no logos, no jewellery except the character's own.
Natural adult proportions (head about one-eighth of height), both eyes level and the same size. No text, no labels, no captions.`;

await mkdir(OUT, { recursive: true });
const upload = async (file) => {
  const { execFileSync } = await import('node:child_process');
  const buf = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-q:v', '3', '-f', 'mjpeg', '-'], { maxBuffer: 3e7 });
  const [r] = await runware([{ taskType: 'imageUpload', image: `data:image/jpeg;base64,${buf.toString('base64')}` }]);
  return r.imageUUID;
};
// --style: an approved sheet of another character, used only to match the art style (not the face)
const STYLE = arg('--style') ? await upload(arg('--style')) : null;
// --same: an approved sheet of the same character (e.g. Maya for young Maya)
const SAME = arg('--same') ? await upload(arg('--same')) : null;
const only = arg('--only')?.split(',') ?? Object.keys(CAST);
let cost = 0;
await Promise.all(only.flatMap((id) => Array.from({ length: N }, async (_, k) => {
  const c = CAST[id];
  const imgs = []; const notes = [];
  if (c.ref) { imgs.push(refs[c.ref]); notes.push(c.keep === 'face' ? `Image ${imgs.length} shows this exact character's face: keep that face exactly, but give him the hair colour described above, not the one in the image.` : `Image ${imgs.length} shows this exact character's face and hair: keep that face and hair exactly.`); }
  if (SAME) { imgs.push(SAME); notes.push(`Image ${imgs.length} is this same person's earlier sheet: keep the same face, bone structure, build, layout and colouring, changing only what the description above says differs (age, hair, accessories).`); }
  if (STYLE) { imgs.push(STYLE); notes.push(`Image ${imgs.length} is ANOTHER character from the same game, given only for the art style, render quality and sheet layout: match that stylised 3D CGI look exactly (smooth idealised game skin, not a photograph), but do NOT copy his face, hair, body or gender.`); }
  const task = { taskType: 'imageInference', model: MODEL, width: 1536, height: 864, numberResults: 1, outputFormat: 'JPG', includeCost: true, positivePrompt: sheetPrompt(c) + (notes.length ? '\n' + notes.join(' ') : '') };
  if (imgs.length) task.inputs = { referenceImages: imgs };
  try {
    const [r] = await runware([task]);
    cost += Number(r.cost) || 0;
    const f = `${OUT}/${id}.${TAG}.${k + 1}.jpg`;
    await download(r.imageURL, f);
    console.log('ok', f);
  } catch (e) { console.log('FAIL', id, String(e).slice(0, 300)); }
})));
console.log('cost', cost.toFixed(4));
