export interface LatLon { lat: number; lon: number }
export const EARTH_KM = 6371;
const R = Math.PI / 180;
export function haversine(a: LatLon, b: LatLon): number {
  const s = Math.sin(((b.lat - a.lat) * R) / 2) ** 2 + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.sin(((b.lon - a.lon) * R) / 2) ** 2;
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(s)));
}
export type V3 = [number, number, number];
export const toVec = (p: LatLon): V3 => { const c = Math.cos(p.lat * R); return [c * Math.cos(p.lon * R), c * Math.sin(p.lon * R), Math.sin(p.lat * R)]; };
export const fromVec = (v: V3): LatLon => ({ lat: Math.asin(Math.max(-1, Math.min(1, v[2] / Math.hypot(...v)))) / R, lon: Math.atan2(v[1], v[0]) / R });
/** Great-circle interpolation. */
export function slerp(a: LatLon, b: LatLon, t: number): LatLon {
  const A = toVec(a), B = toVec(b), w = haversine(a, b) / EARTH_KM;
  if (w < 1e-6) return t < 0.5 ? a : b;
  const s = Math.sin(w), k0 = Math.sin((1 - t) * w) / s, k1 = Math.sin(t * w) / s;
  return fromVec([A[0] * k0 + B[0] * k1, A[1] * k0 + B[1] * k1, A[2] * k0 + B[2] * k1]);
}
export function bearing(a: LatLon, b: LatLon): number {
  const d = (b.lon - a.lon) * R, y = Math.sin(d) * Math.cos(b.lat * R);
  const x = Math.cos(a.lat * R) * Math.sin(b.lat * R) - Math.sin(a.lat * R) * Math.cos(b.lat * R) * Math.cos(d);
  return (Math.atan2(y, x) / R + 360) % 360;
}
/** Point directly under the sun (NOAA low-precision formula, good to ~0.1°). */
export function subsolar(ms: number): LatLon {
  const n = ms / 86400000 + 2440587.5 - 2451545;
  const L = (280.46 + 0.9856474 * n) % 360, g = ((357.528 + 0.9856003 * n) % 360) * R;
  const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R, eps = (23.439 - 4e-7 * n) * R;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lam)) / R;
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) / R;
  const gmst = (280.46061837 + 360.98564736629 * n) % 360;
  return { lat: dec, lon: ((((ra - gmst) % 360) + 540) % 360) - 180 };
}
/** Solar elevation in degrees at a place and moment. */
export function sunElevation(p: LatLon, ms: number): number {
  const s = subsolar(ms), a = toVec(p), b = toVec(s);
  return Math.asin(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / R;
}
export const skyWord = (e: number) => (e > 6 ? 'Daylight' : e > -0.8 ? 'Golden light' : e > -12 ? 'Twilight' : 'Starlight');
