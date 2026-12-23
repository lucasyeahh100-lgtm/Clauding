import { useEffect, useRef } from 'react';
import { milestones } from '../lib/journey'; import { useSnapshot, useClock } from '../state/clock'; import { usePrefs, useUi } from '../state/store'; import { localTime, localDay } from '../lib/time';
/** The night's events in the viewer's own local time. Tapping a flight event replays it on the map. */
export function Timeline() {
  const { snap, sch } = useSnapshot(1000), h12 = usePrefs(p => p.h12), m = milestones(sch), ref = useRef<HTMLUListElement>(null); let now = -1; m.forEach((x, i) => { if (x.t <= snap.t) now = i; });
  useEffect(() => { const el = ref.current?.children[Math.max(0, now)] as HTMLElement | undefined; if (el && ref.current) ref.current.scrollTop = Math.max(0, el.offsetTop - ref.current.offsetTop - 60); }, [now]);
  return <ul className="tl" ref={ref} tabIndex={0} aria-label="Christmas Eve timeline">{m.map((x, i) => <li key={x.title} className={i < now ? 'done' : i === now ? 'now' : ''} aria-current={i === now ? 'step' : undefined}><time dateTime={new Date(x.t).toISOString()}><b className="num">{localTime(undefined, x.t, h12)}</b>{localDay(undefined, x.t).replace(/^\w+,? /, '')}</time><i /><div><h3>{x.title}</h3><p>{x.body}</p>{x.kind === 'flight' && x.t > snap.t && <button className="small" aria-label={`Preview this moment: ${x.title}`} style={{ color: 'var(--gold)', minHeight: 32 }} onClick={() => { useClock.getState().seek(x.t - 90000); useClock.getState().setSpeed(60); useUi.getState().go('track'); }}>Preview this moment</button>}</div></li>)}</ul>;
}
