// Typed access to the JSON in /content. story.json and items.json are generated from
// docs/prototype-script-v2.md by scripts/parse-script.mjs.
import storyJson from '../../content/story.json';
import itemsJson from '../../content/items.json';
import memoriesJson from '../../content/memories.json';
import studioJson from '../../content/studio.json';
import powerupsJson from '../../content/powerups.json';
import seasonsJson from '../../content/seasons.json';
import configJson from '../../content/config.json';
import { ART } from '../variant';

export type Guy = 'DANIEL' | 'THEO' | 'KAI';
export const GUYS: Guy[] = ['DANIEL', 'THEO', 'KAI'];
export type Timeline = 'MAIN' | Guy;
export type Rarity = 'basic' | 'common' | 'rare' | 'legendary';
export type Slot = 'dress' | 'shoes' | 'shirt' | 'pants' | 'handbag' | 'jacket';
export type PUCat = 'ALLURE' | 'POISE' | 'EASE' | 'CHAOS' | 'TENDER' | 'EDGE';
export type MemClass = 'SWEET' | 'DEVOTED' | 'ACHE' | 'SPICE';
export type ResultKey = 'HIGH' | 'PASS' | 'FAIL';

export interface PowerUp { cat: PUCat; stars: number }
export interface Item {
  id: string; name: string; for: 'her' | 'him'; slot: Slot; guy: Guy | null; rarity: Rarity;
  taste: string[]; setting: string[]; class: MemClass | null; pu: PowerUp[]; memory: string | null;
}

export interface Effect { t: 'chem'; guy: Guy; n: number }
export interface FlagEffect { t: 'flag'; key: string; n: number }
export interface Option { id: string; text: string; effects: (Effect | FlagEffect)[] }

export type Node =
  | { t: 'scene'; id: string; loc: string; time: string }
  | { t: 'img'; code: string; text: string }
  | { t: 'placeholder'; code: string; text: string }
  | { t: 'nar'; text: string; cond?: 'first' | 'later' }
  | { t: 'say'; who: string; tone: string; text: string; cond?: 'first' | 'later' }
  | { t: 'place'; code: string | null; name: string }
  | { t: 'timeline'; guy: Timeline }
  | { t: 'fx'; fx: string; note: string }
  | { t: 'chem'; guy: Guy; n: number }
  | { t: 'stab'; op: 'show' | 'set' | 'add'; n?: number; note?: string }
  | { t: 'choice'; id: string; date: boolean; options: Option[]; pu: PUCat[] | null; roll: boolean; replies: Record<string, Node[]> | null }
  | { t: 'pull'; kind: 'FREE' | 'PAID' | 'GIFT'; fixed?: string }
  | { t: 'date'; id: string }
  | { t: 'result'; branches: Partial<Record<ResultKey | 'ANY', Node[]>> }
  | { t: 'replayDate'; id: string }
  | { t: 'memory'; id: string; nodes: Node[] }
  | { t: 'system'; op: 'grantBasics' | 'unlockMemory' | 'split' | 'hubTutorial' | 'toHub' | 'note'; id?: string; steps?: string[]; text?: string }
  | { t: 'exitEpisode' }
  | { t: 'end' }
  // runtime-only nodes
  | { t: 'puReply'; who: string; text: string; thought: string };

export interface Episode { id: string; title: string; timeline: Timeline; nodes: Node[] }
export interface DateDef {
  id: string; who: 'HER' | 'HIM'; guy: Guy | null; setting: string; settingTags: string[]; tasteTags: string[];
  class: MemClass | null; slots: Slot[]; brief: string; tips?: string[];
}
export interface MemoryScene { guy: Guy; title: string; beats: { img: string; her?: boolean; lines: { who: string; text: string }[] }[] }
export interface StudioOption { id: string; label: string; desc: string; price: { coins?: number; gems?: number } }
export interface StudioSlot { id: string; label: string; options: StudioOption[] }
export interface PULine { choice: string; reply: string; thought: string }

export const story = storyJson as unknown as { episodes: Record<string, Episode>; dates: Record<string, DateDef> };
/** Rules that differ in the CGI idol copy: every draw gives two cards, so she starts with one basic per slot, and
 *  draws inside a timeline lean towards the coming date's vibe. */
export const RULES = ART === 'cgi'
  ? { cardsPerDraw: 2, vibeDraws: true, basics: new Set(['HB01', 'HB04', 'HB07', 'HB10', 'HB14', 'HB16', 'MB01', 'MB04', 'MB07', 'MB10']) as Set<string> | null }
  : { cardsPerDraw: 1, vibeDraws: false, basics: null as Set<string> | null };
export const items = (itemsJson as unknown as Item[]).filter((i) => i.rarity !== 'basic' || !RULES.basics || RULES.basics.has(i.id));
export const itemById = new Map(items.map((i) => [i.id, i]));
export const memoryScenes = memoriesJson as unknown as Record<string, MemoryScene>;
export const studio = studioJson as unknown as { slots: StudioSlot[] };
export const powerups = powerupsJson as unknown as {
  categories: Record<PUCat, { label: string; icon: string; color: string; examples: string[] }>;
  lines: Record<Guy, Record<PUCat, PULine[]>>;
};
export const seasons = seasonsJson as unknown as Record<Guy, { title: string; tagline: string; episodes: { id: string; title: string }[] }>;
export const config = configJson;

export const GUY_INFO: Record<Guy, { name: string; accent: string; short: string; timeline: string; vibe: string }> = {
  DANIEL: { name: 'Daniel Chen', short: 'Daniel', accent: '#e0a868', timeline: 'The College Slow Burn', vibe: 'Steady. Safe. Five years of almost.' },
  THEO: { name: 'Theo Astra', short: 'Theo', accent: '#ff8a7a', timeline: 'The Outlaw Artist', vibe: 'Night murals. Near misses. Wet paint.' },
  KAI: { name: 'Kai Vellistra', short: 'Kai', accent: '#7f9cff', timeline: 'The Guarded Billionaire', vibe: 'Galas. Glass rooftops. Not yet.' },
};
export const SPEAKER_COLOR: Record<string, string> = {
  DANIEL: GUY_INFO.DANIEL.accent, THEO: GUY_INFO.THEO.accent, KAI: GUY_INFO.KAI.accent,
  ALICIA: '#f3c9a8', FRAGMENT: '#b6ffcf', CONNOR: '#9fb7c9', MAYA: '#ffd2a1', NEWS: '#cfd6e6',
};
export const SLOT_LABEL: Record<Slot, string> = { dress: 'Dress', shoes: 'Shoes', shirt: 'Top', pants: 'Bottoms', handbag: 'Bag', jacket: 'Jacket' };
export const RARITY_LABEL: Record<Rarity, string> = { basic: 'Basic', common: 'Common', rare: 'Rare', legendary: 'Legendary' };
export const firstEpisodeOf: Record<Guy, string> = { DANIEL: 'D01', THEO: 'T01', KAI: 'K01' };
export const guyOfEpisode = (id: string): Guy | null => (id.startsWith('D') ? 'DANIEL' : id.startsWith('T') ? 'THEO' : id.startsWith('K') ? 'KAI' : null);
