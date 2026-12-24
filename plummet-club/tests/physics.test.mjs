import test from 'node:test';
import assert from 'node:assert/strict';
import { Body, POSES, STEP, B } from '../js/physics.js';

const vac = pose => { // a diver in free fall with air drag switched off
  const b = new Body(); b.pose = Float64Array.from(POSES[pose]); b.target.set(POSES[pose]); b.applyPose();
  b.place(0, 500, 0, [0, 0, 0, 1]); b.fluids = () => { }; return b;
};
const run = (b, s) => { for (let i = 0; i < s / STEP; i++) b.step(); };
const rate = b => b.momentum()[2] / b.inertia(0, 0, 1);

test('free fall follows projectile motion', () => {
  const b = vac('open'); b.launch(2, 5, 0, 0); const c0 = b.com(); run(b, 2); const c = b.com();
  assert.ok(Math.abs(c.x - c0.x - 4) < 0.01); assert.ok(Math.abs(c.y - c0.y - (10 - 0.5 * 9.81 * 4)) < 0.05, String(c.y - c0.y));
});
test('tucking multiplies spin while angular momentum is conserved', () => {
  const b = vac('open'); b.launch(0, 0, 0, -4); const L0 = b.momentum()[2], w0 = rate(b);
  b.target.set(POSES.tuck); run(b, 1.2); const L1 = b.momentum()[2], w1 = rate(b);
  b.target.set(POSES.open); run(b, 1.2); const L2 = b.momentum()[2], w2 = rate(b);
  console.log('spin rad/s', w0.toFixed(2), '->', w1.toFixed(2), '->', w2.toFixed(2), ' L', L0.toFixed(1), L1.toFixed(1), L2.toFixed(1));
  assert.ok(Math.abs(L1 / L0 - 1) < 0.02 && Math.abs(L2 / L0 - 1) < 0.03);
  assert.ok(w1 / w0 > 2.6 && w1 / w0 < 5); assert.ok(Math.abs(w2 / w0 - 1) < 0.08);
});
test('pike sits between tuck and straight', () => {
  const w = p => { const b = vac('open'); b.launch(0, 0, 0, -4); b.target.set(POSES[p]); run(b, 1); return -rate(b); };
  const o = w('open'), p = w('pike'), t = w('tuck'), s = w('star'); console.log({ o, p, t, s }); assert.ok(o < p && p < t);
});
test('joints stay together and muscles reach the pose at speed', () => {
  const b = vac('open'); b.launch(0, 0, 0, -5); b.target.set(POSES.tuck); run(b, 1);
  let worst = 0;
  for (const { p, c, a, b: rb } of b.j) {
    const f = (q, r) => [q.x + q.m[0] * r[0] + q.m[1] * r[1] + q.m[2] * r[2], q.y + q.m[3] * r[0] + q.m[4] * r[1] + q.m[5] * r[2], q.z + q.m[6] * r[0] + q.m[7] * r[1] + q.m[8] * r[2]];
    const u = f(p, a), v = f(c, rb); worst = Math.max(worst, Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]));
  }
  const th = b.b[B.thighR], pe = b.b[0], cos = th.m[1] * pe.m[1] + th.m[4] * pe.m[4] + th.m[7] * pe.m[7];
  console.log('worst joint gap mm', worst * 1000, 'hip', Math.acos(cos) * 57.3);
  assert.ok(worst < 0.01); assert.ok(Math.acos(cos) * 57.3 > 105);
});
test('a limp body survives a 40 m/s slap and a rock, then floats', () => {
  for (const box of [false, true]) {
    const b = vac('limp'); delete b.fluids; b.strength = 0.02; b.shift(0, -470, 0); b.launch(3, -28, 1, 9);
    if (box) b.colliders = [{ x: 2, y: 3, z: 0, hx: 2, hy: 1, hz: 3, a: 0.3 }];
    let peak = 0; for (let i = 0; i < 8 / STEP; i++) { b.step(); for (const s of b.b) peak = Math.max(peak, Math.hypot(s.vx, s.vy, s.vz)); }
    const c = b.com(); console.log({ box, y: c.y, peak }); assert.ok(peak < 120); if (!box) assert.ok(c.y > -2.5 && c.y < 0.5, String(c.y));
  }
});
test('air drag gives a believable terminal velocity', () => {
  const b = vac('star'); delete b.fluids; b.shift(0, 4000, 0); b.place(0, 4000, 0, [0, 0, Math.sin(-Math.PI / 4), Math.cos(Math.PI / 4)]);
  run(b, 25); const v = -b.com().vy; console.log('terminal m/s', v); assert.ok(v > 35 && v < 75);
});
test('cost', () => { const b = vac('open'); delete b.fluids; const t = performance.now(); run(b, 4); const ms = performance.now() - t; console.log('ms per simulated second', ms / 4); assert.ok(ms / 4 < 250); });
