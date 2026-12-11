// Prompt director: a stronger vision model writes each image prompt.
//
// The manifest's shot prompts are short story beats ("The figure turns. Hood falls.") plus a one-line
// description of who is in them. Image models follow that loosely, and with a set layout or a parent
// image as image 1 they often drift from the character references. The director looks at the actual
// images that will go to the image model (the set or parent image and each character reference),
// reads the beat, and writes one concrete frame: who is where, which reference image is which person,
// that person's face and hair in detail (from a character sheet written once per character), pose,
// framing that keeps hands simple, outfit, light.
// On a retry it gets the reviewer's findings and the previous prompt, and rewrites rather than appends.
//
//   characterSheets(artDir)  -> { alicia: '...', ... }   (cached in <art>/refs/sheets.json)
//   direct({ shot, images, sheets, retry })               -> { prompt, cost }
import { readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { runware } from './runware.mjs';

export const DIRECTOR = process.env.FLARE_DIRECTOR ?? 'anthropic:claude@opus-4.8';
const NAMES = { alicia: 'Alicia', daniel: 'Daniel', theo: 'Theo', kai: 'Kai' };
const jpeg = (path, w) => execFileSync('ffmpeg', ['-v', 'error', '-i', path, '-vf', `scale='min(${w},iw)':-2`, '-q:v', '3', '-f', 'mjpeg', '-'], { maxBuffer: 32e6 });
const block = (buf) => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: buf.toString('base64') } });

let spent = 0;
export const directorCost = () => spent;

async function ask(content, wantJson = true) {
  for (let k = 0; ; k++) {
    try {
      const [r] = await runware([{ taskType: 'textInference', model: DIRECTOR, includeCost: true, messages: [{ role: 'user', content }] }], { retries: 2 });
      spent += Number(r.cost) || 0;
      const text = r.text ?? '';
      if (!wantJson) return text.trim();
      const m = text.match(/\{[\s\S]*\}/);
      if (!m) throw new Error(`no JSON in reply: ${text.slice(0, 200)}`);
      return JSON.parse(m[0]);
    } catch (e) {
      if (k >= 2) throw e;
      await new Promise((ok) => setTimeout(ok, 3000 * (k + 1)));
    }
  }
}

/** A precise visual description of each character, written once from their reference image. */
export async function characterSheets(art) {
  const path = `${art}/refs/sheets.json`;
  const sheets = JSON.parse(await readFile(path, 'utf8').catch(() => '{}'));
  let changed = false;
  for (const r of Object.keys(NAMES)) {
    if (sheets[r]) continue;
    sheets[r] = (await ask([block(jpeg(`${art}/refs/${r}.jpg`, 900)), { type: 'text', text: `This is the character reference for ${NAMES[r]}, a lead in a 3D CGI otome romance game. Write the identity description an image model needs to draw this exact person again in other scenes: apparent age and ethnicity, face shape, jaw and chin, cheekbones, eyes (shape, lid, colour), brows, nose, lips, skin tone, hair (colour, length, texture, parting, how it falls), and any signature details (jewellery, scar, mole). Leave out clothing, pose, background and lighting. One dense paragraph of about 70 words, plain description, no preamble.` }], false)).replace(/\s+/g, ' ');
    changed = true;
  }
  if (changed) await writeFile(path, JSON.stringify(sheets, null, 2));
  return sheets;
}

const RULES = `Write the prompt for ONE still frame. Rules:
- Start by saying which input image is which, e.g. "Image 1 is the set layout to keep. Image 2 is Theo: <his identity description>." Use the identity descriptions given below, word for word or nearly, and say to keep that exact face and hair from that image.
- Then describe the frame concretely: camera distance and angle, who is where in the frame, pose, expression, gaze, outfit, the light. Resolve a story beat that describes motion ("turns", "walks in") into one clear frozen moment.
- Keep everything the beat and the scene note ask for: the same people, outfits, props, place and mood. Do not add people. Do not drop anyone who has a reference image.
- Hands are the weak spot of image models. Choose a pose that keeps hands simple: relaxed at the side, in a pocket, holding one simple object, or out of frame. Hands touching each other, laced fingers or two people's hands intertwined only when the beat needs it, and then seen simply (one hand resting over the other, from the side).
- If the frame is full length, say "full length, head to toe, natural adult proportions". Otherwise pick the framing that suits the beat (waist-up, chest-up, close-up).
- It must read as one continuous picture: never a split screen, panels or the same person twice.
- If it is a point-of-view memory, the woman whose eyes we see through is never shown (at most her hands).
- If image 1 is a set layout or a previous image to edit, say to keep its layout, architecture and camera (or, for an edit, everything except what changes).
- Do not describe the rendering style or quality; that is added separately. No headings, no lists: flowing sentences, at most 1100 characters.
Reply as JSON: {"prompt": "..."}`;

/**
 * shot: the manifest shot. images: [{ role: 'set'|'parent'|'ref', path, ref? }] in the order the image
 * model will receive them. sheets: characterSheets(). retry: { previous, issues } on a re-render.
 */
export async function direct({ shot, images, sheets, retry }) {
  const before = spent;
  const content = [];
  const lines = [];
  images.forEach((im, i) => {
    content.push(block(jpeg(im.path, im.role === 'ref' ? 512 : 768)));
    if (im.role === 'set') lines.push(`Image ${i + 1}: the grey clay layout of the set (the image model turns it into the finished scene).`);
    else if (im.role === 'parent') lines.push(`Image ${i + 1}: the previous image, which this one edits.`);
    else lines.push(`Image ${i + 1}: the reference for ${NAMES[im.ref]}. Identity description: ${sheets[im.ref]}`);
  });
  content.push({ type: 'text', text: `You direct the art for a 3D CGI otome romance visual novel, writing prompts for an image model that receives the images above as references.
${lines.join('\n')}
The story beat and scene note for this image (code ${shot.code}):
"""${shot.prompt}"""
${retry ? `A previous render from this prompt was rejected by the art review:\nPrevious prompt: """${retry.previous}"""\nProblems: ${retry.issues}\nRewrite the prompt so these problems don't happen again (change pose or framing if that's what it takes), keeping the beat.\n` : ''}
${RULES}` });
  const r = await ask(content);
  return { prompt: String(r.prompt ?? '').trim(), cost: spent - before };
}
