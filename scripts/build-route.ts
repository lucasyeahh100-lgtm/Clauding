// Plans Santa's route: strict east-to-west by local clock, short hops inside each time zone,
// and every arrival inside a late-evening local window. Output is committed as src/data/route.json.
// Run: npx tsx scripts/build-route.ts
import { writeFileSync } from 'node:fs';
import { CITIES, type City } from '../src/data/cities';
import { haversine } from '../src/lib/geo';
import { tzOffsetMinutes } from '../src/lib/time';
const REF = Date.UTC(2026, 11, 24, 12);
const NP = { lat: 89.99, lon: 0 };
const off = (c: City) => tzOffsetMinutes(c.tz, REF);
const bands = new Map<number, City[]>();
for (const c of CITIES) bands.set(off(c), [...(bands.get(off(c)) ?? []), c]);
const keys = [...bands.keys()].sort((a, b) => b - a);
type P = { lat: number; lon: number };
const len = (path: P[]) => path.slice(1).reduce((s, p, i) => s + haversine(path[i], p), 0);
let prev: P = NP; const route: City[] = [];
keys.forEach((k, bi) => {
  const set = bands.get(k)!; const next = bands.get(keys[bi + 1]) ?? [];
  const cen = next.length ? { lat: next.reduce((s, c) => s + c.lat, 0) / next.length, lon: next.reduce((s, c) => s + c.lon, 0) / next.length } : null;
  let best: City[] = [], bl = Infinity;
  for (const start of set) { // nearest neighbour from every start + 2-opt
    const left = new Set(set); left.delete(start); let path = [start];
    while (left.size) { const l = path[path.length - 1]; const n = [...left].sort((a, b) => haversine(l, a) - haversine(l, b))[0]; path.push(n); left.delete(n); }
    const cost = (p: City[]) => haversine(prev, p[0]) + len(p) + (cen ? 0.4 * haversine(p[p.length - 1], cen) : 0);
    let c = cost(path), imp = true;
    while (imp) { imp = false; for (let i = 0; i < path.length; i++) for (let j = i + 1; j < path.length; j++) {
      const q = [...path.slice(0, i), ...path.slice(i, j + 1).reverse(), ...path.slice(j + 1)]; const cq = cost(q);
      if (cq < c - 1e-6) { path = q; c = cq; imp = true; } } }
    if (c < bl) { bl = c; best = path; }
  }
  route.push(...best); prev = best[best.length - 1];
});
// arrival minutes relative to 24 Dec 00:00 UTC; local midnight of the 25th is 1440 - offset
const n = route.length, lo = route.map(c => 1440 - off(c) - 150), hi = route.map(c => 1440 - off(c) + 25);
const legs = route.map((c, i) => haversine(i ? route[i - 1] : NP, c));
const w = legs.map(l => 1 / (1.6 + l / 1300)); // stiffer springs for short hops
let t = route.map((_, i) => (lo[i] + hi[i]) / 2);
for (let it = 0; it < 20000; it++) for (let i = 0; i < n; i++) {
  const a = i ? t[i - 1] : null, b = i < n - 1 ? t[i + 1] : null; let v = t[i];
  if (a !== null && b !== null) v = (a * w[i] + b * w[i + 1]) / (w[i] + w[i + 1]);
  else if (a === null) v = 600; else v = hi[i];
  t[i] = Math.min(hi[i], Math.max(lo[i], v));
}
const gaps = t.slice(1).map((v, i) => v - t[i]);
console.log('stops', n, 'min gap', Math.min(...gaps).toFixed(2), 'max gap', Math.max(...gaps).toFixed(1), 'start', t[0], 'end', t[n - 1], 'km', Math.round(len([NP, ...route, NP])));
if (Math.min(...gaps) < 1) throw new Error('stops too close together');
writeFileSync('src/data/route.json', JSON.stringify(route.map((c, i) => [c.id, Math.round(t[i] * 60)])).replace(/\],/g, '],\n'));
