import { useEffect, useState } from 'react';
import { useGame } from '../state/store';
import { Img } from '../components/Media';
import { Gem, Coin } from '../components/Bits';
import { config, GUY_INFO, itemById, story } from '../content';
import { liveReveal } from '../live/ai';
import { audio } from '../audio/audio';

const RESULT_COPY = { HIGH: 'Breathtaking', PASS: 'Lovely', FAIL: 'Not quite', ANY: 'That\'s the storm' } as const;

/** The date reveal: the styled look rendered live into the venue, then the chemistry breakdown. */
export function Reveal() {
  const s = useGame((x) => x.save);
  const dr = s.run!.date!;
  const d = story.dates[dr.id];
  const sc = dr.score!;
  const [state, setState] = useState<'rendering' | 'live' | 'fallback'>(s.settings.live && s.settings.proxyUrl ? 'rendering' : 'fallback');
  const [showCard, setShowCard] = useState(false);

  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => setShowCard(true), 1600);
    if (state === 'rendering') {
      const person = !d.guy ? 'model' : d.who === 'HER' ? 'alicia' : (d.guy.toLowerCase() as 'daniel' | 'theo' | 'kai');
      const worn = d.slots.map((sl) => dr.worn[sl]).filter(Boolean).map((id) => itemById.get(id!)!);
      liveReveal({ proxy: s.settings.proxyUrl, dateId: d.id, setting: d.setting, who: d.who === 'HER' ? 'her' : 'him', person, items: worn, timeoutMs: config.live.revealTimeoutMs })
        .then((url) => {
          if (!alive) return;
          const img = new Image();
          img.onload = () => { if (alive) { useGame.getState().setLive(url); setState('live'); audio.sfx('rare'); } };
          img.onerror = () => alive && setState('fallback');
          img.src = url;
        })
        .catch(() => alive && setState('fallback'));
    }
    return () => { alive = false; clearTimeout(t); };
  }, []);

  const res = sc.result;
  const color = res === 'HIGH' ? '#7dffc4' : res === 'PASS' ? '#f1cf8a' : res === 'FAIL' ? '#ff7b7b' : '#b48cff';
  const rw = res !== 'ANY' ? config.results[res] : null;
  return (
    <div className="screen">
      <div className="reveal-img">
        {state === 'live' && dr.liveUrl ? <img src={dr.liveUrl} alt="Your look" style={{ animation: 'fadeIn 1.2s ease both' }} /> : <Img code={`REVEAL.${d.id}`} push />}
        <div className="vignette" />
      </div>
      {state === 'rendering' && <div className="rendering"><span className="spinner" /> Rendering your look live…</div>}
      {state === 'live' && <div className="rendering" style={{ animation: 'fadeIn .6s ease both' }}>✦ Your look, rendered live</div>}
      {showCard && (
        <div className="score-card">
          <div className="fine" style={{ letterSpacing: '.2em', fontWeight: 800 }}>{d.guy ? `${GUY_INFO[d.guy].short.toUpperCase()}'S REACTION` : 'COLLECTION PREVIEW'}</div>
          <div className="result" style={{ color }}>{RESULT_COPY[res]}</div>
          {d.guy ? (
            <>
              <div className="lines">
                <div><span>♥ His taste</span><b>{sc.taste} / 30</b></div>
                <div><span>⌖ Setting fit</span><b>{sc.setting} / 30</b></div>
                <div><span>✦ Memory boosts</span><b>×{sc.mult.toFixed(2)}</b></div>
              </div>
              <div className="total"><span className="fine">Chemistry {res === 'FAIL' ? '(none on a fail)' : 'gained'}</span><b style={{ color }}>{res === 'FAIL' ? 0 : `+${sc.total}`}</b></div>
              {rw && <div className="fine" style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                <span><Coin size={12} /> +{rw.coins}</span>{rw.gems > 0 && <span><Gem size={12} /> +{rw.gems}</span>}
                {rw.stab !== 0 && <span style={{ color: rw.stab > 0 ? 'var(--ok)' : 'var(--danger)' }}>Stability {rw.stab > 0 ? '+' : ''}{rw.stab}</span>}
                {res === 'FAIL' && <span>Restyle and try again</span>}
              </div>}
            </>
          ) : <p className="fine" style={{ margin: '10px 0 14px' }}>Dark, sleek, a little dangerous. Real dates are scored on his taste and the setting.</p>}
          <button className="btn primary wide" onClick={() => { useGame.getState().finishReveal(); if (res === 'HIGH') setTimeout(() => useGame.getState().say('high'), 400); }}>Continue</button>
        </div>
      )}
    </div>
  );
}
