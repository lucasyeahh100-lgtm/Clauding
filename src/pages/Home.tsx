import { useEffect, useRef, useState } from 'react';
import { Broadcast } from '../ui/Broadcast'; import { Timeline } from '../ui/Timeline'; import { Icon } from '../ui/Icon'; import { Art, bigTree, drawScene } from '../ui/Art';
import { Card, CityPicker, Link, Modal } from '../ui/kit';
import { realNow, useClock, useSnapshot, useTick } from '../state/clock'; import { usePrefs, useUi } from '../state/store';
import { christmasFor, human, isChristmasDay, localDay, localTime, sleeps, split } from '../lib/time';   import { big, dist } from '../lib/format'; import { audio } from '../audio/engine';
import { glow } from '../scene/landscape'; 

const Unit = ({ v, l }: { v: number; l: string }) => <div className="unit"><div><span className="in" key={v}>{String(v).padStart(2, '0')}</span></div><small>{l}</small></div>;
export function Countdown({ to }: { to: number }) { useTick(1000); const p = split(to - realNow()); const all: [number, string][] = [[p.days, p.days === 1 ? 'day' : 'days'], [p.hours, p.hours === 1 ? 'hour' : 'hours'], [p.minutes, p.minutes === 1 ? 'minute' : 'minutes'], [p.seconds, 'seconds']]; return <div className="count" role="timer" aria-label={`${p.days} days, ${p.hours} hours and ${p.minutes} minutes`}>{all.map(([v, l], i) => <Unit key={i} v={v} l={l} />)}</div>; }
const WORDS = ['', 'One sleep', 'Two sleeps', 'Three sleeps', 'Four sleeps', 'Five sleeps', 'Six sleeps', 'Seven sleeps', 'Eight sleeps', 'Nine sleeps', 'Ten sleeps'];

function Hero() {
  const { snap, sch } = useSnapshot(1000), now = realNow(), p = usePrefs(), live = useClock(c => c.mode === 'live'), go = useUi(u => u.go), ui = useUi(u => u.set); const n = sleeps(now), xmas = isChristmasDay(now), hello = p.name ? `, ${p.name}` : '';
  const flying = snap.phase === 'flying' || snap.phase === 'stopped', midnight = christmasFor(now).getTime();
  const watch = <button className="btn pri" onClick={() => { audio.sweep(); if (!flying && live) useClock.getState().preview(undefined, 300); go('track'); }}><Icon n="play" />{flying ? 'Follow Santa' : 'Watch a preview flight'}</button>;
  const eve = <button className="btn mini" aria-label="Christmas Eve mode" onClick={() => ui({ eve: true })}><Icon n="expand" />Christmas Eve mode</button>;
  if (flying) return <section className="hero"><span className="tag"><span className="dot red" />{live ? <><b>Simulated journey</b> in real time</> : <><b>Preview flight</b> on the {sch.year} route</>}</span>
    <h1 style={{ marginTop: 16 }}>{snap.phase === 'stopped' ? `Santa is in ${snap.from.name}` : `Santa is on his way to ${snap.to?.name}`}</h1><p className="lead">{snap.phase === 'stopped' ? snap.from.fact : snap.to?.fact}</p>
    <dl className="livefig"><div><dt>{snap.phase === 'stopped' ? 'Local time there' : 'Lands in'}</dt><dd className="num">{snap.phase === 'stopped' ? localTime(snap.from.tz, snap.t, p.h12) : human((snap.eta ?? 0) - snap.t)}</dd></div><div><dt>Presents delivered</dt><dd className="num">{big(snap.gifts)}</dd></div><div><dt>Flown so far</dt><dd className="num">{dist(snap.km, p.miles)}</dd></div></dl>
    {!xmas && live && <p className="lead">{human(midnight - now)} until Christmas Day where you are.</p>}<div className="cta">{watch}{eve}</div></section>;
  if (xmas || snap.phase === 'complete' && live) return <section className="hero"><h1>Merry Christmas{hello}</h1><p className="lead">{snap.phase === 'complete' ? 'Santa is home, the reindeer are asleep, and the kettle is on at the North Pole.' : 'It’s Christmas Day where you are.'}</p>{!xmas && <Countdown to={christmasFor(now).getTime()} />}<div className="cta"><button className="btn pri" onClick={() => { useClock.getState().preview(undefined, 1200); go('track'); }}><Icon n="play" />Replay the night</button><button className="btn" onClick={() => go('create')}><Icon n="card" />Send a greeting</button>{eve}</div></section>;
  return <section className="hero"><h1>{n <= 10 ? `${WORDS[n]} until Christmas${hello}` : `The North Pole is awake${hello}`}</h1>
    <p className="lead">{snap.t < sch.launch ? <>Santa takes off {human(sch.launch - now) === 'now' ? 'now' : <>in <b className="num">{human(sch.launch - now)}</b></>}, at {localTime(undefined, sch.launch, p.h12)} your time on {localDay(undefined, sch.launch)}.</> : null}</p><Countdown to={midnight} /><div className="cta">{watch}{eve}</div></section>;
}

