// Flow test for the CGI copy: avatar sheet -> grey-mannequin plates -> live swap with the avatar,
// then a date look built from item cards and swapped into the rest of the date.
// Usage: node scripts/flow-demo.mjs [--step avatars,looks,plates,finals,live] [--only id,id]
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { runware, download } from './runware.mjs';

const args = process.argv.slice(2);
const arg = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const STEPS = (arg('--step') ?? 'avatars,looks,plates,finals,live').split(',');
const ONLY = arg('--only')?.split(',') ?? null;
const FORCE = args.includes('--force');
const MODEL = 'bfl:flux@3-image-klein';
const OUT = 'art/cgi/flow';
await mkdir(OUT, { recursive: true });
const exists = (f) => access(f).then(() => true, () => false);
const manifest = JSON.parse(await readFile('content/media-manifest.cgi.json', 'utf8'));
const STYLE = manifest.style;
const sheetsTxt = JSON.parse(await readFile('art/cgi/refs/sheets.json', 'utf8'));

const uuidFile = `${OUT}/uuids.json`;
const uuids = (await exists(uuidFile)) ? JSON.parse(await readFile(uuidFile, 'utf8')) : {};
async function up(file) {
  if (uuids[file]) return uuids[file];
  const buf = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', 'scale=\'min(1536,iw)\':-2', '-q:v', '3', '-f', 'mjpeg', '-'], { maxBuffer: 5e7 });
  const [r] = await runware([{ taskType: 'imageUpload', image: `data:image/jpeg;base64,${buf.toString('base64')}` }]);
  uuids[file] = r.imageUUID;
  await writeFile(uuidFile, JSON.stringify(uuids, null, 1));
  return r.imageUUID;
}
let cost = 0; const log = [];
async function render(file, prompt, images, [w, h] = [768, 1376]) {
  if (!FORCE && (await exists(file))) return file;
  const task = { taskType: 'imageInference', model: MODEL, width: w, height: h, numberResults: 1, outputFormat: 'JPG', includeCost: true, positivePrompt: prompt.slice(0, 2900) };
  if (images.length) task.inputs = { referenceImages: await Promise.all(images.map(up)) };
  let r;
  for (let k = 0; ; k++) {
    try { [r] = await runware([task]); break; }
    catch (e) { if (k >= 8) throw e; console.log('retry', file, String(e).slice(0, 90)); await new Promise((ok) => setTimeout(ok, 25000)); }
  }
  cost += Number(r.cost) || 0;
  await download(r.imageURL, file);
  log.push({ file, prompt, images, cost: r.cost });
  console.log('ok', file, r.cost);
  return file;
}
const want = (id) => !ONLY || ONLY.includes(id);

// ---- the cast (approved sheets)
export const SHEET = {
  daniel: 'art/cgi/sheets/daniel.gpt.1.jpg', theo: 'art/cgi/sheets/theo.gpt.1.jpg', kai: 'art/cgi/sheets/kai.gptP.1.jpg',
  gwen: 'art/cgi/sheets/gwen.gptB.1.jpg', connor: 'art/cgi/sheets/connor.gptS.1.jpg', maya: 'art/cgi/sheets/maya.gptS.1.jpg',
};

// ---- avatar presets (skin, hair, eyes, everyday clothing); two takes each = the one reroll
export const AVATARS = {
  alicia: { name: 'Alicia', skin: 'Warm olive', hair: 'Long chestnut waves', eyes: 'Honey brown', clothes: 'Cream knit + jeans',
    who: sheetsTxt.alicia.replace(/^Alicia is /, ''), outfit: 'a cream fine-knit sweater tucked into straight blue jeans and white sneakers', face: 'art/cgi/refs/alicia.jpg' },
  nia: { name: 'Nia', skin: 'Deep brown', hair: 'Long box braids', eyes: 'Dark brown', clothes: 'Denim jacket + black jeans',
    who: 'a young woman in her early twenties with deep brown skin, an oval face with high cheekbones, full lips, dark brown almond eyes (natural, never glowing), long black box braids half tied up, small gold stud earrings', outfit: 'a light-wash denim jacket over a plain white tee, black skinny jeans and black ankle boots' },
  rose: { name: 'Rose', skin: 'Fair, freckled', hair: 'Copper shoulder waves', eyes: 'Grey-green', clothes: 'Cardigan + pleated skirt',
    who: 'a young woman in her early twenties with fair skin and light freckles across her nose, a heart-shaped face, grey-green eyes (natural, never glowing), wavy shoulder-length copper-red hair with a side part', outfit: 'a soft sage cardigan over a white camisole, a pleated cream midi skirt and brown loafers' },
};
const avatarFile = (id, k) => `${OUT}/avatar.${id}.${k}.jpg`;

