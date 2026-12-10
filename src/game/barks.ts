// The Fragment's hub barks (docs/prototype-script-v2.md, "Fragment hub barks").
// One random line per trigger, never the same line twice in a row.
import type { Save } from '../state/save';

export type BarkTrigger = 'enterHub' | 'wardrobe' | 'freePull' | 'common' | 'rare' | 'legendary' | 'memoryBoard' | 'high' | 'fail' | 'idle' | 'chemMilestone' | 'design' | 'store';

const LINES: Record<Exclude<BarkTrigger, 'enterHub'> | 'stabHigh' | 'stabMid' | 'stabLow' | 'enter', string[]> = {
  enter: ['You\'re back! Something came back with you. A smell. Oranges? Keep going.', 'Oh good, you\'re alive. Mostly.', 'While you were gone I remembered a song. Just the hum. It\'s mine, I think.', 'I counted the seconds you were gone. Don\'t ask why. I don\'t know why.'],
  wardrobe: ['Clothes. The fate of reality rests on clothes. Fine.', 'Wear the shiny one. Trust me. I have no idea why I trust me.'],
  freePull: ['Free pull. Even I can\'t complain about free.'],
  common: ['Cute. Practical. Like a cardigan with feelings.'],
  rare: ['Ooh. That one hums. I like things that hum.'],
  legendary: ['...Okay. Okay. I felt that one. Don\'t look at me.'],
  memoryBoard: ['Every time you jump, I get a little more back. Maybe one day, my name.'],
  stabHigh: ['Holding. Barely. Like your posture.'],
  stabMid: ['That glass thing looks worse. I don\'t like it. I don\'t know why I don\'t like it.'],
  stabLow: ['Alicia. I\'m serious now. Do something good. Fast.'],
  high: ['I felt that. Something clicked back into place.', 'He really likes you. And I just remembered rain on a window. Weird.'],
  fail: ['That cost us. I felt it in my... whatever I have.'],
  idle: ['Three men. One you. Zero answers. Love that for us.', 'Daniel\'s still outside, by the way. He brought soup.'],
  chemMilestone: ['Something came back. A voice. Not yours. Keep going.'],
  design: ['Redecorating during a multiverse collapse. Bold. I respect it.', 'Brick. Definitely brick. I don\'t know why I know that.'],
  store: ['Gems. Shiny little bribes for the universe.'],
};

let last = '';
export function bark(t: BarkTrigger, s: Save): string | null {
  let pool: string[];
  if (t === 'enterHub') {
    const band = !s.stabVisible ? [] : s.stab > 40 ? LINES.stabHigh : s.stab >= 20 ? LINES.stabMid : LINES.stabLow;
    pool = Math.random() < 0.35 && band.length ? band : LINES.enter;
  } else pool = LINES[t];
  if (!pool?.length) return null;
  const options = pool.length > 1 ? pool.filter((l) => l !== last) : pool;
  last = options[Math.floor(Math.random() * options.length)];
  return last;
}
