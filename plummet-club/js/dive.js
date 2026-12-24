// One dive, from the platform to the surface. Owns the Body, turns player input
// into muscle poses, and measures what actually happened. No rendering in here,
// so the tests can fly thousands of dives in Node.
import { Body, POSES, STEP, B, P } from './physics.js';

const TAU = Math.PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v;
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;

// spin: +1 turns forwards relative to the way you face. face: +1 looks out to sea.
export const TAKEOFFS = {
  front:   { name: 'Forward', face: 1, dir: -1, out: 0, dd: 1.0, level: 1, tip: 'Face the water, spin forwards.' },
  back:    { name: 'Back', face: -1, dir: -1, out: 0, dd: 1.15, level: 2, tip: 'Face the rock, spin backwards.' },
  inward:  { name: 'Inward', face: -1, dir: 1, out: 0.9, dd: 1.3, level: 4, tip: 'Face the rock, spin towards it.' },
  reverse: { name: 'Reverse', face: 1, dir: 1, out: 0.9, dd: 1.35, level: 6, tip: 'Face the water, spin back at the rock.' },
  arm:     { name: 'Armstand', face: 1, dir: -1, out: 0.3, dd: 1.4, level: 8, tip: 'Start in a handstand.', hands: true },
};
export const ENTRIES = {
  rip:    { name: 'Rip entry', mult: 2, rank: 5 },
  clean:  { name: 'Clean', mult: 1.5, rank: 4 },
  good:   { name: 'Tidy', mult: 1.15, rank: 3 },
  sloppy: { name: 'Sloppy', mult: 0.65, rank: 2 },
  bomb:   { name: 'Cannonball', mult: 0.8, rank: 2 },
  flop:   { name: 'Flop', mult: 0.1, rank: 0 },
  crash:  { name: 'Wipeout', mult: 0, rank: 0 },
};
export const CHARGE_TIME = 0.95, SWEET = [0.86, 1.0];
const STILL = { tuck: false, pike: false, star: false, lean: 0, twist: 0 };

export function launchOf(type, charge, stats, platform) {
  const t = TAKEOFFS[type], power = stats.power, bounce = platform.kind === 'spring' ? 1.45 : 1;
  return {
    vx: 1.25 + 1.15 * charge + t.out,
    vy: (type === 'arm' ? 1.6 + 1.4 * charge : 2.7 + 2.1 * charge) * power * bounce,
    L: t.dir * (22 + 20 * charge) * stats.spin * (bounce > 1 ? 1.12 : 1),
  };
}
// Where the centre of mass will meet the water, for placing targets.
export function landingX(type, charge, stats, platform, h, g) {
  const v = launchOf(type, charge, stats, platform), drop = h + 0.6;
  return 0.25 + v.vx * (v.vy + Math.sqrt(v.vy * v.vy + 2 * g * drop)) / g;
}

export class Dive {
  constructor({ type = 'front', stats, platform, height, gravity = 9.81, wind = 0, target = null, hazards = [], ducks = [], colliders = [], rng = Math.random }) {
    Object.assign(this, { type, stats, platform, height, gravity, wind, target, hazards, ducks, rng });
    this.t = TAKEOFFS[type]; this.body = new Body({ gravity }); this.body.quick = 15 * stats.quick;
    this.state = 'ready'; this.time = 0; this.air = 0; this.charge = 0; this.over = 0; this.events = [];
    this.som = 0; this.twist = 0; this.wantTwist = 0; this.dizzy = 0; this.lostFor = 0; this.lost = false; this.shape = 'open';
    this.held = { tuck: 0, pike: 0, star: 0, open: 0 }; this.peakSpin = 0; this.shave = 9; this.maxY = height; this.touched = null; this.result = null;
    this.wet = 0; this.after = 0; this.seed = rng() * 100; this.fixed = colliders;
    this.base = platformAt(platform, 0, height); this.syncWorld(); this.standPose(0);
  }
  emit(kind, data = {}) { this.events.push({ kind, time: this.time, ...data }); }

