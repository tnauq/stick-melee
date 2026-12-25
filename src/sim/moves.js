// What a fighter does: starting a move, the actions (rolls, grabs, ledges, landings) step by step, and what a special may ask for.
import { Math } from './exact.js';
import { ACTIONS } from '../data/actions.js';
import { AIR_RELEASE_VX, AIR_RELEASE_VY, CHARGE_BONUS, DASH_ATK_SPEED, LAND_CANCEL_SPEED, LEDGE_HANG_MAX, LEDGE_REGRAB_LOCK, PUMMEL_DMG, RELEASE_PUSH, RESPAWN_INVINCIBLE, ROLL_DIST, SHIELD_MAX, SLEEP_MASH } from '../data/const.js';
import { COPIES } from '../data/copies.js';
import { DARK_PAL, SPECIAL_COLOR } from '../data/fx.js';
import { GLOW, glowOf, hotOf } from '../data/glow.js';
import { ITEM_KINDS } from '../data/item-kinds.js';
import { AC_EARLY, AIR_LANDING_LAG, JAB_END, SLIDE_HIT } from '../data/moves.js';
import { letGadgetGo, shakePearl, useGadget } from './gadgets.js';
import { hitlagFrames } from './hit.js';
import { haveMove, ownMove } from './kit.js';
import { hardLanding, holed } from './living.js';
import { WOBBLE_MAX } from './rules.js';
import { SPECIAL_DEFAULT, SPECIALS } from './specials.js';
import { surfaceY } from './stage.js';
import { acting, actingTo, addOverride, allied, blastZone, cpuLv, cpuRand, currentStage, dropOverride, emit, foesOf, gameMode, isCpu, items, itemsTo, leadOf, matchFrames, mayHit, mulberry32, nearOf, partnerOf, platforms, platformsTo, players, projectiles, projectilesTo, rules, settings, slotOf, solo, stageBox, training } from './world.js';
import { atkData, circleHitsCapsule, hurtCapsule } from './body.js';
import { applyHit, carried, chainGrab, creditHit, endHitstun, hitSound, holdAt, isIntangible, ledgeSide, letGo, pushStale, queueHit, releaseGrab, squeeze, strike, struck, throwData } from './blows.js';
import { projHitter, spawnProjectile } from './shots.js';
import { fireSling, heldItem, itemBlast } from './things.js';
import { livingApi } from './ground.js';

