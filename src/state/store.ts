import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CITY_BY_ID, CITIES } from '../data/cities';

export type PageId = 'home' | 'track' | 'journey' | 'explore' | 'workshop' | 'barn' | 'traditions' | 'advent' | 'tree' | 'create';
export const PAGES: PageId[] = ['home', 'track', 'journey', 'explore', 'workshop', 'barn', 'traditions', 'advent', 'tree', 'create'];

export interface Ornament { x: number; y: number; kind: number; color: number }
export interface Prefs {
  home: string; name: string; miles: boolean; fahrenheit: boolean; h12: boolean; calm: 'auto' | 'on' | 'off'; feedUrl: string; notify: boolean;
  sound: boolean; master: number; music: number; ambience: number; effects: number;
  stamps: string[]; doors: number[]; ornaments: Ornament[]; treeLights: number; carrots: Record<string, number>; carrotDay: string;
}
/** Best first guess at "your city" from the device time zone alone; no location permission needed. */
export function guessHome(): string {
  let tz = 'Europe/London'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch { /* keep default */ }
  const alias: Record<string, string> = { 'Europe/London': 'london', 'America/New_York': 'new-york', 'America/Chicago': 'chicago', 'Asia/Kolkata': 'delhi', 'Asia/Calcutta': 'delhi', 'Asia/Shanghai': 'beijing', 'Europe/Kiev': 'kyiv', 'America/Toronto': 'toronto', 'Europe/Berlin': 'berlin', 'Europe/Paris': 'paris', 'Europe/Rome': 'rome', 'Europe/Madrid': 'madrid' };
  return alias[tz] ?? CITIES.find(c => c.tz === tz)?.id ?? CITIES.find(c => c.tz.split('/')[0] === tz.split('/')[0])?.id ?? 'london';
}
const region = () => { try { return new Intl.Locale(navigator.language).region ?? ''; } catch { return ''; } };
const h12Default = () => { try { return !!new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12; } catch { return false; } };
export const DEFAULTS = (): Prefs => ({
  home: guessHome(), name: '', miles: ['US', 'GB', 'LR'].includes(region()), fahrenheit: region() === 'US', h12: h12Default(), calm: 'auto', feedUrl: '', notify: false,
  sound: false, master: 0.7, music: 0.6, ambience: 0.6, effects: 0.8,
  stamps: [], doors: [], ornaments: [], treeLights: 0, carrots: {}, carrotDay: '',
});
const vol = (v: unknown, d: number) => (typeof v === 'number' && v >= 0 && v <= 1 ? v : d);
/** Saved data is treated as untrusted: wrong types fall back to defaults, field by field. */
export function sanitize(raw: unknown): Prefs {
  const d = DEFAULTS(), r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const bool = (k: keyof Prefs) => (typeof r[k] === 'boolean' ? (r[k] as boolean) : (d[k] as boolean));
  const str = (k: keyof Prefs, n: number) => (typeof r[k] === 'string' ? (r[k] as string).slice(0, n) : (d[k] as string));
  const arr = (k: keyof Prefs) => (Array.isArray(r[k]) ? (r[k] as unknown[]) : []);
  return {
    home: typeof r.home === 'string' && CITY_BY_ID.has(r.home) ? r.home : d.home, name: str('name', 40), miles: bool('miles'), fahrenheit: bool('fahrenheit'), h12: bool('h12'),
    calm: r.calm === 'on' || r.calm === 'off' ? r.calm : 'auto', feedUrl: str('feedUrl', 500), notify: bool('notify'),
    sound: false, master: vol(r.master, d.master), music: vol(r.music, d.music), ambience: vol(r.ambience, d.ambience), effects: vol(r.effects, d.effects), // sound always starts off
    stamps: [...new Set(arr('stamps').filter((x): x is string => typeof x === 'string' && CITY_BY_ID.has(x)))],
    doors: [...new Set(arr('doors').filter((x): x is number => Number.isInteger(x) && (x as number) >= 1 && (x as number) <= 24))],
    ornaments: arr('ornaments').filter((o): o is Ornament => { const q = o as Ornament; return !!q && [q.x, q.y].every(v => typeof v === 'number' && v >= 0 && v <= 1) && Number.isInteger(q.kind) && Number.isInteger(q.color); }).slice(0, 80),
    treeLights: Number.isInteger(r.treeLights) ? (r.treeLights as number) % 4 : 0,
    carrots: r.carrots && typeof r.carrots === 'object' ? Object.fromEntries(Object.entries(r.carrots).filter(([, v]) => Number.isInteger(v) && (v as number) >= 0)) as Record<string, number> : {}, carrotDay: str('carrotDay', 12),
  };
}
export const usePrefs = create<Prefs & { set: (p: Partial<Prefs>) => void }>()(persist(
  set => ({ ...DEFAULTS(), set: p => set(p) }),
  { name: 'northlight-v1', partialize: ({ set: _s, ...rest }) => rest, merge: (saved, cur) => ({ ...cur, ...sanitize(saved) }) },
));

export interface Toast { id: number; title: string; body?: string; icon?: string }
interface Ui {
  page: PageId; go: (p: PageId) => void;
  settings: boolean; eve: boolean; toasts: Toast[]; celebrate: string | null;
  toast: (t: Omit<Toast, 'id'>) => void; dismiss: (id: number) => void; set: (p: Partial<Ui>) => void;
}
let tid = 0;
export const hashPage = (): PageId => { const h = location.hash.slice(1) as PageId; return PAGES.includes(h) ? h : 'home'; };
export const useUi = create<Ui>()(set => ({
  page: typeof location === 'undefined' ? 'home' : hashPage(), settings: false, eve: false, toasts: [], celebrate: null,
  go: p => { if (location.hash.slice(1) !== p) location.hash = p; set({ page: p }); },
  toast: t => { const id = ++tid; set(s => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] })); setTimeout(() => set(s => ({ toasts: s.toasts.filter(x => x.id !== id) })), 6500); },
  dismiss: id => set(s => ({ toasts: s.toasts.filter(x => x.id !== id) })),
  set: p => set(p),
}));
