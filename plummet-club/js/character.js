import * as THREE from '../vendor/three.module.min.js';
import { NAMES, B } from './physics.js';
const mats = new Map();
const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.58, ...o })); return mats.get(k); };
// Rounded limb running between two joints, with its own calf or bicep bulge.
function limb(top, bot, r0, rm, r1, bulge = 0.35) {
  const pts = [], L = top - bot, n = 8; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r1, bot + Math.sin(a) * r1)); }
  for (let i = 1; i < 10; i++) { const t = i / 10, k = Math.exp(-((t - 1 + bulge) ** 2) * 14); pts.push(new THREE.Vector2((r1 + (r0 - r1) * t) * (1 - k) + rm * k, bot + L * t)); }
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(0, Math.cos(a) * r0), top + Math.sin(a) * r0)); } return new THREE.LatheGeometry(pts, 18);
}
const sph = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b);
const T1 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion();

export class Character {
  constructor(ch, fit) {
    this.root = new THREE.Group(); this.parts = NAMES.map(() => { const g = new THREE.Group(); this.root.add(g); return g; });
    this.ch = ch; const w = ch.wide || 1, bone = ch.style === 'skull', bot = ch.style === 'robot', metal = fit.metal ? { metalness: 0.85, roughness: 0.25 } : {};
    const skin = mat(ch.skin, bot ? { metalness: 0.6, roughness: 0.35 } : {}), cloth = c => mat(c, metal);
    const put = (seg, geo, m, x = 0, y = 0, z = 0, s = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.castShadow = true; this.parts[B[seg]].add(o); return o; };
    // torso
    const top = fit.top ? cloth(fit.top) : skin, short = cloth(fit.short), trim = cloth(fit.trim);
    if (bone) { for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.125 - Math.abs(i - 1.6) * 0.012, 0.017, 8, 20), skin); r.rotation.x = Math.PI / 2; r.scale.y = 0.75; r.position.y = 0.15 - i * 0.062; r.castShadow = true; this.parts[1].add(r); } put('chest', new THREE.CapsuleGeometry(0.026, 0.4, 4, 8), skin); if (fit.top) put('chest', limb(0.1, -0.12, 0.1, 0.105, 0.09), top, 0, 0, 0, [0.78, 1, 1.1]); }
    else put('chest', limb(0.1, -0.2, 0.135 * w, 0.15 * w, 0.112 * w, 0.2), top, 0, 0, 0, [0.84, 1, 1.12]);
    put('chest', limb(0.21, 0.1, 0.055, 0.058, 0.07), skin);
    put('pelvis', limb(0.06, -0.05, 0.114 * w, 0.125 * w, 0.12 * w), short, 0, 0, 0, [0.86, 1, 1.08]); put('pelvis', new THREE.TorusGeometry(0.117 * w, 0.013, 8, 26), trim, 0, 0.075, 0, [0.88, 1.09, 0.6]).rotation.x = Math.PI / 2;
    if (fit.stripes) for (let i = 0; i < 4; i++) { const r = put('chest', new THREE.TorusGeometry(0.128 * w, 0.014, 6, 26), trim, 0, 0.1 - i * 0.085, 0, [0.87, 1.13, 1]); r.rotation.x = Math.PI / 2; }
    if (fit.tie) { put('chest', new THREE.BoxGeometry(0.02, 0.24, 0.05), cloth(fit.tie), 0.122 * w, -0.02, 0); put('chest', new THREE.BoxGeometry(0.03, 0.12, 0.11), trim, 0.112 * w, 0.1, 0); }
    if (fit.skirt) { const g = new THREE.CylinderGeometry(0.12, 0.33, 0.09, 40, 2, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) + Math.sin(a * 10) * 0.028 * (p.getY(i) < 0 ? 1 : 0.2)); } g.computeVertexNormals(); for (const y of [0.03, -0.01]) put('pelvis', g, mat(fit.skirt, { side: THREE.DoubleSide, roughness: 0.9 }), 0, y, 0, y ? 1 : 0.92); }
    // limbs
    const k = bone ? 0.42 : 1, armM = fit.arm ? cloth(fit.arm) : skin, legM = fit.leg ? cloth(fit.leg) : skin;
    for (const s of ['L', 'R']) {
      const kw = 1 + (w - 1) * 0.7;
      put('armU' + s, limb(0.145, -0.145, 0.056 * k * kw, 0.052 * k * kw, 0.04 * k * kw, 0.4), armM); if (fit.sleeve || fit.arm || fit.stripes) put('armU' + s, limb(0.145, 0.02, 0.066 * kw, 0.064 * kw, 0.06 * kw), fit.arm ? armM : cloth(fit.sleeve || fit.top));
      put('armL' + s, limb(0.17, -0.12, 0.041 * k * kw, 0.045 * k * kw, 0.029 * k * kw, 0.25), armM);
      put('armL' + s, sph(0.043), fit.metal ? armM : skin, 0, -0.158, 0, [0.62, 1.15, 0.95]); put('armL' + s, new THREE.CapsuleGeometry(0.0125, 0.035, 3, 7), fit.metal ? armM : skin, 0.028, -0.145, s === 'L' ? 0.025 : -0.025).rotation.z = 0.5;
      put('thigh' + s, limb(0.21, -0.21, 0.088 * k * kw, 0.083 * k * kw, 0.055 * k * kw, 0.25), legM); put('thigh' + s, limb(0.2, 0.0, 0.097 * kw, 0.096 * kw, 0.091 * kw), short);
      put('shin' + s, limb(0.21, -0.2, 0.054 * k * kw, 0.06 * k * kw, 0.034 * k * kw, 0.3), legM);
      const foot = fit.metal || fit.id === 'space' || fit.id === 'suit' ? cloth(fit.id === 'suit' ? '#14161c' : fit.leg) : skin; put('foot' + s, sph(0.042), foot, -0.065, 0.004, 0, [1, 1, 0.95]); put('foot' + s, new THREE.CapsuleGeometry(0.036, 0.13, 5, 12), foot, 0.02, -0.006, 0, [1, 1, 1.15]).rotation.z = Math.PI / 2;
    }
    this.head(ch, fit, put, skin, trim); this.cape = fit.cape ? this.makeCape(fit.cape) : null; this.mood('calm');
  }

  head(ch, fit, put, skin, trim) {
    const hair = mat(ch.hair, { roughness: 0.8 }), dark = mat('#1b1418'), white = mat('#ffffff', { roughness: 0.25 }), st = ch.style;
    const f = (g, m, x, y, z, s) => put('head', g, m, x, y, z, s);
    if (st === 'robot') { f(new THREE.BoxGeometry(0.27, 0.25, 0.28, 3, 3, 3), skin, 0, 0.02, 0); f(new THREE.BoxGeometry(0.03, 0.13, 0.23), dark, 0.13, 0.04, 0); f(new THREE.CylinderGeometry(0.008, 0.008, 0.1), dark, 0, 0.19, 0); f(sph(0.024), mat(ch.hair, { emissive: ch.hair, emissiveIntensity: 1.2 }), 0, 0.25, 0); }
    else f(sph(0.142, 28, 20), skin, 0, 0.02, 0, [0.96, 1.08, 0.94]);
    if (st !== 'robot' && st !== 'skull') { f(sph(0.024), skin, 0.142, 0.005, 0, [1, 0.9, 1]); for (const s of [-1, 1]) f(sph(0.032), skin, -0.005, 0.01, s * 0.134, [0.7, 1, 0.5]); }
    this.eyes = []; this.brows = []; const glow = mat('#7ef0ff', { emissive: '#7ef0ff', emissiveIntensity: 1.4 });
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(st === 'robot' ? 0.142 : 0.118, 0.045, s * 0.054); const e = new THREE.Mesh(sph(0.034), st === 'robot' ? glow : st === 'skull' ? dark : white); e.scale.set(0.5, 1.12, 0.86); g.add(e);
      const p = new THREE.Mesh(sph(0.0165), st === 'skull' ? mat('#ffb03a', { emissive: '#ff8a1a', emissiveIntensity: 1.2 }) : dark); p.position.set(0.0125, 0, -s * 0.004); p.scale.x = 0.5; g.add(p); g.userData.p = p; this.parts[2].add(g); this.eyes.push(g);
      const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.044, 3, 8), st === 'bald' ? hair : hair); b.rotation.x = Math.PI / 2; b.position.set(0.128, 0.102, s * 0.054); b.visible = st !== 'robot' && st !== 'skull'; this.parts[2].add(b); this.brows.push(b);
    }
    const arc = (r, a, flip) => { const g = new THREE.TorusGeometry(r, 0.0075, 6, 16, a); g.rotateZ(-Math.PI / 2 - a / 2 + (flip ? Math.PI : 0)); g.rotateY(Math.PI / 2); return g; }; const mx = st === 'robot' ? 0.146 : 0.126;
    this.mouths = { calm: f(arc(0.045, 1.3), dark, mx, -0.012, 0), joy: f(sph(0.042, 16, 10), mat('#7a1c2b'), mx - 0.012, -0.048, 0, [0.4, 0.62, 1]), scared: f(sph(0.024), mat('#4a1420'), mx - 0.005, -0.055, 0, [0.5, 1.25, 1]), dazed: f(arc(0.034, 1.9, true), dark, mx, -0.075, 0) }; this.mouths.ouch = this.mouths.scared;
    const cap = (r, a) => new THREE.SphereGeometry(r, 26, 14, 0, Math.PI * 2, 0, a), hat = fit.hat;
    if (!hat || hat === 'crown') {
      if (['quiff', 'bun', 'long', 'tash', 'bob', 'braids'].includes(st)) { const c = f(cap(0.153, 1.62), hair, -0.008, 0.03, 0, [1, 1.08, 1]); c.rotation.z = 0.42; }
      if (st === 'quiff') for (let i = 0; i < 4; i++) f(sph(0.05), hair, 0.075 - i * 0.045, 0.165 - i * 0.004, (i % 2 - 0.5) * 0.05, [1.25, 0.95, 1.2]);
      if (st === 'afro') for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 0.02 + i / 26 * 0.17, r = Math.sqrt(Math.max(0, 0.031 - (y - 0.05) ** 2)); f(sph(0.062, 10, 8), hair, Math.cos(a) * r * 0.8 - 0.035, y, Math.sin(a) * r * 0.88); }
      if (st === 'bun') f(sph(0.06), hair, -0.085, 0.18, 0);
      if (st === 'long') for (let i = 0; i < 5; i++) f(limb(0.06, -0.17, 0.042, 0.045, 0.018), hair, -0.105, -0.05, (i - 2) * 0.045);
      if (st === 'bob') for (const s of [-1, 1]) f(limb(0.05, -0.08, 0.05, 0.055, 0.038), hair, -0.035, -0.01, s * 0.115); if (st === 'bob') f(sph(0.1), hair, -0.07, -0.02, 0, [0.8, 1, 1.2]);
      if (st === 'braids') for (const s of [-1, -0.35, 0.35, 1]) for (let i = 0; i < 5; i++) f(sph(0.027 - i * 0.002, 10, 8), hair, -0.105 - Math.abs(s) * -0.03, 0.0 - i * 0.042, s * 0.1);
    }
    if (st === 'tash') for (const s of [-1, 1]) f(new THREE.CapsuleGeometry(0.0145, 0.045, 4, 8), hair, 0.138, -0.026, s * 0.028).rotation.set(Math.PI / 2 + s * 0.35, 0, 0);
    if (st === 'bald') { for (const s of [-1, 1]) f(sph(0.05), hair, -0.055, 0.0, s * 0.105, [1.1, 1, 0.6]); f(new THREE.BoxGeometry(0.012, 0.018, 0.09), hair, 0.138, -0.027, 0); }
    if (st === 'skull') { f(new THREE.BoxGeometry(0.1, 0.06, 0.13), skin, 0.05, -0.1, 0); for (let i = -2; i < 3; i++) f(new THREE.BoxGeometry(0.01, 0.045, 0.006), dark, 0.125, -0.075, i * 0.022); for (const k in this.mouths) this.mouths[k].scale.setScalar(0.001); }
    if (hat === 'toque') { f(new THREE.CylinderGeometry(0.135, 0.135, 0.1, 24), trim, -0.012, 0.15, 0); for (let i = 0; i < 7; i++) f(sph(0.075), mat('#ffffff'), Math.cos(i * 0.9) * 0.075 - 0.012, 0.245, Math.sin(i * 0.9) * 0.075); f(sph(0.1), mat('#ffffff'), -0.012, 0.265, 0); }
    if (hat === 'crown') { f(new THREE.CylinderGeometry(0.105, 0.098, 0.05, 24, 1, true), mat('#ffd24a', { metalness: 0.9, roughness: 0.25, side: THREE.DoubleSide }), -0.012, 0.2, 0); for (let i = 0; i < 8; i++) f(new THREE.ConeGeometry(0.026, 0.065, 5), mat('#ffd24a', { metalness: 0.9, roughness: 0.25 }), Math.cos(i * 0.785) * 0.102 - 0.012, 0.25, Math.sin(i * 0.785) * 0.102); }
    if (hat === 'bubble') { const m = f(sph(0.215, 28, 20), new THREE.MeshPhysicalMaterial({ color: '#dff4ff', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, depthWrite: false }), 0, 0.03, 0); m.castShadow = false; f(new THREE.TorusGeometry(0.13, 0.03, 8, 24), trim, 0, -0.13, 0).rotation.x = Math.PI / 2; }
  }
  mood(m) {
    if (m === this.m) return; this.m = m; for (const k in this.mouths) this.mouths[k].visible = false; this.mouths[m].visible = true;
    const open = { calm: 1, joy: 0.62, scared: 1.3, dazed: 0.8, ouch: 0.3 }[m], brow = { calm: 0, joy: 0.012, scared: 0.03, dazed: 0, ouch: -0.014 }[m]; this.eyes.forEach(e => e.scale.set(1, open, m === 'scared' ? 1.12 : 1)); this.brows.forEach((b, i) => { b.position.y = 0.102 + brow; b.rotation.x = Math.PI / 2 + (i ? 1 : -1) * (m === 'scared' ? 0.35 : m === 'ouch' ? -0.4 : 0); });
  }
  makeCape(c) { this.cp = Array.from({ length: 8 }, () => ({ p: new THREE.Vector3(), o: new THREE.Vector3() })); const g = new THREE.PlaneGeometry(1, 1, 3, 7), m = new THREE.Mesh(g, mat(c, { side: THREE.DoubleSide, roughness: 0.75 })); m.frustumCulled = false; m.castShadow = true; this.root.add(m); this.fresh = true; return m; }
  // f: flat array of 13 x (position, quaternion); g: a second frame blended in by a
  pose(f, g, a, dt = 0) {
    for (let i = 0; i < 13; i++) { const k = i * 7, p = this.parts[i]; p.position.set(f[k] + (g[k] - f[k]) * a, f[k + 1] + (g[k + 1] - f[k + 1]) * a, f[k + 2] + (g[k + 2] - f[k + 2]) * a); p.quaternion.set(f[k + 3], f[k + 4], f[k + 5], f[k + 6]).slerp(Q1.set(g[k + 3], g[k + 4], g[k + 5], g[k + 6]), a); }
    if (this.m === 'dazed') { const t = performance.now() / 90; this.eyes.forEach((e, i) => e.userData.p.position.set(0.0125, Math.sin(t) * 0.012, Math.cos(t + i * 2) * 0.01)); } else this.eyes.forEach((e, i) => e.userData.p.position.set(0.0125, 0, i ? -0.004 : 0.004));
    if (this.cape) this.flap(dt);
  }
  flap(dt) {
    const c = this.parts[1], L = 0.085, n = this.cp, h = Math.min(dt, 0.03); n[0].p.set(-0.13, 0.15, 0).applyQuaternion(c.quaternion).add(c.position); if (this.fresh || n[1].p.distanceTo(n[0].p) > 1.5) { n.forEach((q, i) => { q.p.copy(n[0].p); q.p.y -= i * L; q.o.copy(q.p); }); this.fresh = false; }
    const back = T1.set(-1, 0, 0).applyQuaternion(c.quaternion), side = new THREE.Vector3(0, 0, 1).applyQuaternion(c.quaternion), ps = this.cape.geometry.attributes.position;
    for (let i = 1; i < 8; i++) { const q = n[i], v = q.p.clone().sub(q.o).multiplyScalar(0.96); q.o.copy(q.p); q.p.add(v).addScaledVector(back, h * h * 14); q.p.y -= 9.8 * h * h; const d = q.p.clone().sub(n[i - 1].p), l = d.length() || 1; q.p.copy(n[i - 1].p).addScaledVector(d, L / l); const cc = q.p.clone().sub(c.position), dd = cc.dot(back); if (dd < 0.13) q.p.addScaledVector(back, 0.13 - dd); }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const s = (j / 3 - 0.5) * (0.3 + i * 0.035), q = n[i].p; ps.setXYZ(i * 4 + j, q.x + side.x * s, q.y + side.y * s, q.z + side.z * s); } ps.needsUpdate = true; this.cape.geometry.computeVertexNormals();
  }
  dispose() { this.root.traverse(o => o.geometry?.dispose()); this.root.removeFromParent(); }
}
// Copy the live simulation into a flat frame.
export function capture(body, out) { let k = 0; for (const b of body.b) { out[k++] = b.x; out[k++] = b.y; out[k++] = b.z; out[k++] = b.qx; out[k++] = b.qy; out[k++] = b.qz; out[k++] = b.qw; } return out; }
