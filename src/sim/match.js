// A match, update by update: simStep, and what it is around it: positions, KOs, coming back, time, sudden death, the end.
import { Math } from './exact.js';
import { FIGHTER_KEYS } from './tables.js';
import { GROUND_ONLY_ACTIONS, SPECIAL_MOVES } from '../data/actions.js';
import { airFriction, BODY_HALF_W, groundFriction, KB_DECAY, LEDGE_INV, RESPAWN_INVINCIBLE, SHIELD_DRAIN, SHIELD_MAX, SHIELD_REGEN, SLOPE_SNAP, SQUAT_FRAMES, WALL_BOUNCE, WAVELAND_SIDE } from '../data/const.js';
import { FIGHTERS } from '../data/fighters.js';
import { DARK_PAL, SPECIAL_COLOR } from '../data/fx.js';
import { glowOf, hotOf } from '../data/glow.js';
import { ITEM_TYPES } from '../data/items.js';
import { KO_CREDIT_GROUND, STEP_IN } from '../data/moves.js';
import { RESPAWN_POINTS, STAGES } from '../data/stages.js';
import { stepTrait } from './crew.js';
import { sail } from './gadgets.js';
import { hitlagFrames } from './hit.js';
import { ownMove } from './kit.js';
import { seatsOf, teamsOn } from './lineup.js';
import { stepLiving } from './living.js';
import { hasSpecial, newTally, standings } from './rules.js';
import { arenaWarn, surfaceY } from './stage.js';
import { actionable, addOverride, blastZone, copycat, countdown, countdownTo, cpuBlankInput, cpuEnabled, cpuLv, cpuRand, cpuRng, cpuRngTo, cpuSlot, currentStage, dropOverride, emit, formsOn, frame, frameTo, freshBody, gameMode, getPlatforms, goFlash, goFlashTo, hitEvents, HOST, inState, isCpu, isTwoP, itemLastFTo, itemRng, itemRngTo, items, itemsTo, leadOf, lineup, lineupTo, mains, mainsTo, matchFrames, matchFramesTo, matchState, matchStateTo, mayHit, mkInState, mulberry32, partnerOf, platforms, platformsTo, PLAYER_INIT, players, projectiles, projectilesTo, rules, rulesTo, setFighter, settings, slotOf, slowmo, slowmoTo, solo, stageBox, stageView, suddenDeathMsgT, suddenDeathMsgTTo, suddenDeathOn, suddenDeathOnTo, teamOf, thinkingTo, training, winSideTo } from './world.js';
import { activeHitboxes, atkData, circleHitsCapsule, heavyShift, hurtCapsule, moveBoxes, updateArms, updateLegs } from './body.js';
import { applyASDI, applyDI, applyHit, carried, clankCheck, commandGrab, creditKO, endHitstun, hitCircleList, hitSound, isIntangible, ledgeSide, placeCarried, queueHit, releaseGrab, shieldBreak, shieldLight, shieldPoked, stepSpores, targetOK, wobbleHit } from './blows.js';
import { projectileClanks, projectileClashes, projectileHits, projHitter, spawnProjectile, stepProjectiles } from './shots.js';
import { spawnItem, stepItems, thrownHits } from './things.js';
import { endAttack, endLedge, endShield, gadgetApi, ledgeOptions, onLand, simApi, specialOf, startAction, stepAction } from './moves.js';
import { controlPlayer } from './control.js';
import { hazardHits, lavaHits, leakHits, livingApi, stepCaps, stepPlatforms, stepWind } from './ground.js';
import { cpuTarget, cpuThink, stepPartners } from './brain.js';
import { roundInput, takeAdd } from '../modes/copycat.js';