  syncWorld() {
    const p = this.base = platformAt(this.platform, this.time, this.height);
    // The slab the diver leaves from. Standing on it is posed; hitting it afterwards is physical.
    this.slab ??= { x: 0, y: 0, z: 0, hx: 1.3, hy: 0.12, hz: 1.1, a: 0, vx: 0, vy: 0, kind: 'platform' };
    Object.assign(this.slab, { x: p.x - 1.3, y: p.y - 0.12, vx: p.vx, vy: p.vy });
    this.moving ??= this.hazards.map(h => ({ ...h, def: h, x: h.x, y: h.y, z: 0, kind: 'hazard' }));
    for (const m of this.moving) { const h = m.def, w = h.w || 0; m.x = h.x + (h.amp || 0) * Math.sin(this.time * w + (h.ph || 0)); m.vx = (h.amp || 0) * w * Math.cos(this.time * w + (h.ph || 0)); }
    if (this.target) this.targetX = this.target.x + (this.target.amp || 0) * Math.sin(this.time * (this.target.w || 0));
    this.body.wind = this.wind * (1 + 0.45 * Math.sin(this.time * 1.7 + this.seed));
  }

  // On the platform the feet (or hands) are planted, so the pose is solved from them up.
  standPose(lean) {
    const b = this.body, face = this.t.face, up = !this.t.hands;
    const tilt = lean * -0.12 * 1, half = (up ? tilt : Math.PI + tilt);
    const cz = Math.cos(half / 2), sz = Math.sin(half / 2), q = face > 0 ? [0, 0, sz, cz] : [sz, cz, 0, 0];
    b.applyPose(); b.place(0, 0, 0, q);
    let low = 1e9, fx = 0;
    if (up) { const l = b.b[B.footL], r = b.b[B.footR]; fx = (l.x + r.x) / 2 - face * 0.0; for (const f of [l, r]) for (const e of [-1, 1]) low = Math.min(low, f.y + e * f.h * f.m[3] - f.r); }
    else { const l = b.b[B.armLL], r = b.b[B.armLR]; for (const f of [l, r]) for (const e of [-1, 1]) { const y = f.y + e * f.h * f.m[4] - f.r; if (y < low) { low = y; fx = f.x + e * f.h * f.m[1]; } } }
    b.shift(this.base.x - 0.14 - fx, this.base.y - low, 0);
    for (const s of b.b) { s.vx = this.base.vx; s.vy = this.base.vy; s.vz = s.wx = s.wy = s.wz = 0; }
  }

  press() { if (this.state === 'ready') { this.state = 'charge'; this.emit('charge'); } }
  release() {
    if (this.state !== 'charge') return;
    if (this.charge < 0.12) { this.state = 'ready'; this.charge = 0; return; }
    this.state = 'spring'; this.springT = 0; this.perfect = this.charge >= SWEET[0] && this.over <= 0.12;
    this.emit('spring', { charge: this.charge, perfect: this.perfect });
  }

  step(input = STILL) {
    this.time += STEP; this.syncWorld(); const b = this.body;
    if (this.state === 'ready' || this.state === 'charge') {
      if (this.state === 'charge') {
        const was = this.charge; this.charge = Math.min(1, this.charge + STEP / CHARGE_TIME);
        if (was < 1 && this.charge >= 1) this.emit('full');
        if (this.charge >= 1) this.over += STEP;
      }
      const c = this.charge, w = Math.sin(this.time * 2.1) * 1.5 * (1 - c) + (this.over > 0.12 ? Math.sin(this.time * 38) * Math.min(5, this.over * 6) : 0);
      const A = this.t.hands ? POSES.handstand : POSES.stand, C = this.t.hands ? POSES.handstandDip : POSES.crouch, e = c * c * (3 - 2 * c);
      for (let i = 0; i < 16; i++) b.pose[i] = A[i] + (C[i] - A[i]) * e + ((i === P.shL || i === P.shR || i === P.spine) ? w : 0);
      this.standPose(0); return;
    }
    if (this.state === 'spring') return this.springStep();
    if (this.state === 'done') return;
    this.fly(input);
  }

