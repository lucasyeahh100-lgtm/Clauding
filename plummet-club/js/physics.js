// A 3D articulated body simulated with XPBD (extended position-based dynamics).
// Thirteen rigid segments, joined at their real anatomical pivots and moved by
// torque-limited "muscles" that act equally and oppositely on both neighbours.
// Because nothing else turns the body in flight, spin rate comes out of
// conservation of angular momentum: fold up and you spin faster, open out and
// you slow down. Units are SI: metres, kilograms, seconds.
//
// Frames: x is out over the water, y is up, z points at the camera.
// Each segment's local y runs along the body, x is forwards, z is the diver's right.

const D = Math.PI / 180;
export const STEP = 1 / 120;
export const SUBSTEPS = 6;
const H = STEP / SUBSTEPS;

// name, mass, half-length, radius, long axis ('y' or 'x')
const SEG = [
  ['pelvis', 11, 0.10, 0.115, 'y'],
  ['chest', 21, 0.21, 0.135, 'y'],
  ['head', 5, 0.13, 0.105, 'y'],
  ['armUL', 2.0, 0.145, 0.045, 'y'], ['armUR', 2.0, 0.145, 0.045, 'y'],
  ['armLL', 1.7, 0.19, 0.038, 'y'], ['armLR', 1.7, 0.19, 0.038, 'y'],
  ['thighL', 8.5, 0.21, 0.075, 'y'], ['thighR', 8.5, 0.21, 0.075, 'y'],
  ['shinL', 3.7, 0.21, 0.052, 'y'], ['shinR', 3.7, 0.21, 0.052, 'y'],
  ['footL', 1.0, 0.12, 0.038, 'x'], ['footR', 1.0, 0.12, 0.038, 'x'],
];
export const NAMES = SEG.map(s => s[0]);
export const B = Object.fromEntries(NAMES.map((n, i) => [n, i]));

// parent, child, anchor on parent, anchor on child, kind, limit centre, limit range (deg), strength (N·m)
const JOINTS = [
  ['pelvis', 'chest', [0, 0.09, 0], [0, -0.20, 0], 'ball', -15, 48, 420],
  ['chest', 'head', [0, 0.21, 0], [0, -0.13, 0], 'ball', 0, 50, 90],
  ['chest', 'armUL', [0, 0.15, -0.185], [0, 0.145, 0], 'ball', 70, 128, 150],
  ['chest', 'armUR', [0, 0.15, 0.185], [0, 0.145, 0], 'ball', 70, 128, 150],
  ['armUL', 'armLL', [0, -0.145, 0], [0, 0.17, 0], 'hinge', -2, 150, 90],
  ['armUR', 'armLR', [0, -0.145, 0], [0, 0.17, 0], 'hinge', -2, 150, 90],
  ['pelvis', 'thighL', [0, -0.06, -0.085], [0, 0.21, 0], 'ball', 50, 90, 420],
  ['pelvis', 'thighR', [0, -0.06, 0.085], [0, 0.21, 0], 'ball', 50, 90, 420],
  ['thighL', 'shinL', [0, -0.21, 0], [0, 0.21, 0], 'hinge', -150, 2, 300],
  ['thighR', 'shinR', [0, -0.21, 0], [0, 0.21, 0], 'hinge', -150, 2, 300],
  ['shinL', 'footL', [0, -0.21, 0], [-0.07, 0.03, 0], 'ball', -25, 52, 90],
  ['shinR', 'footR', [0, -0.21, 0], [-0.07, 0.03, 0], 'ball', -25, 52, 90],
];

