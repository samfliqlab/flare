import { useEffect, useState } from 'react';
import { useGame } from '../state/store';
import { Backdrop, Img } from '../components/Media';
import { Orb, StabMeter, TopBar } from '../components/Bits';
import { GUY_INFO, GUYS, powerups, SPEAKER_COLOR, story, type Guy } from '../content';
import { Styling } from './Styling';
import { Reveal } from './Reveal';

const NAMES: Record<string, string> = { ALICIA: 'Alicia', DANIEL: 'Daniel', THEO: 'Theo', KAI: 'Kai', FRAGMENT: 'The Fragment', CONNOR: 'Connor', MAYA: 'Mamá' };

export function StoryScreen() {
  const run = useGame((s) => s.save.run);
  const stab = useGame((s) => s.save.stab);
  const stabVisible = useGame((s) => s.save.stabVisible);
  const { next } = useGame.getState();
  const [fxOn, setFxOn] = useState<{ name: string; key: number } | null>(null);
  useEffect(() => {
    if (!run?.fx) return;
    setFxOn(run.fx);
    const t = setTimeout(() => setFxOn(null), run.fx.name === 'CRACK3' ? 1800 : run.fx.name === 'STAB' ? 2500 : 1000);
    return () => clearTimeout(t);
  }, [run?.fx?.key]);

  if (!run) return null;
  if (run.block === 'styling') return <Styling />;
  if (run.block === 'reveal') return <Reveal />;
  if (run.block === 'split') return <Split />;

  const line = run.line;
  const fragmentOnScreen = run.ep === 'HUB00' && /^HUB00\.[3-6]/.test(run.img ?? '');
  const glitchy = fxOn && (fxOn.name === 'GLITCH' || fxOn.name === 'FLICKER');
  const ep = story.episodes[run.ep];

  return (
    <div className={`screen ${glitchy ? 'glitching' : ''} ${fxOn?.name === 'SHAKE' ? 'shaking' : ''}`}>
      <Backdrop code={run.img} />
      {stabVisible && stab < 40 && <div className="ambient-glitch" style={{ opacity: (40 - stab) / 40 }} />}
      <TopBar back={() => useGame.getState().go(useGame.getState().save.hubIntroDone ? 'hub' : 'title')} title={ep.timeline === 'MAIN' ? ep.title : GUY_INFO[ep.timeline].short}>
        <StabMeter />
      </TopBar>
      {fragmentOnScreen && <Orb style={{ left: '50%', top: '34%', marginLeft: -32 }} talking={line?.t === 'say' && line.who === 'FRAGMENT'} />}
      {!run.choice && !run.block && <button className="vn-tap" onClick={next} aria-label="Continue" />}
      {line && line.t === 'placeholder' && (
        <div className="placeholder-card" onClick={next}>
          <div className="inner"><b>CINEMATIC · COMING SOON</b><p className="display" style={{ fontSize: 19, fontStyle: 'italic', margin: 0 }}>{line.text}</p></div>
        </div>
      )}
      {line && (line.t === 'say' || line.t === 'nar') && <Dialogue />}
      {run.choice && <Choices />}
      {run.block === 'tutorial' && <HubTutorial />}
      {fxOn && <Fx name={fxOn.name} k={fxOn.key} />}
    </div>
  );
}

function Dialogue() {
  const line = useGame((s) => s.save.run?.line);
  const next = useGame((s) => s.next);
  if (!line || (line.t !== 'say' && line.t !== 'nar')) return null;
  if (line.t === 'nar') return <div className="dialogue nar" onClick={next}><p>{line.text}</p><span className="more">tap ▾</span></div>;
  const color = SPEAKER_COLOR[line.who] ?? '#fff';
  return (
    <div className="dialogue" onClick={next}>
      <span className="who" style={{ color, borderColor: color + '66' }}>{NAMES[line.who] ?? line.who}{line.tone && <span className="tone">{line.tone}</span>}</span>
      <p>{line.text}</p>
      <span className="more">tap ▾</span>
    </div>
  );
}

