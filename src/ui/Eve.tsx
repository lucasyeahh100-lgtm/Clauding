import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon'; import { Countdown } from '../pages/Home'; import { useSnapshot, realNow, useClock } from '../state/clock'; import { usePrefs, useUi } from '../state/store';
import { christmasFor, human, isChristmasDay, localTime } from '../lib/time'; import { big, dist } from '../lib/format'; import { backdrop } from '../scene/backdrop'; import { audio } from '../audio/engine';
/** Full-screen ambient mode for a TV or a bedside tablet: scenery, clock, and where Santa is. */
export function Eve() {
  const { snap } = useSnapshot(1000), p = usePrefs(), [idle, setIdle] = useState(false), ref = useRef<HTMLDivElement>(null), live = useClock(c => c.mode === 'live'); const now = realNow();
  const close = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); useUi.getState().set({ eve: false }); };
  useEffect(() => {
    backdrop()?.setView('eve'); ref.current?.focus(); document.body.style.overflow = 'hidden'; document.documentElement.requestFullscreen?.().catch(() => { /* fine without it */ });
    let lock: WakeLockSentinel | null = null; navigator.wakeLock?.request('screen').then(l => (lock = l)).catch(() => {});
    let t = window.setTimeout(() => setIdle(true), 4500); const wake = () => { setIdle(false); clearTimeout(t); t = window.setTimeout(() => setIdle(true), 4500); }; const key = (e: KeyboardEvent) => { wake(); if (e.key === 'Escape') close(); };
    const fs = () => { if (!document.fullscreenElement && was) close(); was = !!document.fullscreenElement; }; let was = false; document.addEventListener('fullscreenchange', fs); addEventListener('pointermove', wake); addEventListener('pointerdown', wake); addEventListener('keydown', key);
    return () => { backdrop()?.setView(useUi.getState().page); document.body.style.overflow = ''; lock?.release().catch(() => {}); clearTimeout(t); document.removeEventListener('fullscreenchange', fs); removeEventListener('pointermove', wake); removeEventListener('pointerdown', wake); removeEventListener('keydown', key); };
  }, []);
  const fly = snap.phase === 'flying' || snap.phase === 'stopped';
  return <div className={`eve ${idle ? 'idle' : ''}`} ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Christmas Eve mode">
    <div className="evemid"><div className="clock num">{localTime(undefined, now, p.h12)}</div>
      {fly ? <><h2>{snap.phase === 'stopped' ? `Santa is in ${snap.from.name}` : `Next stop, ${snap.to?.name}`}</h2><p>{snap.phase === 'flying' && <>Landing in {human((snap.eta ?? 0) - snap.t)}. </>}{big(snap.gifts)} presents delivered over {dist(snap.km, p.miles)}. {live ? 'Simulated journey.' : 'Preview flight.'}</p></> : isChristmasDay(now) || snap.phase === 'complete' ? <h2>Merry Christmas{p.name && `, ${p.name}`}</h2> : <><h2>Christmas is on its way</h2><Countdown to={christmasFor(now).getTime()} /></>}
    </div>
    <div className="evebar"><button className="btn sm" onClick={() => audio.enable(!p.sound)}><Icon n={p.sound ? 'sound' : 'mute'} s={19} />{p.sound ? 'Sound on' : 'Sound off'}</button><button className="btn sm" onClick={() => { backdrop()?.fly(); audio.jingle(14); }}><Icon n="deer" s={19} />Call the sleigh</button><button className="btn sm" onClick={close}><Icon n="close" s={19} />Leave</button></div>
  </div>;
}
