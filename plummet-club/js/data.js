// All content is original to Plummet Club.
import { par } from './scoring.js';
import { half } from './dive.js';
const S = (o = {}) => ({ power: 1, spin: 1, quick: 1, fold: 1, nerve: 1, twist: 1, control: 1, entry: 1, ...o });

export const CHARACTERS = [
  { id: 'marlow', name: 'Marlow Finch', role: 'Lifeguard on a break', cost: 0, skin: '#c98a62', hair: '#5b2c1a', style: 'quiff', stats: S(), bio: 'Good at everything. Annoying about it.' },
  { id: 'odile', name: 'Odile Brand', role: 'Retired trapeze flyer', cost: 0, skin: '#f0c3a0', hair: '#d9dde3', style: 'bun', stats: S({ quick: 1.2, power: 0.96, control: 1.1 }), bio: 'Seventy-one. Still better than you.' },
  { id: 'tobi', name: 'Tobi Adeyemi', role: 'Physics student', cost: 600, skin: '#6b4028', hair: '#17120f', style: 'afro', stats: S({ spin: 1.08, nerve: 1.1 }), bio: 'Has done the maths. Jumps anyway.' },
  { id: 'saoirse', name: 'Saoirse Quill', role: 'Kelp farmer', cost: 900, skin: '#f7d3bd', hair: '#d4511e', style: 'long', stats: S({ entry: 1.15 }), bio: 'Slips into cold water like a letter into a postbox.' },
  { id: 'bruno', name: 'Bruno Castellan', role: 'Pastry chef', cost: 1200, skin: '#dba27c', hair: '#2b2320', style: 'tash', wide: 1.24, stats: S({ spin: 1.1, quick: 0.9, nerve: 1.3 }), bio: 'Laminated dough. Laminated nerves.' },
  { id: 'yuna', name: 'Yuna Harada', role: 'Bike courier', cost: 1600, skin: '#eebd97', hair: '#35c4b5', style: 'bob', stats: S({ quick: 1.28, twist: 1.12, power: 0.97 }), bio: 'Always late. Never slow.' },
  { id: 'gus', name: 'Gus Pemberton', role: 'Museum night guard', cost: 2200, skin: '#e8b596', hair: '#b9b3a8', style: 'bald', wide: 1.12, stats: S({ nerve: 1.6, spin: 0.98 }), bio: 'Nothing makes him dizzy. He has seen things.' },
  { id: 'nia', name: 'Nia Okonjo', role: 'Marine welder', cost: 3000, skin: '#4f2d1d', hair: '#f2b632', style: 'braids', stats: S({ power: 1.09, control: 1.15 }), bio: 'Legs like hydraulic rams.' },
  { id: 'pip', name: 'Unit P1P', role: 'Pool-cleaning robot', cost: 4500, skin: '#b8c4cf', hair: '#ff5a4e', style: 'robot', stats: S({ spin: 1.12, quick: 1.15, nerve: 1.5, entry: 0.95 }), bio: 'Rated waterproof to one metre.' },
  { id: 'bones', name: 'Mr Clavicle', role: 'Biology classroom skeleton', cost: 6500, skin: '#f4efe0', hair: '#f4efe0', style: 'skull', wide: 0.72, stats: S({ spin: 1.15, twist: 1.2, nerve: 1.2 }), bio: 'Escaped during half-term.' },
];
export const OUTFITS = [
  { id: 'trunks', name: 'Coral trunks', cost: 0, top: null, short: '#ff5a4e', trim: '#ffffff' },
  { id: 'racer', name: 'Racing suit', cost: 0, top: '#12306b', short: '#12306b', trim: '#ffe14d' },
  { id: 'stripe', name: 'Seaside stripes', cost: 300, top: '#ffffff', short: '#e23d4b', trim: '#e23d4b', stripes: true },
  { id: 'wetsuit', name: 'Winter wetsuit', cost: 500, top: '#1d2430', short: '#1d2430', leg: '#1d2430', arm: '#1d2430', trim: '#35d0c0' },
  { id: 'aloha', name: 'Loud shirt', cost: 700, top: '#ff9e2c', short: '#1aa6b7', sleeve: '#ff9e2c', trim: '#ffffff' },
  { id: 'suit', name: 'Job interview', cost: 1100, top: '#2a2f3d', short: '#2a2f3d', leg: '#2a2f3d', arm: '#2a2f3d', trim: '#ffffff', tie: '#e23d4b' },
  { id: 'chef', name: 'Whites and toque', cost: 1300, top: '#ffffff', short: '#5a6472', arm: '#ffffff', leg: '#5a6472', trim: '#d6dbe2', hat: 'toque' },
  { id: 'tutu', name: 'Swan tutu', cost: 1600, top: '#ffd3e2', short: '#ffd3e2', trim: '#ffffff', skirt: '#fff3f8' },
  { id: 'hero', name: 'Off-brand hero', cost: 2200, top: '#6a35d6', short: '#ffe14d', leg: '#6a35d6', arm: '#6a35d6', trim: '#ffe14d', cape: '#ff5a4e' },
  { id: 'space', name: 'Moon suit', cost: 3200, top: '#eef2f7', short: '#eef2f7', leg: '#eef2f7', arm: '#eef2f7', trim: '#ff7a1a', hat: 'bubble' },
  { id: 'royal', name: 'Pool royalty', cost: 4000, top: '#a3123f', short: '#a3123f', arm: '#a3123f', trim: '#ffd24a', cape: '#a3123f', hat: 'crown' },
  { id: 'gold', name: 'Solid gold', cost: 8000, top: '#ffc933', short: '#ffc933', leg: '#ffc933', arm: '#ffc933', trim: '#fff2b8', metal: true },
];
export const TRAILS = [
  { id: 'none', name: 'No trail', cost: 0 }, { id: 'air', name: 'Slipstream', cost: 250, colors: ['#ffffff', '#cfeaff'] },
  { id: 'spark', name: 'Sparkler', cost: 900, colors: ['#ffd24a', '#ff7a1a', '#fff6c2'] }, { id: 'confetti', name: 'Confetti', cost: 1400, colors: ['#ff5a4e', '#ffe14d', '#35d0c0', '#6a35d6'] },
  { id: 'bubble', name: 'Bubbles', cost: 1800, colors: ['#bff3ff', '#ffffff', '#e4d4ff'] }, { id: 'comet', name: 'Comet', cost: 3500, colors: ['#7ef0ff', '#4a7dff', '#ffffff'] },
];
// How the diver poses after a clean dive, and what the ripples look like.
export const FINISHES = [
  { id: 'classic', name: 'Classic splash', cost: 0, color: '#ffffff' }, { id: 'rose', name: 'Rose plume', cost: 800, color: '#ff9fb8' },
  { id: 'gold', name: 'Gold plume', cost: 2000, color: '#ffd24a' }, { id: 'neon', name: 'Glow plume', cost: 3000, color: '#5bffd0' },
];