function Visit() {
  const p = usePrefs(), { snap, sch } = useSnapshot(1000), [edit, setEdit] = useState(false); const s = sch.stops.find(x => x.city.id === p.home)!, before = sch.stops[Math.max(0, s.i - 1)], d = s.arrive - snap.t;
  return <Card snow={2} className="visit"><div><div className="when num">{localTime(s.city.tz, s.arrive, p.h12)}</div></div>
    <div><h2>{d > 0 ? `Santa reaches ${s.city.name}` : `Santa has visited ${s.city.name}`}</h2><p className="muted" style={{ marginTop: 8, maxWidth: '56ch' }}>{localDay(s.city.tz, s.arrive)}, local time. {d > 0 ? <>That’s in <b style={{ color: 'var(--ink)' }} className="num">{human(d)}</b>, straight after {before.city.name}. It’s stop {s.i + 1} of {sch.stops.length}, so be asleep by then.</> : `Stop ${s.i + 1} of ${sch.stops.length} on this year’s simulated route.`}</p></div>
    <div className="row wrap"><button className="btn sm" onClick={() => setEdit(true)}><Icon n="pin" s={19} />Change city</button><button className="btn sm" onClick={() => { useClock.getState().seek(s.arrive - 4 * 60000); useClock.getState().setSpeed(60); useUi.getState().go('track'); }}><Icon n="play" s={19} />See it happen</button></div>
    {edit && <Modal title="Your city" close={() => setEdit(false)}><div style={{ minHeight: 380 }}><CityPicker label="Search for the stop nearest to you" value={p.home} set={home => { p.set({ home }); setEdit(false); }} /><p className="small muted" style={{ marginTop: 14 }}>We guessed from your device’s time zone. No location access is needed, and your choice stays on this device.</p></div></Modal>}</Card>;
}
export const DOOR_ART = {
  workshop: (g: CanvasRenderingContext2D, W: number, H: number) => { const b = g.createLinearGradient(0, 0, 0, H); b.addColorStop(0, '#2a1420'); b.addColorStop(1, '#6d3420'); g.fillStyle = b; g.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.1)' : 'rgba(255,190,120,.04)'; g.fillRect((W * i) / 9, 0, W / 9, H); } glow(g, W * 0.5, H * 0.35, W * 0.7, '255,170,80', 0.6); },
};
const Img = ({ n, st }: { n: string; st: React.CSSProperties }) => <img src={new URL(`sprites/${n}.webp`, document.baseURI).href} alt="" loading="lazy" style={{ position: 'absolute', zIndex: -1, ...st }} />;
export function Doors() {
  return <div className="doors">
    <Link to="workshop" className="door wide"><Art draw={DOOR_ART.workshop} /><Img n="elf" st={{ height: '86%', right: '8%', bottom: '4%' }} /><h3>Santa’s workshop</h3><p>Walk the toy floor and help pack the sack.</p></Link>
    <Link to="barn" className="door wide"><Art draw={(g, W, H) => drawScene(g, W, H, 'forest', { moon: [0.2, 0.25, 0.09] })} /><Img n="rudolph" st={{ height: '112%', maxWidth: 'none', right: '4%', bottom: '-6%' }} /><h3>Reindeer barn</h3><p>Meet all nine, and bring carrots.</p></Link>
    <Link to="traditions" className="door third"><Art draw={(g, W, H) => { const im = new Image(); g.fillStyle = '#0c1f45'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; im.onload = () => { const k = Math.max(W / 900, H / 520) * 1.1; g.globalAlpha = 0.95; g.drawImage(im, 1800, 330, 900, 520, (W - 900 * k) / 2, (H - 520 * k) / 2, 900 * k, 520 * k); }; im.src = new URL('earth/lights.webp', document.baseURI).href; }} /><h3>Around the world</h3><p>How 39 places keep Christmas.</p></Link>
    <Link to="advent" className="door third"><Art draw={(g, W, H) => { drawScene(g, W, H, 'village', { moon: null }); const c = Math.ceil(W / 64); for (let y = 0; y < Math.ceil(H / 64); y++) for (let x = 0; x < c; x++) { const lit = (x * 7 + y * 5) % 4 === 0; g.strokeStyle = 'rgba(255,240,205,.55)'; g.lineWidth = 1.2; g.setLineDash([4, 4]); g.strokeRect(x * 64 + 6, y * 64 + 6, 52, 52); if (lit) { g.fillStyle = 'rgba(255,206,120,.45)'; g.fillRect(x * 64 + 6, y * 64 + 6, 52, 52); } } g.setLineDash([]); }} /><h3>Advent windows</h3><p>A small surprise for every day.</p></Link>
    <Link to="tree" className="door third"><Art draw={bigTree} /><h3>Trim the tree</h3><p>Hang the ornaments. It remembers.</p></Link>
    <Link to="create" className="door wide"><Art draw={(g, W, H) => drawScene(g, W, H, 'lake')} /><Img n="snowman" st={{ height: '74%', right: '9%', bottom: '4%' }} /><h3>Cards and photos</h3><p>Send a moonlit greeting or frame a winter portrait.</p></Link>
    <Link to="journey" className="door wide"><Art draw={(g, W, H) => drawScene(g, W, H, 'pole', { moon: [0.4, 0.24, 0.08] })} /><Img n="sleigh" st={{ width: '50%', right: '6%', top: '14%' }} /><h3>Tonight’s numbers</h3><p>Distance, presents, records and flight checks.</p></Link>
  </div>;
}
export default function Home() {
  const hint = useRef<HTMLDivElement>(null); useEffect(() => { const f = () => { if (hint.current) hint.current.style.opacity = scrollY > 40 ? '0' : '1'; }; addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  const y = useSnapshot().sch.year;
  return <><Hero /><div className="hint" ref={hint} style={{ position: 'absolute', top: 'calc(100svh - 58px)', bottom: 'auto' }}><Icon n="explore" s={0} /><span>More below</span></div>
    <div className="below"><Visit /><div className="grid"><div className="s6"><Broadcast snow={3} /></div><Card snow={4} className="s6"><h2 style={{ fontSize: 28, marginBottom: 18 }}>Christmas Eve, hour by hour</h2><Timeline /></Card></div><h2 style={{ marginTop: 34 }}>Explore the North Pole</h2><Doors /></div>
    <footer className="foot"><p>Northlight follows a simulated journey for Christmas {y}. Cities, clocks, distances and daylight are real. Santa’s position and the present counts are a story model, one present for each child, never GPS.</p><p><button onClick={() => useUi.getState().set({ settings: true })}>Data, credits and settings</button></p></footer></>;
}
