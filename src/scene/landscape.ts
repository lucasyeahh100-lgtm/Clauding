// Paints the snowy village procedurally, one canvas per depth layer, so the page can parallax them
// and photo mode / cards can composite the same scenery at any size.
export type SceneKind = 'village' | 'forest' | 'lake' | 'pole';
export function rng(seed: number) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
type G = CanvasRenderingContext2D; type Hill = (x: number) => number;
function ridge(seed: number, base: number, amp: number, rough: number): Hill {
  const r = rng(seed), k = Array.from({ length: 7 }, (_, i) => ({ f: (1.1 + i * 1.7) * (0.8 + r() * 0.5), p: r() * 7, a: 1 / (1 + i * rough) }));
  const s = k.reduce((a, b) => a + b.a, 0); return x => base - (amp * k.reduce((a, b) => a + b.a * Math.sin(x * b.f + b.p), 0)) / s;
}
function fill(g: G, W: number, H: number, f: Hill, st: string | CanvasGradient, step = 3) { g.beginPath(); g.moveTo(-5, H + 5); for (let x = -5; x <= W + step; x += step) g.lineTo(x, f(x / H)); g.lineTo(W + 9, H + 5); g.closePath(); g.fillStyle = st; g.fill(); }
const grad = (g: G, y0: number, y1: number, ...s: string[]) => { const l = g.createLinearGradient(0, y0, 0, y1); s.forEach((c, i) => l.addColorStop(i / (s.length - 1), c)); return l; };

