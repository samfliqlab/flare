// Parses docs/prototype-script-v2.md (the plain-text script format) into game JSON:
//   content/story.json  episodes -> flat node lists (with nested branches)
//   content/items.json  every wearable item (basics, commons, rares, legendaries)
// Usage: node scripts/parse-script.mjs [--script docs/prototype-script-v3.md --out content/cgi]
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const argv = process.argv.slice(2);
const opt = (k, d) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : d);
const SRC = opt('--script', 'docs/prototype-script-v2.md');
const OUTDIR = opt('--out', 'content');
const md = await readFile(SRC, 'utf8');

// ---------- story ----------
const blocks = [...md.matchAll(/```text\n([\s\S]*?)```/g)].map((m) => m[1]);
const KEYWORDS = new Set(['IMG', 'NAR', 'FX', 'PU', 'ROLL', 'CHEM', 'STAB', 'PULL', 'DATE', 'RESULT', 'GOTO', 'UNLOCK', 'END', 'PLACEHOLDER', 'SYSTEM', 'MEMORY', 'RESULT_FIXED', 'AFTER_FIRST_EPISODE', 'CHAR', 'CHOICE', 'PLACE', 'TIMELINE', 'FIRST', 'LATER']);
const GUYS = ['DANIEL', 'THEO', 'KAI'];

function chemOf(s) {
  const m = s.match(/CHEM:\s*(DANIEL|THEO|KAI)\s*([+-]\d+(?:\.\d+)?)(\s*\(offscreen\))?/);
  return m ? { guy: m[1], n: Number(m[2]) } : null;
}

/** One content line (outside of special blocks) -> node(s). */
function lineNodes(raw, ctx) {
  const line = raw.trim();
  if (!line) return [];
  let m;
  if ((m = line.match(/^(FIRST|LATER):\s*(.*)$/))) return lineNodes(m[2], ctx).map((n) => ({ ...n, cond: m[1].toLowerCase() }));
  if ((m = line.match(/^IMG(?:\[([\w.]+)\])?:\s*(.*)$/))) return [{ t: 'img', code: m[1] ?? ctx.nextImg(), text: m[2] }];
  if ((m = line.match(/^PLACE(?:\[([\w.]+)\])?:\s*(.*)$/))) return [{ t: 'place', code: m[1] ?? null, name: m[2] }];
  if ((m = line.match(/^TIMELINE:\s*(DANIEL|THEO|KAI|MAIN)$/))) return [{ t: 'timeline', guy: m[1] }];
  if (line.startsWith('CHAR:')) return [];
  if ((m = line.match(/^NAR:\s*(.*?)(\s*->\s*replay DATE (\w+))?$/))) {
    const out = [{ t: 'nar', text: m[1] }];
    if (m[2]) out.push({ t: 'replayDate', id: m[3] });
    return out;
  }
  if ((m = line.match(/^FX:\s*([A-Z0-9]+)(?:\s*\(([^)]*)\))?(.*)$/))) {
    const out = [{ t: 'fx', fx: m[1], note: m[2] ?? '' }];
    if (/GOTO HUB/.test(m[3])) out.push({ t: 'exitEpisode' });
    return out;
  }
  if ((m = line.match(/^STAB:\s*(show|=\s*[\d.]+|[+-]\s*[\d.]+)\s*(?:\((.*)\))?/))) {
    const v = m[1].replace(/\s/g, '');
    if (v === 'show') return [{ t: 'stab', op: 'show' }];
    if (v.startsWith('=')) return [{ t: 'stab', op: 'set', n: Number(v.slice(1)), note: m[2] ?? '' }];
    return [{ t: 'stab', op: 'add', n: Number(v), note: m[2] ?? '' }];
  }
  if ((m = line.match(/^CHEM:/))) { const c = chemOf(line); return c ? [{ t: 'chem', ...c }] : []; }
  if ((m = line.match(/^PLACEHOLDER:\s*(.*)$/))) return [{ t: 'placeholder', code: ctx.nextImg(), text: m[1] }];
  if ((m = line.match(/^DATE:\s*(\w+)/))) return [{ t: 'date', id: m[1] }];
  if ((m = line.match(/^PULL:\s*(FREE|PAID|GIFT)/))) return [{ t: 'pull', kind: m[1] }];
  if (line === 'END') return [{ t: 'end' }];
  if (line.startsWith('AFTER_FIRST_EPISODE')) return [];
  // Dialogue: NAME (paren): text
  if ((m = line.match(/^([A-Z][A-Z]+(?: [A-Z]+)?)\s*(?:\(([^)]*)\))?:\s*(.*)$/)) && !KEYWORDS.has(m[1])) {
    let text = m[3];
    let tone = m[2] ?? '';
    const lead = text.match(/^\(([^)]*)\)\s*(.*)$/); // "KAI: (beat) You've got plans"
    if (lead) { tone = tone ? `${tone}, ${lead[1]}` : lead[1]; text = lead[2]; }
    return [{ t: 'say', who: m[1], tone, text }];
  }
  return [{ t: 'unknown', text: line }];
}

