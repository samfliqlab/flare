import { describe, expect, it } from 'vitest';
import { config, items, itemById, story, type Slot } from '../content';
import { scoreDate } from '../game/scoring';
import { legendaryChance, pullOne, pullTen, rollRarity, poolFor, draw } from '../game/gacha';
import manifest from '../../content/media-manifest.json';
import cgiManifest from '../../content/media-manifest.cgi.json';
import { existsSync } from 'node:fs';

const seq = (vals: number[]) => { let i = 0; return () => vals[i++ % vals.length]; };

describe('content', () => {
  it('has 143 items with unique ids', () => {
    expect(items.length).toBe(143);
    expect(itemById.size).toBe(143);
  });
  it('has the prototype episodes and dates', () => {
    for (const e of ['OP00', 'HUB00', 'D01', 'T01', 'K01']) expect(story.episodes[e]).toBeTruthy();
    for (const d of ['TUT01', 'D01', 'T01', 'K01']) expect(story.dates[d]).toBeTruthy();
  });
  it('every item and story image has a media shot', () => {
    const codes = new Set((manifest as { shots: { code: string }[] }).shots.map((s) => s.code));
    for (const i of items) expect(codes.has(`ITEM.${i.id}`)).toBe(true);
    let n = 0;
    type N = { t: string; code?: string | null; nodes?: N[]; branches?: Record<string, N[]>; replies?: Record<string, N[]> };
    const walk = (ns: N[]) => {
      for (const node of ns) {
        if ((node.t === 'img' || node.t === 'place') && node.code) { n++; expect(codes.has(node.code) || existsSync(`public/media/${node.code}.webp`), node.code).toBe(true); }
        for (const sub of [node.nodes, ...Object.values(node.branches ?? {}), ...Object.values(node.replies ?? {})]) if (sub) walk(sub);
      }
    };
    for (const ep of Object.values(story.episodes) as unknown as { nodes: N[] }[]) walk(ep.nodes);
    expect(n).toBeGreaterThan(50);
  });
  it('every guy episode opens on a timeline card with first-jump lines', () => {
    for (const id of ['D01', 'T01', 'K01']) {
      const nodes = story.episodes[id].nodes as unknown as { t: string; cond?: string }[];
      expect(nodes.find((x) => x.t !== 'scene')?.t).toBe('timeline');
      expect(nodes.some((x) => x.cond === 'first')).toBe(true);
      expect(nodes.some((x) => x.cond === 'later')).toBe(true);
    }
  });
  it('the opening grants no chemistry', () => {
    expect(JSON.stringify(story.episodes.OP00.nodes)).not.toContain('"t":"chem"');
  });
});

describe('scoring', () => {
  const d = story.dates.D01;
  it('empty look fails', () => expect(scoreDate(d, {}).result).toBe('FAIL'));
  it('a fully matching look scores HIGH and boosts cap at x1.5', () => {
    const worn: Partial<Record<Slot, string>> = {};
    for (const slot of d.slots) {
      const best = items.filter((i) => i.slot === slot && i.taste.some((t) => d.tasteTags.includes(t)) && i.setting.some((t) => d.settingTags.includes(t)))
        .sort((a, b) => (b.rarity === 'legendary' ? 1 : 0) - (a.rarity === 'legendary' ? 1 : 0))[0];
      if (best) worn[slot] = best.id;
    }
    const s = scoreDate(d, worn);
    expect(s.mult).toBeLessThanOrEqual(config.score.boostCap);
    expect(s.total).toBe(Math.round(s.base * s.mult));
    if (s.base === config.score.tasteMax + config.score.settingMax) expect(s.result).toBe('HIGH');
  });
});

describe('gacha', () => {
  const fresh = { pity: 0, totalPulls: 0, hadLegendary: false };
  it('hard pity guarantees a legendary', () => expect(legendaryChance(config.pity.hard - 1)).toBe(1));
  it('base odds before soft pity', () => expect(legendaryChance(0)).toBe(config.odds.legendary));
  it('legendaryOnN forces the Nth pull', () =>
    expect(rollRarity(() => 0.99, { ...fresh, totalPulls: 2 }, { legendaryOnN: 3 })).toBe('legendary'));
  it('a 10-pull has a rare or better', () => {
    const r = pullTen(() => 0.99, {}, fresh);
    expect(r.items).toHaveLength(10);
    expect(r.items.some((i) => i.rarity !== 'common')).toBe(true);
  });
  it('timeline pool stays with his items', () => {
    for (const i of poolFor({ guy: 'DANIEL' }, 'common')) expect(i.guy).toBe('DANIEL');
  });
  it('legendary resets pity', () => {
    const r = pullOne(seq([0, 0]), {}, { pity: 30, totalPulls: 30, hadLegendary: false });
    expect(r.item.rarity).toBe('legendary');
    expect(r.state.pity).toBe(0);
  });
});

describe('cgi art set', () => {
  it('covers exactly the same shots as the main set', () => {
    const main = manifest.shots.map((s) => s.code).sort();
    const cgi = cgiManifest.shots.map((s) => s.code).sort();
    expect(cgi).toEqual(main);
  });
  it('keeps the same references for every shot', () => {
    const refs = new Map(manifest.shots.map((s) => [s.code, (s.refs ?? []).join()]));
    for (const s of cgiManifest.shots) expect((s.refs ?? []).join(), s.code).toBe(refs.get(s.code));
  });
});

describe('cgi draws', () => {
  const st = { pity: 0, totalPulls: 0, hadLegendary: false };
  it('a draw with a date picks items that fit that date', () => {
    for (const id of ['D01', 'T01', 'K01']) {
      const d = story.dates[id];
      const ctx = { guy: d.guy, for: d.who === 'HER' ? 'her' as const : 'him' as const, date: id };
      for (const i of poolFor(ctx, 'common')) {
        expect(d.slots, `${id} ${i.id}`).toContain(i.slot);
        expect(i.setting.some((t) => d.settingTags.includes(t)) || i.taste.some((t) => d.tasteTags.includes(t)), `${id} ${i.id}`).toBe(true);
      }
    }
  });
  it('two cards in one draw come from different slots when possible', () => {
    let rnd = 7;
    const rng = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 40; k++) {
      const r = draw(rng, { guy: 'KAI', for: 'her', date: 'K01' }, st, {}, 2);
      expect(r.items.length).toBe(2);
      expect(r.items[0].id).not.toBe(r.items[1].id);
      if (r.items.every((i) => i.rarity === 'common')) expect(r.items[0].slot).not.toBe(r.items[1].slot);
      expect(r.state.totalPulls).toBe(2);
    }
  });
  it('a ten-pull of two-card draws gives twenty cards with a rare', () => {
    const r = pullTen(() => 0.5, {}, st, {}, 2);
    expect(r.items.length).toBe(20);
    expect(r.items.some((i) => i.rarity !== 'common')).toBe(true);
  });
});