// ---- the date looks for T01 (Theo, HER; slots dress, shoes, handbag, jacket)
export const LOOKS = {
  street: { name: 'Street artist', items: ['HC18', 'HC20', 'HC23', 'HC24'], desc: 'a paint-splattered denim shirt dress, white-and-black high-top canvas sneakers, a patchwork fabric tote bag and an oversized olive bomber jacket' },
  pastel: { name: 'Pastel night', items: ['HC25', 'HC28', 'HC27', 'HC29'], desc: 'a mint-green satin slip dress, retro cream platform sandals, a small beaded mini bag and a cropped natural linen blazer worn open' },
  gala: { name: 'Gala (off-vibe)', items: ['HC36', 'HC37', 'HC40', 'HC39'], desc: 'a floor-length black column gown, silver strappy heels, a pearl minaudiere clutch and a cropped black tuxedo jacket' },
};
async function itemGrid(look) {
  const f = `${OUT}/items.${look}.jpg`;
  if (await exists(f)) return f;
  const ins = LOOKS[look].items.flatMap((i) => ['-i', `art/raw/ITEM.${i}.jpg`]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...ins, '-filter_complex', '[0]scale=512:512[a];[1]scale=512:512[b];[2]scale=512:512[c];[3]scale=512:512[d];[a][b][c][d]xstack=inputs=4:layout=0_0|w0_0|0_h0|w0_h0', '-q:v', '3', f]);
  return f;
}
const lookFile = (av, k, look) => `${OUT}/look.${av}.${k}.${look}.jpg`;

