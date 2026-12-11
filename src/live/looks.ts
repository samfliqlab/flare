// Live look renders for the styling screen: the character stays in the venue, only the clothes change.
// Renders are cached by look (in memory and localStorage), so trying a combination again is instant.
import { itemById, story, type Slot } from '../content';
import { liveLook, liveReveal, liveSwap } from './ai';
import { avatarOf, avatarsOn, AVATARS } from '../game/avatar';
import { storageKey } from '../variant';

const KEY = storageKey('flare.looks.v1');
const cache = new Map<string, string>(loadCache());
const inflight = new Map<string, Promise<string>>();

function loadCache(): [string, string][] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
}
function saveCache() {
  try { localStorage.setItem(KEY, JSON.stringify([...cache].slice(-80))); } catch { /* full */ }
}

export const lookKey = (dateId: string, worn: Partial<Record<Slot, string>>) =>
  `${dateId}|${story.dates[dateId].slots.map((s) => worn[s] ?? '-').join(',')}${avatarsOn ? `|${avatarOf()}` : ''}`;

export const cachedLook = (key: string) => cache.get(key) ?? null;

export const personOf = (dateId: string): 'alicia' | 'daniel' | 'theo' | 'kai' | 'model' => {
  const d = story.dates[dateId];
  return !d.guy ? 'model' : d.who === 'HER' ? 'alicia' : (d.guy.toLowerCase() as 'daniel' | 'theo' | 'kai');
};

/** Render (or reuse) the current look. Resolves once the image has loaded. */
export function renderLook(proxy: string, dateId: string, worn: Partial<Record<Slot, string>>, timeoutMs: number): Promise<string> {
  const key = lookKey(dateId, worn);
  const hit = cache.get(key);
  if (hit) return Promise.resolve(hit);
  if (!inflight.has(key)) {
    const d = story.dates[dateId];
    const items = d.slots.map((s) => worn[s]).filter(Boolean).map((id) => itemById.get(id!)!);
    const person = personOf(dateId);
    const av = person === 'model' ? 'model' : avatarOf();
    const p = (avatarsOn
      ? liveLook({ proxy, avatar: av, rest: av === 'model' ? 'a plain nude-beige slip, barefoot' : AVATARS.find((a) => a.id === av)!.everyday, items, timeoutMs })
      : liveReveal({ proxy, dateId, setting: d.setting, who: d.who === 'HER' ? 'her' : 'him', person: personOf(dateId), items, timeoutMs, dress: true }))
      .then((url) => new Promise<string>((ok, bad) => { const im = new Image(); im.onload = () => ok(url); im.onerror = bad; im.src = url; }))
      .then((url) => { cache.set(key, url); saveCache(); return url; })
      .finally(() => inflight.delete(key));
    inflight.set(key, p);
  }
  return inflight.get(key)!;
}

/** A cached render that no longer loads (Runware URLs expire): drop it. */
export function forgetLook(key: string) { if (cache.delete(key)) saveCache(); }

// ---- CGI copy: the shots after a date, with her in the look the player chose (worker /swap)
const swapCache = new Map<string, Promise<string>>();
/** Start (or reuse) the live render of a post-date shot. Resolves once the image has loaded. */
export function swapShot(proxy: string, code: string, look: string, timeoutMs: number): Promise<string> {
  const key = `${code}|${avatarOf()}|${look}`;
  if (!swapCache.has(key)) {
    const p = liveSwap({ proxy, code, avatar: avatarOf(), look, timeoutMs })
      .then((url) => new Promise<string>((ok, bad) => { const im = new Image(); im.onload = () => ok(url); im.onerror = bad; im.src = url; }));
    p.catch(() => swapCache.delete(key));
    swapCache.set(key, p);
  }
  return swapCache.get(key)!;
}
