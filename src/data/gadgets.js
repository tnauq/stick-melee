import { ITEM_TYPES } from './items.js';
import { ITEM_KINDS, ITEM_TOOLS, ITEM_CONTAINERS, swing, smash } from './item-kinds.js';
import { OVERRIDES } from '../sim/kit.js';
// Fifteen more items (owner decision 47, docs/concepts-1.0.md; numbers are estimates). What they do is in src/sim/gadgets.js. ITEM_KINDS fields of their own:
//   stuck: { t, again, burst }  clings to whoever touches it, goes over to the next one, goes off after t updates (the hot potato); burst = dmg, bkb, kbg, blast (radius)
//   hops: n, grow: { r, dmg, bkb }  thrown, it bounces n times and gains that much with every bounce, then it goes off (burst) (the rubber duck)
//   wakes: 'march' | 'jack' | 'spring', life, n, v, reach, arm, again  thrown or dropped, it wakes up where it lands: walks and bites n times, or waits n times with a glove on a spring (a blow turns these two round), or unfolds into a trampoline (up: how fast it sends people up, w: half its width)
//   hang: true  floats where it appeared; hp, open, all: it takes blows until it bursts, then all `open` things fall out (the pinata)
//   hat: t  put on with A, or thrown onto somebody's head: takes the next blow for him within t updates (the traffic cone)
//   ink, flash, pull, shout, ride, canopy: the numbers of the tools of that name (ITEM_TOOLS below: every A move becomes one `gadget` move that says what to `use`)
Object.assign(ITEM_TYPES, {
  potato: { r: 11, dmg: 0, bkb: 0, kbg: 0 }, marker: { r: 8, dmg: 4, bkb: 20, kbg: 45 }, duck: { r: 11, dmg: 5, bkb: 24, kbg: 50 }, camera: { r: 10, dmg: 6, bkb: 24, kbg: 50 }, magnet: { r: 11, dmg: 7, bkb: 26, kbg: 55 },
  rocket: { r: 9, dmg: 16, bkb: 44, kbg: 80, blast: 84 }, teeth: { r: 10, dmg: 7, bkb: 20, kbg: 42 }, umbrella: { r: 9, dmg: 6, bkb: 24, kbg: 50 }, mega: { r: 10, dmg: 5, bkb: 22, kbg: 50 }, jack: { r: 14, dmg: 15, bkb: 52, kbg: 72 },
  tramp: { r: 12, dmg: 6, bkb: 26, kbg: 55 }, pan: { r: 11, dmg: 9, bkb: 30, kbg: 62 }, boba: { r: 10, dmg: 4, bkb: 18, kbg: 45 }, pinata: { r: 21, dmg: 8, bkb: 30, kbg: 60 }, cone: { r: 13, dmg: 4, bkb: 14, kbg: 30 },
});
Object.assign(ITEM_KINDS, {
  potato: { touch: true, stuck: { t: 480, again: 36, burst: { dmg: 22, bkb: 46, kbg: 86, blast: 92 } } },
  marker: { tool: 'marker', shots: 3, ink: { w: 156, t: 420 } },
  duck: { hops: 6, grow: { r: 1.9, dmg: 2.5, bkb: 5 }, burst: { dmg: 12, bkb: 38, kbg: 72, blast: 62 } },
  camera: { tool: 'camera', shots: 3, flash: { reach: 640, up: 250, t: 46 } },
  magnet: { tool: 'magnet', shots: 2, pull: { reach: 290, force: 0.95, push: 17 } },
  rocket: { tool: 'rocket', shots: 1, ride: { v: 10.5, turn: 0.075 } },
  teeth: { wakes: 'march', life: 900, n: 4, v: 1.9, again: 54 },
  umbrella: { tool: 'umbrella', canopy: { fall: 2, shut: 130 } },
  mega: { tool: 'mega', shots: 3, shout: { reach: 280, push: 19 } },
  jack: { wakes: 'jack', life: 1500, n: 3, reach: 122, arm: 50, again: 130 },
  tramp: { wakes: 'spring', life: 480, up: 23, w: 54, h: 26 },
  pan: { tool: 'pan' },
  boba: { tool: 'boba', shots: 12 },
  pinata: { hang: true, hp: 36, open: 3, all: true },
  cone: { hat: 1500 },
});
ITEM_CONTAINERS.push('pinata');
export const PEARL = { vx: 14.5, vy: -1.1, g: 0.1, life: 62, r: 6, dmg: 1.5, most: 5, t: 150, slow: 0.09 };   // a tapioca pearl: how it flies; at most this many stick, one falls off every t updates (or with every dodge), each makes slower by `slow`
for (let i = 1; i <= PEARL.most; i++) { const k = 1 - i * PEARL.slow; OVERRIDES['pearls:' + i] = { mul: { walk: k, dash: k, initialDash: k, airMax: k, full: 1 - i * 0.03, short: 1 - i * 0.03, dj: 1 - i * 0.03 } }; }

