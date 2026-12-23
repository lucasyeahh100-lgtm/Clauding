import { useEffect, useRef } from 'react';
import { CITY_BY_ID } from '../data/cities'; import { useUi, usePrefs } from '../state/store'; import { calm, drawTeam } from '../scene/motion'; import { audio } from '../audio/engine'; import { Drift } from './kit';
/** The big moment: Santa over the viewer's own city. Fireworks, falling gold, and a close fly-past. */
export function Celebrate({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null), city = CITY_BY_ID.get(id), name = usePrefs(p => p.name), close = () => useUi.getState().set({ celebrate: null }), btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    audio.fanfare(); btn.current?.focus(); const c = ref.current!, g = c.getContext('2d')!, d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; c.width = W * d; c.height = H * d; g.scale(d, d); let raf = 0, last = performance.now(), t = 0, next = 0;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close(); addEventListener('keydown', key); if (calm()) { drawTeam(g, W / 2, H * 0.18, Math.min(760, W * 0.9), 0.2); return () => removeEventListener('keydown', key); }
    type P = { x: number; y: number; vx: number; vy: number; l: number; m: number; c: string; r: number; k: number }; let ps: P[] = []; const cols = ['#ffd98a', '#ff6b74', '#fff', '#9ed0ff', '#8ff0bb'];
    const burst = () => { const x = W * (0.12 + Math.random() * 0.76), y = H * (0.1 + Math.random() * 0.4), col = cols[(Math.random() * 5) | 0], n = 90; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + Math.random() * 0.1, v = 120 + Math.random() * 190; ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0, m: 1.2 + Math.random() * 0.9, c: col, r: 1.8, k: 0 }); } };
    const run = (n: number) => { const dt = Math.min(0.04, (n - last) / 1000); last = n; t += dt; next -= dt; if (next < 0 && t < 11) { burst(); next = 0.55 + Math.random() * 0.5; } if (t < 11) ps.push({ x: Math.random() * W, y: -10, vx: 0, vy: 60 + Math.random() * 90, l: 0, m: 9, c: cols[(Math.random() * 3) | 0], r: 3 + Math.random() * 3, k: 1 });
      g.clearRect(0, 0, W, H); for (const p of ps) { p.l += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.k) { p.vx *= 0.975; p.vy = p.vy * 0.975 + 70 * dt; } g.globalAlpha = Math.max(0, 1 - p.l / p.m); g.fillStyle = p.c; if (p.k) { g.save(); g.translate(p.x + Math.sin(p.l * 2 + p.r) * 20, p.y); g.rotate(p.l * 2.4 + p.r); g.scale(1, Math.sin(p.l * 6 + p.r)); g.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); g.restore(); } else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); g.globalAlpha *= 0.25; g.beginPath(); g.arc(p.x, p.y, p.r * 3.4, 0, 7); g.fill(); } } g.globalAlpha = 1; ps = ps.filter(p => p.l < p.m && p.y < H + 20);
      const S = Math.min(980, W * 1.05), u = t / 7; if (u < 1.05) drawTeam(g, -S * 0.6 + (W + S * 1.2) * u, H * (0.27 - 0.13 * Math.sin(u * 3)), S, t, 1, -0.06 + 0.1 * u); if (t < 20) raf = requestAnimationFrame(run); }; raf = requestAnimationFrame(run);
    return () => { cancelAnimationFrame(raf); removeEventListener('keydown', key); };
  }, []);
  if (!city) return null;
  return <div className="scrim cele" role="dialog" aria-modal="true" aria-label={`Santa has reached ${city.name}`}><canvas ref={ref} /><div className="card snowy celecard"><Drift seed={6} /><h2>Santa is over {city.name}</h2><p>{name ? `${name}, listen` : 'Listen'} for bells on the roof. Presents are going down the chimney as you read this.</p><button ref={btn} className="btn gold" onClick={close}>Back to bed</button></div></div>;
}