function mountains(g: G, W: number, H: number, seed: number, base: number, amp: number, far: boolean) {
  const r = rng(seed), u = amp; let x = -u * (0.4 + r());
  const peaks: { x: number; h: number; w: number }[] = []; while (x < W + u) { const h = amp * (0.5 + r() * 0.55); peaks.push({ x, h, w: h * (1.05 + r() * 0.5) }); x += h * (0.75 + r() * 0.65); }
  peaks.sort((a, b) => a.h - b.h || a.x - b.x);
  const lit = far ? ['#8ba5d6', '#4d6aa6'] : ['#a9c1ea', '#4a69a8'], sh = far ? ['#46619b', '#2f4a82'] : ['#3c5792', '#223b70'];
  for (const p of peaks) {
    const top = base - p.h, n = 9, L: [number, number][] = [], M: [number, number][] = [], Q: [number, number][] = [];
    for (let i = 0; i <= n; i++) { const t = i / n, y = top + p.h * t * 1.05; L.push([p.x - p.w * t ** 1.08 + (i ? (r() - 0.5) * p.w * 0.075 : 0), y]); Q.push([p.x + p.w * t ** 1.08 + (i ? (r() - 0.5) * p.w * 0.075 : 0), y]); M.push([p.x + (i ? (r() - 0.35) * p.w * 0.2 * t + p.w * 0.06 * t : 0), y]); }
    const poly = (a: [number, number][], b: [number, number][], s: CanvasGradient) => { g.beginPath(); a.forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y))); [...b].reverse().forEach(([X, Y]) => g.lineTo(X, Y)); g.closePath(); g.fillStyle = s; g.fill(); };
    poly(L, M, grad(g, top, base, sh[0], sh[1])); poly(M, Q, grad(g, top, base, lit[0], lit[1])); // moon from the upper right
    for (let i = 0; i < 7; i++) { const t = 0.12 + r() * 0.6, y = top + p.h * t, X = p.x + p.w * t * (0.12 + r() * 0.6), l = p.h * (0.05 + r() * 0.13); g.beginPath(); g.moveTo(X, y); g.lineTo(X + l * 0.75, y + l * 1.15); g.lineTo(X + l * 0.12, y + l * 0.9); g.closePath(); g.fillStyle = 'rgba(40,62,112,.32)'; g.fill(); }
  }
}
export function pine(g: G, x: number, y: number, h: number, r: () => number, depth: number, lights = false) {
  const tiers = Math.max(5, Math.round(6 + h / 60)), w = h * (0.21 + r() * 0.06);
  g.fillStyle = depth > 0.6 ? '#0a1430' : '#1a2c55'; g.fillRect(x - h * 0.014, y - h * 0.1, h * 0.028, h * 0.11);
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1), cy = y - h * 0.06 - h * 0.94 * t, ww = w * (1 - t) ** 0.82 + h * 0.012, th = h * (0.2 - 0.08 * t), n = Math.max(3, Math.round(ww / (h * 0.03)));
    const edge: [number, number][] = []; for (let k = -n; k <= n; k++) { const f = k / n; edge.push([x + ww * f, cy + th * 0.2 * (1 - f * f) - th * 0.1 * Math.abs(f) + (k % 2 ? -1 : 1) * h * 0.012 * (0.6 + r()) + (Math.abs(f) ** 2) * th * 0.22]); }
    const body = (dy: number, sx: number) => { g.beginPath(); g.moveTo(x, cy - th); edge.forEach(([X, Y]) => g.lineTo(x + (X - x) * sx, Y + dy)); g.closePath(); };
    body(0, 1); g.fillStyle = grad(g, cy - th, cy + th * 0.3, lights ? '#1f6b4a' : depth > 0.6 ? '#132a4c' : '#2b477d', lights ? '#0b2f2a' : depth > 0.6 ? '#081428' : '#1e3768'); g.fill();
    // snow resting on each tier, brighter toward the moon
    g.save(); body(-th * 0.13, 0.94); g.clip(); const s = g.createLinearGradient(x - ww, 0, x + ww, 0); const a = lights ? 0.5 : 0.55 + 0.4 * depth; s.addColorStop(0, `rgba(112,142,200,${a * 0.75})`); s.addColorStop(0.5, `rgba(186,207,243,${a})`); s.addColorStop(1, `rgba(244,249,255,${a})`); g.fillStyle = s;
    g.beginPath(); g.moveTo(x, cy - th * 1.05); for (let k = n; k >= -n; k--) { const f = k / n; g.lineTo(x + ww * f, cy - th * (0.05 + 0.5 * r() * (1 - Math.abs(f) * 0.6)) + Math.abs(f) ** 2 * th * 0.18); } g.closePath(); g.fill(); g.restore();
    if (lights && i < tiers - 1) for (let k = 0; k < Math.round(ww / (h * 0.05)) + 1; k++) { const f = -0.85 + (1.7 * (k + 0.5 * (i % 2))) / (Math.round(ww / (h * 0.05)) + 1), X = x + ww * f, Y = cy + th * 0.1 * (1 - f * f); glow(g, X, Y, h * 0.045, ['255,214,130', '255,96,80', '255,240,205', '120,220,160'][(k + i) % 4], 1); g.fillStyle = '#fff8e2'; g.beginPath(); g.arc(X, Y, h * 0.0055, 0, 7); g.fill(); }
  }
  if (lights) { glow(g, x, y - h * 1.01, h * 0.16, '255,220,140', 0.9); star(g, x, y - h * 1.015, h * 0.04); }
}
function star(g: G, x: number, y: number, r: number) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = '#fff3cf'; g.fill(); }
export function glow(g: G, x: number, y: number, r: number, rgb: string, a: number) { const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, `rgba(${rgb},${a})`); c.addColorStop(0.16, `rgba(${rgb},${a * 0.6})`); c.addColorStop(0.45, `rgba(${rgb},${a * 0.16})`); c.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }

