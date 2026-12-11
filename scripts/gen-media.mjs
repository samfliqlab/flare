// Generates every image in content/media-manifest.json through Runware (Flux Klein).
// Usage: node scripts/gen-media.mjs [--force] [--only CODE,CODE] [--group scene,item] [--concurrency 6] [--variant cgi]
// --review: every new render is checked by scripts/review-media.mjs (eyes, proportions, limbs, identity,
//   hands on zoomed crops); a fail is re-rendered with a fix note, up to --tries times (default 3), keeping
//   the best attempt. Results go to <art>/review.json.
// --variant cgi: reads content/media-manifest.cgi.json and art/cgi/refs, writes variants/cgi/media and art/cgi/raw.
//   Clay sets, item product shots and the title sky have no people in them, so they are copied from the main set.
// Model routing (opt-in): with FLARE_STRONG_MODEL set, shots with two people and the last review retry of any
//   shot go to that model instead of Klein.
// Prompt director (opt-in with --direct; tried and judged worse than hand-written prompts): for every shot with a character
//   in it, a vision model (scripts/direct-prompt.mjs) looks at the images the render gets and writes the
//   prompt, including a detailed identity description of each person; on a review retry it rewrites the
//   prompt from the reviewer's findings. Prompts are logged to <art>/prompts.json.
// Needs RUNWARE_API_KEY (in the Claude cloud environment the proxy supplies it; in GitHub Actions it is a repo secret).
// Skips any shot whose public/media/<code>.webp already exists, so re-running fills gaps.
// Order matters: clay sets first, then scenes (edits of clay), then the studio chain (each an edit of its parent).
import { readFile, writeFile, mkdir, access, copyFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { runware, download } from './runware.mjs';
import { review, briefOf, isEmptyShot, reviewCost } from './review-media.mjs';
import { direct, characterSheets, directorCost } from './direct-prompt.mjs';

const args = process.argv.slice(2);
const arg = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const force = args.includes('--force');
const only = arg('--only')?.split(',');
const groups = arg('--group')?.split(',');
const CONC = Number(arg('--concurrency') ?? 6);
const REVIEW = args.includes('--review');
const TRIES = Number(arg('--tries') ?? 3);
const MODEL = process.env.FLARE_IMAGE_MODEL ?? 'bfl:flux@3-image-klein';
const STRONG = process.env.FLARE_STRONG_MODEL ?? null; // e.g. openai:gpt-image@2 (off: the art director preferred Klein throughout)
const VARIANT = arg('--variant');
const ART = VARIANT ? `art/${VARIANT}` : 'art';
const DIRECT = args.includes('--direct'); // off by default: the art director preferred the hand-written prompts
/** Klein for one person; the stronger model for two people, and for the last retry. */
const modelFor = (shot, qa) => (STRONG && (shot.refs.length >= 2 || (REVIEW && qa >= 2)) ? STRONG : MODEL);
const shared = (code) => !!VARIANT && /^(CLAY|ITEM|TITLE)\./.test(code);
const SIZES = { portrait: [768, 1376], square: [768, 768] };
const OUT = VARIANT ? `variants/${VARIANT}/media` : 'public/media';

const manifest = JSON.parse(await readFile(VARIANT ? `content/media-manifest.${VARIANT}.json` : 'content/media-manifest.json', 'utf8'));
const refs = JSON.parse(await readFile(`${ART}/refs/uploaded.json`, 'utf8'));
const uuidPath = `${ART}/uuids.json`;
const uuids = JSON.parse(await readFile(uuidPath, 'utf8').catch(() => '{}'));
// the main set's uploads, for shared (people-free) images
const mainUuids = VARIANT ? JSON.parse(await readFile('art/uuids.json', 'utf8').catch(() => '{}')) : uuids;
const exists = (p) => access(p).then(() => true, () => false);
const reviewPath = `${ART}/review.json`;
const reviews = JSON.parse(await readFile(reviewPath, 'utf8').catch(() => '{}'));
let saving = Promise.resolve();
const saveUuids = () => (saving = saving.then(() => writeFile(uuidPath, JSON.stringify(uuids, null, 1))));
const saveReviews = () => (saving = saving.then(() => writeFile(reviewPath, JSON.stringify(reviews, null, 1))));
const promptPath = `${ART}/prompts.json`;
const prompts = JSON.parse(await readFile(promptPath, 'utf8').catch(() => '{}'));
const savePrompts = () => (saving = saving.then(() => writeFile(promptPath, JSON.stringify(prompts, null, 1))));
const sheets = DIRECT ? await characterSheets(ART) : {};
const rawOf = (code) => (shared(code) ? `art/raw/${code}.jpg` : `${ART}/raw/${code}.jpg`);
const NAMES = { alicia: 'Alicia (the woman)', daniel: 'Daniel', theo: 'Theo', kai: 'Kai' };
await mkdir(OUT, { recursive: true });
await mkdir(`${ART}/raw`, { recursive: true });

const byCode = new Map(manifest.shots.map((s) => [s.code, s]));

const upload = async (file) => {
  const [r] = await runware([{ taskType: 'imageUpload', image: `data:image/jpeg;base64,${(await readFile(file)).toString('base64')}` }]);
  return r.imageUUID;
};
/** Re-upload the character refs (Runware sometimes stops serving an old upload). */
async function refreshRefs() {
  for (const r of Object.keys(refs)) refs[r] = await upload(`${ART}/refs/${r}.jpg`);
  await writeFile(`${ART}/refs/uploaded.json`, JSON.stringify(refs, null, 2));
}

/** Runware UUID of a generated image (generating it first if needed; re-uploading the local file if asked). */
async function imageOf(code, reupload = false) {
  if (shared(code)) {
    const key = `ref:${code}`;
    if (!mainUuids[key] || reupload) {
      const base = `art/raw/${code}.base.jpg`;
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `art/raw/${code}.jpg`, '-q:v', '3', base]);
      mainUuids[key] = await upload(base);
    }
    return mainUuids[key];
  }
  const raw = `${ART}/raw/${code}.jpg`;
  if (!(await exists(raw))) {
    const dep = byCode.get(code);
    if (!dep) throw new Error(`missing dependency ${code}`);
    await gen(dep);
  }
  // Runware returns progressive JPEGs, which it won't accept back as references: re-encode to baseline and upload.
  const key = `ref:${code}`;
  if (!uuids[key] || reupload) {
    const base = `${ART}/raw/${code}.base.jpg`;
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-q:v', '3', base]);
    uuids[key] = await upload(base);
    await saveUuids();
  }
  return uuids[key];
}

