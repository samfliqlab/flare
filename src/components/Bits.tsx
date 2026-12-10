import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useGame } from '../state/store';
import { audio } from '../audio/audio';
import { itemById, powerups, RARITY_LABEL, type Item } from '../content';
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

export function ItemCard({ item, on, out, hints, onClick, charges }: { item: Item; on?: boolean; out?: boolean; hints?: { taste: boolean; setting: boolean; boost: boolean }; onClick?: () => void; charges?: number | null }) {
  const pu = item.pu[0];
  return (
    <button className={`card ${item.rarity} ${on ? 'on' : ''} ${out ? 'out' : ''}`} onClick={onClick}>
      <div className="thumb"><img src={mediaUrl(`ITEM.${item.id}`)} alt="" loading="lazy" onError={(e) => ((e.target as HTMLImageElement).style.visibility = 'hidden')} /></div>
      {hints && (hints.taste || hints.setting || hints.boost) && (
        <div className="hints">
          {hints.taste && <span className="hint" title="He likes it">♥</span>}
          {hints.setting && <span className="hint" title="Fits the setting">⌖</span>}
          {hints.boost && <span className="hint" title="Memory boost" style={{ color: '#7dffc4' }}>✦</span>}
        </div>
      )}
      {charges != null && <span className="charges">⚡{charges}</span>}
      {pu && <span className="pu-mini" style={{ color: powerups.categories[pu.cat].color }}>{powerups.categories[pu.cat].icon}{'★'.repeat(pu.stars)}</span>}
      <div className="label"><div className="nm">{item.name}</div><span className={`badge ${item.rarity}`}>{RARITY_LABEL[item.rarity]}</span></div>
    </button>
  );
}

export const itemOf = (id: string) => itemById.get(id)!;
