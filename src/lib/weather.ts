/** Real current conditions from Open-Meteo (free, keyless). Optional: every caller copes with null. */
import type { LatLon } from './geo';
export interface Weather { tempC: number; code: number; windKmh: number; at: number }
const CODES: [number[], string][] = [[[0], 'Clear sky'], [[1, 2], 'Partly cloudy'], [[3], 'Overcast'], [[45, 48], 'Fog'], [[51, 53, 55, 56, 57], 'Drizzle'], [[61, 63, 65, 66, 67, 80, 81, 82], 'Rain'], [[71, 73, 75, 77, 85, 86], 'Snow'], [[95, 96, 99], 'Thunderstorm']];
export const weatherWord = (c: number) => CODES.find(([k]) => k.includes(c))?.[1] ?? 'Unsettled';
export const isSnow = (c: number) => [71, 73, 75, 77, 85, 86].includes(c);
const cache = new Map<string, Promise<Weather | null>>(); const stamp = new Map<string, number>(); let fails = 0, muteUntil = 0;
export function getWeather(id: string, p: LatLon): Promise<Weather | null> {
  const now = Date.now(), hit = cache.get(id);
  if (hit && now - (stamp.get(id) ?? 0) < 30 * 60000) return hit;
  if (now < muteUntil || navigator.onLine === false) return Promise.resolve(null);
  const run = (async () => {
    const c = new AbortController(), timer = setTimeout(() => c.abort(), 7000);
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,weather_code,wind_speed_10m`, { signal: c.signal });
      if (!r.ok) throw new Error(String(r.status));
      const w = parseWeather(await r.json()); fails = 0; return w;
    } catch { if (++fails >= 2) { muteUntil = Date.now() + 15 * 60000; fails = 0; } cache.delete(id); return null; } finally { clearTimeout(timer); }
  })();
  cache.set(id, run); stamp.set(id, now); return run;
}
export function parseWeather(j: unknown): Weather {
  const c = (j as { current?: Record<string, unknown> })?.current, t = c?.temperature_2m, k = c?.weather_code, w = c?.wind_speed_10m;
  if (typeof t !== 'number' || typeof k !== 'number' || typeof w !== 'number' || t < -95 || t > 65) throw new Error('Unexpected weather response');
  return { tempC: t, code: k, windKmh: w, at: Date.now() };
}
