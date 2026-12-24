// Mash every button on every platform: nothing may explode, hang or leave the world.
import test from 'node:test'; import assert from 'node:assert/strict';
import { Dive, TAKEOFFS, landingX } from '../js/dive.js'; import { LOCATIONS, CHARACTERS } from '../js/data.js'; import { rngFrom } from '../js/progress.js'; import { score } from '../js/scoring.js'; import { fly, setup } from './bot.mjs'; import { STEP } from '../js/physics.js';
test('200 random dives all finish with sane results', () => {
  const r = rngFrom('fuzz'), tally = {}, types = Object.keys(TAKEOFFS); let fast = 0;
  for (let n = 0; n < 200; n++) {
    const l = LOCATIONS[n % 10], d = l.dives[(r() * l.dives.length) | 0], st = CHARACTERS[(r() * 10) | 0].stats, h = d.h, type = types[n % 5];
    const D = new Dive({ type, stats: st, platform: d.platform, height: h, gravity: l.gravity || 9.81, wind: d.wind ?? l.wind, hazards: d.hazards, target: { x: 5, r: 1.3 }, rng: r, colliders: [{ x: -17.5, y: h / 2 - 6, z: 0, hx: 15, hy: h / 2 + 5.5, hz: 14, a: 0, kind: 'rock' }] });
    D.press(); const until = 0.2 + r() * 1.5; while (D.time < until) D.step(); D.release(); let inp = {}; let t = 0;
    while (D.state !== 'done' && t < 40) { if (r() < 0.02) inp = { tuck: r() < 0.5, pike: r() < 0.2, star: r() < 0.2, lean: r() * 2 - 1, twist: Math.round(r() * 2 - 1) }; D.step({ lean: 0, twist: 0, ...inp }); t += STEP; if (D.state === 'ready') break; for (const b of D.body.b) { fast = Math.max(fast, Math.hypot(b.vx, b.vy, b.vz)); } }
    if (D.state === 'ready') continue; assert.equal(D.state, 'done', `dive ${n} never finished`); const s = score(D.result, 3); assert.ok(Number.isFinite(s.total) && s.total >= 0); tally[D.result.grade] = (tally[D.result.grade] || 0) + 1; const c = D.body.com(); assert.ok(c.y > -9 && Math.abs(c.z) < 40, `ended at ${c.x},${c.y},${c.z}`);
  } console.log(tally, 'fastest limb m/s', fast.toFixed(1)); assert.ok(fast < 90);
});
test('the same inputs always give the same dive', () => { const l = LOCATIONS[1], d = l.dives[4], go = () => fly(setup(l, d, 'back', rngFrom('x')), { off: 1.1 }).result; assert.deepEqual(go(), go()); });
test('holding the tuck too long blacks you out, and you can still wake up', () => { const l = LOCATIONS[7], D = fly(setup(l, { h: 60, platform: { kind: 'ledge' } }, 'front'), { off: 99 }); const k = D.events.map(e => e.kind); assert.ok(k.includes('dizzy')); assert.ok(k.includes('recover')); });
test('twist rate obeys the tilt: slim shapes twist, tucks barely do', () => { const l = LOCATIONS[7], d = { h: 40, platform: { kind: 'ledge' } }; const run = tuck => { const D = setup(l, d, 'front'); D.press(); while (D.charge < 0.93) D.step(); D.release(); while (D.air < 1.1) D.step({ tuck, lean: 0, twist: 1 }); return Math.abs(D.twist); }; const a = run(false), b = run(true); console.log('twist rad: straight', a.toFixed(2), 'tucked', b.toFixed(2)); assert.ok(a > 2 * b); });
test('timing matters: opening at the wrong moment flops, the right one does not', () => { const l = LOCATIONS[1], d = l.dives[4], g = []; for (let off = 0.4; off < 1.7; off += 0.05) g.push(fly(setup(l, d, 'back'), { off, auto: false }).result.grade); console.log(g.join(' ')); assert.ok(g.includes('flop')); assert.ok(g.some(x => x === 'rip' || x === 'clean')); });