export interface Smoke { x: number; y: number; s: number }
function cabin(g: G, x: number, y: number, s: number, r: () => number, o: { chapel?: boolean; wreath?: boolean } = {}, smoke?: Smoke[]) {
  const w = s * (o.chapel ? 0.8 : 1.25 + r() * 0.3), h = s * (o.chapel ? 0.8 : 0.56), roof = s * (o.chapel ? 0.75 : 0.6), ov = s * 0.13, side = s * 0.34;
  glow(g, x, y + s * 0.02, s * 1.9, '255,176,92', 0.3);
  g.fillStyle = grad(g, y - h, y, '#5b3a35', '#33222c'); g.fillRect(x - w / 2, y - h, w, h);
  g.fillStyle = 'rgba(12,16,40,.35)'; g.fillRect(x - w / 2, y - h, w * 0.18, h);
  g.strokeStyle = 'rgba(14,10,26,.3)'; g.lineWidth = Math.max(0.5, s * 0.012); for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x - w / 2, y - (h * i) / 6); g.lineTo(x + w / 2, y - (h * i) / 6); g.stroke(); }
  // gable
  g.beginPath(); g.moveTo(x - w / 2, y - h); g.lineTo(x, y - h - roof); g.lineTo(x + w / 2, y - h); g.closePath(); g.fillStyle = grad(g, y - h - roof, y - h, '#4a2f30', '#573733'); g.fill();
  const win = (X: number, Y: number, a: number, b: number, arch = false) => {
    glow(g, X, Y, a * 3.2, '255,190,96', 0.5); g.beginPath(); if (arch) { g.moveTo(X - a / 2, Y + b / 2); g.lineTo(X - a / 2, Y - b * 0.1); g.arc(X, Y - b * 0.1, a / 2, Math.PI, 0); g.lineTo(X + a / 2, Y + b / 2); } else g.rect(X - a / 2, Y - b / 2, a, b); g.closePath();
    g.fillStyle = grad(g, Y - b / 2, Y + b / 2, '#ffe9ae', '#ffb04a'); g.fill(); g.strokeStyle = '#2a1a20'; g.lineWidth = Math.max(0.6, s * 0.018); g.stroke(); g.beginPath(); g.moveTo(X, Y - b / 2); g.lineTo(X, Y + b / 2); g.moveTo(X - a / 2, Y); g.lineTo(X + a / 2, Y); g.stroke();
    g.fillStyle = '#e6eefc'; g.beginPath(); g.ellipse(X, Y + b / 2 + s * 0.012, a * 0.62, s * 0.022, 0, 0, 7); g.fill(); };
  if (o.chapel) { win(x - w * 0.27, y - h * 0.55, s * 0.13, s * 0.32, true); win(x + w * 0.27, y - h * 0.55, s * 0.13, s * 0.32, true); win(x, y - h - roof * 0.32, s * 0.15, s * 0.2, true); }
  else { win(x - w * 0.29, y - h * 0.52, s * 0.21, s * 0.23); win(x + w * 0.29, y - h * 0.52, s * 0.21, s * 0.23); win(x, y - h - roof * 0.34, s * 0.14, s * 0.15); }
  const dw = s * 0.2, dh = s * 0.36; g.fillStyle = '#7d1a26'; g.beginPath(); g.moveTo(x - dw / 2, y); g.lineTo(x - dw / 2, y - dh * 0.8); g.arc(x, y - dh * 0.8, dw / 2, Math.PI, 0); g.lineTo(x + dw / 2, y); g.fill();
  g.strokeStyle = '#1f7a52'; g.lineWidth = s * 0.03; g.beginPath(); g.arc(x, y - dh * 0.68, s * 0.045, 0, 7); g.stroke(); g.fillStyle = '#ff5a4c'; g.beginPath(); g.arc(x, y - dh * 0.68 + s * 0.045, s * 0.014, 0, 7); g.fill();
  // chimney, then thick snow on the roof
  if (!o.chapel) { const cx = x + w * 0.27; g.fillStyle = '#4a3238'; g.fillRect(cx - s * 0.06, y - h - roof * 0.86, s * 0.12, roof * 0.6); g.fillStyle = '#eef4ff'; g.beginPath(); g.ellipse(cx, y - h - roof * 0.86, s * 0.085, s * 0.04, 0, 0, 7); g.fill(); smoke?.push({ x: cx, y: y - h - roof * 0.92, s }); }
  const th = s * 0.13; for (const d of [-1, 1]) { const ex = x + d * (w / 2 + ov), ey = y - h + (ov * roof) / (w / 2); g.beginPath(); g.moveTo(x, y - h - roof - th); g.quadraticCurveTo(x + d * w * 0.3, y - h - roof * 0.42 - th * 1.35, ex, ey - th * 0.7); g.quadraticCurveTo(ex + d * s * 0.035, ey, ex - d * s * 0.02, ey + s * 0.02);
    for (let i = 1; i <= 5; i++) { const t = i / 5; g.quadraticCurveTo(ex + (x - ex) * (t - 0.1), ey + (y - h - roof - ey) * (t - 0.1) + s * 0.055, ex + (x - ex) * t, ey + (y - h - roof - ey) * t + s * 0.012); } g.closePath(); g.fillStyle = grad(g, y - h - roof, y - h, d > 0 ? '#ffffff' : '#c3d3f1', d > 0 ? '#c8d8f5' : '#86a0d2'); g.fill(); }
  // fairy lights under the eaves
  if (!o.chapel) for (let i = 0; i <= 12; i++) { const f = i / 12, d = f < 0.5 ? -1 : 1, t = Math.abs(f - 0.5) * 2; glow(g, x + d * (w / 2 + ov) * t, y - h - roof * (1 - t) + (ov * roof / (w / 2)) * t + s * 0.05, s * 0.055, ['255,208,120', '255,92,80', '140,226,170', '150,196,255'][i % 4], 1); }
  if (o.chapel) { const tx = x, ty = y - h - roof; g.fillStyle = '#4c3134'; g.fillRect(tx - s * 0.13, ty - s * 0.42, s * 0.26, s * 0.5); win(tx, ty - s * 0.2, s * 0.1, s * 0.2, true); g.beginPath(); g.moveTo(tx - s * 0.2, ty - s * 0.4); g.quadraticCurveTo(tx - s * 0.05, ty - s * 0.7, tx, ty - s * 1.08); g.quadraticCurveTo(tx + s * 0.05, ty - s * 0.7, tx + s * 0.2, ty - s * 0.4); g.closePath(); const l = g.createLinearGradient(tx - s * 0.2, 0, tx + s * 0.2, 0); l.addColorStop(0, '#8ea8da'); l.addColorStop(0.55, '#dbe6fb'); l.addColorStop(1, '#ffffff'); g.fillStyle = l; g.fill(); glow(g, tx, ty - s * 1.1, s * 0.22, '255,220,140', 0.9); star(g, tx, ty - s * 1.12, s * 0.055); }
  // drift against the wall
  g.beginPath(); g.moveTo(x - w * 0.75, y + s * 0.09); g.quadraticCurveTo(x - w * 0.5, y - s * 0.09, x - w * 0.2, y + s * 0.01); g.quadraticCurveTo(x, y + s * 0.05, x + w * 0.2, y + s * 0.005); g.quadraticCurveTo(x + w * 0.5, y - s * 0.12, x + w * 0.8, y + s * 0.09); g.closePath(); g.fillStyle = grad(g, y - s * 0.1, y + s * 0.09, '#d7e4fb', '#a7bee9'); g.fill(); void side;
}
function lamp(g: G, x: number, y: number, h: number) { g.fillStyle = '#0d1631'; g.fillRect(x - h * 0.014, y - h, h * 0.028, h); g.fillRect(x - h * 0.05, y - h * 0.04, h * 0.1, h * 0.04); glow(g, x, y - h * 1.05, h * 0.85, '255,190,104', 0.6); g.fillStyle = '#ffe6ad'; g.beginPath(); g.moveTo(x - h * 0.05, y - h * 1.13); g.lineTo(x + h * 0.05, y - h * 1.13); g.lineTo(x + h * 0.035, y - h); g.lineTo(x - h * 0.035, y - h); g.fill(); g.fillStyle = '#eef4ff'; g.beginPath(); g.ellipse(x, y - h * 1.14, h * 0.075, h * 0.035, 0, 0, 7); g.fill(); const e = g.createRadialGradient(x, y, 0, x, y, h * 0.7); e.addColorStop(0, 'rgba(255,190,104,.42)'); e.addColorStop(1, 'rgba(255,190,104,0)'); g.save(); g.translate(x, y); g.scale(1, 0.2); g.translate(-x, -y); g.fillStyle = e; g.fillRect(x - h, y - h, h * 2, h * 2); g.restore(); }