// ---- shots: finals (no Alicia) and plates (Alicia as a grey mannequin)
const MANNEQUIN = 'a smooth featureless matte grey clay mannequin of a young woman standing in for her: life size, natural adult female proportions, posed and acting exactly as she is described, a smooth bald grey head with no face details and no hair, no clothes and no colour, the whole figure one plain grey clay material';
export const SHOTS = {
  'OP00.3.1': { kind: 'final', title: 'Little Bean, morning', beat: 'Kai already at their usual table, two cups waiting. He looks up, half-smile.', set: 'art/raw/CLAY.LITTLE_BEAN.jpg', guys: ['kai'],
    prompt: 'A cosy neighbourhood cafe in warm morning light. Kai sits at a small corner table by the window with two coffee cups waiting in front of him, looking up toward the camera with a reserved half-smile. He wears a charcoal wool overcoat over a black knit sweater.' },
  'D01.1.1': { kind: 'plate', title: 'Dorm hallway, freshman week', beat: 'Alicia holding a box of fabric. A tall guy trips over a box and lands at her feet.', guys: ['daniel'],
    prompt: 'A crowded college dorm hallway on move-in day, cardboard moving boxes stacked everywhere, warm afternoon light from a window at the end. WOMAN stands in the middle holding an open cardboard box full of folded fabric, looking down in surprise. Daniel, in a navy hoodie and jeans, has tripped over a box and sits sprawled on the floor at her feet, looking up at her sheepishly. Exactly two people in the shot: the woman standing and Daniel on the floor (only one Daniel); the hallway behind them is empty.' },
  'T01.2.2': { kind: 'final', title: 'Doyle kitchen, evening', beat: 'Close on the phone: a text from Gwen.', guys: [],
    prompt: 'Close-up of a smartphone lying face up on a warm wooden kitchen counter in the evening, screen lit with a chat app showing a few pink message bubbles (no readable text), a mug of tea and a sketchbook beside it, soft warm pendant light, cosy family kitchen blurred behind. No people, no hands, no faces anywhere.', style: 'Polished real-time 3D game environment art, Unreal Engine 5 style still life from a premium otome romance game, not a photograph: clean stylised materials, cinematic lighting with gentle bloom, shallow depth of field. An empty scene with no people at all. No captions, no watermark.' },
  'T01.2.3': { kind: 'final', title: 'The Low Note, he sees her', beat: 'Theo at the bar stands up when she walks in. He stares, then grins.', guys: ['theo'],
    prompt: 'Her point of view walking into a small dim Bushwick bar: candles in jars, old records on the wall, a record player glowing behind the bar. Theo has just stood up from his bar stool and is staring toward the camera, starting to grin. He wears a vintage open camp-collar shirt with a faded print over a white tee, black jeans, a faint smudge of green paint on one knuckle.' },
  'T01.3.1': { kind: 'plate', title: 'The Low Note, corner booth', beat: 'Alicia and Theo in a corner booth. A faint smudge of green paint on his knuckle.', guys: ['theo'], date: true,
    prompt: 'A small dim Bushwick bar, candles in jars on the table, a record playing, warm amber light. WOMAN and Theo sit together in a worn leather corner booth, angled toward each other, drinks on the table; the woman is seated on the left, Theo on the right, a faint smudge of green paint on his knuckle. Theo wears a vintage open camp-collar shirt over a white tee.' },
  'T01.4.2': { kind: 'plate', title: 'Bushwick, 1 a.m.', beat: 'The figure turns. The hood falls. It\'s Theo, paint on his cheek.', set: 'art/raw/CLAY.BUSHWICK_STREET.jpg', guys: ['theo'], date: true,
    prompt: 'An empty Bushwick street at 1 a.m., wet asphalt reflecting streetlights. On a huge brick wall a half-finished mural of the woman\'s own face glows in green light. Theo stands on a ladder against the wall, half turned toward the street, his dark hoodie hood fallen back, a smear of green paint on his cheek, a spray can in his hand. WOMAN stands on the pavement in the foreground left, seen from behind at three-quarter angle, looking up at him.' },
};
const plateFile = (code) => `${OUT}/plate.${code}.jpg`;
const finalFile = (code) => `${OUT}/final.${code}.jpg`;
const liveFile = (code, av, k, look) => `${OUT}/live.${code}.${av}.${k}${look ? '.' + look : ''}.jpg`;

function sceneRefs(shot, lead = []) {
  const images = [...lead]; const notes = [];
  if (shot.set) { images.push(shot.set); notes.push(`Image ${images.length} is the grey clay set: keep its layout, architecture and camera, and give every surface real materials, colour and light.`); }
  for (const g of shot.guys) { images.push(SHEET[g]); notes.push(`Image ${images.length} is ${g[0].toUpperCase() + g.slice(1)}'s character sheet: keep his face, hair and build exactly (ignore the grey sheet clothes; dress him as described).`); }
  return { images, notes };
}

// 1. avatar sheets
if (STEPS.includes('avatars')) {
  await Promise.all(Object.entries(AVATARS).filter(([id]) => want(id)).flatMap(([id, a]) => [1, 2].map(async (k) => {
    const images = ['art/cgi/sheets/gwen.gptB.1.jpg']; const notes = ['Image 1 is ANOTHER character from the same game, given only for the sheet layout, art style and render quality: do NOT copy her face, hair, skin tone or freckles.'];
    if (a.face) { images.push(a.face); notes.push(`Image ${images.length} shows this exact woman's face and hair: keep them exactly.`); }
    const prompt = `Character reference turnaround sheet for a premium 3D CGI otome romance game: polished real-time Unreal Engine 5 style character render, not a photograph, smooth stylised skin, strand-rendered hair, natural realistic eyes (never glowing).
The character: ${a.who}.
Layout on a pure white seamless studio background with soft even studio light: the same woman shown six times, all the same height and scale, evenly spaced, not overlapping. Left to right: full body front view, full body three-quarter view, full body side profile, full body back view, each standing straight in a relaxed neutral pose, feet on the floor. To the right: two head-and-shoulders close-ups stacked, front and side profile.
She wears the same outfit in every view: ${a.outfit}.
Natural adult proportions, both eyes level and the same size. No text, no labels. ${notes.join(' ')}`;
    await render(avatarFile(id, k), prompt, images, [1536, 864]);
  })));
}

