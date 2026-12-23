/**
 * Real tracking feeds. No public body publishes a documented live Santa API, so the app ships without one
 * and runs its simulated journey. Any legitimate source can be plugged in (Settings > Data source, or
 * VITE_SANTA_FEED_URL) if it serves JSON shaped like FeedFrame. Every frame is validated; a stale or
 * malformed feed drops the app back to the simulation, and the label on screen says so.
 */
export interface FeedFrame { source: string; updatedAt: number; lat: number; lon: number; heading?: number; presents?: number; from?: string; to?: string; eta?: number }
export const FEED_STALE_MS = 10 * 60000;
const num = (v: unknown, lo: number, hi: number) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
export function parseFrame(raw: unknown, now: number): FeedFrame {
  if (!raw || typeof raw !== 'object') throw new Error('Feed did not return a JSON object');
  const r = raw as Record<string, unknown>;
  const updatedAt = typeof r.updatedAt === 'string' ? Date.parse(r.updatedAt) : (r.updatedAt as number);
  if (!num(r.lat, -90, 90) || !num(r.lon, -180, 180)) throw new Error('Feed position is missing or out of range');
  if (!Number.isFinite(updatedAt)) throw new Error('Feed has no valid updatedAt time');
  if (now - updatedAt > FEED_STALE_MS) throw new Error('Feed is more than 10 minutes old');
  if (updatedAt - now > 5 * 60000) throw new Error('Feed is dated in the future');
  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, 80) : undefined);
  const source = str(r.source); if (!source) throw new Error('Feed does not name its source');
  const eta = typeof r.eta === 'string' ? Date.parse(r.eta) : r.eta;
  return { source, updatedAt, lat: r.lat as number, lon: r.lon as number, heading: num(r.heading, 0, 360) ? (r.heading as number) : undefined, presents: num(r.presents, 0, 1e13) ? (r.presents as number) : undefined, from: str(r.from), to: str(r.to), eta: num(eta, 0, 1e14) ? (eta as number) : undefined };
}
export async function fetchFrame(url: string, now = Date.now()): Promise<FeedFrame> {
  const u = new URL(url); if (u.protocol !== 'https:' && u.hostname !== 'localhost') throw new Error('The feed address must start with https://');
  const c = new AbortController(), timer = setTimeout(() => c.abort(), 8000);
  try { const r = await fetch(u, { signal: c.signal, cache: 'no-store' }); if (!r.ok) throw new Error(`Feed answered ${r.status}`); return parseFrame(await r.json(), now); }
  finally { clearTimeout(timer); }
}