// ---- the tools: one move for every A press; startup, active, recovery, what it uses, in which direction ----
const FORE = ['jab', 'jab2', 'ftilt', 'dashatk', 'fair', 'fsmash'], OVERHEAD = ['utilt', 'uair', 'usmash'], UNDER = ['dtilt', 'dair', 'dsmash', 'nair'], BEHIND = ['bair'];
const aimed = { fwd: [[70, 60, 40, 80], [96, 0, 60, 60]], up: [[120, 50, 60, 80], [172, 0, 60, 60]], down: [[60, 60, 40, 80], [24, 0, 60, 60]], back: [[70, 60, 40, 80], [-96, 0, 60, 60]] };
const use = (what, dir, [startup, active, recovery], o = {}) => { const [a, b] = aimed[dir]; return Object.assign({ startup, active, recovery, dmg: 0, bkb: 0, kbg: 0, angle: 361, hitboxes: [], special: 'gadget', use: what, dir, armor: undefined, inv: undefined, variants: undefined, stance: undefined, rehit: undefined, heavy: false,
  poses: [{ f: 0, arms: a, lean: 0 }, { f: startup, arms: b, lean: dir === 'up' ? -8 : 4 }, { f: startup + active, arms: b, lean: 0 }, { f: startup + active + recovery, arms: [60, 60, -20, 40], lean: 0 }] }, o); };
const every = (what, T, o) => Object.fromEntries([[FORE, 'fwd'], [OVERHEAD, 'up'], [UNDER, 'down'], [BEHIND, 'back']].flatMap(([L, dir]) => L.map(k => [k, use(what, dir, T, o)])));
const POKE = [{ joint: 'weapon', at: 1, r: 13 }, { joint: 'weapon', at: 0.5, r: 11 }];
const poke = (arms, [startup, active, recovery], dmg, bkb, kbg, angle) => ({ startup, active, recovery, dmg, bkb, kbg, angle, hitboxes: POKE, special: undefined, armor: undefined, inv: undefined, variants: undefined, stance: undefined, rehit: undefined, heavy: false, poses: [{ f: 0, arms: [50, 90, -30, 40], w: 0, lean: -6 }, { f: startup, arms, w: 0, lean: 10 }, { f: startup + active, arms, w: 0, lean: 12 }, { f: startup + active + recovery, arms: [52, 40, -20, 40], w: 0, lean: 0 }] });
// The frying pan: as slow as it is heavy; its round face sends shots back to where they came from.
const PAN = [{ joint: 'weapon', at: 1, r: 17, reflect: 1.3 }, { joint: 'weapon', at: 0.5, r: 13, reflect: 1.3 }, { joint: 'body', dx: 16, dy: -14, r: 13 }], heavy = { hitboxes: PAN };
const TOOLS = {
  pan: { weapon: { len: 42, grip: 0.06, rest: 44, style: 'pan' }, moves: { jab: swing(9, 4, 17, 11, 34, 66, 361, heavy), jab2: swing(9, 4, 17, 11, 34, 66, 361, heavy), ftilt: swing(12, 4, 20, 15, 34, 84, 361, heavy), dashatk: swing(11, 5, 21, 14, 44, 70, 50, heavy), fair: swing(11, 4, 20, 14, 32, 82, 361, heavy), fsmash: smash(10, 27, 5, 28, 25, 42, 92, heavy) } },
  marker: { weapon: { len: 40, grip: 0.1, rest: 40, style: 'marker' }, moves: every('ink', [6, 1, 16]) },
  camera: { weapon: { len: 15, grip: 0, rest: 10, style: 'camera' }, moves: every('flash', [60, 2, 18]) },
  magnet: { weapon: { len: 24, grip: 0, rest: 10, style: 'magnet' }, moves: every('pull', [10, 112, 22]) },
  rocket: { weapon: { len: 44, grip: 0.3, rest: 30, style: 'rocket' }, moves: every('ride', [14, 104, 18]) },
  mega: { weapon: { len: 26, grip: 0, rest: 10, style: 'mega' }, moves: every('shout', [22, 8, 20]) },
  boba: { weapon: { len: 22, grip: 0, rest: 20, style: 'boba' }, moves: every('pearl', [5, 1, 10]) },
  umbrella: { weapon: { len: 52, grip: 0.08, rest: 50, style: 'umbrella' }, moves: Object.assign(Object.fromEntries(['jab', 'jab2', 'ftilt', 'dashatk', 'fair'].map(k => [k, poke([92, 0, -40, 40], [5, 4, 10], 9, 26, 66, 361)])), Object.fromEntries(['utilt', 'uair', 'usmash'].map(k => [k, poke([174, 0, -40, 40], [7, 4, 14], 10, 30, 74, 85)])), { fsmash: poke([94, 0, -50, 30], [14, 4, 24], 15, 34, 86, 40) }) },
};
for (const k in TOOLS) { for (const m in TOOLS[k].moves) TOOLS[k].moves[m].tool = k; ITEM_TOOLS[k] = TOOLS[k]; OVERRIDES['tool:' + k] = { moves: TOOLS[k].moves, stats: { weapon: TOOLS[k].weapon, grabReach: 0, guard: [52, 40, -20, 40] } }; }
