// A blow lands: who is touched, how hard it is, how far it throws; shields, grabs and what the thrown can still do.
import { Math } from './exact.js';
import { SPECIAL_MOVES } from '../data/actions.js';
import { attacks } from '../data/attacks.js';
import { AMSAH_MAX_ANGLE, ASDI_DIST, BODY_HALF_W, CLANK_RANGE, KB_DECAY, KB_SPEED, POWERSHIELD_FRAMES, SHIELD_DMG_MULT, SHIELD_MAX, SHIELD_TILT, WEIGHT } from '../data/const.js';
import { DARK_PAL, FIRE_PAL, IMPACT_KB } from '../data/fx.js';
import { glowOf, hotOf } from '../data/glow.js';
import { FAN_LIMIT } from '../data/item-kinds.js';
import { KO_CREDIT_FRAMES, SPORES, THROWS } from '../data/moves.js';
import { STICK } from '../data/thresholds.js';
import { KO_CALC_FRAMES } from '../data/training.js';
import { voiceOf } from '../data/voices.js';
import { driftPath } from './cpu-picks.js';
import { traitGuard, traitTold } from './crew.js';
import { coneTakes, covered } from './gadgets.js';
import { buryFrames, freezeFrames, hitlagFrames, meleeKB, setKB, sleepFrames, staledDamage, stunFrames } from './hit.js';
import { ownMove } from './kit.js';
import { handicapFactor } from './rules.js';
import { actingTo, allied, blastZone, byPerson, cpuLevelNum, emit, gameMode, hitEvents, isCpu, leadOf, matchFrames, mayHit, platforms, players, projectiles, rules, setFighter, slotOf, solo, training } from './world.js';
import { activeHitboxes, atkData, capsulesTouch, circleHitsCapsule, hurtCapsule, isLowProfile, moveBoxes, sized } from './body.js';
import { projHitter } from './shots.js';
import { actionData, endAttack, endLedge, endShield, gadgetApi, simApi, startAction } from './moves.js';