let imageCost = 0;
const inflight = new Map();
function gen(shot) {
  if (!inflight.has(shot.code)) inflight.set(shot.code, genOnce(shot));
  return inflight.get(shot.code);
}

async function genOnce(shot, attempt = 0, qa = 0, fixNote = '', prevPrompt = '') {
  const out = `${OUT}/${shot.code}.webp`;
  if (shared(shot.code)) { await copyFile(`public/media/${shot.code}.webp`, out); return; }
  if (!force && (await exists(out)) && (await exists(`${ART}/raw/${shot.code}.jpg`))) return;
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
  const style = shot.style ?? manifest.style;
  const setLine = `Turn the grey clay set in image 1 into a finished ${VARIANT === 'cgi' ? '3D game-CGI' : 'photoreal'} scene: keep its layout, architecture and camera, and give every surface real materials, colour and light.`;
  let prompt;
  let directed = null;
  if (DIRECT && !shot.raw && shot.refs.length) {
    // reuse the directed prompt from an earlier run of the same attempt, unless the beat changed
    const old = prompts[shot.code]?.find((p) => p.qa === qa && p.source === shot.prompt && !force);
    if (old && !fixNote) directed = old.directed;
    else {
      const ims = [];
      if (base) ims.push({ role: shot.parent ? 'parent' : 'set', path: rawOf(base) });
      for (const r of shot.refs) ims.push({ role: 'ref', ref: r, path: `${ART}/refs/${r}.jpg` });
      directed = (await direct({ shot, images: ims, sheets, retry: fixNote ? { previous: prevPrompt, issues: fixNote } : null })).prompt;
    }
  }
  if (directed) {
    if (shot.parent) prompt = `${directed}\n${style}`;
    else if (base) prompt = `${setLine} ${style}\nScene: ${directed}`;
    else prompt = `${style}\nScene: ${directed}`;
  } else {
    if (shot.raw) prompt = shot.prompt;
    else if (shot.parent) prompt = shot.prompt;
    else if (base) prompt = `${setLine} ${style}\nScene: ${shot.prompt}\n${notes.join(' ')}`;
    else prompt = `${style}\nScene: ${shot.prompt}\n${notes.join(' ')}`;
    if (fixNote) prompt = `${prompt}\nImportant: ${fixNote}`;
  }
  const model = modelFor(shot, qa);
  if (directed) {
    const log = (prompts[shot.code] ??= []).filter((p) => p.qa !== qa);
    log.push({ qa, model, source: shot.prompt, directed });
    prompts[shot.code] = log.sort((a, b) => a.qa - b.qa);
    await savePrompts();
  }
  const [width, height] = SIZES[shot.size] ?? SIZES.portrait;
  const task = { taskType: 'imageInference', model, width, height, numberResults: 1, outputFormat: 'JPG', includeCost: true, positivePrompt: prompt.slice(0, 2900) };
  if (images.length) task.inputs = { referenceImages: images };
  let r;
  try { [r] = await runware([task], { retries: 2 }); }
  catch (e) {
    if (attempt >= 2) throw e;
    if (/verify file type|invalidMedia|failedToTransfer/.test(String(e)) && attempt === 0) await refreshRefs();
    await new Promise((ok) => setTimeout(ok, 4000));
    return genOnce(shot, attempt + 1, qa, fixNote, prevPrompt);
  }
  imageCost += Number(r.cost) || 0;
  const raw = `${ART}/raw/${shot.code}.jpg`;
  for (let k = 0; ; k++) {
    try { await download(r.imageURL, raw); break; }
    catch (e) { if (k >= 4) throw e; await new Promise((ok) => setTimeout(ok, 3000 * (k + 1))); }
  }
  if (REVIEW && shot.group !== 'clay' && shot.group !== 'item') {
    const v = await review({ image: raw, refs: shot.refs.map((r) => ({ name: NAMES[r] ?? r, path: `${ART}/refs/${r}.jpg` })), brief: briefOf(shot, manifest.style), empty: isEmptyShot(shot) });
    const rec = (reviews[shot.code] ??= { attempts: [] });
    if (qa === 0) rec.attempts = [];
    rec.attempts.push({ model, pass: v.pass, score: v.score, issues: v.issues, minor: v.minor, fix: v.fix, uuid: r.imageUUID, url: r.imageURL });
    await copyFile(raw, `${ART}/raw/${shot.code}.try${qa}.jpg`);
    if (!v.pass && qa + 1 < TRIES) {
      console.log('retry', shot.code, '|', v.issues.join(' | '));
      await saveReviews();
      return genOnce(shot, 0, qa + 1, DIRECT && directed ? v.issues.join('; ') + (v.fix ? ` Suggested fix: ${v.fix}` : '') : v.fix || v.issues.join('; '), directed ?? '');
    }
    // keep the best attempt
    let best = 0;
    rec.attempts.forEach((a, k) => { if (a.score < rec.attempts[best].score) best = k; });
    rec.kept = best;
    rec.flagged = !rec.attempts[best].pass;
    if (best !== qa) { await copyFile(`${ART}/raw/${shot.code}.try${best}.jpg`, raw); r.imageUUID = rec.attempts[best].uuid; }
    await saveReviews();
    if (rec.flagged) console.log('FLAGGED', shot.code, '|', rec.attempts[best].issues.join(' | '));
  }
  const scale = shot.size === 'square' ? 'scale=384:384' : 'scale=720:-2';
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-vf', scale, '-c:v', 'libwebp', '-quality', '72', out]);
  uuids[shot.code] = r.imageUUID;
  delete uuids[`ref:${shot.code}`]; // a re-render must be re-uploaded before its dependants use it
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
console.log(`${todo.length} shots to generate with ${MODEL} ${STRONG ? ` (two people and last retries: ${STRONG})` : ''}${DIRECT ? ', prompts by the director' : ''}`);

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
console.log(`image cost: ${imageCost.toFixed(4)} credits`);
if (DIRECT) console.log(`director cost: ${directorCost().toFixed(4)} credits`);
if (REVIEW) console.log(`review cost: ${reviewCost().toFixed(4)} credits`);
