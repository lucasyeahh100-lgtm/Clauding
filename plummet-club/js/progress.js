import { ACHIEVEMENTS, LOCATIONS, goalMet, starTargets, goalText } from './data.js';
import { TAKEOFFS } from './dive.js';
const KEY = 'plummet-club-v1';
const fresh = () => ({ v: 1, coins: 0, xp: 0, char: 'marlow', outfit: 'trunks', trail: 'none', finish: 'classic', own: ['marlow', 'odile', 'trunks', 'racer', 'none', 'classic'], stars: {}, best: {}, ducks: [], moon: false, ach: [], seen: false, tide: 0, daily: { day: '', done: [], run: 0, last: '' },
  stats: { dives: 0, rips: 0, flops: 0, crashes: 0, blackouts: 0, saves: 0, shaves: 0, bulls: 0, bestHalves: 0, bestTwists: 0, bestStreak: 0, bestTide: 0, bestScore: 0, maxSlam: 0, dailies: 0, types: {} }, set: { music: 0.5, sfx: 0.9, slow: true, guide: true, quality: 'auto', shake: true } });
const merge = (a, b) => { // take only values of the right shape, so a damaged save can't break the game
  for (const k in b) { const x = a[k], y = b[k]; if (y == null || (k in a && (typeof x !== typeof y || Array.isArray(x) !== Array.isArray(y)))) continue; if (typeof y === 'number' && !Number.isFinite(y)) continue; if (x && typeof x === 'object' && !Array.isArray(x)) merge(x, y); else if (k in a || typeof y === 'number') a[k] = y; } return a;
};

