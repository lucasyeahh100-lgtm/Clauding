import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon } from './Icon';
import { CITIES, CITY_BY_ID } from '../data/cities';
import { countryName } from '../lib/journey';
import { calm } from '../scene/motion';
import { audio } from '../audio/engine';
import { useUi, type PageId } from '../state/store';

/** A little snow settled along the top edge of a card. Shape is fixed per seed. */
export const Drift = ({ seed = 1 }: { seed?: number }) => {
  const d = useMemo(() => { const n = 14, y = (i: number) => 9 - 6 * Math.abs(Math.sin(i * 1.7 + seed * 2.3)) * Math.sin((Math.PI * i) / n), b = (i: number) => 13 + 5 * Math.abs(Math.sin(i * 2.9 + seed * 5.1)) * Math.sin((Math.PI * i) / n); let s = 'M0 13'; for (let i = 0; i < n; i++) s += `Q${((i + 0.5) * 400) / n} ${y(i + 0.5)} ${((i + 1) * 400) / n} ${i === n - 1 ? 13 : y(i + 1)}`; for (let i = n; i > 0; i--) s += `Q${((i - 0.5) * 400) / n} ${b(i) + 3} ${((i - 1) * 400) / n} ${i === 1 ? 13 : b(i - 1)}`; return s + 'Z'; }, [seed]);
  return <span className="drift"><svg viewBox="0 0 400 26" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="dr" x2="0" y2="1"><stop stopColor="#fff" /><stop offset="1" stopColor="#b9cdf3" /></linearGradient></defs><path d={d} fill="url(#dr)" /></svg></span>;
};
export const Card = ({ children, className = '', snow, ...p }: { children: ReactNode; className?: string; snow?: number } & React.HTMLAttributes<HTMLElement>) => <section className={`card ${snow ? 'snowy' : ''} ${className}`} {...p}>{snow ? <Drift seed={snow} /> : null}{children}</section>;
export function Link({ to, children, className, ...p }: { to: PageId; children: ReactNode; className?: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) { return <a href={`#${to}`} className={className} onClick={() => audio.sweep()} {...p}>{children}</a>; }
export const Back = ({ to = 'explore', label = 'Explore' }: { to?: PageId; label?: string }) => <button className="back" onClick={() => { audio.sweep(); useUi.getState().go(to); }}><Icon n="prev" />{label}</button>;
export function Switch({ on, set, label, note }: { on: boolean; set: (v: boolean) => void; label: string; note?: string }) { return <button role="switch" aria-checked={on} className="switch" onClick={() => { audio.tick(); set(!on); }}><span>{label}{note && <small>{note}</small>}</span><i /></button>; }
export function Range({ label, value, set, min = 0, max = 1, step = 0.01, show }: { label: string; value: number; set: (v: number) => void; min?: number; max?: number; step?: number; show?: string }) { const id = useId(); return <div><label htmlFor={id} className="row between small muted"><span>{label}</span><span className="num">{show ?? `${Math.round(value * 100)}%`}</span></label><input id={id} type="range" min={min} max={max} step={step} value={value} style={{ '--v': `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties} onChange={e => set(+e.target.value)} /></div>; }

export function Modal({ title, close, children, wide }: { title: string; close: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null), id = useId(), cl = useRef(close); cl.current = close;
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null, el = ref.current!; el.focus(); const o = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') cl.current(); if (e.key === 'Tab') { const f = [...el.querySelectorAll<HTMLElement>('button,a[href],input,select,textarea')].filter(x => !x.hasAttribute('disabled') && x.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && (document.activeElement === a || document.activeElement === el)) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); } } };
    window.addEventListener('keydown', k); return () => { window.removeEventListener('keydown', k); document.body.style.overflow = o; prev?.focus?.(); };
  }, []);
  return <div className="scrim" onPointerDown={e => e.target === e.currentTarget && close()}><div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={id} className={`card modal ${wide ? 'wide' : ''}`}><header><h2 id={id}>{title}</h2><button className="ib" aria-label="Close" onClick={close}><Icon n="close" /></button></header>{children}</div></div>;
}

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const INDEX = CITIES.map(c => ({ c, k: plain(`${c.name} ${countryName(c)}`) }));
export const findCities = (q: string) => { const k = plain(q.trim()); return INDEX.filter(x => x.k.includes(k)).sort((a, b) => +!a.k.startsWith(k) - +!b.k.startsWith(k) || a.c.name.localeCompare(b.c.name)).map(x => x.c); };
export function CityPicker({ value, set, label }: { value: string; set: (id: string) => void; label: string }) {
  const id = useId(), [q, setQ] = useState<string | null>(null), [i, setI] = useState(0); const list = q === null ? [] : findCities(q); const cur = CITY_BY_ID.get(value);
  const pick = (c: string) => { set(c); setQ(null); audio.chime(); };
  return <div className="combo"><label className="lab" htmlFor={id}>{label}</label><input id={id} className="field" role="combobox" aria-expanded={q !== null} aria-controls={id + 'l'} aria-activedescendant={list[i] ? id + i : undefined} autoComplete="off" value={q ?? (cur ? `${cur.name}, ${countryName(cur)}` : '')} placeholder="Search 214 cities"
    onFocus={() => { setQ(''); setI(0); }} onBlur={() => setTimeout(() => setQ(null), 160)} onChange={e => { setQ(e.target.value); setI(0); }}
    onKeyDown={e => { if (e.key === 'ArrowDown') { setI(Math.min(list.length - 1, i + 1)); e.preventDefault(); } if (e.key === 'ArrowUp') { setI(Math.max(0, i - 1)); e.preventDefault(); } if (e.key === 'Enter' && list[i]) { pick(list[i].id); (e.target as HTMLElement).blur(); } if (e.key === 'Escape' && q !== null) { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setQ(null); (e.target as HTMLElement).blur(); } }} />
    {q !== null && <ul id={id + 'l'} role="listbox">{list.length ? list.map((c, k) => <li key={c.id} id={id + k} role="option" aria-selected={k === i} ref={el => { if (k === i) el?.scrollIntoView({ block: 'nearest' }); }} onPointerDown={e => { e.preventDefault(); pick(c.id); (document.activeElement as HTMLElement)?.blur(); }}><span>{c.name}</span><small>{countryName(c)}</small></li>) : <li><small>No stop matches that. Try the nearest big city.</small></li>}</ul>}</div>;
}
/** Eases between values so totals roll rather than jump. */
export function Count({ v, f }: { v: number; f: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null), cur = useRef(0), fm = useRef(f); fm.current = f;
  useEffect(() => { let id = 0; const a = cur.current, t0 = performance.now(), d = a === 0 ? 1300 : 420; if (calm()) { cur.current = v; ref.current!.textContent = fm.current(v); return; } const run = (n: number) => { const u = Math.min(1, (n - t0) / d), e = 1 - (1 - u) ** 4; cur.current = a + (v - a) * e; if (ref.current) ref.current.textContent = fm.current(cur.current); if (u < 1) id = requestAnimationFrame(run); }; id = requestAnimationFrame(run); return () => cancelAnimationFrame(id); }, [v]);
  useEffect(() => { if (ref.current) ref.current.textContent = fm.current(cur.current); });
  return <span ref={ref} className="num">{f(cur.current)}</span>;
}
export function Ring({ v, size = 220, children, w = 12 }: { v: number; size?: number; children?: ReactNode; w?: number }) { const r = 50 - w / 4, c = 2 * Math.PI * r, id = useId(); return <div className="ring" style={{ width: size, height: size }}><svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff2cc" /><stop offset="1" stopColor="#d99f3f" /></linearGradient></defs><circle cx="50" cy="50" r={r} fill="none" stroke="rgba(160,190,245,.18)" strokeWidth={w / 2.2} /><circle cx="50" cy="50" r={r} fill="none" stroke={`url(#${id})`} strokeWidth={w / 2.2} strokeLinecap="round" strokeDasharray={`${c * v} ${c}`} transform="rotate(-90 50 50)" style={{ transition: 'stroke-dasharray .8s var(--ease)', filter: 'drop-shadow(0 0 3px rgba(255,205,110,.65))', opacity: v > 0 ? 1 : 0 }} /></svg><div>{children}</div></div>; }