// 2. date looks: avatar sheet + the four item cards -> one full-body look reference
if (STEPS.includes('looks')) {
  const jobs = [];
  for (const [id, a] of Object.entries(AVATARS)) if (want(id)) for (const k of [1, 2]) for (const [look, L] of Object.entries(LOOKS)) jobs.push((async () => {
    const grid = await itemGrid(look);
    const prompt = `${STYLE}
Full-body fashion reference of exactly one woman (a single person, shown once) on a plain light-grey studio background, standing in a relaxed three-quarter pose, head to toe in frame.
Image 1 is her character sheet: keep her face, skin tone, eyes and her exact hairstyle, length and colour (braids stay braids, curls stay curls), but NOT her clothes there.
Image 2 shows four clothing item cards: dress them all on her together, matching each item's colour, material and shape exactly: ${L.desc}.`;
    await render(lookFile(id, k, look), prompt, [avatarFile(id, k), grid]);
  })());
  await Promise.all(jobs);
}

// 3. plates and finals
if (STEPS.includes('plates') || STEPS.includes('finals')) {
  await Promise.all(Object.entries(SHOTS).filter(([c, s]) => want(c) && STEPS.includes(s.kind === 'plate' ? 'plates' : 'finals')).map(async ([code, s]) => {
    const { images, notes } = sceneRefs(s);
    const text = s.prompt.replace('WOMAN', 'A grey clay mannequin standing in for the woman').replace(/the woman/g, 'the mannequin');
    const prompt = `${s.style ?? STYLE}\nScene: ${text}${s.kind === 'plate' ? `\nThe woman is ${MANNEQUIN}. Everyone and everything else is fully finished.` : ''}\n${notes.join(' ')}`;
    await render(s.kind === 'plate' ? plateFile(code) : finalFile(code), prompt, images);
  }));
}

// 4. live: plate + avatar (or date look) -> the shot the player sees
if (STEPS.includes('live')) {
  const jobs = [];
  for (const [code, s] of Object.entries(SHOTS)) if (s.kind === 'plate') for (const [id, a] of Object.entries(AVATARS)) if (want(id) || want(code)) for (const k of [1, 2]) for (const look of s.date ? Object.keys(LOOKS) : [null]) jobs.push(async () => {
    const images = look ? [plateFile(code), avatarFile(id, k), lookFile(id, k, look)] : [plateFile(code), avatarFile(id, k)];
    const notes = [];
    for (const g of s.guys) { images.push(SHEET[g]); notes.push(`Image ${images.length} is ${g[0].toUpperCase() + g.slice(1)}'s character sheet, only to keep his face right; leave him as he is in image 1.`); }
    const clothes = look ? `wearing exactly the date outfit shown in image 3 (${LOOKS[look].desc}), not the clothes in image 2` : `wearing exactly the outfit in image 2 (${a.outfit})`;
    const prompt = `${STYLE}
Image 1 is a finished scene in which a grey clay mannequin stands in for a woman. Replace the mannequin with the woman in image 2: the same face, skin tone, eyes and exact hairstyle, ${clothes}. Put her exactly where the mannequin is, with the same pose, gesture, scale and direction, lit by the scene's own light. Keep everything else in image 1 the same: the camera, the set, the light and every other person. No grey mannequin and no mannequin stand may remain.${code === 'T01.4.2' ? ' The huge mural on the brick wall must be repainted as a portrait of HER face and hair (from image 2), in the same green light.' : ''}
Scene: ${s.prompt.replace('WOMAN', 'The woman')}
${notes.join(' ')}`;
    await render(liveFile(code, id, k, look), prompt, images);
  });
  // run in small batches to stay friendly with the shared balance
  for (let i = 0; i < jobs.length; i += 6) await Promise.all(jobs.slice(i, i + 6).map((j) => j()));
}