  springStep() { // legs drive from the crouch to full reach while the toes stay planted
    const T = 0.15; this.springT += STEP; const u = Math.min(1, this.springT / T), e = u * u * (3 - 2 * u), b = this.body;
    const A = this.t.hands ? POSES.handstandDip : POSES.crouch, C = this.t.hands ? POSES.handstand : POSES.launch, c = this.charge;
    for (let i = 0; i < 16; i++) { const from = (this.t.hands ? POSES.handstand : POSES.stand)[i]; const a = from + (A[i] - from) * c; b.pose[i] = a + (C[i] - a) * e; }
    this.standPose(e * (this.t.out ? 1.2 : 0.9)); if (u < 1) return;
    // Hand over to the simulation with the speed and spin the legs have earned.
    const v = launchOf(this.type, c, this.stats, this.platform), wild = this.perfect ? 0 : 0.02 + Math.min(0.1, this.over * 0.09);
    const L = v.L * (1 + (this.rng() - 0.5) * 2 * wild) * (1 + 0.0); b.poseV.fill(0); b.target.set(POSES.open); b.colliders = [];
    b.launch(v.vx + this.base.vx, v.vy + this.base.vy, 0, L / b.inertia(0, 0, 1));
    b.shift(0, 0.01, 0); this.x0 = b.com().x; this.state = 'air'; this.trackStart();
    this.emit('launch', { ...v, perfect: this.perfect, charge: c });
  }

  trackStart() { const u = this.body.axis(1, 1); this.ang = Math.atan2(u[1], u[0]); this.ang0 = this.ang; this.som = 0; this.tw = this.twistAngle(); this.twist = 0; }
  twistAngle() { const b = this.body, f = b.axis(1, 0), r = b.axis(1, 2); return Math.atan2(-f[2], r[2]); }
  wrap(a) { return a - TAU * Math.round(a / TAU); }

  // Seconds until the centre of mass reaches the surface.
  fallTime(c = this.body.com()) { const y = c.y - 0.75; return y <= 0 ? 0 : (c.vy + Math.sqrt(c.vy * c.vy + 2 * this.gravity * y)) / this.gravity; }
  // What the entry would look like if the diver opened out right now.
  predict() {
    const b = this.body, L = b.spinZ(), t = this.fallTime(), a = this.ang + (this.shape === 'open' ? L / b.inertia(0, 0, 1) : L / 12.3) * t;
    const off = this.wrap(a - Math.PI / 2), head = Math.abs(off) > Math.PI / 2; return { t, head, off: deg(head ? this.wrap(off - Math.PI) : off) };
  }

