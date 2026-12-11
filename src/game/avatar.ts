// The CGI copy lets the player pick who Alicia is (one of three pre-built avatars) and what she is called.
// Every image with her in it is pre-rendered once per avatar: those codes resolve to `<code>.<avatar>`.
import { ART } from '../variant';
import avatarCodes from '../../content/cgi/avatar-codes.json';

export interface Avatar { id: string; skin: string; hair: string; eyes: string; clothes: string; everyday: string }
export const AVATARS: Avatar[] = [
  { id: 'alicia', skin: 'Warm olive', hair: 'Long chestnut waves', eyes: 'Honey brown', clothes: 'Cream knit + jeans', everyday: 'a cream fine-knit sweater tucked into straight blue jeans and white sneakers' },
  { id: 'nia', skin: 'Deep brown', hair: 'Long box braids', eyes: 'Dark brown', clothes: 'Denim jacket + black jeans', everyday: 'a light-wash denim jacket over a plain white tee, black skinny jeans and black ankle boots' },
  { id: 'rose', skin: 'Fair, freckled', hair: 'Copper shoulder waves', eyes: 'Grey-green', clothes: 'Sage cardigan + pleated skirt', everyday: 'a soft sage cardigan over a white camisole, a pleated cream midi skirt and brown loafers' },
];
export const AVATAR_PRICE = 100;
export const avatarsOn = ART === 'cgi';

const perAvatar = new Set<string>(avatarsOn ? (avatarCodes as string[]) : []);
let current = 'alicia';
let name = 'Alicia';
export const setAvatar = (id: string | null, n: string) => { current = id ?? 'alicia'; name = n.trim() || 'Alicia'; };
export const avatarOf = () => current;

/** The file for a media code, given the chosen avatar. */
export const avatarCode = (code: string) => (perAvatar.has(code) ? `${code}.${current}` : code);

/** Story text with her chosen name in place of Alicia (and of Ally, the nickname, when she renamed herself). */
export function named(text: string): string {
  if (!avatarsOn || name === 'Alicia' || !text) return text;
  return text.replace(/\bAlicia\b/g, name).replace(/\bAlly\b/g, name).replace(/\bALICIA\b/g, name.toUpperCase());
}
export const herName = () => (avatarsOn ? name : 'Alicia');