// ---- full mix-and-match for T01: two cards per slot, 16 looks per avatar; every image pre-built per avatar
export const SLOTS = ['dress', 'shoes', 'handbag', 'jacket'];
export const PICKS = {
  dress: [['HC18', 'a paint-splattered denim shirt dress'], ['HC25', 'a mint-green satin slip dress']],
  shoes: [['HC20', 'white-and-black high-top canvas sneakers'], ['HC28', 'retro cream platform sandals']],
  handbag: [['HC23', 'a patchwork fabric tote bag'], ['HC27', 'a small beaded mini bag']],
  jacket: [['HC24', 'an oversized olive bomber jacket'], ['HC29', 'a cropped natural linen blazer worn open']],
};
export const COMBOS = [...Array(16).keys()].map((n) => SLOTS.map((_, i) => ((n >> (3 - i)) & 1 ? 'b' : 'a')).join(''));
const comboItems = (c) => SLOTS.map((sl, i) => PICKS[sl][c[i] === 'a' ? 0 : 1]);
const comboLook = (av, c) => `${OUT}/look.${av}.1.${c}.jpg`;
const comboLive = (code, av, c) => `${OUT}/live.${code}.${av}.1.${c}.jpg`;
const heroFile = (av) => `${OUT}/hero.${av}.jpg`;

if (STEPS.includes('hero')) {
  await Promise.all(Object.entries(AVATARS).filter(([id]) => want(id)).map(([id, a]) => render(heroFile(id), `${STYLE}
Full-body portrait of exactly one young woman standing in a relaxed, confident pose, head to toe in frame, centred, looking softly toward the camera with a small smile, in a moody creative fashion studio at night: clothing racks, a dress form, warm practical lights and a gentle aurora glow through a skylight.
Image 1 is her character sheet: keep her face, skin tone, eyes, exact hairstyle and her outfit exactly (${a.outfit}).`, [avatarFile(id, 1)])));
}
if (STEPS.includes('combos')) {
  const { copyFile } = await import('node:fs/promises');
  for (const id of Object.keys(AVATARS)) {
    for (const [c, old] of [['aaaa', 'street'], ['bbbb', 'pastel']]) {
      if (!(await exists(comboLook(id, c)))) await copyFile(lookFile(id, 1, old), comboLook(id, c));
      for (const code of ['T01.3.1', 'T01.4.2']) if (!(await exists(comboLive(code, id, c)))) await copyFile(liveFile(code, id, 1, old), comboLive(code, id, c));
    }
  }
  const lookJobs = [];
  for (const id of Object.keys(AVATARS)) if (want(id)) for (const c of COMBOS) lookJobs.push(async () => {
    const it = comboItems(c);
    const grid = `${OUT}/items.${c}.jpg`;
    if (!(await exists(grid))) execFileSync('ffmpeg', ['-v', 'error', '-y', ...it.flatMap(([i]) => ['-i', `art/raw/ITEM.${i}.jpg`]), '-filter_complex', '[0]scale=512:512[a];[1]scale=512:512[b];[2]scale=512:512[c];[3]scale=512:512[d];[a][b][c][d]xstack=inputs=4:layout=0_0|w0_0|0_h0|w0_h0', '-q:v', '3', grid]);
    const desc = it.map(([, d]) => d).join(', ');
    await render(comboLook(id, c), `${STYLE}
Full-body fashion reference of exactly one woman (a single person, shown once) on a plain light-grey studio background, standing in a relaxed three-quarter pose, head to toe in frame.
Image 1 is her character sheet: keep her face, skin tone, eyes and her exact hairstyle, length and colour (braids stay braids, curls stay curls), but NOT her clothes there.
Image 2 shows four clothing item cards: dress them all on her together, matching each item's colour, material and shape exactly: ${desc}.`, [avatarFile(id, 1), grid]);
  });
  for (let i = 0; i < lookJobs.length; i += 6) await Promise.all(lookJobs.slice(i, i + 6).map((j) => j()));
  const liveJobs = [];
  for (const id of Object.keys(AVATARS)) if (want(id)) for (const c of COMBOS) for (const code of ['T01.3.1', 'T01.4.2']) liveJobs.push(async () => {
    const s = SHOTS[code];
    const desc = comboItems(c).map(([, d]) => d).join(', ');
    const prompt = `${STYLE}
Image 1 is a finished scene in which a grey clay mannequin stands in for a woman. Replace the mannequin with the woman in image 2: the same face, skin tone, eyes and exact hairstyle, wearing exactly the date outfit shown in image 3 (${desc}), not the clothes in image 2. Put her exactly where the mannequin is, with the same pose, gesture, scale and direction, lit by the scene's own light. Keep everything else in image 1 the same: the camera, the set, the light and every other person. No grey mannequin and no mannequin stand may remain.
Scene: ${s.prompt.replace('WOMAN', 'The woman')}
Image 4 is Theo's character sheet, only to keep his face right; leave him as he is in image 1.`;
    await render(comboLive(code, id, c), prompt, [plateFile(code), avatarFile(id, 1), comboLook(id, c), SHEET.theo]);
  });
  for (let i = 0; i < liveJobs.length; i += 6) await Promise.all(liveJobs.slice(i, i + 6).map((j) => j()));
}

