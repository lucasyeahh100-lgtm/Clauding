// A simple diver used to prove dives are possible: tuck from a to b, twist from p to q.
import { Dive, landingX, platformAt } from '../js/dive.js';
import { STEP } from '../js/physics.js';
import { CHARACTERS, goalMet } from '../js/data.js';
export function setup(loc, dv, type, rng = () => 0.5, stats = CHARACTERS[0].stats) {
  const gravity = loc.gravity || 9.81, x = landingX(type, 0.9, CHARACTERS[0].stats, dv.platform, dv.h, gravity);
  return new Dive({ type, stats, platform: dv.platform, height: dv.h, gravity, wind: dv.wind ?? loc.wind, hazards: dv.hazards, target: { x, r: 1.3 }, rng });
}
export function fly(D, plan, limit = 16) {
  const { wait = 0, charge = 0.93, shape = 'tuck', on = 0.12, off = 0.8, tw = 0, twOn = 0.15, auto = true } = plan;
  while (D.time < wait) D.step(); D.press(); while (D.charge < charge) D.step(); D.release(); let open = false;
  while (D.state !== 'water' && D.time < limit + wait) {
    const i = { lean: 0, twist: 0 }; if (D.state === 'air') {
      if (tw && Math.abs(D.twist) < tw * Math.PI - 0.9 && D.air > twOn) i.twist = 1;
      if (!open && D.air > on && !i.twist) { i[shape] = true; if (D.air > off) open = true; }
      if (auto && open && !i.twist) { const p = D.predict(); i.lean = Math.abs(p.off) > 3 ? Math.sign(p.off) : 0; }
    } D.step(i);
  } return D;
}
export function solve(loc, dv, want = 'good') {
  const g = dv.goal, rank = { rip: 5, clean: 4, good: 3, sloppy: 2, bomb: 2, flop: 0, crash: 0 }; let best = null, tries = 0;
  const T = 2 * dv.h / 9.81; const top = 1 + Math.sqrt(T) * Math.sqrt(9.81 / (loc.gravity || 9.81)) + (loc.gravity ? 5 : 0);
  for (const wait of dv.platform.kind === 'ledge' && !dv.hazards ? [0] : [0, 1, 2, 3, 4, 5]) for (let off = 0.15; off < top + 0.3; off += 0.06) {
    const shape = g.star ? 'star' : g.pos === 'pike' ? 'pike' : 'tuck';
    const D = fly(setup(loc, dv, g.type || 'front'), { wait, shape, off: g.bomb ? 99 : off, tw: g.twists || 0 }, 40); tries++;
    const r = D.result; if (r && goalMet(g, r) && (!best || rank[r.grade] > rank[best.r.grade])) { best = { r, off, wait }; if (g.bomb || rank[r.grade] >= rank[want]) return { ...best, tries }; }
  } return best && { ...best, tries };
}