function parseOption(text) {
  // 'A: "Do you want me..." -> CHEM: KAI +2'
  const [body, eff = ''] = text.split(/\s*->\s*/, 2);
  const effects = [];
  const c = chemOf(eff);
  if (c) effects.push({ t: 'chem', ...c });
  const tr = eff.match(/CONNOR trust \+(\d+)/);
  if (tr) effects.push({ t: 'flag', key: 'connorTrust', n: Number(tr[1]) });
  return { text: body.replace(/^"(.*)"$/, '“$1”').replace(/"/g, '”').replace(/“([^”]*)”/g, '“$1”'), effects };
}

const episodes = {};
const dates = {};
for (const block of blocks.filter((b) => b.includes("== EPISODE"))) {
  const lines = block.split('\n');
  let ep = null;
  let scene = null;
  let imgN = 0;
  const ctx = { nextImg: () => `${scene}.${++imgN}` };
  let i = 0;
  const peekIndented = () => i + 1 < lines.length && /^\s{2,}\S/.test(lines[i + 1]);
  const takeIndented = () => { const out = []; while (peekIndented()) out.push(lines[++i]); return out; };

  for (; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();
    if (!line) continue;
    let m;
    if ((m = line.match(/^== EPISODE (\w+) \| (.*?) \| (\w+)$/))) {
      ep = { id: m[1], title: m[2], timeline: m[3], nodes: [] };
      episodes[ep.id] = ep;
      continue;
    }
    if ((m = line.match(/^# SCENE ([\w.]+) \| (\w+) \| (.*)$/))) {
      scene = m[1]; imgN = 0;
      ep.nodes.push({ t: 'scene', id: m[1], loc: m[2], time: m[3] });
      continue;
    }
    if ((m = line.match(/^DATE (\w+)$/))) {
      const def = { id: m[1] };
      for (const l of takeIndented()) {
        const mm = l.trim().match(/^(\w+):\s*(.*)$/);
        if (mm) def[mm[1].toLowerCase()] = mm[2];
      }
      const list = (s) => (s ?? '').split(/,\s*/).map((x) => x.trim()).filter(Boolean);
      dates[def.id] = {
        id: def.id,
        who: def.who.split(' ')[0],
        guy: GUYS.includes(def.guy.split(' ')[0]) ? def.guy.split(' ')[0] : null,
        setting: def.setting,
        settingTags: list(def.setting_tags),
        tasteTags: list(def.taste_tags.replace(/\(.*\)/, '')),
        class: def.class.split(' ')[0] === 'NONE' ? null : def.class.split(' ')[0],
        slots: list(def.slots),
        brief: def.brief,
        tips: def.tutorial_tips ? list(def.tutorial_tips) : undefined,
      };
      continue;
    }
    if ((m = line.match(/^RESULT:\s*(HIGH|PASS|FAIL|ANY)/))) {
      const branch = [];
      for (const l of takeIndented()) branch.push(...lineNodes(l, ctx));
      const last = ep.nodes[ep.nodes.length - 1];
      if (last?.t === 'result') last.branches[m[1]] = branch;
      else ep.nodes.push({ t: 'result', branches: { [m[1]]: branch } });
      continue;
    }
    if ((m = line.match(/^CHOICE ([\w.]+)(?:\s*\(date choice (\d)\))?/))) {
      const node = { t: 'choice', id: m[1], date: !!m[2], options: [], pu: null, roll: false, replies: null };
      for (const l of takeIndented()) {
        const s = l.trim();
        let mm;
        if ((mm = s.match(/^([AB])>\s*(.*)$/))) { node.replies ??= {}; (node.replies[mm[1]] ??= []).push(...lineNodes(mm[2], ctx)); }
        else if ((mm = s.match(/^([AB]):\s*(.*)$/))) node.options.push({ id: mm[1], ...parseOption(mm[2]) });
        else if ((mm = s.match(/^PU:\s*(.*)$/))) node.pu = mm[1].split(/,\s*/);
        else if (s === 'ROLL') node.roll = true;
        else if ((mm = s.match(/^->\s*([A-Z]+)(?:\s*\(([^)]*)\))?:\s*(.*)$/))) {
          // shared or per-option reply: "(A) Great question. (B) Rude."
          const who = mm[1], tone = mm[2] ?? '', text = mm[3];
          const per = [...text.matchAll(/\(([AB])\)\s*([^(]*)/g)];
          node.replies = per.length
            ? Object.fromEntries(per.map((p) => [p[1], [{ t: 'say', who, tone, text: p[2].trim() }]]))
            : { A: [{ t: 'say', who, tone, text }], B: [{ t: 'say', who, tone, text }] };
        }
      }
      ep.nodes.push(node);
      continue;
    }
    if ((m = line.match(/^PULL:\s*(FREE|PAID|GIFT)/))) {
      const node = { t: 'pull', kind: m[1] };
      for (const l of takeIndented()) {
        const mm = l.trim().match(/^RESULT_FIXED:\s*(\w+)/);
        if (mm) node.fixed = mm[1];
      }
      ep.nodes.push(node);
      continue;
    }
    if ((m = line.match(/^MEMORY:\s*(\w+)/))) {
      const node = { t: 'memory', id: m[1], nodes: [] };
      for (const l of takeIndented()) node.nodes.push(...lineNodes(l, ctx));
      ep.nodes.push(node);
      continue;
    }
    if ((m = line.match(/^SYSTEM:\s*(.*)$/))) {
      const text = m[1];
      const sub = takeIndented().map((l) => l.trim());
      if (/^GRANT starter basics/.test(text)) ep.nodes.push({ t: 'system', op: 'grantBasics' });
      else if ((m = text.match(/UNLOCK memory card (\w+)/))) ep.nodes.push({ t: 'system', op: 'unlockMemory', id: m[1] });
      else if (/tap a shard/.test(text)) ep.nodes.push({ t: 'system', op: 'split' });
      else if (/tutorial highlights/.test(text)) ep.nodes.push({ t: 'system', op: 'hubTutorial', steps: sub.map((s) => s.replace(/^\d+\.\s*/, '')) });
      else if (/return to hub/.test(text)) ep.nodes.push({ t: 'system', op: 'toHub' });
      else ep.nodes.push({ t: 'system', op: 'note', text });
      continue;
    }
    if (!ep) continue;
    ep.nodes.push(...lineNodes(raw, ctx));
  }
}

const unknown = Object.values(episodes).flatMap((e) => JSON.stringify(e.nodes).match(/"t":"unknown","text":"[^"]*"/g) ?? []);
if (unknown.length) console.warn('Unparsed lines:\n' + unknown.join('\n'));

// ---------- items ----------
function tableAfter(heading) {
  const at = md.indexOf(heading);
  if (at < 0) throw new Error(`no section ${heading}`);
  const rest = md.slice(at).split('\n');
  const rows = [];
  let started = false;
  for (const l of rest.slice(1)) {
    if (l.startsWith('|')) { started = true; rows.push(l); }
    else if (started) break;
  }
  const [head, , ...body] = rows;
  const cols = head.split('|').slice(1, -1).map((c) => c.trim());
  return body.map((r) => {
    const cells = r.split('|').slice(1, -1).map((c) => c.trim().replace(/\\_/g, '_'));
    return Object.fromEntries(cols.map((c, k) => [c, cells[k]]));
  });
}
const tags = (s) => (s ?? '').split(/,\s*/).map((x) => x.trim()).filter((x) => x && x !== '-');
function powerUps(s) {
  if (!s || s === '-' || s === 'none') return [];
  return s.split(/\s*\+\s*/).map((p) => { const [cat, st] = p.trim().split(/\s+/); return { cat, stars: Number(st) }; });
}

const items = [];
for (const r of tableAfter('**Hers (18)**')) items.push({ id: r.id, name: r.name, for: 'her', slot: r.slot, guy: null, rarity: 'basic', taste: tags(r.taste), setting: tags(r.setting), class: null, pu: [], memory: null });
for (const r of tableAfter('**His (12, worn by any guy)**')) items.push({ id: r.id, name: r.name, for: 'him', slot: r.slot, guy: null, rarity: 'basic', taste: tags(r.taste), setting: tags(r.setting), class: null, pu: [], memory: null });
for (const [heading, who] of [['## Commons for her (50)', 'her'], ['## Commons for him (50)', 'him']]) {
  for (const r of tableAfter(heading)) items.push({ id: r.id, name: r.name, for: who, slot: r.slot, guy: r.guy, rarity: 'common', taste: tags(r.taste), setting: tags(r.setting), class: r.class, pu: powerUps(r['power-up']), memory: r['memory (POV photo)'] });
}
for (const r of tableAfter('**Rares**')) items.push({ id: r.id, name: r.name, for: r.for, slot: r.slot, guy: r.guy, rarity: 'rare', taste: tags(r.taste), setting: tags(r.setting), class: r.class, pu: powerUps(r['power-up']), memory: /No memory/i.test(r['memory scene']) ? null : r['memory scene'].replace(/^GIFT PULL\.\s*/, '') });
for (const r of tableAfter('**Legendaries**')) items.push({ id: r.id, name: r.name, for: r.for, slot: r.slot, guy: r.guy, rarity: 'legendary', taste: tags(r.taste), setting: tags(r.setting), class: r.class, pu: powerUps(r['power-ups']), memory: r['cinematic (POV)'] });

await mkdir(OUTDIR, { recursive: true });
await writeFile(`${OUTDIR}/story.json`, JSON.stringify({ episodes, dates }, null, 1));
await writeFile(`${OUTDIR}/items.json`, JSON.stringify(items, null, 1));
const imgs = Object.values(episodes).flatMap((e) => JSON.stringify(e).match(/"t":"(img|placeholder)"/g) ?? []).length;
console.log(`episodes ${Object.keys(episodes).join(',')}; dates ${Object.keys(dates).join(',')}; images ${imgs}; items ${items.length} (${['basic', 'common', 'rare', 'legendary'].map((r) => items.filter((x) => x.rarity === r).length).join('/')})`);
