// Animates the title sky (public/media/TITLE.SKY.webp) into a short seamless loop: public/media/TITLE.SKY.mp4
// Runware image-to-video (async), then ffmpeg makes it loop (forward + crossfade back to the start).
// Usage: NODE_USE_ENV_PROXY=1 node scripts/gen-title-video.mjs [model]
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { runware, download } from './runware.mjs';

const model = process.argv[2] || 'bytedance:2@2';
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'public/media/TITLE.SKY.webp', '-q:v', '3', 'art/raw/TITLE.SKY.base.jpg']);
const b64 = (await readFile('art/raw/TITLE.SKY.base.jpg')).toString('base64');
const [up] = await runware([{ taskType: 'imageUpload', image: `data:image/jpeg;base64,${b64}` }]);
const taskUUID = crypto.randomUUID();
await runware([{
  taskType: 'videoInference', taskUUID, model, deliveryMethod: 'async', duration: 5, width: 704, height: 1248, numberResults: 1, outputFormat: 'MP4',
  positivePrompt: 'Slow, calm, hypnotic motion: the aurora curtains ripple and drift gently across the night sky, stars twinkle softly, a faint golden solar glow pulses on the horizon. The camera is completely still. No people, no text.',
  frameImages: [{ inputImage: up.imageUUID, frame: 'first' }],
}]);
console.log('queued', taskUUID);
let url = null;
for (let k = 0; k < 90 && !url; k++) {
  await new Promise((ok) => setTimeout(ok, 8000));
  const r = await runware([{ taskType: 'getResponse', taskUUID }]).catch((e) => { console.log('poll', String(e).slice(0, 120)); return []; });
  const d = r.find((x) => x.videoURL);
  if (d) url = d.videoURL;
  else if (r[0]?.status) process.stdout.write(`${r[0].status} `);
}
if (!url) throw new Error('video timed out');
await download(url, 'art/raw/TITLE.SKY.raw.mp4');
// loop: play forward, then crossfade the end into the start
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'art/raw/TITLE.SKY.raw.mp4', '-filter_complex',
  '[0]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1:a=0,scale=540:-2,format=yuv420p[v]', '-map', '[v]', '-an', '-c:v', 'libx264', '-crf', '26', '-preset', 'slow', '-movflags', '+faststart', 'public/media/TITLE.SKY.mp4']);
console.log('ok public/media/TITLE.SKY.mp4');