// Pose vector layout. All angles in degrees; positive flexion swings a hanging limb forwards.
export const P = { spine: 0, neck: 1, shL: 2, shR: 3, abL: 4, abR: 5, elL: 6, elR: 7, hipL: 8, hipR: 9, haL: 10, haR: 11, knL: 12, knR: 13, anL: 14, anR: 15 };
const sym = (spine, neck, sh, ab, el, hip, ha, kn, an) => [spine, neck, sh, sh, ab, ab, el, el, hip, hip, ha, ha, kn, kn, an, an];
export const POSES = {
  stand: sym(-2, 0, 4, 9, 10, 2, 3, -3, 0),
  crouch: sym(-38, 18, -48, 14, 12, 88, 7, -98, 22),
  launch: sym(4, 4, 158, 2, 4, -4, 1, 0, -55),
  handstand: sym(3, 12, 176, 3, 0, 0, 1, 0, -60),
  handstandDip: sym(-8, 20, 160, 10, 45, 12, 2, -8, -60),
  open: sym(2, 0, 14, 16, 6, 0, 1, 0, -62),
  tuck: sym(-42, -32, 62, 8, 78, 128, 4, -138, -45),
  pike: sym(-40, -20, 78, 5, 6, 124, 1, 0, -62),
  star: sym(6, 8, 8, 95, 4, 2, 34, 0, -55),
  reach: sym(1, 0, 174, 7, 0, 0, 0, 0, -66),
  pencil: sym(1, 0, 2, 3, 2, 0, 0, 0, -66),
  limp: sym(-14, -10, 34, 24, 34, 28, 10, -40, -28),
  float: sym(-4, 8, 35, 62, 30, 22, 10, -34, -30),
  cheer: sym(4, 10, 150, 22, 24, 14, 10, -30, -30),
};

const cl = (v, a, b) => v < a ? a : v > b ? b : v;

function quatZ(d) { const a = d * D / 2; return [0, 0, Math.sin(a), Math.cos(a)]; }
function quatX(d) { const a = d * D / 2; return [Math.sin(a), 0, 0, Math.cos(a)]; }
function qmul(a, b) {
  return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
}

// Scratch outputs: keeps the inner loop free of allocation.
let ox = 0, oy = 0, oz = 0;
function rot(b, x, y, z) { // rotate a local vector into the world
  const m = b.m; ox = m[0] * x + m[1] * y + m[2] * z; oy = m[3] * x + m[4] * y + m[5] * z; oz = m[6] * x + m[7] * y + m[8] * z;
}
function invI(b, x, y, z) { // world inverse inertia times a vector
  const j = b.j; ox = j[0] * x + j[1] * y + j[2] * z; oy = j[1] * x + j[3] * y + j[4] * z; oz = j[2] * x + j[4] * y + j[5] * z;
}
function refresh(b) {
  const { qx: x, qy: y, qz: z, qw: w, m, j } = b;
  m[0] = 1 - 2 * (y * y + z * z); m[1] = 2 * (x * y - w * z); m[2] = 2 * (x * z + w * y);
  m[3] = 2 * (x * y + w * z); m[4] = 1 - 2 * (x * x + z * z); m[5] = 2 * (y * z - w * x);
  m[6] = 2 * (x * z - w * y); m[7] = 2 * (y * z + w * x); m[8] = 1 - 2 * (x * x + y * y);
  const a = b.ix, c = b.iy, d = b.iz;
  j[0] = m[0] * m[0] * a + m[1] * m[1] * c + m[2] * m[2] * d;
  j[1] = m[0] * m[3] * a + m[1] * m[4] * c + m[2] * m[5] * d;
  j[2] = m[0] * m[6] * a + m[1] * m[7] * c + m[2] * m[8] * d;
  j[3] = m[3] * m[3] * a + m[4] * m[4] * c + m[5] * m[5] * d;
  j[4] = m[3] * m[6] * a + m[4] * m[7] * c + m[5] * m[8] * d;
  j[5] = m[6] * m[6] * a + m[7] * m[7] * c + m[8] * m[8] * d;
}
function turn(b, x, y, z) { // rotate by a small world rotation vector
  const { qx, qy, qz, qw } = b;
  let a = qx + 0.5 * (x * qw + y * qz - z * qy), c = qy + 0.5 * (y * qw + z * qx - x * qz);
  let d = qz + 0.5 * (z * qw + x * qy - y * qx), e = qw - 0.5 * (x * qx + y * qy + z * qz);
  const n = 1 / Math.sqrt(a * a + c * c + d * d + e * e);
  b.qx = a * n; b.qy = c * n; b.qz = d * n; b.qw = e * n; refresh(b);
}

