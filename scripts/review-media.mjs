// Automated quality review of generated images (Claude vision through Runware).
//
// Two passes per image:
//   1. Whole image, next to the character references: eyes, face and body proportions, limbs,
//      identity, people in an empty scene, stray text, and whether it matches the brief.
//      It also returns a box around every visible hand.
//   2. Each hand is cut out at double size and checked alone. Counting fingers in a full frame is
//      unreliable; on a zoomed crop it is much better.
// A fail from the first reviewer is confirmed by a stronger one before it counts, so a false alarm
// doesn't cost a re-render.
//
// As a module: review({ code, prompt, image, refs, empty }) -> { pass, score, issues, fix, hands }
// As a CLI (review existing images, no re-rendering):
//   node scripts/review-media.mjs [--variant cgi] [--only CODE,CODE] [--files a.jpg,b.jpg] [--out file.json]
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { runware } from './runware.mjs';

export const REVIEWER = process.env.FLARE_REVIEWER ?? 'anthropic:claude@sonnet-4.6';
export const CONFIRMER = process.env.FLARE_CONFIRMER ?? 'anthropic:claude@opus-4.8';
const TMP = process.env.FLARE_REVIEW_TMP ?? '/tmp/flare-review';

/** JPEG bytes of an image file, scaled to fit `w` pixels wide. */
function jpeg(path, w = 768, crop = null) {
  const vf = [crop ? `crop=${crop}` : null, `scale='min(${w},iw*2)':-2`].filter(Boolean).join(',');
  return execFileSync('ffmpeg', ['-v', 'error', '-i', path, '-vf', vf, '-q:v', '3', '-f', 'mjpeg', '-'], { maxBuffer: 32e6 });
}
const block = (buf) => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: buf.toString('base64') } });
function size(path) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path]).toString().trim();
  const [w, h] = out.split(',').map(Number);
  return { w, h };
}

let spent = 0;
/** Total Runware cost of review calls so far in this process. */
export const reviewCost = () => spent;

/** Runware passes image blocks through to the provider, so each family wants its own shape. */
function forModel(model, b) {
  if (b.type !== 'image') return b;
  const url = `data:${b.source.media_type};base64,${b.source.data}`;
  if (model.startsWith('anthropic:')) return b;
  if (model.startsWith('openai:')) return { type: 'input_image', image_url: url };
  return { type: 'image_url', image_url: { url } }; // Google Gemini and other OpenAI-compatible chat models
}

async function ask(model, content, system) {
  for (let k = 0; ; k++) {
    try {
      const msg = [{ type: 'text', text: system }, ...content].map((b) => forModel(model, b));
      const [r] = await runware([{ taskType: 'textInference', model, includeCost: true, messages: [{ role: 'user', content: msg }] }], { retries: 2 });
      const text = r.text ?? '';
      const m = text.match(/\{[\s\S]*\}/);
      if (!m) throw new Error(`no JSON in reply: ${text.slice(0, 200)}`);
      spent += Number(r.cost) || 0;
      return JSON.parse(m[0]);
    } catch (e) {
      if (k >= 2) throw e;
      await new Promise((ok) => setTimeout(ok, 3000 * (k + 1)));
    }
  }
}

const SYSTEM = 'You are a strict art-quality reviewer for a romance visual novel drawn in polished 3D game CGI (stylised, idealised idol looks are intended, not a fault). You catch rendering defects a player would notice. Reply with one JSON object only.';

const CHECKS = {
  eyes: 'Eyes look natural and alive: same size and shape, level, looking the same way, realistic irises, not glowing, not glassy, not bulging, not staring wide, not warped or melted. Judge every visible face.',
  face: 'Face proportions are natural: jaw and chin not oversized or too long, features symmetrical and in place, no warping.',
  body: 'Body proportions are natural for an adult: head not too big for the body (about one-eighth of height in full-length shots), torso not too short or long against the chest, legs and arms of normal length, shoulders in proportion, no twisted or impossible joints.',
  limbs: 'No extra, missing, fused or floating arms, legs, hands or feet; every limb connects to the right body.',
  identity: 'Each person who has a reference image looks like that same person (face shape, hair colour and style, signature details such as earrings or a scar). Skip if no references are given.',
  empty: 'If the brief says the scene must be empty, there are no people, figures, mannequins with faces, or faces anywhere (including in posters or reflections).',
  text: 'No stray text, letters, captions, logos or watermarks.',
  single: 'It is ONE continuous picture: not a collage, not split into panels or a grid, and no person appears twice.',
  brief: 'The image clearly shows what the brief describes (the main subject, setting and action). Small differences are fine.',
};

