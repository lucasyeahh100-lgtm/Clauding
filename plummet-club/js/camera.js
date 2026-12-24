import * as THREE from '../vendor/three.module.min.js';
import { noise } from './build.js';
const V = new THREE.Vector3(), cl = (v, a, b) => v < a ? a : v > b ? b : v;
export const VIEWS = [['auto', 'Director'], ['side', 'Side'], ['chase', 'Chase'], ['water', 'Water line'], ['drone', 'Overhead'], ['orbit', 'Orbit']];
export class Director {
  constructor() { this.cam = new THREE.PerspectiveCamera(48, 1, 0.1, 2000); this.at = new THREE.Vector3(); this.look = new THREE.Vector3(); this.fov = 48; this.shake = 0; this.t = 0; this.roll = 0; this.cut = true; this.wide = 1; }
  size(w, h) { this.w = w; this.h = h; this.cam.aspect = w / h; this.wide = cl(1.25 / (w / h), 1, 1.75); this.portrait = w / h < 0.8; this.cam.updateProjectionMatrix(); }
  // Slide the picture out from behind the results card.
  aside(on) { const x = on && !this.portrait && this.w > 720 ? 1 : 0, y = on && !x ? 1 : 0; this.ox = (this.ox || 0) + (x - (this.ox || 0)) * 0.1; this.oy = (this.oy || 0) + (y - (this.oy || 0)) * 0.1; if (this.ox + this.oy > 0.004) this.cam.setViewOffset(this.w, this.h, this.ox * 195, this.oy * this.h * 0.27, this.w, this.h); else if (this.cam.view) this.cam.clearViewOffset(); }
  // c: centre of mass {x,y,z,vx,vy}; info: {h, state, entryX, spin, base}
  frame(view, c, info, dt) {
    this.t += dt; const p = V.set(0, 0, 0), l = new THREE.Vector3(), w = this.wide, near = cl(1 - c.y / 7, 0, 1); let fov = 48, k = 7, roll = 0;
    switch (view) {
      case 'home': { const a = Math.sin(this.t * 0.17) * 0.22 + 0.72; p.set(info.base.x + Math.sin(a) * 4.6 * w, info.base.y + 1.35, Math.cos(a) * 4.6 * w); l.set(info.base.x + (this.portrait ? 0 : -1.35), info.base.y + (this.portrait ? -0.35 : 0.95), 0); k = 4; break; }
      case 'club': { const a = 0.9 + Math.sin(this.t * 0.5) * 0.35; p.set(info.base.x + Math.sin(a) * 3.3 * w, info.base.y + 1.2, Math.cos(a) * 3.3 * w); l.set(info.base.x + (this.portrait ? 0 : 0.85), info.base.y + (this.portrait ? 0.1 : 0.9), this.portrait ? 0 : -0.85); k = 5; break; }
      case 'intro': { const e = info.u * info.u * (3 - 2 * info.u); p.set(9 - 6.5 * e, 1.6 + (info.h + 0.6) * e, 13 - 6.2 * e); l.set(4 - 3 * e, 0.5 + (info.h + 0.4) * e, 0); k = 30; break; }
      case 'ready': p.set(info.base.x + 2.5, info.base.y + 1.25, 6.4 * w); l.set(info.base.x + 0.55, info.base.y + 0.72 - Math.min(0.5, info.h * 0.02), 0); fov = 46 - 4 * (info.charge || 0); k = 5; break;
      case 'chase': p.set(Math.max(-1.1, c.x - 2.6), Math.max(1.3, c.y + 2.9), 3.3 * w); l.set(c.x + 0.7, c.y - 1.2 + near, 0); fov = 58; k = 9; break;
      case 'water': p.set((info.entryX ?? c.x) + 3.4, 0.62, 4.6 * w); l.set(c.x, Math.max(0.2, c.y), 0); fov = cl(62 - c.y * 1.5, 26, 56); k = 14; break;
      case 'drone': p.set(c.x + 0.9, Math.max(4.4, c.y + 6.2), 1.1); l.set(c.x, Math.max(-0.4, c.y - 1), 0); fov = 50; k = 9; break;
      case 'orbit': { const a = this.t * 0.75; p.set(Math.max(-0.9, c.x + Math.sin(a) * 4.6 * w), Math.max(0.9, c.y + 0.9), Math.abs(Math.cos(a)) * 4.6 * w + 0.7); l.set(c.x, Math.max(0.2, c.y), 0); k = 10; break; }
      case 'surface': p.set((info.entryX ?? c.x) + 1.6, 1.35, 6.2 * w); l.set(info.entryX ?? c.x, 0.55, 0); fov = 44; k = 3.2; break;
      default: { // side: pull back at speed, sink towards the water, then push in for the entry
        const d = (6.3 + cl(-c.vy * 0.16, 0, 3.2) + (info.spin > 8 ? 0.4 : 0)) * w * (1 - near * 0.12), drop = cl(-c.vy * 0.075, -0.3, 1.7) * (1 - near); p.set(c.x + 1.1, Math.max(1.15, c.y + 0.75 - drop * 0.3), d); l.set(c.x + 0.45, Math.max(0.55, c.y - drop), 0); fov = 50 - near * 5; k = 10; roll = cl(info.lean || 0, -1, 1) * 0.02; }
    }
    if (this.cut) { this.at.copy(p); this.look.copy(l); this.fov = fov; this.cut = false; } else { const e = 1 - Math.exp(-k * dt), f = view === 'side' || view === 'chase' || view === 'drone' || view === 'orbit' ? 1 - Math.exp(-(k + Math.abs(c.vy) * 1.2) * dt) : e; this.at.x += (p.x - this.at.x) * e; this.at.z += (p.z - this.at.z) * e; this.at.y += (p.y - this.at.y) * f; this.look.x += (l.x - this.look.x) * e; this.look.z += (l.z - this.look.z) * e; this.look.y += (l.y - this.look.y) * f; this.fov += (fov - this.fov) * e; }
    this.roll += (roll - this.roll) * Math.min(1, dt * 5); this.shake *= Math.exp(-dt * 5.5); const s = this.shake * 0.22, q = this.t * 23; this.cam.position.set(this.at.x + (noise(q, 1, 0) - 0.5) * s, Math.max(0.35, this.at.y + (noise(q, 5, 0) - 0.5) * s), this.at.z); this.cam.lookAt(this.look); this.cam.rotateZ(this.roll + (noise(q, 9, 0) - 0.5) * s * 0.12);
    if (Math.abs(this.cam.fov - this.fov) > 0.01) { this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); }
  }
}