export function ledgeNear(p, x, y, r) {   // M2-FTR-SHADE (exact name): the free ledge within r of a point, for a line that p threw = the place he would hang at, or null
  let best = null; platforms.forEach((m, bi) => { if (!m.main) return; for (const side of [-1, 1]) {
    const ex = side < 0 ? m.x : m.x + m.w, d = Math.hypot(ex - x, m.y - y); if (d >= r || (best && d >= best.d) || (p.x - ex) * side < -20 || (m.ledges && !m.ledges[side < 0 ? 0 : 1])) continue;
    if (p.noLedgeT > 0 || players.some(o => leadOf(o) !== leadOf(p) && o.ledge && (o.ledgeBody || 0) === bi && ledgeSide(o) === side)) continue; best = { d, x: ex + side * 12, y: m.y - 22 }; } });
  return best && { x: best.x, y: best.y };
}
export function startAttack(p, type, heavy = false, chargeMult = 1) {
  if (p.attackFrame > 0 || p.hitstun > 0 || p.shieldStun > 0 || p.jumpsquat > 0 || p.shielding || p.ledge || p.helpless || p.action) return; // commit through startup/recovery; no attacking out of shield
  if (p.airOnce && !p.onGround && (haveMove(p, type) || {}).oncePerAir) return;   // M2-FTR-GLITCH: once per trip off the ground (his up B leaves him free to act)

  p.attackType = type;
  if (p.stats && p.stats.moves) p.stats.moves[type] = (p.stats.moves[type] || 0) + 1;   // M3-STAT-01e: move use counts
  p.heavy = !!heavy && (haveMove(p, type) || {}).heavy !== false;   // M2-ENG-02: `heavy: false` = the move has no heavy version
  p.chargeMult = chargeMult; p.sp = null; p.variant = pickVariant(p, type);
  p.attackAir = !p.onGround;
  if (!p.onGround && p.s && p.s.djc && p.djRise && p.vy < 0) p.vy = 0;
  p.djRise = false;
  p.stepIn = !!(p.input && p.input.move && Math.sign(p.input.move) === p.facing);
  p.attackFrame = 1;
  p.hitThisMove = false; /* isolation */
  p.jabNext = false;   // M1-ATK-02a: a new move clears a pending jab-2 press
  p.staleHit = false;
  p.hitLog = {};
  endLedge(p);
  const B = specialOf(p); if (B && B.onStart) B.onStart(p, atkData(p), simApi);
}
function pickVariant(p, type) {   // M2-FTR-STICK: an angled tilt / smash: the stick (or C-stick) held forward and a little up or down at the press; the kit has `variants: { up, down }`
  const V = (haveMove(p, type) || {}).variants, i = p.input; if (!V || !(V.up || V.down) || !i) return null;
  const c = i.cstick, x = c ? c.x : i.stickX, y = c ? c.y : i.stickY; if (!(c || i.analog) || Math.abs(y) < 0.25 || Math.abs(y) > Math.abs(x) * 1.2) return null;
  return y < 0 ? (V.up ? 'up' : null) : V.down ? 'down' : null;
}
export function specialOf(p) { actingTo(p.fighter); const m = ownMove(p); return SPECIALS[(m && m.special) || SPECIAL_DEFAULT[p.attackType]] || null; }   // M2-ENG-02 (exact name): the behaviour of p's current move (src/sim/specials.js)
function gust(p, dx, dy, r, up, max) { foesOf(p).forEach(q => { if (!isIntangible(q) && !q.ledge && !(q.action && q.action.type === 'grabbed') && circleHitsCapsule(p.x + p.facing * dx, p.y + dy, r, hurtCapsule(q))) { q.vy = Math.max(-max, Math.min(q.vy, 2) - up); q.onGround = false; q.fastFalling = false; } }); }   // M2-FTR-GLITCH (exact name): wind: whoever is in the circle goes up, unhurt
function suck(p, reach, force) {   // M2-FTR-MIMIC (exact name): whoever is in front of him within reach is drawn towards him
  foesOf(p).forEach(q => { const d = (q.x - p.x) * p.facing; if (d < 8 || d > reach || Math.abs(q.y - p.y) > 58 || q.ledge || isIntangible(q) || (q.action && q.action.type === 'grabbed')) return; q.vx -= p.facing * force * (q.onGround ? 1 : 0.7); if (q.onGround && Math.abs(q.vx) < 1.4) q.x -= p.facing * 1.5; if (!q.onGround) q.vy += Math.sign(p.y - q.y) * 0.16; });
}
export function copyOf(p) { const q = p.overs && p.overs.find(e => e.id === 'copy'); return q ? q.use.slice(5) : null; }   // M2-FTR-MIMIC (exact name): whose neutral B he has
function copyFrom(p) {   // the one inside is swallowed: his neutral B is Mimic's until a hit of 30 or more, a taunt or a lost stock
  const v = carried(p); if (!v || !COPIES.includes(v.fighter)) return false; p.stored = null; p.storedCharge = 0; addOverride(p, { id: 'copy', use: 'copy:' + v.fighter, until: 'hard' }); return true;
}
function partnerNear(p, r) {   // M2-FTR-TWINS (exact name): the other half of the pair, if she is within r and could act now, else null
  const q = p.lead !== undefined ? players[p.lead] : partnerOf(p); return q && q.stocks > 0 && !(q.hitstun > 0) && !q.ledge && !q.grabInfo && !(q.action && /grabbed|respawn|asleep|frozen|buried|stunned|shieldbreak|knockdown/.test(q.action.type)) && Math.hypot(q.x - p.x, q.y - p.y) < r ? q : null;
}
function pullPartner(q, type, variant) {   // M2-FTR-TWINS (exact name): she drops whatever she was doing and is in this move with him
  endAttack(q); endShield(q); q.action = null; q.pending = null; q.helpless = false; q.jumpsquat = 0; q.late = null; q.crouching = false; startAttack(q, type); q.variant = variant;
}
export function letCopyGo(p) { dropOverride(p, 'copy'); p.stored = null; p.storedCharge = 0; emit('fx', 'star', p.x, p.y - 40, { dur: 18, r: 30 }); }   // (exact name) M2-FTR-MIMIC
function roll(p, n) { if (n === 9 && solo && solo.M.nines) return 8; return Math.floor(mulberry32((matchFrames + 1) * 7919 + p.id * 104729)() * n); }   // M2-FTR-SLICK (exact name): a die with n sides for a behaviour, 0 to n - 1. It hangs on the match's clock and the player alone, so replays and rollback throw the same
// The thirteen items of 2026-12-24 (owner decision 47): what they do is src/sim/gadgets.js, their numbers src/data/gadgets.js, their looks src/render/gadgets.js. This is what they may ask the game for.
export const gadgetApi = {
  emit, players: () => players, items: () => items, platforms: () => platforms, foes: p => foesOf(p), held: p => heldItem(p), floor: (s, x) => surfaceY(s, x), near: (x, y, r, q) => circleHitsCapsule(x, y, r, hurtCapsule(q)),
  free: q => q.stocks > 0 && !isIntangible(q) && !(q.action && /^(respawn|grabbed)$/.test(q.action.type)), hit(owner, q, H, x, y) { queueHit(projHitter({ owner, x, y, vx: q.x - x || 1 }), q, H.dmg, H.bkb, H.angle, H.kbg, H.effect ? { effect: H.effect, stun: H.stun } : {}); },
  blast: (x, y, owner, B) => itemBlast(x, y, owner, B), drop(it) { itemsTo(items.filter(o => o !== it)); }, shot: (p, o) => spawnProjectile(p, o), line(q) { platforms.push(q); }, stop: p => endAttack(p), wear(p, id, use) { if (use) addOverride(p, { id, use }); else dropOverride(p, id); },
  thin() { platformsTo(platforms.filter(q => !(q.ink <= 0))); players.forEach(p => { p.onPlat = -1; }); },
};
// M2-FTR-MORE: what the companions, traits and behaviours of the seventeen fighters of owner decision 47 may ask for on top (src/sim/crew.js).
const crewApi = Object.assign({}, gadgetApi, {
  shots: () => projectiles, body: i => players[i] || null, mf: () => matchFrames, zone: () => blastZone(), box: () => stageBox(), dim: p => p.hitstop > 0, over: (p, o) => addOverride(p, o), undo: (p, id) => dropOverride(p, id), holed: (s, x) => holed(s, x), team: (a, q) => allied(a, q.id), feet: p => p.y + 40, cpu: p => isCpu(p),
  // Gust's wind: is v in the triangle between her hand, the kite and the ground under it?
  inWind(p, q, v) { const ax = p.x, ay = p.y - 24, bx = q.x + p.facing * 24, by = q.y - 10, cx = bx, cy = p.y + 46, f = (x0, y0, x1, y1) => (x1 - x0) * (v.y - 12 - y0) - (y1 - y0) * (v.x - x0), s0 = f(ax, ay, bx, by), s1 = f(bx, by, cx, cy), s2 = f(cx, cy, ax, ay); return (s0 >= 0 && s1 >= 0 && s2 >= 0) || (s0 <= 0 && s1 <= 0 && s2 <= 0); },
  gone(q) { projectilesTo(projectiles.filter(o => o !== q)); }, crew: (p, kind) => projectiles.find(q => q.crew && q.owner === p.id && q.kind === kind) || null,
  // H = { dmg, bkb, kbg, angle, electric, effect, stun, setKB, quiet (damage only) }; (x, y) = where it comes from, dir = which way it sends you (else away from x)
  strike(owner, q, H, x, y, dir) { queueHit(projHitter({ owner, x: dir ? q.x - dir * 8 : x, y, vx: dir || q.x - x || 1 }), q, H.dmg, H.bkb || 0, H.angle === undefined ? 361 : H.angle, H.kbg === undefined ? 100 : H.kbg, Object.assign({ electric: !!H.electric }, H.effect ? { effect: H.effect, stun: H.stun } : null, H.quiet ? { noFlinch: true } : null, H.setKB ? { setKB: H.setKB } : null)); },
  // Whose swing has just met this thing: { p, dmg, dir, type } or null, once per swing.
  blow(q, r, tag = q.kind) {
    for (const p of players) {
      if (p.id === q.owner || p.stocks <= 0 || allied(q.owner, p.id) || !p.hitSnap) continue; const H = p.hitSnap, key = H.grp + ':' + tag + q.owner; if (p.hitLog && p.hitLog[key]) continue; const i = H.list.findIndex((h, j) => !H.ahs[j].grab && Math.hypot(h.x - q.x, h.y - q.y) < h.r + r); if (i < 0) continue;
      const d = H.ahs[i].dmg; p.hitLog = Object.assign(p.hitLog || {}, { [key]: true }); p.hitstop = Math.max(p.hitstop || 0, Math.min(7, hitlagFrames(d))); emit('fx', 'star', q.x, q.y, { r: Math.min(26, 10 + d) }); emit('sfx', 'hit', d, false, hitSound(p, H.ahs[i])); return { p, dmg: d, dir: Math.sign(q.x - p.x) || p.facing, type: H.type };
    } return null;
  },
});
export const simApi = { gadget: (p, f, m) => useGadget(p, f, m, gadgetApi), gadgetEnd: p => letGadgetGo(p, gadgetApi), emit, spawnProjectile, startAction, endAttack, fireSling, carry: holdAt, squeeze, letGo, roll, gust, ledgeNear, suck, copy: copyFrom, partner: partnerNear, pull: pullPartner, body: i => players[i] || null, mine: (p, kind) => projectiles.find(q => q.owner === p.id && q.kind === kind) || null, sparks: ['#ffb13d', '#fff3b0', '#ff7a45'], get pink() { return glowOf(acting); }, get hot() { return hotOf(glowOf(acting)); }, dark: '#9a5cff', darkPal: DARK_PAL, get G() { return crewApi; } };   // what a behaviour may call
// Melee mapping. kind: 'A' (normals) or 'B' (specials). Returns [type, heavyFlag].
export function chargeStoreStart(p, type) {   // M2-MECH-04a (exact name): after startAttack: a charge-storing special fires a stored charge, else (on the ground) charges from its chargeFrame
  const d = p.attackType === type ? atkData(p) : null, C = d && d.charge;
  if (!C || !C.store) return;
  if ((p.storedCharge || 0) > 0) { p.chargeMult = 1 + CHARGE_BONUS * Math.min(p.storedCharge, C.max) / C.max; p.attackFrame = d.chargeFrame; p.storedCharge = 0; }
  else if (p.onGround) p.chargeStore = true;
}
export function endAttack(p) { if (p.attackType) { const B = specialOf(p); if (B && B.onEnd) B.onEnd(p, simApi); } p.sp = null; p.variant = null; p.chargeStore = false; p.attackFrame = 0; p.attackType = null; p.attackAir = false; p.heavy = false; p.chargeMult = 1; p.smashHold = false; p.bRevT = 0; }   // M1-ENG-02c: the attack family's exit (exact name)
export function atkRoute(p, inp, kind, heavy) { return chooseAttack(p, inp, kind, heavy); }
export function runs(p) { return Math.abs(p.vx) > Math.min(DASH_ATK_SPEED, p.s.dash * 0.75); }   // (exact name) fast enough for a dash attack; Brick runs at 5.7, so the fixed 6.5 kept him from ever doing one
function chooseAttack(p, inp, kind, heavy) {
  const mx = inp.move;
  const side = mx !== 0 && !inp.up && !inp.down;
  if (kind === 'B') {
    const L = (p.pending && p.pending.lock) || { up: inp.up, down: inp.down, move: mx };   // M1-ATK-12: press-frame direction
    if (L.up) return ['uspecial', heavy];
    if (L.down) return ['dspecial', heavy];
    if (L.move) { p.facing = Math.sign(L.move); return ['sspecial', heavy]; } // side-B can turn you around
    return ['nspecial', heavy];
  }
  if (!p.onGround) {
    if (mx && Math.sign(mx) !== p.facing && !inp.up && !inp.down) return ['bair', heavy];
    if (inp.down) return ['dair', heavy];
    if (inp.up) return ['uair', heavy];
    return [mx ? 'fair' : 'nair', heavy];
  }
  if (p.pending && p.pending.jcUp) return ['usmash', false];   // M1-ATK-03: up + A during jumpsquat = JC up-smash
  const fwd = inp.analog && mx && Math.abs(inp.stickY) <= Math.abs(inp.stickX) * 1.2, up = inp.up && !fwd, down = inp.down && !fwd;   // M2-FTR-STICK: a stick within 50 degrees of level is forward (Melee); its height angles the move
  if (heavy) {                         // smashes
    if (up) return ['usmash', false];
    if (down) return ['dsmash', false];
    if (mx) p.facing = Math.sign(mx);
    return ['fsmash', false];
  }
  if (p.pending && p.pending.flick) {
    if (up) return ['usmash', false];
    if (down) return ['dsmash', false];
    if (mx) { p.facing = Math.sign(mx); return ['fsmash', false]; }
  }
  if (runs(p) || (p.pending && p.pending.dash)) return ['dashatk', false];
  if (up) return ['utilt', false];
  if (down) return ['dtilt', false];
  if (mx) return ['ftilt', false];
  return ['jab', false];
}
export function jabEnd(p) { return p.s.jabEnd || JAB_END[p.fighter]; }   // M2-ENG-02: the kit names its jab finisher; JAB_END holds the first three
function airJumpVel(p) {   // M1-MOV-13: s.airJumpHeights[i] = rise (units) of the i-th air jump; fighters without it keep s.dj
  const h = p.s.airJumpHeights;
  if (!h || !h.length) return p.s.dj;
  const i = Math.max(0, Math.min(h.length - 1, p.s.airJumps - p.jumps)), g = p.s.gravity;
  return -(g / 2 + Math.sqrt(g * g / 4 + 2 * g * h[i]));   // rise exactly h under the sim's "vy += g, then y += vy"
}
export function featherJump(p) { const h = heldItem(p); if (!h || !(ITEM_KINDS[h.type] || {}).jumps || !(h.n > 0) || p.helpless || p.hitstun > 0) return false; h.n--; p.jumps = 1; if (h.n <= 0) itemsTo(items.filter(o => o !== h)); emit('fx', 'ring', p.x, p.y + 30, { dur: 12, color: '#fff', r: 26 }); return true; }   // (exact name) M2-ITM-16: one of the held feather's jumps, once the fighter's own are gone
export function airJump(p) { p.djRise = true; emit('sfx', 'jump', p.fighter, true); p.vy = airJumpVel(p); p.jumps--; p.fastFalling = false; }
export function wallJump(p) {
  emit('sfx', 'jump', p.fighter, true); p.vy = p.s.dj; p.vx = p.wallDir * 7; p.kbVx = 0; p.facing = p.wallDir;
  p.wallJumped = true; p.wallT = 0; p.fastFalling = false;
}
export function actionData(p, type) { return Object.assign({}, ACTIONS[type], p.s && p.s.actions && p.s.actions[type]); }
export function endShield(p) { p.shielding = false; p.shieldStun = 0; }   // M1-ENG-02d: the defense family's exit (exact name); powershieldT is the ring's fade timer and runs out by itself
export function startAction(p, type, opts = {}) {
  if (p.pearls && /^(roll|spotdodge|airdodge)/.test(type)) shakePearl(p, gadgetApi);   // a dodge shakes one off
  p.action = Object.assign({ type, t: 0, dur: actionData(p, type).dur }, opts);
  p.pending = null; endShield(p); endAttack(p); p.jumpsquat = 0; p.dashT = 0; p.running = false;
}
// Advance a player's action by one frame. Returns true if the action fully controls position (skip physics).
export function stepAction(p) {
  const a = p.action; a.t++;
  const main = platforms[0];
  let skipPhysics = false;
  switch (a.type) {
    case 'roll': case 'techroll': {
      const spd = a.type === 'roll' ? ROLL_DIST / (a.dur - 6) : 3.2;
      const moving = a.t >= 3 && a.t <= a.dur - 4;
      p.vx = moving ? a.dir * spd : 0;
      // rolls stop at the stage edge
      const rb = platforms[p.onPlat]; if (p.onGround && rb && rb.main && (p.x + p.vx < rb.x + 6 || p.x + p.vx > rb.x + rb.w - 6)) p.vx = 0;   // M2-STG-08e: the solid body it stands on (p.onPlat)
      if (a.t >= a.dur && a.type === 'roll') p.facing = -a.dir;
      break;
    }
    case 'walltech': case 'ceiltech': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; break;
    case 'buried': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; skipPhysics = true; break;   // M1-HIT-04d: no movement at all
    case 'respawn': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; p.invincible = RESPAWN_INVINCIBLE; skipPhysics = true; break;   // M1-HIT-08: frozen on the platform; a CPU leaves after 20 frames (estimate)
    case 'spotdodge': case 'tech': case 'getup': case 'release': case 'knockdown': case 'asleep': case 'stunned': p.vx *= 0.5; break;
    case 'getupattack': {   // M1-DEF-06b: one hit on an opponent within 60 units on either side during hitWin
      p.vx *= 0.5;
      const hw = actionData(p, 'getupattack').hitWin;
      if (a.t >= hw[0] && a.t <= hw[1]) nearOf(p).forEach(op => { if (!struck(a, op) && !isIntangible(op) && Math.abs(op.x - p.x) < 60 && Math.abs(op.y - p.y) < 45) { queueHit(p, op, 6, 80, 361, 50); strike(a, op); } });
      break;
    }
    case 'runturn':
      if (!p.onGround) { p.action = null; break; }   // slid off the edge: the turnaround ends, the player falls
      if (a.t >= a.dur) { p.facing = a.dir; if (p.input && p.input.dash && Math.sign(p.input.move) === a.dir) p.running = true; }
      break;
    case 'runbrake':
      if (!p.onGround) { p.action = null; break; }
      p.vx *= p.s.traction ? 0.96 : 0.71;   // skid residual polish (M1 residual)
      if (a.t >= a.dur) p.action = null;
      // early cancel on jump/attack/special or strong stick
      if (p.input && (p.input.jump || p.input.attack || p.input.special || Math.abs(p.input.move || 0) > 0.65)) p.action = null;
      break;
    case 'slide': {
      // Feet-first slide: hits low in front and pops the opponent straight up.
      if (a.t >= 3 && a.t <= 18) nearOf(p).forEach(op => {
        const fwd = (op.x - p.x) * p.facing;
        if (!struck(a, op) && !isIntangible(op) && !op.ledge && !(op.action && op.action.type === 'grabbed') &&
            fwd > -10 && fwd < 58 && Math.abs(op.y - p.y) < 40) {
          queueHit(p, op, SLIDE_HIT.dmg, SLIDE_HIT.bkb, SLIDE_HIT.angle, SLIDE_HIT.kbg);
          strike(a, op);
          p.vx *= 0.4;   // the slide stops short on contact
        }
      });
      break;
    }
    case 'airdodge':
      if (a.t <= 20 && a.mag > 0) { p.vx = a.vx; p.vy = a.vy; a.vx *= 0.9; a.vy *= 0.9; p.noGrav = true; }
      break;
    case 'shieldbreak':
      if (p.onGround) p.vx *= 0.5;
      break;
    case 'grab': case 'dashgrab': {
      const isDash = a.type === 'dashgrab';
      p.vx *= isDash ? 0.85 : p.s.traction ? 0.92 : 0.5;
      const CG = actionData(p, a.type).chain, winLo = CG ? CG[0] : isDash ? 11 : 7, winHi = CG ? CG[1] : isDash ? 12 : 8, reach = CG ? chainGrab(p) : (isDash ? 64 : 54) + (p.s.grabReach || 0);   // M2-FTR-BLADE: grabReach = extra reach of the kit; M2-FTR-HOOK: chain = [first, last update, reach] of a grab that is thrown
      if (a.t >= winLo && a.t <= winHi && !p.grabInfo) {
        const op = nearOf(p).find(q => !q.ledge && !isIntangible(q) && !(q.invincible > 0) && !(q.action && /^(grabbed|hold|pummel|throw)$/.test(q.action.type)) &&
            Math.sign(q.x - p.x) === p.facing && Math.abs(q.x - p.x) < reach && Math.abs(q.y - p.y) < 40);   // M3-ENG-01: the nearest one in reach
        if (op) {
          p.grabInfo = { victim: op.id, timer: Math.round(76 + op.hp * 1.6) }; if (CG) p.grabInfo.far = Math.abs(op.x - p.x);
          emit('sfx', 'grab');
          startAction(p, 'hold');
          startAction(op, 'grabbed', { by: p.id });
          op.hitstun = 0; op.tumble = false; op.vx = 0; op.vy = 0; op.kbVx = 0; op.kbVy = 0; op.facing = -p.facing; op.helpless = false; op.fastFalling = false;
          p.vx = 0;
        }
      }
      break;
    }
    case 'hold': case 'pummel': case 'throw': {
      const g = p.grabInfo; p.vx = 0;
      if (!g) { if (a.type !== 'throw') p.action = null; else if (a.kind === 'bthrow' && a.t >= a.dur) p.facing = -p.facing; break; }   // M1-ATK-06: a bthrow turns the thrower when the throw action ends (estimate)
      const v = players[g.victim];
      let off = 30, oy = 0; if (g.far > 30 && a.type === 'hold') { g.far = Math.max(30, g.far - 14); off = g.far; }   // M2-FTR-HOOK: reeled in
      if (a.type === 'throw') {
        const T = throwData(p, a.kind);
        if (a.kind === 'bthrow') off = a.t < 4 ? 30 - a.t * 15 : -30;
        if (a.kind === 'uthrow') { off = 10; oy = -Math.min(a.t, 6) * 8; }
        if (a.kind === 'dthrow') { off = 26; oy = 10; }
        if (a.t === T.release && T.into) { p.action = null; startAttack(p, T.into); g.timer = Math.round(((ownMove(p) || {}).hold || 100) + v.hp * 1.1); break; }   // M2-FTR-GOLEM: this throw goes on as a move with the victim in hand
        if (a.t === T.release) {
          v.x = p.x + p.facing * off; v.y = p.y + oy;
          p.grabInfo = null; v.action = null;
          emit('sfx', 'throw');
          applyHit(p, v, T.dmg, T.bkb, T.angle, T.kbg, { move: a.kind });
          if (players.length > 2) v.thrown = { by: p.id, dmg: T.dmg * 0.5, t: 10, hit: [] };   // M3-ENG-07
          break;
        }
      }
      v.x = p.x + p.facing * off; v.y = p.y + oy; v.vx = 0; v.vy = 0; v.onGround = p.onGround;
      if (a.type === 'pummel' && a.t === 6) { const hp0 = v.hp; g.knees = (g.knees || 0) + 1; if (!rules.wobble && p.s.partner && g.knees >= WOBBLE_MAX) { g.timer = 1; g.hurt = 0; g.over = true; } v.hp = Math.min(999, v.hp + PUMMEL_DMG); creditHit(p, v, v.hp - hp0); pushStale(p, 'pummel'); v.hitstop = hitlagFrames(PUMMEL_DMG); p.hitstop = hitlagFrames(PUMMEL_DMG); emit('hudshake', v.id, 6); emit('particles', v.x, v.y - 30, 4, p.facing); emit('blood', v.x, v.y - 30, 3, p.facing, -0.5, 2); emit('sfx', 'hit', PUMMEL_DMG, false); }
      if (a.type !== 'throw') {
        if (g.hurt > 0) g.hurt--; else g.timer--;
            if (g.timer <= 0) { const v = players[g.victim], air = a.type !== 'pummel' && !!(v.input && (v.input.jump || v.input.up)); releaseGrab(p, false); startAction(p, 'release'); startAction(v, air ? 'airrelease' : 'release');
              p.vx = -p.facing * RELEASE_PUSH; v.vx = p.facing * (air ? AIR_RELEASE_VX : RELEASE_PUSH); v.facing = -p.facing;
              if (air) { v.vy = AIR_RELEASE_VY; v.onGround = false; } }   // M1-GRAB-01b: jump / up held by the victim = air release (not while pummelled)
      }
      if (a.type === 'pummel' && a.t >= a.dur && p.grabInfo) { startAction(p, 'hold'); return false; }
      break;
    }
    case 'grabbed': {
      const h = players[a.by];
      if (!h.grabInfo || h.grabInfo.victim !== p.id) { p.action = null; return false; }
      skipPhysics = true;
      break;
    }
        case 'ledgejump': {
          if (a.y0 == null) { a.x0 = p.x; a.y0 = p.y; }
          const lb = platforms[p.ledgeBody || 0] || main; p.x = a.x0; p.y = a.y0 + (lb.y - 50 - a.y0) * Math.min(1, a.t / a.dur);   // M2-STG-08c: rises from the body it hung from
          p.vx = 0; p.vy = 0; p.onGround = false; skipPhysics = true;
          if (a.t >= a.dur) { p.vy = -15; p.jumps = p.s.airJumps; if (a.side) p.facing = -a.side; }
          break;
        }
    case 'ledgegetup': case 'ledgeroll': case 'ledgeattack': {
      const lb = platforms[p.ledgeBody || 0] || main, edgeX = a.side < 0 ? lb.x : lb.x + lb.w;   // M2-STG-08c
      const inward = -a.side, D = a.type === 'ledgeroll' ? 90 : 34;
      const xt = edgeX + inward * D, yt = lb.y - 40;
      const f = Math.min(1, a.t / a.dur), climb = Math.min(1, f * 2.2), move = Math.max(0, (f - 0.3) / 0.7);
      p.x = a.x0 + (xt - a.x0) * (move * move * (3 - 2 * move));
      p.y = a.y0 + (yt - a.y0) * climb;
      p.vx = 0; p.vy = 0; skipPhysics = true;
          const hw = a.hitWin || actionData(p, 'ledgeattack').hitWin;
          if (a.type === 'ledgeattack' && a.t >= hw[0] && a.t <= hw[1]) nearOf(p).forEach(op => {
            const dx = op.x - p.x;
            if (!struck(a, op) && !isIntangible(op) && Math.sign(dx) === inward && Math.abs(dx) < 70 && Math.abs(op.y - p.y) < 45) { queueHit(p, op, 8, 0, 361, 100, { setKB: 90 }); strike(a, op); }
          });
      if (a.t >= a.dur) { p.x = xt; p.y = yt; p.onGround = true; p.jumps = 1 + p.s.airJumps; p.facing = inward; }
      break;
    }
  }
  if (p.action === a && a.t >= a.dur) {
    p.action = null;
    if (a.type === 'airdodge' && !p.onGround) p.helpless = true;
    if (a.type === 'knockdown') startAction(p, 'getup');
    if (a.type === 'shieldbreak') p.shieldHP = SHIELD_MAX * 0.5;
  }
  return skipPhysics;
}
export function onLand(p, was) {
  hardLanding(currentStage, p, was.vy, livingApi);
  p.djRise = false;
  p.ledgeInvUsed = false;
  if (p.action && /grabbed|hold|pummel|throw|ledge/.test(p.action.type)) return;
  if (was.tumble && slotOf(p).idle) { p.hitstun = 0; p.vx *= 0.3; startAction(p, 'knockdown'); emit('shake', 3); return; }   // it never techs
  if (was.tumble) {
    const fastApproach = p.cpu && p.cpu.delay && p.cpu.delay.length && Math.abs((p.cpu.delay[0].x || 0) - p.x) < 80;
    const cpuTech = isCpu(p) && cpuRand(p) < cpuLv(p).tech * (p.cpu && p.cpu.frames > (cpuLv(p).reactFrames || 20) ? 1 : 0.6) * (fastApproach ? 1.3 : 1);
        const tt = gameMode === 'training' && isCpu(p) ? training.tech : 'cpu';   // M1-CPU-10a: the training Tech option replaces the roll
        if (tt !== 'cpu') {
          p.hitstun = 0; p.techT = 0;
          if (tt === 'none') { p.vx *= 0.3; startAction(p, 'knockdown'); emit('shake', 3); return; }
          const d = tt === 'left' ? -1 : tt === 'right' ? 1 : 0;
          if (d) startAction(p, 'techroll', { dir: d }); else startAction(p, 'tech');
          emit('sfx', 'tech'); emit('fx', 'ring', p.x, p.y + 30, { dur: 10, color: '#fff', r: 12 });
          return;
        }
        if (p.stats) p.stats.techTry++;   // M3-STAT-01d: a tumble landing (the training Tech option returned above)
        if (p.techT > 0 || cpuTech) {
          if (p.stats) p.stats.techOk++;   // M3-STAT-01d: teched (tech or tech roll)
      const human = !isCpu(p);   // in 2-player versus P2 tech-rolls with its own stick
      const dir = human ? Math.sign((p.input && p.input.move) || 0) : (cpuTech ? [-1, 0, 1][Math.floor(cpuRand(p) * 3)] : 0);
      p.hitstun = 0; p.techT = 0;
      if (dir) startAction(p, 'techroll', { dir }); else startAction(p, 'tech');
      emit('sfx', 'tech');
      emit('fx', 'ring', p.x, p.y + 30, { dur: 10, color: '#fff', r: 12 });   // M4-DET-02b
    } else {
      p.hitstun = 0; p.vx *= 0.3;
      startAction(p, 'knockdown');
      emit('shake', 3);   // M4-DET-02a
    }
    return;
  }
  if (p.hitstun > 0 && was.kbSpeed > LAND_CANCEL_SPEED) endHitstun(p);   // M1-ENG-02e: a fast landing ends a non-tumble hitstun (Melee); slower, it carries over
  if (p.attackFrame > 0) { const B = specialOf(p); if (B && B.onLand && B.onLand(p, atkData(p), simApi)) return; }   // M2-ENG-02
  if (p.attackFrame > 0 && p.attackAir && AIR_LANDING_LAG[p.attackType] !== undefined) {
    const acEarly = AC_EARLY[p.attackType], acLate = atkData(p).autocancel;   // M1-ATK-04: autocancel windows (aerials only)
    if (acEarly && (p.attackFrame <= acEarly || (acLate && p.attackFrame >= acLate))) { startAction(p, 'landing', { dur: 4 }); emit('sfx', 'land'); return; }
    let lag = (atkData(p).landingLag !== undefined ? atkData(p).landingLag : AIR_LANDING_LAG[p.attackType]) + (p.heavy ? 6 : 0);
    const stomp = p.attackType === 'dspecial', shockR = stomp ? (atkData(p).shockR || 70) : 70;   // read before startAction clears attackType
    const LH = atkData(p).landingHit;   // M2-MECH-03a (exact field name): the aerial's landing hitbox, read before startAction clears attackType
    if (p.stats) p.stats.lcTry++;   // M3-STAT-01c: an aerial landing with landing lag
    if (gameMode === 'training' && !isCpu(p)) training.lc.total++;
    const noL = atkData(p).noLCancel;   // M2-FTR-GLITCH: an aerial that no button shortens
    if (p.lcancelT > 0 && !noL) { lag = Math.ceil(lag / 2); p.flash = 6; p.lcancels = (p.lcancels || 0) + 1; if (p.stats) p.stats.lcOk++; if (gameMode === 'training' && !isCpu(p)) training.lc.ok++; emit('sfx', 'lcancel'); }
    else if (settings.autoLCancel && !noL && !isCpu(p)) lag = Math.ceil(lag / 2);   // M3-A11Y-04b: assisted, no flash / sound / count; Competitive turns it off (M3-RULE-01)
    startAction(p, 'landing', { dur: lag });
    if (stomp) emit('fx', 'shock', p.x, p.y + 40, { dur: 16, color: GLOW[p.fighter] || SPECIAL_COLOR, r: shockR });
    if (LH) players.forEach(op => { if (op !== p && op.stocks > 0 && mayHit(p.id, op) && !isIntangible(op) && !(op.action && op.action.type === 'grabbed') && circleHitsCapsule(p.x, p.y + 30, LH.r, hurtCapsule(op))) queueHit(p, op, LH.dmg, LH.bkb, LH.angle, LH.kbg); });   // M2-MECH-03a: one hit on landing, applied in this update's hit pass
    return;
  }
  if (was.airdodge) { startAction(p, 'landing', { dur: 10, slide: true }); return; } // wavedash
  if (was.helpless) { startAction(p, 'landing', { dur: 10 }); return; }
  if (!p.action && p.attackFrame === 0 && p.hitstun === 0) startAction(p, 'landing', { dur: 4 });   // M1-ENG-02e: no landing action under a carried-over hitstun
  emit('sfx', 'land', p.fighter);
}
// Ledge hang: options after 6 frames. Returns true if the player left the ledge this frame.
// Melee rules: auto-drop after LEDGE_HANG_MAX frames; at 100%+ the getup/roll/attack take LEDGE_SLOW_EXTRA more frames (same intangibility).
export function endLedge(p) { p.ledge = false; p.ledgeT = 0; }   // M1-ENG-02f: the ledge family's exit (exact name); keeps the ledge intangibility and ledgeGrabs
export function ledgeOptions(p) {
  const inp = p.input || {};
  const side = ledgeSide(p), toward = -side;
  let opt = null;
  if (p.ledgeT >= LEDGE_HANG_MAX) opt = 'drop';
  else if (p.ledgeT >= 6) {
    if (inp.jumpPressed) opt = 'jump';
    else if (inp.attackPressed || inp.specialPressed) opt = 'attack';
    else if (inp.shieldPressed) opt = 'roll';
    else if (inp.move * toward > 0.3) opt = 'getup';
    else if (inp.move * side > 0.3 || inp.down) opt = 'drop';
  }
  if (!opt) return false;
  const hang = p.ledgeT; endLedge(p); p.fastFalling = false;   // M1-ENG-02f
  if (opt === 'jump') { startAction(p, 'ledgejump', { side, x0: p.x, y0: p.y, dur: p.hp >= 100 ? 20 : 15 }); p.facing = toward; }
  else if (opt === 'drop') { p.vy = 2; p.jumps = p.s.airJumps; p.noLedgeT = hang >= LEDGE_HANG_MAX ? 30 : LEDGE_REGRAB_LOCK; }
  else {
    const type = opt === 'getup' ? 'ledgegetup' : opt === 'roll' ? 'ledgeroll' : 'ledgeattack';
    const d = actionData(p, type), b = p.hp >= 100 && d.slow ? d.slow : d;
    startAction(p, type, { side, x0: p.x, y0: p.y, dur: b.dur, inv: b.inv, hitWin: b.hitWin });
    p.facing = toward;
  }
  return true;
}
// Inputs that matter during an action. Returns true if the action consumed the frame.
export function actionInput(p, inp) {
  const a = p.action;
  if (a.type === 'runturn' && inp.jumpPressed && p.onGround) { p.facing = a.dir; p.action = null; p.jumpsquat = 2; return; }   // M1-MOV-11a: 2 = what a standing jump reaches on its press update
  if (a.type === 'shieldrelease' && inp.jumpPressed && p.onGround) { p.action = null; p.jumpsquat = 2; return; }
  if ((a.type === 'runbrake' || a.type === 'slide') && inp.jumpPressed && p.onGround) { p.action = null; p.jumpsquat = 2; return; }
  if (a.type === 'taunt') { const H = actionData(p, 'taunt').hit; if (H && a.t === H.f) foesOf(p).forEach(q => { if (q.stocks > 0 && !isIntangible(q) && circleHitsCapsule(p.x + p.facing * H.dx, p.y + H.dy, H.r, hurtCapsule(q))) queueHit(p, q, H.dmg, H.bkb, H.angle, H.kbg, { move: 'taunt' }); }); }   // M2-FTR-SLICK: a taunt that touches (kit actions.taunt.hit)
  if (a.type === 'runbrake' && p.onGround && inp.shieldPressed) { p.action = null; p.shielding = true; return; }   // M1-MOV-02: shield out of run brake
  if (a.type === 'runbrake' && p.onGround && inp.grabPressed) { startAction(p, 'grab'); return; }   // M1-MOV-02: standing grab out of run brake
  if (a.type === 'runbrake' && p.onGround && ((inp.attackPressed && inp.up) || (inp.cstick && inp.cstick.y < 0 && -inp.cstick.y > Math.abs(inp.cstick.x)))) { p.action = null; startAttack(p, 'usmash', false); return; }   // M1-MOV-02b: up-smash out of run brake (uncharged)
  if (a.type === 'walltech' && inp.jumpPressed && p.s.wallJump && !p.wallJumped) { const m = platforms[0]; p.wallDir = a.dir || (p.x < m.x + m.w / 2 ? -1 : 1); p.action = null; p.intangible = 0; wallJump(p); return; }   // M2-STG-08e: away from the wall it teched on
  if (a.type === 'shieldbreak' && (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge)) a.dur -= 3;   // M0-DEF-01b: mash -3 frames per input
  if (a.type === 'grabbed') {
    const h = players[a.by];
    if (h.grabInfo && !(h.grabInfo.hurt > 0) && (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge)) { h.grabInfo.timer -= 6; p.struggleT = 6; }
  } else if (a.type === 'hold' && a.t >= 6) {
    if (inp.attackPressed) startAction(p, 'pummel');
    else {
      let kind = null;
      if (inp.stickY < -0.5) kind = 'uthrow';
      else if (inp.stickY > 0.5) kind = 'dthrow';
      else if (Math.abs(inp.stickX) > 0.5) kind = Math.sign(inp.stickX) === p.facing ? 'fthrow' : 'bthrow';
      if (kind) startAction(p, 'throw', { kind });
    }
  } else if (a.type === 'asleep' || a.type === 'stunned') {   // M1-HIT-04a/b: mashing wakes sooner (the same inputs as a grab struggle)
    if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge) a.t += SLEEP_MASH;
  } else if (a.type === 'frozen') {   // M1-HIT-04c: mashing breaks the ice sooner (the same inputs as a grab struggle)
    if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge) a.t += SLEEP_MASH;
  } else if (a.type === 'buried') {   // M1-HIT-04d: mashing digs out sooner
    if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge) a.t += SLEEP_MASH;
  } else if (a.type === 'knockdown' && a.t >= 10) {
    if (Math.abs(inp.stickX || 0) >= 0.6) startAction(p, 'techroll', { dir: Math.sign(inp.stickX) });   // M1-DEF-06a: getup roll toward the held stick (estimate: tech-roll data, GDD deviations)
    else if (inp.attackPressed || inp.specialPressed) startAction(p, 'getupattack');   // M1-DEF-06b
    else if (inp.jumpPressed || inp.shieldPressed || inp.up) startAction(p, 'getup');
  }
  return true;
}
