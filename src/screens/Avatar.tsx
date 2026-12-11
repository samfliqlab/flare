import { useState } from 'react';
import { useGame } from '../state/store';
import { mediaUrl } from '../components/Media';
import { Gem, Logo } from '../components/Bits';
import { AVATAR_PRICE, AVATARS } from '../game/avatar';
import { audio } from '../audio/audio';

/** Who is she? Three pre-built looks, then a name. In the story it runs once after the intro;
 *  from the hub or wardrobe it changes her look (gems) or her name (free). */
export function AvatarScreen({ edit = false }: { edit?: boolean }) {
  const save = useGame((s) => s.save);
  const { pickAvatar, changeAvatar, set } = useGame.getState();
  const [av, setAv] = useState(save.avatar ?? 'alicia');
  const [step, setStep] = useState<'look' | 'name'>('look');
  const [name, setName] = useState(save.name || 'Alicia');
  const a = AVATARS.find((x) => x.id === av)!;
  const costs = edit && av !== save.avatar;
  const hero = <div className="look-stage"><img key={av} className="look-img" src={mediaUrl(`AVATAR.${av}`)} alt="" style={step === 'name' ? { animation: 'none' } : undefined} /></div>;

  const bar = (
    <div className="topbar story-bar">
      {(edit || step === 'name') && <button className="icon-btn" onClick={() => { audio.sfx('tap'); if (step === 'name') setStep('look'); else set({ avatarEdit: false }); }} aria-label="Back">‹</button>}
      <Logo size={18} />
      <span className="spacer" />
      {edit && <span className="pill"><Gem /> {save.wallet.gems.toLocaleString()}</span>}
    </div>
  );

  if (step === 'name') {
    const done = () => { audio.sfx('rare'); if (edit) changeAvatar(av, name); else pickAvatar(av, name); };
    return (
      <div className={`screen styling2 ${edit ? 'overlay-screen' : ''}`}>
        {hero}{bar}
        <form className="name-card" onSubmit={(e) => { e.preventDefault(); done(); }}>
          <h2>What should I call you?</h2>
          <p className="fine">Change it any time. It's free.</p>
          <input maxLength={16} value={name} onChange={(e) => setName(e.target.value.replace(/[^\p{L}\p{M}' -]/gu, ''))} autoComplete="off" spellCheck={false} autoFocus />
          <button className="btn primary wide" type="submit">
            {costs ? <>That's me · <Gem size={14} /> {AVATAR_PRICE}</> : "That's me"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={`screen styling2 ${edit ? 'overlay-screen' : ''}`}>
      {hero}{bar}
      <div className="av-head">
        <h2>Who are you?</h2>
        <p>{edit ? `A new look costs ${AVATAR_PRICE} gems. A new name is free.` : 'Pick your look. You can change it later from the studio.'}</p>
      </div>
      <div className="av-attrs" key={av}>
        {([['Skin', a.skin], ['Hair', a.hair], ['Eyes', a.eyes], ['Clothes', a.clothes]] as const).map(([k, v], n) => (
          <div className="av-attr" key={k} style={{ animationDelay: `${n * 60}ms` }}><span>{k}</span><b>{v}</b></div>
        ))}
      </div>
      <div className="slot-bar">
        <div className="av-faces">
          {AVATARS.map((x) => (
            <button key={x.id} className={`av-face ${x.id === av ? 'on' : ''}`} onClick={() => { audio.sfx('tap'); setAv(x.id); }} aria-label={x.id}>
              <img src={mediaUrl(`AVATAR.${x.id}.face`)} alt="" />
            </button>
          ))}
        </div>
        <button className="btn primary done-btn" onClick={() => { audio.sfx('tap'); setStep('name'); }}>Next</button>
      </div>
    </div>
  );
}
