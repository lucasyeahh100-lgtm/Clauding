import type { Schedule, Snapshot } from './journey';
import type { Deer } from '../data/reindeer';
const c = (x: number) => Math.max(0, Math.min(100, x)), HOUR = 3600000;
const wob = (t: number, k: number) => Math.sin(t / 700000 + k * 2.1) * 2.5 + Math.sin(t / 190000 + k) * 1.2;
/** Story telemetry: a pure function of journey time, so every device shows the same readings. */
export function deerReadiness(d: Deer, s: Snapshot, sch: Schedule, carrots = 0) {
  const pre = s.phase === 'before', to = (sch.launch - s.t) / HOUR; const prep = pre ? c(100 - Math.max(0, to - 0.5) * 0.7 * (1.2 - d.stamina / 200)) : 100;
  const energy = pre ? c(Math.max(62, prep) + carrots * 3 + wob(s.t, d.phase * 9) * 0.6) : c(100 - s.progress * (150 - d.stamina) * 0.62 + carrots * 2 + wob(s.t, d.phase * 9));
  const label = s.phase === 'complete' ? 'Asleep' : pre ? (to > 12 ? 'Resting' : to > 2 ? 'Warming up' : to > 0.5 ? 'At breakfast' : 'In harness') : energy > 70 ? 'Flying strong' : energy > 45 ? 'Steady' : 'Ready for home';
  return { energy: Math.round(energy), label };
}
export function sleighSystems(s: Snapshot, sch: Schedule) {
  const pre = s.phase === 'before', to = (sch.launch - s.t) / HOUR, load = pre ? c(((12 - Math.max(0.5, to)) / 11.5) * 100) : (s.giftsLeft / sch.totalGifts) * 100, arc = Math.sin(Math.PI * s.leg), fly = s.phase === 'flying';
  return { load: Math.round(load), altitudeM: fly ? Math.round(120 + arc * Math.min(11800, s.legKm * 6)) : 0, kmh: Math.round(s.kmh), magic: Math.round(pre ? c(100 - Math.max(0, to) * 0.35) : c(100 - s.progress * 58 + wob(s.t, 3))), cocoaC: Math.round(pre && to > 2 ? 21 : 72 - (s.t % (3 * HOUR)) / HOUR * 6), lights: pre && to > 12 ? 'Standby' : 'On', bells: fly ? 'Ringing' : s.phase === 'stopped' ? 'Muffled for rooftops' : 'Tuned' };
}
export function records(sch: Schedule) {
  const { stops } = sch, by = (f: (x: (typeof stops)[number]) => number) => stops.reduce((a, b) => (f(b) > f(a) ? b : a)); const legs = stops.slice(1);
  const long = legs.reduce((a, b) => (b.legKm > a.legKm ? b : a)), shortest = legs.reduce((a, b) => (b.legKm < a.legKm ? b : a)); const sp = (x: (typeof stops)[number]) => x.legKm / ((x.arrive - stops[x.i - 1].depart) / HOUR), fast = legs.reduce((a, b) => (sp(b) > sp(a) ? b : a));
  return { long, shortest, fast, fastKmh: sp(fast), north: by(x => x.city.lat), south: by(x => -x.city.lat), most: by(x => x.gifts), prev: (x: (typeof stops)[number]) => stops[x.i - 1].city };
}
