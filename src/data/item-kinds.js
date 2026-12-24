import { ITEM_TYPES } from './items.js';
import { OVERRIDES } from '../sim/kit.js';
// The rest of the items (ROADMAP M2-ITM-02 .. 17; owner session 2026-12-22). ITEM_TYPES = body and thrown hit; ITEM_KINDS = what else an item does (index.html stepItems, throwItem, useItem):
//   open: n  opens where it lands or hits: 1..n items; boom: one time in `boom` it goes off instead (blast like the boombox); hp: breaks when attacks have done that much
//   walk: after that many updates on the ground it walks, goes off on contact or `fuse` updates later; touch: works on whoever touches it; hop: keeps bouncing; roll: its sideways speed
//   tool: held, it changes the A moves (ITEM_TOOLS); throw it with the grab button; shots: how often it fires, then A throws it; slide: thrown, it slides that fast along the ground
//   jumps: extra air jumps while held; critter: what comes out of the capsule machine's ball: 'spit' | 'bounce' | 'freeze' | 'sleep', for `life` updates
ITEM_TYPES.bat = { r: 9, dmg: 8, bkb: 30, kbg: 60 };
ITEM_TYPES.neon = { r: 8, dmg: 6, bkb: 26, kbg: 55 };
ITEM_TYPES.fan = { r: 9, dmg: 3, bkb: 20, kbg: 40 };
ITEM_TYPES.sling = { r: 10, dmg: 4, bkb: 20, kbg: 50 };
ITEM_TYPES.skate = { r: 8, dmg: 7, bkb: 38, kbg: 50 };
ITEM_TYPES.onigiri = { r: 9, dmg: 0, bkb: 0, kbg: 0, heal: 5 };
ITEM_TYPES.burger = { r: 10, dmg: 0, bkb: 0, kbg: 0, heal: 10 };
ITEM_TYPES.heart = { r: 12, dmg: 0, bkb: 0, kbg: 0, heal: 100 };
ITEM_TYPES.soda = { r: 13, dmg: 0, bkb: 0, kbg: 0, size: 'big' };
ITEM_TYPES.espresso = { r: 8, dmg: 0, bkb: 0, kbg: 0, size: 'small' };
ITEM_TYPES.feather = { r: 8, dmg: 2, bkb: 10, kbg: 30 };
ITEM_TYPES.gacha = { r: 11, dmg: 6, bkb: 26, kbg: 50 };
ITEM_TYPES.flamer = { r: 16, dmg: 5, bkb: 24, kbg: 40 };
ITEM_TYPES.pinball = { r: 15, dmg: 8, bkb: 40, kbg: 55 };
ITEM_TYPES.frost = { r: 18, dmg: 4, bkb: 0, kbg: 0 };
ITEM_TYPES.lullaby = { r: 14, dmg: 0, bkb: 0, kbg: 0 };
export const ITEM_KINDS = {
  capsule: { open: 1, boom: 8 }, cabinet: { open: 3, boom: 12, hp: 15 }, boombox: { walk: 360, fuse: 300 },
  bat: { tool: 'bat' }, neon: { tool: 'neon' }, fan: { tool: 'fan' }, sling: { tool: 'sling', shots: 12 }, skate: { slide: 9 },
  onigiri: { touch: true }, burger: { touch: true }, ramen: { touch: true }, heart: { touch: true }, soda: { touch: true }, espresso: { touch: true }, mixtape: { touch: true, hop: 7.6, roll: 2.2 },
  feather: { jumps: 3 }, gacha: { critters: ['flamer', 'pinball', 'frost', 'lullaby'] },
  flamer: { critter: 'spit', life: 480 }, pinball: { critter: 'bounce', life: 480 }, frost: { critter: 'freeze', life: 600 }, lullaby: { critter: 'sleep', life: 360 },
};
export const ITEM_WEIGHT = { heart: 0.25, flamer: 0, pinball: 0, frost: 0, lullaby: 0 };   // how often a type is drawn, next to 1
export const ITEM_CONTAINERS = ['capsule', 'cabinet', 'gacha'];   // never come out of another one
export const ITEM_BOOM = { dmg: 16, bkb: 42, kbg: 84, blast: 88 };   // a container that goes off
export const ITEM_SIZE = {   // the cups: 15 seconds; the other cup sets it right
  big: { t: 900, stats: { scale: 1.5 }, mul: { power: 1.2, weight: 1.5, walk: 0.9, dash: 0.9, initialDash: 0.9, airMax: 0.9 } },
  small: { t: 900, stats: { scale: 0.6 }, mul: { power: 0.7, weight: 0.6 } },
};
export const ITEM_LOOT_MAX = 8;   // with loot from a container up to this many items may lie around (ITEM_MAX is the schedule's limit)