// ---- partial outfits: every state of the four slots ('_' empty, 'a', 'b'), so each change shows a render
if (STEPS.includes('partials')) {
  const states = [];
  for (let n = 0; n < 81; n++) { let c = '', m = n; for (let i = 0; i < 4; i++) { c = '_ab'[m % 3] + c; m = Math.floor(m / 3); } if (c.includes('_')) states.push(c); }
  const COVERS = { dress: 'the dress replaces her own top and trousers or skirt', shoes: 'the shoes replace her own shoes', handbag: 'she carries the bag', jacket: 'the jacket replaces any jacket or cardigan of her own and is worn over everything' };
  const jobs = [];
  for (const [id, a] of Object.entries(AVATARS)) if (want(id)) for (const c of states) jobs.push(async () => {
    const chosen = SLOTS.map((sl, i) => (c[i] === '_' ? null : [sl, ...PICKS[sl][c[i] === 'a' ? 0 : 1]])).filter(Boolean);
    const images = [avatarFile(id, 1), ...chosen.map(([, i]) => `art/raw/ITEM.${i}.jpg`)];
    const pieces = chosen.map(([sl, , d], k) => `image ${k + 2} is ${d} (${COVERS[sl]})`).join('; ');
    const prompt = `${STYLE}
Full-body fashion reference of exactly one woman (a single person, shown once) on a plain light-grey studio background, standing in a relaxed three-quarter pose, head to toe in frame.
Image 1 is her character sheet: keep her face, skin tone, eyes and her exact hairstyle, length and colour (braids stay braids, curls stay curls).
${chosen.length ? `She wears her own everyday outfit from image 1 (${a.outfit}), except for these pieces from the item cards, matching each one's colour, material and shape exactly: ${pieces}.` : `She wears exactly her own everyday outfit from image 1 (${a.outfit}).`}`;
    await render(comboLook(id, c), prompt, images);
  });
  for (let i = 0; i < jobs.length; i += 6) await Promise.all(jobs.slice(i, i + 6).map((j) => j()));
}
const logFile = `${OUT}/log.json`;
const old = (await exists(logFile)) ? JSON.parse(await readFile(logFile, 'utf8')) : [];
await writeFile(logFile, JSON.stringify([...old, ...log], null, 1));
console.log('cost', cost.toFixed(4));
