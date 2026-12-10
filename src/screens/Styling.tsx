import { useMemo, useState } from 'react';
import { useGame } from '../state/store';
import { Img } from '../components/Media';
import { ItemCard, Gem, StabMeter, TopBar } from '../components/Bits';
import { config, GUY_INFO, items, SLOT_LABEL, story, type Slot } from '../content';
import { itemHints, scoreDate } from '../game/scoring';
import { audio } from '../audio/audio';

export const DATE_TITLE: Record<string, string> = {
  TUT01: 'Style the storm look',
  D01: 'Dress for the Winter Formal',
  T01: 'Disguise Theo',
  K01: 'Dress for the Vellistra Gala',
};

export function Styling() {
  const s = useGame((x) => x.save);
  const run = s.run!;
  const dr = run.date!;
  const d = story.dates[dr.id];
  const { wear, confirmLook, stylingPull } = useGame.getState();
  const [slot, setSlot] = useState<Slot>(d.slots[0]);
  const [tipIdx, setTipIdx] = useState(0);
  const forWho = d.who === 'HER' ? 'her' : 'him';
  const score = useMemo(() => scoreDate(d, dr.worn), [d, dr.worn]);
  const owned = items.filter((i) => s.owned[i.id] && i.for === forWho && i.slot === slot)
    .sort((a, b) => ['legendary', 'rare', 'common', 'basic'].indexOf(a.rarity) - ['legendary', 'rare', 'common', 'basic'].indexOf(b.rarity));
  const filled = d.slots.every((sl) => dr.worn[sl]);
  const accent = d.guy ? GUY_INFO[d.guy].accent : '#7dffc4';
  const pct = Math.min(100, (score.total / 90) * 100);

  return (
    <div className="screen styling">
      <div className="shot-layer"><Img code={`VENUE.${d.id}`} /><div className="vignette" /></div>
      <TopBar back={() => useGame.getState().go('hub')} title="Hub"><StabMeter /></TopBar>
      <div className="brief-banner">
        <h2>{DATE_TITLE[d.id] ?? 'Style the date'}</h2>
        <p>{d.brief}</p>
      </div>
      {d.guy && (
        <div className="chem-meter">
          <div className="row"><span style={{ color: accent }}>CHEMISTRY WITH {GUY_INFO[d.guy].short.toUpperCase()}</span><span className="total">{score.total}</span></div>
          <div className="track">
            <div className="fill" style={{ width: `${pct}%` }} />
            <div className="mark" style={{ left: `${(config.results.PASS.min / 90) * 100}%` }}><span>Pass</span></div>
            <div className="mark" style={{ left: `${(config.results.HIGH.min / 90) * 100}%` }}><span>High</span></div>
          </div>
          <div className="parts"><span>♥ Taste <b>{score.taste}</b>/30</span><span>⌖ Setting <b>{score.setting}</b>/30</span><span>✦ Boost <b>×{score.mult.toFixed(2)}</b></span></div>
        </div>
      )}
      {!d.guy && d.tips && tipIdx < d.tips.length && (
        <div className="chem-meter" onClick={() => setTipIdx(tipIdx + 1)}>
          <div className="row"><span style={{ color: 'var(--aurora)' }}>TUTORIAL · {tipIdx + 1}/{d.tips.length}</span><span className="fine">tap</span></div>
          <div style={{ marginTop: 6, fontSize: 13 }}>{TIP_TEXT[d.tips[tipIdx]] ?? d.tips[tipIdx]}</div>
        </div>
      )}
      <div className="sheet">
        <div className="grip" />
        <div className="slot-tabs">
          {d.slots.map((sl) => (
            <button key={sl} className={`slot-tab ${sl === slot ? 'on' : ''}`} onClick={() => { audio.sfx('tap'); setSlot(sl); }}>
              {SLOT_LABEL[sl]}{dr.worn[sl] && <span className="dot" />}
            </button>
          ))}
        </div>
        <div className="slot-title">
          <span>{SLOT_LABEL[slot]}</span>
          <button className="btn primary small" disabled={!filled} onClick={confirmLook}>{filled ? 'Done ✓' : `${d.slots.filter((x) => dr.worn[x]).length}/${d.slots.length}`}</button>
        </div>
        <div className="scroll" style={{ flex: 1, minHeight: 0 }}>
          <div className="grid3">
            <button className="card pull-card" onClick={() => stylingPull()}>
              <span style={{ fontSize: 26 }}>🎁</span>
              <span style={{ fontSize: 11, fontWeight: 800 }}>Pull a piece</span>
              <span className="pill" style={{ padding: '3px 8px', fontSize: 11 }}><Gem size={12} /> {config.prices.chest}</span>
            </button>
            {owned.map((it) => {
              const ch = s.owned[it.id].charges;
              const on = dr.worn[slot] === it.id;
              return (
                <ItemCard key={it.id} item={it} on={on} out={ch === 0} charges={ch} hints={itemHints(d, it.id)}
                  onClick={() => { if (ch === 0) { useGame.getState().toast('No charges left on this piece'); return; } audio.sfx('tap'); wear(slot, on ? null : it.id); if (!on) { const i = d.slots.indexOf(slot); const nxt = d.slots.find((x, k) => k > i && !dr.worn[x]); if (nxt) setTimeout(() => setSlot(nxt), 250); } }} />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

const TIP_TEXT: Record<string, string> = {
  'slot tabs': 'Pick a piece for every slot. Tabs along the top switch slots.',
  'tags shown on items': '♥ means he loves it, ⌖ means it fits the setting, ✦ means a memory boost.',
  'score bar fills live': 'On real dates a chemistry bar fills as you style. Aim for High.',
  'try R01 for the bonus look': 'Try Theo\'s Aurora Print Slip Dress. Gifts from the guys carry memories.',
};
