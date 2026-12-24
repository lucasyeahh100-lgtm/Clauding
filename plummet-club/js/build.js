import * as THREE from '../vendor/three.module.min.js';
// Small geometry kit. Everything static in a scene is baked into one vertex-coloured mesh.
export const rnd = seed => { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const hsh = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 ^ 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let u = x - X, v = y - Y, w = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const l = (a, b, t) => a + (b - a) * t, q = k => l(l(hsh(X, Y, Z + k), hsh(X + 1, Y, Z + k), u), l(hsh(X, Y + 1, Z + k), hsh(X + 1, Y + 1, Z + k), u), v); return l(q(0), q(1), w);
}
export const fbm = (x, y, z, o = 4) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); x = x * 2.03 + 5.2; y = y * 2.03 + 1.7; z = z * 2.03 + 9.1; a *= 0.5; } return s; };
const C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), W = new THREE.Vector3();

export class Bake {
  constructor() { this.p = []; this.n = []; this.c = []; }
  // colour may be a value or a function (x, y, z, ny) => colour
  add(geo, colour, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
    M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), Array.isArray(s) ? W.set(...s) : W.set(s, s, s));
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(M); if (!geo.userData.smooth) g.computeVertexNormals();
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 9) {
      if (typeof colour === 'function') C.set(colour((p[i] + p[i + 3] + p[i + 6]) / 3, (p[i + 1] + p[i + 4] + p[i + 7]) / 3, (p[i + 2] + p[i + 5] + p[i + 8]) / 3, (n[i + 1] + n[i + 4] + n[i + 7]) / 3)); else C.set(colour);
      for (let k = 0; k < 9; k++) { this.p.push(p[i + k]); this.n.push(n[i + k]); } for (let k = 0; k < 3; k++) this.c.push(C.r, C.g, C.b);
    }
    g.dispose(); return this;
  }
  box(w, h, d, c, ...t) { return this.add(new THREE.BoxGeometry(w, h, d), c, ...t); }
  cyl(a, b, h, c, x, y, z, rx, ry, rz, seg = 10) { return this.add(new THREE.CylinderGeometry(a, b, h, seg), c, x, y, z, rx, ry, rz); }
  ball(r, c, x, y, z, s = 1, d = 2) { const g = new THREE.IcosahedronGeometry(r, d); g.userData.smooth = d > 2; return this.add(g, c, x, y, z, 0, 0, 0, s); }
  rod(r, c, a, b, seg = 7) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), g = new THREE.CylinderGeometry(r, r, L, seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())); return this.add(g, c, ...A.add(B).multiplyScalar(0.5).toArray()); }
  rock(r, c, x, y, z, seed = 1, s = 1, d = 2) {
    const g = new THREE.IcosahedronGeometry(r, d), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); const k = 0.68 + 0.62 * fbm(V.x / r * 1.4 + seed * 7.7, V.y / r * 1.4, V.z / r * 1.4, 3); p.setXYZ(i, V.x * k, V.y * k, V.z * k); } return this.add(g, c, x, y, z, 0, seed, 0, s);
  }
  mesh(opt = {}) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, ...opt })); m.castShadow = m.receiveShadow = true; return m;
  }
}

// A cliff swept along z, curling round into a bay behind the action.
export function cliff({ h, colours, top, rough = 1, strata = 0.5, curl = 0.16, seed = 1, z0 = -95, z1 = 26, rise = 0.5, face = -2.7, deep = -9, ledgeY = 0.3 }) {
  const nz = 120, prof = [], b = new Bake();
  for (let i = 0; i <= 14; i++) prof.push([-42 * Math.pow(1 - i / 14, 1.6), 0]); for (let i = 1; i <= 26; i++) prof.push([0, i / 26]);
  const pos = [], idx = [], np = prof.length;
  for (let j = 0; j <= nz; j++) {
    const t = j / nz, z = z0 + (z1 - z0) * Math.pow(t, 0.62), far = Math.max(0, Math.abs(z) - 5), cx = face + (z < -6 ? curl * Math.pow(-z - 6, 1.4) : -0.02 * far * far * (z > 0 ? 1.6 : 0));
    const calm = Math.min(1, far / 7), H = h - ledgeY + calm * (fbm(z * 0.06 + seed, 2, seed, 3) - 0.42) * h * rise * 2;
    for (const [px, d] of prof) {
      let y = d === 0 ? H + calm * (fbm(px * 0.12, z * 0.12, seed) - 0.4) * 5 * Math.min(1, -px / 8) : H + (deep - H) * d, x = cx + px;
      const n = fbm(x * 0.16 + seed, y * 0.2, z * 0.18, 4) - 0.47, st = (Math.abs(((y * 0.42 + n * 1.6) % 1 + 1) % 1 - 0.5) - 0.25) * strata * 2;
      if (d > 0) { x += (n * 7 * rough + st) * (0.18 + 0.82 * calm) * Math.min(1, d * 6) + (d > 0.5 ? (d - 0.5) * 1.2 * calm : 0) - 0.35 * (1 - calm); }
      pos.push(x, y, z + (fbm(z, y * 0.3, x * 0.2) - 0.5) * rough * calm * 2);
    }
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < np - 1; i++) { const a = j * np + i, c = a + np; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const cols = colours.map(c => new THREE.Color(c)), T = new THREE.Color(top), out = new THREE.Color();
  b.add(g, (x, y, z, ny) => { const n = fbm(x * 0.3, y * 0.9, z * 0.3, 3), k = Math.max(0, Math.min(0.999, ((y * 0.13 + n * 1.5) % 1 + 1) % 1)) * cols.length, i = Math.floor(k); out.copy(cols[i]).lerp(cols[(i + 1) % cols.length], k - i); if (ny > 0.62) out.lerp(T, 0.88); if (y < 0.9) out.multiplyScalar(0.62); return out.multiplyScalar(0.86 + 0.28 * noise(x * 2, y * 2, z * 2)); });
  return b;
}
