import route from '../data/route.json';
import { CITY_BY_ID, type City } from '../data/cities';
import { COUNTRIES, type Continent } from '../data/countries';
import { bearing, haversine, slerp, type LatLon } from './geo';
import { MIN } from './time';

export const NORTH_POLE: City = { id: 'north-pole', name: 'North Pole', cc: 'NP', lat: 89.99, lon: 0, tz: 'UTC', fact: 'Every time zone meets here, so Santa’s workshop simply picks its own.' };
/** The story model: one present for every child, taking children as 25% of each country's population. */
export const CHILD_SHARE = 0.25;
const DWELL = 0.3; // share of each stop-to-stop gap spent on the rooftops

export interface Stop { i: number; city: City; arrive: number; depart: number; legKm: number; cumKm: number; gifts: number; cumGifts: number; cumCountries: number; newCountry: boolean }
export interface Schedule { year: number; launch: number; home: number; stops: Stop[]; totalKm: number; totalGifts: number; totalCountries: number }

export function buildSchedule(year: number): Schedule {
  const base = Date.UTC(year, 11, 24);
  const list = (route as [string, number][]).map(([id, s]) => ({ city: CITY_BY_ID.get(id)!, at: base + s * 1000 }));
  const perCountry: Record<string, number> = {};
  for (const r of list) perCountry[r.city.cc] = (perCountry[r.city.cc] ?? 0) + 1;
  const seen = new Set<string>(); let km = 0, gifts = 0; let prev: LatLon = NORTH_POLE;
  const stops = list.map((r, i): Stop => {
    const legKm = haversine(prev, r.city); km += legKm; prev = r.city;
    const g = Math.round((COUNTRIES[r.city.cc].pop * 1e6 * CHILD_SHARE) / perCountry[r.city.cc]); gifts += g;
    const newCountry = !seen.has(r.city.cc); seen.add(r.city.cc);
    const gap = i < list.length - 1 ? list[i + 1].at - r.at : 15 * MIN;
    return { i, city: r.city, arrive: r.at, depart: r.at + Math.min(gap * DWELL, 6 * MIN), legKm, cumKm: km, gifts: g, cumGifts: gifts, cumCountries: seen.size, newCountry };
  });
  return { year, launch: base + 9 * 60 * MIN, home: stops[stops.length - 1].depart + 45 * MIN, stops, totalKm: km + haversine(prev, NORTH_POLE), totalGifts: gifts, totalCountries: seen.size };
}

const memo = new Map<number, Schedule>();
export const scheduleFor = (year: number) => { let s = memo.get(year); if (!s) memo.set(year, (s = buildSchedule(year))); return s; };
/** The journey a given moment belongs to: this December's until two days after Santa is home, then next year's. */
export function seasonFor(now: number): Schedule {
  const y = new Date(now).getUTCFullYear();
  const s = scheduleFor(y);
  return now > s.home + 2 * 86400000 ? scheduleFor(y + 1) : s;
}

export type Phase = 'before' | 'flying' | 'stopped' | 'complete';
export interface Snapshot {
  phase: Phase; t: number; pos: LatLon; heading: number;
  /** last stop reached, -1 before the first */ index: number;
  from: City; to: City | null; leg: number; legKm: number; remainingKm: number; eta: number | null;
  km: number; gifts: number; giftsLeft: number; countries: number; cities: number; progress: number; kmh: number;
}
const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const dEase = (x: number) => (x < 0.5 ? 4 * x : 4 - 4 * x);

export function snapshot(s: Schedule, t: number): Snapshot {
  const { stops } = s, n = stops.length;
  const base = { t, giftsLeft: s.totalGifts, countries: 0, cities: 0, gifts: 0, km: 0, progress: 0, kmh: 0, leg: 0, legKm: 0, remainingKm: 0 };
  if (t < s.launch) return { ...base, phase: 'before', pos: NORTH_POLE, heading: 180, index: -1, from: NORTH_POLE, to: stops[0].city, eta: stops[0].arrive, legKm: stops[0].legKm, remainingKm: stops[0].legKm };
  if (t >= s.home) return { ...base, phase: 'complete', pos: NORTH_POLE, heading: 180, index: n - 1, from: stops[n - 1].city, to: null, eta: null, km: s.totalKm, gifts: s.totalGifts, giftsLeft: 0, countries: s.totalCountries, cities: n, progress: 1, leg: 1 };
  let lo = -1, hi = n - 1; // last stop with arrive <= t
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (stops[m].arrive <= t) lo = m; else hi = m - 1; }
  const cur = lo >= 0 ? stops[lo] : null, next = lo < n - 1 ? stops[lo + 1] : null;
  const from = cur?.city ?? NORTH_POLE, to = next?.city ?? NORTH_POLE;
  const depart = cur?.depart ?? s.launch, arrive = next?.arrive ?? s.home;
  const legKm = next ? next.legKm : haversine(from, NORTH_POLE);
  const x = Math.max(0, Math.min(1, (t - depart) / (arrive - depart))), leg = ease(x), stopped = t < depart;
  const pos = slerp(from, to, leg);
  // presents go out during the rooftop pause
  const drop = cur ? (stopped ? (t - cur.arrive) / (cur.depart - cur.arrive) : 1) : 0;
  const gifts = cur ? Math.round(cur.cumGifts - cur.gifts * (1 - drop)) : 0;
  const km = (cur?.cumKm ?? 0) + legKm * leg;
  return {
    phase: stopped ? 'stopped' : 'flying', t, pos, heading: leg > 0.98 ? bearing(slerp(from, to, 0.9), to) : bearing(pos, to), index: lo, from, to, leg, legKm, remainingKm: legKm * (1 - leg), eta: arrive,
    km, gifts, giftsLeft: s.totalGifts - gifts, countries: cur?.cumCountries ?? 0, cities: lo + 1, progress: km / s.totalKm,
    kmh: stopped ? 0 : (legKm * dEase(x)) / ((arrive - depart) / 3600000),
  };
}

