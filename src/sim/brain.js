// The CPU: what it sees, what it wants, which move it picks; and the second body of the Twins.
import { Math } from './exact.js';
import { attacks } from '../data/attacks.js';
import { BODY_HALF_W, HEAVY_HOLD, KB_DECAY, LEDGE_INV, PARTNER_DELAY, PARTNER_FAR, PARTNER_NEAR } from '../data/const.js';
import { COMBO_DI_KB, CPU_EDGEAIR, CPU_LCANCEL, CPU_LPUNISH, CPU_OOS, CPU_TECHCHASE, CPU_WDOOS, EDGEAIR_T, EDGEAIR_X, LEDGE_COVER_X, LEDGE_PUNISH_X, OOS_GRAB_LEFT, OOS_GRAB_X, STUCK, TC_GAP } from '../data/cpu-dice.js';
import { CPU_AIR, CPU_COMBO, CPU_EYE, CPU_FETCH, CPU_GROUND, CPU_OUT, CPU_PRESS, CPU_READ, FETCH_X } from '../data/cpu-picks.js';
import { CPU_DD, CPU_DTCOMBO, CPU_HOG, DD_COOL, DD_MIN, DTC_HI, DTC_LO, DTC_RANGE, HOG_DRIFT } from '../data/cpu.js';
import { FIGHTERS } from '../data/fighters.js';
import { ITEM_KINDS } from '../data/item-kinds.js';
import { ITEM_TYPES } from '../data/items.js';
import { STAGES } from '../data/stages.js';
import { SHIELD_DROP_Y, STICK } from '../data/thresholds.js';
import { driftPath, firstHit, pickScore } from './cpu-picks.js';
import { meleeKB } from './hit.js';
import { haveMove, kitMove, ownMove } from './kit.js';
import { badGround } from './living.js';
import { leaksAt } from './stage.js';
import { actionable, allied, cpuBlankInput, cpuEnabled, cpuLevelNum, cpuLv, cpuRand, cpuRng, currentStage, foesOf, gameMode, items, mains, matchFrames, partnerOf, platforms, PLAYER_INIT, players, projectiles, rules, setFighter, thinking, thinkingTo, training } from './world.js';
import { activeHitboxes, atkData, hurtCapsule, moveBoxes, updateArms, updateLegs } from './body.js';
import { isIntangible, ledgeSide } from './blows.js';
import { heldItem, holdsTool } from './things.js';
import { actionData, copyOf, ledgeNear, runs } from './moves.js';
import { controlPlayer } from './control.js';
import { lavaTop, leakEvery, livingApi } from './ground.js';

