const cache = new Map<string, Intl.DateTimeFormat>();
function fmt(key: string, o: Intl.DateTimeFormatOptions, locale = 'en-GB') {
  let f = cache.get(locale + key);
  if (!f) { f = new Intl.DateTimeFormat(locale, o); cache.set(locale + key, f); }
  return f;
}
/** Offset of an IANA zone from UTC in minutes at a given instant, taken from the platform's tz database. */
export function tzOffsetMinutes(tz: string, ms: number): number {
  const p = Object.fromEntries(fmt('off' + tz, { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(ms).map(x => [x.type, x.value]));
  return Math.round((Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000) / 60000);
}
export const localTime = (tz: string | undefined, ms: number, h12 = false) => fmt(`t${tz}${h12}`, { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: h12 }, h12 ? 'en-US' : 'en-GB').format(ms);
export const localDay = (tz: string | undefined, ms: number) => fmt('d' + tz, { timeZone: tz, weekday: 'short', day: 'numeric', month: 'short' }).format(ms);
export const DAY = 86400000, HOUR = 3600000, MIN = 60000;
export interface Parts { days: number; hours: number; minutes: number; seconds: number }
export function split(ms: number): Parts {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
}
export function human(ms: number): string {
  if (ms < MIN) return ms < 1000 ? 'now' : 'under a minute';
  const p = split(ms);
  if (p.days) return `${p.days} d ${p.hours} h`;
  if (p.hours) return `${p.hours} h ${p.minutes} min`;
  return `${p.minutes} min`;
}
/** Next local-midnight start of 25 December for the viewer (returns today if it is Christmas Day). */
export function christmasFor(now: number): Date {
  const d = new Date(now);
  const past = d.getMonth() === 11 && d.getDate() > 25;
  return new Date(d.getFullYear() + (past ? 1 : 0), 11, 25);
}
export const isChristmasDay = (now: number) => { const d = new Date(now); return d.getMonth() === 11 && d.getDate() === 25; };
/** Whole nights left until 25 December in the viewer's calendar. */
export function sleeps(now: number): number {
  const d = new Date(now), c = christmasFor(now);
  return Math.round((Date.UTC(c.getFullYear(), 11, 25) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / DAY);
}