/** Pass 1: the whole image. */
async function wholeImage(model, { image, refs, brief, empty }) {
  const content = [block(jpeg(image, 900))];
  refs.forEach((r) => content.push(block(jpeg(r.path, 384))));
  const refLines = refs.map((r, i) => `Image ${i + 2} is the reference for ${r.name}.`).join(' ');
  content.push({ type: 'text', text: `Image 1 is the render to review. ${refLines}
Brief: ${brief}
${empty ? 'This scene must be EMPTY of people.' : ''}
Check each item. Mark ok=false only for a defect a player would notice; give severity "major" (must re-render) or "minor" (noticeable but acceptable).
${Object.entries(CHECKS).map(([k, v]) => `- ${k}: ${v}`).join('\n')}
For EVERY person, give "figures": their pose (standing, sitting, kneeling, lying or other) and the heights, as fractions of the image height, of the top of the head (crown, including hair), the chin, the hip joints, and the soles of the feet; say whether the hips and the feet are in frame. Measure what is drawn, carefully, even if it looks wrong.
Also list EVERY visible hand (even partly visible) and EVERY face whose eyes are visible, each with a generous box around it as fractions of the image width and height [x0, y0, x1, y1], where 0,0 is the top-left.
Reply as JSON:
{"checks": {"eyes": {"ok": true, "severity": "", "note": ""}, ... one entry per item ...},
 "hands": [{"whose": "the man's right hand", "box": [0.1, 0.6, 0.3, 0.8]}],
 "faces": [{"whose": "the man", "box": [0.3, 0.1, 0.6, 0.35]}],
 "figures": [{"whose": "the man", "pose": "standing", "crown_y": 0.12, "chin_y": 0.24, "hip_y": 0.55, "feet_y": 0.95, "hips_visible": true, "feet_visible": true}],
 "fix": "one short sentence to add to the image prompt that would fix the problems, or empty"}` });
  return ask(model, content, SYSTEM);
}

/** Pass 2: every hand, each cut out and zoomed, checked together in one call. */
async function handsCheck(model, image, hands) {
  const { w, h: H } = size(image);
  const crops = [];
  for (const h of hands.slice(0, 6)) {
    let [x0, y0, x1, y1] = (h.box ?? []).map(Number);
    if (![x0, y0, x1, y1].every((v) => Number.isFinite(v)) || x1 <= x0 || y1 <= y0) continue;
    // pad the box by half its size (reviewers draw tight, sometimes off-centre boxes)
    const pw = (x1 - x0) * 0.5, ph = (y1 - y0) * 0.5;
    x0 = Math.max(0, x0 - pw); y0 = Math.max(0, y0 - ph); x1 = Math.min(1, x1 + pw); y1 = Math.min(1, y1 + ph);
    const cw = Math.round((x1 - x0) * w), ch = Math.round((y1 - y0) * H);
    if (cw < 24 || ch < 24) continue;
    crops.push({ whose: h.whose ?? 'a hand', buf: jpeg(image, 512, `${cw}:${ch}:${Math.round(x0 * w)}:${Math.round(y0 * H)}`) });
  }
  if (!crops.length) return [];
  const content = crops.map((c) => block(c.buf));
  content.push({ type: 'text', text: `These ${crops.length} images are zoomed crops from one 3D CGI render, each around a hand: ${crops.map((c, i) => `image ${i + 1}: ${c.whose}`).join('; ')}.
For each crop, look closely at the hand. Count the digits you can see (thumb included); some may be hidden behind an object or by the pose, which is fine.
Is it anatomically correct: no extra, missing or fused fingers, no fingers growing from the wrong place, natural joints and finger lengths, not melted or blurred into a blob? If a crop has no hand, say so.
Reply as JSON: {"hands": [{"image": 1, "hand_in_crop": true, "digits_visible": 5, "hidden_by_pose": false, "ok": true, "severity": "major or minor or empty", "note": ""}]}` });
  const r = await ask(model, content, SYSTEM);
  return (r.hands ?? []).map((x, i) => ({ ...x, whose: crops[(Number(x.image) || i + 1) - 1]?.whose ?? `hand ${i + 1}`, ok: x.hand_in_crop === false ? true : x.ok !== false }));
}

// Labelled examples: eyes the art director rejected as creepy, and eyes they approved.
const BAD = ['eyes-bad-1', 'eyes-bad-2', 'eyes-bad-3'];
const GOOD = ['eyes-good-1', 'eyes-good-2', 'eyes-good-3'];
const EXAMPLES = [...BAD, ...GOOD];
let exampleBlocks = null;
async function examples() {
  if (!exampleBlocks) exampleBlocks = await Promise.all(EXAMPLES.map(async (n) => block(await readFile(new URL(`../art/review-examples/${n}.jpg`, import.meta.url)))));
  return exampleBlocks;
}