function Choices() {
  const choice = useGame((s) => s.save.run?.choice);
  const gems = useGame((s) => s.save.wallet.gems);
  const { choose, choosePU, roll } = useGame.getState();
  if (!choice) return null;
  return (
    <div className="choices">
      <div className="ask">{choice.node.date ? 'Date moment' : 'Choose'}</div>
      {choice.node.options.map((o) => (
        <button key={o.id} className="choice" onClick={() => choose(o.id)}><span className="key">{o.id}</span><span>{o.text}</span></button>
      ))}
      {choice.pus.map((p) => {
        const c = powerups.categories[p.cat];
        return (
          <button key={p.key} className="choice pu" onClick={() => !p.loading && choosePU(p.key)} style={{ animationDelay: '.1s' }}>
            <span className="key" style={{ background: c.color, color: '#140f26' }}>{c.icon}</span>
            <span style={{ flex: 1 }}>
              <span className="pu-tag" style={{ color: c.color }}>{c.label} {'★'.repeat(p.stars)} {p.rolled ? '· rolled' : '· power-up'}</span>
              {p.loading ? <span className="shimmer" /> : p.text}
            </span>
          </button>
        );
      })}
      {choice.canRoll && (
        <button className="choice roll" onClick={roll}>🎲 Roll for a new choice · pull a piece for {100} <span style={{ color: gems >= 100 ? undefined : 'var(--danger)' }}>gems</span></button>
      )}
    </div>
  );
}

function Fx({ name, k }: { name: string; k: number }) {
  if (name === 'STAB') {
    return (
      <div className="stab-flash" key={k}>
        <div style={{ fontSize: 11, letterSpacing: '0.3em', color: 'var(--danger)', fontWeight: 800 }}>TIMELINE STABILITY</div>
        <div className="big">50</div>
      </div>
    );
  }
  if (name === 'CRACK3') {
    return (
      <div className="fx CRACK3" key={k}>
        <svg viewBox="0 0 100 177" preserveAspectRatio="none">
          <path d="M33 0 L38 40 L30 88 L37 130 L31 177" stroke="#fff" strokeWidth="0.8" fill="none" style={{ filter: 'drop-shadow(0 0 2px #7dffc4)' }} />
          <path d="M67 0 L62 52 L70 96 L63 140 L68 177" stroke="#fff" strokeWidth="0.8" fill="none" style={{ filter: 'drop-shadow(0 0 2px #b48cff)' }} />
          <path d="M38 40 L50 46 L62 52 M30 88 L45 92 M70 96 L56 100" stroke="#fff" strokeWidth="0.4" fill="none" opacity=".7" />
        </svg>
      </div>
    );
  }
  return <div className={`fx ${name}`} key={k} />;
}

function Split() {
  const pick = useGame((s) => s.pickSplit);
  const sub: Record<Guy, string> = { DANIEL: 'College. Snow. Almost.', THEO: 'Night. Paint. Sirens.', KAI: 'Glass. Money. Not yet.' };
  return (
    <div className="screen">
      <div className="split">
        {GUYS.map((g, i) => (
          <div key={g} className="shard" style={{ animationDelay: `${i * 0.15}s` }} onClick={() => pick(g)} role="button" aria-label={`Enter ${GUY_INFO[g].short}'s timeline`}>
            <Img code={`SPLIT.${g}`} label={GUY_INFO[g].short} />
            <div className="name" style={{ color: GUY_INFO[g].accent }}>{GUY_INFO[g].short}</div>
            <div className="sub">{sub[g]}</div>
          </div>
        ))}
      </div>
      <div className="split-title">Three lives. All of them mine.<div className="fine" style={{ fontStyle: 'normal', marginTop: 6 }}>Tap a shard to step inside.</div></div>
    </div>
  );
}

function HubTutorial() {
  const steps = useGame((s) => s.save.run?.tutorial) ?? [];
  const close = useGame((s) => s.closeTutorial);
  const [i, setI] = useState(0);
  const step = steps[i];
  if (!step) return null;
  const [head, ...rest] = step.split(': ');
  return (
    <div className="tut">
      <div className="step" key={i}>
        <div className="n">STUDIO · {i + 1} / {steps.length}</div>
        <p><b>{head}.</b> {rest.join(': ')}</p>
        <button className="btn primary wide" onClick={() => (i + 1 < steps.length ? setI(i + 1) : close())}>{i + 1 < steps.length ? 'Next' : 'Got it'}</button>
      </div>
    </div>
  );
}