export class Body {
  constructor({ gravity = 9.81, wind = 0, mass = 1 } = {}) {
    this.g = gravity; this.wind = wind; this.time = 0;
    this.b = SEG.map(([name, m0, h, r, axis]) => {
      const m = m0 * mass, L = 2 * h, long = m * L * L / 12 + m * r * r / 4, thin = m * r * r / 2;
      return {
        name, mass: m, im: 1 / m, h, r, ax: axis === 'x',
        ix: 1 / (axis === 'x' ? thin : long), iy: 1 / (axis === 'x' ? long : thin), iz: 1 / long,
        x: 0, y: 0, z: 0, qx: 0, qy: 0, qz: 0, qw: 1, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0,
        px: 0, py: 0, pz: 0, ox: 0, oy: 0, oz: 0, ow: 1,
        m: new Float64Array(9), j: new Float64Array(6), wet: 0,
      };
    });
    this.j = JOINTS.map(([p, c, a, b, kind, l0, l1, k], i) => ({
      p: this.b[B[p]], c: this.b[B[c]], a, b, hinge: kind === 'hinge', l0, l1: l1 * D, k, t: [0, 0, 0, 1], centre: quatZ(l0), lo: l0 * D, i,
    }));
    this.pose = Float64Array.from(POSES.stand); this.poseV = new Float64Array(16); this.target = Float64Array.from(POSES.stand);
    this.quick = 16;       // how briskly the diver changes shape (1/s)
    this.strength = 1;     // 1 = full muscle, near 0 = ragdoll
    this.colliders = [];   // {x,y,z,hx,hy,hz,a,vx,vy}: boxes turned about z
    this.contact = null; this.slam = 0; this.surface = () => 0; this.floor = -9;
    this.applyPose();
  }

  // ---- pose ----
  jointQuat(i) {
    const s = this.pose;
    switch (i) {
      case 0: return quatZ(s[0]);
      case 1: return quatZ(s[1]);
      case 2: return qmul(quatX(s[4]), quatZ(s[2]));
      case 3: return qmul(quatX(-s[5]), quatZ(s[3]));
      case 4: return quatZ(s[6]);
      case 5: return quatZ(s[7]);
      case 6: return qmul(quatX(s[10]), quatZ(s[8]));
      case 7: return qmul(quatX(-s[11]), quatZ(s[9]));
      case 8: return quatZ(s[12]);
      case 9: return quatZ(s[13]);
      case 10: return quatZ(s[14]);
      default: return quatZ(s[15]);
    }
  }
  applyPose() { for (const j of this.j) j.t = this.jointQuat(j.i); }
  // Ease the commanded joint angles with a critically damped spring, so that
  // limbs speed up and settle the way muscles do instead of snapping.
  movePose(dt) {
    const k = this.quick;
    for (let i = 0; i < 16; i++) {
      const a = k * k * (this.target[i] - this.pose[i]) - 2 * k * this.poseV[i];
      this.poseV[i] += a * dt; this.pose[i] += this.poseV[i] * dt;
    }
    this.applyPose();
  }
  // Lay the segments out exactly in the current pose (used on the platform).
  place(x, y, z, q) {
    const p = this.b[0]; p.x = x; p.y = y; p.z = z;[p.qx, p.qy, p.qz, p.qw] = q; refresh(p);
    for (const { p: a, c, a: ra, b: rb, t } of this.j) {
      [c.qx, c.qy, c.qz, c.qw] = qmul([a.qx, a.qy, a.qz, a.qw], t); refresh(c);
      rot(a, ra[0], ra[1], ra[2]); const X = a.x + ox, Y = a.y + oy, Z = a.z + oz;
      rot(c, rb[0], rb[1], rb[2]); c.x = X - ox; c.y = Y - oy; c.z = Z - oz;
    }
  }
  shift(dx, dy, dz) { for (const b of this.b) { b.x += dx; b.y += dy; b.z += dz; } }
  // Send the body off with a linear and an angular velocity about its centre of mass.
  launch(vx, vy, vz, wz) {
    const c = this.com();
    for (const b of this.b) { b.vx = vx - wz * (b.y - c.y); b.vy = vy + wz * (b.x - c.x); b.vz = vz; b.wx = b.wy = 0; b.wz = wz; }
  }

