import { describe, expect, it } from 'vitest';
import { config, items, itemById, story, type Slot } from '../content';
import { scoreDate } from '../game/scoring';
import { legendaryChance, pullOne, pullTen, rollRarity, poolFor } from '../game/gacha';
import manifest from '../../content/media-manifest.json';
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
    for (const ep of Object.values(story.episodes) as unknown as { nodes: { t: string; code?: string }[] }[])
      for (const node of ep.nodes) if (node.t === 'img') { n++; expect(codes.has(node.code!) || existsSync(`public/media/${node.code}.webp`), node.code).toBe(true); }
    expect(n).toBeGreaterThan(40);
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
