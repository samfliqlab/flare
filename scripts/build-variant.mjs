// Builds an art-set copy of the game into dist/<variant>/ (served at /<repo>/<variant>/).
// Run after the main build: it is the same app with VITE_ART set, its own base path, and the
// variant's media and live assets laid over the shared public/ files. Any image the variant
// lacks falls back to the main set's, so a partly generated variant still plays.
// Usage: node scripts/build-variant.mjs cgi   (BASE_PATH sets the main base, default /flare/)
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync } from 'node:fs';
const variant = process.argv[2];
if (!variant || !existsSync(`variants/${variant}`)) throw new Error(`no variants/${variant}`);
const base = `${process.env.BASE_PATH ?? '/flare/'}${variant}/`;
execFileSync('npx', ['vite', 'build', '--outDir', `dist/${variant}`, '--emptyOutDir'], {
  stdio: 'inherit', env: { ...process.env, BASE_PATH: base, VITE_ART: variant },
});
for (const dir of ['media', 'live', 'audio']) if (existsSync(`variants/${variant}/${dir}`)) cpSync(`variants/${variant}/${dir}`, `dist/${variant}/${dir}`, { recursive: true });
console.log(`built dist/${variant} at ${base}`);