  // ---- whole-body measurements ----
  com() {
    let M = 0, x = 0, y = 0, z = 0, vx = 0, vy = 0, vz = 0;
    for (const b of this.b) { const m = b.mass; M += m; x += m * b.x; y += m * b.y; z += m * b.z; vx += m * b.vx; vy += m * b.vy; vz += m * b.vz; }
    return { M, x: x / M, y: y / M, z: z / M, vx: vx / M, vy: vy / M, vz: vz / M };
  }
  // Angular momentum about the centre of mass, and moment of inertia about any axis.
  momentum(c = this.com()) {
    let Lx = 0, Ly = 0, Lz = 0;
    for (const b of this.b) {
      const m = b.mass, rx = b.x - c.x, ry = b.y - c.y, rz = b.z - c.z, vx = b.vx - c.vx, vy = b.vy - c.vy, vz = b.vz - c.vz, R = b.m;
      const lx = (R[0] * b.wx + R[3] * b.wy + R[6] * b.wz) / b.ix, ly = (R[1] * b.wx + R[4] * b.wy + R[7] * b.wz) / b.iy, lz = (R[2] * b.wx + R[5] * b.wy + R[8] * b.wz) / b.iz;
      Lx += m * (ry * vz - rz * vy) + R[0] * lx + R[1] * ly + R[2] * lz;
      Ly += m * (rz * vx - rx * vz) + R[3] * lx + R[4] * ly + R[5] * lz;
      Lz += m * (rx * vy - ry * vx) + R[6] * lx + R[7] * ly + R[8] * lz;
    }
    return [Lx, Ly, Lz];
  }
  inertia(ax, ay, az, c = this.com()) {
    let I = 0;
    for (const b of this.b) {
      const rx = b.x - c.x, ry = b.y - c.y, rz = b.z - c.z, d = rx * ax + ry * ay + rz * az, R = b.m;
      const lx = R[0] * ax + R[3] * ay + R[6] * az, ly = R[1] * ax + R[4] * ay + R[7] * az, lz = R[2] * ax + R[5] * ay + R[8] * az;
      I += b.mass * (rx * rx + ry * ry + rz * rz - d * d) + lx * lx / b.ix + ly * ly / b.iy + lz * lz / b.iz;
    }
    return I;
  }
  // Angular momentum and inertia about z through the centre of mass, in one pass.
  spinZ() {
    let M = 0, x = 0, y = 0, vx = 0, vy = 0, L = 0, I = 0; const bs = this.b;
    for (let i = 0; i < bs.length; i++) { const b = bs[i], m = b.mass; M += m; x += m * b.x; y += m * b.y; vx += m * b.vx; vy += m * b.vy; }
    x /= M; y /= M; vx /= M; vy /= M;
    for (let i = 0; i < bs.length; i++) {
      const b = bs[i], m = b.mass, R = b.m, rx = b.x - x, ry = b.y - y;
      const lx = R[6] / b.ix, ly = R[7] / b.iy, lz = R[8] / b.iz;
      L += m * (rx * (b.vy - vy) - ry * (b.vx - vx)) + lx * (R[0] * b.wx + R[3] * b.wy + R[6] * b.wz) + ly * (R[1] * b.wx + R[4] * b.wy + R[7] * b.wz) + lz * (R[2] * b.wx + R[5] * b.wy + R[8] * b.wz);
      I += m * (rx * rx + ry * ry) + lx * R[6] + ly * R[7] + lz * R[8];
    }
    ox = x; oy = y; oz = I; return L;
  }
  // Implicit integration bleeds a little spin every substep. In free flight that
  // would be a cheat against the player, so put back exactly what went missing.
  restore(L0) {
    const w = (L0 - this.spinZ()) / oz, x = ox, y = oy, bs = this.b;
    for (let i = 0; i < bs.length; i++) { const b = bs[i]; b.vx -= w * (b.y - y); b.vy += w * (b.x - x); b.wz += w; }
  }
  axis(i, k) { const m = this.b[i].m; return [m[k], m[3 + k], m[6 + k]]; }
  spin(ax, ay, az, c = this.com()) { // add a rigid rotation about the centre of mass
    for (const b of this.b) {
      const rx = b.x - c.x, ry = b.y - c.y, rz = b.z - c.z;
      b.vx += ay * rz - az * ry; b.vy += az * rx - ax * rz; b.vz += ax * ry - ay * rx; b.wx += ax; b.wy += ay; b.wz += az;
    }
  }