function deriveState(p) {
  if (p.stocks <= 0) return 'out';
  if (p.hitstop > 0) return 'hitlag';
  if (p.action) return 'action';
  if (p.ledge) return 'ledge';
  if (p.hitstun > 0) return p.tumble ? 'tumble' : 'hitstun';
  if (p.attackFrame > 0) return 'attack';
  if (p.pending) return p.pending.charging ? 'charge' : 'attackStart';
  if (p.jumpsquat > 0) return 'jumpsquat';
  if (!p.onGround) return p.helpless ? 'helpless' : 'air';
  if (p.shielding) return 'shield';
  if (p.crouching) return p.crouchT <= SQUAT_FRAMES ? 'squat' : (p.s.crawl > 0 && Math.abs(p.vx) > 0.1 ? 'crawl' : 'crouch');   // M2-MECH-01b
  if (p.action && p.action.type === 'runbrake') return 'action';   // runbrake in action family (M1-ENG-02 incremental)
  if (p.running) return 'run';
  if (p.dashT > 0) return 'dash';
  return Math.abs(p.vx) > 0.5 ? 'walk' : (p.standT > 0 ? 'standup' : 'idle');   // M1-MOV-05a
}
export function freshWorld() { players.forEach(p => setFighter(p, 'stick')); resetPositions(); }   // (exact name) once, before anything else
export function resetPositions() {
  platformsTo(getPlatforms());
  const main = platforms[0];
  const SP = (STAGES[currentStage] || STAGES.battlefield).spawns || [-0.2 * main.w, 0.2 * main.w], cx = main.x + main.w / 2;   // M2-STG-00b: spawn x offsets from the main stage's centre, by slot
  const own = (STAGES[currentStage] || {}).starts, box = stageBox();   // M5-STG-01: on a built stage everybody has a place of his own, also on a side platform
  players.forEach((p, i) => { const at = own && own[i % own.length]; p.x = at ? box.x + box.w / 2 + at[0] : cx + SP[i % SP.length]; p.y = at ? box.y - at[1] - 40 : main.y - 40; });
  players.forEach(p => { p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; p.hp = 0; endAttack(p); p.airOnce = false; p.stored = null; p.jumps = 1 + p.s.airJumps; p.hitstun = 0; p.tumble = false; endLedge(p); p.shieldStun = 0; p.fastFalling = false; p.hitThisMove = false; /* isolation: single-hit early-out strengthened */ p.wallJumped = false; p.wallT = 0; });
}
export function pickAlts(k1, a1, k2, a2) { const n = ((FIGHTERS[k2] || {}).alts || []).length || 1; if (k1 === k2 && a1 > 0 && a1 === a2) a2 = a2 + 1 < n ? a2 + 1 : 1; return [a1, a2]; }   // (exact name): the same fighter never wears the same outfit twice; outfit 0 is each player's own colour
function outOfBounds(p) { const bz = blastZone(); return p.y > bz.bottom || p.y < bz.top || p.x < bz.left || p.x > bz.right; }
function koKind(p) { return p.y < blastZone().top ? ((matchFrames + p.id) % 4 === 3 ? 'screen' : 'star') : 'blast'; }   // M3-ART-03a (exact name): how a KO looks: over the top 3 in 4 a star KO, 1 in 4 a screen KO (Melee), else the blast; no random number, nothing in the sim reads it
function losePartner(q) {   // M2-ENG-04 (exact name): the second body is out until the next stock
  koEffects(q); dropOverride(q); itemsTo(items.filter(it => it.holder !== q.id)); q.stocks = 0; q.hp = 0; leaveMatch(q);
}
function fallOut(p) {   // over a blast line: a stock is gone
  if (p.lead !== undefined) { losePartner(p); return; }
  koEffects(p); dropOverride(p); itemsTo(items.filter(it => it.holder !== p.id));   // M2-ITM-00b: a KO loses the held item
  if (gameMode !== 'training' && !solo) {
    if (rules.mode !== 'time' || suddenDeathOn) p.stocks--; creditKO(p);   // M3-STAT-01a
    p.staleQueue = [];
  }
  p.hp = 0;
  if (solo) { creditKO(p); p.staleQueue = []; solo.M.ko(solo.S, soloApi, p); } else if (p.stocks > 0 || gameMode === 'training') {
    respawn(p);
  } else if (lineup) leaveMatch(p); else { const q = partnerOf(p); if (q && q.stocks > 0) { q.stocks = 0; leaveMatch(q); } }
}
function koEffects(p) {
  const V = stageView(), x = Math.max(V.x + 30, Math.min(V.x + V.w - 30, p.x));   // M2-STG-00e
  const y = Math.max(V.y + 30, Math.min(V.y + V.h - 30, p.y));
  const ang = Math.atan2((V.y + V.h / 2) - y, (V.x + V.w / 2) - x);
  emit('fx', 'koblast', x, y, { dur: 40, color: p.color, ang, ko: koKind(p), who: [p.id, p.fighter, p.alt || 0, p.hat || null, p.lead] });   // M4-DET-02b; M3-ART-03a: ko = 'blast' | 'star' | 'screen'; M3-ART-03b: who = whom drawSky draws
  { const small = !!solo && p.id > 0; if (!small) { emit('flash', 'screen'); slowmoTo(40); } emit('shake', small ? 8 : 24); }   // M3-A11Y-02a
  if (!slotOf(p).idle && !slotOf(p).wire && koKind(p) === 'blast') emit('blood', x, y, 40, Math.cos(ang), Math.sin(ang), 9);
  emit('sfx', 'ko', slotOf(p).idle ? null : p.fighter);
  emit('music', 'sting');
}
function respawn(p) {
  const main = stageBox(), cx = main.x + main.w / 2, RP = (STAGES[currentStage] || {}).respawns || RESPAWN_POINTS, n = RP.length, i0 = p.id % n;   // M2-STG-00b: per-stage respawn points (default RESPAWN_POINTS)
  const taken = players.filter(q => q !== p && teamOf(q) !== teamOf(p) && q.action && q.action.type === 'respawn').map(q => q.x);
  let k = 0;
  while (k < n && taken.some(x => Math.abs(x - (cx + RP[(i0 + k) % n])) < 40)) k++;
  p.x = cx + RP[(i0 + (k % n)) % n];   // all 4 taken: the slot's own point (platforms may overlap)
  p.y = main.y - 160;   // M1-HIT-08: on the respawn platform, feet 120 above the stage
  p.lastHitBy = -1; p.creditT = 0; p.groundT = 0;   // M3-STAT-01a
  p.vy = 0; p.onGround = false;
  p.vx = 0;
  p.hitstun = 0;
  p.tumble = false;
  p.fastFalling = false;
  p.helpless = false; endAttack(p); p.jumps = 1 + p.s.airJumps; p.pending = null; p.airOnce = false; p.stored = null; p.own = null; p.pole = null; projectilesTo(projectiles.filter(q => !(q.crew && q.owner === p.id && !q.stays))); p.trip = 0; p.dose = 0; p.cone = 0; p.pearls = null; p.actT = p.bumpT = 0; p.wet = false;
  p.action = null; endLedge(p); p.intangible = 0; p.invincible = RESPAWN_INVINCIBLE; p.shieldHP = SHIELD_MAX; p.kbVx = 0; p.kbVy = 0;
  if (p.grabInfo) releaseGrab(p, false);
  startAction(p, 'respawn'); specialStart(p);
  const n2 = partnerOf(p); if (n2 && p.s.partner) { n2.stocks = 1; n2.hp = 0; n2.outAt = undefined; n2.tape = []; n2.late = null; n2.apart = false; n2.hitstop = 0; n2.staleQueue = []; respawn(n2); n2.x = p.x - 34 * p.facing; n2.y = p.y; n2.facing = p.facing; }   // M2-ENG-04: and she is back beside him
}
function specialStart(p) {   // M3-MODE-07 (exact name): what a special match does to everybody at the start of every stock
  if (gameMode !== 'versus' || !rules.special) return; const k = hasSpecial(rules, 'giant') ? 'big' : hasSpecial(rules, 'tiny') ? 'small' : null; if (k) addOverride(p, { id: 'size', use: 'size:' + k, t: 0, until: 'stock' }); if (hasSpecial(rules, 'sudden')) p.hp = 300;
}
function timeUp() {   // M3-RULE-02 (exact name): the clock ran out: the best side wins (standings); a tie goes on as sudden death or a 1-stock, 3-minute rematch
  const L = standings(mains, teamOf, rules), best = L.filter(q => q.key.join() === L[0].key.join());
  if (best.length === 1) { winSideTo(L[0].side); matchStateTo('gameOver'); HOST.over(); return; }
  if (!rules.sudden) { rulesTo(Object.assign({}, rules, { stocks: 1, time: 3, mode: rules.mode === 'time' ? 'stock' : rules.mode })); const n = mains.filter(p => !best.some(q => q.ids.includes(p.id))).map(p => p.id); restartMatch(); n.forEach(i => { players[i].stocks = 0; leaveMatch(players[i]); }); countdownTo(180); return; }
  const tied = best.flatMap(q => q.ids); mains.forEach(p => { if (!tied.includes(p.id) && p.stocks > 0) { p.stocks = 0; leaveMatch(p); } });
  suddenDeath(mains.filter(p => tied.includes(p.id) && (p.stocks > 0 || rules.mode === 'time')));
}
function staminaOut() {   // M3-RULE-03 (exact name): HP gone = a stock gone, where the fighter stands
  players.forEach(p => { if (p.stocks <= 0 || p.hp < rules.hp) return; if (p.lead !== undefined) { losePartner(p); return; } koEffects(p); dropOverride(p); itemsTo(items.filter(it => it.holder !== p.id)); emit('fx', 'boom', p.x, p.y - 20, { dur: 26, color: p.color, r: 70 });
    p.stocks--; creditKO(p);
    p.staleQueue = []; p.hp = 0; if (p.stocks > 0) respawn(p); else if (lineup) leaveMatch(p); });
}
function bombRain() {   // M3-RULE-04 (exact name): 20 s into a sudden death boomboxes start to fall, faster and faster (Melee: Bob-ombs); in a Super sudden death from the start
  const t = suddenDeathOn ? matchFrames - Math.max(...players.map(p => p.sdAt || 0)) : matchFrames + 1200; if (t < 1200 || t % Math.max(18, 75 - Math.floor((t - 1200) / 300) * 12) !== 0) return; const m = stageBox(), T = ITEM_TYPES.boombox;
  const q = spawnProjectile({ id: -1 }, { x: m.x + 20 + itemRng() * (m.w - 40), y: m.y - 430, vx: 0, vy: 3, g: 0.22, life: 400, r: T.r, dmg: T.dmg, bkb: T.bkb, kbg: T.kbg, angle: 55, ground: 'stop' }); q.item = 'boombox'; q.any = true; q.age = 0;
}
function suddenDeath(who = mains) {
  suddenDeathOnTo(true); who.forEach(q => { q.sdAt = matchFrames; });
  who.forEach(q => { q.stocks = 1; respawn(q); q.hp = rules.mode === 'stamina' ? rules.hp - 1 : 300; const n = partnerOf(q); if (n) n.hp = q.hp; });
  suddenDeathMsgTTo(90); emit('say', 'Sudden death');
}
function stepSlots() {   // M3-ENG-01 (exact name): everybody of a line-up who is still in acts, in slot order
  mains.forEach((p, i) => {
    const seat = p.auto ? null : lineup.seats[i]; if (p.stocks <= 0) { if (seat && lineup.teams) { HOST.press(p, i, seat); if (p.input.leave) handOver(p); else if (p.input.attackPressed && matchFrames > p.outAt + 30) shareStock(p); } return; }
    if (seat) { HOST.press(p, i, seat); if (p.input.leave) handOver(p); else { controlPlayer(p, p.input); if (seat.touch) HOST.pressed(p); return; } }
    if (slotOf(p).idle || slotOf(p).guard) { p.input = cpuBlankInput(); if (slotOf(p).guard && p.onGround && (matchFrames + i * 37) % 130 < 96 && p.shieldHP > 20) p.input.shield = p.input.shieldPressed = true; controlPlayer(p, p.input); return; }   // the straw dummy; an event's opponent that only shields
    if (slotOf(p).puppet) { const I = solo.M.foe(solo.S, soloApi, p); if (I) { p.input = Object.assign(cpuBlankInput(), I); controlPlayer(p, p.input); return; } }   // M3-UI-06: the partner of a lesson does what the lesson says
    thinkingTo(p); cpuThink(p, cpuTarget(p)); if (cpuEnabled) controlPlayer(p, p.input); thinkingTo(null);
  });
}
function handOver(p) { p.auto = true; p.lv = 5; p.input = cpuBlankInput(); delete p.cpu; }   // M5-NET-02 (exact name): whoever played p is gone: from this update on he is a CPU
function lender(p) { return mains.filter(q => q !== p && q.stocks > 1 && teamOf(q) === teamOf(p)).sort((a, b) => b.stocks - a.stocks || a.id - b.id)[0]; }   // (exact name) the team mate p could take a stock from
function shareStock(p) {   // M3-RULE-06 (exact name): somebody who is out takes a stock of the team mate who has the most, and is back
  const q = lender(p); if (!q) return false; q.stocks--; p.stocks = 1; p.hp = 0; p.outAt = undefined; respawn(p); emit('sfx', 'heal'); return true;
}
function leaveMatch(p) {   // M3-ENG-01 (exact name): the last stock is gone and the others play on
  if (p.grabInfo) releaseGrab(p, false);
  endAttack(p); endShield(p); endLedge(p); endHitstun(p); p.action = null; p.pending = null; p.hitstop = 0; p.hitSnap = null; p.jumpsquat = 0; p.onGround = false; p.onPlat = -1;
  p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; p.outAt = matchFrames; const q = partnerOf(p); if (q && q.stocks > 0) { q.stocks = 0; q.hp = 0; leaveMatch(q); }   // M2-ENG-04
}
export const soloApi = {   // (exact name) what a solo mode may use (src/modes/solo.js)
  get players() { return mains; }, get platforms() { return platforms; }, get stage() { return STAGES[currentStage]; }, get matchFrames() { return matchFrames; }, keys: FIGHTER_KEYS, emit, spawnItem, add: addOverride,
  rnd: () => cpuRng[0](),   // slot 1 is a person, so its numbers are free; seeded and part of every snapshot
  enter(p, x, y) { respawn(p); p.stocks = 1; p.hp = 0; p.outAt = undefined; if (x !== undefined) for (const q of [p, partnerOf(p)]) if (q && q.stocks > 0) { q.action = null; q.invincible = 0; q.x = x - (q === p ? 0 : 30 * p.facing); q.y = y; } },
  back: p => respawn(p), slot: slotOf, leave(p) { p.stocks = 0; leaveMatch(p); }, own(p, key) { p.overs = []; setFighter(p, key); const q = partnerOf(p); if (q) { if (p.s.partner) setFighter(q, key); else if (q.stocks > 0) { q.stocks = 0; leaveMatch(q); } } }, partner: partnerOf, level(p, n) { p.lv = n; },
  // M3-BOSS-01: what is no fighter hits, shoots and is hit. o = { x, y (where it touches), vx (which way it sends you), dmg, bkb, kbg, angle, set (a fixed launch) }; false = nothing there to hit
  touch: (p, x, y, r) => p.stocks > 0 && circleHitsCapsule(x, y, r, hurtCapsule(p)),
  hit(p, o) { if (p.stocks <= 0 || isIntangible(p) || (p.action && (p.action.type === 'grabbed' || p.action.type === 'respawn'))) return false; queueHit(projHitter({ owner: -1, x: p.x - Math.sign(o.vx || 1) * 8, y: o.y, vx: o.vx }), p, o.dmg, o.bkb || 0, o.angle, o.kbg === undefined ? 100 : o.kbg, Object.assign(o.set === undefined ? {} : { setKB: o.set }, o.electric ? { electric: true } : {})); return true; },
  pull(p, dx) { if (p.stocks > 0 && !p.ledge && !(p.hitstop > 0) && !(p.action && /grabbed|respawn/.test(p.action.type))) p.x += dx; },   // M3-BOSS-02: a draught moves p by dx in this update
  shoot: o => spawnProjectile({ id: -1 }, o),
  blows() {   // every attack and shot of this update as circles { x, y, r, dmg, land }; land(x, y) = it has hit there: once per swing, with the hitlag, sparks and sound of a hit; false = this swing has hit already
    const L = [], mark = (x, y, d, dir, kind, sp) => { emit('fx', 'star', x, y, { r: Math.min(30, 12 + d) }); emit('sfx', 'hit', d, sp, kind); emit('particles', x, y, 8 + Math.floor(d / 2), dir, sp ? [SPECIAL_COLOR, '#ffd6f5', '#fff'] : null); emit('shake', Math.min(8, 3 + Math.floor(d / 4))); };
    players.forEach(p => { const H = p.hitSnap, key = H && H.grp + ':scenery'; if (H) H.list.forEach((h, i) => { const a = H.ahs[i]; if (!a.grab) L.push({ x: h.x, y: h.y, r: h.r, dmg: a.dmg, land(x, y) { if (p.hitLog && p.hitLog[key]) return false; p.hitLog = Object.assign(p.hitLog || {}, { [key]: true }); p.hitThisMove = true; p.hitstop = Math.max(p.hitstop || 0, hitlagFrames(a.dmg)); if (p.stats) p.stats.dealt += a.dmg; mark(x, y, a.dmg, Math.sign(p.x - x) || 1, hitSound(p, a), SPECIAL_MOVES.has(H.type)); return true; } }); }); });
    projectiles.forEach(q => { if (q.owner >= 0) L.push({ x: q.x, y: q.y, r: q.r || 8, dmg: q.dmg || 0, land(x, y) { if (!projectiles.includes(q) || q.sceneryT > matchFrames) return false; if (q.pierce) q.sceneryT = matchFrames + 30; else projectilesTo(projectiles.filter(o => o !== q)); const p = players[q.owner]; if (p && p.stats) p.stats.dealt += q.dmg; mark(x, y, q.dmg, Math.sign(q.vx) || 1, undefined, true); return true; } }); }); return L;
  }
};
function stepSolo() {   // (exact name) after the hits of every update
  if (matchState !== 'playing') return; solo.M.step(solo.S, soloApi); if (solo.S.done) { matchStateTo('gameOver'); HOST.over(); }
}
export function simStep() {
  frameTo(frame + 1);
  if (suddenDeathMsgT > 0) suddenDeathMsgTTo(suddenDeathMsgT - 1);
  if (matchState === "menu") emit('music', 'tick');
  if (matchState !== "playing") return;
  emit('music', 'tick');
  if (goFlash > 0) goFlashTo(goFlash - 1);
  if (countdown > 0) { countdownTo(countdown - 1); if (countdown % 60 === 0) emit('sfx', 'count', countdown === 0); if (countdown === 0) goFlashTo(40); return; }
  // HUD percent roll-up (presentation only)
  emit('hud');   // M4-DET-02f: presentEvents rolls the HUD percent up
  matchFramesTo(matchFrames + 1);
  if (slowmo > 0) { slowmoTo(slowmo - 1); if (slowmo % 2 === 1) return; }
  if (gameMode === 'training' && training.speed < 1) { training.speedAcc += training.speed; if (training.speedAcc < 1 - 1e-9) return; training.speedAcc -= 1; }
  // M4-DET-02e: the screenFlash / impactT countdowns are in presentEvents' aging
  stepPlatforms();   // M2-STG-00c: once per sim update, before the players step
  stepWind();   // M2-STG-03b: after the platforms, before the players step
  if (currentStage === 'arena' && formsOn() && arenaWarn(matchFrames)) emit('shake', 2);   // M2-STG-05b
  players.forEach(p => { if (p.diShowT > 0) p.diShowT--; if (p.struggleT > 0) p.struggleT--; });
  // M4-DET-02f: blood and the HUD shake are stepped in presentEvents' aging
  if (lineup) stepSlots(); else {
  const p0 = isTwoP() ? players[0] : players[1 - cpuSlot], own = gameMode !== 'training' || !copycat.rec;   // M3-REP-04: while he is shown something the controls are his
  if (own) HOST.press(p0, 0); else p0.input = cpuBlankInput();
  controlPlayer(p0, p0.input);
  if (own) HOST.pressed(p0);
  if (isTwoP()) { HOST.press(players[1], 1); controlPlayer(players[1], players[1].input); }
  if (!isTwoP()) {
    const c = players[cpuSlot]; if (!own) { HOST.press(c, 0); if (takeAdd(copycat, c.input)) copycat.full = true; controlPlayer(c, c.input); HOST.pressed(c); }
    else if (gameMode === 'training' && copycat.play && copycat.run) { c.input = roundInput(copycat) || cpuBlankInput(); controlPlayer(c, c.input); }
    else { cpuThink(c, mains === players ? players[1 - cpuSlot] : cpuTarget(c)); if (cpuEnabled) controlPlayer(c, c.input); }
  }
  }
  if (mains !== players) stepPartners();   // M2-ENG-04
  players.forEach(q => { q.shieldAge = q.shielding ? (q.shieldAge || 0) + 1 : 0; if (q.pivotT > 0) q.pivotT--; });
  clankCheck();   // M1-ATK-09: all hitbox-vs-hitbox clanks of this update, before any player's hits

  players.forEach(p => {
    if (lineup && p.stocks <= 0) return;   // M3-ENG-01: out of the match
    if (p.hitstop > 0) { if (p.hitstop === 1) { if (p.diPending) { applyDI(p); p.diPending = false; } if (p.asdiPending) { applyASDI(p); p.asdiPending = false; } } p.hitstop--; return; }
    updateArms(p);
    if (p.hitstun > 0) p.hitstun--;
    if (p.creditT > 0 && --p.creditT === 0) p.lastHitBy = -1; p.groundT = p.onGround && actionable(p) ? (p.groundT || 0) + 1 : 0; if (p.groundT >= KO_CREDIT_GROUND) { p.lastHitBy = -1; p.creditT = 0; }   // M3-STAT-01a
    if (p.overs && p.overs.length) { let gone = false; p.overs.forEach(q => { if (q.t > 0 && --q.t === 0) { q.until = 'now'; gone = true; } }); if (gone) { p.overs = p.overs.filter(q => q.until !== 'now'); setFighter(p, p.fighter); } }   // M2-ENG-05
    if (p.shieldStun > 0) p.shieldStun--;
    if (p.shielding && p.tally) p.tally.shield++;
    if (p.intangible > 0) p.intangible--;
    if (p.invincible > 0) p.invincible--;
    if (p.techT > 0) p.techT--;
    if (p.meteorT > 0) p.meteorT--;
    if (p.wallT > 0) p.wallT--;
    if (p.lcancelT > 0) p.lcancelT--;
    if (p.noLedgeT > 0) p.noLedgeT--;
    if (p.dropT > 0) p.dropT--;
    if (p.flash > 0) p.flash--;
    if (p.powershieldT > 0) p.powershieldT--;
    if (p.twinkle > 0) p.twinkle--;
    p.noGrav = false; if (p.s.trait) stepTrait(p, simApi);   // M2-FTR-MORE: what a fighter is all the time (src/sim/crew.js)

    // Shield health: drains while held, regenerates otherwise, breaks at 0.
    if (p.shielding) { p.shieldHP -= SHIELD_DRAIN * (1 - 0.94 * shieldLight(p)); if (p.shieldHP <= 0) shieldBreak(p); }
    else if (!(p.action && p.action.type === 'shieldbreak')) p.shieldHP = Math.min(SHIELD_MAX, p.shieldHP + SHIELD_REGEN);

    if (p.ledge) {
      p.vx = 0;
      p.vy = 0;
      p.ledgeT++;
      ledgeOptions(p);
      if (p.ledge || p.action) { updateLegs(p); return; }
    }

    if (p.action && stepAction(p)) { updateLegs(p); return; }

    if (p.attackFrame > 0 && p.attackType) {
      const atk = atkData(p);
      const total = atk.startup + atk.active + atk.recovery;
      const frame = p.attackFrame;
      // Movement effects of specials
      if (p.attackType === 'ftilt' && p.onGround && frame <= atk.startup) p.vx = p.facing * STEP_IN;
      // B-move effects (pink energy) so specials read differently from normals
      if (SPECIAL_MOVES.has(p.attackType) && p.hand) {
        if (frame % 2 === 0 && frame <= atk.startup + atk.active) emit('particles', p.hand.x, p.hand.y, 1, 0, atk.effect === 'darkness' ? DARK_PAL : [glowOf(p.fighter), hotOf(glowOf(p.fighter))]);
      }
      { const B = specialOf(p); if (B && B.onFrame) B.onFrame(p, frame, atk, simApi); }   // M2-ENG-02: what a special does (src/sim/specials.js)
      if (p.attackType && frame > atk.startup && frame <= atk.startup + atk.active) {   // a behaviour may have ended the move
        if (p.attackType === 'ftilt' && p.onGround) p.vx = p.facing * STEP_IN;           // directional attack steps in for reach
        if (p.attackType === 'fsmash' && p.onGround && p.stepIn) p.vx = p.facing * STEP_IN * 0.7;
        const shift = heavyShift(p, atk), grp = (atk.rehit || []).filter(f => frame >= f + shift).length;
        const defs = moveBoxes(p), list = activeHitboxes(p).filter(h => !defs[h.k].noHit), hbs = list.map(h => defs[h.k]); p.hitSnap = { type: p.attackType, grp, list, hbs, ahs: hbs.map(hb => atkData(p, hb)), dsGround: p.attackType === 'dspecial' && p.onGround, low: !!atk.low };   // M1-EDGE-12: this frame's circles, tested after every player has stepped
      }
      p.hbPrev = { type: p.attackType, frame: frame, list: activeHitboxes(p).map(h => ({ x: h.x, y: h.y, k: h.k })) };
      if (atk.turnOn && frame === atk.turnOn) p.facing = -p.facing;
      if (p.attackType) p.attackFrame++;
      if (p.attackFrame > total) {
        if ((atk.helpless === undefined ? p.attackType === 'uspecial' : atk.helpless) && !p.onGround) p.helpless = true;
        endAttack(p);
      }
    }

    // Facing is only changed by controlPlayer / the CPU on the ground, never by velocity.
    if (p.attackFrame > 0) endShield(p);
    if (!p.noGrav) {
      p.vy += p.s.gravity; if (p.vy > 0) p.djRise = false;
      p.vy = Math.min(p.vy, p.s.maxFall); if (p.vy > 0) sail(p, gadgetApi);
      if (p.fastFalling) p.vy = p.s.fastFall;
    }
    p.prevX = p.x;
    p.prevY = p.y;
    p.x += p.vx + p.kbVx;
    p.y += p.vy + p.kbVy;
    { const m = Math.hypot(p.kbVx, p.kbVy); if (m > 0) { const k = Math.max(0, m - KB_DECAY) / m; p.kbVx *= k; p.kbVy *= k; } }
    if (p.onGround) { p.kbVx *= 0.8; if (p.kbVy > 0) p.kbVy = 0; }
    if (p.airOnce && (p.onGround || p.ledge || p.hitstun > 0)) p.airOnce = false;   // M2-FTR-GLITCH
    if (p.onGround) p.vx *= (p.action && p.action.slide) ? (p.s.slideFriction || 0.92) : solo && solo.M.ice ? 0.965 : p.s.traction || groundFriction;   // M2-FTR-SLICK: a kit's own grip; an event may freeze the ground
    else if (!(p.input && p.input.move) || p.hitstun > 0) p.vx *= airFriction;
    const was = { vy: p.vy + p.kbVy, ground: p.onGround, tumble: p.tumble, helpless: p.helpless, airdodge: !!(p.action && p.action.type === 'airdodge'), kbSpeed: Math.hypot(p.kbVx || 0, p.kbVy || 0) };   // M1-ENG-02e: launch speed before the landing zeroes kbVy
    p.onGround = false;
    // do not force ledge=false here; handled above

    platforms.forEach(plat => {
      const feet = p.y + 40;
      if (plat.holes) { const H = plat.holes.find(h => p.prevX > h[0] && p.prevX < h[1]); if (H) { if (feet > plat.y + 4 && p.y - 30 < plat.y + plat.depth) p.x = Math.max(H[0] + 12, Math.min(H[1] - 12, p.x)); if (p.x > H[0] && p.x < H[1]) return; } }   // M2-STG-14: nothing to stand on, and walls to the left and right of it
      const holdingDown = p.input && p.input.down;
      const tvy = p.vy + p.kbVy;
      const top = surfaceY(plat, p.x), top0 = surfaceY(plat, p.prevX);
      const own = p.onPlat === platforms.indexOf(plat), snap = !(plat.slope || plat.tilts) || !was.ground ? 0 : plat.main ? (own || (platforms[p.onPlat] || {}).main ? Math.max(SLOPE_SNAP, Math.abs(plat.slope) * 14) : 0) : own ? SLOPE_SNAP : 0;   // M2-STG-08a: a grounded player stays on a slope going down
      if (plat.soft && was.ground && p.onSoft && p.input && p.input.dropFlick && !p.action && tvy >= 0) p.dropT = Math.max(p.dropT, 8);
      const passDown = !was.ground && holdingDown && !(p.attackFrame > 0 && p.attackType) && !(p.action && p.action.type === 'airdodge' && Math.abs((p.input && p.input.stickX) || 0) >= WAVELAND_SIDE);
      if (plat.soft && (passDown || p.dropT > 0) && tvy >= 0) return;
      const crossedTop = tvy >= 0 && p.prevY + 40 <= top0 + 0.01 && feet > top && p.x > plat.x - 4 && p.x < plat.x + plat.w + 4;
      // Main stage is solid on all sides
      if (plat.main && !crossedTop) {
        const bot = plat.y + (plat.depth || plat.h), L = plat.x - BODY_HALF_W, R = plat.x + plat.w + BODY_HALF_W;
        const px = p.prevX, low = plat.slope ? top : plat.y;   // M2-STG-14: a sloping body's sides are as high as its ground there
        // Walls: a body below the landing band that moved into the side of the stage body stops at the wall.
        if (feet > low + plat.h + 14 && p.y - 30 < bot && p.x > L && p.x < R && (px <= L || px >= R)) {
          p.x = px <= L ? L : R;
          const kbIn = p.kbVx;
          if ((p.vx + p.kbVx) * (px <= L ? 1 : -1) > 0) { p.vx = 0; p.kbVx = 0; }
          const cpuWallTech = isCpu(p) && cpuRand(p) < cpuLv(p).tech;
          if (p.hitstun > 0 && (p.techT > 0 || cpuWallTech) && !p.action) {
            p.hitstun = 0; p.tumble = false; p.techT = 0; p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0;
            startAction(p, 'walltech', { dir: px <= L ? -1 : 1 }); emit('sfx', 'tech');   // M2-STG-08e: dir = the side of the body the wall is on (-1 = its left wall)
          } else if (p.hitstun > 0 && p.tumble && kbIn * (px <= L ? 1 : -1) > 1) {
            p.kbVx = -kbIn * WALL_BOUNCE;   // rebound away from the stage; hitstun, tumble, kbVy unchanged
          }
        } else if (p.x > L && p.x < R && p.y - 30 < bot && p.y - tvy - 30 >= bot - 0.01 && tvy < 0) {
          const kbInY = p.kbVy;
          p.y = bot + 30; p.vy = 0; p.kbVy = 0; // came up from below the body: stop under it
          const cpuCeilTech = p.hitstun > 0 && isCpu(p) && cpuRand(p) < cpuLv(p).tech;
          if (p.hitstun > 0 && (p.techT > 0 || cpuCeilTech) && !p.action) {
            p.hitstun = 0; p.tumble = false; p.techT = 0; p.vx = 0; p.kbVx = 0;
            startAction(p, 'ceiltech'); emit('sfx', 'tech');
          } else if (p.hitstun > 0 && p.tumble && kbInY < -1) p.kbVy = -kbInY * WALL_BOUNCE;
        }
        if (feet > low + plat.h + 14 && p.y - 30 < bot && p.x > L && p.x < R) {
          p.x = Math.abs(p.x - L) < Math.abs(p.x - R) ? L : R;
          if ((p.vx + p.kbVx) * (p.x === L ? 1 : -1) > 0) { p.vx = 0; p.kbVx = 0; }
        }
        if (!p.onGround && feet > low + plat.h + 14 && p.y - 30 < bot && (Math.abs(p.x - L) <= 4 || Math.abs(p.x - R) <= 4)) {
          p.wallT = 8; p.wallDir = Math.abs(p.x - L) <= 4 ? -1 : 1;
        }
      }
      if ((p.x > plat.x - 4 && p.x < plat.x + plat.w + 4 &&
          feet > top - snap && feet < top + plat.h + Math.max(14, tvy + 2) && tvy >= 0) || crossedTop) {
        p.y = top - 40;   // M2-STG-08a
        p.vy = 0; p.kbVy = 0;
        p.onSoft = !!plat.soft; p.onPlat = platforms.indexOf(plat);   // M2-STG-00c: the platform this player stands on (an index: plain data for M4)
        p.onGround = true;
        p.jumps = 1 + p.s.airJumps;
        p.wallJumped = false;
        p.tumble = false;
        p.fastFalling = false;
        p.helpless = false;
      }
    });
    if (p.onGround && !was.ground) onLand(p, was);
    if (!p.onGround && was.ground) {
      if (p.action && GROUND_ONLY_ACTIONS.has(p.action.type)) p.action = null;   // M1-EDGE-21: sliding off the edge = normal fall (Melee edge cancel)
      endShield(p); p.jumpsquat = 0;
    }

    const lm = p.attackFrame > 0 && p.attackType ? ownMove(p) : null, lr = lm && lm.ledgeReach && p.attackFrame > atkData(p).startup ? lm.ledgeReach : 1;   // M2-FTR-ZIP: a recovery that grabs the ledge from farther away
    const snapRangeX = 28 * lr;
    const snapRangeY = 36 * lr;
    platforms.forEach((main, bi) => { if (!main.main) return;   // M2-STG-08c: the ledges of every solid body (bi = its platforms index)
    for (const side of [-1, 1]) {
      const edgeX = side < 0 ? main.x : main.x + main.w, edgeY = main.slope ? surfaceY(main, edgeX) : main.y;
      const occupied = players.some(o => leadOf(o) !== leadOf(p) && o.ledge && (o.ledgeBody || 0) === bi && ledgeSide(o) === side);   // M2-STG-08c: edge-hog per body
      if (main.ledges && !main.ledges[side < 0 ? 0 : 1]) continue;   // M2-STG-00d: no ledge on this side
      const canGrab = !p.onGround && p.vy + p.kbVy > 0 && !p.ledge && !occupied && !(p.noLedgeT > 0) &&
        !(p.action && p.action.type !== 'airdodge') && Math.abs(p.x - edgeX) < snapRangeX && Math.abs(p.y - edgeY) < snapRangeY;
      if (canGrab) {
        p.ledge = true; p.x = edgeX + side * 12; p.y = edgeY - 22; p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; p.jumps = p.s.airJumps;
        p.wallJumped = false; p.ledgeGrabs = (p.ledgeGrabs || 0) + 1;
        p.fastFalling = false; p.hitstun = 0; p.tumble = false; p.helpless = false; endAttack(p);
        p.action = null; p.pending = null; p.ledgeT = 0; p.facing = -side;
        p.intangible = LEDGE_INV;   // Melee: 7-frame catch + 30 frames on every grab
        p.ledgeBody = bi;   // M2-STG-08c (exact name): the platforms index of the body whose ledge p holds
      }
    }
    });

    if (!carried(p) && outOfBounds(p)) fallOut(p);
    updateLegs(p);
  });
  players.forEach(p => { const v = carried(p); if (!v) return; placeCarried(p); if (outOfBounds(p)) { p.grabInfo = null; v.action = null; endAttack(p); fallOut(p); fallOut(v); } });   // M2-FTR-OGRE: whoever he takes over the edge goes down with him, in the same update

  stepProjectiles();   // M2-ENG-03a: after every player has stepped, before the hit pass
  stepItems();   // M2-ITM-00a: after the projectiles, before the hit pass
  if (solo && solo.M.act) solo.M.act(solo.S, soloApi);   // M3-BOSS-01: the boss moves; what it hits is queued with the other hits
  players.forEach(p => {   // M1-EDGE-12: one hit pass after every player has stepped (owner decision 32a)
    const s = p.hitSnap; p.hitSnap = null; if (!s || (p.action && p.action.type === 'grabbed')) return;
    players.forEach(op => {
      const held = op.action && op.action.type === 'grabbed' ? players[op.action.by] : null, pair = !!held && held !== p && leadOf(held) === leadOf(p);   // M2-FTR-TWINS: whom one of the two holds the other may hit
      if (op !== p && op.stocks > 0 && mayHit(p.id, op) && (!isIntangible(op) || pair) && (!held || pair)) {
        const ci = hitCircleList(s.list, op, s.type, s.low, s.hbs);
        if (ci < 0) return;
        const key = s.grp + ':' + op.id;
        if (p.hitLog && p.hitLog[key]) return;
        const hb = s.hbs[ci], ah = s.ahs[ci];
        if (!targetOK(hb.targets ? { targets: hb.targets } : ah, op)) return;
        if (ah.grab) { if (!(op.invincible > 0) && !op.ledge && !held) commandGrab(p, op); p.hitThisMove = true; return; }
        if (pair && wobbleHit(held, p, op, ah)) { p.hitLog = Object.assign(p.hitLog || {}, { [key]: true }); p.hitThisMove = true; return; }
        const ang = s.dsGround ? (ah.groundAngle != null ? ah.groundAngle : ah.angle) : ah.angle;
        queueHit(p, op, ah.dmg, ah.bkb, ang, ah.kbg, { electric: !!ah.electric, effect: ah.effect, shield: ah.shield, move: s.type, setKB: ah.setKB, poke: shieldPoked(op, s.list[ci]) });
        if (!p.hitLog) p.hitLog = {};
        p.hitLog[key] = true;
        p.hitThisMove = true;
      }
    });
  });
  projectileClanks();   // M2-ENG-03c: projectile vs projectile first
  projectileClashes();   // M2-ENG-03f: projectile vs melee hitboxes, after projectile vs projectile
  projectileHits();   // M2-ENG-03b: after the players' hits are queued, before they are applied
  stepSpores();   // M2-FTR-SHROOM
  thrownHits();   // M3-ENG-07
  hazardHits();   // M2-STG-06b: stage hazards, queued with the other hits
  lavaHits(); leakHits(); stepCaps(); stepLiving(currentStage, livingApi);
  for (const e of hitEvents.splice(0)) { applyHit(e.attacker, e.victim, ...e.rest); const o = e.rest[4], B = o && o.move && e.attacker.attackType === o.move && specialOf(e.attacker); if (B && B.onHit) B.onHit(e.attacker, e.victim, atkData(e.attacker), simApi); }   // M1-ATK-10: every hit of this update lands, whatever the slot order
  if (currentStage === 'lavatemple') players.forEach(p => { if (p.lavaT === matchFrames + STAGES.lavatemple.lava.again && p.hitstun > 18) { p.hitstun = 18; p.jumps = Math.max(p.jumps, Math.min(1, p.s.airJumps)); } });   // M2-STG-09: thrown out of the lava one can act again near the top, with a jump left
  if (rules.mode === 'stamina' && gameMode === 'versus' && matchState === 'playing') staminaOut();
  if (solo) stepSolo(); else if (lineup && matchState === 'playing') {   // M3-ENG-01: the match ends when one side is left
    const side = new Set(mains.filter(q => q.stocks > 0).map(teamOf)), last = mains.filter(q => q.stocks <= 0 && q.outAt === matchFrames);
    if (side.size === 0 && !suddenDeathOn) suddenDeath(last); else if (side.size === 0) { last[0].stocks = 1; matchStateTo('gameOver'); HOST.over(); }
    else if (side.size === 1) { matchStateTo('gameOver'); HOST.over(); }
  } else if (gameMode !== 'training' && matchState === 'playing') {
    const out = mains.filter(q => q.stocks <= 0).length;
    if (out === mains.length && !suddenDeathOn) suddenDeath();
    else if (out === mains.length) { players[0].stocks = 1; matchStateTo('gameOver'); HOST.over(); }
    else if (out > 0) { matchStateTo('gameOver'); HOST.over(); }
  }
  if (gameMode === 'versus' && matchState === 'playing') { if (suddenDeathOn || hasSpecial(rules, 'sudden')) bombRain(); if (!suddenDeathOn && rules.time > 0 && matchFrames >= rules.time * 3600) timeUp(); }   // M3-RULE-02

  emit('age');   // M4-DET-02d: one full sim update ran; presentEvents ages particles, effects and shake
  const W = training.adv;
  if (W && W.val === null) { W.t++; if (W.fa < 0 && actionable(players[W.a])) W.fa = W.t; if (W.fv < 0 && actionable(players[W.v])) W.fv = W.t;
    if (W.fa >= 0 && W.fv >= 0) W.val = W.fv - W.fa; else if (W.t > 600) training.adv = null; }
  for (const q of players) { if (!q.onGround) { q.dashT = 0; q.running = false; q.turnT = 0; } q.state = deriveState(q); }   // M1-ENG-02b: the movement family's exit: no dash / run / turn timer survives an airborne update

}
export function restartMatch() {
  HOST.fresh(); matchFramesTo(0); projectilesTo([]); itemsTo([]); itemRngTo(mulberry32(3)); itemLastFTo(0);   // M2-ENG-03a M2-ITM-00a: the same item stream every match until M4-DET-03 makes the seed a match input; M2-ITM-00h
  cpuRngTo(players.map(() => mulberry32(HOST.seed())));   // M4-DET-01a: new seeds each match (the one Math.random left in the sim; M4-DET-03 makes the seed a match input)
  players.forEach((p, i) => { const f = p.fighter, alt = p.alt, hat = p.hat, set = p.trailSet, lead = p.lead; for (const k of Object.keys(p)) delete p[k]; Object.assign(p, freshBody(i)); if (lead !== undefined) p.lead = lead; if (alt) p.alt = alt; if (hat) p.hat = hat; if (set) p.trailSet = set; setFighter(p, f); });
  players.forEach(p => { p.staleQueue = []; p.stocks = rules.mode === 'time' ? 1 : rules.stocks; p.attackType = null; p.helpless = false; p.pending = null; p.heavy = false; p.djCancel = null; p.jumpsquat = 0; p.hitstop = 0; p.shielding = false; p.facing = p.id === 0 ? 1 : -1; });
  resetPositions(); if (lineup) players.forEach(p => { p.facing = p.x < platforms[0].x + platforms[0].w / 2 ? 1 : -1; }); if (mains !== players) placePartners();
  slowmoTo(0);
  players.forEach(p => { p.action = null; endLedge(p); p.grabInfo = null; p.shieldHP = SHIELD_MAX; p.trail = []; p.intangible = 0; p.twinkle = 0; });
  players.forEach(p => { p.stats = { kos: 0, falls: 0, sds: 0, dealt: 0, taken: 0, lcTry: 0, lcOk: 0, techTry: 0, techOk: 0, moves: {} }; p.tally = newTally(); p.lastHitBy = -1; p.creditT = 0; p.groundT = 0; });   // M3-STAT-01c M3-STAT-01d M3-STAT-01e
  matchStateTo("playing");
  suddenDeathOnTo(false); winSideTo(null);
  suddenDeathMsgTTo(0);
  players.forEach(specialStart);
  if (solo) { solo.S = {}; solo.best = false; solo.M.start(solo.S, soloApi); if (mains !== players) placePartners(); }
}
export function setLineup(slots, ff) {   // M3-ENG-01 (exact name): makes the players of the next match; the first two objects stay the same ones
  const n = slots ? slots.length : 2;
  lineupTo(slots ? { slots, seats: seatsOf(slots), teams: teamsOn(slots), ff: ff === undefined ? settings.ff === true : !!ff } : null);
  while (players.length < n) players.push(JSON.parse(PLAYER_INIT[players.length])); players.length = n; players.forEach(p => { delete p.lead; });
  while (inState.length < n) inState.push(mkInState()); inState.length = n;
  if (slots) slots.forEach((q, i) => { setFighter(players[i], q.f); players[i].alt = q.alt; });
  else { setFighter(players[0], settings.p1); setFighter(players[1], settings.p2); const A = pickAlts(settings.p1, settings.alt1 || 0, settings.p2, settings.alt2 || 0); players[0].alt = A[0]; players[1].alt = A[1]; }   // M2-COS-01
  for (let i = 0; i < n; i++) if (players[i].s.partner || (slots && slots[i].pair)) {   // pair: this slot may become one of two bodies later
    const q = freshBody(players.length); q.lead = i; q.alt = players[i].alt; setFighter(q, players[i].fighter); players.push(q); }   // M2-ENG-04
  mainsTo(players.length > n ? players.slice(0, n) : players);
}
function placePartners() {   // M2-ENG-04 (exact name): at the start of a match the second bodies stand beside the first
  players.forEach(q => { if (q.lead === undefined) return; const p = players[q.lead]; q.stocks = p.stocks > 0 && p.s.partner ? 1 : 0; q.facing = p.facing; q.x = p.x - 34 * p.facing; q.y = p.y; q.color = p.color; });
}
