// Bodies: where arms, legs, head and weapon are in every pose, and what of them hits and can be hit.
import { Math } from './exact.js';
import { SPECIAL_MOVES } from '../data/actions.js';
import { ARM_POSES, ATTACK_ARMS, FOREARM, UPPER_ARM } from '../data/arms.js';
import { attacks } from '../data/attacks.js';
import { CHARGE_BONUS, SQUAT_FRAMES, STANDUP_FRAMES } from '../data/const.js';
import { FIGHTERS } from '../data/fighters.js';
import { HITBOXES } from '../data/hitboxes.js';
import { AIR_LEGS, GROUND_STANCE, SHIN, THIGH } from '../data/legs.js';
import { ballEnd, boxLive, ownMove, poseAt } from './kit.js';
import { players } from './world.js';
import { actionData } from './moves.js';

for (const t in HITBOXES) attacks[t].hitboxes = HITBOXES[t];
// World-space hitbox circles of p's current attack; empty outside its active frames.
export function activeHitboxes(p) {
  if (!p.attackFrame || !p.attackType || !attacks[p.attackType]) return [];
  const atk = atkData(p);
  if (p.attackFrame <= atk.startup || p.attackFrame > atk.startup + atk.active) return [];
  const hand = handWorld(p), foot = footWorld(p);
  const list = [], fr = p.attackFrame - heavyShift(p, atk);
  moveBoxes(p).forEach((h, k) => {   // M2-ENG-02: k = the circle's index in moveBoxes(p); a circle with `frames` is live only on those
    if (!boxLive(h, fr)) return;
    const o = h.joint === 'hand' ? hand : h.joint === 'foot' ? foot : h.joint === 'foot2' ? feetWorld(p)[1] : h.joint === 'head' ? headWorld(p) : h.joint === 'weapon' ? weaponAt(p, h.at) : h.joint === 'tip' && p.sp && p.sp.x !== undefined ? { x: hand.x + (p.sp.x - hand.x) * (h.at || 1), y: hand.y + (p.sp.y - hand.y) * (h.at || 1) } : { x: p.x, y: p.y };   // tip = the end of a chain or line (p.sp.x, p.sp.y), at = how far out
   
    const z = (p.s && p.s.scale) || 1, at = z === 1 ? { x: o.x + (h.dx || 0) * p.facing, y: o.y + (h.dy || 0) } : h.joint === 'body' ? sized(p, { x: p.x + (h.dx || 0) * p.facing, y: p.y + (h.dy || 0) }) : { x: o.x + (h.dx || 0) * p.facing * z, y: o.y + (h.dy || 0) * z };
    list.push({ x: at.x, y: at.y, r: h.r * z, k });
  });
  if (p.hbPrev && p.hbPrev.type === p.attackType && p.hbPrev.frame === p.attackFrame - 1 && p.hbPrev.list) {
    list.forEach(h => { const q = p.hbPrev.list.find(o => o.k === h.k); if (q) { h.px = q.x; h.py = q.y; } });
  }
  return list;
}
export function moveBoxes(p) { const m = ownMove(p); return (m && m.hitboxes) || (attacks[p.attackType] && attacks[p.attackType].hitboxes) || []; }   // M2-ENG-02 (exact name): the circles of p's move, its kit's or the shared ones
export function heavyShift(p, atk) { return p.heavy ? atk.startup - ((ownMove(p) || {}).startup ?? attacks[p.attackType].startup) : 0; }   // a heavy move's longer startup moves its frame windows back
// Light vs heavy: tap the button = light, hold it HEAVY_HOLD frames = heavy.
// On the ground, heavy A is a different move (smash). Aerials and specials get a heavy version:
// slower and stronger.
function heavyOf(a) {
  return Object.assign({}, a, {
    startup: a.startup + 3, recovery: a.recovery + 4,
    dmg: Math.round(a.dmg * 1.4), bkb: a.bkb * 1.15, kbg: a.kbg * 1.1,
    selfVel: a.selfVel && a.selfVel * 1.35, rise: a.rise && a.rise * 1.25, stomp: a.stomp && a.stomp * 1.2, autocancel: a.autocancel && a.autocancel + 7
  });
}
function powerIn(p, own) { const k = (FIGHTERS[p.fighter] || {}).power || 1; return p.s.power === k ? own : own * p.s.power / k; }   // M2-FTR-MIMIC (exact name): a swallowed move keeps the power of the one who did it first (`power` in the move), times what his own size does to his
export function atkData(p, hb) {
  let a = attacks[p.attackType];
  const ov = p.s && ownMove(p);   // per-fighter unique moves (FIGHTERS[key].moves), the picked variant and temporary overrides
  if (ov) a = Object.assign({}, a, ov);
  if (hb) {
    if (hb.dmg != null) a = Object.assign({}, a, { dmg: hb.dmg });
    if (hb.bkb != null) a = Object.assign({}, a, { bkb: hb.bkb });
    if (hb.kbg != null) a = Object.assign({}, a, { kbg: hb.kbg });
    if (hb.angle != null) a = Object.assign({}, a, { angle: hb.angle });
    for (const k of ['setKB', 'electric', 'effect', 'shield']) if (hb[k] != null) a = Object.assign({}, a, { [k]: hb[k] });   // M2-ENG-02
  }
  if (p.heavy) a = heavyOf(a);
  const mult = (p.chargeMult || 1) * (a.power ? powerIn(p, a.power) : p.s ? p.s.power : 1);
  if (mult !== 1) a = Object.assign({}, a, { dmg: Math.round(a.dmg * mult) });
  return p.sp && p.sp.dmg != null ? Object.assign({}, a, { dmg: p.sp.dmg }) : a;   // a counter's strike carries its own damage
}
// ---------- Articulated arms (shoulder -> elbow -> hand) ----------
// Angles in degrees, facing-local, y down. S: 0 = hanging down, 90 = forward, 180 = up, <0 = behind.
// E: elbow bend relative to the upper arm, 0 = straight, + bends forward/up. Clamped 0..150.
const clampE = e => Math.max(0, Math.min(150, e));
// Target arm angles for a player this frame: { nS, nE, fS, fE, snap }
function armTarget(p) {
  const t = poseClock(p);
  const pose = (P) => ({ nS: P.near[0], nE: P.near[1], fS: P.far[0], fE: P.far[1] });
  const ap = actionPose(p);
  if (ap) return Object.assign({}, ap.arms, { snap: !!(p.action && /grab|throw|pummel|ledgeattack/.test(p.action.type)) });
  if (p.ledge) return pose(ARM_POSES.ledge);
  const kp = kitPose(p); if (kp && kp.arms) return { nS: kp.arms[0], nE: kp.arms[1], fS: kp.arms[2], fE: kp.arms[3], snap: true };   // M2-ENG-02
  if (p.attackFrame > 0 && p.attackType && ATTACK_ARMS[p.attackType]) {
    const atk = atkData(p), A = atk.arms || ATTACK_ARMS[p.attackType], f = p.attackFrame;
    if (f <= atk.startup) return { nS: A.wind[0], nE: A.wind[1], fS: A.far[0], fE: A.far[1] };
    if (f <= atk.startup + atk.active) { const fs = A.farStrike || A.far; return { nS: A.strike[0], nE: A.strike[1], fS: fs[0], fE: fs[1], snap: true }; }
    // recovery: fall through to the movement pose and ease back
  }
  if (p.tumble) {
    const ph = t * 0.35;
    return { nS: Math.sin(ph) * 90, nE: 60 + Math.sin(ph * 1.3) * 30, fS: Math.sin(ph + Math.PI) * 90, fE: 60 + Math.sin(ph * 1.3 + Math.PI) * 30 };
  }
  if (p.hitstun > 0) return pose(ARM_POSES.hitstun);
  if (p.shielding) return pose(ARM_POSES.shield);
  if (p.teeter && p.onGround) return pose(ARM_POSES.teeter);
  if (p.onGround && p.moonT > 0) return pose(ARM_POSES.moonwalk);   // M1-ART-01b
  if (p.onGround && p.turnT > 0) return pose(ARM_POSES.turn);
  if (!p.onGround) {
    if (p.helpless) return pose(ARM_POSES.helpless);
    if (p.fastFalling) return pose(ARM_POSES.fastfall);
    return pose(p.vy < 0 ? ARM_POSES.jump : ARM_POSES.fall);
  }
  if (Math.abs(p.vx) > p.s.dash * 0.7) {
    const ph = t * 0.185;
    return { nS: 10 + Math.sin(ph + Math.PI) * 50, nE: 80, fS: 10 + Math.sin(ph) * 50, fE: 80 };
  }
  const bob = Math.sin(t * 0.075) * 4;   // idle, walking and crouching keep the guard up
  if (p.s.guard) return { nS: p.s.guard[0] + bob, nE: p.s.guard[1], fS: p.s.guard[2] + bob, fE: p.s.guard[3] };   // M2-ENG-09: a kit's own guard (a sword held forward)
  return { nS: ARM_POSES.idle.near[0] + bob, nE: ARM_POSES.idle.near[1], fS: ARM_POSES.idle.far[0] + bob, fE: ARM_POSES.idle.far[1] };
}
function kitPose(p) {   // M2-ENG-02 (exact name): the pose of p's move from its kit's keyframes, else null
  const m = p.attackFrame > 0 && !p.action ? ownMove(p) : null;
  return m && m.poses ? poseAt(m.poses, p.attackFrame - (p.heavy ? heavyShift(p, atkData(p)) : 0), p.s.snap) : null;
}
function poseClock(p) { const n = p.s && p.s.snap; return n ? p.animT - p.animT % n : p.animT; }   // M2-FTR-GLITCH (exact name): the clock of standing, walking and falling; a kit with `snap` moves on every so many updates only
// Called once per sim frame (skipped during hitstop, so swings freeze on impact).
export function updateArms(p) {
  p.animT++;
  const tg = armTarget(p);
  const k = p.s && p.s.snap ? 1 : tg.snap ? 0.7 : 0.45; // ~3 frames to settle, strikes land faster
  if (!p.arm) p.arm = { nS: tg.nS, nE: tg.nE, fS: tg.fS, fE: tg.fE };
  for (const key of ['nS', 'nE', 'fS', 'fE']) p.arm[key] += (tg[key] - p.arm[key]) * k;
  p.arm.nE = clampE(p.arm.nE); p.arm.fE = clampE(p.arm.fE);
  if (p.s.look === 'shroom') { const o = capTarget(p); p.lid = p.lid === undefined ? o : p.lid + (o - p.lid) * 0.5; }   // M2-FTR-SHROOM
  if (p.s.look === 'chest') { const o = lidTarget(p); p.lid = p.lid === undefined ? o : p.lid + (o - p.lid) * (p.attackFrame > 0 ? 0.6 : 0.35); if (!(p.attackFrame > 0)) for (const q of ['nS', 'fS']) p.arm[q] -= 360 * Math.round((p.arm[q] - tg[q]) / 360); }   // M2-FTR-MIMIC
  if (p.s.weapon) { const q = kitPose(p) || (p.action && p.action.type === 'taunt' ? poseAt(p.action.poses || actionData(p, 'taunt').poses, p.action.t) : null), H = p.s.weapon.hold, w = q && q.w !== undefined ? q.w : (H && H[p.crouching ? 'crouch' : p.shielding ? 'shield' : p.onGround ? '' : 'air']) || p.s.weapon.rest || 0; if (p.s.weapon.slide) { const g = q && q.g !== undefined ? q.g : p.s.weapon.grip; p.wg = p.wg === undefined ? g : p.wg + (g - p.wg) * k; if (Math.abs(w - p.wa) > 180) p.wa += 360 * Math.round((w - p.wa) / 360); }   // M2-FTR-LANCER: a pole slides through the hands; whole turns of it are forgotten
    p.wa = p.wa === undefined ? w : p.wa + (w - p.wa) * k; }   // M2-ENG-09: the weapon's angle off the forearm, eased like the arm
}
function capTarget(p) {   // M2-FTR-SHROOM (exact name): how far the cap is off his head: the pose's `o`, else the air under it
  const q = kitPose(p); if (q && q.o !== undefined) return q.o; if (p.hitstun > 0 || p.tumble) return 0.5; return p.onGround ? (p.landT > 0 ? -0.18 : 0) : Math.max(-0.1, Math.min(0.5, p.vy * 0.04));
}
function lidTarget(p) {   // M2-FTR-MIMIC (exact name): how far the lid is open: the pose's `o`, else what he is doing; below 0 = shut tight, eyes and all
  const q = kitPose(p) || (p.action && p.action.type === 'taunt' ? poseAt(p.action.poses || actionData(p, 'taunt').poses, p.action.t) : null); if (q && q.o !== undefined) return q.o; const t = p.animT;
  if (p.shielding || p.action && /roll|spotdodge|airdodge|tech/.test(p.action.type)) return 0; if (p.hitstun > 0 || p.tumble) return 0.55 + 0.35 * Math.sin(t * 0.7); if (p.action && /hold|pummel/.test(p.action.type)) return 0.1 + 0.25 * Math.max(0, Math.sin(t * 0.4));
  return p.onGround ? 0.22 + 0.06 * Math.sin(t * 0.075) + Math.min(0.14, Math.abs(p.vx) * 0.02) * Math.abs(Math.sin(t * 0.3)) : p.vy < 0 ? 0.12 : 0.42;
}
// Joint positions in facing-local space relative to the shoulder.
export function armJoints(S, E) {
  const s = S * Math.PI / 180, e = (S + clampE(E)) * Math.PI / 180;
  const ex = UPPER_ARM * Math.sin(s), ey = UPPER_ARM * Math.cos(s);
  return { ex, ey, hx: ex + FOREARM * Math.sin(e), hy: ey + FOREARM * Math.cos(e) };
}
// ---------- Articulated legs (hip -> knee -> foot) ----------
// Angles in degrees, facing-local, y down. H: hip angle, 0 = straight down, + = forward.
// K: knee bend, 0 = straight, + folds the shin BACK (knees only bend one way). Clamped 0..150.
// On the ground, feet are planted with 2-bone IK; in the air, legs use fixed FK poses.
const clampK = k => Math.max(0, Math.min(150, k));
// Body tilt (degrees) and head height; shared by the sim (for foot planting) and the renderer.
// Grounded crouch (hold down, standing still). Used by poses and by hitTest (crouching ducks high attacks).
function isCrouched(p) {
  return p.onGround && !p.attackFrame && !p.action && !p.shielding && !p.hitstun && !!(p.input && p.input.down) && Math.abs(p.vx) < 1.5;
}
function isCrawling(p) { return p.onGround && p.crouching && p.crouchT > SQUAT_FRAMES && !!p.s && p.s.crawl > 0 && Math.abs(p.vx) > 0.1 && !p.attackFrame && !p.action && !p.hitstun; }   // M2-MECH-01c (exact name): deriveState's 'crawl' condition, live within the update
// Low profile: crouching or sliding. High attacks (the haymaker) pass over it.
export function isLowProfile(p) {
  return p.onGround && (p.crouching || isCrouched(p) || !!(p.action && p.action.type === 'slide'));
}
export function bodyPose(p) {
  const t = poseClock(p);
  let tilt = 0, headY = -50, pivot = 0;
  const attacking = p.attackFrame > 0;
  const ap = actionPose(p);
  if (ap) {
    if (ap.type === 'runbrake') return { tilt: 18 * p.facing, headY: -48, pivot: 0 };
    return { tilt: ap.tilt || 0, headY: -50, pivot: ap.pivot || 0 };
  }
  if (p.ledge) return { tilt: -12, headY: -45 };
  if (p.tumble) tilt = (t * 0.476 * 180 / Math.PI) % 360 * p.facing;
  else if (attacking) {
    const T = { jab: 4, ftilt: 8, utilt: 4, dtilt: 15, nair: 5, fair: 7, bair: -7, dair: 20, fsmash: 5, usmash: -18, uair: -15, dashatk: 10, dsmash: 10, nspecial: 8, sspecial: 6, uspecial: -10, dspecial: 18 };
    tilt = (T[p.attackType] || 6) * p.facing;   // lean is relative to facing
    const um = atkData(p);                      // per-fighter unique-move look (FIGHTERS[key].moves): lean / spin
    if (um.lean !== undefined) tilt = um.lean * p.facing; if (um.pivot) pivot = um.pivot; if (um.headY) headY = um.headY;   // M2-FTR-GOLEM: what a spinning move turns around, and how far the head is pulled in
    const kp = kitPose(p); if (kp && kp.lean !== undefined) tilt = kp.lean * p.facing;   // M2-ENG-02
    if (um.spin && p.attackFrame > um.startup) tilt = Math.min(1, (p.attackFrame - um.startup) / (um.active + 6)) * 360 * um.spin * p.facing;
    if (p.sp && p.sp.tilt !== undefined) tilt = p.sp.tilt;   // M2-ENG-02: a special may turn the whole body (world degrees)
    if (p.attackType === 'dtilt') headY = -42;
  } else if (p.hitstun > 0) tilt = 15 * p.facing;
  else if (!p.onGround) tilt = (p.vy < -2 ? -8 : (p.vy > 2 ? 6 : 0)) * p.facing;
  else if (isCrawling(p)) { tilt = 24 * p.facing; headY = -36; }   // M2-MECH-01c: the body leans low over the crawl
  else if (isCrouched(p)) { tilt = 14 * p.facing; headY = -40; }
  else if (Math.abs(p.vx) > 1.5) tilt = p.facing * 10;
  else headY = -50 + Math.sin(t * 0.093) * 1.5;
  return { tilt, headY, pivot };
}
// Solve a 2-bone leg so the foot lands on (tx, ty) in facing-local space. Returns [H, K] in degrees.
function solveLeg(tx, ty) {
  const d = Math.max(1, Math.min(THIGH + SHIN - 0.001, Math.hypot(tx, ty)));
  const a = Math.atan2(tx, ty);
  const A = Math.acos(Math.max(-1, Math.min(1, (d * d + THIGH * THIGH - SHIN * SHIN) / (2 * d * THIGH))));
  const H = a + A; // knee forward
  const kx = THIGH * Math.sin(H), ky = THIGH * Math.cos(H);
  const shin = Math.atan2(tx - kx, ty - ky);
  return [H * 180 / Math.PI, clampK((H - shin) * 180 / Math.PI)];
}
// Facing-local foot target for a world-relative offset (forward-positive fx, fy down), undoing body tilt.
function plantFoot(p, tiltDeg, fx, fy) {
  const th = tiltDeg * Math.PI / 180;
  const wx = fx * p.facing, wy = fy;
  const rx = wx * Math.cos(th) + wy * Math.sin(th);
  const ry = -wx * Math.sin(th) + wy * Math.cos(th);
  return solveLeg(rx * p.facing, ry);
}
function legTarget(p) {
  const t = poseClock(p);
  const bp = bodyPose(p);
  const fk = L => ({ nH: L.near[0], nK: L.near[1], fH: L.far[0], fK: L.far[1], drop: 0 });
  const ap = actionPose(p);
  if (ap) {
    if (ap.fk || !p.onGround) { const F = ap.fk || [25, 35, -10, 25]; return { nH: F[0], nK: F[1], fH: F[2], fK: F[3], drop: ap.drop || 0 }; }
    const drop = ap.drop || 0, floor = 40 - drop;
    const n = plantFoot(p, bp.tilt, ap.stance.near, floor), f = plantFoot(p, bp.tilt, ap.stance.far, floor);
    return { nH: n[0], nK: n[1], fH: f[0], fK: f[1], drop, planted: true };
  }
  if (p.ledge) return fk(AIR_LEGS.ledge);
  const kp = kitPose(p); if (kp && kp.legs) return { nH: kp.legs[0], nK: kp.legs[1], fH: kp.legs[2], fK: kp.legs[3], drop: kp.drop, snap: true };   // M2-ENG-02
  if (!p.onGround) {
    if (p.tumble) { const ph = t * 0.3; return { nH: Math.sin(ph) * 60, nK: 70 + Math.sin(ph * 1.4) * 30, fH: Math.sin(ph + 2) * 60, fK: 70 + Math.sin(ph * 1.4 + 2) * 30, drop: 0 }; }
    if (p.attackFrame > 0 && AIR_LEGS[p.attackType]) {
      const L = AIR_LEGS[p.attackType], atk = atkData(p);
      if (L.strikeNear && p.attackFrame > atk.startup && p.attackFrame <= atk.startup + atk.active + 4)
        return { nH: L.strikeNear[0], nK: L.strikeNear[1], fH: L.strikeFar[0], fK: L.strikeFar[1], drop: 0, snap: true };
      return fk(L);
    }
    if (p.hitstun > 0) return fk(AIR_LEGS.hitstun);
    if (p.helpless) return fk(AIR_LEGS.helpless);
    if (p.fastFalling) return fk(AIR_LEGS.fastfall);
    return fk(p.vy < 0 ? AIR_LEGS.jump : AIR_LEGS.fall);
  }
  // Grounded: plant both feet on the floor (y = 40 below the hip, raised by the hip drop).
  let st = p.s.stand || GROUND_STANCE.idle, drop = st.drop, nearLift = 0, farLift = 0, nearX, farX;   // M2-FTR-OGRE: a kit's own way of standing (`stand`)
  const atkStance = p.attackFrame > 0 && GROUND_STANCE[(ownMove(p) || {}).stance || p.attackType];   // M2-FTR-BRICK: a kit move may stand like another one
  if (atkStance) {
    st = atkStance; drop = st.drop;
    if (st.windDrop && p.attackFrame <= atkData(p).startup) drop = st.windDrop;
    if (st.sweep) {   // foot travels from sweep[0] to sweep[1] across the active frames
      const atk = atkData(p), k = Math.max(0, Math.min(1, (p.attackFrame - atk.startup) / Math.max(1, atk.active)));
      st = { near: st.sweep[0] + (st.sweep[1] - st.sweep[0]) * ease(k), far: st.far };
    }
  } else if (p.hitstun > 0) { st = GROUND_STANCE.hitstun; drop = st.drop; }
  else if (p.jumpsquat > 0) { st = GROUND_STANCE.jumpsquat; drop = st.drop; }
  else if (p.moonT > 0) { st = GROUND_STANCE.moonwalk; drop = st.drop; }   // M1-ART-01b
  else if (p.turnT > 0) { st = GROUND_STANCE.turn; drop = st.drop; }
  else if (p.landT > 0) { st = GROUND_STANCE.land; drop = st.drop * p.landT / 4; }
  else if (p.shielding) { st = GROUND_STANCE.shield; drop = st.drop; }
  else if (isCrouched(p)) { st = GROUND_STANCE.crouch; drop = st.drop * Math.min(1, (p.crouchT || SQUAT_FRAMES) / SQUAT_FRAMES); }   // M1-MOV-05a: squat lowers over 3 frames
  else if (p.standT > 0 && Math.abs(p.vx) <= 0.5) { st = GROUND_STANCE.crouch; drop = st.drop * p.standT / (STANDUP_FRAMES + 1); }   // M1-MOV-05a: stand-up rises over 6 frames
  nearX = st.near; farX = st.far;
  if ((!p.attackFrame || (ownMove(p) || {}).walks) && Math.abs(p.vx) > 1.5 && p.jumpsquat === 0 && !(p.moonT > 0)) {   // M1-ART-01b: the moonwalk keeps its stance (it slides backward faster than 1.5)
    // Run cycle: feet stride +/-22, the swinging foot lifts up to 12.
    const ph = t * 0.185;
    nearX = Math.sin(ph) * 22; farX = Math.sin(ph + Math.PI) * 22;
    nearLift = Math.max(0, Math.cos(ph)) * 12; farLift = Math.max(0, Math.cos(ph + Math.PI)) * 12;
    drop = 6; // hips low enough that a full stride still reaches the floor
  }
  if (isCrawling(p)) { const ph = t * 0.2; st = GROUND_STANCE.crawl; drop = st.drop; nearX = st.near + Math.sin(ph) * 10; farX = st.far - Math.sin(ph) * 10; nearLift = Math.max(0, Math.cos(ph)) * 4; farLift = Math.max(0, -Math.cos(ph)) * 4; }   // M2-MECH-01c: the crawl stance, feet shuffling +-10
  const floor = 40 - drop;
  const n = plantFoot(p, bp.tilt, nearX, floor - nearLift);
  const f = plantFoot(p, bp.tilt, farX, floor - farLift);
  return { nH: n[0], nK: n[1], fH: f[0], fK: f[1], drop, planted: true };
}
// Called once per sim frame, after hitstop (so legs freeze on impact too).
export function updateLegs(p) {
  if (p.onGround && !p.wasGround) p.landT = 4;
  else if (p.landT > 0) p.landT--;
  if (p.onGround && !p.wasGround && p.attackAir && p.attackType && attacks[p.attackType] && attacks[p.attackType].autocancel && p.attackFrame >= attacks[p.attackType].autocancel) {
    p.attackFrame = 0; p.attackType = null; p.attackAir = false;
  }
  p.wasGround = p.onGround;
  p.groundFrames = p.onGround ? (p.groundFrames || 0) + 1 : 0;
  const tg = legTarget(p);
  // Planted feet track exactly once settled on the ground; everything else eases (~3 frames).
  const k = (tg.planted && p.groundFrames > 3) || (p.s && p.s.snap) ? 1 : (tg.snap ? 0.7 : 0.45);
  if (!p.leg) p.leg = { nH: tg.nH, nK: tg.nK, fH: tg.fH, fK: tg.fK, drop: tg.drop };
  for (const key of ['nH', 'nK', 'fH', 'fK', 'drop']) p.leg[key] += (tg[key] - p.leg[key]) * k;
  p.leg.nK = clampK(p.leg.nK); p.leg.fK = clampK(p.leg.fK);
  updateTrail(p);
}
// M2-ITM-14: a body of another size (kit stat `scale`): every point of it is moved about the feet, every radius grows with it.
export function sized(p, q) { const k = p.s && p.s.scale; return k && k !== 1 ? { x: p.x + (q.x - p.x) * k, y: p.y + 40 + (q.y - p.y - 40) * k } : q; }   // (exact name)
// M2-FTR-PUFF: a round fighter's body circle in the world: { x, y, r, sq (1 = round, less = squashed by a crouch), th (lean) }; limbs turn around its centre.
export function ballBody(p) { const b = p.s.ball, drop = p.leg ? p.leg.drop : 0, sq = Math.max(0.7, Math.min(1.12, 1 - drop * 0.013)); return { x: p.x, y: p.y + b.y + drop * 0.3 + b.r * (1 - sq) * 0.8, r: b.r, sq, th: bodyPose(p).tilt * Math.PI / 180 }; }   // (exact name)
function ballPoint(p, x, y, k) { const B = ballBody(p), e = ballEnd(p.s.ball, x, y, k), lx = e.x * p.facing, c = Math.cos(B.th), s = Math.sin(B.th); return { x: B.x + lx * c - e.y * s, y: B.y + lx * s + e.y * c }; }   // (exact name)
// World position of the near hand.
const LIMB_OF = { hand: 'hand', hands: 'hand', foot: 'foot', feet: 'foot' };   // `reach`: which limb a name means; the plural = both of them
function reachOf(p, limb) {   // M2-FTR-MORE (exact name): how much longer than it is a limb is just now: what a behaviour says (p.sp.len, p.sp.limb), or the move's own `reach: { limb, len, more }`: out with the blow, back afterwards; `more` = that much on top with the whole charge, or as a heavy blow
  if (!p.s || !p.s.springy) return 0; if (p.sp && p.sp.len !== undefined) return LIMB_OF[p.sp.limb] === limb ? p.sp.len : 0; const m = p.attackFrame > 0 && p.attackType ? ownMove(p) : null, R = m && m.reach; if (!R || LIMB_OF[R.limb] !== limb) return 0;
  const f = p.attackFrame - heavyShift(p, m), s = m.startup, e = s + m.active, k = p.heavy ? 1 : Math.max(0, Math.min(1, ((p.chargeMult || 1) - 1) / CHARGE_BONUS)); return (R.len + (R.more || 0) * k) * (f < s ? 0 : f <= e + 1 ? Math.min(1, (f - s + 1) / 2) : Math.max(0, 1 - (f - e - 1) / Math.max(1, m.recovery * 0.6)));
}
export function longer(p, j, limb, far) { const n = (p.sp && p.sp.limb) || ((ownMove(p) || {}).reach || {}).limb || '', L = far && n !== 'hands' && n !== 'feet' ? 0 : reachOf(p, limb); if (!L) return j; const x = limb === 'hand' ? 'hx' : 'fx', y = limb === 'hand' ? 'hy' : 'fy', d = Math.hypot(j[x], j[y]) || 1; return Object.assign({}, j, { [x]: j[x] * (1 + L / d), [y]: j[y] * (1 + L / d) }); }   // (exact name) the limb with that added, along its own line; far = the other one, which only goes along with 'hands' and 'feet'
export function handWorld(p) {
  if (p.s && p.s.ball) { const a = p.arm || { nS: 15, nE: 30 }, j = armJoints(a.nS, a.nE); return sized(p, ballPoint(p, j.hx, j.hy, p.s.ball.arm)); }
  const bp = bodyPose(p), arm = p.arm || { nS: 15, nE: 30 }, drop = p.leg ? p.leg.drop : 0;
  const j = longer(p, armJoints(arm.nS, arm.nE), 'hand'), sy = bp.headY + 28;
  const lx = j.hx * p.facing, ly = sy + j.hy, th = bp.tilt * Math.PI / 180;
  return sized(p, { x: p.x + lx * Math.cos(th) - ly * Math.sin(th), y: p.y + drop + lx * Math.sin(th) + ly * Math.cos(th) });
}
// M2-ENG-09: the held weapon in the world, from its butt (x0, y0) to its tip (x1, y1); kit.weapon = { len, grip (where the hand holds it, 0 = the butt), rest, style }.
export function weaponAngle(p) { const arm = p.arm || { nS: 15, nE: 30 }, j = armJoints(arm.nS, arm.nE), b = p.s && p.s.ball; return (b ? Math.atan2(j.hx, j.hy) : Math.atan2(j.hx - j.ex, j.hy - j.ey)) + (p.wa || 0) * Math.PI / 180; }   // (exact name): along the forearm (a round fighter: along the arm), plus the pose's turn
export function weaponLen(p) { const m = p.attackFrame > 0 ? ownMove(p) : null; return p.s.weapon.len * ((m && m.len) || 1); }   // M2-ITM-05: a move may lengthen the weapon (`len`)
export function weaponGrip(p) { const W = p.s.weapon; return W.slide && p.wg !== undefined ? p.wg : W.grip || 0; }   // (exact name) where on the weapon the near hand is, 0 = its back end
function weaponLine(p) {   // (exact name)
  const W = p.s && p.s.weapon; if (!W) return null;
  const H = handWorld(p), a = weaponAngle(p), th = bodyPose(p).tilt * Math.PI / 180, c = Math.cos(th), s = Math.sin(th), lx = Math.sin(a) * p.facing, ly = Math.cos(a), dx = lx * c - ly * s, dy = lx * s + ly * c, L = weaponLen(p) * (p.s.scale || 1), g = weaponGrip(p);
  return { x0: H.x - dx * g * L, y0: H.y - dy * g * L, x1: H.x + dx * (1 - g) * L, y1: H.y + dy * (1 - g) * L };
}
export function weaponAt(p, k) { const L = weaponLine(p); return L ? { x: L.x0 + (L.x1 - L.x0) * k, y: L.y0 + (L.y1 - L.y0) * k } : handWorld(p); }
// Swing trail: the hand's path during a move's swing. A moves leave a white trail, B moves a pink one.
function updateTrail(p) {
  p.hand = handWorld(p);
  let swinging = false;
  if (p.attackFrame > 0 && p.attackType) {
    const atk = atkData(p);
    swinging = p.attackFrame >= atk.startup - 1 && p.attackFrame <= atk.startup + atk.active + 2;
  } else if (p.action) {
    const a = p.action;
    swinging = (a.type === 'grab' && a.t >= 6 && a.t <= 11) || (a.type === 'pummel' && a.t >= 5 && a.t <= 10) ||
               (a.type === 'throw' && a.t >= 5 && a.t <= 10) || (a.type === 'ledgeattack' && a.t >= (a.hitWin || [25, 34])[0] - 3 && a.t <= (a.hitWin || [25, 34])[1]);
  }
  if (swinging) {
    const tb = p.attackType && attacks[p.attackType] ? moveBoxes(p)[0] : null, tp = tb && tb.joint === 'weapon' ? weaponAt(p, 1) : tb && tb.joint === 'foot' && p.leg ? feetWorld(p)[0] : tb && tb.joint === 'head' ? headWorld(p) : p.hand;   // a kick's trail is the foot, a sword's its tip
    p.trail.push(tb && tb.joint === 'weapon' ? { x: tp.x, y: tp.y, s: p.attackFrame <= atkData(p).startup || p.attackFrame > atkData(p).startup + atkData(p).active ? 1 : 0 } : { x: tp.x, y: tp.y });
    if (p.trail.length > 8) p.trail.shift();
    p.trailKind = p.attackType && SPECIAL_MOVES.has(p.attackType) ? 'B' : 'A';
    p.trailHeavy = !!(p.heavy || (p.chargeMult > 1.05) || /smash/.test(p.attackType || ''));
  } else if (p.trail.length) p.trail.shift();
}
export function legJoints(H, K) {
  const h = H * Math.PI / 180, s = (H - clampK(K)) * Math.PI / 180;
  const kx = THIGH * Math.sin(h), ky = THIGH * Math.cos(h);
  return { kx, ky, fx: kx + SHIN * Math.sin(s), fy: ky + SHIN * Math.cos(s) };
}
// World positions of both feet (used by tests).
export function feetWorld(p) {
  const leg = p.leg || { nH: 15, nK: 5, fH: -15, fK: 5, drop: 0 };   // standing: a move that is active on the very first update of a match comes before the first pose
  if (p.s && p.s.ball) return [[leg.nH, leg.nK], [leg.fH, leg.fK]].map(([H, K]) => { const j = legJoints(H, K); return sized(p, ballPoint(p, j.fx, j.fy, p.s.ball.leg)); });
  const bp = bodyPose(p), th = bp.tilt * Math.PI / 180;
  return [[leg.nH, leg.nK], [leg.fH, leg.fK]].map(([H, K], i) => {
    const j = longer(p, legJoints(H, K), 'foot', i > 0); const lx = j.fx * p.facing, ly = j.fy;
    return sized(p, { x: p.x + lx * Math.cos(th) - ly * Math.sin(th), y: p.y + leg.drop + lx * Math.sin(th) + ly * Math.cos(th) });
  });
}
function footWorld(p) { return feetWorld(p)[0]; }
export function headWorld(p) { const c = hurtCapsule(p); return { x: c.x2, y: c.y2 }; }   // M2-ENG-02
// Capsule from the feet midpoint (x1, y1) to the head centre (x2, y2), radius 14. Follows crouch / slide (leg.drop) and body tilt.
export function hurtCapsule(p) {
  const c = bodyCapsule(p), k = p.s && p.s.scale; if (!k || k === 1) return c; const a = sized(p, { x: c.x1, y: c.y1 }), b = sized(p, { x: c.x2, y: c.y2 }); return { x1: c.feet ? c.x1 : a.x, y1: c.feet ? c.y1 : a.y, x2: b.x, y2: b.y, r: c.r * k };
}
export function bodyCapsule(p) {   // the capsule at normal size (feetWorld is sized already: `feet`)
  if (p.s && p.s.ball) { const B = ballBody(p); return { x1: B.x, y1: B.y + 4, x2: B.x, y2: B.y - 4, r: (B.r - 3) * (B.sq < 1 ? B.sq : 1) }; }   // M2-FTR-PUFF: the circle itself
  const bp = bodyPose(p), th = bp.tilt * Math.PI / 180, drop = p.leg ? p.leg.drop : 0;
  const ft = p.leg ? feetWorld(p) : [{ x: p.x, y: p.y + 40 }, { x: p.x, y: p.y + 40 }];
  const o = { x1: (ft[0].x + ft[1].x) / 2, y1: (ft[0].y + ft[1].y) / 2,
           x2: p.x - bp.headY * Math.sin(th), y2: p.y + drop + bp.headY * Math.cos(th), r: (p.s && p.s.bodyR) || 14 }; if (p.s && p.s.scale) o.feet = true; return o;
}
export function circleHitsCapsule(cx, cy, cr, c) {
  const dx = c.x2 - c.x1, dy = c.y2 - c.y1, L2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((cx - c.x1) * dx + (cy - c.y1) * dy) / L2));
  const ex = c.x1 + t * dx - cx, ey = c.y1 + t * dy - cy;
  return ex * ex + ey * ey <= (cr + c.r) * (cr + c.r);
}
export function capsulesTouch(x1, y1, x2, y2, r, c) {
  // segment (x1,y1)-(x2,y2) vs capsule c, radius r + c.r
  const rad = r + c.r;
  // endpoint checks
  if (circleHitsCapsule(x1, y1, r, c) || circleHitsCapsule(x2, y2, r, c)) return true;
  // segment-segment distance
  const dx1 = x2 - x1, dy1 = y2 - y1, dx2 = c.x2 - c.x1, dy2 = c.y2 - c.y1;
  const den = dx1 * dy2 - dy1 * dx2;
  if (Math.abs(den) > 1e-6) {
    const t = ((c.x1 - x1) * dy2 - (c.y1 - y1) * dx2) / den;
    const u = ((c.x1 - x1) * dy1 - (c.y1 - y1) * dx1) / den;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return true; // cross
  }
  // min distance between segments
  function segDist(ax, ay, bx, by, cx, cy, dx, dy) {
    const ux = bx - ax, uy = by - ay, vx = dx - cx, vy = dy - cy;
    const wx = ax - cx, wy = ay - cy;
    const a = ux*ux + uy*uy, b = ux*vx + uy*vy, c = vx*vx + vy*vy, d = ux*wx + uy*wy, e = vx*wx + vy*wy;
    const den2 = a*c - b*b || 1;
    let s = (b*e - c*d) / den2, t = (a*e - b*d) / den2;
    s = Math.max(0, Math.min(1, s)); t = Math.max(0, Math.min(1, t));
    const px = ax + s*ux - (cx + t*vx), py = ay + s*uy - (cy + t*vy);
    return px*px + py*py;
  }
  return segDist(x1, y1, x2, y2, c.x1, c.y1, c.x2, c.y2) <= rad * rad;
}
// ---------- Poses for actions (rolls, dodges, grabs, throws, techs, ledge, charging) ----------
// Returns { arms:{nS,nE,fS,fE}, fk:[nH,nK,fH,fK] | stance:{near,far,drop}, drop, tilt } or null.
const ease = f => f * f * (3 - 2 * f);
function actionPose(p) {
  const A = (nS, nE, fS, fE) => ({ nS, nE, fS, fE });
  if (p.pending && (p.pending.charging || p.onGround)) {   // M0-INPUT-03c: the grounded light / heavy wait draws the smash wind-up from its first update
    const W = ATTACK_ARMS[p.pending.type] || ATTACK_ARMS.fsmash;
    const st = GROUND_STANCE[p.pending.type] || GROUND_STANCE.fsmash;
    return { arms: A(W.wind[0], W.wind[1], W.far[0], W.far[1]), stance: st, drop: (st.windDrop || st.drop) + 3, tilt: -6 };
  }
  const a = p.action; if (!a) return null;
  const f = Math.min(1, a.t / a.dur), t = p.animT;
  const tuck = { arms: A(110, 140, 90, 140), fk: [100, 140, 80, 140] };
  switch (a.type) {
    case 'taunt': { const q = poseAt(a.poses || actionData(p, 'taunt').poses, a.t, p.s.snap); return q ? { arms: A(...q.arms), fk: q.legs, drop: q.drop, tilt: (q.lean || 0) * p.facing } : null; }   // M3-ART-06
    case 'runbrake': return { arms: A(55, 85, 40, 95), stance: { near: 26, far: -12 }, drop: 14, tilt: 28 * p.facing };
    case 'rebound': return { arms: A(150, 170, 135, 175), stance: { near: -6, far: -26 }, drop: 4, tilt: -16 * p.facing };   // M1-ATK-09: knocked back by the clank
    case 'roll':
      case 'techroll': case 'ledgeroll': {
      const dir = a.type === 'ledgeroll' ? -a.side : a.dir;
      const spin = a.type === 'roll' ? 1.05 : 1.15; // slight distinction so roll != techroll pose
      return Object.assign({}, tuck, { drop: 18, pivot: -22, tilt: 360 * ease(Math.min(1, f * spin)) * dir });
    }
    case 'spotdodge':
      case 'spotdodge': return { arms: A(-20, 60, -45, 60), stance: { near: 6, far: -16 }, drop: 8, tilt: -12 };
    case 'slide': return { arms: A(-25, 40, -50, 30), stance: { near: 34, far: 14 }, drop: 24, tilt: -30 * p.facing };   // feet-first baseball slide
    case 'airdodge':
      case 'airdodge': return { arms: A(70, 140, 50, 140), fk: [70, 120, 40, 110], drop: 0, tilt: 0 };
    case 'landing': return { arms: A(40, 70, -20, 60), stance: { near: 13, far: -13 }, drop: Math.min(12, 4 + a.dur * 0.35) * (1 - f * 0.5), tilt: 4 };
    case 'shieldrelease': return { arms: A(55, 90, 45, 100), stance: { near: 14, far: -12 }, drop: 6, tilt: 2 };
    case 'release': return { arms: A(-30, 30, -50, 30), stance: { near: 4, far: -18 }, drop: 4, tilt: -10 };
    case 'airrelease': return { arms: A(150, 40, 120, 40), fk: [40, 70, -30, 50], drop: 0, tilt: -20 };   // thrown clear: arms up, legs tucked
    case 'runturn': return { arms: A(-50, 30, -70, 20), stance: { near: 28, far: -10 }, drop: 12, tilt: -22 };
    case 'respawn': return { arms: A(170, 0, -10, 20), stance: { near: 6, far: -6 }, drop: 0, tilt: 0 };   // M1-HIT-08: one arm raised on the platform
    case 'stunned': return { arms: A(160, 20, 150, 25), stance: { near: 10, far: -10 }, drop: 2, tilt: Math.sin(t * 0.9) * 4 };   // M1-HIT-04b: arms up, fast twitch
    case 'asleep': return { arms: A(-15, 5, -25, 10), stance: { near: 8, far: -8 }, drop: 10, tilt: 14 * p.facing + Math.sin(t * 0.05) * 3 };   // M1-HIT-04a: slumped, slow breathing sway
    case 'frozen': return { arms: A(40, 10, -40, 10), stance: { near: 7, far: -7 }, drop: 0, tilt: 0 };   // M1-HIT-04c: stiff, no sway (inside the ice)
    case 'buried': return { arms: A(150, 30, 130, 40), stance: { near: 4, far: -4 }, drop: 28, tilt: Math.sin(t * 0.5) * 5 };   // M1-HIT-04d: sunk to the waist, arms up, wriggling
    case 'shieldbreak': {
      const sway = Math.sin(t * 0.12) * 10;
      if (!p.onGround) return { arms: A(-40, 20, -60, 30), fk: [30, 50, -20, 30], drop: 0, tilt: 15 };
      return { arms: A(-5 + sway, 15, 5 - sway, 20), stance: { near: 9, far: -9 }, drop: 6, tilt: sway };
    }
    case 'dashgrab': {
      const reach = a.t >= 10 && a.t <= 14;
      return { arms: reach ? A(92, 0, 86, 0) : (a.t < 10 ? A(60, 60, 50, 60) : A(70, 40, 65, 40)), stance: { near: 24, far: -20 }, drop: 8, tilt: reach ? 16 : 8 };
    }
    case 'grab': {
      const arms = a.t <= 6 ? A(60, 60, 50, 60) : a.t <= 10 ? A(92, 0, 86, 0) : A(70, 40, 65, 40);
      return { arms, stance: { near: 16, far: -12 }, drop: 4, tilt: a.t > 6 && a.t <= 10 ? 10 : 4 };
    }
    case 'hold': return { arms: A(80, 45, 76, 45), stance: { near: 12, far: -14 }, drop: 3, tilt: 3 };
    case 'pummel': return { arms: a.t < 6 ? A(60, 120, 76, 45) : a.t < 10 ? A(90, 0, 76, 45) : A(80, 45, 76, 45), stance: { near: 12, far: -14 }, drop: 3, tilt: a.t >= 6 && a.t < 10 ? 8 : 3 };
    case 'throw': {
      const k = a.kind, go = a.t >= 6;
      if (k === 'fthrow') return { arms: go ? A(100, 0, 95, 0) : A(70, 70, 66, 70), stance: { near: 18, far: -14 }, drop: 4, tilt: go ? 12 : -4 };
      if (k === 'bthrow') return { arms: go ? A(-100, 0, -80, 20) : A(80, 45, 76, 45), stance: { near: 12, far: -18 }, drop: 4, tilt: go ? -15 : 3 };
      if (k === 'uthrow') return { arms: go ? A(135, 10, 130, 15) : A(60, 100, 55, 100), stance: { near: 10, far: -12 }, drop: go ? 0 : 10, tilt: go ? -10 : 4 };
      return { arms: go ? A(25, 0, 20, 0) : A(80, 45, 76, 45), stance: { near: 16, far: -14 }, drop: go ? 10 : 3, tilt: go ? 18 : 3 };
    }
    case 'grabbed': {
      const w = Math.sin(t * 0.6) * 15, by = players[a.by]; if (by && by.attackType === 'cargo') return { arms: A(20 + w, 30, -20 - w, 30), fk: [10 + w * 0.7, 24, -14 - w * 0.7, 24], drop: 0, tilt: -84 * p.facing };   // M2-FTR-GOLEM: flat on his hands
      return { arms: A(-30 + w, 30, -60 - w, 30), fk: [15 + w * 0.6, 30, -10 - w * 0.6, 25], drop: 0, tilt: 8 };
    }
    case 'ceiltech': return Object.assign({}, tuck, { drop: 2, pivot: 20, tilt: -360 * Math.min(1, a.t / 12) * p.facing });
    case 'tech': case 'walltech': return Object.assign({}, tuck, { drop: 12, pivot: -22, tilt: 360 * Math.min(1, a.t / 12) * p.facing });
    case 'knockdown': return { arms: A(10, 10, -10, 10), fk: [5, 0, -5, 0], drop: 34, tilt: -90 * p.facing };
    case 'jabreset': { const e = ease(Math.min(1, f * 1.4)); return { arms: A(-40, 20, -60, 30), fk: [10 + 40 * (1 - e), 10 + 70 * (1 - e), -10, 10 + 40 * (1 - e)], drop: 34 * (1 - e), tilt: -90 * p.facing * (1 - e) }; }
    case 'getupattack': { const hw = actionData(p, 'getupattack').hitWin, kick = a.t >= hw[0] && a.t <= hw[1]; return { arms: A(-60, 20, 150, 30), fk: kick ? [95, 0, -95, 0] : [30, 90, -20, 70], drop: kick ? 26 : 30, tilt: -60 * p.facing }; }
    case 'getup': { const e = ease(f); return { arms: A(60, 90, 40, 90), fk: [10 + 50 * (1 - e), 10 + 90 * (1 - e), -10, 10 + 40 * (1 - e)], drop: 34 * (1 - e), tilt: -90 * p.facing * (1 - e) }; }
    case 'ledgejump': return { arms: A(170, 10, 150, 20), fk: [60, 100, 10, 30], drop: 0, tilt: -6 };
    case 'ledgegetup': return { arms: A(130 - 90 * f, 30 + 30 * f, 120 - 90 * f, 30 + 30 * f), fk: [70 * (1 - f) + 10, 110 * (1 - f) + 10, 20, 60 * (1 - f) + 10], drop: 0, tilt: -10 * (1 - f) };
    case 'ledgeattack': {
          const hw = a.hitWin || [25, 34];   // the kick is drawn from 3 frames before the hit window to its end
          if (a.t < hw[0] - 3) return { arms: A(130 - 80 * f, 30, 120 - 80 * f, 30), fk: [70 * (1 - f * 1.5) + 10, 100, 20, 50], drop: 0, tilt: -8 };
          const kick = a.t <= hw[1];
      return { arms: A(-30, 40, -50, 40), fk: kick ? [85, 0, -10, 20] : [40, 60, -10, 20], drop: 0, tilt: kick ? -14 : 0 };
    }
  }
  return null;
}