/** Cut a padded box out of an image, as JPEG. */
function cropBox(image, box, pad, w = 512) {
  const { w: W, h: H } = size(image);
  let [x0, y0, x1, y1] = (box ?? []).map(Number);
  if (![x0, y0, x1, y1].every((v) => Number.isFinite(v)) || x1 <= x0 || y1 <= y0) return null;
  const pw = (x1 - x0) * pad, ph = (y1 - y0) * pad;
  x0 = Math.max(0, x0 - pw); y0 = Math.max(0, y0 - ph); x1 = Math.min(1, x1 + pw); y1 = Math.min(1, y1 + ph);
  const cw = Math.round((x1 - x0) * W), ch = Math.round((y1 - y0) * H);
  if (cw < 24 || ch < 24) return null;
  return jpeg(image, w, `${cw}:${ch}:${Math.round(x0 * W)}:${Math.round(y0 * H)}`);
}

/** Pass 3: every face, zoomed, judged against the labelled eye examples. */
async function eyesCheck(model, image, faces) {
  const crops = faces.slice(0, 4).map((f) => ({ whose: f.whose ?? 'a face', buf: cropBox(image, f.box, 0.15, 640) })).filter((c) => c.buf);
  if (!crops.length) return [];
  const content = [...(await examples())];
  crops.forEach((c) => content.push(block(c.buf)));
  const nb = BAD.length, ng = GOOD.length, first = nb + ng + 1;
  content.push({ type: 'text', text: `Images 1-${nb} are REJECTED eyes: the art director found them creepy. The main fault is GLOWING IRISES: irises that look lit from inside, bright amber, yellow, orange or pale green, brighter or more saturated than natural eyes, often with heavy highlights. Other faults: glassy, too wide, staring, doll-like or lifeless.
Images ${nb + 1}-${nb + ng} are APPROVED eyes: deep natural iris colour (dark brown, deep grey-green) that is darker than the skin around it, soft relaxed lids, small gentle highlights, warm and alive.
Images ${first}-${first + crops.length - 1} are faces from a new render: ${crops.map((c, i) => `image ${i + first}: ${c.whose}`).join('; ')}.
Natural eye colours of the cast (fine as long as they don't glow): Alicia honey-brown, Daniel warm dark brown, Theo dark brown, Kai dark grey-green.
For each new face, judge only the eyes. Fail (severity "major") if the irises glow or look closer to the rejected examples than the approved ones, or if the eyes are mismatched in size, misaligned, looking different ways, warped or melted. Use "minor" only for something a player would barely notice.
Reply as JSON: {"faces": [{"image": ${first}, "ok": true, "severity": "major or minor or empty", "note": ""}]}` });
  const r = await ask(model, content, SYSTEM);
  return (r.faces ?? []).map((x, i) => ({ ...x, whose: crops[(Number(x.image) || i + first) - first]?.whose ?? `face ${i + 1}`, ok: x.ok !== false }));
}

function majors(whole, hands) {
  const out = [];
  for (const [k, c] of Object.entries(whole.checks ?? {})) if (c && c.ok === false && c.severity !== 'minor') out.push(`${k}: ${c.note}`);
  for (const h of hands) if (!h.ok && h.severity !== 'minor') out.push(`${h.kind ?? 'hand'} (${h.whose}): ${h.note}`);
  return out;
}
function minors(whole, hands) {
  const out = [];
  for (const [k, c] of Object.entries(whole.checks ?? {})) if (c && c.ok === false && c.severity === 'minor') out.push(`${k}: ${c.note}`);
  for (const h of hands) if (!h.ok && h.severity === 'minor') out.push(`${h.kind ?? 'hand'} (${h.whose}): ${h.note}`);
  return out;
}

/** Pass 4 (no model call): body proportions measured from the reviewer's landmarks. */
function proportions(figures) {
  const out = [];
  for (const f of figures ?? []) {
    const [crown, chin, hip, feet] = [f.crown_y, f.chin_y, f.hip_y, f.feet_y].map(Number);
    const head = chin - crown;
    if (!(head > 0.01)) continue;
    const who = f.whose ?? 'a person';
    if (f.pose === 'standing' && f.feet_visible && feet > chin) {
      const heads = (feet - crown) / head; // adults: about 7-8 heads tall
      const legs = f.hips_visible && hip > chin ? (feet - hip) / (feet - crown) : null; // about 0.45-0.5
      if (heads < 5) out.push({ ok: false, severity: 'major', whose: who, note: `head too big for the body: only ${heads.toFixed(1)} head-heights tall (an adult is about 7-8)` });
      if (legs !== null && legs < 0.36) out.push({ ok: false, severity: 'major', whose: who, note: `legs too short: ${(legs * 100).toFixed(0)}% of height (about 45-50% is natural)` });
    }
    if ((f.pose === 'standing' || f.pose === 'sitting') && f.hips_visible && hip > chin) {
      const torso = (hip - chin) / head; // chin to hip: about 2.5-3 head-lengths
      if (torso < 1.2) out.push({ ok: false, severity: 'major', whose: who, note: `torso too short: ${torso.toFixed(1)} head-lengths from chin to hip (about 2.5-3 is natural)` });
    }
  }
  return out;
}

