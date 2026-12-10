// Date scoring (docs/prototype-script-v1.md, "Prototype numbers").
// Taste fit up to 30 and setting fit up to 30, spread evenly over the date's slots.
// Memory boosts: worn items whose memory is with this guy AND whose class matches the date add
// common +5%, rare +15%, legendary +30%, summed, applied once, capped at x1.5.
import { config, itemById, type DateDef, type ResultKey, type Slot } from '../content';

export interface SlotScore { slot: Slot; itemId: string | null; taste: number; setting: number; boost: number }
export interface Breakdown { taste: number; setting: number; base: number; mult: number; total: number; result: ResultKey | 'ANY'; slots: SlotScore[] }

export function scoreDate(date: DateDef, worn: Partial<Record<Slot, string>>): Breakdown {
  const per = (max: number) => max / date.slots.length;
  const slots: SlotScore[] = date.slots.map((slot) => {
    const it = worn[slot] ? itemById.get(worn[slot]!) : undefined;
    if (!it) return { slot, itemId: null, taste: 0, setting: 0, boost: 0 };
    const taste = it.taste.some((t) => date.tasteTags.includes(t)) ? per(config.score.tasteMax) : 0;
    const setting = it.setting.some((t) => date.settingTags.includes(t)) ? per(config.score.settingMax) : 0;
    const boost = date.guy && it.guy === date.guy && it.class === date.class && it.rarity !== 'basic'
      ? (config.score.boost as Record<string, number>)[it.rarity] ?? 0 : 0;
    return { slot, itemId: it.id, taste, setting, boost };
  });
  const taste = Math.round(slots.reduce((a, s) => a + s.taste, 0));
  const setting = Math.round(slots.reduce((a, s) => a + s.setting, 0));
  const base = taste + setting;
  const mult = Math.min(config.score.boostCap, 1 + slots.reduce((a, s) => a + s.boost, 0));
  const total = Math.round(base * mult);
  const result: ResultKey | 'ANY' = !date.guy ? 'ANY' : total >= config.results.HIGH.min ? 'HIGH' : total >= config.results.PASS.min ? 'PASS' : 'FAIL';
  return { taste, setting, base, mult: Math.round(mult * 100) / 100, total, result, slots };
}

/** Live hint for one item card: does it hit his taste / the setting / a memory boost? */
export function itemHints(date: DateDef, itemId: string) {
  const it = itemById.get(itemId)!;
  return {
    taste: it.taste.some((t) => date.tasteTags.includes(t)),
    setting: it.setting.some((t) => date.settingTags.includes(t)),
    boost: !!date.guy && it.guy === date.guy && it.class === date.class && it.rarity !== 'basic',
  };
}