export const xpFor = l => 250 * (l - 1) + 90 * (l - 1) * (l - 2);   // total xp needed to reach a level
export const levelOf = xp => { let l = 1; while (xp >= xpFor(l + 1)) l++; return l; };
export function rngFrom(seed) { let a = 2166136261; for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export class Progress {
  constructor(store) { this.store = store; this.saved = true; let raw = null; try { raw = JSON.parse(store?.getItem(KEY) || 'null'); } catch { } this.s = merge(fresh(), raw || {}); }
  save() { try { this.store.setItem(KEY, JSON.stringify(this.s)); this.saved = true; } catch { this.saved = false; } }
  code() { return btoa(unescape(encodeURIComponent(JSON.stringify(this.s)))); }
  load(code) { try { const o = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if (o.v !== 1) return false; this.s = merge(fresh(), o); this.save(); return true; } catch { return false; } }
  reset() { this.s = fresh(); this.save(); }
  get level() { return levelOf(this.s.xp); }
  get totalStars() { return Object.values(this.s.stars).reduce((a, b) => a + b, 0); }
  starsAt(loc, i) { return this.s.stars[`${loc.id}.${i}`] || 0; }
  open(loc) { return loc.id === 'tub' ? this.s.ducks.length >= 8 : loc.id === 'moon' ? this.s.moon : this.totalStars >= loc.stars; }
  diveOpen(loc, i) { return this.open(loc) && (i === 0 || this.starsAt(loc, i - 1) > 0); }
  takeoffOpen(t) { return this.level >= TAKEOFFS[t].level; }
  buy(item) { if (this.s.own.includes(item.id)) return true; if (this.s.coins < item.cost) return false; this.s.coins -= item.cost; this.s.own.push(item.id); this.save(); return true; }

  // Bank a finished dive. Returns everything the results screen needs to announce.
  record(r, sc, ctx) {
    const s = this.s, st = s.stats, out = { coins: 0, xp: 0, stars: 0, newStars: 0, unlocked: [], ach: [], levelUp: 0, duck: false }, lv = this.level, before = new Set(LOCATIONS.filter(l => this.open(l)).map(l => l.id));
    st.dives++; if (r.grade === 'rip') st.rips++; if (r.grade === 'flop') st.flops++; if (r.grade === 'crash') st.crashes++; if (ctx.blackout) st.blackouts++; if (ctx.blackout && sc.clean) st.saves++;
    if (sc.landed) { st.bestHalves = Math.max(st.bestHalves, r.halves); st.bestTwists = Math.max(st.bestTwists, r.twists); st.types[r.type] = 1; if (r.shave) st.shaves++; if (r.ring === 2) st.bulls++; if (r.halves >= 8) s.moon = true; }
    st.maxSlam = Math.max(st.maxSlam, Math.round(r.slam)); st.bestStreak = Math.max(st.bestStreak, ctx.streak); st.bestScore = Math.max(st.bestScore, sc.total);
    const id = `${ctx.loc.id}.${ctx.index}`; out.best = sc.total > (s.best[id] || 0); if (out.best) s.best[id] = sc.total;
    if (r.duck && !s.ducks.includes(ctx.loc.id)) { s.ducks.push(ctx.loc.id); out.duck = true; out.coins += 250; }
    if (ctx.mode === 'tour') {
      const dv = ctx.loc.dives[ctx.index], [t2, t3] = starTargets(dv);
      if (goalMet(dv.goal, r)) out.stars = sc.total >= t3 && (dv.goal.bomb || r.grade === 'rip' || r.grade === 'clean') ? 3 : sc.total >= t2 ? 2 : 1;
      out.newStars = Math.max(0, out.stars - this.starsAt(ctx.loc, ctx.index)); if (out.newStars) { s.stars[id] = out.stars; out.coins += out.newStars * 100; }
    }
    if (ctx.mode === 'daily' && !s.daily.done.includes(ctx.daily.i) && dailyMet(ctx.daily, r, sc)) {
      s.daily.done.push(ctx.daily.i); out.daily = true; out.coins += ctx.daily.coins;
      if (s.daily.done.length === 3) { const y = new Date(); y.setDate(y.getDate() - 1); s.daily.run = s.daily.last === dayKey(y) ? s.daily.run + 1 : 1; s.daily.last = s.daily.day; st.dailies++; out.coins += 100 * Math.min(7, s.daily.run); out.dailyAll = true; }
    }
    if (ctx.mode === 'tide') st.bestTide = Math.max(st.bestTide, ctx.round);
    out.coins += Math.round(sc.total / 14) + (sc.landed ? 0 : r.grade === 'flop' ? Math.min(40, Math.round(r.slam / 2)) : 10); out.xp = Math.round(sc.total / 5) + 15;
    s.xp += out.xp; for (const a of ACHIEVEMENTS) if (!s.ach.includes(a.id) && a.test(st, s)) { s.ach.push(a.id); out.ach.push(a); out.coins += a.coins; }
    s.coins += out.coins; if (this.level > lv) { out.levelUp = this.level; for (const t in TAKEOFFS) if (TAKEOFFS[t].level > lv && TAKEOFFS[t].level <= this.level) out.unlocked.push(`${TAKEOFFS[t].name} take-off`); }
    for (const l of LOCATIONS) if (this.open(l) && !before.has(l.id)) out.unlocked.push(l.name);
    this.save(); return out;
  }
  dailies(day = dayKey()) { if (this.s.daily.day !== day) { this.s.daily.day = day; this.s.daily.done = []; this.save(); } return dailySet(day, LOCATIONS.filter(l => this.open(l)), Object.keys(TAKEOFFS).filter(t => this.takeoffOpen(t))); }
}
// Three challenges a day, seeded by the date and drawn only from what the player has unlocked.
export function dailySet(day, locs, types) {
  const r = rngFrom('plummet' + day), pick = a => a[Math.floor(r() * a.length)], out = [];
  for (let i = 0; i < 3; i++) {
    const loc = pick(locs), index = Math.floor(r() * loc.dives.length), dv = loc.dives[index], type = i === 0 ? 'front' : pick(types);
    const fit = Math.max(1, Math.min(9, Math.floor((dv.h + 2) / 5.2) + (loc.gravity ? 4 : 0))), halves = Math.max(1, Math.min(fit, 2 + i));
    const c = i === 0 ? { grade: 'clean', halves } : i === 1 ? { halves, twists: dv.h >= 12 ? 1 : 0, ring: dv.h < 12 } : { halves, grade: 'rip' };
    out.push({ i, loc: loc.id, index, type, ...c, coins: 200 + i * 150, text: `${goalText({ type, halves, twists: c.twists, ring: c.ring })}${c.grade ? ` with a ${c.grade} entry` : ''}`.replace('Dive in head first', `Do a ${TAKEOFFS[type].name.toLowerCase()} dive`) });
  }
  return out;
}
export const dailyMet = (d, r, sc) => sc.landed && r.type === d.type && r.halves >= d.halves && r.twists >= (d.twists || 0) && (!d.ring || r.ring > 0) && (!d.grade || r.grade === 'rip' || r.grade === d.grade);