  fly(input) {
    const b = this.body, c = b.com(), air = this.state === 'air'; let shape = 'open';
    if (air) {
      this.air += STEP; this.maxY = Math.max(this.maxY, c.y);
      if (this.air > 0.22 && !b.colliders.length) b.colliders = [this.slab, ...this.fixed, ...this.moving];
      const u = b.axis(1, 1), a = Math.atan2(u[1], u[0]); this.som += this.wrap(a - this.ang); this.ang = a;
      const w = this.twistAngle(); if (Math.abs(u[2]) < 0.8) this.twist += this.wrap(w - this.tw); this.tw = w;
      const L = b.spinZ(), rate = Math.abs(L / b.inertia(0, 0, 1, c)); this.rate = rate; this.peakSpin = Math.max(this.peakSpin, rate);

      // Dizziness builds with spin and clears when you slow down. Fill it and you black out for a moment.
      this.dizzy = cl(this.dizzy + (rate > 6 ? (rate - 6) * 0.105 / this.stats.nerve : -0.35) * STEP, 0, 1);
      if (this.dizzy >= 1 && !this.lost) { this.lost = true; this.lostFor = 0.75; this.emit('dizzy'); }
      if (this.lost) { this.lostFor -= STEP; if (this.lostFor <= 0) { this.lost = false; this.dizzy = 0.55; this.emit('recover'); } }

      const ctrl = !this.lost && !this.touched;
      if (ctrl) shape = input.tuck ? 'tuck' : input.pike ? 'pike' : input.star ? 'star' : 'open';
      this.held[shape] += STEP;
      if (shape !== this.shape) { this.emit('shape', { shape }); this.shape = shape; }
      this.setPose(shape, ctrl, input, c);
      if (ctrl) this.steer(input, L, c);
      b.strength += ((ctrl ? 1 - 0.35 * this.dizzy : 0.09) - b.strength) * 0.1;

      if (this.air > 0.45) for (const o of b.colliders) { const h = b.b[2]; const d = Math.hypot(Math.max(0, Math.abs(h.x - o.x) - o.hx), Math.max(0, Math.abs(h.y - o.y) - o.hy)) - 0.12; this.shave = Math.min(this.shave, d); }
    }
    b.step();
    if (b.contact && !this.result) {
      if (!this.touched) { this.touched = b.contact; this.emit('hit', { ...b.contact, o: null, what: b.contact.o.kind }); }
      else if (b.contact.speed > 3) this.emit('thud', { speed: b.contact.speed, x: b.contact.x, y: b.contact.y });
    }
    if (air) {
      for (const s of b.b) if (s.wet > 0.15) { this.enter(); break; }
      if (this.touched && this.air > 14) this.enter();
    } else this.under();
  }

  setPose(shape, ctrl, input, c) {
    const b = this.body, T = b.target;
    if (!ctrl) { T.set(POSES.limp); for (let i = 2; i < 14; i++) T[i] += Math.sin(this.time * (5 + i * 0.7) + i * 1.9) * 26; return; }
    if (shape !== 'open') { T.set(POSES[shape]); if (shape === 'tuck') { T[P.hipL] += 4 * (this.stats.fold - 1) * 10; T[P.hipR] = T[P.hipL]; } }
    else {
      const p = this.predict(); this.entry = p;
      T.set(p.t < 0.62 && this.air > 0.3 ? (p.head ? POSES.reach : POSES.pencil) : POSES.open);
      const arch = input.lean * this.t.face * 1; T[P.spine] -= arch * 7; T[P.hipL] += arch * 7; T[P.hipR] += arch * 7;
    }
    if (input.twist) { const s = Math.sign(input.twist); if (shape === 'open') { T[P.shL] = s > 0 ? 165 : 40; T[P.shR] = s > 0 ? 40 : 165; T[P.elL] = T[P.elR] = 60; T[P.abL] = T[P.abR] = 4; } }
  }

  // Balance in the air. Somersault is left entirely to the physics; this only
  // handles tilt and twist, plus a small arm-swing correction for the player.
  steer(input, L, c) {
    const b = this.body, u = b.axis(1, 1), n = Math.hypot(u[0], u[1]) || 1, ex = u[1] / n, ey = -u[0] / n;
    let wu = 0, we = 0, M = 0; for (const s of [b.b[0], b.b[1]]) { wu += (s.wx * u[0] + s.wy * u[1] + s.wz * u[2]) * s.mass; we += (s.wx * ex + s.wy * ey) * s.mass; M += s.mass; } wu /= M; we /= M;
    let tilt = 0, want;
    if (input.twist && Math.abs(L) > 4) {
      // Torque-free twisting: lean the body off the somersault axis and part of the
      // spin has to appear about the long axis, faster the slimmer you are.
      tilt = 0.21 * Math.sign(input.twist) * this.stats.twist;
      const I1 = b.inertia(0, 0, 1, c), I3 = b.inertia(u[0], u[1], u[2], c);
      want = Math.sign(input.twist) * Math.abs(L) * Math.abs(Math.sin(tilt)) * (1 / I3 - 1 / I1); this.lastTwist = Math.sign(input.twist);
    } else { // square up on the next half turn
      const v = this.twist + wu * 0.16, near = Math.round(v / Math.PI) * Math.PI; want = cl((near - this.twist) * 9, -9, 9);
    }
    const kE = cl(((tilt - u[2]) * 7 - we) * 0.16, -0.6, 0.6), kU = cl((want - wu) * 0.09, -0.8, 0.8);
    b.spin(ex * kE + u[0] * kU, ey * kE + u[1] * kU, 0, c);
    const Iz = b.inertia(0, 0, 1, c); b.spin(0, 0, (L - b.spinZ()) / Iz, c);
    if (input.lean) b.spin(0, 0, -input.lean * (this.shape === 'open' ? 1.9 : 0.9) * this.stats.control * STEP, c);
  }

