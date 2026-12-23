import { describe, expect, it } from 'vitest';
import { CITIES } from '../src/data/cities';
import { COUNTRIES } from '../src/data/countries';
import { haversine, slerp, subsolar, sunElevation } from '../src/lib/geo';
import { buildSchedule, milestones, seasonFor, snapshot, giftsByContinent } from '../src/lib/journey';
import { sleeps, split, tzOffsetMinutes, localTime, christmasFor } from '../src/lib/time';
import { parseFrame } from '../src/lib/feed';
import { parseWeather } from '../src/lib/weather';
import { sanitize } from '../src/state/store';
const s = buildSchedule(2026);
describe('data', () => {
  it('has unique ids, known countries, valid zones and a fact for every city', () => {
    expect(new Set(CITIES.map(c => c.id)).size).toBe(CITIES.length);
    for (const c of CITIES) { expect(COUNTRIES[c.cc], c.name).toBeTruthy(); expect(Math.abs(c.lat)).toBeLessThan(90); expect(Math.abs(c.lon)).toBeLessThanOrEqual(180); expect(() => tzOffsetMinutes(c.tz, 0), c.tz).not.toThrow(); expect(c.fact.length, c.name).toBeGreaterThan(15); }
    const used = new Set(CITIES.map(c => c.cc)); expect(Object.keys(COUNTRIES).filter(k => !used.has(k))).toEqual([]);
  });
});
describe('schedule', () => {
  it('visits every city once, in order', () => { expect(new Set(s.stops.map(x => x.city.id)).size).toBe(CITIES.length); for (let i = 1; i < s.stops.length; i++) expect(s.stops[i].arrive).toBeGreaterThan(s.stops[i - 1].depart); });
  for (const y of [2026, 2027, 2031]) it(`arrives between 21:30 and 00:30 local time everywhere in ${y}`, () => {
    for (const x of buildSchedule(y).stops) { const local = x.arrive + tzOffsetMinutes(x.city.tz, x.arrive) * 60000 - Date.UTC(y, 11, 25); expect(local / 60000, x.city.name).toBeGreaterThanOrEqual(-151); expect(local / 60000, x.city.name).toBeLessThanOrEqual(26); }
  });
  it('is continuous and monotonic', () => {
    let p = snapshot(s, s.launch);
    for (let t = s.launch; t < s.home; t += 60000) { const q = snapshot(s, t); expect(q.km).toBeGreaterThanOrEqual(p.km - 1e-6); expect(q.gifts).toBeGreaterThanOrEqual(p.gifts); expect(haversine(p.pos, q.pos)).toBeLessThan(1500); expect(q.gifts + q.giftsLeft).toBe(s.totalGifts); p = q; }
  });
  it('starts and ends at the Pole', () => { expect(snapshot(s, s.launch - 1).phase).toBe('before'); const e = snapshot(s, s.home); expect(e.phase).toBe('complete'); expect(e.gifts).toBe(s.totalGifts); expect(e.progress).toBe(1); });
  it('rolls over to next year only after the season', () => { expect(seasonFor(Date.UTC(2026, 11, 25, 20)).year).toBe(2026); expect(seasonFor(Date.UTC(2026, 11, 29)).year).toBe(2027); expect(seasonFor(Date.UTC(2027, 5, 1)).year).toBe(2027); });
  it('has ordered milestones and continents that add up', () => { const m = milestones(s); expect(m.length).toBeGreaterThan(18); expect(Object.values(giftsByContinent(s)).reduce((a, b) => a + b.total, 0)).toBe(s.totalGifts); });
});
describe('time and sun', () => {
  it('knows awkward offsets', () => { const d = Date.UTC(2026, 11, 24, 12); expect(tzOffsetMinutes('Asia/Kathmandu', d)).toBe(345); expect(tzOffsetMinutes('Pacific/Kiritimati', d)).toBe(840); expect(tzOffsetMinutes('America/St_Johns', d)).toBe(-210); expect(localTime('Asia/Kolkata', d)).toBe('17:30'); });
  it('counts sleeps', () => { expect(sleeps(new Date(2026, 11, 23, 23, 59).getTime())).toBe(2); expect(sleeps(new Date(2026, 11, 25, 9).getTime())).toBe(0); expect(sleeps(new Date(2026, 11, 26).getTime())).toBe(364); expect(christmasFor(new Date(2027, 0, 1).getTime()).getFullYear()).toBe(2027); expect(split(90061000)).toEqual({ days: 1, hours: 1, minutes: 1, seconds: 1 }); });
  it('puts the sun near the southern tropic on Christmas Eve', () => { const p = subsolar(Date.UTC(2026, 11, 24, 12)); expect(p.lat).toBeCloseTo(-23.4, 0); expect(Math.abs(p.lon)).toBeLessThan(2); expect(sunElevation({ lat: 69.65, lon: 18.96 }, Date.UTC(2026, 11, 24, 11))).toBeLessThan(0); });
  it('slerps', () => { const m = slerp({ lat: 0, lon: 170 }, { lat: 0, lon: -170 }, 0.5); expect(Math.abs(m.lon)).toBeCloseTo(180); });
});
describe('validation', () => {
  const now = Date.UTC(2026, 11, 24, 15);
  it('accepts good feed frames, rejects bad ones', () => {
    expect(parseFrame({ source: 'X', updatedAt: now - 1000, lat: 1, lon: 2 }, now).source).toBe('X');
    for (const bad of [null, [], { source: 'X', updatedAt: now, lat: 91, lon: 0 }, { source: 'X', updatedAt: now - 3600000, lat: 1, lon: 1 }, { updatedAt: now, lat: 1, lon: 1 }, { source: 'X', updatedAt: now, lat: '1', lon: 1 }]) expect(() => parseFrame(bad, now)).toThrow();
  });
  it('validates weather', () => { expect(parseWeather({ current: { temperature_2m: -4, weather_code: 71, wind_speed_10m: 9 } }).tempC).toBe(-4); expect(() => parseWeather({ error: true })).toThrow(); });
  it('sanitises saved preferences', () => { const p = sanitize({ home: 'atlantis', master: 9, doors: [1, 1, 99, 'x'], stamps: ['tokyo', 4], ornaments: [{ x: 5 }], sound: true }); expect(p.home).not.toBe('atlantis'); expect(p.master).toBe(0.7); expect(p.doors).toEqual([1]); expect(p.stamps).toEqual(['tokyo']); expect(p.ornaments).toEqual([]); expect(p.sound).toBe(false); expect(sanitize(null).doors).toEqual([]); });
});

