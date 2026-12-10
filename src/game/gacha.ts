// Outfit pulls. Every pull is one clothing item plus its memory.
// Odds 92 / 7 / 1. Pity: one shared counter; legendary odds rise from pull 60 and it is guaranteed at 70.
// Test switch: the Nth pull overall is a legendary (if none yet), so testers see one.
// Inside a timeline, pulls only give that guy's items; Wardrobe pulls can give anyone's.
import { config, items, type Guy, type Item, type Rarity } from '../content';

export interface PullContext { guy?: Guy | null; for?: 'her' | 'him' | null }
export interface PityState { pity: number; totalPulls: number; hadLegendary: boolean }
export interface PullOptions { forceRarity?: Rarity | null; legendaryOnN?: number | null; guaranteeRare?: boolean }

export function legendaryChance(pity: number) {
  const { softFrom, hard, softStep } = config.pity;
  if (pity + 1 >= hard) return 1;
  if (pity + 1 < softFrom) return config.odds.legendary;
  return Math.min(1, config.odds.legendary + softStep * (pity + 2 - softFrom));
}

export function rollRarity(rng: () => number, st: PityState, opt: PullOptions = {}): Rarity {
  if (opt.forceRarity && opt.forceRarity !== 'basic') return opt.forceRarity;
  if (opt.legendaryOnN && !st.hadLegendary && st.totalPulls + 1 === opt.legendaryOnN) return 'legendary';
  const r = rng();
  if (r < legendaryChance(st.pity)) return 'legendary';
  if (opt.guaranteeRare || r < legendaryChance(st.pity) + config.odds.rare) return 'rare';
  return 'common';
}

export function poolFor(ctx: PullContext, rarity: Rarity): Item[] {
  const all = items.filter((i) => i.rarity === rarity);
  const tiers: ((i: Item) => boolean)[] = [
    (i) => (!ctx.guy || i.guy === ctx.guy) && (!ctx.for || i.for === ctx.for),
    (i) => !ctx.guy || i.guy === ctx.guy,
    () => true,
  ];
  for (const t of tiers) { const p = all.filter(t); if (p.length) return p; }
  return all;
}

export function pullOne(rng: () => number, ctx: PullContext, st: PityState, opt: PullOptions = {}): { item: Item; state: PityState } {
  const rarity = rollRarity(rng, st, opt);
  const pool = poolFor(ctx, rarity);
  const item = pool[Math.floor(rng() * pool.length)];
  const legendary = rarity === 'legendary';
  return { item, state: { pity: legendary ? 0 : st.pity + 1, totalPulls: st.totalPulls + 1, hadLegendary: st.hadLegendary || legendary } };
}

/** 10-pull: at least one rare or better. */
export function pullTen(rng: () => number, ctx: PullContext, st: PityState, opt: PullOptions = {}) {
  const out: Item[] = [];
  let s = st;
  for (let k = 0; k < 10; k++) {
    const needRare = k === 9 && !out.some((i) => i.rarity !== 'common');
    const r = pullOne(rng, ctx, s, { ...opt, guaranteeRare: needRare, forceRarity: k === 0 ? opt.forceRarity : null });
    out.push(r.item); s = r.state;
  }
  return { items: out, state: s };
}
