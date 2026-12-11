import { useEffect, useMemo, useRef, useState } from 'react';
import { useGame } from '../state/store';
import { mediaUrl } from '../components/Media';
import { ItemCard, Gem, Logo } from '../components/Bits';
import { config, items, SLOT_LABEL, story, type Slot } from '../content';
import { itemHints } from '../game/scoring';
import { cachedLook, forgetLook, lookKey, renderLook } from '../live/looks';
import { audio } from '../audio/audio';
import { ART } from '../variant';

export const DATE_TITLE: Record<string, string> = ART === 'cgi' ? {
  TUT01: 'The storm look',
  D01: 'Freshers Formal',
  T01: 'First date: The Low Note',
  K01: 'The Vellistra Gala',
} : {
  TUT01: 'The storm look',
  D01: 'The Winter Formal',
  T01: 'Disguise Theo',
  K01: 'The Vellistra Gala',
};

const SLOT_ICON: Record<Slot, string> = { dress: '👗', shoes: '👠', shirt: '👕', pants: '👖', handbag: '👜', jacket: '🧥' };
const HIS_ICON: Partial<Record<Slot, string>> = { shoes: '👞' };

/** Cover Club style: the character stays on screen wearing the look; slots along the bottom open a drawer. */
export function Styling() {
  const s = useGame((x) => x.save);
  const run = s.run!;
  const dr = run.date!;
  const d = story.dates[dr.id];
  const { wear, confirmLook, stylingPull } = useGame.getState();
  const [open, setOpen] = useState<Slot | null>(null);
  const [tip, setTip] = useState(0);
  const forWho = d.who === 'HER' ? 'her' : 'him';
  const filled = d.slots.every((sl) => dr.worn[sl]);
  const live = s.settings.live && !!s.settings.proxyUrl;

  // the picture of her (or him): the latest live render of this exact look, else the last one, else the base
  const key = lookKey(d.id, dr.worn);
  const [shown, setShown] = useState<string>(() => cachedLook(key) ?? mediaUrl(`LOOK.${d.id}`));
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const latest = useRef(key);
  useEffect(() => {
    latest.current = key;
    const hit = cachedLook(key);
    if (hit) { setShown(hit); setBusy(false); return; }
    if (!Object.values(dr.worn).some(Boolean)) { setShown(mediaUrl(`LOOK.${d.id}`)); setBusy(false); return; }
    if (!live) { setFailed(true); return; }
    setBusy(true);
    const t = setTimeout(() => {
      renderLook(s.settings.proxyUrl, d.id, dr.worn, config.live.revealTimeoutMs)
        .then((url) => { if (latest.current === key) { setShown(url); setBusy(false); setFailed(false); audio.sfx('common'); } })
        .catch(() => { if (latest.current === key) { setBusy(false); setFailed(true); } });
    }, 700);
    return () => clearTimeout(t);
  }, [key, live]);

  const owned = useMemo(() => (open ? items.filter((i) => s.owned[i.id] && i.for === forWho && i.slot === open)
    .sort((a, b) => ['legendary', 'rare', 'common', 'basic'].indexOf(a.rarity) - ['legendary', 'rare', 'common', 'basic'].indexOf(b.rarity)) : []), [open, s.owned]);
  const worn = d.slots.map((sl) => dr.worn[sl]).filter(Boolean) as string[];
  const tips = d.tips ?? [];
  const tipNow = !d.guy ? (filled ? tips[2] : worn.length ? tips[1] : open ? tips[1] : tips[0]) : null;
  useEffect(() => setTip((t) => t + 1), [tipNow]);

  return (
    <div className="screen styling2">
      <div className="look-stage">
        <img key={shown} className="look-img" src={shown} alt="" onError={() => { forgetLook(key); setShown(mediaUrl(`LOOK.${d.id}`)); }} />
        {busy && <div className="look-busy"><span className="spinner" /></div>}
        {/* without live renders, the pieces she has on show beside her */}
        {failed && !busy && worn.length > 0 && (
          <div className="look-chips">{worn.map((id) => <img key={id} src={mediaUrl(`ITEM.${id}`)} alt="" />)}</div>
        )}
      </div>

      <div className="topbar story-bar">
        <Logo size={18} />
        <span className="spacer" />
        <span className="pill"><Gem /> {s.wallet.gems.toLocaleString()}</span>
      </div>
      <div className="date-head">
        <h2>{DATE_TITLE[d.id] ?? 'Style the date'}</h2>
        <p>{d.brief}</p>
      </div>
      {tipNow && <div className="coach" key={tip}>{tipNow}</div>}

      {open && (
        <div className="drawer" key={open}>
          <div className="drawer-head">
            <b>{SLOT_LABEL[open]}</b>
            <button className="icon-btn" onClick={() => setOpen(null)} aria-label="Close">✕</button>
          </div>
          <div className="scroll drawer-grid">
            <div className="grid3">
              <button className="card pull-card" onClick={() => stylingPull()}>
                <span style={{ fontSize: 24 }}>🎁</span>
                <span style={{ fontSize: 11, fontWeight: 800 }}>Pull</span>
                <span className="pill" style={{ padding: '3px 8px', fontSize: 11 }}><Gem size={12} /> {config.prices.chest}</span>
              </button>
              {owned.map((it) => {
                const ch = s.owned[it.id].charges;
                const on = dr.worn[open] === it.id;
                const h = d.guy ? itemHints(d, it.id) : undefined;
                return (
                  <ItemCard key={it.id} item={it} on={on} out={ch === 0} hints={h && h.taste ? { taste: true, setting: false, boost: false } : undefined}
                    onClick={() => { if (ch === 0) { useGame.getState().toast('This piece needs a rest'); return; } audio.sfx('tap'); wear(open, on ? null : it.id); }} />
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="slot-bar">
        {d.slots.map((sl) => {
          const id = dr.worn[sl];
          return (
            <button key={sl} className={`slot-btn ${open === sl ? 'on' : ''} ${id ? 'filled' : ''}`} onClick={() => { audio.sfx('tap'); setOpen(open === sl ? null : sl); }} aria-label={SLOT_LABEL[sl]}>
              {id ? <img src={mediaUrl(`ITEM.${id}`)} alt="" /> : <span className="ic">{(forWho === 'him' && HIS_ICON[sl]) || SLOT_ICON[sl]}</span>}
            </button>
          );
        })}
        <button className="btn primary done-btn" disabled={!filled} onClick={() => { setOpen(null); confirmLook(); }}>Done</button>
      </div>
    </div>
  );
}
