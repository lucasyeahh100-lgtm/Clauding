import { Sky, type SkyView } from './aurora';
import { paint, type Layer } from './landscape';
import { calm, drawTeam, sprite, touch } from './motion';
import type { PageId } from '../state/store';

type View = PageId | 'eve';
const ORDER: View[] = ['explore', 'workshop', 'barn', 'home', 'journey', 'traditions', 'advent', 'tree', 'create', 'track', 'eve'];
interface Flake { x: number; y: number; z: number; r: number; vx: number; vy: number; p: number; k: number }
interface Spark { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; c: number }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Everything behind the interface: sky shader, painted parallax layers, and a 2D canvas for snow, smoke, sleigh and meteors. */
export class Backdrop {
  private sky: Sky; private layers: Layer[] = []; private fx: HTMLCanvasElement; private g: CanvasRenderingContext2D; private land: HTMLDivElement;
  private W = 0; private H = 0; private dpr = 1; private paintedW = 0; private paintedH = 0; private raf = 0; private last = 0; private n = 0; private t0 = performance.now();
  private flakes: Flake[] = []; private sparks: Spark[] = []; private smoke: { l: number; x: number; y: number; s: number; age: number; max: number; d: number }[] = [];
  private ptr = { x: -999, y: -999, vx: 0, vy: 0, nx: 0, ny: 0 }; private cam = { x: 0, y: 0, pan: 0, drop: 0, dim: 0, moon: 1 };
  private view: View = 'home'; private flight: { t: number; dur: number; y: number; s: number } | null = null; private nextFlight = 1.2; private meteor: { x: number; y: number; a: number; t: number } | null = null; private nextMeteor = 4;
  private slow = 0; private level = 0; private dots: HTMLCanvasElement[] = []; private off: (() => void)[] = []; private rz = 0; private painting = 0; flightDone?: () => void; onReady?: () => void;

