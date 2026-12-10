// Music: the main theme plays over the meta (title, opening, hub); each guy's theme plays inside his timeline.
// Crossfades between beds. SFX are synthesised with WebAudio, so there are no extra files.
const BASE = import.meta.env.BASE_URL;
export type Bed = 'main' | 'daniel' | 'theo' | 'kai';
const BEDS: Bed[] = ['main', 'daniel', 'theo', 'kai'];
const VOL = 0.42;

class AudioManager {
  private els = new Map<Bed, HTMLAudioElement>();
  private current: Bed | null = null;
  private ctx: AudioContext | null = null;
  private fades = new Map<HTMLAudioElement, number>();
  private unlocked = false;
  muted = false;

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    try { this.ctx = new AudioContext(); } catch { /* none */ }
    for (const b of BEDS) {
      if (b === this.current) continue;
      const el = this.el(b);
      el.muted = true;
      el.play().then(() => { if (b !== this.current) el.pause(); el.muted = false; }).catch(() => { el.muted = false; });
    }
    if (this.current) { const c = this.current; this.current = null; this.play(c); }
    const resume = () => {
      const el = this.current ? this.els.get(this.current) : null;
      if (el && el.paused && !this.muted) { el.play().catch(() => {}); this.fade(el, VOL, 800); }
      this.ctx?.resume().catch(() => {});
    };
    window.addEventListener('pointerdown', resume, { passive: true });
  }

  private el(b: Bed) {
    let el = this.els.get(b);
    if (!el) { el = new Audio(`${BASE}audio/${b}.mp3`); el.loop = true; el.preload = 'auto'; el.volume = 0; this.els.set(b, el); }
    return el;
  }

  private fade(el: HTMLAudioElement, to: number, ms: number) {
    const prev = this.fades.get(el); if (prev) cancelAnimationFrame(prev);
    const from = el.volume; const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      el.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k < 1) this.fades.set(el, requestAnimationFrame(step));
      else { this.fades.delete(el); if (to === 0) el.pause(); }
    };
    this.fades.set(el, requestAnimationFrame(step));
  }

  play(b: Bed) {
    if (this.current === b) return;
    const prev = this.current;
    this.current = b;
    if (prev) this.fade(this.el(prev), 0, 1400);
    if (!this.unlocked) return;
    const el = this.el(b);
    if (this.muted) return;
    if (el.paused) el.play().catch(() => {});
    this.fade(el, VOL, 1600);
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (!this.current) return;
    const el = this.el(this.current);
    if (m) this.fade(el, 0, 300);
    else { el.play().catch(() => {}); this.fade(el, VOL, 600); }
  }

  /** Short synthesised effects. */
  sfx(kind: 'tap' | 'glitch' | 'flash' | 'crack' | 'hum' | 'chest' | 'common' | 'rare' | 'legendary' | 'chem' | 'coin' | 'fail' | 'whoosh') {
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
      case 'glitch': for (let k = 0; k < 5; k++) tone(120 + Math.random() * 900, k * 0.035, 0.04, 'square', 0.25); noise(0, 0.18, 0.4, 2000); break;
      case 'flash': tone(1800, 0, 0.5, 'sine', 0.5, 300); noise(0, 0.4, 0.25, 4000); break;
      case 'crack': noise(0, 0.5, 0.9, 300); tone(90, 0, 0.6, 'sawtooth', 0.4, 40); break;
      case 'hum': tone(110, 0, 1.6, 'sine', 0.4); tone(165, 0.1, 1.5, 'sine', 0.25); break;
      case 'chest': tone(220, 0, 0.5, 'triangle', 0.5, 660); break;
      case 'common': [523, 659].forEach((f, i) => tone(f, i * 0.08, 0.3, 'triangle', 0.4)); break;
      case 'rare': [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.08, 0.45, 'triangle', 0.45)); break;
      case 'legendary': [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.09, 0.9, 'sine', 0.5)); noise(0.5, 0.9, 0.2, 5000); break;
      case 'chem': tone(988, 0, 0.18, 'sine', 0.35); tone(1318, 0.07, 0.25, 'sine', 0.3); break;
      case 'coin': tone(1568, 0, 0.08, 'square', 0.18); tone(2093, 0.06, 0.12, 'square', 0.15); break;
      case 'fail': tone(330, 0, 0.35, 'triangle', 0.4, 180); break;
      case 'whoosh': noise(0, 0.35, 0.35, 1200); break;
    }
  }
}

export const audio = new AudioManager();
