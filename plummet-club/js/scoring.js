import { TAKEOFFS, ENTRIES, trickName } from './dive.js';
// Pure scoring: same result in, same score out.
export function difficulty(r) {
  const flips = r.halves * (100 + r.halves * 9), twists = r.twists * (85 + r.twists * 10);
  const pos = r.pos === 'straight' && r.halves > 1 ? 1.3 : r.pos === 'pike' ? 1.18 : 1;
  const star = Math.min(250, Math.round((r.star || 0) * 140));
  return Math.round((80 + flips * pos + twists + star) * TAKEOFFS[r.type].dd * (1 + Math.min(r.height, 60) / 60));
}
export function score(r, streak = 0) {
  const e = ENTRIES[r.grade], trick = difficulty(r), lines = [{ label: trickName(r), pts: trick }];
  let total = trick * e.mult; lines.push({ label: r.label, pts: Math.round(total - trick) });
  const ok = e.rank >= 2;
  const add = (label, pts) => { if (ok && pts > 0) { pts = Math.round(pts); lines.push({ label, pts }); total += pts; } };
  add(r.ring === 2 ? 'Bullseye' : 'In the ring', r.ring === 2 ? 150 + trick * 0.35 : r.ring ? 75 + trick * 0.15 : 0);
  add('Perfect launch', r.perfect ? 60 : 0); add('Close shave', r.shave ? 120 : 0); add('Moving start', r.moving ? 100 : 0);
  const combo = ok && e.rank >= 3 ? 1 + Math.min(streak, 10) * 0.1 : 1;
  if (combo > 1) lines.push({ label: `Streak x${combo.toFixed(1)}`, pts: Math.round(total * (combo - 1)) });
  total = Math.round(total * combo / 5) * 5;
  const judges = [0, 1, 2].map(i => { const base = { rip: 9.5, clean: 8.3, good: 6.8, sloppy: 4.4, bomb: 5.5, flop: 1.5, crash: 0.5 }[r.grade]; const w = ((r.angle * 7.3 + i * 5.1) % 1.4) - 0.7; return Math.max(0, Math.min(10, Math.round((base + w) * 2) / 2)); });
  return { total, lines, combo, judges, clean: e.rank >= 3, landed: ok };
}
// What a named dive is worth at a given entry: star targets come from this, never from guesswork.
export const par = (spec, height, grade, ring = 0) => score({ type: spec.type || 'front', halves: spec.halves || 1, twists: spec.twists || 0, pos: spec.pos || 'tuck', star: 0, height, grade, label: '', ring, angle: 0, perfect: grade === 'rip', head: true }).total;