export interface Layer { canvas: HTMLCanvasElement; depth: number; smoke: Smoke[] }
/** Returns back-to-front layers. `horizon` is where the ground begins, as a fraction of height. */
export function paint(kind: SceneKind, W: number, H: number, dpr: number, horizon = 0.66): Layer[] {
  const out: Layer[] = [], S = Math.min(H, W * 1.5), hz = H * horizon, seed = { village: 11, forest: 47, lake: 23, pole: 90 }[kind];
  const layer = (depth: number, f: (g: G, sm: Smoke[]) => void) => { const c = document.createElement('canvas'); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); const g = c.getContext('2d')!; g.scale(dpr, dpr); const smoke: Smoke[] = []; f(g, smoke); out.push({ canvas: c, depth, smoke }); };
  const mist = (g: G, y: number, h: number, a: number, rgb = '150,178,232') => { g.fillStyle = grad(g, y - h, y + h, `rgba(${rgb},0)`, `rgba(${rgb},${a})`, `rgba(${rgb},0)`); g.fillRect(0, y - h, W, h * 2); };
  const N = Math.max(1, W / S);
  layer(0.12, g => { mountains(g, W, H, seed, hz + S * 0.02, S * (kind === 'pole' ? 0.16 : 0.3), true); mist(g, hz - S * 0.01, S * 0.1, 0.5); });
  layer(0.22, g => {
    if (kind !== 'pole') mountains(g, W, H, seed + 5, hz + S * 0.04, S * 0.19, false);
    const f = ridge(seed + 1, hz + S * 0.01, S * 0.025, 0.9); fill(g, W, H, f, grad(g, hz - S * 0.03, hz + S * 0.2, '#7f9bd2', '#5f7ebd'));
    const r = rng(seed + 2); for (let i = 0; i < 95 * N; i++) { const x = r() * W; pine(g, x, f(x / H) + S * 0.012, S * (0.028 + r() * 0.035), r, 0.2); } mist(g, hz + S * 0.03, S * 0.07, 0.55);
  });
  layer(0.42, (g, sm) => {
    const f = ridge(seed + 3, hz + S * 0.075, S * 0.03, 1); fill(g, W, H, f, grad(g, hz + S * 0.04, hz + S * 0.24, '#b3c9f0', '#7590cb'));
    const r = rng(seed + 4), at = (x: number) => f(x / H);
    if (kind === 'lake') { const y = hz + S * 0.2; g.save(); g.beginPath(); g.ellipse(W * 0.5, y, W * 0.62, S * 0.085, 0, 0, 7); g.clip(); g.fillStyle = grad(g, y - S * 0.085, y + S * 0.085, '#39588f', '#86a5de'); g.fillRect(0, y - S * 0.1, W, S * 0.2); g.strokeStyle = 'rgba(230,240,255,.4)'; g.lineWidth = 1.2; for (let i = 0; i < 16 * N; i++) { const X = r() * W, Y = y - S * 0.07 + r() * S * 0.14; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + S * 0.06, Y + S * 0.008, X + S * (0.09 + r() * 0.1), Y - S * 0.006); g.stroke(); } g.restore(); }
    const n = kind === 'forest' ? 46 : kind === 'pole' ? 8 : 24; for (let i = 0; i < n * N; i++) { const x = r() * W; if (kind === 'village' && Math.abs((((x / S) % 1.1) + 1.1) % 1.1 - 0.55) < 0.24) continue; pine(g, x, at(x) + S * 0.015, S * (0.075 + r() * 0.075), r, 0.5); }
    if (kind === 'village') { const p: number[] = []; for (let x = S * 0.36; x < W + S * 0.2; x += S * (0.17 + r() * 0.1)) p.push(x); p.forEach((x, i) => cabin(g, x, at(x) + S * (0.03 + (i % 2) * 0.022), S * 0.07, r, { chapel: i % 6 === 2 }, sm)); }
    if (kind === 'lake') cabin(g, W * 0.72, at(W * 0.72) + S * 0.03, S * 0.085, r, {}, sm);
    if (kind === 'pole') { cabin(g, W * 0.3, at(W * 0.3) + S * 0.035, S * 0.12, r, {}, sm); cabin(g, W * 0.3 + S * 0.17, at(W * 0.3) + S * 0.05, S * 0.085, r, {}, sm); const x = W * 0.68, y = at(x) + S * 0.05, h = S * 0.26, w = S * 0.026; glow(g, x, y - h - w, S * 0.16, '255,214,130', 0.7); g.save(); g.beginPath(); g.rect(x - w / 2, y - h, w, h); g.clip(); g.fillStyle = '#f5f8ff'; g.fillRect(x - w, y - h, w * 2, h); g.strokeStyle = '#c4243b'; g.lineWidth = w * 0.62; for (let k = -1; k < h / w; k++) { g.beginPath(); g.moveTo(x - w, y - h + k * w * 1.35 + w); g.lineTo(x + w, y - h + k * w * 1.35 - w * 0.6); g.stroke(); } g.restore(); g.fillStyle = 'rgba(16,30,70,.28)'; g.fillRect(x - w / 2, y - h, w * 0.3, h); const o = g.createRadialGradient(x + w * 0.25, y - h - w * 0.9, 0, x, y - h - w * 0.6, w); o.addColorStop(0, '#fffbe8'); o.addColorStop(0.5, '#efc868'); o.addColorStop(1, '#9a6b20'); g.fillStyle = o; g.beginPath(); g.arc(x, y - h - w * 0.6, w * 0.92, 0, 7); g.fill(); }
  });
  layer(0.68, (g, sm) => {
    const f = ridge(seed + 6, hz + S * 0.185, S * 0.032, 1.1); if (kind !== 'lake') fill(g, W, H, f, grad(g, hz + S * 0.14, H, '#dbe7fc', '#8ea9dd')); else fill(g, W, H, x => f(x) + S * 0.12, grad(g, hz + S * 0.27, H, '#dbe7fc', '#8ea9dd'));
    const r = rng(seed + 7), at = (x: number) => f(x / H) + (kind === 'lake' ? S * 0.12 : 0);
    if (kind === 'village') {
      const sq = W > S * 1.2 ? W * 0.5 : W * 0.56;
      [[-0.47, 0.13], [-0.255, 0.115], [0.27, 0.125], [0.5, 0.14], [-0.74, 0.12], [0.78, 0.12]].forEach(([dx, s]) => { const x = sq + dx * S; if (x > -S * 0.1 && x < W + S * 0.1) cabin(g, x, at(x) + S * 0.03, S * s, r, {}, sm); });
      for (const d of [-0.15, 0.155, 0.39, -0.365]) lamp(g, sq + d * S, at(sq + d * S) + S * 0.05, S * 0.062);
      pine(g, sq, at(sq) + S * 0.055, S * 0.23, r, 0.95, true); glow(g, sq, at(sq), S * 0.3, '255,190,104', 0.26);
    } else for (let i = 0; i < (kind === 'forest' ? 11 : 4) * N; i++) { const x = r() * W; if (Math.abs(x / W - 0.5) < 0.2) continue; pine(g, x, at(x) + S * 0.03, S * (0.15 + r() * 0.13), r, 0.85); }
  });
  layer(1, g => {
    const f = ridge(seed + 8, hz + S * 0.315, S * 0.028, 1.2); fill(g, W, H, f, grad(g, hz + S * 0.28, H, '#f3f8ff', '#a9c0ec'));
    const r = rng(seed + 9), wide = W > S * 1.1; const spots = [0.02, 0.09, 0.96, 0.9, ...(wide ? [0.16, 0.985, 0.835] : [])];
    for (const u of spots) { const x = u * W + (r() - 0.5) * S * 0.04; pine(g, x, f(x / H) + S * 0.05, S * (0.26 + r() * 0.2) * (wide ? 1 : 0.8), r, 1); }
    g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 160 * N; i++) { const x = r() * W, y = f(x / H) + 4 + r() * S * 0.12; g.globalAlpha = 0.25 + r() * 0.6; g.fillRect(x, y, 1.2, 1.2); } g.globalAlpha = 1;
  });
  return out;
}
