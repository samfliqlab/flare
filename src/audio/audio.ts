// Music: the main theme plays over the meta (title, opening, hub); each guy's theme plays inside his timeline.
// A change fades the old theme out, then fades the new one in. Music runs through WebAudio gain nodes, so the
// fades also work on iOS (where an audio element's volume is read-only). SFX are synthesised, no extra files.
const BASE = import.meta.env.BASE_URL;
export type Bed = 'main' | 'daniel' | 'theo' | 'kai';
const BEDS: Bed[] = ['main', 'daniel', 'theo', 'kai'];
const VOL = 0.42;
const OUT_MS = 900;
const IN_MS = 1800;

type Chan = { el: HTMLAudioElement; gain: GainNode | null };

class AudioManager {
  private chans = new Map<Bed, Chan>();
  private current: Bed | null = null;
  private ctx: AudioContext | null = null;
  private music: GainNode | null = null;    // all beds -> music -> filter -> out
  private filter: BiquadFilterNode | null = null;
  private unlocked = false;
  private switchTimer: number | undefined;
  private elFades = new Map<HTMLAudioElement, number>();
  muted = false;

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      this.ctx = new AudioContext();
      this.filter = this.ctx.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 20000; this.filter.Q.value = 0.7;
      this.music = this.ctx.createGain(); this.music.gain.value = 1;
      this.music.connect(this.filter); this.filter.connect(this.ctx.destination);
    } catch { this.ctx = null; }
    // iOS only lets a media element start inside a tap: prime every bed now, so later switches can start them.
    for (const b of BEDS) {
      const c = this.chan(b);
      if (b === this.current) continue;
      c.el.muted = true;
      c.el.play().then(() => { if (b !== this.current) c.el.pause(); c.el.muted = false; }).catch(() => { c.el.muted = false; });
    }
    if (this.current) { const want = this.current; this.current = null; this.play(want); }
    const resume = () => {
      this.ctx?.resume().catch(() => {});
      const c = this.current ? this.chans.get(this.current) : null;
      if (c && c.el.paused && !this.muted) { c.el.play().catch(() => {}); this.level(c, VOL, 800); }
    };
    window.addEventListener('pointerdown', resume, { passive: true });
    window.addEventListener('touchend', resume, { passive: true });
  }

  private chan(b: Bed): Chan {
    let c = this.chans.get(b);
    if (!c) {
      const el = new Audio(`${BASE}audio/${b}.mp3`);
      el.loop = true; el.preload = 'auto';
      let gain: GainNode | null = null;
      if (this.ctx && this.music) {
        try {
          const src = this.ctx.createMediaElementSource(el);
          gain = this.ctx.createGain(); gain.gain.value = 0;
          src.connect(gain); gain.connect(this.music);
          el.volume = 1;
        } catch { gain = null; }
      }
      if (!gain) el.volume = 0;
      c = { el, gain };
      this.chans.set(b, c);
    }
    return c;
  }

  /** Fade one bed to a level. Pauses it at the end of a fade to zero. */
  private level(c: Chan, to: number, ms: number) {
    if (c.gain && this.ctx) {
      const g = c.gain.gain; const now = this.ctx.currentTime;
      g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(to, now + ms / 1000);
      if (to === 0) window.setTimeout(() => { if (c.gain!.gain.value < 0.01) c.el.pause(); }, ms + 60);
      return;
    }
    const el = c.el;
    const prev = this.elFades.get(el); if (prev) cancelAnimationFrame(prev);
    const from = el.volume; const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      el.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k < 1) this.elFades.set(el, requestAnimationFrame(step));
      else { this.elFades.delete(el); if (to === 0) el.pause(); }
    };
    this.elFades.set(el, requestAnimationFrame(step));
  }

  /** Switch theme: fade the old one out, then fade the new one in. */
  play(b: Bed) {
    if (this.current === b) return;
    const prev = this.current;
    this.current = b;
    if (!this.unlocked) return;
    clearTimeout(this.switchTimer);
    if (prev) this.level(this.chan(prev), 0, OUT_MS);
    const start = () => {
      if (this.current !== b || this.muted) return;
      const c = this.chan(b);
      c.el.currentTime = 0;
      c.el.play().catch(() => {});
      this.level(c, VOL, IN_MS);
    };
    if (prev) this.switchTimer = window.setTimeout(start, OUT_MS * 0.8); else start();
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (!this.current || !this.unlocked) return;
    const c = this.chan(this.current);
    if (m) this.level(c, 0, 300);
    else { c.el.play().catch(() => {}); this.level(c, VOL, 600); }
  }

  /** The split: the music stutters, warps and filters down under a burst of digital noise. */
  shatter(ms = 2600) {
    const ctx = this.ctx; if (!ctx || this.muted) return;
    this.sfx('crack');
    const c = this.current ? this.chans.get(this.current) : null;
    const f = this.filter!.frequency; const mg = this.music!.gain;
    const now = ctx.currentTime; const end = now + ms / 1000;
    f.cancelScheduledValues(now); mg.cancelScheduledValues(now);
    // stutter: random gating and filter jumps
    for (let t = now; t < end; t += 0.06 + Math.random() * 0.09) {
      mg.setValueAtTime(Math.random() < 0.3 ? 0.05 : 1, t);
      f.setValueAtTime(300 + Math.random() * 4000, t);
    }
    mg.setValueAtTime(1, end); f.setValueAtTime(800, end); f.exponentialRampToValueAtTime(20000, end + 1.2);
    // tape warp on the theme itself
    if (c) {
      const el = c.el as HTMLAudioElement & { preservesPitch?: boolean; webkitPreservesPitch?: boolean };
      el.preservesPitch = false; el.webkitPreservesPitch = false;
      const t0 = performance.now();
      const warp = () => {
        const k = (performance.now() - t0) / ms;
        if (k >= 1) { el.playbackRate = 1; return; }
        el.playbackRate = 0.7 + Math.random() * 0.45;
        window.setTimeout(warp, 90 + Math.random() * 140);
      };
      warp();
    }
    for (let k = 0; k < 9; k++) window.setTimeout(() => this.sfx(Math.random() < 0.5 ? 'glitch' : 'static'), Math.random() * ms);
  }

  /** Short synthesised effects. */
  sfx(kind: 'tap' | 'glitch' | 'static' | 'flash' | 'crack' | 'hum' | 'chest' | 'common' | 'rare' | 'legendary' | 'chem' | 'coin' | 'fail' | 'whoosh') {
    const ctx = this.ctx; if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const out = ctx.createGain(); out.gain.value = 0.18; out.connect(ctx.destination);
    const tone = (freq: number, t: number, dur: number, type: OscillatorType = 'sine', vol = 1, slideTo?: number) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, now + t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, now + t + dur);
      g.gain.setValueAtTime(0.0001, now + t); g.gain.exponentialRampToValueAtTime(vol, now + t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, now + t + dur);
      o.connect(g); g.connect(out); o.start(now + t); o.stop(now + t + dur + 0.05);
    };
    const noise = (t: number, dur: number, vol = 0.6, hp = 800) => {
      const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
      const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const s = ctx.createBufferSource(); s.buffer = buf; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
      const g = ctx.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(out); s.start(now + t);
    };
    switch (kind) {
      case 'tap': tone(880, 0, 0.06, 'triangle', 0.35); break;
      case 'glitch': for (let k = 0; k < 6; k++) tone(80 + Math.random() * 1400, k * 0.03, 0.035, 'square', 0.3); noise(0, 0.16, 0.45, 2500); break;
      case 'static': noise(0, 0.08 + Math.random() * 0.15, 0.7, 3000 + Math.random() * 3000); tone(50 + Math.random() * 60, 0, 0.12, 'sawtooth', 0.35); break;
      case 'flash': tone(1800, 0, 0.5, 'sine', 0.5, 300); noise(0, 0.4, 0.25, 4000); break;
      case 'crack': noise(0, 0.7, 1, 200); tone(90, 0, 0.8, 'sawtooth', 0.5, 35); tone(2400, 0.02, 0.25, 'square', 0.15, 600); break;
      case 'hum': tone(110, 0, 1.6, 'sine', 0.4); tone(165, 0.1, 1.5, 'sine', 0.25); break;
      case 'chest': tone(220, 0, 0.5, 'triangle', 0.5, 660); break;
      case 'common': [523, 659].forEach((fq, i) => tone(fq, i * 0.08, 0.3, 'triangle', 0.4)); break;
      case 'rare': [523, 659, 784, 1046].forEach((fq, i) => tone(fq, i * 0.08, 0.45, 'triangle', 0.45)); break;
      case 'legendary': [392, 523, 659, 784, 1046, 1318].forEach((fq, i) => tone(fq, i * 0.09, 0.9, 'sine', 0.5)); noise(0.5, 0.9, 0.2, 5000); break;
      case 'chem': tone(988, 0, 0.18, 'sine', 0.35); tone(1318, 0.07, 0.25, 'sine', 0.3); break;
      case 'coin': tone(1568, 0, 0.08, 'square', 0.18); tone(2093, 0.06, 0.12, 'square', 0.15); break;
      case 'fail': tone(330, 0, 0.35, 'triangle', 0.4, 180); break;
      case 'whoosh': noise(0, 0.35, 0.35, 1200); break;
    }
  }
}

export const audio = new AudioManager();
