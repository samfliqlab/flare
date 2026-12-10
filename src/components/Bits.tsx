import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useGame } from '../state/store';
import { audio } from '../audio/audio';
import { itemById, type Item } from '../content';
import { mediaUrl } from './Media';

export const Gem = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><defs><linearGradient id="gg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#7dffc4" /><stop offset=".5" stopColor="#8fd8ff" /><stop offset="1" stopColor="#b48cff" /></linearGradient></defs><path d="M6 3h12l4 6-10 12L2 9z" fill="url(#gg)" stroke="#fff" strokeOpacity=".5" strokeWidth=".8" /><path d="M2 9h20M9 3 7 9l5 12 5-12-2-6" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth=".8" /></svg>
);
export const Coin = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#f1cf8a" stroke="#fff4d6" strokeWidth="1.2" /><path d="M12 6.5 13.6 10l3.8.3-2.9 2.4.9 3.7L12 14.4 8.6 16.4l.9-3.7-2.9-2.4 3.8-.3z" fill="#b8862f" /></svg>
);

export function Stars({ n }: { n: number }) { return <span style={{ letterSpacing: 1 }}>{'★'.repeat(n)}</span>; }

/** Timeline Stability meter (the cracked glass). */
export function StabMeter({ onClick }: { onClick?: () => void }) {
  const s = useGame((x) => x.save);
  if (!s.stabVisible) return null;
  const v = s.stab;
  const col = v > 40 ? '#7dffc4' : v >= 20 ? '#ffcf6b' : '#ff7b7b';
  return (
    <button className="stab" onClick={onClick} aria-label={`Timeline Stability ${v}`}>
      <span style={{ fontSize: 12 }}>⧖</span>
      <span className="bar"><i style={{ width: `${v}%`, background: col }} /></span>
      <span style={{ color: col }}>{v.toFixed(v % 1 ? 1 : 0)}</span>
    </button>
  );
}

/** The Flare logo. Triple-tap opens the dev menu. */
export function Logo({ size = 26 }: { size?: number }) {
  const taps = useRef<number[]>([]);
  const tap = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 700), now];
    if (taps.current.length >= 3) { taps.current = []; useGame.getState().set({ devOpen: true }); audio.sfx('rare'); }
  };
  return <button className="logo aurora-text" style={{ fontSize: size }} onClick={tap} aria-label="Flare">FLARE</button>;
}

export function TopBar({ back, title, children }: { back?: () => void; title?: string; children?: ReactNode }) {
  const s = useGame((x) => x.save);
  const set = useGame((x) => x.set);
  const [muted, setMuted] = useState(audio.muted);
  return (
    <div className="topbar">
      {back ? <button className="back-btn" onClick={() => { audio.sfx('tap'); back(); }}>‹ {title ?? 'Back'}</button> : <Logo />}
      {children}
      <span className="spacer" />
      <button className="pill" onClick={() => set({ storeOpen: true })}><Coin /> {s.wallet.coins.toLocaleString()}</button>
      <button className="pill" onClick={() => set({ storeOpen: true })}><Gem /> {s.wallet.gems.toLocaleString()} <span className="plus">+</span></button>
      <button className="icon-btn" onClick={() => { audio.setMuted(!muted); setMuted(!muted); }} aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? '🔇' : '♪'}</button>
    </div>
  );
}

/** The Fragment: a living spark of aurora light. No face, clearly an attitude. */
export function Orb({ style, talking, annoyed, onClick }: { style?: React.CSSProperties; talking?: boolean; annoyed?: boolean; onClick?: () => void }) {
  return (
    <div className={`orb ${talking ? 'talk' : ''} ${annoyed ? 'annoyed' : ''}`} style={style} onClick={onClick} role="button" aria-label="The Fragment">
      <div className="halo" /><div className="core" />
      {[0, 1, 2].map((k) => <span key={k} className="spark" style={{ animationDelay: `${-k}s`, animationDuration: `${2.6 + k * 0.7}s` }} />)}
    </div>
  );
}

export function Bubble({ style }: { style?: React.CSSProperties }) {
  const b = useGame((x) => x.bubble);
  const [show, setShow] = useState(false);
  useEffect(() => { if (!b) return; setShow(true); const t = setTimeout(() => setShow(false), 5200); return () => clearTimeout(t); }, [b]);
  if (!b || !show) return null;
  return <div key={b.key} className="fragment-bubble" style={style} onClick={() => setShow(false)}>{b.text}</div>;
}

export function Toasts() {
  const toasts = useGame((x) => x.toasts);
  return <div className="toasts">{toasts.map((t) => <div key={t.id} className="toast" style={{ color: t.accent }}>{t.text}</div>)}</div>;
}

export function ItemCard({ item, on, out, hints, onClick }: { item: Item; on?: boolean; out?: boolean; hints?: { taste: boolean; setting: boolean; boost: boolean }; onClick?: () => void; charges?: number | null }) {
  return (
    <button className={`card ${item.rarity} ${on ? 'on' : ''} ${out ? 'out' : ''}`} onClick={onClick}>
      <div className="thumb"><img src={mediaUrl(`ITEM.${item.id}`)} alt="" loading="lazy" onError={(e) => ((e.target as HTMLImageElement).style.visibility = 'hidden')} /></div>
      {hints?.taste && <div className="hints"><span className="hint" title="His style">♥</span></div>}
      <div className="label"><div className="nm">{item.name}</div></div>
    </button>
  );
}

export const itemOf = (id: string) => itemById.get(id)!;

/** Pops up whenever Timeline Stability rises or drops: the number counts to its new value. */
export function StabPop() {
  const pop = useGame((x) => x.stabPop);
  const [v, setV] = useState(0);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!pop) return;
    setShow(true); setV(pop.from);
    const delay = pop.big ? 900 : 300;
    const dur = pop.big ? 1800 : 900;
    let raf = 0; const t0 = performance.now() + delay;
    const step = (t: number) => {
      const k = Math.max(0, Math.min(1, (t - t0) / dur));
      const e = 1 - Math.pow(1 - k, 3);
      setV(Math.round((pop.from + (pop.to - pop.from) * e) * 10) / 10);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const hide = setTimeout(() => setShow(false), delay + dur + (pop.big ? 1800 : 1300));
    return () => { cancelAnimationFrame(raf); clearTimeout(hide); };
  }, [pop?.key]);
  if (!pop || !show) return null;
  const drop = pop.to < pop.from;
  const col = v > 40 ? '#7dffc4' : v >= 20 ? '#ffcf6b' : '#ff7b7b';
  const delta = Math.round((pop.to - pop.from) * 10) / 10;
  return (
    <div key={pop.key} className={`stab-pop ${pop.big ? 'big' : ''} ${drop ? 'drop' : 'rise'}`}>
      <div className="lbl">Timeline Stability</div>
      <div className="num" style={{ color: col }}>{v.toFixed(v % 1 ? 1 : 0)}</div>
      <div className="bar"><i style={{ width: `${v}%`, background: col }} /></div>
      {!pop.big && <div className="delta" style={{ color: drop ? 'var(--danger)' : 'var(--ok)' }}>{delta > 0 ? '+' : ''}{delta}</div>}
    </div>
  );
}