  constructor(private root: HTMLElement) {
    const sky = document.createElement('canvas'); sky.className = 'sky'; this.land = document.createElement('div'); this.land.className = 'land'; this.fx = document.createElement('canvas'); this.fx.className = 'fx';
    root.append(sky, this.land, this.fx); this.sky = new Sky(sky); this.g = this.fx.getContext('2d')!; sprite('team'); this.makeDots(); this.resize(); this.cam.pan = this.panOf(this.view);
    const on = <K extends keyof WindowEventMap>(k: K, f: (e: WindowEventMap[K]) => void) => { window.addEventListener(k, f, { passive: true }); this.off.push(() => window.removeEventListener(k, f)); };
    on('resize', () => { clearTimeout(this.rz); this.rz = window.setTimeout(() => this.resize(), 120); });
    on('pointermove', e => { const p = this.ptr; p.vx = lerp(p.vx, e.clientX - p.x, 0.5); p.vy = lerp(p.vy, e.clientY - p.y, 0.5); if (Math.abs(p.vx) > 200) p.vx = p.vy = 0; p.x = e.clientX; p.y = e.clientY; p.nx = e.clientX / this.W - 0.5; p.ny = e.clientY / this.H - 0.5; });
    const vis = () => (document.hidden ? this.stop() : this.start()); document.addEventListener('visibilitychange', vis); this.off.push(() => document.removeEventListener('visibilitychange', vis)); this.start();
  }
  private panOf(v: View) { return (ORDER.indexOf(v) - 3) * 0.42; }
  setView(v: View) { this.view = v; this.root.classList.toggle('off', v === 'track'); if (v === 'home' || v === 'eve') this.nextFlight = Math.min(this.nextFlight, 1.5); if (v === 'track') this.flight = null; this.start(); }
  /** Send the sleigh across right now (celebrations, taps on the moon). */
  fly() { this.flight = { t: 0, dur: 9, y: 0.3, s: Math.min(620, this.W * 0.7) }; }
  private makeDots() {
    for (let k = 0; k < 4; k++) { const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d')!;
      if (k < 3) { const r = g.createRadialGradient(24, 24, 0, 24, 24, 24); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop([0.5, 0.25, 0.1][k], `rgba(248,251,255,${[0.9, 0.7, 0.45][k]})`); r.addColorStop(1, 'rgba(235,243,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 48, 48); }
      else { g.translate(24, 24); g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 1.7; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -20); g.moveTo(0, -9); g.lineTo(-4.5, -13.5); g.moveTo(0, -9); g.lineTo(4.5, -13.5); g.moveTo(0, -15); g.lineTo(-3, -18); g.moveTo(0, -15); g.lineTo(3, -18); g.stroke(); } }
      this.dots.push(c); }
  }
  private resize() {
    this.W = this.root.clientWidth || innerWidth; this.H = this.root.clientHeight || innerHeight; this.dpr = Math.min(devicePixelRatio || 1, touch ? 2 : 1.75);
    this.sky.resize(this.W, this.H); this.fx.width = this.W * this.dpr; this.fx.height = this.H * this.dpr;
    const n = Math.round(Math.min(300, (this.W * this.H) / 4200)); this.flakes = Array.from({ length: n }, () => this.flake(Math.random() * this.H));
    if (this.W !== this.paintedW || Math.abs(this.H - this.paintedH) > 130) { this.paintedW = this.W; this.paintedH = this.H; clearTimeout(this.painting); this.painting = window.setTimeout(() => this.repaint(), 20); }
  }
  private repaint() {
    const w = Math.round(this.W * 1.12), ls = paint('village', w, this.paintedH, Math.min(this.dpr, w * this.paintedH > 1.6e6 ? 1.25 : 2), this.W < 700 ? 0.7 : 0.635);
    this.land.replaceChildren(...ls.map(l => { l.canvas.style.cssText = `width:${w}px;height:${this.paintedH}px;margin-left:${-this.W * 0.06}px`; return l.canvas; })); this.layers = ls; this.onReady?.(); if (calm()) this.frame(performance.now(), true);
  }
  private flake(y: number): Flake { const z = Math.random() ** 1.7; return { x: Math.random() * this.W, y, z, r: 0.9 + z * 3.6, vx: 0, vy: 0, p: Math.random() * 7, k: z > 0.8 && Math.random() < 0.45 ? 3 : z > 0.75 ? 1 : z > 0.4 ? 1 : 0 }; }
  start() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); } }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }
  destroy() { this.stop(); this.off.forEach(f => f()); this.root.replaceChildren(); }
  private tick = (now: number) => {
    this.raf = 0; if (this.view === 'track') return; // the globe page paints its own sky
    if (calm()) { this.frame(now, true); setTimeout(() => this.start(), 400); return; }
    this.frame(now, false); this.raf = requestAnimationFrame(this.tick);
  };
  private frame(now: number, still: boolean) {
    const dt = Math.min(0.05, (now - this.last) / 1000), raw = now - this.last; this.last = now; const t = still ? 12 : (now - this.t0) / 1000, { W, H, g, cam } = this; this.n++;
    if (!still && this.n > 20) { this.slow = lerp(this.slow, raw, 0.05); if (this.slow > 27 && this.level < 3 && this.n % 45 === 0) { this.level++; this.sky.scale = [0.75, 0.5, 0.35, 0.25][this.level]; this.sky.resize(W, H); this.flakes.length = Math.round(this.flakes.length * 0.7); this.slow = 18; } }
    const full = this.view === 'home' || this.view === 'eve', k = still ? 1 : 1 - Math.exp(-dt * 2.6), sc = this.view === 'home' ? Math.min(1, scrollY / H) : 0;
    cam.pan = lerp(cam.pan, this.panOf(this.view), k); cam.drop = lerp(cam.drop, full ? sc * 0.5 : 0.3, k); cam.dim = lerp(cam.dim, full ? sc * 0.75 : 0.8, k); cam.moon = lerp(cam.moon, full ? 1 : 0, k);
    if (!still && !touch) { cam.x = lerp(cam.x, this.ptr.nx, k * 0.8); cam.y = lerp(cam.y, this.ptr.ny, k * 0.8); } else if (!still) cam.x = Math.sin(t * 0.08) * 0.22;
    const small = W < 700, mv: SkyView = { pan: cam.pan + cam.x * 0.03, aurora: 1, warm: 1 - cam.dim * 0.7, moon: { x: (this.view === 'eve' ? (small ? 0.8 : 0.9) : small ? 0.79 : 0.775) - cam.x * 0.012 - (1 - cam.moon) * 0.5, y: (this.view === 'eve' && small ? 0.5 : small ? 0.865 : 0.8) + cam.y * 0.012 + sc * 0.3 + (1 - cam.moon) * 0.35, r: small ? 0.046 : 0.076 } };
    if (still || this.n % 2 === 0 || this.level === 0) this.sky.draw(t, mv);
    this.layers.forEach(l => { l.canvas.style.transform = `translate3d(${(-(cam.x * 46 + cam.pan * 34) * Math.min(1, W / 2000) * l.depth).toFixed(2)}px,${(cam.drop * H * (0.45 + l.depth * 0.75) - cam.y * 14 * l.depth).toFixed(2)}px,0)`; }); this.land.style.opacity = String(1 - cam.dim * 0.55);
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (!still) { this.meteors(dt); this.puffs(dt); this.sleigh(dt, t, full); this.snow(dt, t); } else { if (full) drawTeam(g, W * (small ? 0.5 : 0.7), H * (small ? 0.54 : 0.3), Math.min(520, W * 0.7), 0.2); this.snow(0, t); }
    if (this.view === 'home' && scrollY > H * 1.2 && still) return;
  }
  private meteors(dt: number) {
    if (!this.meteor) { this.nextMeteor -= dt; if (this.nextMeteor < 0) { this.meteor = { x: this.W * (0.15 + Math.random() * 0.7), y: this.H * Math.random() * 0.22, a: 0.35 + Math.random() * 0.4, t: 0 }; this.nextMeteor = 6 + Math.random() * 12; } return; }
    const m = this.meteor, g = this.g; m.t += dt; const L = 190, d = m.t * 900, x = m.x + Math.cos(m.a) * d, y = m.y + Math.sin(m.a) * d, a = Math.sin(Math.min(1, m.t / 0.75) * Math.PI); const l = g.createLinearGradient(x, y, x - Math.cos(m.a) * L, y - Math.sin(m.a) * L); l.addColorStop(0, `rgba(255,255,255,${a})`); l.addColorStop(1, 'rgba(170,205,255,0)'); g.strokeStyle = l; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(m.a) * L, y - Math.sin(m.a) * L); g.stroke(); if (m.t > 0.75) this.meteor = null;
  }
  private puffs(dt: number) {
    const g = this.g; if (this.n % 9 === 0 && this.smoke.length < 70) this.layers.forEach((l, i) => { const s = l.smoke[(Math.random() * l.smoke.length) | 0]; if (s) this.smoke.push({ l: i, x: s.x, y: s.y, s: s.s, age: 0, max: 4 + Math.random() * 2, d: Math.random() }); });
    for (const p of this.smoke) { p.age += dt; const u = p.age / p.max, l = this.layers[p.l]; if (!l || u > 1) continue; const m = new DOMMatrix(l.canvas.style.transform), x = p.x - this.W * 0.06 + m.e + (u * p.s * 0.5 + Math.sin(u * 5 + p.d * 7) * p.s * 0.06), y = p.y + m.f - u * p.s * 0.95, r = p.s * (0.06 + u * 0.2); g.globalAlpha = 0.2 * Math.sin(Math.min(1, u * 1.2) * Math.PI) * (1 - this.cam.dim); g.drawImage(this.dots[2], x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2); }
    g.globalAlpha = 1; this.smoke = this.smoke.filter(p => p.age < p.max);
  }
  private sleigh(dt: number, t: number, full: boolean) {
    const g = this.g, { W, H } = this, small = W < 700;
    if (!this.flight) { if (full && scrollY < H * 0.5) { this.nextFlight -= dt; if (this.nextFlight < 0) { this.flight = { t: 0, dur: small ? 11 : 15, y: small ? 0.5 : 0.7 + Math.random() * 0.04, s: small ? W * 0.72 : Math.min(660, W * 0.42) }; this.nextFlight = 9; } } }
    if (this.flight) {
      const f = this.flight; f.t += dt; const u = f.t / f.dur, X = (v: number) => lerp(-f.s * 0.6, W + f.s * 0.6, v), Y = (v: number) => H * (small ? f.y + 0.1 - Math.sin(v * Math.PI * 0.92) * 0.12 : f.y - 0.53 * ((q: number) => q * q * (3 - 2 * q))(Math.max(0, Math.min(1, (v - 0.22) / 0.63)))) + Math.sin(v * 16) * 5 - scrollY * 0.4, x = X(u), y = Y(u), rot = Math.atan2(Y(u + 0.01) - y, X(u + 0.01) - x);
      const bx = x - Math.cos(rot) * f.s * 0.45, by = y - Math.sin(rot) * f.s * 0.45 + f.s * 0.03;
      for (let i = 0; i < (this.level > 1 ? 2 : 5); i++) this.sparks.push({ x: bx + Math.random() * f.s * 0.18, y: by + (Math.random() - 0.3) * f.s * 0.05, vx: -20 - Math.random() * 40, vy: 6 + Math.random() * 26, life: 0, max: 1.2 + Math.random() * 2.2, r: 0.8 + Math.random() * 2.4, c: Math.random() < 0.75 ? 0 : 1 });
      drawTeam(g, x, y, f.s, t, 1, rot); if (u > 1) { this.flight = null; this.flightDone?.(); }
    }
    g.globalCompositeOperation = 'lighter';
    for (const s of this.sparks) { s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.985; const a = (1 - s.life / s.max) * (0.55 + 0.45 * Math.sin(s.life * 22 + s.x)); if (a <= 0) continue; g.globalAlpha = a * 0.3; g.fillStyle = s.c ? '#cfe2ff' : '#ffcf70'; g.beginPath(); g.arc(s.x, s.y, s.r * 3, 0, 7); g.fill(); g.globalAlpha = a; g.fillStyle = s.c ? '#fff' : '#fff0c2'; g.beginPath(); g.arc(s.x, s.y, s.r * 0.75, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; this.sparks = this.sparks.filter(s => s.life < s.max);
  }
  private snow(dt: number, t: number) {
    const g = this.g, { W, H, ptr: p } = this, wind = Math.sin(t * 0.13) * 22 + Math.sin(t * 0.41) * 9; p.vx *= 0.9; p.vy *= 0.9;
    for (const f of this.flakes) {
      const dx = f.x - p.x, dy = f.y - p.y, d2 = dx * dx + dy * dy; if (d2 < 15000 && !touch) { const k = (1 - d2 / 15000) * (0.4 + f.z); f.vx += (p.vx * 9 + dx * 0.7) * k * dt * 6; f.vy += (p.vy * 9 + dy * 0.5) * k * dt * 6; }
      f.vx *= 0.96; f.vy *= 0.96; f.x += (wind * (0.4 + f.z) + Math.sin(t * 0.9 + f.p) * 13 * f.z + f.vx) * dt; f.y += ((17 + f.z * 58) + f.vy) * dt;
      if (f.y > H + 12) Object.assign(f, this.flake(-12)); if (f.x < -14) f.x = W + 12; if (f.x > W + 14) f.x = -12;
      const s = f.k === 3 ? f.r * 3.4 : f.r * 2.3; g.globalAlpha = 0.35 + 0.6 * f.z;
      if (f.k === 3) { g.save(); g.translate(f.x, f.y); g.rotate(t * 0.35 + f.p); g.drawImage(this.dots[3], -s / 2, -s / 2, s, s); g.restore(); } else g.drawImage(this.dots[f.k], f.x - s / 2, f.y - s / 2, s, s);
    } g.globalAlpha = 1;
  }
}

let inst: Backdrop | null = null;
export const backdrop = () => inst;
export function mountBackdrop(el: HTMLElement) { inst?.destroy(); inst = new Backdrop(el); return inst; }