export async function onePass(model, args) {
  const whole = await wholeImage(model, args);
  const [hands, eyes] = await Promise.all([
    handsCheck(model, args.image, whole.hands ?? []),
    eyesCheck(model, args.image, whole.faces ?? []),
  ]);
  hands.push(...eyes.map((e) => ({ ...e, kind: 'eyes' })));
  hands.push(...proportions(whole.figures).map((p) => ({ ...p, kind: 'proportions' })));
  return { model, whole, hands, majors: majors(whole, hands), minors: minors(whole, hands) };
}

/**
 * Review one image. args: { image (path), refs: [{name, path}], brief, empty }.
 * Returns { pass, score (lower is better), issues, minor, fix, passes }.
 */
export async function review(args) {
  const first = await onePass(REVIEWER, args);
  let final = first;
  const passes = [first];
  if (first.majors.length && CONFIRMER && CONFIRMER !== REVIEWER) {
    // a second, stronger opinion before we pay for a re-render
    final = await onePass(CONFIRMER, args);
    passes.push(final);
  }
  // Objective faults (a collage, people in an empty scene, stray text) and eye faults (the art
  // director's top complaint) stand if either reviewer saw them; the second opinion only overrides the rest.
  const OBJECTIVE = /^(single|empty|text|eyes|proportions)\b/;
  const issues = [...final.majors, ...(final === first ? [] : first.majors.filter((m) => OBJECTIVE.test(m) && !final.majors.includes(m)))];
  return {
    pass: issues.length === 0,
    score: issues.length * 10 + final.minors.length,
    issues,
    minor: final.minors,
    fix: issues.length ? (final.whole.fix || first.whole.fix || '') : '',
    passes: passes.map((p) => ({ model: p.model, majors: p.majors, minors: p.minors, hands: p.hands.map((h) => ({ kind: h.kind ?? 'hand', whose: h.whose, digits: h.digits_visible, ok: h.ok, note: h.note })) })),
  };
}

/** The scene description to judge against: the shot prompt without the style boilerplate. */
export function briefOf(shot, style) {
  let b = shot.prompt;
  for (const s of [style, shot.style].filter(Boolean)) b = b.split(s).join('');
  return b.replace(/\s+/g, ' ').trim().slice(0, 900);
}
export const isEmptyShot = (shot) => !shot.refs?.length && (/no people|empty room/i.test(shot.prompt) || ['studio', 'estab'].includes(shot.group) || shot.code.startsWith('VENUE.'));

// ---- CLI ----
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const arg = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
  const variant = arg('--variant');
  const ART = variant ? `art/${variant}` : 'art';
  const manifest = JSON.parse(await readFile(variant ? `content/media-manifest.${variant}.json` : 'content/media-manifest.json', 'utf8'));
  const byCode = new Map(manifest.shots.map((s) => [s.code, s]));
  const NAMES = { alicia: 'Alicia (the woman)', daniel: 'Daniel', theo: 'Theo', kai: 'Kai' };
  const jobs = [];
  for (const code of arg('--only')?.split(',') ?? []) {
    const shot = byCode.get(code);
    if (!shot) { console.error('unknown code', code); continue; }
    jobs.push({ code, image: `${ART}/raw/${code}.jpg`, refs: shot.refs.map((r) => ({ name: NAMES[r] ?? r, path: `${ART}/refs/${r}.jpg` })), brief: briefOf(shot, manifest.style), empty: isEmptyShot(shot) });
  }
  for (const f of arg('--files')?.split(',') ?? []) jobs.push({ code: f.split('/').pop(), image: f, refs: [], brief: 'A character portrait.', empty: false });
  await mkdir(TMP, { recursive: true });
  const results = {};
  const CONC = Number(arg('--concurrency') ?? 4);
  const queue = [...jobs];
  await Promise.all(Array.from({ length: CONC }, async () => { while (queue.length) { const j = queue.shift();
    try { results[j.code] = await review(j); }
    catch (e) { results[j.code] = { error: String(e).slice(0, 300) }; }
    const r = results[j.code];
    console.log(`${r.pass ? 'PASS' : r.error ? 'ERROR' : 'FAIL'} ${j.code}${r.issues?.length ? '  ' + r.issues.join(' | ') : ''}${r.minor?.length ? '  (minor: ' + r.minor.join(' | ') + ')' : ''}${r.error ? ' ' + r.error : ''}`);
  } }));
  if (arg('--out')) await writeFile(arg('--out'), JSON.stringify(results, null, 1));
  console.log(`review cost: ${spent.toFixed(4)} credits for ${jobs.length} images`);
}
