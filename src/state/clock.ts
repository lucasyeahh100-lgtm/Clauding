import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { seasonFor, snapshot, scheduleFor, type Schedule, type Snapshot } from '../lib/journey';
import { FEED_STALE_MS, type FeedFrame } from '../lib/feed';

/** One clock for the whole app. "live" follows real time; "preview" replays the same journey at any speed. */
interface Clock {
  mode: 'live' | 'preview'; speed: number; paused: boolean; anchorReal: number; anchorSim: number;
  frame: FeedFrame | null; feedError: string | null;
  preview: (from?: number, speed?: number) => void; live: () => void; seek: (t: number) => void; setSpeed: (s: number) => void; toggle: () => void;
  setFrame: (f: FeedFrame | null, err: string | null) => void;
}
export const SPEEDS = [1, 60, 300, 1200];
/** Test hook: ?now=<ISO date> pins the starting "real" time so any moment of the season can be checked. */
const skew = (() => { try { const q = new URLSearchParams(location.search).get('now'); const t = q ? Date.parse(q) : NaN; return Number.isFinite(t) ? t - Date.now() : 0; } catch { return 0; } })();
export const realNow = () => Date.now() + skew;
export const useClock = create<Clock>()((set, get) => ({
  mode: 'live', speed: 300, paused: false, anchorReal: 0, anchorSim: 0, frame: null, feedError: null,
  preview: (from, speed) => { const s = seasonFor(realNow()); set({ mode: 'preview', paused: false, speed: speed ?? get().speed, anchorReal: realNow(), anchorSim: from ?? s.launch }); },
  live: () => set({ mode: 'live', paused: false }),
  seek: t => { const s = schedule(); const c = Math.max(s.launch - 60000, Math.min(s.home, t)); set({ mode: 'preview', anchorReal: realNow(), anchorSim: c }); },
  setSpeed: speed => set({ speed, anchorSim: simNow(), anchorReal: realNow() }),
  toggle: () => { const { paused } = get(); set({ anchorSim: simNow(), anchorReal: realNow(), paused: !paused }); },
  setFrame: (frame, feedError) => set({ frame, feedError }),
}));
export function simNow(): number {
  const c = useClock.getState();
  if (c.mode === 'live') return realNow();
  const t = c.paused ? c.anchorSim : c.anchorSim + (realNow() - c.anchorReal) * c.speed;
  return Math.min(t, scheduleFor(new Date(c.anchorSim).getUTCFullYear()).home + 1);
}
export const schedule = (): Schedule => { const c = useClock.getState(); return c.mode === 'live' ? seasonFor(realNow()) : scheduleFor(new Date(c.anchorSim).getUTCFullYear()); };
export const activeFrame = () => { const c = useClock.getState(); return c.mode === 'live' && c.frame && realNow() - c.frame.updatedAt < FEED_STALE_MS ? c.frame : null; };
export function currentSnapshot(): Snapshot {
  const s = snapshot(schedule(), simNow()), f = activeFrame();
  return f ? { ...s, phase: 'flying', pos: { lat: f.lat, lon: f.lon }, heading: f.heading ?? s.heading, gifts: f.presents ?? s.gifts, eta: f.eta ?? s.eta } : s;
}
/** Re-render on a steady tick (default once a second, aligned to the clock). */
export function useTick(ms = 1000): number {
  const [n, set] = useState(0); const mode = useClock(c => c.mode + c.speed + c.paused + c.anchorSim);
  useEffect(() => { let id: ReturnType<typeof setTimeout>; const run = () => { set(x => x + 1); id = setTimeout(run, ms - (ms === 1000 ? realNow() % 1000 : 0)); }; id = setTimeout(run, ms === 1000 ? 1000 - (realNow() % 1000) : ms); return () => clearTimeout(id); }, [ms, mode]);
  return n;
}
export function useSnapshot(ms?: number) { const live = useClock(c => c.mode === 'live'); useTick(ms ?? (live ? 1000 : 200)); return { snap: currentSnapshot(), sch: schedule() }; }