  enter() {
    const b = this.body, c = b.com(), chest = b.b[1], feet = [b.b[B.footL], b.b[B.footR]], fx = (feet[0].x + feet[1].x) / 2, fy = (feet[0].y + feet[1].y) / 2;
    const dx = chest.x - fx, dy = chest.y - fy, len = Math.hypot(dx, dy) || 1, head = dy < 0;
    const lineA = deg(Math.atan2(Math.abs(dx), Math.abs(dy))), u = b.axis(1, 1), torso = deg(Math.acos(Math.min(1, Math.abs(u[1]))));
    const straight = cl(len / 1.16, 0, 1.05), bent = straight < 0.93 ? (0.93 - straight) * 60 : 0, tw = Math.abs(this.wrap(2 * this.twist)) / 2;
    const angle = Math.max(lineA, torso * 0.8) + bent + Math.max(0, deg(tw) - 25) * 0.15;
    const side = b.axis(1, 0)[1] < 0 ? 'Belly flop' : 'Back slap'; let grade, label;
    const m = this.stats.entry;
    if (this.touched) grade = 'crash';
    else if (straight < 0.72 && this.shape === 'tuck') grade = 'bomb';
    else if (angle <= 9 * m) grade = 'rip'; else if (angle <= 18 * m) grade = 'clean'; else if (angle <= 30 * m) grade = 'good'; else if (angle <= 46 * m) grade = 'sloppy'; else grade = 'flop';
    label = grade === 'flop' ? (this.lost ? 'Ragdoll' : side) : ENTRIES[grade].name;
    // Count half somersaults and half twists by where the body really ended up.
    const start = this.t.hands ? 1 : 0; let halves = Math.abs(this.som) * 2 / TAU; halves = Math.round((halves - (head !== !!start ? 1 : 0)) / 2) * 2 + (head !== !!start ? 1 : 0);
    if (grade === 'flop' || grade === 'crash') halves = Math.floor(Math.abs(this.som) * 2 / TAU + 0.1);
    const twists = Math.round(Math.abs(this.twist) / Math.PI), h = this.held, air = this.air, pos = h.tuck > air * 0.18 ? 'tuck' : h.pike > air * 0.18 ? 'pike' : 'straight';
    let ring = 0, off = null; if (this.target) { off = Math.abs(c.x - this.targetX); ring = off < this.target.r * 0.4 ? 2 : off < this.target.r ? 1 : 0; }
    const duck = this.ducks.find(d => Math.abs(c.x - d.x) < 0.85);
    this.result = {
      type: this.type, grade, label, head, angle: Math.round(angle * 10) / 10, halves: Math.max(0, halves), twists, pos, height: this.height, speed: Math.hypot(c.vx, c.vy), air,
      ring, off, perfect: this.perfect, shave: !this.touched && this.shave > 0 && this.shave < 0.35, star: h.star, dizzy: this.dizzy, lost: this.lost, peakSpin: this.peakSpin, duck: !!duck && grade !== 'crash', crash: this.touched?.o?.kind || null, x: c.x, slam: 0, moving: !!this.platform.kind && this.platform.kind !== 'ledge' && this.platform.kind !== 'spring', gravity: this.gravity,
    };
    this.state = 'water'; this.emit('entry', { grade, x: c.x, z: c.z, speed: this.result.speed, size: grade === 'rip' ? 0.35 : grade === 'clean' ? 0.6 : grade === 'good' ? 0.85 : grade === 'bomb' ? 1.7 : 1.35 });
  }

