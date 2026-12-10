// Generates every image in content/media-manifest.json through Runware (Flux Klein).
// Usage: node scripts/gen-media.mjs [--force] [--only CODE,CODE] [--group scene,item] [--concurrency 6]
// Needs RUNWARE_API_KEY (in the Claude cloud environment the proxy supplies it; in GitHub Actions it is a repo secret).
// Skips any shot whose public/media/<code>.webp already exists, so re-running fills gaps.
// Order matters: clay sets first, then scenes (edits of clay), then the studio chain (each an edit of its parent).
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { runware, download } from './runware.mjs';

const args = process.argv.slice(2);
const arg = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const force = args.includes('--force');
const only = arg('--only')?.split(',');
const groups = arg('--group')?.split(',');
const CONC = Number(arg('--concurrency') ?? 6);
const MODEL = process.env.FLARE_IMAGE_MODEL ?? 'bfl:flux@3-image-klein';
const SIZES = { portrait: [768, 1376], square: [768, 768] };
const OUT = 'public/media';

const manifest = JSON.parse(await readFile('content/media-manifest.json', 'utf8'));
const refs = JSON.parse(await readFile('art/refs/uploaded.json', 'utf8'));
const uuidPath = 'art/uuids.json';
const uuids = JSON.parse(await readFile(uuidPath, 'utf8').catch(() => '{}'));
const exists = (p) => access(p).then(() => true, () => false);
let saving = Promise.resolve();
const saveUuids = () => (saving = saving.then(() => writeFile(uuidPath, JSON.stringify(uuids, null, 1))));
await mkdir(OUT, { recursive: true });
await mkdir('art/raw', { recursive: true });

const byCode = new Map(manifest.shots.map((s) => [s.code, s]));

const upload = async (file) => {
  const [r] = await runware([{ taskType: 'imageUpload', image: `data:image/jpeg;base64,${(await readFile(file)).toString('base64')}` }]);
  return r.imageUUID;
};
/** Re-upload the character refs (Runware sometimes stops serving an old upload). */
async function refreshRefs() {
  for (const r of Object.keys(refs)) refs[r] = await upload(`art/refs/${r}.jpg`);
  await writeFile('art/refs/uploaded.json', JSON.stringify(refs, null, 2));
}

/** Runware UUID of a generated image (generating it first if needed; re-uploading the local file if asked). */
async function imageOf(code, reupload = false) {
  const raw = `art/raw/${code}.jpg`;
  if (!(await exists(raw))) {
    const dep = byCode.get(code);
    if (!dep) throw new Error(`missing dependency ${code}`);
    await gen(dep);
  }
  // Runware returns progressive JPEGs, which it won't accept back as references: re-encode to baseline and upload.
  const key = `ref:${code}`;
  if (!uuids[key] || reupload) {
    const base = `art/raw/${code}.base.jpg`;
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-q:v', '3', base]);
    uuids[key] = await upload(base);
    await saveUuids();
  }
  return uuids[key];
}

const inflight = new Map();
function gen(shot) {
  if (!inflight.has(shot.code)) inflight.set(shot.code, genOnce(shot));
  return inflight.get(shot.code);
}

async function genOnce(shot, attempt = 0) {
  const out = `${OUT}/${shot.code}.webp`;
  if (!force && (await exists(out)) && (await exists(`art/raw/${shot.code}.jpg`))) return;
  const images = [];
  const notes = [];
  let base = null;
  if (shot.parent) base = shot.parent;
  else if (shot.loc) base = `CLAY.${shot.loc}`;
  if (base) images.push(await imageOf(base, attempt > 0));
  for (const r of shot.refs) {
    images.push(refs[r]);
    notes.push(`Image ${images.length} shows ${r === 'alicia' ? 'the woman' : 'the man'} in this scene; keep the same face and hair exactly.`);
  }
  let prompt;
  if (shot.raw) prompt = shot.prompt;
  else if (shot.parent) prompt = shot.prompt;
  else if (base) prompt = `Turn the grey clay set in image 1 into a finished photoreal scene: keep its layout, architecture and camera, and give every surface real materials, colour and light. ${manifest.style}\nScene: ${shot.prompt}\n${notes.join(' ')}`;
  else prompt = `${manifest.style}\nScene: ${shot.prompt}\n${notes.join(' ')}`;
  const [width, height] = SIZES[shot.size] ?? SIZES.portrait;
  const task = { taskType: 'imageInference', model: MODEL, width, height, numberResults: 1, outputFormat: 'JPG', positivePrompt: prompt.slice(0, 2900) };
  if (images.length) task.inputs = { referenceImages: images };
  let r;
  try { [r] = await runware([task], { retries: 2 }); }
  catch (e) {
    if (attempt >= 2) throw e;
    if (/verify file type|invalidMedia|failedToTransfer/.test(String(e)) && attempt === 0) await refreshRefs();
    await new Promise((ok) => setTimeout(ok, 4000));
    return genOnce(shot, attempt + 1);
  }
  const raw = `art/raw/${shot.code}.jpg`;
  for (let k = 0; ; k++) {
    try { await download(r.imageURL, raw); break; }
    catch (e) { if (k >= 4) throw e; await new Promise((ok) => setTimeout(ok, 3000 * (k + 1))); }
  }
  const scale = shot.size === 'square' ? 'scale=384:384' : 'scale=720:-2';
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf', scale, '-c:v', 'libwebp', '-quality', '72', out]);
  uuids[shot.code] = r.imageUUID;
  await saveUuids();
  console.log('ok', shot.code);
}

const todo = [];
for (const s of manifest.shots) {
  if (only && !only.includes(s.code)) continue;
  if (groups && !groups.includes(s.group)) continue;
  if (!force && (await exists(`${OUT}/${s.code}.webp`))) continue;
  if (s.group === 'clay' && !only && !groups) { /* clay is generated on demand as a dependency, but also listed */ }
  todo.push(s);
}
// clay and studio roots first so dependants can start sooner
const rank = (s) => (s.group === 'clay' ? 0 : s.parent ? 2 : 1);
todo.sort((a, b) => rank(a) - rank(b) || a.code.split('.').length - b.code.split('.').length);
console.log(`${todo.length} shots to generate with ${MODEL}`);

const queue = [...todo];
const failed = [];
await Promise.all(Array.from({ length: CONC }, async () => {
  while (queue.length) {
    const s = queue.shift();
    try { await gen(s); } catch (e) { failed.push(s.code); console.error('FAIL', s.code, String(e).slice(0, 300)); }
  }
}));
await saving;
if (failed.length) { console.error(`Failed (${failed.length}):`, failed.join(',')); process.exitCode = 1; }
else console.log('done');
