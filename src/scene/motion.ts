import { usePrefs } from '../state/store';
const mq = typeof matchMedia === 'undefined' ? null : matchMedia('(prefers-reduced-motion: reduce)');
/** True when the viewer (system setting or in-app switch) wants things still. */
export const calm = () => { const c = usePrefs.getState().calm; return c === 'on' || (c === 'auto' && !!mq?.matches); };
export function applyCalm() { document.documentElement.classList.toggle('calm', calm()); }
export function watchCalm() { applyCalm(); mq?.addEventListener('change', applyCalm); return usePrefs.subscribe(applyCalm); }
export const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
/** Load an image once and share it. */
const imgs = new Map<string, HTMLImageElement>();
export function sprite(name: string): HTMLImageElement { let i = imgs.get(name); if (!i) { i = new Image(); i.src = new URL(`sprites/${name}.webp`, document.baseURI).href; imgs.set(name, i); } return i; }
export const TEAM = { w: 1280, h: 330, cols: 3, n: 12 };
export function drawTeam(g: CanvasRenderingContext2D, x: number, y: number, w: number, t: number, alpha = 1, rot = 0) {
  const im = sprite('team'); if (!im.complete || !im.naturalWidth) return;
  const f = Math.floor(((t * 1.9) % 1) * TEAM.n + TEAM.n) % TEAM.n, h = (w * TEAM.h) / TEAM.w;
  g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(rot);
  g.drawImage(im, (f % TEAM.cols) * TEAM.w, Math.floor(f / TEAM.cols) * TEAM.h, TEAM.w, TEAM.h, -w / 2, -h / 2, w, h); g.restore();
}