export interface Milestone { t: number; title: string; body: string; kind: 'prep' | 'flight' | 'end'; stop?: number }
export function milestones(s: Schedule): Milestone[] {
  const at = (id: string) => s.stops.find(x => x.city.id === id)!;
  const h = (n: number) => s.launch - n * 60 * MIN;
  const f = (id: string, title: string, body: string): Milestone => ({ t: at(id).arrive, title, body, kind: 'flight', stop: at(id).i });
  const half = s.stops.find(x => x.cumGifts >= s.totalGifts / 2)!;
  return [
    { t: h(24), kind: 'prep', title: 'Final list check', body: 'The list gets its second and last read-through.' },
    { t: h(12), kind: 'prep', title: 'Sleigh rolled out', body: 'Runners waxed, lanterns filled, bells tuned to E flat.' },
    { t: h(6), kind: 'prep', title: 'The sack goes aboard', body: 'Loading takes six hours and a great deal of string.' },
    { t: h(2), kind: 'prep', title: 'Reindeer breakfast', body: 'Oats, carrots, and a double helping for Rudolph.' },
    { t: h(0.5), kind: 'prep', title: 'Harness and bells', body: 'All nine reindeer take their places.' },
    { t: s.launch, kind: 'flight', title: 'Take-off', body: 'Wheels up, if it had wheels. Santa heads for the date line.' },
    f('kiritimati', 'First chimney', 'Kiritimati is the first place on Earth to reach Christmas.'),
    f('sydney', 'Christmas in summer', 'Sydney Harbour, warm air, and a very welcome cold drink.'),
    f('tokyo', 'Tokyo lights', 'A fly-past over the brightest city on the route.'),
    f('delhi', 'Across the subcontinent', 'The busiest hour for the sack so far.'),
    f('bethlehem', 'Bethlehem', 'A quiet moment over the town where the story began.'),
    f('rovaniemi', 'Hometown fly-by', 'A wave to Rovaniemi, on the Arctic Circle.'),
    f('oberndorf', 'Silent Night chapel', 'Over the Austrian village where the carol was first sung.'),
    f('london', 'Greenwich', 'Santa crosses the prime meridian.'),
    { t: half.arrive, kind: 'flight', title: 'Half the sack', body: `The halfway present is delivered in ${half.city.name}.`, stop: half.i },
    f('rio-de-janeiro', 'Down to Rio', 'Into the southern summer again.'),
    f('new-york', 'New York', 'Past the big tree at the Rockefeller Center.'),
    f('mexico-city', 'Mexico City', 'Piñatas below, stars above.'),
    f('los-angeles', 'Pacific coast', 'The last mainland cities of the night.'),
    f('honolulu', 'Mele Kalikimaka', 'Island hopping toward the finish.'),
    f('pago-pago', 'Last chimney', 'The final present of the night.'),
    { t: s.home, kind: 'end', title: 'Home to the Pole', body: 'Boots off, cocoa on. Merry Christmas.' },
  ].sort((a, b) => a.t - b.t) as Milestone[];
}

export function giftsByContinent(s: Schedule, upto = s.stops.length - 1) {
  const m: Record<Continent, { done: number; total: number }> = { AF: { done: 0, total: 0 }, AS: { done: 0, total: 0 }, EU: { done: 0, total: 0 }, NA: { done: 0, total: 0 }, OC: { done: 0, total: 0 }, SA: { done: 0, total: 0 } };
  for (const x of s.stops) { const k = m[COUNTRIES[x.city.cc].continent]; k.total += x.gifts; if (x.i <= upto) k.done += x.gifts; }
  return m;
}
export const countryName = (c: City) => (c.cc === 'NP' ? 'The Arctic' : COUNTRIES[c.cc].name);
export const nearestStop = (s: Schedule, p: LatLon) => s.stops.reduce((a, b) => (haversine(a.city, p) <= haversine(b.city, p) ? a : b));