describe('card links', async () => {
  const { encodeCard, decodeCard, BLANK, LIMIT } = await import('../src/lib/card');
  it('round-trips every script', () => { const c = { ...BLANK, to: 'Zoë 🎄', from: 'メリー', msg: 'Line one\nLine two', scene: 'lake' as const, guest: 'rudolph' as const }; expect(decodeCard(encodeCard(c))).toEqual(c); });
  it('refuses junk and trims long or invisible text', () => { for (const s of ['', '%%%', 'e30', btoa('[1]'), 'A'.repeat(5000)]) expect(decodeCard(s)).toBeNull(); const c = decodeCard(encodeCard({ ...BLANK, to: 'x'.repeat(999), msg: 'a\u202eb' }))!; expect(c.to.length).toBe(LIMIT.to); expect(c.msg).toBe('ab'); });
});
describe('tree', async () => {
  const { onTree } = await import('../src/ui/decor');
  it('keeps ornaments on the branches', () => { expect(onTree(0.5, 0.5)).not.toBeNull(); expect(onTree(0.05, 0.1)).toBeNull(); for (let i = 0; i < 200; i++) { const p = onTree(Math.random(), Math.random()); if (p) { expect(Math.abs(p.x - 0.5)).toBeLessThan(0.5); expect(p.y).toBeLessThan(0.95); } } });
});
