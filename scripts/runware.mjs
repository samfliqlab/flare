// Minimal Runware client. Reads RUNWARE_API_KEY from the environment.
// In the Claude cloud environment the network proxy injects the key, so any value works there.
// Run with NODE_USE_ENV_PROXY=1 behind an HTTPS proxy (npm scripts set it).
import { randomUUID } from 'node:crypto';

const KEY = process.env.RUNWARE_API_KEY || 'proxy-injected';

export async function runware(tasks, { retries = 3 } = {}) {
  let held = 0;
  for (let attempt = 0; ; attempt++) {
    let json = {}, status = 0;
    try {
      const res = await fetch('https://api.runware.ai/v1', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
        body: JSON.stringify(tasks.map((t) => ({ taskUUID: randomUUID(), ...t }))),
      });
      status = res.status;
      json = await res.json().catch(() => ({}));
      if (res.ok && !json.errors?.length) return json.data;
    } catch (e) { json = { errors: [String(e)] }; }
    // Runware holds credit for every request in flight; when the balance is all held, wait for it
    // to free up instead of failing (this doesn't count as a retry).
    if (JSON.stringify(json.errors ?? '').includes('concurrentRequestLimitExceeded') && held < 40) {
      held++; attempt--;
      if (held === 1 || held % 4 === 0) console.error(`[runware] balance held by requests in flight; waiting (${tasks[0]?.taskType} ${tasks[0]?.model ?? ''})`);
      await new Promise((r) => setTimeout(r, 15000));
      continue;
    }
    if (attempt >= retries) throw new Error(`Runware ${status}: ${JSON.stringify(json.errors ?? json).slice(0, 800)}`);
    await new Promise((r) => setTimeout(r, 2500 * (attempt + 1)));
  }
}

export async function download(url, path) {
  const { writeFile } = await import('node:fs/promises');
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${res.status} ${url}`);
  await writeFile(path, Buffer.from(await res.arrayBuffer()));
}
