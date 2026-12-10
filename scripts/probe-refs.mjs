// Exits 0 when Runware accepts a reference image again (used to wait out outages).
import { readFile, writeFile } from 'node:fs/promises';
import { runware } from './runware.mjs';
const [up] = await runware([{ taskType: 'imageUpload', image: `data:image/jpeg;base64,${(await readFile('art/refs/kai.jpg')).toString('base64')}` }]);
try {
  await runware([{ taskType: 'imageInference', model: 'bfl:flux@3-image-klein', width: 512, height: 512, numberResults: 1, outputFormat: 'JPG', positivePrompt: 'portrait of the man in image 1', inputs: { referenceImages: [up.imageUUID] } }], { retries: 0 });
  console.log('refs OK'); process.exit(0);
} catch (e) { console.log('refs down:', String(e).slice(0, 120)); process.exit(1); }
