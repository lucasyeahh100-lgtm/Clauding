import { lazy, Suspense, useEffect, useRef, useState, Component, type ReactNode } from 'react';
import { mountBackdrop, backdrop } from './scene/backdrop'; import { watchCalm } from './scene/motion';
import { hashPage, usePrefs, useUi, type PageId } from './state/store'; import { currentSnapshot, realNow, schedule, simNow, useClock, useTick } from './state/clock';
import { audio } from './audio/engine'; import { fetchFrame } from './lib/feed'; import { Icon } from './ui/Icon'; import { Link } from './ui/kit'; import { Lights } from './ui/Lights'; import { Settings } from './ui/Settings'; import { Eve } from './ui/Eve'; import { Celebrate } from './ui/Celebrate';
import { CardOpen } from './ui/CardOpen'; import { decodeCard, type CardData } from './lib/card';
import Home from './pages/Home';
const load = { track: () => import('./pages/Track'), journey: () => import('./pages/Journey'), explore: () => import('./pages/Explore'), workshop: () => import('./pages/Workshop'), barn: () => import('./pages/Barn'), traditions: () => import('./pages/Traditions'), advent: () => import('./pages/Advent'), tree: () => import('./pages/Tree'), create: () => import('./pages/Create') };
const PAGE: Record<PageId, React.ComponentType> = { home: Home, ...(Object.fromEntries(Object.entries(load).map(([k, f]) => [k, lazy(f)])) as unknown as Record<Exclude<PageId, 'home'>, React.ComponentType>) };
const NAV: [PageId, string, string, PageId[]][] = [['home', 'Home', 'home', []], ['track', 'Track', 'globe', []], ['journey', 'Journey', 'journey', []], ['explore', 'Explore', 'explore', ['workshop', 'barn', 'traditions', 'advent', 'tree']], ['create', 'Create', 'create', []]];
const TITLE: Record<PageId, string> = { home: 'Northlight Santa Tracker', track: 'Track Santa', journey: 'Santa’s journey', explore: 'Explore the North Pole', workshop: 'Santa’s workshop', barn: 'Reindeer barn', traditions: 'Christmas around the world', advent: 'Advent windows', tree: 'Trim the tree', create: 'Cards and photos' };

class Guard extends Component<{ children: ReactNode; k: string }, { err: boolean }> { state = { err: false }; static getDerivedStateFromError() { return { err: true }; } componentDidCatch(e: unknown) { console.warn('Page failed', e); } componentDidUpdate(p: { k: string }) { if (p.k !== this.props.k && this.state.err) this.setState({ err: false }); }
  render() { return this.state.err ? <div className="page"><div className="card empty"><h2>This room is snowed in</h2><p style={{ margin: '10px 0 18px' }}>Something didn’t load. Check your connection and try again.</p><button className="btn pri" onClick={() => location.reload()}>Try again</button></div></div> : this.props.children; } }
const Loading = () => <div className="page loading" role="status"><svg viewBox="-50 -50 100 100" width="64" fill="none" stroke="#f3e3bd" strokeWidth="2.600" strokeLinecap="round">{[0, 60, 120, 180, 240, 300].map(a => <path key={a} transform={`rotate(${a})`} d="M0 0V-42M0-16L-10-26M0-16L10-26M0-29L-8-37M0-29L8-37" />)}</svg><span>Brushing off the snow</span></div>;

