import { useEffect, useRef, useState } from 'react';
import { Card } from './kit'; import { Icon } from './Icon';
import { useSnapshot, useClock } from '../state/clock'; import { usePrefs } from '../state/store';
import { bulletins } from '../lib/broadcast'; import { dist, temp } from '../lib/format'; import { localTime } from '../lib/time';
import { skyWord, sunElevation } from '../lib/geo'; import { weatherWord } from '../lib/weather';
import { useWeather } from './useWeather'; import { calm } from '../scene/motion';
export function Broadcast({ snow }: { snow?: number }) {
  const { snap, sch } = useSnapshot(1000), p = usePrefs(), mode = useClock(c => c.mode); const wx = useWeather(snap.to);
  const list = bulletins(snap, sch, { home: p.home, wx, h12: p.h12, units: k => dist(k, p.miles), temp: c => temp(c, p.fahrenheit) });
  const [i, setI] = useState(0), [text, setText] = useState(list[0]), [log, setLog] = useState<{ t: number; s: string }[]>([]), [speak, setSpeak] = useState(false); const latest = useRef(list); latest.current = list;
  const key = `${snap.phase}${snap.index}${mode}`;
  const say = (s: string) => { setText(o => { if (o && o !== s) setLog(l => (l[0]?.s === o ? l : [{ t: snapRef.current, s: o }, ...l].slice(0, 3))); return s; }); };
  const snapRef = useRef(snap.t); snapRef.current = snap.t;
  useEffect(() => { setI(0); say(latest.current[0]); }, [key]);
  useEffect(() => { const id = setInterval(() => setI(x => { const n = (x + 1) % latest.current.length; say(latest.current[n]); return n; }), 11000); return () => clearInterval(id); }, []);
  useEffect(() => { if (!speak || !('speechSynthesis' in window)) return; const u = new SpeechSynthesisUtterance(text); u.rate = 0.95; u.pitch = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); return () => speechSynthesis.cancel(); }, [text, speak]);
  const talk = 'speechSynthesis' in window;
  return <Card snow={snow} className="radio" aria-label="North Pole Radio"><div className="row between"><div className="row"><span className="dot red" /><h2 style={{ fontSize: 28 }}>North Pole Radio</h2></div><div className={`wave ${calm() ? '' : 'on'}`} aria-hidden="true">{Array.from({ length: 14 }, (_, k) => <i key={k} style={{ animationDelay: `${-((k * 37) % 11) / 10}s`, animationDuration: `${0.7 + ((k * 13) % 7) / 10}s` }} />)}</div></div>
    <p className="say" aria-live="polite"><Typed key={text} s={text} /></p>
    <div className="row wrap"><button className="btn sm" onClick={() => { const n = (i + 1) % list.length; setI(n); say(list[n]); }}><Icon n="next" s={19} />Next bulletin</button>{talk && <button className="btn sm" aria-pressed={speak} onClick={() => setSpeak(!speak)}><Icon n={speak ? 'pause' : 'radio'} s={19} />{speak ? 'Stop reading' : 'Read aloud'}</button>}</div>
    {snap.to && <dl className="facts"><div><dt>Next stop</dt><dd>{snap.to.name}</dd></div><div><dt>Local time there</dt><dd className="num">{localTime(snap.to.tz, snap.t, p.h12)}</dd></div><div><dt>Sky there</dt><dd>{skyWord(sunElevation(snap.to, snap.t))}</dd></div><div><dt>Weather there now</dt><dd>{wx ? `${weatherWord(wx.code)}, ${temp(wx.tempC, p.fahrenheit)}` : 'Not available'}</dd></div></dl>}
    {log.length > 0 && <ul className="log">{log.map((l, k) => <li key={k}><time className="num">{localTime(undefined, l.t, false)}</time><span>{l.s}</span></li>)}</ul>}</Card>;
}
function Typed({ s }: { s: string }) { const [n, set] = useState(calm() ? s.length : 0); useEffect(() => { if (n >= s.length) return; const id = setTimeout(() => set(n + 2), 22); return () => clearTimeout(id); }, [n, s]); return <><span className="sr">{s}</span><span aria-hidden="true">{s.slice(0, n)}<span style={{ opacity: 0 }}>{s.slice(n)}</span></span></>; }