// Each dive: height, platform motion, and the trick to land. Star targets are computed from the trick itself.
const d = (name, h, goal, o = {}) => ({ name, h, goal, platform: { kind: 'ledge' }, ...o });
export const LOCATIONS = [
  { id: 'quarry', name: 'Saltwick Quarry', blurb: 'Warm stone, still water, one very old crane.', stars: 0, theme: 'quarry', wind: 0, dives: [
    d('First step', 7, { halves: 2 }), d('The ledge', 9, { halves: 3 }), d('Crane arm', 11, { halves: 3 }),
    d('Counterweight', 12, { halves: 3, ring: 1 }, { platform: { kind: 'slide', amp: 1.2, w: 0.9 } }), d('Top of the works', 15, { type: 'back', halves: 3 }) ] },
  { id: 'cove', name: 'Limpet Cove', blurb: 'Chalk cliffs, a lighthouse and opinionated gulls.', stars: 5, theme: 'cove', wind: 0.8, dives: [
    d('Goat path', 9, { type: 'back', halves: 2 }), d('Star shelf', 12, { halves: 2, star: 1 }), d('Boat traffic', 14, { halves: 3 }, { hazards: [{ x: 7.2, y: 0.3, hx: 0.9, hy: 0.5, hz: 1, amp: 2.4, w: 0.7, look: 'boat' }] }),
    d('Half twist', 14, { halves: 2, twists: 1 }), d('Lamp gallery', 19, { type: 'back', halves: 5 }) ] },
  { id: 'baths', name: 'Marina Baths', blurb: 'A 1930s lido with a sprung board and strict rules.', stars: 11, theme: 'baths', wind: 0, dives: [
    d('Springboard', 5, { halves: 3 }, { platform: { kind: 'spring' } }), d('No bombing', 6, { bomb: true, halves: 2 }, { platform: { kind: 'spring' } }), d('Ten metre', 10, { halves: 3, pos: 'pike' }),
    d('Inward bound', 10, { type: 'inward', halves: 3 }), d('Club record', 12, { type: 'back', halves: 3, twists: 2 }, { platform: { kind: 'spring' } }) ] },
  { id: 'gorge', name: 'Lantern Gorge', blurb: 'River fog, paper lights and a swing somebody trusted.', stars: 18, theme: 'gorge', wind: 0, dives: [
    d('Rope swing', 11, { halves: 2 }, { platform: { kind: 'swing', amp: 0.42, w: 1.15, len: 6 } }), d('Mist line', 16, { type: 'inward', halves: 3 }), d('Log jam', 17, { halves: 5 }, { hazards: [{ x: 3.2, y: 0.1, hx: 0.9, hy: 0.35, hz: 2, look: 'log' }, { x: 9.6, y: 0.1, hx: 1, hy: 0.35, hz: 2, look: 'log' }] }),
    d('Lantern hop', 18, { halves: 3, twists: 2 }, { platform: { kind: 'swing', amp: 0.36, w: 1.2, len: 6 } }), d('Headwater', 23, { type: 'reverse', halves: 5 }) ] },
  { id: 'rig', name: 'Rig Nine', blurb: 'Decommissioned. Damp. Definitely swaying.', stars: 26, theme: 'rig', wind: -3.5, dives: [
    d('Service lift', 14, { halves: 4 }, { platform: { kind: 'lift', amp: 2.5, w: 0.9 } }), d('Crosswind', 18, { type: 'back', halves: 4 }, { wind: -7 }), d('Container', 20, { type: 'inward', halves: 5 }, { platform: { kind: 'slide', amp: 1.6, w: 1.1 } }),
    d('Buoy field', 22, { halves: 5, ring: 1 }, { hazards: [{ x: 3.4, y: 0.4, hx: 0.6, hy: 0.6, hz: 0.6, look: 'buoy' }, { x: 9.8, y: 0.4, hx: 0.6, hy: 0.6, hz: 0.6, amp: 1, w: 1, look: 'buoy' }] }), d('Flare stack', 28, { type: 'reverse', halves: 5, twists: 2 }) ] },
  { id: 'glacier', name: 'Blue Tongue Glacier', blurb: 'The ice moves. So should you.', stars: 34, theme: 'glacier', wind: 1, dives: [
    d('Calving front', 16, { type: 'arm', halves: 4 }), d('Drift ice', 20, { type: 'back', halves: 5 }, { hazards: [{ x: 8.6, y: 0.2, hx: 1.2, hy: 0.6, hz: 1.4, amp: 1.7, w: 0.6, look: 'ice' }] }), d('Crevasse', 24, { halves: 5, pos: 'pike' }),
    d('Slow slab', 26, { type: 'inward', halves: 5, twists: 1 }, { platform: { kind: 'slide', amp: 1.5, w: 0.8 } }), d('Northern light', 32, { type: 'back', halves: 7 }) ] },
  { id: 'balloons', name: 'The Regatta', blurb: 'Hot-air balloons, one lagoon, no insurance.', stars: 43, theme: 'balloons', wind: 1.5, dives: [
    d('Basket case', 20, { halves: 5 }, { platform: { kind: 'drift', amp: 1.4, w: 0.7 } }), d('Second basket', 25, { type: 'reverse', halves: 5 }, { platform: { kind: 'drift', amp: 1.8, w: 0.8 } }), d('Big wheel', 24, { halves: 5, twists: 2 }, { platform: { kind: 'wheel', amp: 2.2, w: 0.9 } }),
    d('High burner', 34, { type: 'arm', halves: 6 }, { platform: { kind: 'drift', amp: 1.5, w: 0.9 } }), d('Ceiling', 42, { type: 'back', halves: 8, twists: 1 }, { platform: { kind: 'drift', amp: 1.5, w: 0.7 } }) ] },
  { id: 'caldera', name: 'Mount Grumble', blurb: 'The lake is fine. Everything else is lava.', stars: 53, theme: 'caldera', wind: 0, dives: [
    d('Basalt step', 22, { type: 'inward', halves: 5 }), d('Thermal', 28, { halves: 7 }, { wind: 3 }), d('Hanging rock', 32, { type: 'reverse', halves: 6 }, { platform: { kind: 'lift', amp: 2.5, w: 1.1 } }),
    d('Slag heap', 36, { type: 'back', halves: 7, twists: 2 }, { hazards: [{ x: 4.4, y: 0.2, hx: 0.8, hy: 0.6, hz: 1.4, look: 'rock' }, { x: 14, y: 0.2, hx: 1, hy: 0.6, hz: 1.4, look: 'rock' }] }), d('The Grumble', 50, { type: 'arm', halves: 8, twists: 1 }) ] },
  { id: 'tub', name: 'Bath Time', blurb: 'You are four centimetres tall. Mind the duck.', secret: 'Find all 8 golden ducks', theme: 'tub', wind: 0, dives: [
    d('Soap dish', 10, { halves: 3 }), d('Tap dance', 15, { type: 'back', halves: 4, twists: 1 }), d('Rubber duck derby', 17, { halves: 5, ring: 1 }, { hazards: [{ x: 9.4, y: 0.8, hx: 1, hy: 1, hz: 1, amp: 2, w: 0.8, look: 'duck' }] }) ] },
  { id: 'moon', name: 'Tranquil Pool', blurb: 'One sixth gravity. Six times the showing off.', secret: 'Land 4 somersaults in one dive', theme: 'moon', wind: 0, gravity: 1.62, dives: [
    d('Small step', 6, { halves: 8 }), d('Giant leap', 9, { type: 'back', halves: 9, twists: 2 }), d('Escape velocity', 14, { halves: 12 }) ] },
];
export const starTargets = dv => { const g = dv.goal, s = { ...g, pos: g.pos || 'tuck' }; return g.bomb ? [par(s, dv.h, 'bomb') * 0.8 | 0, par(s, dv.h, 'bomb') * 1.15 | 0] : [Math.round(par(s, dv.h, 'good') * 1.02 / 10) * 10, Math.round(par(s, dv.h, 'clean', 1) * 1.03 / 10) * 10]; };
export function goalText(g) {
  const k = { front: 'forward', back: 'back', inward: 'inward', reverse: 'reverse', arm: 'armstand' };
  if (g.bomb) return `Do ${half(g.halves)} somersault and land a cannonball`;
  const bits = [g.halves > 1 ? `Land ${half(g.halves)}${g.type ? ' ' + k[g.type] : ''} somersault${g.halves > 2 ? 's' : ''}` : 'Dive in head first'];
  if (g.star) bits.push(`holding a star for ${g.star} second${g.star === 1 ? '' : 's'}`);
  if (g.twists) bits.push(`with ${half(g.twists)} twist${g.twists > 2 ? 's' : ''}`); if (g.pos === 'pike') bits.push('in pike'); if (g.ring) bits.push('inside the ring'); return bits.join(' ');
}
export function goalMet(g, r) {
  if (g.type && r.type !== g.type) return false; if (g.bomb) return r.grade === 'bomb' && r.halves >= g.halves;
  if (['flop', 'crash', 'bomb'].includes(r.grade)) return false;
  return r.halves >= g.halves && r.twists >= (g.twists || 0) && (!g.pos || r.pos === g.pos) && (!g.ring || r.ring > 0) && (!g.star || r.star >= g.star) && (g.halves !== 1 || r.head);
}