// ---- held tools: the A moves they replace (kit format, DEV_RULES "Fighter kits"), put on as a temporary override while the item is held ----
const SWING = [{ joint: 'weapon', at: 1, r: 13 }, { joint: 'weapon', at: 0.55, r: 12 }, { joint: 'body', dx: 16, dy: -14, r: 13 }];
const across = (s, a, n) => [{ f: 0, arms: [120, 50, -30, 40], w: 50, lean: -8 }, { f: s, arms: [104, 0, -60, 20], w: 14, lean: 10 }, { f: s + a, arms: [66, 0, -60, 20], w: -18, lean: 16 }, { f: n, arms: [52, 40, -20, 40], w: 40, lean: 0 }];
const over = (c, s, a, n) => [{ f: 0, arms: [180, 60, 170, 60], w: 60, lean: -10 }, { f: c, arms: [212, 60, 200, 60], w: 62, lean: -18 }, { f: s, arms: [136, 0, 126, 0], w: 20, lean: 8 }, { f: s + a, arms: [70, 0, 62, 0], w: -10, lean: 22 }, { f: n, arms: [52, 40, -20, 40], w: 40, lean: 0 }];
export const swing = (startup, active, recovery, dmg, bkb, kbg, angle, o = {}) => Object.assign({ startup, active, recovery, dmg, bkb, kbg, angle, hitboxes: SWING, poses: across(startup, active, startup + active + recovery), special: undefined, armor: undefined, inv: undefined, variants: undefined, stance: undefined, rehit: undefined, heavy: false }, o);
export const smash = (charge, startup, active, recovery, dmg, bkb, kbg, o = {}) => swing(startup, active, recovery, dmg, bkb, kbg, 40, Object.assign({ chargeFrame: charge, heavy: undefined, poses: over(charge, startup, active, startup + active + recovery) }, o));
const shot = dir => ({ startup: 6, active: 1, recovery: 12, dmg: 0, bkb: 0, kbg: 0, angle: 361, hitboxes: [], special: 'slingshot', shot: dir, armor: undefined, inv: undefined, variants: undefined, stance: undefined, rehit: undefined, heavy: false,
  poses: [{ f: 0, arms: dir === 'up' ? [160, 0, 150, 60] : [90, 0, 60, 100], lean: 0 }, { f: 6, arms: dir === 'up' ? [172, 0, 120, 130] : [94, 0, 20, 140], lean: dir === 'up' ? -10 : -4 }, { f: 8, arms: dir === 'up' ? [172, 0, 160, 20] : [94, 0, 84, 20], lean: 0 }, { f: 19, arms: [60, 60, -20, 40], lean: 0 }] });
const tagged = (o, tag) => { for (const k in o) o[k].tool = tag; return o; };
export const ITEM_TOOLS = {
  // The bat: a home-run swing that takes its time.
  bat: { weapon: { len: 56, grip: 0.12, rest: 40, style: 'bat' }, moves: tagged({ jab: swing(6, 3, 12, 8, 24, 60, 361), jab2: swing(6, 3, 12, 8, 24, 60, 361), ftilt: swing(8, 3, 14, 12, 26, 84, 361), dashatk: swing(9, 4, 18, 12, 40, 66, 50), fsmash: smash(8, 32, 4, 26, 30, 50, 90, { angle: 42 }) }, 'bat') },
  // The neon tube: longer the harder it swings (`len` = the weapon's length factor during the move).
  neon: { weapon: { len: 50, grip: 0.06, rest: 42, style: 'neon' }, moves: tagged({ jab: swing(4, 3, 9, 9, 16, 62, 361), jab2: swing(4, 3, 9, 9, 16, 62, 361), ftilt: swing(7, 4, 12, 13, 16, 90, 361, { len: 1.2 }), dashatk: swing(8, 4, 16, 13, 34, 66, 48, { len: 1.2 }), fsmash: smash(5, 12, 4, 22, 22, 28, 88, { len: 1.5 }) }, 'neon') },
  // The paper fan: nothing is faster, nothing is weaker, and shields hate it.
  fan: { weapon: { len: 24, grip: 0.1, rest: 40, style: 'fan' }, moves: tagged(Object.fromEntries(['jab', 'jab2', 'ftilt', 'dashatk', 'fsmash'].map(k => [k, swing(2, 2, 5, 2, 10, 30, 361, { shield: 6, chargeFrame: k === 'fsmash' ? 1 : undefined })])), 'fan') },
  sling: { weapon: { len: 14, grip: 0, rest: 30, style: 'sling' }, moves: tagged(Object.assign(Object.fromEntries(['jab', 'jab2', 'ftilt', 'dtilt', 'dashatk', 'nair', 'fair', 'fsmash', 'dsmash', 'dair'].map(k => [k, shot('fwd')])), { utilt: shot('up'), uair: shot('up'), usmash: shot('up'), bair: shot('back') }), 'sling') },
};
const GRIP = { guard: [52, 40, -20, 40] };   // how a tool is held at rest
for (const k in ITEM_TOOLS) OVERRIDES['tool:' + k] = { moves: ITEM_TOOLS[k].moves, stats: Object.assign({ weapon: ITEM_TOOLS[k].weapon, grabReach: 0 }, GRIP) };
for (const k in ITEM_SIZE) OVERRIDES['size:' + k] = { stats: ITEM_SIZE[k].stats, mul: ITEM_SIZE[k].mul };
export const PEBBLE = { vx: 13, vy: -2.6, up: [2.5, -14], g: 0.34, life: 90, r: 5, dmg: 3, bkb: 14, kbg: 20 };   // a slingshot's shot: an arc, not a line
export const FAN_LIMIT = 4;   // blocked fan hits in a row before the shield throws the attacker back