  // ---- fluids: the same quadratic drag law for air and for water ----
  fluids() {
    const b0 = this.b;
    for (let i = 0; i < b0.length; i++) {
      const b = b0[i], m = b.m, k = b.ax ? 0 : 1, ax = m[k], ay = m[3 + k], az = m[6 + k];
      const crossA = 2 * b.r * 2 * b.h / 3, endA = Math.PI * b.r * b.r / 3, iw = b.im + 0.45 * b.h * b.h * b.iz * 0.6;
      let wet = 0;
      for (let s = -1; s <= 1; s++) {
        const l = s * b.h * 0.67, rx = ax * l, ry = ay * l, rz = az * l;
        const sub = cl((this.surface(b.x + rx, b.z + rz) - (b.y + ry)) / (b.r * 2) + 0.5, 0, 1); wet += sub / 3;
        const rho = 1.2 + 620 * sub, wind = sub > 0.5 ? 0 : this.wind;
        const vx = b.vx + b.wy * rz - b.wz * ry - wind, vy = b.vy + b.wz * rx - b.wx * rz, vz = b.vz + b.wx * ry - b.wy * rx;
        const va = vx * ax + vy * ay + vz * az, nx = vx - va * ax, ny = vy - va * ay, nz = vz - va * az, vn = Math.sqrt(nx * nx + ny * ny + nz * nz);
        const kn = 0.5 * rho * 1.05 * crossA * vn * H, ka = 0.5 * rho * (sub > 0 ? 0.3 : 0.9) * endA * Math.abs(va) * H;
        const fn = -kn / (1 + kn * iw), fa = -ka * va / (1 + ka * iw); // implicit, so a 100 km/h slap can't blow up
        const jx = fn * nx + fa * ax, jy = fn * ny + fa * ay, jz = fn * nz + fa * az;
        if (sub > 0) this.slam += Math.sqrt(jx * jx + jy * jy + jz * jz);
        b.vx += jx * b.im; b.vy += jy * b.im; b.vz += jz * b.im;
        invI(b, ry * jz - rz * jy, rz * jx - rx * jz, rx * jy - ry * jx); b.wx += ox; b.wy += oy; b.wz += oz;
      }
      b.wet = wet;
      b.vy += this.g * H * wet * (i === 1 ? 1.22 : i === 2 ? 1.25 : 1.0);
      if (wet) { const d = 1 - 1.6 * H * wet; b.wx *= d; b.wy *= d; b.wz *= d; }
    }
  }

