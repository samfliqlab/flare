import { useEffect, useState } from 'react';
import { useGame } from '../state/store';
import { mediaUrl, Img } from '../components/Media';
import { Gem, Orb, Stars } from '../components/Bits';
import { config, GUY_INFO, itemById, memoryScenes, powerups, RARITY_LABEL, SLOT_LABEL, type Item } from '../content';
import { audio } from '../audio/audio';

const best = (its: Item[]) => (its.some((i) => i.rarity === 'legendary') ? 'legendary' : its.some((i) => i.rarity === 'rare') ? 'rare' : 'common');

/** Aurora chest pull: the glow hints at rarity, tap to open, the card flips, then the memory plays. */
export function PullOverlay() {
  const ps = useGame((s) => s.pullShow);
  const gems = useGame((s) => s.save.wallet.gems);
  const run = useGame((s) => s.save.run);
  const { openChest, closePull, rerollPull, set, say } = useGame.getState();
  const [phase, setPhaseRaw] = useState<'closed' | 'opening' | 'open'>('closed');
  const [idx, setIdx] = useState(0);
  // the overlay stays mounted between pulls: reset as soon as a new pull arrives, not one effect later
  const sig = `${ps?.source}|${ps?.items.map((i) => i.id).join()}`;
  const [seenSig, setSeenSig] = useState(sig);
  if (sig !== seenSig) { setSeenSig(sig); setIdx(0); setPhaseRaw(ps?.items.length ? 'opening' : 'closed'); }
  const setPhase = setPhaseRaw;
  const tier = ps && ps.items.length ? best(ps.items) : 'common';

  useEffect(() => {
    if (!ps) return;
    setIdx(0);
    if (ps.source === 'story' && !ps.items.length) { setPhase('closed'); say('freePull'); return; }
    setPhase('opening');
    audio.sfx('chest');
    const t = setTimeout(() => { setPhase('open'); audio.sfx(best(ps.items)); say(best(ps.items)); }, 1300);
    return () => clearTimeout(t);
  }, [ps?.items.map((i) => i.id).join(), ps?.source]);

  if (!ps) return null;

  if (phase !== 'open' || !ps.items[idx]) {
    return (
      <div className="overlay" onClick={() => { if (phase === 'closed') { openChest(); } }}>
        <div className="fine" style={{ letterSpacing: '.3em', marginBottom: 16, fontWeight: 800 }}>{ps.source === 'gift' ? 'A GIFT FROM THEO' : ps.free ? 'FREE PULL' : 'OUTFIT PULL'}</div>
        <div className="chest-wrap">
          <div className={`chest-glow ${phase === 'opening' ? tier : ''}`} />
          {phase === 'opening' && <div className="burst" />}
          <div className={`chest ${phase === 'opening' ? 'open shake' : ''}`}>
            <div className="box" /><div className="lid" /><div className="ribbon" />
          </div>
        </div>
        <p className="display" style={{ fontSize: 22, fontStyle: 'italic', marginTop: 26 }}>{phase === 'closed' ? 'Tap to open' : '…'}</p>
        {ps.ctx.guy && <p className="fine">Pieces from {GUY_INFO[ps.ctx.guy].short}'s timeline</p>}
      </div>
    );
  }

  if (ps.items.length > 1) {
    return (
      <div className="overlay">
        <h2 className="display" style={{ fontSize: 30, margin: '0 0 14px' }}>10 pieces</h2>
        <div className="ten-grid">
          {ps.items.map((it, k) => (
            <div key={k} className={`mini ${it.rarity}`} style={{ animationDelay: `${k * 0.08}s` }} onClick={() => set({ memoryView: it.id })}>
              <img src={mediaUrl(`ITEM.${it.id}`)} alt={it.name} />
            </div>
          ))}
        </div>
        <p className="fine" style={{ marginTop: 12 }}>Tap a piece to play its memory.</p>
        <button className="btn primary" style={{ marginTop: 10 }} onClick={closePull}>Add to wardrobe</button>
      </div>
    );
  }

  const it = ps.items[idx];
  const canReroll = ps.source === 'story' && ps.canReroll && !run?.date?.rerollUsed;
  return (
    <div className="overlay">
      <div className="pull-result" key={it.id}>
        <span className={`badge ${it.rarity}`} style={{ fontSize: 11, padding: '4px 10px' }}>{RARITY_LABEL[it.rarity]}</span>
        <div className={`big-card ${it.rarity}`}>
          <img src={mediaUrl(`ITEM.${it.id}`)} alt="" />
          <div className="info">
            <h3>{it.name}</h3>
            <div className="fine">{SLOT_LABEL[it.slot]} · for {it.for === 'her' ? 'Alicia' : 'him'}{it.guy && <> · <span style={{ color: GUY_INFO[it.guy].accent }}>{GUY_INFO[it.guy].short}'s memory</span></>}</div>
            <div className="tags">
              {it.taste.map((t) => <span key={t} className="tag">♥ {t}</span>)}
              {it.setting.map((t) => <span key={t} className="tag">⌖ {t}</span>)}
              {it.class && <span className="tag" style={{ color: '#7dffc4' }}>✦ {it.class}</span>}
              {it.pu.map((p) => <span key={p.cat} className="tag" style={{ color: powerups.categories[p.cat].color }}>{powerups.categories[p.cat].icon} {powerups.categories[p.cat].label} <Stars n={p.stars} /></span>)}
            </div>
          </div>
        </div>
        {it.memory && <button className="btn ghost wide" onClick={() => set({ memoryView: it.id })}>▶ Play memory{it.rarity === 'rare' ? ' · scene' : it.rarity === 'legendary' ? ' · cinematic' : ''}</button>}
        <button className="btn primary wide" onClick={closePull}>{ps.source === 'story' ? 'Style the date' : ps.source === 'gift' ? 'Thank Theo' : 'Keep it'}</button>
        {canReroll && (
          <button className="btn ghost small" disabled={gems < config.prices.reroll} onClick={rerollPull}>
            Pull once more · <Gem size={12} /> {config.prices.reroll} <span className="fine">(discounted, once)</span>
          </button>
        )}
      </div>
    </div>
  );
}

/** Memory player: commons are a POV photo, rares a short VN scene, legendaries a slow cinematic slideshow. */
export function MemoryViewer() {
  const id = useGame((s) => s.memoryView);
  const set = useGame((s) => s.set);
  const [beat, setBeat] = useState(0);
  const [line, setLine] = useState(0);
  useEffect(() => { setBeat(0); setLine(0); }, [id]);
  if (!id) return null;
  const close = () => set({ memoryView: null });

  if (id === 'M00') {
    return (
      <div className="mem-view" onClick={close}>
        <Img code="HUB00.4.1" className="kb" />
        <div className="mem-label">MAIN TIMELINE · THE FRAGMENT</div>
        <div className="cap dialogue nar" style={{ position: 'absolute' }}><p>Something told me: not her. Not this one. Not again.</p></div>
        <Orb style={{ right: 20, top: 60 }} />
      </div>
    );
  }
  const scene = memoryScenes[id];
  if (!scene) return <PolaroidView id={id} onClose={close} />;
  const b = scene.beats[beat];
  const ln = b.lines[line];
  const legendary = id.startsWith('L');
  const nextLine = () => {
    if (line + 1 < b.lines.length) setLine(line + 1);
    else if (beat + 1 < scene.beats.length) { setBeat(beat + 1); setLine(0); }
    else close();
  };
  return (
    <div className="mem-view" onClick={nextLine}>
      <div key={beat} style={{ position: 'absolute', inset: 0, animation: 'fadeIn .9s ease both' }}><Img code={`MEM.${id}.${beat + 1}`} className={legendary ? 'kb' : ''} /></div>
      <div className="vignette" />
      <div className="mem-label">{legendary ? 'LEGENDARY MEMORY · CINEMATIC' : 'RARE MEMORY'} · {scene.title.toUpperCase()}</div>
      {ln && (
        <div className={`dialogue ${ln.who === 'NAR' ? 'nar' : ''}`} key={`${beat}.${line}`}>
          {ln.who !== 'NAR' && <span className="who" style={{ color: ln.who === 'ALICIA' ? '#f3c9a8' : GUY_INFO[scene.guy].accent }}>{ln.who === 'ALICIA' ? 'Alicia' : GUY_INFO[scene.guy].short}</span>}
          <p>{ln.text}</p><span className="more">{beat + 1}/{scene.beats.length}</span>
        </div>
      )}
      <button className="back-btn" style={{ position: 'absolute', top: 'calc(var(--safe-top) + 34px)', right: 12, zIndex: 5 }} onClick={(e) => { e.stopPropagation(); close(); }}>Skip ✕</button>
    </div>
  );
}

function PolaroidView({ id, onClose }: { id: string; onClose: () => void }) {
  const it = itemById.get(id);
  if (!it) return null;
  return (
    <div className="mem-view" onClick={onClose}>
      <div className="polaroid">
        <div className="pf"><img src={mediaUrl(`MEM.${id}`)} alt="" onError={(e) => ((e.target as HTMLImageElement).src = mediaUrl(`ITEM.${id}`))} /><div className="hand">{it.memory}</div></div>
      </div>
      <div className="mem-label">{it.guy ? `${GUY_INFO[it.guy].short.toUpperCase()} · ` : ''}COMMON MEMORY · {it.class}</div>
    </div>
  );
}