  under() {
    const b = this.body, c = b.com(), r = this.result; this.after += STEP;
    if (this.after < 0.35) r.slam = Math.max(r.slam, b.slam / (c.M * STEP * 9.81)); // peak load on the body, in g
    const bad = r.grade === 'flop' || r.grade === 'crash' || r.lost, T = b.target;
    if (bad) { b.strength += ((this.after < 1.7 ? 0.05 : 0.5) - b.strength) * 0.04; T.set(this.after < 1.7 ? POSES.limp : POSES.float); }
    else if (this.after < 0.75) { b.strength = 1; T.set(r.grade === 'bomb' && this.after < 0.3 ? POSES.tuck : r.head ? POSES.reach : POSES.pencil); }
    else { b.strength += (0.6 - b.strength) * 0.05; T.set(c.y > -1 && r.grade !== 'sloppy' ? POSES.cheer : POSES.float); }
    if (this.after > 0.7) { // kick for the surface and roll upright
      const u = b.axis(1, 1), k = Math.min(1, (this.after - 0.7) * 1.2) * (bad && this.after < 1.7 ? 0.25 : 1);
      if (c.y < -0.55) for (const s of b.b) { s.vy += (15 * k * Math.min(1, -c.y)) * STEP; s.vx *= 1 - 1.2 * STEP; }
      b.spin(u[2] * 5 * k * STEP - 0, 0, -u[0] * -1 * 9 * k * STEP * (u[1] < 0 ? Math.sign(u[0] || 1) / Math.max(0.3, Math.abs(u[0])) : 1), c);
      for (const s of b.b) { const d = 1 - 2.2 * STEP; s.wx *= d; s.wy *= d; s.wz *= d; }
      if (!this.up && b.b[2].y > -0.05) { this.up = true; this.emit('surface', { x: c.x, z: c.z, bad }); }
    }
    if (this.after > 6) this.state = 'done';
  }
}

export function platformAt(p, t, h) {
  const a = p.amp || 0, w = p.w || 1, s = Math.sin(t * w), c = Math.cos(t * w);
  if (p.kind === 'slide') return { x: a * s, y: h, vx: a * w * c, vy: 0 };
  if (p.kind === 'lift') return { x: 0, y: h + a * s, vx: 0, vy: a * w * c };
  if (p.kind === 'swing') { const L = p.len || 6, th = a * s, dt = a * w * c; return { x: L * Math.sin(th), y: h + L * (1 - Math.cos(th)), vx: L * Math.cos(th) * dt, vy: L * Math.sin(th) * dt }; }
  if (p.kind === 'wheel') return { x: a * s, y: h + a * (1 - c) * 1, vx: a * w * c, vy: a * w * s };
  if (p.kind === 'drift') return { x: a * s, y: h + 0.35 * Math.sin(t * 1.3), vx: a * w * c, vy: 0.455 * Math.cos(t * 1.3) };
  return { x: 0, y: h, vx: 0, vy: 0 };
}

const NUM = ['', '½', '1', '1½', '2', '2½', '3', '3½', '4', '4½', '5', '5½', '6', '6½', '7', '7½', '8', '8½', '9', '9½', '10'];
export const half = n => NUM[n] ?? String(n / 2);
export function trickName(r) {
  const t = TAKEOFFS[r.type].name;
  if (r.halves === 0) return `${t} ${r.star > 0.4 ? 'star jump' : r.pos === 'straight' ? 'pencil' : r.pos + ' drop'}`;
  const base = r.halves === 1 ? `${t} ${r.head ? (r.star > 0.4 ? 'swan dive' : 'dive') : 'half turn'}` : `${t} ${half(r.halves)}${r.halves > 2 ? ' somersaults' : ' somersault'}`;
  return base + (r.twists ? `, ${half(r.twists)} ${r.twists > 2 ? 'twists' : 'twist'}` : '') + `, ${r.pos}`;
}