  substep() {
    const bs = this.b, h = H;
    this.fluids();
    const L0 = this.spinZ();
    for (let i = 0; i < bs.length; i++) {
      const b = bs[i], m = b.m; b.vy -= this.g * h;
      // gyroscopic term, in the segment's own frame
      const lx = m[0] * b.wx + m[3] * b.wy + m[6] * b.wz, ly = m[1] * b.wx + m[4] * b.wy + m[7] * b.wz, lz = m[2] * b.wx + m[5] * b.wy + m[8] * b.wz;
      const Ix = 1 / b.ix, Iy = 1 / b.iy, Iz = 1 / b.iz;
      rot(b, -h * (Iz - Iy) * ly * lz * b.ix, -h * (Ix - Iz) * lz * lx * b.iy, -h * (Iy - Ix) * lx * ly * b.iz);
      b.wx += ox; b.wy += oy; b.wz += oz;
      b.px = b.x; b.py = b.y; b.pz = b.z; b.ox = b.qx; b.oy = b.qy; b.oz = b.qz; b.ow = b.qw;
      b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
      const hx = b.wx * h / 2, hy = b.wy * h / 2, hz = b.wz * h / 2, t2 = hx * hx + hy * hy + hz * hz, s = 1 - t2 / 6 + t2 * t2 / 120, c = 1 - t2 / 2 + t2 * t2 / 24;
      const { qx, qy, qz, qw } = b, ex = hx * s, ey = hy * s, ez = hz * s;
      b.qx = c * qx + ex * qw + ey * qz - ez * qy; b.qy = c * qy + ey * qw + ez * qx - ex * qz;
      b.qz = c * qz + ez * qw + ex * qy - ey * qx; b.qw = c * qw - ex * qx - ey * qy - ez * qz;
      refresh(b);
    }
    const js = this.j;
    for (let i = 0; i < js.length; i++) this.muscle(js[i]);
    for (let i = 0; i < js.length; i++) this.pin(js[i]);
    this.touching = 0;
    if (this.colliders.length) this.collide();
    for (let i = 0; i < bs.length; i++) {
      const b = bs[i];
      b.vx = (b.x - b.px) / h; b.vy = (b.y - b.py) / h; b.vz = (b.z - b.pz) / h;
      let x = -b.qw * b.ox + b.qx * b.ow - b.qy * b.oz + b.qz * b.oy, y = -b.qw * b.oy + b.qy * b.ow - b.qz * b.ox + b.qx * b.oz;
      let z = -b.qw * b.oz + b.qz * b.ow - b.qx * b.oy + b.qy * b.ox, w = b.qw * b.ow + b.qx * b.ox + b.qy * b.oy + b.qz * b.oz;
      const k = (w < 0 ? -2 : 2) * (1 + (x * x + y * y + z * z) / 6) / h;
      b.wx = x * k; b.wy = y * k; b.wz = z * k; refresh(b);
    }
    const damp = 0.03 + 0.05 * this.strength;
    for (let i = 0; i < js.length; i++) { // joint friction: equal and opposite, so it never changes total spin
      const { p, c } = js[i], x = c.wx - p.wx, y = c.wy - p.wy, z = c.wz - p.wz, n = Math.sqrt(x * x + y * y + z * z);
      if (n < 1e-6) continue;
      const nx = x / n, ny = y / n, nz = z / n;
      invI(p, nx, ny, nz); const ax = ox, ay = oy, az = oz; invI(c, nx, ny, nz);
      const imp = n * damp / (ax * nx + ay * ny + az * nz + ox * nx + oy * ny + oz * nz);
      p.wx += ax * imp; p.wy += ay * imp; p.wz += az * imp; c.wx -= ox * imp; c.wy -= oy * imp; c.wz -= oz * imp;
    }
    if (!this.touching) this.restore(L0);
  }

