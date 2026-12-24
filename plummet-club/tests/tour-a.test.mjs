// Proves every dive on the tour can really be flown, start to finish, by a simple timing bot.
import test from 'node:test'; import assert from 'node:assert/strict';
import { solve } from './bot.mjs'; import { LOCATIONS } from '../js/data.js';
export const check = locs => { for (const l of locs) for (const [i, d] of l.dives.entries()) test(`${l.name} ${i + 1}: ${d.name}`, () => { const s = solve(l, d, 'clean'); assert.ok(s, 'no timing lands this dive'); if (!d.goal.bomb) assert.ok(['rip', 'clean', 'good'].includes(s.r.grade), s.r.grade); }); };
if (process.argv[1]?.includes('tour-a')) check(LOCATIONS.slice(0, 5));