function cpuOosGrab(c, t) {
  let left = 0;
  if (t.attackType) {
    const d = atkData(t);
    left = (d.startup || 0) + (d.active || 0) + (d.recovery || 0) - (t.attackFrame || 0);
  } else if (t.action && t.action.type === 'landing') {
    left = t.action.dur - t.action.t;
  }
  return left >= OOS_GRAB_LEFT && Math.abs(t.x - c.x) < OOS_GRAB_X && Math.abs(t.y - c.y) < 30 && c.facing === Math.sign(t.x - c.x) && cpuRand(c) < CPU_OOS[cpuLevelNum() - 1];
}
export function cpuTarget(c) {   // M3-ENG-01 (exact name): whom a CPU goes for in a line-up: the one it holds; the one it is hitting; else the nearest opponent, and it changes its mind only when its patience runs out or somebody else is twice as near
  if (c.grabInfo) return players[c.grabInfo.victim];
  const foes = foesOf(c); if (!foes.length) return players.find(q => q !== c);
  const far = q => Math.hypot(q.x - c.x, (q.y - c.y) * 1.3) + (q.action && q.action.type === 'respawn' ? 500 : isIntangible(q) || q.invincible > 0 ? 160 : 0) - (q.attackFrame > 0 && Math.abs(q.x - c.x) < 120 && Math.sign(c.x - q.x) === q.facing ? 90 : 0);
  const near = foes.reduce((a, b) => (far(b) < far(a) ? b : a)), cur = foes.find(q => q.id === c.aim);
  if (c.aimT > 0) c.aimT--;
  if (!cur || (near !== cur && !(cur.hitstun > 0 && cur.lastHitBy === c.id) && (!(c.aimT > 0) || far(near) < far(cur) * 0.5))) { c.aim = near.id; c.aimT = 50 + Math.floor(cpuRand(c) * 50); if (c.cpu) { c.cpu.delay = []; c.cpu.frames = 0; } }   // it needs its reaction time to read somebody new
  return players[c.aim];
}
function cpuStick(inp, x, y) { inp.stickX = x; inp.stickY = y; inp.move = Math.abs(x) > STICK.move ? x : 0; inp.dash = Math.abs(x) > STICK.smash; inp.up = y < -STICK.tilt; inp.down = y > STICK.tilt; }
// ---- The CPU's own moves (ROADMAP M2-CPU-*): it knows where every move of a kit hits, sees where both bodies are going and picks a move that connects ----
const CPU_REACH = {};   // read from the kits, once per fighter
function cpuReach(key) {   // (exact name): { move: [{ f, k, x, y, r, dmg, bkb, kbg, angle, shield }] } for a body at (0, 0) facing right, measured with the poses the game draws
  if (CPU_REACH[key]) return CPU_REACH[key]; const R = {};
  for (const mv of Object.keys(CPU_PRESS)) {
    const [type, va] = mv.split(':'), q = Object.assign(JSON.parse(PLAYER_INIT[0]), { x: 0, y: 0, vx: 0, vy: 0, facing: 1, onGround: !/air$/.test(mv), trail: [] }), L = R[mv] = []; setFighter(q, key);
    if (va) { if (!((kitMove(q.s, type) || {}).variants || {})[va]) continue; q.variant = va; }   // 'ftilt:up' = the angled version, if the kit has one
    for (let i = 0; i < 12; i++) { updateArms(q); updateLegs(q); }
    q.attackType = type; const m = atkData(q);
    for (let f = 1; f <= m.startup + m.active; f++) { q.attackFrame = f; updateArms(q); updateLegs(q); for (const h of activeHitboxes(q)) { const d = atkData(q, moveBoxes(q)[h.k]); L.push({ f, k: h.k, x: h.x, y: h.y, r: h.r, dmg: d.dmg, bkb: d.bkb, kbg: d.kbg, angle: d.angle, shield: d.shield }); } }
  }
  return CPU_REACH[key] = R;
}
function cpuBig(c, t, M, inp) {   // M2-CPU-OGRE (exact name): a kit's slowest and hardest blow (`big: { s, need, at, edge }`): walks up to somebody who cannot move for long enough (a broken shield, sleep) and lets go; on some of the opponent's trips off the stage it waits at the edge with it
  const B = c.s.cpu.big, spare = cpuStuck(t) - B.need, q = platforms[c.onPlat] || platforms[0], s = t.x < q.x + q.w / 2 ? -1 : 1, edge = s < 0 ? q.x : q.x + q.w, far = (t.x - edge) * s; let goal = null, face = c.facing, wait = false;
  if (!c.onGround || !actionable(c) || c.shielding || c.jumpsquat > 0 || t.stocks <= 0) return false;
  if (!t.onGround && far > 0) { const back = -(t.vx + t.kbVx) * s, eta = t.ledge ? 40 : back > 0.5 ? far / Math.max(3, back) : 99; if (M.big == null) M.big = cpuRand(c) < B.edge * cpuLevelNum() / 9; if (M.big && eta < 26) M.big = false; if (M.big && t.y < q.y + 260) { face = s; goal = edge - s * (34 + B.at); wait = eta > 72; if (Math.abs(goal - c.x) > 150) goal = null; } }
  else { M.big = null; if (spare > 0 && t.onGround && Math.abs(t.y - c.y) < 50) { face = Math.sign(t.x - c.x) || c.facing; goal = t.x - face * B.at; if (Math.abs(goal - c.x) > 14 + spare * c.s.walk * 0.6) goal = null; } }
  if (goal === null) return false; const off = goal - c.x;
  if (Math.abs(off) > 14) cpuStick(inp, Math.sign(off) * (Math.abs(off) > 130 ? 1 : 0.5), 0); else if (c.facing !== face) cpuStick(inp, face * 0.5, 0); else if (!wait) { cpuB(inp, B.s, face); M.big = M.big && false; }
  return true;
}
function cpuStuck(t) { const a = t.action; return a && STUCK.includes(a.type) ? Math.max(0, a.dur - a.t) : 0; }   // (exact name): updates until it can act again
function cpuFloor(q) { let y = null; for (const pl of platforms) if (q.x > pl.x && q.x < pl.x + pl.w && pl.y - 40 >= q.y - 2 && (y === null || pl.y - 40 < y)) y = pl.y - 40; return y; }   // the standing height under a body
function cpuTooDeep(c, ty, main) {   // M2-CPU-SHADE (exact name): beside the stage and falling fast: would he be out of reach of the edge by the time this move is over? (`deep`: how far below it he may be then, with a jump left and without; an attack right after a jump takes the jump back)
  const x = c.x + c.vx * 12, m = Object.assign({}, attacks[ty], kitMove(c.s, ty)); if (x > main.x && x < main.x + main.w) return false;
  let y = c.y, v = c.djCancel ? c.djCancel.vy : c.vy; for (let i = m.startup + m.active + m.recovery; i > 0; i--) { v = Math.min(c.fastFalling ? c.s.fastFall : c.s.maxFall, v + c.s.gravity); y += v; } return y > main.y + c.s.cpu.deep[c.jumps > 0 ? 0 : 1];
}
function cpuPick(c, t, only, sure, wait = 0) {   // (exact name): a move of c that will hit t as things are going: { mv, h } or null; `only` = the moves to look at, sure = it must also hit if t stops where it is, wait = pressed that many updates from now
  const s = c.s, R = cpuReach(c.fighter), K = s.cpu || {}, like = K.like || {}, air = !c.onGround, dir = Math.sign(t.x - c.x) || c.facing, main = cpuMain(c), hc = hurtCapsule(t), lv = cpuLevelNum();
  const me = driftPath({ x: c.x, y: c.y, vx: c.vx, vy: c.vy, kx: 0, ky: 0, g: s.gravity, max: c.fastFalling ? s.fastFall : s.maxFall, floor: cpuFloor(c), air, fr: runs(c) ? 0.95 : 0.84, decay: 0 }, 30).slice(wait);
  const foe = driftPath({ x: t.x, y: t.y, vx: t.vx, vy: t.vy, kx: t.kbVx, ky: t.kbVy, g: t.s.gravity, max: t.s.maxFall, floor: cpuFloor(t), air: !t.onGround && !t.ledge, fr: 0.95, decay: KB_DECAY }, 30).slice(wait);
  const still = sure ? foe.map(() => ({ x: t.x, y: t.y })) : null, cap = { x1: hc.x1 - t.x, y1: hc.y1 - t.y, x2: hc.x2 - t.x, y2: hc.y2 - t.y, r: hc.r }, v = { hp: t.hp, weight: t.s.weight, off: t.x < main.x - 10 || t.x > main.x + main.w + 10, hitstun: Math.max(t.hitstun || 0, cpuStuck(t)), stuck: cpuStuck(t), shield: !!t.shielding };
  const L = only || (air ? CPU_AIR : runs(c) ? ['dashatk'] : CPU_GROUND).concat(Object.keys((air ? K.likeAir : like) || {}).filter(k => /special$/.test(k))), C = []; let sum = 0;
  for (const mv of L) {
    const ty = mv.split(':')[0], lk = air && K.likeAir && K.likeAir[ty] !== undefined ? K.likeAir[ty] : like[ty], w = lk === undefined ? (/smash$/.test(ty) ? 0.28 : 1) : lk, only1 = K.sure && K.sure[ty]; if (air && K.deep && cpuTooDeep(c, ty, main)) continue; if (!w || (only1 && (lv < only1.lv || v.shield || isIntangible(t) || t.invincible > 0))) continue;
    const h = firstHit(R[mv], ty === 'fsmash' || ty === 'sspecial' ? dir : c.facing, me, foe, cap, air, only1 ? 9 : 4); if (!h || (still && !firstHit(R[mv], c.facing, me, still, cap, air, 0))) continue;
    if (only1 && meleeKB(t.hp + h.dmg, h.dmg, h.bkb, h.kbg, t.s.weight) < only1.kb * Math.sqrt(t.s.gravity / 0.72)) continue;   // a move that is only worth it when it takes the stock (Rest): kb = the knockback that KOs a Stick from the stage, others by their gravity
    const q = Math.pow(w * (sure && K.edge && K.edge[ty] || 1) * pickScore(h, v, (c.staleQueue || []).filter(k => k === ty).length), 1 + lv * 0.15); C.push({ mv, h, q }); sum += q;
  }
  if (!C.length) return null;
  let d = C.length > 1 ? cpuRand(c) * sum : 0; for (const o of C) { d -= o.q; if (d <= 0) return o; } return C[C.length - 1];
}
function cpuB(inp, k, dir) { cpuStick(inp, k === 's' ? dir : 0, k === 'u' ? -1 : k === 'd' ? 1 : 0); inp.specialPressed = true; }   // (exact name): B with the stick neutral ('n'), sideways, up or down
function cpuPress(c, inp, mv, dir) {   // (exact name): the stick and button of a move, for one update
  const [x, y, b] = CPU_PRESS[mv], d = /^(fsmash|sspecial)/.test(mv) ? dir : c.facing; if (b === 'c') { inp.cstick = { x: x * d, y }; return; }
  cpuStick(inp, x * d, y); if (b === 'a') inp.attackPressed = true; else inp.specialPressed = true;
}
function cpuWants(c, o) {   // (exact name) M2-ITM-18: is a free item worth the walk?
  const T = ITEM_TYPES[o.type], K = ITEM_KINDS[o.type] || {}; if (o.holder >= 0 || o.live || o.walk || K.critter || K.stuck || K.hang) return false;
  if (T.heal) return c.hp > 80 || (c.hp >= T.heal && Math.abs(o.x - c.x) < 70); if (T.size) return T.size === 'big' && !(c.overs || []).some(q => q.use === 'size:big'); return true;   // the espresso only helps somebody else
}
function cpuGadget(c, t, M, inp, tool, lv) {   // (exact name) a CPU with one of the thirteen in its hand: it uses it from a distance, throws it at whoever comes near, and does not carry it about for long; null = it is swung like any other tool
  const h = heldItem(c), ad = Math.abs(t.x - c.x), dy = Math.abs(t.y - c.y), dir = Math.sign(t.x - c.x) || 1, main = cpuMain(c), edge = dir > 0 ? main.x + main.w - t.x : t.x - main.x, looks = (c.x - t.x) * t.facing > 0; if (M.gad !== h.type) { M.gad = h.type; M.gadF = matchFrames; }
  if (tool === 'marker' && !c.onGround && h.n > 0 && (c.x < main.x - 6 || c.x > main.x + main.w + 6)) { if (c.vy < 3 || c.jumps > 0 || c.y < main.y - 40 || cpuRand(c) > 0.3) return false; cpuStick(inp, 0, 1); inp.attackPressed = true; return true; }   // ground under his own feet
  const [lo, hi, up, p] = { boba: [96, 430, 70, 0.06], camera: [200, 600, 200, looks ? 0.05 : 0], magnet: [120, 285, 60, 0.03], mega: [96, 250, 66, edge < 190 ? 0.06 : 0.03], rocket: [170, 900, 400, 0.03], marker: [150, 2000, 900, 0.005] }[tool] || []; if (lo === undefined) return null; if (!c.onGround && tool !== 'boba') return false;
  if (t.attackFrame > 0 && ad < 130 && dy < 90) return false;   // he strikes: that comes first
  if ((ad < lo && dy < 70) || matchFrames - M.gadF > 420) { if (c.facing !== dir && c.onGround) { cpuStick(inp, dir * 0.5, 0); return true; } if (cpuRand(c) < 0.07 * lv) { cpuStick(inp, dir, 0); inp.smashFlick = ad > 110; inp.grabPressed = true; } return true; }
  if (ad < lo || ad > hi || dy > up) return false; if (c.facing !== dir && c.onGround) { cpuStick(inp, dir * 0.5, 0); return true; } if (cpuRand(c) < p * lv) { inp.attackPressed = true; return true; } return false;
}
function cpuItem(c, t, M, inp) {   // (exact name) M2-ITM-18: what a CPU of level 3 and up does about items; writes only the input and its memory; true = this update is spent on it
  const lv = cpuLevelNum(); { const m = c.attackFrame > 0 ? ownMove(c) : null, dx = t.x - c.x, dy0 = t.y - 10 - c.y, d = Math.hypot(dx, dy0) || 1; if (m && m.use === 'ride') { cpuStick(inp, dx / d, dy0 / d); if (d < 84 && c.sp && c.sp.rode) inp.jump = inp.jumpPressed = true; return true; } }
  if (lv < 3 || c.ledge || c.action || c.pending || c.jumpsquat > 0 || c.stocks <= 0 || t.stocks <= 0 || c.hitstop > 0 || c.hitstun > 0 || c.attackFrame > 0 || c.shieldStun > 0 || c.helpless) return false;
  const main = cpuMain(c), h = heldItem(c), dir = Math.sign(t.x - c.x) || 1, ad = Math.abs(t.x - c.x), dy = Math.abs(t.y - c.y), turn = () => { if (c.facing !== dir && c.onGround) { cpuStick(inp, dir * 0.5, 0); return true; } return false; };
  { const hot = items.find(o => o.on !== undefined); if (hot && c.onGround && (hot.on === c.id || (hot.on === t.id && ad < 150))) { const to = hot.on === c.id ? dir : (c.x < main.x + 70 || c.x > main.x + main.w - 70 ? dir : -dir); cpuStick(inp, to, 0); if (hot.on === c.id ? t.y < c.y - 50 && ad < 90 : to === dir) { inp.jump = inp.jumpPressed = true; M.jumpHold = c.s.jumpsquat + 3; } return true; } }   // the hot potato: to him with it, or away from him
  const bad = lv >= 5 && c.onGround ? items.find(o => o.holder < 0 && ((o.live && (ITEM_TYPES[o.type].mine || (ITEM_KINDS[o.type].wakes && o.live.owner !== c.id) || (ITEM_KINDS[o.type].critter && o.live.owner !== c.id && o.type !== 'flamer'))) || o.walk) && Math.abs(o.x - c.x) < 96 && Math.abs(o.y - c.y - 30) < 70) : null;
  if (bad) { const away = Math.sign(c.x - bad.x) || 1, room = away > 0 ? main.x + main.w - c.x : c.x - main.x; if (room > 50) cpuStick(inp, away, 0); else { cpuStick(inp, -away, 0); inp.jump = inp.jumpPressed = true; M.jumpHold = c.s.jumpsquat + 2; } return true; }   // mines, walking bombs, somebody else's creature: out of there
  if (h) {
    const K = ITEM_KINDS[h.type] || {}, tool = holdsTool(c); if (K.jumps) return false;
    if (tool === 'sling') { if (ad < 80 || ad > 480 || dy > 70) return false; if (turn()) return true; if (cpuRand(c) < 0.03 * lv) inp.attackPressed = true; return true; }
    if (tool) { const g = cpuGadget(c, t, M, inp, tool, lv); if (g !== null) return g; } if (K.hat) { inp.attackPressed = c.onGround; return c.onGround; }
    if (tool) { const reach = { fan: 62, umbrella: 88, pan: 92 }[tool] || 104; if (!c.onGround || ad > reach || dy > 60 || (t.attackFrame > 0 && cpuRand(c) < 0.8)) return false; if (turn()) return true; if (cpuRand(c) < 0.08 * lv) { if (tool !== 'fan' && t.hp > 40 && (t.action || t.landT > 0 || cpuRand(c) < 0.25)) inp.cstick = { x: dir, y: 0 }; else { cpuStick(inp, dir * 0.5, 0); inp.attackPressed = true; } } return true; }
    if (ad < 46 || ad > 430 || dy > 90) return false; if (turn()) return true; if (cpuRand(c) < 0.02 * lv) { cpuStick(inp, dir, 0); inp.smashFlick = ad > 120; inp.attackPressed = true; } return true;   // anything else is thrown at the opponent
  }
  if (!c.onGround || (ad < 70 && dy < 60)) return false;   // the fight comes first
  const o = items.filter(q => cpuWants(c, q) && Math.abs(q.x - c.x) < FETCH_X && q.x > main.x + 14 && q.x < main.x + main.w - 14 && (q.state === 'air' || Math.abs(q.y + ITEM_TYPES[q.type].r - c.y - 40) < 26)).sort((a, b) => Math.abs(a.x - c.x) - Math.abs(b.x - c.x))[0];
  if (!o) { M.want = null; return false; } if (!M.want || M.want.type !== o.type || Math.abs(M.want.x - o.x) > 60) M.want = { type: o.type, x: o.x, go: cpuRand(c) < CPU_FETCH[lv - 1] }; M.want.x = o.x; if (!M.want.go) return false;
  const dx = o.x - c.x, touch = (ITEM_KINDS[o.type] || {}).touch; if (Math.abs(dx) > (touch ? 8 : 22)) { cpuStick(inp, Math.sign(dx) * (Math.abs(dx) > 90 ? 1 : 0.5), 0); return true; }
  if (!touch && o.state === 'ground' && M.frames % 5 === 0) inp.attackPressed = true; return true;
}
const COPY_RULES = {};   // one list per swallowed fighter
function cpuRules(c) {   // M2-CPU-MIMIC (exact name): the kit's rules for its specials; with a swallowed neutral B its first owner's rules for that, but keener: it was hard enough to come by. Whose kit has none swings it at whoever is near
  const own = c.s.cpu.b, k = copyOf(c); if (!k) return own; if (COPY_RULES[k]) return COPY_RULES[k]; const L = (((FIGHTERS[k] || {}).cpu || {}).b || []).filter(q => q.s === 'n').map(q => Object.assign({}, q, { p: Math.min(0.25, (q.p || 0) * 2.5) }));
  return COPY_RULES[k] = (L.length ? L : [{ s: 'n', p: 0.05, at: [20, 78], y: [-40, 40], face: true }]).concat(own.filter(q => q.s !== 'n'));
}
function cpuBusy(c, t, inp, stage) {   // M2-CPU-GOLEM (exact name): what a CPU does while a long move of its kit runs (`busy: true`): cargo, a punch being wound up, slaps on the floor
  const dx = t.x - c.x, ad = Math.abs(dx), dy = t.y - c.y, dir = Math.sign(dx) || c.facing, lv = cpuLevelNum(), type = c.attackType;
  if (type === 'cargo' && !c.variant) {   // to the nearer side, and off
    const s = c.x < stage.x + stage.w / 2 ? -1 : 1, edge = s < 0 ? stage.x : stage.x + stage.w, left = c.grabInfo ? c.grabInfo.timer : 0; cpuStick(inp, s, 0);
    if (c.attackFrame > 13 && ((edge - c.x) * s < 46 || left < 34 || cpuRand(c) < 0.05 - 0.004 * lv)) inp.attackPressed = true;
  } else if (type === 'nspecial' && c.variant === 'got') {   // M2-CPU-MIMIC: somebody is inside: what he can do is wanted, unless it is there already
    if (c.attackFrame > 9 && cpuRand(c) < 0.05 + 0.02 * lv) { if (copyOf(c)) inp.attackPressed = true; else cpuStick(inp, 0, 1); }
  } else if (type === 'nspecial' && (haveMove(c, 'nspecial') || {}).turns && !c.variant) {
    const n = c.stored ? c.stored.n : 0, near = ad < 190 && Math.abs(dy) < 150 && t.stocks > 0 && !(t.action && STUCK.includes(t.action.type));
    if (n >= 3 && ad > 26 && ad < 104 && c.facing === dir && dy > -64 && dy < 40 && cpuRand(c) < 0.03 * lv) inp.specialPressed = true; else if (near && cpuRand(c) < 0.012 * lv) inp.shield = inp.shieldPressed = true;
  } else if (type === 'dspecial' && (c.s.moves.dspecial || {}).again && ad < 124 && dy > -70 && dy < 50 && cpuRand(c) < 0.03 * lv) inp.specialPressed = true;
}
function cpuMain(c) { return (STAGES[currentStage] || {}).isles ? cpuBody(c) : platforms[0]; }   // M2-STG-10 (exact name)
function cpuBody(c) {   // M2-STG-07e (exact name): the solid body the CPU plays on: the nearest main, non-track platform by horizontal distance; platforms[0] on a one-body stage (ties keep the first)
  let best = platforms[0], bd = Infinity;
  platforms.forEach(q => { if (!q.main || q.track || q.away || q.gone || q.wall) return; const d = c.x < q.x ? q.x - c.x : c.x > q.x + q.w ? c.x - q.x - q.w : 0; if (d < bd) { bd = d; best = q; } });
  return best;
}
function cpuAdrift(c, stage) {   // M2-STG-10 (exact name): on an island that leaves: runs to the side the next one comes from and only jumps once the gap is one he can cross; true = jump now
  const q = platforms[c.onPlat], edge = q.x + q.w; return stage.x - edge < 420 && edge - c.x < 60;
}
let advising = false;   // M5-A11Y-01: a CPU's thoughts for a person with simple controls
export function cpuAdvice(c, t, m, hit) {   // (exact name) what a CPU of level 9 would press in c's place, or null; hit = only which move reaches t from here. Nothing of it stays in the match: level, memory, input and dice of c are as before, so a replay (which only knows what was pressed) goes the same way
  const had = 'cpu' in c, was = [c.cpu, c.lv, c.input, cpuRng[c.id].s, thinking]; let out = null; if (m.of !== c.fighter) { m.of = c.fighter; m.cpu = null; } c.cpu = m.cpu || undefined; c.lv = 9; advising = true; thinkingTo(c);
  try { if (hit) { const k = cpuPick(c, t, null, false); if (k) { out = cpuBlankInput(); cpuPress(c, out, k.mv, Math.sign(t.x - c.x) || c.facing); } } else { cpuThink(c, t); m.cpu = c.cpu; out = c.input; } } finally { advising = false; thinkingTo(was[4]); c.cpu = was[0]; if (!had) delete c.cpu; c.lv = was[1]; if (c.lv === undefined) delete c.lv; c.input = was[2]; cpuRng[c.id].s = was[3]; } return out;
}
export function overVoid(c) { return !c.onGround && !c.ledge && cpuFloor(c) === null; }   // (exact name) no ground below, however far down
export function cpuThink(c, t) {
  const M = c.cpu || (c.cpu = { shield: false, prevShield: false, jumpHold: 0, holdB: 0, ledgeWait: -1, giveUp: false, delay: [], frames: 0 });
  const inp = c.input = cpuBlankInput();
  if (!c.ledge) M.ledgeWait = -1;
  if (M.holdB > 0) { M.holdB--; inp.specialHeld = true; if (M.keepB && c.attackType !== 'nspecial') M.keepB = false; if (M.keepB && (M.holdB === 0 || Math.abs(t.x - c.x) < 170)) { M.holdB = 0; M.keepB = false; inp.shieldPressed = true; } }   // M1-CPU-01b3: keep B held for a heavy up-B; M2-CPU-SHADE: a rule with `keep` ends in a shield press, so what was collected is kept
  const dummy = !advising && gameMode === 'training' && training.cpuMode !== 'cpu';
  const stage = cpuBody(c), WALL = !!(c.s.cpu && c.s.cpu.wall) && cpuLevelNum() >= 8;
  // M1-CPU-02: basic reaction delay for reactive decisions
  const rf = cpuLv().reactFrames || 20;
  M.frames++;
  // Store a delayed view of the target for reactive choices
  while (M.delay.length > rf) M.delay.shift();   // M1-CPU-02: a lower level (smaller reactFrames) shortens the queue
  const delayed = M.delay.length >= rf ? M.delay.shift() : null;
  M.delay.push({ x: t.x, y: t.y, attackFrame: t.attackFrame, attackType: t.attackType, onGround: t.onGround, vy: t.vy, shielding: t.shielding, act: t.action ? t.action.type : null });   // M1-CPU-06c: act = the target's action type, seen reactFrames late through `view`
  const tLedgeOpt = t.ledge || !!(t.action && (t.action.type === 'ledgegetup' || t.action.type === 'ledgeroll'));   // M1-CPU-06c: hanging, or getting up / rolling in from the ledge
  if (!tLedgeOpt || !cpuEnabled) M.lpGo = null; else if (M.lpGo == null) M.lpGo = !dummy && cpuLevelNum() >= 7 && cpuRand(c) < CPU_LPUNISH[cpuLevelNum() - 1];   // one dice per hang
  const view = delayed;   // M1-CPU-02: reactive reads see the target as it was reactFrames ago, null until that much history exists; own body, spacing (dist / ad from t) and recovery stay live
  if (!c.diPending) M.diMode = null; else if (!dummy && cpuEnabled && M.diMode == null) M.diMode = cpuRand(c) < cpuLv().di ? (cpuLevelNum() >= 8 && c.lastKB < COMBO_DI_KB ? 'combo' : 'survival') : 'none';   // M1-CPU-05: one decision per hit
  if (!dummy && cpuEnabled && (M.diMode === 'survival' || M.diMode === 'combo')) {
    const sp = Math.hypot(c.kbVx, c.kbVy) || 1, ux = c.kbVx / sp, uy = c.kbVy / sp;
    if (M.diMode === 'combo') cpuStick(inp, Math.sign(c.kbVx) || 1, 0);
    else {
      const toC = stage.x + stage.w / 2 > c.x ? 1 : -1;
      let px = -uy, py = ux;
      if (Math.sign(px) !== toC) { px = uy; py = -ux; }
      cpuStick(inp, px, py);
    }
  }
  if (c.onGround) M.giveUp = false;
  const CH = !!(c.s.cpu && c.s.cpu.chase) && cpuLevelNum() >= 6, tTech = !!(t.action && (t.action.type === 'tech' || t.action.type === 'techroll' || (CH && /^(knockdown|getup|getuproll)$/.test(t.action.type))));   // M1-CPU-07a: the target is teching (in place or rolling); M2-CPU-SHADE: a kit with `chase` also follows those who lie there or get up
  if (!tTech || !cpuEnabled) { M.tcGo = null; M.tcT = 0; } else { M.tcT = (M.tcT || 0) + 1; if (M.tcGo == null) M.tcGo = !dummy && cpuLevelNum() >= 8 && cpuRand(c) < CPU_TECHCHASE[cpuLevelNum() - 1]; }   // one dice per tech; tcT = updates the CPU has watched it
  if (t.hitstun > 0 && t.lastHitBy === c.id && cpuEnabled) { if (M.cb == null) M.cb = !dummy && cpuLevelNum() >= 5 && cpuRand(c) < CPU_COMBO[cpuLevelNum() - 1]; } else M.cb = null;   // M2-CPU: one dice per hit: does it follow up?
  if (!t.attackFrame || !cpuEnabled) M.rd = null; else if (M.rd == null && c.s.cpu && c.s.cpu.reads) M.rd = !dummy && cpuRand(c) < CPU_READ[cpuLevelNum() - 1];   // M2-CPU: one dice per enemy attack: is it read?
  const tdi = gameMode === 'training' && !advising ? training.di : 'cpu';   // M1-CPU-10b: the training DI option replaces the level's DI (any cpuMode)
  if (tdi !== 'cpu' && c.diPending) { const td = Math.sign(t.x - c.x) || -c.facing; cpuStick(inp, tdi === 'in' ? td : tdi === 'out' ? -td : 0, 0); }
  if (c.action && c.action.type === 'respawn' && c.action.t >= 20) cpuStick(inp, 0, 0.5);   // M1-HIT-08: leave the respawn platform after 20 frames (stick down: drop, no drift)
  const cpuOffstage = !c.onGround && !c.ledge && (c.x < stage.x + 10 || c.x > stage.x + stage.w - 10 || c.y - 30 > stage.y + (stage.depth || stage.h));   // M2-STG-07e: also airborne with the head below the body's bottom (the recovery branch's under logic drifts it out and up)
  const tHigh = t.stocks > 0 && !t.onGround && !t.ledge && t.y + 40 < stage.y && (t.x < stage.x || t.x > stage.x + stage.w);   // M1-CPU-06b: the target is offstage beside the stage, feet above the stage top
  if (!tHigh || !cpuEnabled) M.egGo = null; else if (M.egGo == null) M.egGo = !dummy && cpuLevelNum() >= 8 && cpuRand(c) < CPU_EDGEAIR[cpuLevelNum() - 1];   // one dice per time the target is out there
  if (M.egGo == null) M.egF = null; else if (M.egF == null) M.egF = !!(M.egGo && c.s.cpu && c.s.cpu.edge && cpuRand(c) < 0.5);   // M2-CPU: half of these go for the kit's favourite (Stick's meteor, Puff's back air)
  if (c.onGround || c.ledge || c.hitstun > 0) M.egT = 0;
  if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;   // keep holding shield through shieldstun
  if (c.shieldStun > 0 && c.onGround && c.shielding) M.wdArm = true; else if (M.wdArm && c.shieldStun === 0) { M.wdArm = false; const KO = c.s.cpu && c.s.cpu.oos; if (KO && !dummy && cpuEnabled && c.onGround && Math.abs(t.x - c.x) < KO.at && Math.abs(t.y - c.y) < 70 && cpuRand(c) < CPU_OUT[cpuLevelNum() - 1]) M.q = { s: KO.s, d: Math.sign(t.x - c.x) || c.facing, t: 0 }; else if (!dummy && cpuEnabled && c.onGround && cpuOosGrab(c, t)) M.oosGo = true; else if (!dummy && cpuEnabled && c.onGround && cpuLevelNum() >= 8 && cpuRand(c) < CPU_WDOOS[cpuLevelNum() - 1]) { M.wdo = Math.sign(t.x - c.x) || -c.facing; M.wdJ = false; M.wdT = 0; } }   // M1-CPU-04c + M1-CPU-08c: oos grab takes priority on first update after shieldstun
  const tLow = t.stocks > 0 && !t.onGround && !t.ledge && t.y > stage.y && (t.x < stage.x || t.x > stage.x + stage.w);   // M1-CPU-06a: the target is recovering below the stage top, beside the stage
  if (!tLow) M.hogGo = null; else if (M.hogGo == null) M.hogGo = !dummy && cpuEnabled && cpuLevelNum() >= 6 && cpuRand(c) < CPU_HOG[cpuLevelNum() - 1];   // one hog dice per recovery
  if (c.ledge || c.onGround) M.hogT = 0;
  if (!(c.action && c.action.type === 'hold')) { M.dtGo = null; M.th = 0; } if (!(c.action && /^(hold|pummel)$/.test(c.action.type))) M.wob = null; if (!c.action && t.hitstun === 0) M.dtF = 0;   // M1-CPU-07b: one dice per grab; the follow-up ends when the target leaves hitstun
  if (dummy && !(cpuOffstage && training.recover !== 'none')) {   // M1-CPU-10e: a training dummy offstage recovers when the Recover option is set
    const mode = training.cpuMode;   // 'stand' = blank input
        if (mode === 'shield') {   // M1-CPU-10c: hold shield; the first update after a shieldstun does the OoS option once
          inp.shield = true;
          if (c.shieldStun > 0) M.oosArm = true;
          else if (M.oosArm) {
            M.oosArm = false; const d = Math.sign(t.x - c.x) || -c.facing, o = training.oos;
            if (o === 'grab') inp.grabPressed = true;
            else if (o === 'roll') { cpuStick(inp, -d, 0); inp.sideEdge = -d; }
            else if (o === 'spotdodge') { cpuStick(inp, 0, 1); inp.downEdge = true; }
            else if (o === 'jump') inp.jump = inp.jumpPressed = true;
          }
        }
    else if (mode === 'jump') { if (c.onGround) inp.jump = inp.jumpPressed = true; }
    else if (mode === 'runaway') { if (c.onGround) { const away = Math.sign(c.x - t.x) || 1, room = away > 0 ? stage.x + stage.w - c.x : c.x - stage.x; cpuStick(inp, room > 60 ? away : 0, 0); } }   // M1-CPU-10f: dash away from the player; stop 60 short of the stage edge
    else if (mode === 'attack') { if (c.attackFrame === 0 && c.onGround && c.animT % 40 === 0) inp.attackPressed = true; }
    else if (mode === 'dashdance') { if (c.onGround) cpuStick(inp, Math.floor(M.frames / 10) % 2 ? -1 : 1, 0); }   // M1-CPU-10d: full stick right 10 updates, left 10 (fox-trot / dash-dance practice)
      } else if (cpuEnabled && M.ldash && !c.ledge) {   // M1-CPU-09b: after the drop: double jump once the wall-jump window is closed, then air-dodge onto the stage
        const tw = M.ldash;   // +1 / -1 = toward the stage
        if (c.onGround || c.hitstun > 0 || ++M.ldT > 60) M.ldash = 0;
        else if (!M.ldJ) { cpuStick(inp, tw, 0); if (c.wallT === 0 && c.jumps > 0) { inp.jump = inp.jumpPressed = true; M.ldJ = true; } }
        else if (c.y + 40 < stage.y - 1 && !c.action) { cpuStick(inp, tw * 0.9, 0.45); inp.shield = true; }
        else cpuStick(inp, tw, 0);
  } else if (cpuEnabled && M.egT > 0 && !c.onGround && !c.ledge && c.hitstop === 0 && c.hitstun === 0 && c.y + (WALL ? -60 : 40) < stage.y && c.x > stage.x - EDGEAIR_X * (WALL ? 2.2 : 1) && c.x < stage.x + stage.w + EDGEAIR_X * (WALL ? 2.2 : 1)) {   // M1-CPU-06b: airborne edgeguard; below the stage top or too far out the recovery branch takes over (double jump kept)
    M.egT--;
    const ex = t.x - c.x, ed = Math.sign(ex) || c.facing;
    cpuStick(inp, Math.abs(ex) > 20 ? ed : 0, 0);
    if (WALL && c.vy > 1 && c.jumps > 1 && c.y > t.y - 6 && c.attackFrame === 0) { inp.jump = inp.jumpPressed = true; }   // M2-CPU-PUFF: the wall of pain: follows with its air jumps, two kept for the way back
    const fav = M.egF && M.egT > 3 ? Object.keys(c.s.cpu.edge) : null, pk = c.attackFrame === 0 ? cpuPick(c, t, fav || CPU_AIR, true) : null; if (pk) { const e = inp.stickX; cpuPress(c, inp, pk.mv, ed); if (inp.cstick) cpuStick(inp, e, 0); M.egT = pk.h.f + 1; }   // M2-CPU: the aerial that connects, a meteor first
    else if (c.attackFrame === 0 && !fav && Math.abs(ex) < 26 && Math.abs(t.y - c.y) < 40 && !((c.s.cpu || {}).deep && cpuTooDeep(c, 'fair', cpuMain(c)))) { cpuStick(inp, ed * 0.5, 0); inp.attackPressed = true; M.egT = 0; }   // stick toward the target: fair when facing it, bair when not
  } else if (cpuEnabled && c.onGround && ((platforms[c.onPlat] || {}).track || (platforms[c.onPlat] || {}).away) && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {   // M2-STG-07e: standing on a track body: full hop off it
    const adrift = !!platforms[c.onPlat].away; if (adrift) cpuStick(inp, 1, 0); else cpuStick(inp, c.x > stage.x && c.x < stage.x + stage.w ? (c.x < stage.x + stage.w / 2 ? -1 : 1) : (c.x < stage.x ? 1 : -1), 0);   // under the body: out to the nearer side; beside it: toward it
    if (!adrift || cpuAdrift(c, stage)) { inp.jump = true; if (actionable(c)) inp.jumpPressed = true; }   // held through jumpsquat = full hop; the recovery branch takes over in the air
  } else if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {
    // Recovery: drift toward the stage, double jump when falling, then up-B (heavy if deep).
    const toStage = c.x < stage.x + stage.w / 2 ? 1 : -1;
    const gap = ((toStage > 0 ? stage.x - BODY_HALF_W : stage.x + stage.w + BODY_HALF_W) - c.x) * toStage;   // M1-CPU-01b3: distance to the stage's side wall (< 0 = under the stage)
    const under = c.y - 30 > stage.y + (stage.depth || stage.h);   // head below the stage body's bottom
    cpuStick(inp, under && gap < 25 ? (gap < 0 ? -toStage : 0) : toStage, 0);   // next to the wall below the body: rise straight up, never drift under it
    if (M.hogT > 0) { M.hogT--; cpuStick(inp, toStage, 0); }   // M1-CPU-06a: just ran off the edge to hog the ledge: drift back onto it (no jump, no up-B); recovers normally once HOG_DRIFT runs out
    else if (!c.helpless && c.attackFrame === 0 && !c.pending) {
      const rh = gameMode === 'training' && !advising ? training.recover : 'none', djY = rh === 'low' ? stage.y + 60 : rh === 'high' ? -Infinity : stage.y - 140, upY = rh === 'low' ? stage.y + 60 : stage.y - 60;   // M1-CPU-10e: high = double jump at once; low = wait 60 below the stage top
      const KF = c.s.cpu && c.s.cpu.far, TL = rh === 'none' && c.s.cpu && c.s.cpu.tether && !c.onGround && c.vy > 0 && c.y > stage.y - 30 && c.facing === toStage && kitMove(c.s, 'zair') ? ledgeNear(c, c.x, c.y - 20, c.s.cpu.tether - 6) : null;
      if (TL) { inp.grabPressed = true; }   // M2-CPU-HOOK: a chain that reaches the ledge from here
      else if (KF && rh === 'none' && gap > KF.gap && c.vy > -1 && c.y < stage.y - (c.jumps > 0 ? 40 : 110)) cpuB(inp, KF.s, toStage);   // M2-CPU-OGRE: far out: a special that carries him in, while there is height left for the jump and the climb
      else if (c.vy > 0 && c.jumps > 0 && c.y > djY) { inp.jump = inp.jumpPressed = true; }   // controlPlayer double-jumps (vy = s.dj, jumps--)
      else if (c.s.wallJump && c.jumps === 0 && c.wallT > 0 && !c.wallJumped && c.y > stage.y + 20 && !M.giveUp) {
        inp.jump = inp.jumpPressed = true;   // controlPlayer kicks off the wall (wallT > 0)
      }
      else if (c.vy > 1 && c.jumps === 0 && c.y > upY && !M.giveUp) {
        if (rh === 'none' && cpuRand(c) < cpuLv().recoverFail) M.giveUp = true;   // Easy CPU sometimes misses its recovery (M1-CPU-10e: never with a Recover option)
        else if (c.s.cpu && c.s.cpu.rec) cpuB(inp, c.s.cpu.rec, toStage);   // M2-CPU: a fighter whose up-B does not climb comes back with another special
        else { cpuStick(inp, toStage * 0.6, -0.8); inp.specialPressed = true; M.holdB = c.y > stage.y + 60 ? HEAVY_HOLD : 0; inp.specialHeld = M.holdB > 0; }   // up + B toward the stage (B-reverse turns it on the press); held HEAVY_HOLD updates = heavy
      }
    }
    if (c.attackFrame > 0 && c.attackType) { const L = atkData(c).launch; if (L && c.attackFrame <= L.at) { const edgeX = toStage > 0 ? stage.x - 6 : stage.x + stage.w + 6, ex = edgeX - c.x, ey = stage.y - 60 - c.y - (c.s.cpu && c.s.cpu.high && t.onGround && Math.abs(t.x - edgeX) < 170 ? 120 : 0), d = Math.hypot(ex, ey) || 1; cpuStick(inp, ex / d, ey / d); } }   // M2-FTR-VOLT: a charged launch is aimed at the ledge (M2-CPU-SHADE: `high` = over it when somebody waits there)
  } else if (cpuEnabled && c.ledge && !c.action) {
    if (M.ledgeWait < 0) M.ledgeWait = 10 + Math.floor(cpuRand(c) * 30);
    if (M.hogGo && tLow) M.ledgeWait = Math.max(M.ledgeWait, c.ledgeT + 1);   // M1-CPU-06a: hold the ledge while the target is still recovering below
    const corner = ledgeSide(c) < 0 ? stage.x : stage.x + stage.w;   // M1-CPU-09a: the ledge corner; the stage is on the -ledgeSide(c) side
    const covered = cpuLevelNum() >= 7 && t.onGround && actionable(t) && (t.x - corner) * -ledgeSide(c) >= 0 && Math.abs(t.x - corner) < LEDGE_COVER_X;
        if (covered && cpuLevelNum() >= 10 && c.ledgeT >= 6) { cpuStick(inp, 0, 1); M.ldash = -ledgeSide(c); M.ldJ = false; M.ldT = 0; }   // M1-CPU-09b: ledge-dash: drop (stick down); the M.ldash branch below finishes it
        else if (c.ledgeT >= M.ledgeWait) { const opt = covered ? ['roll', 'jump'][Math.floor(cpuRand(c) * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(cpuRand(c) * 4)];
      if (opt === 'getup') cpuStick(inp, -ledgeSide(c), 0); else if (opt === 'roll') { inp.shield = true; inp.shieldPressed = true; }
      else if (opt === 'attack') inp.attackPressed = true; else inp.jump = inp.jumpPressed = true; }
  } else if (cpuEnabled && c.action) {
    // CPU during actions: throw after a short hold (stick direction), mash out of grabs (A press)
    const a = c.action;
    const pw = c.s.partner && !dummy ? partnerOf(c) : null, near2 = !!pw && pw.stocks > 0 && !pw.apart && pw.hitstun === 0, lv2 = cpuLevelNum(); if (a.type === 'hold' && M.wob == null) M.wob = near2 && rules.wobble && lv2 >= 9 && cpuRand(c) < (lv2 >= 10 ? 0.8 : 0.5);   // M2-CPU-TWINS: one dice per grab: he goes on kneeing while she goes on hitting
    if (near2 && lv2 >= 10 && a.type === 'grab' && a.t === 1 && cpuRand(c) < 0.5) M.swing = c.facing;   // a desync: he reaches for you, she swings (stepPartners)
    if (M.wob && near2 && t.hp < 125 && a.type === 'hold') { if (a.t === 6 || a.t > 9) inp.attackPressed = a.t === 6 || a.t % 6 === 0; }
    else if (a.type === 'hold' && M.dtGo == null) M.dtGo = !dummy && !CH && cpuLevelNum() >= 9 && t.hp >= DTC_LO && t.hp <= ((DTC_RANGE[c.fighter] || {})[t.fighter] || DTC_HI) && cpuRand(c) < CPU_DTCOMBO[cpuLevelNum() - 1];   // M1-CPU-07b M1-CPU-07c: per-fighter range
    if (a.type === 'hold' && M.dtGo) { if (a.t >= 6) { cpuStick(inp, 0, 1); M.dtF = 1; } }   // down-throw (stick down); dtF: follow up once free
    else if (a.type === 'hold' && !M.th && M.th !== null) { const T = c.s.cpu && c.s.cpu.thr && !dummy ? c.s.cpu.thr.find(q => cpuLevelNum() >= (q.lv || 9) && t.hp >= q.hp[0] && t.hp <= q.hp[1] && (!q.fast || t.s.maxFall >= 16)) : null; M.th = T && cpuRand(c) < 0.75 ? T.t : null; }
    else if (a.type === 'hold' && M.th) { if (a.t >= 6) { cpuStick(inp, M.th === 'fthrow' ? c.facing : M.th === 'bthrow' ? -c.facing : 0, M.th === 'uthrow' ? -1 : M.th === 'dthrow' ? 1 : 0); M.th = null; } }   // M2-CPU: the kit's throw for this percent
    else if (a.type === 'hold' && a.t > 15 + Math.floor(cpuRand(c) * 25)) { const k = Math.floor(cpuRand(c) * 4); if (k === 0) cpuStick(inp, c.facing, 0); else if (k === 1) cpuStick(inp, -c.facing, 0); else if (k === 2) cpuStick(inp, 0, -1); else cpuStick(inp, 0, 1); }
    if (a.type === 'grabbed' && cpuRand(c) < 0.25) inp.attackPressed = true; if (CH && a.type === 'throw' && a.kind === 'dthrow') M.chase = 70;
        if (a.type === 'knockdown' && a.t >= 10 && cpuRand(c) < 0.06) {   // M1-DEF-06c: lie a little, then getup / roll toward / roll away / getup attack
          const k = Math.floor(cpuRand(c) * 4);
          if (k === 0) cpuStick(inp, 0, -1); else if (k === 1) cpuStick(inp, c.facing, 0); else if (k === 2) cpuStick(inp, -c.facing, 0); else inp.attackPressed = true;
        }
  } else if (cpuEnabled && M.dtF && !c.action && c.hitstop === 0 && c.hitstun === 0 && t.hitstun > 0) {   // M1-CPU-07b: after the down-throw: short hop toward the target, nair on the first airborne update
    cpuStick(inp, Math.sign(t.x - c.x) || c.facing, 0);
    if (c.onGround && actionable(c)) inp.jump = inp.jumpPressed = true;   // pressed for one update = short hop
    else if (!c.onGround && c.attackFrame === 0) { cpuStick(inp, 0, 0); inp.attackPressed = true; M.dtF = 0; }   // neutral stick + A = nair
  } else if (cpuEnabled && M.hogGo && tLow && c.onGround && actionable(c) && !c.shielding && c.stocks > 0) {   // M1-CPU-06a: ledge hog: dash off the near edge (a walk teeters); the recovery branch drifts it back onto the ledge
    cpuStick(inp, t.x < stage.x ? -1 : 1, 0);
    M.hogT = HOG_DRIFT;
  } else if (cpuEnabled && M.egGo && tHigh && c.onGround && (actionable(c) || c.jumpsquat > 0) && c.stocks > 0) {   // M1-CPU-06b: run to the near edge, short hop out at the target
    const toT = t.x < stage.x ? -1 : 1, edge = toT < 0 ? stage.x : stage.x + stage.w;
    cpuStick(inp, toT, 0);
    if (WALL && c.jumpsquat === 0 && c.facing === toT && (edge - c.x) * toT < 90) cpuStick(inp, -toT * 0.5, 0);   // back first
    else if (c.jumpsquat > 0) M.egT = WALL ? 90 : EDGEAIR_T; else if ((edge - c.x) * toT < 50 || (WALL && c.facing !== toT)) { inp.jump = inp.jumpPressed = true; M.egT = WALL ? 90 : EDGEAIR_T; }   // jump released at once = short hop
  } else if (cpuEnabled && M.chase > 0 && t.tumble && !t.onGround && t.stocks > 0 && c.onGround && actionable(c)) {   // M2-CPU-SHADE: runs to where the thrown one will come down
    const d = t.x + (t.vx + t.kbVx) * 8 - c.x; M.chase--; if (Math.abs(d) > 44) cpuStick(inp, Math.sign(d), 0);
  } else if (cpuEnabled && M.tcGo && tTech && c.onGround && actionable(c) && c.stocks > 0 && t.stocks > 0) {   // M1-CPU-07a: tech chase: close in, read the tech after reactFrames, grab as its intangibility ends
    const a = t.action, inv = (a.inv || actionData(t, a.type).inv || [0, 0])[1];
    const goal = M.tcT >= rf && a.type === 'techroll' ? t.x + a.dir * 3.2 * Math.max(0, a.dur - 4 - Math.max(a.t, 3)) : t.x;   // before the read: where it is; after: where the tech roll ends (3.2 per moving frame, frames 3 .. dur-4)
    const side = Math.sign(goal - c.x) || c.facing, off = goal - side * TC_GAP - c.x;
    if (Math.abs(off) > 8) cpuStick(inp, Math.sign(off) * (Math.abs(off) > 40 ? 1 : 0.5), 0);
    else if (c.facing !== side) cpuStick(inp, side * 0.5, 0);   // in place: turn to face the spot
    if (a.type === 'knockdown') { if (a.t > 12 && c.facing === side && Math.abs(goal - c.x) < 56 && cpuRand(c) < 0.05) { cpuStick(inp, 0, 1); inp.attackPressed = true; } }   // M2-CPU-SHADE: he lies there: wait for him, now and then a low kick
    else if (M.tcT >= rf && a.t >= inv - 3 && c.facing === side && Math.abs(goal - c.x) < 50) inp.grabPressed = true;
  } else if (cpuEnabled && M.oosGo) {   // M1-CPU-08c: grab out of shield (shield held + Z), once
    M.oosGo = false; if (c.onGround) { inp.shield = true; inp.grabPressed = true; }
  } else if (cpuEnabled && M.q && !c.ledge && !c.action && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0) {   // M2-CPU: a jump, then a special: in the jumpsquat (up-B) or on the first airborne update (the others)
    if (++M.q.t > 18) M.q = null;
    else if (M.q.s === 'u' ? c.jumpsquat > 0 : !c.onGround) { cpuB(inp, M.q.s, M.q.d); M.q = null; }
    else if (c.onGround && c.jumpsquat === 0 && !M.q.j) { inp.jump = inp.jumpPressed = true; M.q.j = true; }
  } else if (cpuEnabled && M.cb && t.hitstun > 3 && t.stocks > 0 && c.stocks > 0 && !c.action && !c.ledge && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless && t.x > stage.x - 40 && t.x < stage.x + stage.w + 40) {   // M2-CPU: follow the victim while its hitstun lasts
    const pk = cpuPick(c, t), F = driftPath({ x: t.x, y: t.y, vx: t.vx, vy: t.vy, kx: t.kbVx, ky: t.kbVy, g: t.s.gravity, max: t.s.maxFall, floor: cpuFloor(t), air: !t.onGround, fr: 0.95, decay: KB_DECAY }, 10)[9], ex = F.x - c.x, up = c.y - F.y;
    if (M.jumpHold > 0) { M.jumpHold--; inp.jump = true; }
    cpuStick(inp, Math.abs(ex) > 60 ? Math.sign(ex) : Math.abs(ex) > 16 ? Math.sign(ex) * 0.5 : 0, 0);
    if (pk && pk.h.f <= t.hitstun + 2) cpuPress(c, inp, pk.mv, Math.sign(t.x - c.x) || c.facing);
    else if (up > 60 && up < 330 && Math.abs(ex) < 90) { if (c.onGround ? c.jumpsquat === 0 : c.jumps > 0 && c.vy > -2 && up > 90 && t.hitstun > 12) { inp.jump = inp.jumpPressed = true; M.jumpHold = c.onGround && up > 140 ? c.s.jumpsquat + 2 : 0; } }
  } else if (cpuEnabled && M.wdo && !c.ledge && c.hitstop === 0 && c.hitstun === 0) {   // M1-CPU-04c: wavedash out of shield: jump at once, then air-dodge down and away on the first airborne update
    if (++M.wdT > 15) M.wdo = 0;
    else if (c.onGround && c.jumpsquat === 0 && !M.wdJ) { inp.jump = inp.jumpPressed = true; M.wdJ = true; }
    else if (!c.onGround) { cpuStick(inp, -M.wdo * 0.9, 0.45); inp.shield = true; M.wdo = 0; }
  } else if (cpuEnabled && M.lpGo && tLedgeOpt && (!t.ledge || t.ledgeT <= LEDGE_INV + 8) && c.onGround && actionable(c) && c.stocks > 0 && t.stocks > 0) {   // M1-CPU-06c: wait LEDGE_PUNISH_X in from the target's ledge (only while its ledge intangibility lasts, + 8); down-smash as its getup / roll intangibility runs out
    const side = ledgeSide(t), spot = (side < 0 ? stage.x : stage.x + stage.w) - side * LEDGE_PUNISH_X, off = spot - c.x;
    if (Math.abs(off) > 10) cpuStick(inp, Math.sign(off) * (Math.abs(off) > 40 ? 1 : 0.5), 0);
    const a = t.action;
    if (view && (view.act === 'ledgegetup' || view.act === 'ledgeroll') && a && a.inv && a.t >= a.inv[1] - 8 && !c.shielding) { cpuStick(inp, 0, 0); inp.cstick = { x: 0, y: 1 }; }   // C-stick down = down-smash; its circles at +-40 cover the getup (34 in) and the roll (90 in) end spots
  } else if (cpuEnabled && !dummy && c.s.cpu && c.s.cpu.big && cpuBig(c, t, M, inp)) {   // M2-CPU-OGRE
  } else if (cpuEnabled && !dummy && cpuLava(c, M, inp)) {   // M2-STG-09: up, before the lava comes
  } else if (cpuEnabled && !dummy && cpuGround(c, t, M, inp)) {   // M2-STG-14: off the ground that will hurt or be gone
  } else if (cpuEnabled && !dummy && cpuLeaks(c, t, inp)) {   // M3-BOSS-02: aside, before the pipe bursts
  } else if (cpuEnabled && items.length > 0 && !dummy && cpuItem(c, t, M, inp)) {   // M2-ITM-18: this update is about an item
  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {
    const dist = t.x - c.x;
    const ad = Math.abs(dist);
    const dir = Math.sign(dist) || 1, KC = c.s.cpu || {}, NEAR = (KC.near || 70) - 14 * CPU_EYE[cpuLevelNum() - 1];   // M2-CPU: the kit's habits; near = how close it walks in (a level that waits for a sure hit goes closer)
    if (M.jumpHold > 0) { M.jumpHold--; inp.jump = true; }
    const deepOff = view && !view.onGround && (view.x < stage.x - 5 || view.x > stage.x + stage.w + 5);
    const offstageThreat = view && !view.onGround && (view.x < stage.x + 25 || view.x > stage.x + stage.w - 25);
    const recovering = view && (view.attackType === 'uspecial' || (view.vy && view.vy < -2 && !view.onGround));
    if (ad > 190 || offstageThreat || recovering || deepOff) cpuStick(inp, dir, 0);
    else if (ad > NEAR) cpuStick(inp, dir * 0.5, 0);   // walk (below STICK.smash: no dash; below 0.8: teeters at edges)
    else if (c.onGround && c.facing !== dir) cpuStick(inp, dir * 0.5, 0);   // turn toward the target
    const pn = c.s.partner ? partnerOf(c) : null; if (pn && pn.stocks > 0 && pn.apart && c.onGround && ad > 110) { const d = pn.x - c.x; cpuStick(inp, Math.abs(d) > 90 ? Math.sign(d) * 0.6 : 0, 0); }   // M2-CPU-TWINS: waits for her
    if (!c.onGround || ad > 320 || ad < 50) M.da = null; else if (M.da == null && ad > 190 && ad < 260 && cpuLevelNum() >= 6 && runs(c)) M.da = cpuRand(c) < 0.05 * cpuLevelNum();   // M2-CPU: one dice per run-in: it ends in a dash attack instead of a walk
    if (M.da && ad <= 200) { cpuStick(inp, dir, 0); const pk = runs(c) ? cpuPick(c, t, ['dashatk']) : null; if (pk) { cpuPress(c, inp, 'dashatk', dir); M.da = false; } }
    if (M.bk > 0) { M.bk--; if (!c.onGround) M.bk = 0; else if (c.facing === dir) cpuStick(inp, -dir * 0.5, 0); else if (c.jumpsquat === 0) { inp.jump = inp.jumpPressed = true; M.bk = 0; } }   // M2-CPU-PUFF: turns its back first, then hops in for a back air
    else if (KC.hop && c.onGround && ad > 70 && ad < 220 && cpuRand(c) < KC.hop) { if (KC.back && c.facing === dir && cpuRand(c) < KC.back) M.bk = 14; else { inp.jump = inp.jumpPressed = true; M.jumpHold = 0; } }   // M2-CPU: a fighter that lives in the air short-hops more
    if (KC.wd && cpuLevelNum() >= 7 && c.onGround && t.onGround && c.jumpsquat === 0 && !M.wdo && ad > KC.wd.at[0] && ad < KC.wd.at[1] && Math.abs(t.y - c.y) < 60 && c.x + dir * 190 > stage.x && c.x + dir * 190 < stage.x + stage.w && cpuRand(c) < KC.wd.p) { M.wdo = -dir; M.wdJ = false; M.wdT = 0; }   // M2-CPU-SLICK: a kit that comes in with a wavedash (`wd: { p, at }`)
    if (cpuRand(c) < 0.018 && c.onGround && ad > 70 && ad < 220) {
      const full = cpuRand(c) >= 0.55; inp.jump = inp.jumpPressed = true; M.jumpHold = full ? c.s.jumpsquat + 2 : 0;
    }
    if (KC.wall && !c.onGround && cpuLevelNum() >= 7) { if (ad < 46 && Math.abs(t.y - c.y) < 70) cpuStick(inp, -dir, 0); if (c.vy > 2 && c.jumps > 2 && c.y > t.y - 16 && ad < 150 && !inp.jumpPressed && cpuRand(c) < 0.09) { inp.jump = inp.jumpPressed = true; } }   // M2-CPU-PUFF: keeps its distance in the air and jumps again instead of landing
    if (M.ddT > 0 && (ad < 80 || !c.onGround)) { M.ddT = 0; M.ddCool = DD_COOL; }   // M1-CPU-04b: the opponent came close or the CPU left the ground: end the dash-dance
    if (M.ddT > 0) { if (--M.ddT === 0) M.ddCool = DD_COOL; cpuStick(inp, Math.floor(M.ddT / 8) % 2 ? -dir : dir, 0); inp.jump = inp.jumpPressed = false; M.jumpHold = 0; }   // full stick toward the opponent 8 updates, away 8; no jumps
    else if (M.ddCool > 0) M.ddCool--;   // cooldown: the CPU approaches as before
    else if (cpuLevelNum() >= 7 && c.onGround && t.onGround && ad > 90 && ad < 200) { M.ddCool = DD_COOL; if (cpuRand(c) < CPU_DD[cpuLevelNum() - 1]) M.ddT = DD_MIN + Math.floor(cpuRand(c) * 50); }   // one dice, then DD_COOL updates before the next
    // M1-CPU-01b2b: target below while standing on a soft platform: flick the stick down to drop through (no jump, no attack this update)
    if (c.onGround && c.onSoft && t.y > c.y + 30 && ad < 160 && !inp.jumpPressed && cpuRand(c) < 0.1) { cpuStick(inp, 0, 1); inp.dropFlick = true; }
    // Punish shields with grabs; occasionally roll or spot dodge out of shield
    const GR = KC.grab || [0, 75]; if (c.onGround && ad >= GR[0] && ad < GR[1] && ((view && view.shielding) || (view && view.attackType && view.attackType.includes('special'))) && cpuRand(c) < cpuLv().grab * 1.7) { inp.grabPressed = true; }
    else if (c.shielding && cpuRand(c) < 0.03) { inp.shield = true; if (cpuRand(c) < 0.5) { cpuStick(inp, 0, 1); inp.downEdge = true; } else { const d = cpuRand(c) < 0.5 ? -1 : 1; cpuStick(inp, d, 0); inp.sideEdge = d; } }
    else if (c.onGround && ad < 75 && !c.shielding && cpuRand(c) < 0.006) { const k = Math.floor(cpuRand(c) * 3); inp.cstick = k === 0 ? { x: dir, y: 0 } : k === 1 ? { x: 0, y: -1 } : { x: 0, y: 1 }; }
    if (inp.grabPressed || inp.cstick || inp.sideEdge || inp.downEdge || inp.dropFlick) { /* pressed an option this frame */ }
    else if ((ad < NEAR + 20 + 30 * CPU_EYE[cpuLevelNum() - 1] || (view && (view.attackFrame > 0 || view.attackType))) && !c.shielding && cpuRand(c) < 0.058 * cpuLv().aggro * (c.onGround ? 1 : 1.05) * (1 + CPU_EYE[cpuLevelNum() - 1] * CPU_EYE[cpuLevelNum() - 1])) { // M1-CPU-02 aerial *1.05
      const high = view && !view.onGround && ((view.vy || 0) < -0.4 || (view.y && view.y < c.y - 30)), eye = cpuRand(c) < CPU_EYE[cpuLevelNum() - 1], pk = eye ? cpuPick(c, t) : null;   // M2-CPU: a level's eye picks a move that connects, or waits for one
      if (pk) cpuPress(c, inp, pk.mv, dir);
      else if (!eye) {
        const atk = c.onGround ? (cpuRand(c) < 0.55 ? 'ftilt' : 'jab') : (high ? (cpuRand(c) < 0.65 ? 'uair' : 'nair') : (cpuRand(c) < 0.45 ? 'fair' : 'nair'));
        if (atk === 'ftilt' || atk === 'fair') cpuStick(inp, c.facing * 0.5, 0);
        else if (atk === 'uair') cpuStick(inp, 0, -0.5);
        else cpuStick(inp, 0, 0);   // jab / nair
        inp.attackPressed = !(KC.deep && !c.onGround && cpuTooDeep(c, atk, cpuMain(c)));
      }
    }
    const shot = KC.box && cpuLevelNum() >= KC.box && !c.shielding && c.jumpsquat === 0 && !(c.stored && c.stored.n >= 3) && projectiles.find(o => o.owner !== c.id && !allied(o.owner, c.id) && o.absorbable && Math.sign(c.x - o.x) === Math.sign(o.vx) && Math.abs(c.x - o.x) < Math.abs(o.vx) * 9 + 50 && Math.abs(o.y - c.y + 10) < 60);   // M2-CPU-GLITCH: a kit that swallows shots (`box`: from this level on) lets go of whatever it was up to
    if (shot && cpuRand(c) < 0.05 * cpuLevelNum()) { const d = Math.sign(shot.x - c.x) || dir; M.ddT = 0; M.da = false; M.jumpHold = 0; delete inp.cstick; inp.attackPressed = inp.jump = inp.jumpPressed = inp.grabPressed = false; if (c.facing === d) cpuB(inp, 'd', d); else cpuStick(inp, d * 0.5, 0); }
    else if (KC.b && !c.shielding && !(M.ddT > 0) && !c.pending && !inp.attackPressed && !inp.grabPressed && !inp.jumpPressed && !inp.cstick && !inp.sideEdge && !inp.downEdge && !inp.dropFlick) for (const q of cpuRules(c)) {   // M2-CPU: the kit's rules for its specials (format: DEV_RULES "Fighter kits"); a rule rolls its dice only when it fits
      const dy = t.y - c.y; if (cpuLevelNum() < (q.lv || 1) || cpuLevelNum() > (q.to || 10) || (q.air !== undefined && q.air === c.onGround) || (q.at && (ad < q.at[0] || ad > q.at[1])) || (q.y ? dy < q.y[0] || dy > q.y[1] : Math.abs(dy) > 50) || (q.hp && (t.hp < q.hp[0] || t.hp > q.hp[1])) || (q.face && c.facing !== dir)) continue;
      if (q.room && (c.x + dir * q.room < stage.x || c.x + dir * q.room > stage.x + stage.w)) continue;
      if (q.full && !(c.stored && c.stored.n >= 3)) continue;   // M2-CPU-GLITCH: only with a full box
      if (q.store) { const n = c.stored ? c.stored.n : 0; if (n < q.store[0] || n > q.store[1]) continue; }   // M2-CPU-GOLEM: only with so much of a charge stored
      if (q.foe === 'shot' ? !projectiles.some(o => o.owner !== c.id && o.reflectable && Math.sign(c.x - o.x) === Math.sign(o.vx) && Math.abs(c.x - o.x) < Math.abs(o.vx) * 5 + 40 && Math.abs(o.y - c.y + 10) < 60) : q.foe === 'startup' ? !(M.rd && t.attackFrame > 0 && t.attackFrame <= atkData(t).startup - 3) : q.foe === 'shield' ? !(view && view.shielding) : q.foe === 'jab' ? !(view && /jab/.test(view.attackType || '')) : q.foe === 'sure' ? !cpuPick(c, t, [{ n: 'nspecial', s: 'sspecial', u: 'uspecial', d: 'dspecial' }[q.s] + (q.va ? ':' + q.va : '')]) : q.foe === 'ground' ? !t.onGround : q.foe === 'stuck' ? !(t.action && STUCK.includes(t.action.type) && t.action.dur - t.action.t > (q.need || 12)) : false) continue;
      if (cpuRand(c) >= (q.foe === 'startup' ? 1 : q.foe === 'shot' ? q.p * cpuLevelNum() : q.p * cpuLv().aggro)) continue;
      if (q.hop && c.onGround) { M.q = { s: q.s, d: dir, t: 0 }; break; }
      if (q.mv) cpuPress(c, inp, q.mv, dir); else cpuB(inp, q.s, dir); if (q.hold) { M.holdB = q.hold[0] + Math.floor(cpuRand(c) * (q.hold[1] - q.hold[0])); inp.specialHeld = M.holdB > 0; M.keepB = !!q.keep; } break;
    }
    // Use delayed view for reactive shield (M1-CPU-02)
    const threat = view && (view.attackFrame > 0 || (view.attackType && (view.attackType.includes('smash') || view.attackType.includes('special')))) && Math.abs(view.x - c.x) < 155;
    if ((ad < 110 || threat) && cpuRand(c) < 0.018 * cpuLv().shield * 1.03 && !c.action && c.onGround && c.attackFrame === 0) M.shield = true; // M1-CPU-02 shield *1.03
    else if (cpuRand(c) < 0.3) M.shield = false;
    if (M.shield && c.onGround) inp.shield = true;
      if (cpuLevelNum() >= 8 && c.shielding && c.onSoft && t.y > c.y + 30 && ad < 160) {   // M1-CPU-08b: shield drop onto a target below (analog band SHIELD_DROP_Y)
        inp.shield = true; cpuStick(inp, 0, (SHIELD_DROP_Y[0] + SHIELD_DROP_Y[1]) / 2);
        inp.attackPressed = inp.grabPressed = inp.jump = inp.jumpPressed = inp.dropFlick = inp.downEdge = false; inp.sideEdge = 0; inp.cstick = null;
      }
  }
  if (cpuEnabled && !dummy && c.attackFrame > 0 && c.hitThisMove && !c.pending) {   // M2-CPU: the next stage of a chain that hit: jab 2 / 3 (A), a dancing blade's next cut (B, up when it could take the stock)
    const m = atkData(c), nx = m.next; if (nx && nx[1] && c.sp && !c.sp.b && c.attackFrame >= nx[0] && c.attackFrame <= nx[1]) { if (cpuRand(c) < 0.03 * cpuLevelNum()) cpuB(inp, t.hp > 70 && cpuRand(c) < 0.6 ? 'u' : 'n', 0); }
    else if (/^jab2?$/.test(c.attackType) && c.attackFrame > m.startup + m.active && cpuRand(c) < 0.04 * cpuLevelNum()) inp.attackPressed = true;
  }
  if (cpuEnabled && !dummy && c.attackFrame > 0 && c.s.cpu && (c.s.cpu.busy || copyOf(c))) cpuBusy(c, t, inp, stage);   // M2-CPU-GOLEM: a move that asks for more input while it runs
  if (cpuEnabled && !dummy && c.attackFrame > 0 && c.attackAir && !c.onGround) {   // M1-CPU-04a: one L-cancel dice per aerial; one shield press when the feet will reach a platform top within about 4 updates
    if (M.lcFor !== c.attackType) { M.lcFor = c.attackType; M.lcGo = cpuLevelNum() >= 7 && cpuRand(c) < CPU_LCANCEL[cpuLevelNum() - 1]; }
    const fall = c.vy + c.kbVy, feet = c.y + 40;
    if (M.lcGo && fall > 0 && platforms.some(pl => c.x > pl.x - 4 && c.x < pl.x + pl.w + 4 && pl.y >= feet && pl.y - feet <= fall * 4)) { inp.shield = true; M.lcGo = false; }
  } else M.lcFor = null;
  inp.shieldPressed = inp.shieldPressed || (inp.shield && !M.prevShield); M.prevShield = inp.shield;
}
function cpuGround(c, t, M, inp) {   // M2-STG-14 (exact name): a CPU on a living stage: away from where it will hurt, over what comes along the ground, over a hole; true = this update is spent on it
  if (!(STAGES[currentStage] || {}).lives || c.ledge || c.hitstun > 0 || c.hitstop > 0 || c.attackFrame > 0 || c.action || c.jumpsquat > 0 || c.stocks <= 0) return false; const m = platforms[0], lv = cpuLevelNum(), lo = m.x + 20, hi = m.x + m.w - 20;
  if (c.wet && !c.onGround) { const P = platforms.filter(q => !q.gone && q.y < c.y + 30).sort((a, b) => Math.abs(a.x + a.w / 2 - c.x) - Math.abs(b.x + b.w / 2 - c.x))[0]; if (P) { cpuStick(inp, Math.sign(P.x + P.w / 2 - c.x), 0); if (M.frames % 20 === 0) { inp.jump = inp.jumpPressed = true; M.jumpHold = 14; } return true; } }   // out of the water
  if (!c.onGround || lv < 2) return false; const wall = platforms.find(q => q.main && q !== m && !q.gone && c.onPlat === 0 && q.y < m.y - 20 && q.y + q.depth > m.y - 60 && Math.sign(q.x + q.w / 2 - c.x) === Math.sign(t.x - c.x) && Math.min(Math.abs(q.x - c.x), Math.abs(q.x + q.w - c.x)) < 60 && Math.abs(t.x - c.x) > 60); if (wall && !wall.wall && cpuRand(c) < 0.2) { inp.jump = inp.jumpPressed = true; M.jumpHold = c.s.jumpsquat + 12; cpuStick(inp, Math.sign(t.x - c.x), 0); return true; }   // something stands in the way
  if (c.onPlat !== 0) return false; const L = badGround(currentStage, livingApi, 24 + lv * 5).filter(q => Math.abs(c.x - q.x) < q.r); if (!L.length) return false;
  if (L.some(q => q.jump)) { if (L.some(q => q.now || !q.wide)) { inp.jump = inp.jumpPressed = true; M.jumpHold = c.s.jumpsquat + 14; } return true; } const a = Math.min(...L.map(q => q.x - q.r)), b = Math.max(...L.map(q => q.x + q.r)); if (a <= lo && b >= hi) return false; cpuStick(inp, a > lo && (b >= hi || c.x - a < b - c.x) ? -1 : 1, 0); return true;
}
function cpuLeaks(c, t, inp) {   // M3-BOSS-02 (exact name): a CPU steps out from under a joint that is about to burst, away from a cable and off a pool under current (off any pool, when nobody is near); true = this update is spent on it
  const every = leakEvery(); if (!every || !c.onGround || c.ledge || c.hitstun > 0 || c.hitstop > 0 || c.attackFrame > 0 || c.action || c.jumpsquat > 0) return false;
  const L = STAGES.mainframe.leaks, Q = leaksAt(matchFrames, L, every), m = platforms[0], x = c.x - m.x, low = c.onPlat === 0, bad = [], q = Q.pool; if (Q.pour && Q.pour.t > -56) bad.push([Q.pour.x, L.w / 2 + 30]); if (low && q && (q.live || q.soon || Math.abs(t.x - c.x) > 220)) bad.push([q.x, L.poolW / 2 + 18]); if (low && Q.wire && Q.wire.t > -50) bad.push([Q.wire.x, L.wireR + 34]);
  const on = bad.filter(([a, r]) => Math.abs(x - a) < r); if (!on.length) return false; const lo = Math.min(...on.map(([a, r]) => a - r)), hi = Math.max(...on.map(([a, r]) => a + r)); cpuStick(inp, lo > 24 && (hi > m.w - 24 || x - lo < hi - x) ? -1 : 1, 0); return true;
}
function cpuLava(c, M, inp) {   // M2-STG-09 (exact name): a CPU goes up to a platform that stays dry before the lava arrives; true = this update is spent on it
  if (lavaTop(matchFrames + 100) > 1e5 || c.ledge || c.hitstun > 0 || c.hitstop > 0 || c.attackFrame > 0) return false; const hot = Math.min(lavaTop(), lavaTop(matchFrames + 60), lavaTop(matchFrames + 100)), feet = c.y + 40, dry = platforms.filter(q => !q.gone && q.y < hot - 8);
  if (c.onGround ? feet < hot - 6 : dry.some(q => q.y >= feet - 4 && c.x > q.x + 12 && c.x < q.x + q.w - 12)) return false;   // stands dry, or will land dry
  const cost = q => Math.abs(q.x + q.w / 2 - c.x) + Math.max(0, feet - q.y) * 0.7, up = dry.sort((a, b) => cost(a) - cost(b))[0]; if (!up) return false;
  const dx = up.x + up.w / 2 - c.x, over = Math.abs(dx) < up.w / 2 - 22; if (M.jumpHold > 0) { M.jumpHold--; inp.jump = true; } cpuStick(inp, over ? Math.sign(dx) * (c.onGround || Math.abs(dx) < 12 ? 0 : 0.4) : Math.sign(dx), 0);
  if (c.onGround) { if (over && c.jumpsquat === 0 && !c.action) { inp.jump = inp.jumpPressed = true; M.jumpHold = c.s.jumpsquat + 14; } }
  else if (feet > up.y - 6 && c.vy > -1.5) { if (c.jumps > 0) { inp.jump = inp.jumpPressed = true; } else if (!c.helpless && feet > hot - 70) { cpuStick(inp, Math.sign(dx) * (over ? 0.3 : 1), -1); inp.specialPressed = true; } }
  return true;
}
function partnerCopy(q, p, late) {   // M2-ENG-04 (exact name): what she presses while she is near him: his buttons of 6 updates ago. A press that finds her busy (hurt, landing, held) waits for up to 20 updates: that is a desync. A grab is his alone
  const inp = Object.assign({}, late), press = inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.cstick, stuck = q.hitstun > 0 || q.hitstop > 0 || q.shieldStun > 0 || !!q.action; inp.grabPressed = false;
  if (q.late && --q.late.t <= 0) q.late = null; if (press && stuck) q.late = { inp: Object.assign({}, inp), t: 20 }; else if (q.late && !stuck && actionable(q)) { const o = q.late.inp; q.late = null; return o; }
  if (!press && !q.late && q.onGround && p.onGround && actionable(q) && !inp.shield && !inp.down && Math.abs(p.y - q.y) < 60) {   // on her feet and nothing to do: with his stick at rest she closes up and turns with him, on the run she keeps step
    if (p.grabInfo) { const back = (p.x - q.x) * p.facing; if (back > 20) cpuStick(inp, p.facing * (back > 60 ? 1 : 0.5), 0); else { cpuStick(inp, 0, 0); q.facing = p.facing; } return inp; }   // he holds somebody: she steps up beside him
    const now = p.input || {}, d = p.x - 34 * p.facing - q.x, runs1 = Math.abs(now.stickX || 0) >= STICK.move; if (runs1 && Math.sign(d) === Math.sign(now.stickX) && Math.abs(d) > 12) cpuStick(inp, Math.sign(d), 0); else if (!runs1 || Math.abs(d) < 60) { if (Math.abs(d) > 16) cpuStick(inp, Math.sign(d) * (Math.abs(d) > 60 ? 1 : 0.5), 0); else { cpuStick(inp, 0, 0); if (q.facing !== p.facing && Math.abs(q.vx) < 1) q.facing = p.facing; } }
  }
  return inp;
}
function partnerAlone(q, p) {   // M2-ENG-04 (exact name): cut off from him: beside the stage, in trouble or with somebody near she thinks for herself, else she comes to him
  const m = cpuMain(q), foe = foesOf(q).find(o => Math.abs(o.x - q.x) < 52 && Math.abs(o.y - q.y) < 60), off = !q.onGround && (q.x < m.x - 6 || q.x > m.x + m.w + 6 || q.y > m.y);
  if (cpuEnabled && (q.ledge || off || foe || q.action || q.hitstun > 0)) { const was = thinking; thinkingTo(q); cpuThink(q, foe || cpuTarget(q)); thinkingTo(was); return q.input; }
  const inp = cpuBlankInput(), dx = p.x - q.x, dy = p.y - q.y, dir = Math.sign(dx) || 1, x = q.x + dir * 46, edge = q.onGround && !platforms.some(b => x > b.x && x < b.x + b.w && b.y >= q.y + 30 && b.y < q.y + 240); if (Math.abs(dx) > 26 && !(edge && (p.x < m.x || p.x > m.x + m.w))) cpuStick(inp, dir, 0);
  if (q.onGround) { if ((dy < -80 && Math.abs(dx) < 200) || (edge && inp.stickX)) inp.jump = inp.jumpPressed = true; else if (dy > 80 && q.onSoft && Math.abs(dx) < 160) { cpuStick(inp, 0, 1); inp.dropFlick = true; } } else { inp.jump = q.vy < 0; if (q.vy > 0 && q.jumps > 0 && dy < -50) inp.jump = inp.jumpPressed = true; }
  return inp;
}
export function stepPartners() {   // M2-ENG-04 (exact name): after everybody else has acted
  for (let i = mains.length; i < players.length; i++) {
    const q = players[i], p = players[q.lead]; if (q.stocks <= 0) continue; const T = q.tape || (q.tape = []); T.push(Object.assign({}, p.input)); const late = T.length > PARTNER_DELAY ? T.shift() : cpuBlankInput(), dx = Math.abs(p.x - q.x), dy = Math.abs(p.y - q.y);
    if (p.cpu && p.cpu.swing) { q.late = { inp: Object.assign(cpuBlankInput(), { cstick: { x: p.cpu.swing, y: 0 } }), t: 20 }; p.cpu.swing = 0; }
    q.apart = q.apart ? dx > PARTNER_NEAR[0] || dy > PARTNER_NEAR[1] : dx > PARTNER_FAR[0] || dy > PARTNER_FAR[1]; q.input = q.apart ? partnerAlone(q, p) : partnerCopy(q, p, late); controlPlayer(q, q.input);
  }
}