  twistPair(p, c, x, y, z, soft, max) { // rotate child by -v and parent by +v, split by inertia
    const n = Math.sqrt(x * x + y * y + z * z); if (n < 1e-7) return;
    const nx = x / n, ny = y / n, nz = z / n;
    invI(p, nx, ny, nz); const ax = ox, ay = oy, az = oz; invI(c, nx, ny, nz); const bx = ox, by = oy, bz = oz;
    let l = n / (ax * nx + ay * ny + az * nz + bx * nx + by * ny + bz * nz + soft); if (l > max) l = max;
    turn(p, ax * l, ay * l, az * l); turn(c, -bx * l, -by * l, -bz * l);
  }
  // Rotation taking (parent * ref) to child, as a world rotation vector.
  err(p, c, t) {
    const a = p.qw * t[0] + p.qx * t[3] + p.qy * t[2] - p.qz * t[1], b = p.qw * t[1] - p.qx * t[2] + p.qy * t[3] + p.qz * t[0];
    const d = p.qw * t[2] + p.qx * t[1] - p.qy * t[0] + p.qz * t[3], e = p.qw * t[3] - p.qx * t[0] - p.qy * t[1] - p.qz * t[2];
    let x = -c.qw * a + c.qx * e - c.qy * d + c.qz * b, y = -c.qw * b + c.qy * e - c.qz * a + c.qx * d;
    let z = -c.qw * d + c.qz * e - c.qx * b + c.qy * a, w = c.qw * e + c.qx * a + c.qy * b + c.qz * d;
    if (w < 0) { x = -x; y = -y; z = -z; w = -w; }
    const s = Math.sqrt(x * x + y * y + z * z), k = s < 1e-6 ? 2 : 2 * Math.atan2(s, w) / s;
    ox = x * k; oy = y * k; oz = z * k; return s * k;
  }
  muscle(j) {
    const { p, c } = j, s = this.strength;
    this.err(p, c, j.t);
    this.twistPair(p, c, ox, oy, oz, 1 / ((4 + j.k * 6 * s * s) * H * H), j.k * (0.03 + s) * 1.6 * H * H);
    if (j.hinge) { // elbows and knees only bend one way
      const m = p.m, n = c.m;
      const x = m[5] * n[8] - m[8] * n[5], y = m[8] * n[2] - m[2] * n[8], z = m[2] * n[5] - m[5] * n[2];
      this.twistPair(p, c, x, y, z, 0, 1e9);
      const ang = Math.atan2(-(m[0] * n[1] + m[3] * n[4] + m[6] * n[7]), m[1] * n[1] + m[4] * n[4] + m[7] * n[7]);
      const over = ang < j.lo ? ang - j.lo : ang > j.l1 ? ang - j.l1 : 0;
      if (over) this.twistPair(p, c, p.m[2] * over, p.m[5] * over, p.m[8] * over, 0, 1e9);
    } else {
      const a = this.err(p, c, j.centre);
      if (a > j.l1) { const k = (a - j.l1) / a; this.twistPair(p, c, ox * k, oy * k, oz * k, 0, 1e9); }
    }
  }
  pin(j) { // hold the two sides of a joint together
    const { p, c, a, b } = j;
    rot(p, a[0], a[1], a[2]); const rx = ox, ry = oy, rz = oz; rot(c, b[0], b[1], b[2]); const sx = ox, sy = oy, sz = oz;
    const dx = c.x + sx - p.x - rx, dy = c.y + sy - p.y - ry, dz = c.z + sz - p.z - rz, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d < 1e-9) return;
    const nx = dx / d, ny = dy / d, nz = dz / d;
    const ax = ry * nz - rz * ny, ay = rz * nx - rx * nz, az = rx * ny - ry * nx, bx = sy * nz - sz * ny, by = sz * nx - sx * nz, bz = sx * ny - sy * nx;
    invI(p, ax, ay, az); const Ax = ox, Ay = oy, Az = oz; invI(c, bx, by, bz);
    const l = d / (p.im + c.im + Ax * ax + Ay * ay + Az * az + ox * bx + oy * by + oz * bz);
    p.x += nx * l * p.im; p.y += ny * l * p.im; p.z += nz * l * p.im; c.x -= nx * l * c.im; c.y -= ny * l * c.im; c.z -= nz * l * c.im;
    turn(c, -ox * l, -oy * l, -oz * l); turn(p, Ax * l, Ay * l, Az * l);
  }
  collide() {
    const bs = this.b;
    for (let i = 0; i < bs.length; i++) {
      const b = bs[i], k = b.ax ? 0 : 1, m = b.m;
      for (let e = -1; e <= 1; e++) {
        const l = e * Math.max(0, b.h - b.r), rx = m[k] * l, ry = m[3 + k] * l, rz = m[6 + k] * l;
        if (b.y + ry - b.r < this.floor) this.push(b, rx, ry, rz, 0, 1, 0, this.floor - (b.y + ry - b.r), 0, 0, null);
        for (let q = 0; q < this.colliders.length; q++) {
          const o = this.colliders[q], ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), wx = b.x + rx - o.x, wy = b.y + ry - o.y, lz = b.z + rz - o.z;
          const lx = ca * wx + sa * wy, ly = -sa * wx + ca * wy, qx = Math.abs(lx) - o.hx, qy = Math.abs(ly) - o.hy, qz = Math.abs(lz) - o.hz;
          if (qx > b.r || qy > b.r || qz > b.r) continue;
          let nx = 0, ny = 0, nz = 0, pen;
          const ex = Math.max(qx, 0), ey = Math.max(qy, 0), ez = Math.max(qz, 0), out = Math.sqrt(ex * ex + ey * ey + ez * ez);
          if (out > 1e-9) { if (out > b.r) continue; nx = ex / out * Math.sign(lx); ny = ey / out * Math.sign(ly); nz = ez / out * Math.sign(lz); pen = b.r - out; }
          else if (qy >= qx && qy >= qz) { ny = Math.sign(ly) || 1; pen = b.r - qy; }
          else if (qx >= qz) { nx = Math.sign(lx) || 1; pen = b.r - qx; }
          else { nz = Math.sign(lz) || 1; pen = b.r - qz; }
          this.push(b, rx, ry, rz, ca * nx - sa * ny, sa * nx + ca * ny, nz, pen, o.vx || 0, o.vy || 0, o);
        }
      }
    }
  }
  push(b, rx, ry, rz, nx, ny, nz, pen, vx, vy, o) {
    rx -= nx * b.r; ry -= ny * b.r; rz -= nz * b.r;
    const hit = -(b.vx * nx + b.vy * ny + b.vz * nz) + vx * nx + vy * ny;
    if (o && (!this.contact || hit > this.contact.speed)) this.contact = { speed: hit, x: b.x + rx, y: b.y + ry, z: b.z + rz, body: b.name, o };
    this.touching++;
    const go = (x, y, z, d) => {
      const cx = ry * z - rz * y, cy = rz * x - rx * z, cz = rx * y - ry * x; invI(b, cx, cy, cz);
      const l = d / (b.im + ox * cx + oy * cy + oz * cz);
      b.x += x * l * b.im; b.y += y * l * b.im; b.z += z * l * b.im; turn(b, ox * l, oy * l, oz * l);
    };
    go(nx, ny, nz, Math.min(pen, 0.04)); // depth-limited: a deep overlap eases out rather than exploding
    let tx = b.x - b.px - vx * H, ty = b.y - b.py - vy * H, tz = b.z - b.pz; const tn = tx * nx + ty * ny + tz * nz;
    tx -= tn * nx; ty -= tn * ny; tz -= tn * nz; const t = Math.sqrt(tx * tx + ty * ty + tz * tz);
    if (t > 1e-9) go(-tx / t, -ty / t, -tz / t, Math.min(t, 0.55 * pen + 1e-5));
  }

  step() {
    this.movePose(STEP); this.contact = null; this.slam = 0;
    for (let i = 0; i < SUBSTEPS; i++) this.substep();
    this.time += STEP;
    for (const b of this.b) if (!(Math.abs(b.x) + Math.abs(b.y) + Math.abs(b.z) < 1e5)) throw new Error('Simulation became unstable');
  }
}