/** Background watchers: arrivals, "Santa is near" alerts, and any external feed. */
function Watch() {
  const feed = usePrefs(p => p.feedUrl) || (import.meta.env.VITE_SANTA_FEED_URL as string | undefined) || '';
  useEffect(() => { if (!feed) { useClock.getState().setFrame(null, null); return; } let on = true, id = 0; const poll = async () => { try { const f = await fetchFrame(feed, realNow()); if (on) useClock.getState().setFrame(f, null); } catch (e) { if (on) useClock.getState().setFrame(useClock.getState().frame, e instanceof Error ? e.message : 'Feed unavailable'); } if (on) id = window.setTimeout(poll, 30000); }; poll(); return () => { on = false; clearTimeout(id); }; }, [feed]);
  const prev = useRef<{ i: number; t: number; mode: string } | null>(null), warned = useRef(''); const n = useTick(500);
  useEffect(() => {
    const s = currentSnapshot(), sch = schedule(), c = useClock.getState(), p = usePrefs.getState(), ui = useUi.getState(), o = prev.current; prev.current = { i: s.index, t: s.t, mode: c.mode }; if (!o || o.mode !== c.mode || s.t < o.t) return;
    const home = sch.stops.find(x => x.city.id === p.home); if (s.index > o.i && s.t - o.t < 2 * 3600000 && s.index >= 0) { if (home && home.i > o.i && home.i <= s.index && ui.celebrate !== p.home) ui.set({ celebrate: p.home }); else if (ui.page === 'track' && c.speed <= 300) audio.jingle(4, 0.7); }
    if (home && p.notify && c.mode === 'live') { const d = home.arrive - s.t, k = `${sch.year}${p.home}`; if (d > 0 && d < 30 * 60000 && warned.current !== k) { warned.current = k; const title = `Santa is ${Math.max(1, Math.round(d / 60000))} minutes from ${home.city.name}`, body = 'Time to be in bed. This is a simulated journey.'; ui.toast({ icon: 'bell', title, body }); audio.notify(); try { if (Notification.permission === 'granted' && document.hidden) new Notification(title, { body, icon: 'icons/icon-192.png' }); } catch { /* in-app toast already shown */ } } }
  }, [n]);
  return null;
}
const linked = (): CardData | null => (location.hash.startsWith('#card=') ? decodeCard(location.hash.slice(6)) : null);
export function App() {
  const [card, setCard] = useState(linked);
  const page = useUi(u => u.page), ui = useUi(), sound = usePrefs(p => p.sound), bg = useRef<HTMLDivElement>(null), solid = useRef<HTMLElement>(null), mode = useClock(c => c.mode);
  useEffect(() => { const b = mountBackdrop(bg.current!); b.setView(useUi.getState().page); const done = () => document.getElementById('boot')?.classList.add('gone'); b.onReady = () => setTimeout(done, 250); const t = setTimeout(done, 4000), un = watchCalm(); const h = () => { const c = linked(); if (c) setCard(c); useUi.getState().set({ page: hashPage() }); }; if (location.hash.startsWith('#card=') && !linked()) useUi.getState().toast({ icon: 'card', title: 'That card link is damaged', body: 'Ask the sender for a fresh one.' }); addEventListener('hashchange', h); return () => { clearTimeout(t); un(); removeEventListener('hashchange', h); }; }, []);
  useEffect(() => { backdrop()?.setView(page); audio.scene(page); document.title = TITLE[page]; scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [page]);
  useEffect(() => { const f = () => solid.current?.classList.toggle('solid', scrollY > 30 || useUi.getState().page === 'track'); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, [page]);
  useEffect(() => { const id = setTimeout(() => Object.values(load).forEach(f => f().catch(() => {})), 5000); return () => clearTimeout(id); }, []);
  const Page = PAGE[page], here = (id: PageId, sub: PageId[]) => (page === id || sub.includes(page) ? 'page' : undefined);
  return <><div className="backdrop" ref={bg} aria-hidden="true" />{page !== 'track' && !ui.eve && <Lights />}
    {!ui.eve && <header className="bar" ref={solid as React.RefObject<HTMLElement>}><Link to="home" className="brand" aria-label="Northlight, home" style={{ textDecoration: 'none' }}><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c.6 8 3.400 10.900 12 12-8.600 1.100-11.400 4-12 12-.6-8-3.400-10.900-12-12C8.600 10.900 11.400 8 12 0" /></svg>Northlight</Link>
      <nav aria-label="Main">{NAV.map(([id, l, , sub]) => <Link key={id} to={id} aria-current={here(id, sub)}>{l}</Link>)}</nav>
      <div className="tools">{mode === 'preview' && page !== 'track' && <button className="btn sm" onClick={() => { useClock.getState().live(); }} title={`Preview time ${new Date(simNow()).toUTCString()}`}><span className="dot" />Exit preview</button>}<button className="ib" aria-label={sound ? 'Turn sound off' : 'Turn sound on'} aria-pressed={sound} onClick={async () => { const ok = await audio.enable(!sound); if (!ok) ui.toast({ icon: 'mute', title: 'Sound isn’t available here' }); }}><Icon n={sound ? 'sound' : 'mute'} /></button><button className="ib" aria-label="Settings" onClick={() => ui.set({ settings: true })}><Icon n="settings" /></button></div></header>}
    {!ui.eve && <main id="main"><Guard k={page}><Suspense fallback={<Loading />}><Page key={page} /></Suspense></Guard></main>}
    {!ui.eve && <nav className="dock" aria-label="Main, mobile">{NAV.map(([id, l, i, sub]) => <Link key={id} to={id} aria-current={here(id, sub)}><Icon n={i} s={23} />{l}</Link>)}</nav>}
    {card && <CardOpen key={JSON.stringify(card)} card={card} close={() => { setCard(null); if (location.hash.startsWith('#card=')) history.replaceState(null, '', location.pathname + location.search + '#home'); }} />}{ui.settings && <Settings />}{ui.eve && <Eve />}{ui.celebrate && <Celebrate key={ui.celebrate} id={ui.celebrate} />}<Watch />
    <div className="toasts" role="status" aria-live="polite">{ui.toasts.map(t => <button key={t.id} className="toast card" onClick={() => ui.dismiss(t.id)}><span><Icon n={t.icon ?? 'star'} /></span><div><b>{t.title}</b>{t.body && <small>{t.body}</small>}</div></button>)}</div></>;
}
