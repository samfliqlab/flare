// Uploads art/refs/*.webp to Runware once and records their imageUUIDs in art/refs/uploaded.json.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { runware } from './runware.mjs';
const path = 'art/refs/uploaded.json';
const out = JSON.parse(await readFile(path, 'utf8').catch(() => '{}'));
for (const f of await readdir('art/refs')) {
  if (!f.endsWith('.jpg')) continue;
  const name = f.replace('.jpg', '');
  if (out[name] && !process.argv.includes('--force')) continue;
  const b64 = (await readFile(`art/refs/${f}`)).toString('base64');
  const [r] = await runware([{ taskType: 'imageUpload', image: `data:image/jpeg;base64,${b64}` }]);
  out[name] = r.imageUUID;
}
await writeFile(path, JSON.stringify(out, null, 2));
console.log(out);