// Attack reach multiplier: scales every horizontal/distance range below (vertical tolerances unchanged).
function hitCircle(a, b, type) {
  if (type === 'fsmash' && isLowProfile(b) && !(ownMove(a) || {}).low) return -1;   // the haymaker is aimed at head height: crouch or slide under it (not the one angled down)
  const c = hurtCapsule(b);
  return activeHitboxes(a).findIndex(h => h.px !== undefined ? capsulesTouch(h.px, h.py, h.x, h.y, h.r, c) : circleHitsCapsule(h.x, h.y, h.r, c));
}
export function hitCircleList(list, b, type, low, own) {   // M1-EDGE-12: hitCircle on a snapshot list of circles; own = the circles' data: one with `targets` ('ground' / 'air') lets the others pass on (M2-FTR-GOLEM)
  if (type === 'fsmash' && isLowProfile(b) && !low) return -1;
  const c = hurtCapsule(b);
  return list.findIndex((h, i) => (!own || !own[i] || targetOK(own[i], b)) && (h.px !== undefined ? capsulesTouch(h.px, h.py, h.x, h.y, h.r, c) : circleHitsCapsule(h.x, h.y, h.r, c)));
}
function hitTest(a, b, type) {
  return hitCircle(a, b, type) >= 0;
}
export function targetOK(atk, op) { return !atk.targets || atk.targets === 'all' || (atk.targets === 'ground') === !!op.onGround; }
export function wobbleHit(by, p, op, ah) {   // M2-FTR-TWINS (exact name): p hits whom his other half `by` holds: a light blow keeps him there (for 26 updates wriggling is no use, and then he starts anew), a hard one tears him loose (false = an ordinary hit)
  const g = by.grabInfo; if (!g || meleeKB(op.hp + ah.dmg, ah.dmg, ah.bkb, ah.kbg, op.s.weight) >= 60) { if (g) releaseGrab(by, false); return false; }
  const d = ah.dmg * rules.damage; op.hp = Math.min(999, op.hp + d); creditHit(p, op, d); const lag = hitlagFrames(ah.dmg); p.hitstop = Math.max(p.hitstop || 0, lag); op.flash = 4; if (!g.over) { g.timer = Math.max(g.timer, Math.round(60 + op.hp * 1.2)); g.hurt = 26; } emit('sfx', 'hit', ah.dmg, false, hitSound(p, ah)); emit('particles', op.x, op.y - 10, 5, Math.sign(op.x - p.x) || 1); emit('fx', 'star', op.x, op.y - 16, { r: 16 }); emit('hudshake', op.id, 5); return true;
}
export function commandGrab(p, op) {
  if (op.grabInfo) releaseGrab(op, false); endShield(op); op.hitstun = 0; op.tumble = false; op.vx = 0; op.vy = 0; op.kbVx = 0; op.kbVy = 0; op.helpless = false; op.fastFalling = false;
  p.grabInfo = { victim: op.id, timer: Math.round(76 + op.hp * 1.6) }; emit('sfx', 'grab');
  if (((ownMove(p) || {}).variants || {}).got) { startAction(op, 'grabbed', { by: p.id }); op.facing = -p.facing; p.variant = 'got'; p.attackFrame = 1; p.hitLog = {}; return; }   // M2-FTR-OGRE: the move goes on with the victim in hand
  endAttack(p);
  startAction(p, 'hold'); startAction(op, 'grabbed', { by: p.id }); op.facing = -p.facing;
}
// M2-FTR-OGRE: what a behaviour does with the victim in its user's hand. holdAt = where it hangs from now on (dx along the facing, dy down), squeeze = damage without a throw,
// letGo = it flies (o = { dmg, bkb, kbg, angle, effect, electric }) or, without o, it is simply free. carried(p) = the victim of a move that goes on, null in an ordinary grab.
export function carried(p) { return p.grabInfo && p.attackFrame > 0 ? players[p.grabInfo.victim] : null; }
export function placeCarried(p) { const v = carried(p), at = p.sp && p.sp.at; if (v && at) { v.x = p.x + p.facing * at[0]; v.y = p.y + at[1]; v.vx = 0; v.vy = 0; v.onGround = false; } }
export function holdAt(p, dx, dy) { if (!p.sp) p.sp = {}; p.sp.at = [dx, dy]; placeCarried(p); }
export function squeeze(p, dmg, electric) { const v = carried(p); if (!v) return; const hp0 = v.hp; v.hp = Math.min(999, v.hp + dmg * rules.damage); creditHit(p, v, v.hp - hp0); v.zap = !!electric; v.hitstop = hitlagFrames(dmg); p.hitstop = hitlagFrames(dmg); emit('hudshake', v.id, 6); emit('particles', v.x, v.y - 20, 5, p.facing); emit('sfx', 'hit', dmg, true, electric ? 'zap' : undefined); }
export function letGo(p, o) {
  const v = carried(p); if (!p.grabInfo) return; placeCarried(p); p.grabInfo = null; if (!v) return; if (v.action && v.action.type === 'grabbed') v.action = null;
  if (!o) { startAction(v, 'airrelease'); v.vx = p.facing * 3; v.vy = -5; return; }
  emit('sfx', 'throw'); applyHit(p, v, o.dmg, o.bkb, o.angle, o.kbg, { move: p.attackType, electric: !!o.electric, effect: o.effect }); if (players.length > 2) v.thrown = { by: p.id, dmg: o.dmg * 0.5, t: 10, hit: [] };
}
// Melee knockback: KB = ((((p/10 + p*d/20) * 200/(w+100) * 1.4) + 18) * kbg/100) + bkb
// p = victim % after the hit, d = damage, w = weight (100). Launch speed = KB * KB_SPEED,
// decaying by KB_DECAY per frame (separate from the character's own velocity, like Melee).
export function applyDI(victim) {
  const vi = victim.input || {};
  let sx = vi.stickX || 0, sy = -(vi.stickY || 0);
  const mag = Math.hypot(sx, sy);
  if (mag > 0.2) {
    sx /= Math.max(1, mag); sy /= Math.max(1, mag);
  } else {
    sx = 0; sy = 0;
  }
  const sp = Math.hypot(victim.kbVx, victim.kbVy);
  if (sp === 0) return;
  const lx = victim.kbVx / sp, ly = -victim.kbVy / sp;
  const cross = lx * sy - ly * sx;
  const a = Math.atan2(ly, lx) + (18 * Math.PI / 180) * Math.max(-1, Math.min(1, cross));
  victim.kbVx = Math.cos(a) * sp;
  victim.kbVy = -Math.sin(a) * sp;
  victim.launch = a;
}
export function hitlagNudge(p, dx, dy) {   // SDI / ASDI: move in <= 4-unit steps, stop before entering the main stage body
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 4));
  for (let i = 0; i < n; i++) {
    const nx = p.x + dx / n, ny = p.y + dy / n;
    if (platforms.some(q => q.main && nx > q.x - BODY_HALF_W && nx < q.x + q.w + BODY_HALF_W && ny + 40 > q.y && ny - 30 < q.y + (q.depth || q.h))) break;
    p.x = nx; p.y = ny;
  }
}
export function applyASDI(p) {
  const inp = p.input || {};
  let sx = 0, sy = 0;
  if (inp.cstickHeld) {
    sx = inp.cstickHeld.x; sy = inp.cstickHeld.y;
  } else {
    sx = inp.stickX || 0; sy = inp.stickY || 0;
    if (Math.hypot(sx, sy) <= 0.6) return;
  }
  const mag = Math.hypot(sx, sy);
  if (mag === 0) return;
  const ux = sx / mag, uy = sy / mag;
  hitlagNudge(p, ux * ASDI_DIST, p.onGround ? 0 : uy * ASDI_DIST);
  if (p.onGround && uy >= 0.6 && p.lastKB < 80 && p.kbVy < 0) p.kbVy = 0;
  if (p.onGround && uy >= 0.6 && p.tumble && p.techT > 0 && Math.atan2(-p.kbVy, Math.abs(p.kbVx)) * 180 / Math.PI < AMSAH_MAX_ANGLE) {   // M1-TECH-06: amsah tech
    p.kbVx = 0; p.kbVy = 0; p.vx = 0; p.vy = 0; p.tumble = false; p.hitstun = 0; p.techT = 0;
    const dir = Math.sign((p.input && p.input.move) || 0);
    if (dir) startAction(p, 'techroll', { dir }); else startAction(p, 'tech');
    emit('sfx', 'tech');
    emit('fx', 'ring', p.x, p.y + 30, { dur: 10, color: '#fff', r: 12 });   // M4-DET-02b: effects come from presentation
  }
}
export function pushStale(p, move) {
  p.staleQueue = [move].concat(p.staleQueue || []).slice(0, 9);
}
export function queueHit(attacker, victim, ...rest) { hitEvents.push({ attacker, victim, rest }); }
// M2-FTR-SHROOM: the clouds. Who breathes one for SPORES.dose updates takes left for right for SPORES.trip; every SPORES.bite updates it costs 1 %. Whatever burns or crackles inside sets the cloud off: everybody but whoever lit it is in the blast.
export function dizzy(p, inp) {   // (exact name) left is right; a CPU from level 7 on has seen through it after 45 updates
  if (!(p.trip > 0) || (isCpu(p) && cpuLevelNum(p) >= 7 && p.trip < SPORES.trip - 45)) return; inp.stickX = -inp.stickX; inp.move = -inp.move; if (inp.sideEdge) inp.sideEdge = -inp.sideEdge; for (const k of ['cstick', 'cstickHeld']) if (inp[k]) inp[k] = { x: -inp[k].x, y: inp[k].y };
}
export function stepSpores() {   // (exact name)
  players.forEach(p => { if (p.trip > 0) p.trip--; else if (p.dose > 0) p.dose = Math.max(0, p.dose - 0.4); });
  projectiles.forEach(q => { if (!q.cloud || q.life < 3) return;
    const near = (x, y, r) => Math.hypot(x - q.x, y - q.y) < r + q.r * 0.8, by = players.find(p => p.stocks > 0 && p.attackFrame > 0 && p.attackType && activeHitboxes(p).some(h => { const a = atkData(p, moveBoxes(p)[h.k]); return (a.effect === 'fire' || a.electric) && near(h.x, h.y, h.r); })), shot = by ? null : projectiles.find(o => !o.cloud && (o.kind === 'flame' || o.kind === 'dart' || o.kind === 'spark') && near(o.x, o.y, o.r));
    if (by || shot) { const B = SPORES.blast, R = q.r + B.r, who = by ? by.id : shot.owner; q.life = 1; emit('fx', 'boom', q.x, q.y, { dur: 30, color: '#ffd23f', r: R }); emit('shake', 10); emit('sfx', 'boom'); players.forEach(p => { if (p.id !== who && p.stocks > 0 && !isIntangible(p) && !allied(who, p.id) && !(p.action && p.action.type === 'grabbed') && circleHitsCapsule(q.x, q.y, R, hurtCapsule(p))) queueHit(projHitter({ owner: who, x: q.x, y: q.y, vx: p.x - q.x || 1 }), p, B.dmg, B.bkb, 58, B.kbg, { effect: 'fire' }); }); return; }
    players.forEach(p => { if (p.id === q.owner || p.stocks <= 0 || p.trip > 0 || !mayHit(q.owner, p) || isIntangible(p) || !circleHitsCapsule(q.x, q.y, q.r * 0.86, hurtCapsule(p))) return;
      p.dose = (p.dose || 0) + 1.4; if (q.life % SPORES.bite === 0 && !p.shielding) queueHit(projHitter(q), p, q.dmg, 0, 0, 0, { noFlinch: true }); if (p.dose >= SPORES.dose) trip(p); }); });
}
export function trip(p) { p.dose = 0; p.trip = SPORES.trip; emit('fx', 'ring', p.x, p.y - 30, { dur: 26, color: '#d04fe8', r: 70 }); emit('sfx', 'wow'); }   // (exact name)
export function creditHit(a0, v, d) { const a = a0.id >= 0 && players[a0.id] ? leadOf(a0) : a0; if (a === v || !a.stats || !v.stats) return; a.stats.dealt += d; leadOf(v).stats.taken += d; v.lastHitBy = a.id; v.creditT = KO_CREDIT_FRAMES; tallyHit(players[a.id], v, d); }   // M3-STAT-01a
function tallyHit(a, v, d) {   // M3-STAT-02 (exact name): the highest percent, and combos: hits by the same player while the victim is in hitstun or held
  if (!a || !a.tally || !v.tally) return; v.tally.peak = Math.max(v.tally.peak, v.hp); const on = v.chain && v.chain.by === a.id && (v.hitstun > 0 || (v.action && v.action.type === 'grabbed')); if (!on) v.chain = { by: a.id, n: 0, d: 0 };
  v.chain.n++; v.chain.d += d; if (v.chain.n > a.tally.combo || (v.chain.n === a.tally.combo && v.chain.d > a.tally.comboDmg)) { a.tally.combo = v.chain.n; a.tally.comboDmg = v.chain.d; }
}
export function creditKO(p) { const by = players[p.lastHitBy], own = !(by && by !== p && by.stats); if (!p.stats) return; if (own) p.stats.sds++; else { by.stats.kos++; p.stats.falls++; if (by.tally) by.tally.koOf[p.id] = (by.tally.koOf[p.id] || 0) + 1; } }   // M3-STAT-01a, M3-STAT-02 (exact name): whose KO it is, or a self-destruct
function koCalc(v, dir, dmg, dealt, bkb, angle, kbg, sk, wt) {   // M3-REP-05d (exact name): pure KO % calculator; never writes state
  const bz = blastZone();
  function ko(P) {
    const kb = sk != null ? setKB(sk, bkb, kbg, wt) : meleeKB(Math.min(999, P + dealt), dmg, bkb, kbg, wt);
    const a = (angle === 361 ? (!v.onGround ? 45 : kb <= 32 ? 0 : kb >= 32.1 ? 44 : 44 * (kb - 32) / 0.1) : angle) * Math.PI / 180;
    const kx = Math.cos(a) * dir * kb * KB_SPEED * (v.onGround && Math.sin(a) >= 0 ? 0.8 : 1);
    const ky = -Math.sin(a) * kb * KB_SPEED;
    const pts = driftPath({ x: v.x, y: v.y, vx: 0, vy: 0, kx, ky, g: v.s.gravity, max: v.s.maxFall, floor: null, air: true, fr: 0.95, decay: KB_DECAY }, KO_CALC_FRAMES);
    return pts.some(pt => pt.x < bz.left || pt.x > bz.right || pt.y < bz.top);
  }
  if (!ko(999)) return -1;
  let lo = 0, hi = 999;
  while (lo < hi) { const m = (lo + hi) >> 1; if (ko(m)) hi = m; else lo = m + 1; }
  return lo;
}
export function applyHit(attacker, victim, dmg, bkb, angle, kbg = 100, opts = {}) {
  dmg *= rules.damage;   // M3-RULE-07
  if (victim.invincible > 0) { attacker.hitstop = Math.max(attacker.hitstop || 0, hitlagFrames(dmg)); emit('particles', victim.x, victim.y - 20, 4, 0); return; }
  if (covered(victim, attacker.y, gadgetApi)) { attacker.hitstop = Math.max(attacker.hitstop || 0, hitlagFrames(dmg)); return; }   // an open umbrella
  if (solo && solo.M.hurts && !solo.M.hurts(attacker, opts.move, solo.S)) { emit('fx', 'clank', (attacker.x + victim.x) / 2, victim.y - 20); emit('sfx', 'block'); return; }   // M3-MODE-06: an event where only some moves count
  { const m = victim.attackFrame > 0 && victim.attackType ? ownMove(victim) : null, C = m && m.counter;   // M2-FTR-BLADE: a hit inside the counter window does nothing and starts the variant `hit`, with the damage taken x mult (at least min)
    if (C && victim.variant !== 'hit' && victim.attackFrame >= C.frames[0] && victim.attackFrame <= C.frames[1]) {
      const lag = hitlagFrames(dmg); victim.variant = 'hit'; victim.attackFrame = 1; victim.hitLog = {}; victim.sp = { dmg: Math.max(C.min, Math.round(dmg * C.mult)) }; victim.facing = Math.sign(attacker.x - victim.x) || victim.facing;
      victim.vx = 0; victim.intangible = Math.max(victim.intangible, C.inv || 12); victim.hitstop = lag; attacker.hitstop = Math.max(attacker.hitstop || 0, lag); victim.flash = 6;
      emit('sfx', 'lcancel'); emit('fx', 'ring', victim.x, victim.y - 20, { dur: 14, color: '#ffffff', r: 64 }); return;
    } }
  if (victim.s && victim.s.trait && !opts.poke) { actingTo(victim.fighter); if (traitGuard(victim, attacker, dmg, opts, simApi)) { const lag = Math.min(8, hitlagFrames(dmg)); victim.hitstop = Math.max(victim.hitstop || 0, lag); attacker.hitstop = Math.max(attacker.hitstop || 0, lag); return; } }   // M2-FTR-MORE: a shield as big as its knight
  if (gameMode === 'training' && byPerson(attacker)) training.adv = { a: attacker.id, v: victim.id, fa: -1, fv: -1, t: 0, val: null };
  victim.diPending = false; victim.dashT = 0; victim.running = false;
  victim.asdiPending = false;
  if ((victim.shielding || victim.shieldStun > 0) && !opts.poke) {   // M1-DEF-02a: a shield poke skips the block and hits normally
    const powershield = shieldLight(victim) === 0 && victim.shieldAge >= 1 && victim.shieldAge <= POWERSHIELD_FRAMES;   // M1-DEF-01b: only a hard (digital) press powershields
    if (powershield) { victim.powershieldT = 12; victim.flash = 6; emit('powershield', victim.id); }
    else victim.shieldHP -= dmg * (SHIELD_DMG_MULT + 0.2 * shieldLight(victim)) * (opts.shield || 1);   // Melee: blocked hits damage the shield, not your %
    if (victim.shieldHP <= 0) { shieldBreak(victim); return; }
    emit('sfx', 'block');
    { const sc = sized(victim, shieldCentre(victim)); emit('fx', 'ripple', sc.x, sc.y, { r: shieldRadius(victim) * ((victim.s && victim.s.scale) || 1) }); }   // M3-ART-02a
    const shieldStun = Math.floor((dmg * (1 + 2.18 * shieldLight(victim)) + 4.45) / 2.235);   // M1-DEF-01b: light shields take more shieldstun
    victim.shieldStun = shieldStun;
    victim.hitstop = hitlagFrames(dmg);
    attacker.hitstop = Math.max(attacker.hitstop, hitlagFrames(dmg));
    const dir = Math.sign(victim.x - attacker.x) || attacker.facing;
    victim.vx += dir * Math.min(10.5, (0.284 + 0.607 * shieldLight(victim)) * dmg + 1.26);
    if (attacker.onGround) attacker.vx -= dir * (0.368 * (1 - shieldLight(victim)) * dmg + 0.105);
    if (attacker.attackType && (ownMove(attacker) || {}).tool === 'fan') { attacker.fanN = matchFrames - (attacker.fanT || -999) < 45 ? (attacker.fanN || 0) + 1 : 1; attacker.fanT = matchFrames; if (attacker.fanN >= FAN_LIMIT) { attacker.fanN = 0; attacker.vx = -dir * 16; victim.vx += dir * 5; endAttack(attacker); startAction(attacker, 'rebound', { dur: 22 }); } }   // M2-ITM-06: four in a row, then the shield throws the attacker back
    emit('particles', (attacker.x + victim.x)/2, (attacker.y + victim.y)/2 - 20, 6, dir);
    emit('shake', Math.min(6, 2 + Math.floor(dmg / 5)));   // M4-DET-02a: screen shake is presentation
    return;
  }
  if (!opts.noFlinch && !(victim.action && victim.action.type === 'grabbed') && coneTakes(victim, dmg, gadgetApi)) { victim.hitstop = attacker.hitstop = Math.max(attacker.hitstop || 0, hitlagFrames(dmg)); return; }
  let dealt = dmg; if (opts.cone) { victim.cone = opts.cone; emit('sfx', 'land'); }   // a cone that was thrown sits on his head now
  if (opts.move) {
    if (!(attacker.attackType === opts.move && attacker.staleHit)) {   // first connect of this use of the move
      attacker.staleMult = staledDamage(attacker, opts.move, 1);       // read the queue BEFORE pushing
      pushStale(attacker, opts.move);
      if (attacker.attackType === opts.move) attacker.staleHit = true;
    }
    dealt = dmg * attacker.staleMult;
  }
  const hp0 = victim.hp; victim.hp = Math.min(999, victim.hp + dealt); creditHit(attacker, victim, victim.hp - hp0);   // M3-STAT-01a
  if ((victim.s && victim.s.trait) || (attacker.id >= 0 && players[attacker.id] && players[attacker.id].s.trait)) { if (traitTold(players[attacker.id], victim, dealt, opts, simApi)) { const lag = hitlagFrames(dealt); victim.hitstop = lag; attacker.hitstop = Math.max(attacker.hitstop || 0, lag); victim.flash = 4; emit('particles', victim.x, victim.y - 20, 4, 0); return; } }   // M2-FTR-MORE: somebody who walks on through it
  emit('dmgnum', victim.x, victim.y - 75, victim.hp - hp0);   // M3-HUD-01a: the percent this hit added, for the optional popup (presentation decides)
  if (victim.overs && victim.overs.length) { const L = victim.overs.filter(q => q.until !== 'hit' && !(q.until === 'hard' && dmg >= 30)); if (L.length !== victim.overs.length) { victim.overs = L; setFighter(victim, victim.fighter); } }   // M2-ENG-05
  if (opts.noFlinch) { emit('particles', victim.x, victim.y - 20, 4, Math.sign(victim.x - attacker.x)); emit('hudshake', victim.id, 4); return; }   // M2-FTR-VOLT: damage only, the victim keeps acting (Fox's laser)
  // Armor: if victim's current move has armor and this hit is under threshold during the window, absorb without KB
  if (victim.attackType && victim.attackFrame > 0) {
    const atk = atkData(victim);
    if (atk.armor && atk.armor.frames && victim.attackFrame >= atk.armor.frames[0] && victim.attackFrame <= atk.armor.frames[1] && dealt <= (atk.armor.threshold || 0)) {
      const lag = hitlagFrames(dealt);
      victim.hitstop = lag; attacker.hitstop = Math.max(attacker.hitstop || 0, lag);
      victim.flash = 4;
      emit('particles', victim.x, victim.y - 20, 3, 0);
      return; // no knockback, move continues
    }
  }
  const wt = victim.s ? victim.s.weight : WEIGHT;
  let kb = (opts.setKB != null ? setKB(opts.setKB, bkb, kbg, wt) : meleeKB(rules.mode === 'stamina' ? 20 : victim.hp, dmg, bkb, kbg, wt)) * rules.launch * ((victim.s && victim.s.takes) || 1) * (rules.hc && attacker.id >= 0 && attacker.id !== victim.id ? handicapFactor(rules.hc[attacker.id], rules.hc[victim.id]) : 1);   // M3-RULE-03: in stamina a hit launches as at 20 % (Melee)
  // Training mode: combo counter and lastMove
  if (gameMode === 'training' && byPerson(attacker)) {
    if (victim.hitstun > 0) { training.combo++; training.comboDmg += dealt; } else { training.combo = 1; training.comboDmg = dealt; }
    const live = attacker.attackFrame > 0 && attacks[attacker.attackType];
    const atk = live ? atkData(attacker) : null;
    const name = live ? attacker.attackType : (attacker.action ? (attacker.action.kind || attacker.action.type) : 'hit');
    training.lastMove = { type: name, startup: atk ? atk.startup : 0, active: atk ? atk.active : 0, recovery: atk ? atk.recovery : 0, dmg: dmg, kb: kb, hitstun: Math.floor(kb * 0.4), ko: koCalc(victim, Math.sign(victim.x - attacker.x) || attacker.facing, dmg, dealt, bkb, angle, kbg, opts.setKB, wt) };
  }
  // Jab reset: a weak hit on a knocked-down player forces a vulnerable getup instead of a launch.
  if (victim.action && victim.action.type === 'knockdown' && kb < 70) {
    victim.lastKB = kb;
    startAction(victim, 'jabreset');
    victim.hitstop = hitlagFrames(dmg, !!opts.electric); attacker.hitstop = Math.max(attacker.hitstop, hitlagFrames(dmg));
    emit('particles', victim.x, victim.y + 20, 6, 0);
    return;
  }
  if (opts.effect === 'stun' && kb <= 80) {   // M1-HIT-04b: paralysis works airborne (no vy=0 so falls); never re-stunned
    if (!(victim.action && victim.action.type === 'stunned')) startAction(victim, 'stunned', { dur: opts.stun || stunFrames(victim.hp) });
    victim.vx = 0; victim.kbVx = 0; victim.kbVy = 0; victim.hitstun = 0; victim.tumble = false; victim.lastKB = kb;
    victim.hitstop = hitlagFrames(dmg); attacker.hitstop = Math.max(attacker.hitstop, hitlagFrames(dmg));
    emit('particles', victim.x, victim.y - 30, 6, 0);
    return;
  }
  if (opts.effect === 'sleep' && victim.onGround && kb <= 80) {   // M1-HIT-04a: a grounded, non-tumble sleep hit: no launch
    if (!(victim.action && victim.action.type === 'asleep')) startAction(victim, 'asleep', { dur: sleepFrames(victim.hp) });   // never re-slept
    victim.vx = 0; victim.vy = 0; victim.kbVx = 0; victim.kbVy = 0; victim.hitstun = 0; victim.tumble = false; victim.lastKB = kb;
    victim.hitstop = hitlagFrames(dmg); attacker.hitstop = Math.max(attacker.hitstop, hitlagFrames(dmg));
    emit('particles', victim.x, victim.y - 30, 6, 0);
    return;
  }
  const freezeIt = opts.effect === 'freeze' && kb <= 80 && !(victim.action && (victim.action.type === 'frozen' || victim.action.type === 'grabbed'));   // M1-HIT-04c: a frozen victim is broken out (normal hit), never re-frozen
  if (opts.effect === 'bury' && victim.onGround && kb <= 80 && !(victim.action && (victim.action.type === 'buried' || victim.action.type === 'grabbed'))) {   // M1-HIT-04d: a buried victim is freed instead (normal hit)
    startAction(victim, 'buried', { dur: buryFrames(victim.hp) });
    victim.vx = 0; victim.vy = 0; victim.kbVx = 0; victim.kbVy = 0; victim.hitstun = 0; victim.tumble = false; victim.lastKB = kb;
    victim.hitstop = hitlagFrames(dmg); attacker.hitstop = Math.max(attacker.hitstop, hitlagFrames(dmg));
    emit('particles', victim.x, victim.y + 30, 8, 0);
    return;
  }
  // Crouch cancel: crouching takes 2/3 knockback; weak hits can't lift you off the ground.
  const cc = victim.crouching && victim.onGround;
  if (cc) kb *= 2 / 3;
  victim.lastKB = kb; victim.lastCC = cc;
  // angle from "away from the attacker", 0 = horizontal, 90 = up, 270 = down. 361 is the Sakurai angle.
  if (angle === 361) angle = !victim.onGround ? 45 : kb <= 32 ? 0 : kb >= 32.1 ? 44 : 44 * (kb - 32) / 0.1;
  const rad = (angle * Math.PI) / 180;
  const dir = Math.sign(victim.x - attacker.x) || attacker.facing;
  // Compute launch vector from rad and dir directly for exact zero at 0 deg
  victim.kbVx = Math.cos(rad) * dir * kb * KB_SPEED;
  victim.kbVy = -Math.sin(rad) * kb * KB_SPEED;
  let launch = Math.atan2(-victim.kbVy, victim.kbVx);  // consistent
  if (victim.onGround && victim.kbVy > 0 && kb > 80) { victim.kbVx *= 0.8; victim.kbVy *= -0.8; launch = Math.atan2(-victim.kbVy, victim.kbVx); }
  // DI: the VICTIM's own stick rotates the launch toward the stick, up to 18 deg,
  // scaled by how perpendicular the stick is to the launch direction.
  victim.vx = 0; victim.vy = 0;
  victim.baseLaunch = launch;
  victim.launch = launch;
  // diPending set later; no immediate applyDI
  victim.hitstun = Math.floor(kb * 0.4);   // Melee hitstun
  if (kb > IMPACT_KB) emit('flash', 'impact');   // M4-DET-02e: the impact frame is presentation (presentEvents applies the flash setting) at most
  victim.tumble = kb > 80;                  // Melee tumble threshold
  if (victim.tumble) emit('fx', 'rays', victim.x, victim.y - 20);   // M3-ART-02a: strong hit
  victim.meteorT = (angle >= 260 && angle <= 280 && !victim.onGround) ? 7 : -1;
  victim.diPending = !(victim.onGround && victim.kbVy >= 0);
  if (gameMode === 'training') victim.diShowT = 60;
  victim.asdiPending = true;
  victim.hitstop = hitlagFrames(dmg, !!opts.electric, cc);
  attacker.hitstop = Math.max(attacker.hitstop, hitlagFrames(dmg));
  endAttack(victim); victim.jumpsquat = 0;   // a hit cancels the victim's move completely
  endLedge(victim);
  victim.zap = !!opts.electric;   // M1-ART-02b: drawStick flashes the skeleton during this hit's hitlag
  victim.helpless = false;
  victim.pending = null;
  if (victim.grabInfo) releaseGrab(victim, false);
  if (victim.action && victim.action.type !== 'grabbed') victim.action = null;
  endShield(victim);
  victim.fastFalling = false;
  if (freezeIt) { startAction(victim, 'frozen', { dur: freezeFrames(victim.hp) }); victim.hitstun = 0; victim.tumble = false; victim.diPending = false; victim.asdiPending = false; }   // M1-HIT-04c: launched as usual, the block keeps kbVx / kbVy and slides
  let hitDir = Math.sign(victim.x - attacker.x) || attacker.facing;
  if (attacker.attackType === "bair") hitDir = -attacker.facing;
  const isSp = !!(attacker.attackType && SPECIAL_MOVES.has(attacker.attackType));
  const pal = opts.effect === 'fire' ? FIRE_PAL : opts.effect === 'darkness' ? DARK_PAL : isSp ? [glowOf(attacker.fighter), hotOf(glowOf(attacker.fighter)), '#fff'] : null;   // M1-HIT-04e: effect palettes (presentation only)
  if (!slotOf(victim).idle && !slotOf(victim).wire) emit('blood', victim.x, victim.y - 30, Math.min(30, 3 + Math.round(dmg * 1.2)), Math.cos(launch), -Math.sin(launch), 3 + kb * 0.035);
  emit('fx', 'star', victim.x, victim.y - 20, { r: Math.min(30, 12 + dealt) });   // M3-ART-02b
  emit('sfx', 'hit', dmg, isSp, hitSound(attacker, opts));
  emit('hudshake', victim.id, 10);   // M4-DET-02f
  emit('particles', (attacker.x + victim.x)/2, (attacker.y + victim.y)/2 - 20, 8 + Math.floor(dmg / 2), hitDir, pal);
  emit('shake', Math.min(8, 3 + Math.floor(dmg / 4)));   // M4-DET-02a
}
export function hitSound(a, opts) {   // M3-AUD-01 (exact name): a held tool, an electric move, else the attacker's own way of hitting; a shot has none
  if (opts.electric || opts.effect === 'electric') return 'zap'; if (!a.attackType || !a.s) return undefined; const m = ownMove(a), T = m && m.tool; return T ? { bat: 'slab', neon: 'zap', pan: 'bell' }[T] || 'snap' : voiceOf(a.fighter).hit;
}
// Shield health, rolls/spot dodge/air dodge, grabs + throws, landing lag + L-cancel,
// techs + knockdown, ledge options, charged heavies. Everything that isn't an attack
// runs as a timed "action" with optional intangibility frames.
export function shieldLight(p) { const s = (p.input && p.input.shieldPress) || 1; return Math.max(0, Math.min(1, (1 - s) / 0.7)); }   // 0 = hard, 1 = lightest
export function shieldRadius(p) { return 16 + 26 * Math.max(0, p.shieldHP / SHIELD_MAX) * (1 + shieldLight(p)); }   // M1-DEF-01a: light shield up to 2x the HP part (estimate, GDD deviations)
export function shieldCentre(p) {   // M1-DEF-02a/b: sim bubble centre, tilted by the analog stick (keyboard: no tilt)
  const inp = p.input || {};
  let tx = inp.analog ? (inp.stickX || 0) / STICK.smash : 0, ty = inp.analog ? (inp.stickY || 0) / STICK.smash : 0;
  const m = Math.hypot(tx, ty); if (m > 1) { tx /= m; ty /= m; }
  const off = SHIELD_TILT * Math.max(0, 42 - shieldRadius(p));
  return { x: p.x + tx * off, y: p.y - 18 + (p.leg ? p.leg.drop : 0) + ty * off };
}
export function shieldPoked(v, h) {   // M1-DEF-02a: the connecting hitbox circle misses the bubble = shield poke
  if (!(v.shielding || v.shieldStun > 0) || !h) return false;
  const c = sized(v, shieldCentre(v));
  return Math.hypot(h.x - c.x, h.y - c.y) > h.r + shieldRadius(v) * ((v.s && v.s.scale) || 1);
}
export function chainGrab(p) {   // M2-FTR-HOOK (exact name): how far out the end of a thrown grab is in this update (0 = nothing to see)
  const a = p.action, C = a && (a.type === 'grab' || a.type === 'dashgrab') ? actionData(p, a.type).chain : null; if (!C || a.t < C[0]) return a && a.type === 'hold' && p.grabInfo && p.grabInfo.far > 34 ? p.grabInfo.far : 0; const u = a.t - C[0] + 1, n = C[1] - C[0] + 1; return u <= n ? 40 + (C[2] - 40) * Math.min(1, u / 6) : Math.max(0, C[2] * (1 - (u - n) / 14));
}
export function isIntangible(p) {
  if (p.intangible > 0) return true;
  if (p.attackFrame > 0 && p.attackType) { const m = ownMove(p); if (m && m.inv && p.attackFrame >= m.inv[0] && p.attackFrame <= m.inv[1]) return true; }   // M2-FTR-ZIP: moves with intangible frames
  const a = p.action, inv = a && (a.inv || actionData(p, a.type).inv);
  return !!(inv && a.t >= inv[0] && a.t <= inv[1]);
}
export function struck(a, op) { return !!(a.hits && a.hits.includes(op.id)); }   // M3-ENG-01: a getup, slide or ledge attack hits everybody in reach, each once
export function strike(a, op) { a.hit = true; (a.hits = a.hits || []).push(op.id); }
export function ledgeSide(p) { const b = platforms[p.ledgeBody || 0] || platforms[0]; return p.x < b.x + b.w / 2 ? -1 : 1; }   // M2-STG-08c: the side of the body whose ledge p holds (main body: WORLD_W / 2 as before)
export function throwData(p, kind) { return Object.assign({}, THROWS[kind], p.s && p.s.throws && p.s.throws[kind]); }
export function releaseGrab(holder, launchVictim) {
  const g = holder.grabInfo; holder.grabInfo = null;
  if (!g) return;
  const v = players[g.victim];
  if (v.action && v.action.type === 'grabbed') v.action = null;
  if (launchVictim) { v.vx = holder.facing * 5; v.vy = -5; v.onGround = false; holder.vx = -holder.facing * 2; }
}
export function shieldBreak(p) {
  emit('sfx', 'shieldBreak');
  startAction(p, 'shieldbreak', { dur: Math.max(0, 400 - Math.floor(p.hp)) + 90 });   // M0-DEF-01b: Melee (400 - %) + 90
  p.shieldHP = 0; p.vy = -9; p.onGround = false;
  emit('fx', 'ring', p.x, p.y - 20, { dur: 18, color: '#0ff', r: 20 });   // M4-DET-02b
}
// Called when a player touches down this frame.
export function endHitstun(p) { p.hitstun = 0; p.tumble = false; }   // M1-ENG-02e: the hit family's exit (exact name)
export function clankCheck() {
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i], b = players[j]; if (allied(i, j)) continue;
      const getBoxes = (q) => {
        if (!(q.stocks > 0 && q.hitstop === 0 && q.onGround && !q.attackAir && q.attackType)) return [];
        const hbs = activeHitboxes(q), defs = moveBoxes(q);
        return hbs.map(box => {
          const data = atkData(q, defs[box.k]);
          if (data.grab || defs[box.k].noHit) return null;
          return Object.assign({}, box, { dmg: data.dmg || 0 });
        }).filter(Boolean);
      };
      const boxesA = getBoxes(a), boxesB = getBoxes(b);
      let da = -1, db = -1, overlapped = false;
      for (const b1 of boxesA) for (const b2 of boxesB) {
        if (Math.hypot(b1.x - b2.x, b1.y - b2.y) < b1.r + b2.r) {
          overlapped = true;
          da = Math.max(da, b1.dmg);
          db = Math.max(db, b2.dmg);
        }
      }
      if (!overlapped) continue;
      const lag = hitlagFrames(Math.max(da, db));
      if (da <= db + CLANK_RANGE) {
        startAction(a, 'rebound', { dur: Math.ceil(0.559 * (da + 10)) });
        a.hitstop = lag; a.vx = 0;
      }
      if (db <= da + CLANK_RANGE) {
        startAction(b, 'rebound', { dur: Math.ceil(0.559 * (db + 10)) });
        b.hitstop = lag; b.vx = 0;
      }
      emit('sfx', 'block');
      emit('particles', (a.x + b.x) / 2, (a.y + b.y) / 2 - 20, 6, 0, ['#fff', '#ffe066']);
      emit('fx', 'clank', (a.x + b.x) / 2, (a.y + b.y) / 2 - 20);   // M3-ART-02a
    }
  }
}