export const ACHIEVEMENTS = [
  ['wet', 'Getting wet', 'Finish a dive', 50, s => s.dives >= 1], ['rip1', 'Barely a ripple', 'Land a rip entry', 100, s => s.rips >= 1], ['rip25', 'Paper cut', 'Land 25 rip entries', 500, s => s.rips >= 25],
  ['double', 'Seeing double', 'Land 2 somersaults', 100, s => s.bestHalves >= 4], ['triple', 'Triple threat', 'Land 3 somersaults', 250, s => s.bestHalves >= 6], ['quad', 'Tumble dryer', 'Land 4 somersaults', 500, s => s.bestHalves >= 8], ['five', 'Spin cycle', 'Land 5 somersaults', 1000, s => s.bestHalves >= 10],
  ['twist', 'Corkscrew', 'Land a full twist', 150, s => s.bestTwists >= 2], ['twist3', 'Wine list', 'Land 3 full twists', 600, s => s.bestTwists >= 6], ['flop', 'Red all over', 'Belly flop', 50, s => s.flops >= 1], ['flop25', 'Tenderised', 'Flop 25 times', 300, s => s.flops >= 25],
  ['g60', 'Medical interest', 'Take a 60 g slap', 200, s => s.maxSlam >= 60], ['crash', 'Geology lesson', 'Hit something solid', 50, s => s.crashes >= 1], ['dizzy', 'Room is spinning', 'Black out from spinning', 100, s => s.blackouts >= 1], ['save', 'Never in doubt', 'Black out, recover and land it', 500, s => s.saves >= 1],
  ['shave', 'Close shave', 'Pass within a hand of the rock and land it', 200, s => s.shaves >= 1], ['bull', 'Bullseye', 'Hit the centre of the ring', 100, s => s.bulls >= 1], ['bull10', 'Homing instinct', 'Hit 10 bullseyes', 400, s => s.bulls >= 10], ['streak5', 'On a roll', 'Land 5 clean dives in a row', 250, s => s.bestStreak >= 5], ['streak12', 'Untouchable', 'Land 12 clean dives in a row', 1000, s => s.bestStreak >= 12],
  ['tide10', 'High tide', 'Clear 10 rounds of Rising Tide', 500, s => s.bestTide >= 10], ['types', 'Full repertoire', 'Land all five take-offs', 400, s => Object.keys(s.types || {}).length >= 5], ['ducks', 'All my ducks', 'Find 8 golden ducks', 1000, (s, v) => v.ducks.length >= 8], ['daily5', 'Regular', 'Finish dailies on 5 days', 500, s => s.dailies >= 5],
].map(([id, name, how, coins, test]) => ({ id, name, how, coins, test }));
