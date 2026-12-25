// The ground and its dangers: platforms that move, wind, lava, caps, pillars, leaks.
import { Math } from './exact.js';
import { ITEM_TYPES } from '../data/items.js';
import { STAGES } from '../data/stages.js';
import { giveWay, holesAt, putPiece } from './living.js';
import { arenaForm, capsAt, isleAt, lavaLevel, leaksAt, surfaceY } from './stage.js';
import { currentStage, emit, formsOn, getPlatforms, items, livesOn, matchFrames, platforms, platformsTo, players, projectiles, settings, solo, stageForm } from './world.js';
import { circleHitsCapsule, hurtCapsule } from './body.js';
import { isIntangible, ledgeSide, queueHit } from './blows.js';
import { projHitter } from './shots.js';
import { endAttack, endLedge, endShield } from './moves.js';

function swapX(q, mf) {   // M2-STG-07d (exact name): where a Train Top side car rests at update mf (its drift not included); q.x0 when it never swaps
  const P = q.motion && q.motion.swap; if (!P) return q.x0;
  const m = platforms[0], c = mf % P, k = Math.floor(mf / P) + (c >= P - 60 ? 1 : 0), onLeft = (q.x0 < m.x) === (k % 2 === 0), slot = onLeft ? m.x - 60 - q.w : m.x + m.w + 60;
  const off = c >= P - 120 && c < P - 60 ? (c - (P - 120)) / 60 : c >= P - 60 ? (P - c) / 60 : 0;   // 0 -> 1 sliding out (1380..1439), 1 -> 0 sliding in (1440..1499)
  return slot + (onLeft ? -1 : 1) * 1500 * off;
}
export const livingApi = {   // (exact name) what a living stage may ask the game for (src/sim/living.js)
  players: () => players, platforms: () => platforms, mf: () => matchFrames, on: () => livesOn(), body: p => hurtCapsule(p), emit, busy: p => isIntangible(p) || p.invincible > 0 || (p.action && /^(respawn|grabbed)$/.test(p.action.type)),
  stop(p) { if (p.attackFrame > 0) endAttack(p); p.action = null; endShield(p); p.jumpsquat = 0; }, hit(p, x, y, H, dir) { endLedge(p); queueHit(projHitter({ owner: -1, x: p.x - dir * 20, y, vx: dir }), p, H.dmg, H.bkb, H.angle, H.kbg, Object.assign({ electric: !!H.electric }, H.setKB ? { setKB: H.setKB } : null)); },
};
function stepPieces(S) {   // (exact name) M2-STG-14: loads first, then every piece of a living stage to its place; whoever stands on it, hangs on it or lies on it goes along
  const on = livesOn(), was = platforms[0].holes || null; giveWay(platforms, players);
  platforms.forEach((q, i) => {
    if (q.x0 === undefined) return; const n = putPiece(q, matchFrames, on), dx = n.x - q.x, dy = n.y - q.y, cut = Math.abs(dx) > 180 || Math.abs(dy) > 400; q.x = n.x; q.y = n.y; q.gone = n.gone ? 1 : 0;
    if (q.tilts) players.forEach(p => { if (p.ledge && !p.action && q.main && (p.ledgeBody || 0) === i) { const s = ledgeSide(p); p.x = (s < 0 ? q.x : q.x + q.w) + s * 12; p.y = surfaceY(q, s < 0 ? q.x : q.x + q.w) - 22; } });
    if (!dx && !dy) return; if (cut) { players.forEach(p => { if (p.onGround && p.onPlat === i) p.onPlat = -1; if (p.ledge && q.main && (p.ledgeBody || 0) === i) endLedge(p); }); return; }
    players.forEach(p => { if ((p.onGround && p.onPlat === i) || (!q.tilts && p.ledge && q.main && (p.ledgeBody || 0) === i)) { p.x += dx; p.y += dy; } });
    const rides = (o, r) => Math.abs(o.y + r - (surfaceY(q, o.x + dx) - dy)) < 1e-6 && o.x + r > q.x - dx && o.x - r < q.x - dx + q.w; projectiles.forEach(o => { if (o.ground === 'stop' && o.vx === 0 && rides(o, o.r)) { o.x += dx; o.y += dy; } }); items.forEach(o => { if (o.holder < 0 && o.state === 'ground' && rides(o, ITEM_TYPES[o.type].r)) { o.x += dx; o.y += dy; } });
  });
  const m = platforms[0]; m.holes = holesAt(S, m, matchFrames, on); if (was) was.forEach(h => { if ((m.holes || []).some(q => q[0] === h[0])) return; players.forEach(p => { if (p.x > h[0] - 14 && p.x < h[1] + 14 && p.y + 40 > m.y && p.y - 30 < m.y + m.depth) { p.y = m.y - 40; p.vy = p.kbVy = 0; } }); });   // whoever is in a hole that closes is lifted out of it
}
export function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
  if ((STAGES[currentStage] || {}).lives) { stepPieces(STAGES[currentStage]); return; }
  if ((STAGES[currentStage] || {}).cycle && (formsOn() ? arenaForm(matchFrames) : 'base') !== stageForm) { platformsTo(getPlatforms().concat(platforms.filter(q => q.ink))); players.forEach(p => { p.onPlat = -1; }); }   // M2-STG-05c: a form change rebuilds the platform list; the ground check then drops anyone whose platform is gone
  platforms.forEach((q, i) => {
    if (q.track) players.forEach(p => { if (p.onGround && p.onPlat === i && p.stocks > 0) p.x -= q.track; });   // M2-STG-07b (exact key): a track body carries the players standing on it to the left
    if (!q.motion) return;
    const isle = q.motion.isle && isleAt(STAGES.isles.isles, q.set, settings.hazards === true ? matchFrames : 0), s = isle ? 0 : Math.sin(2 * Math.PI * matchFrames / q.motion.period + (q.motion.phase || 0)), nx = isle ? q.x0 + isle.dx : swapX(q, settings.hazards === true ? matchFrames : 0) + q.motion.ax * s, ny = isle ? q.y0 : q.y0 + q.motion.ay * s, dx = nx - q.x, dy = ny - q.y;
    q.x = nx; q.y = ny; if (isle) q.away = isle.away; if (q.motion.swap) { const c = (settings.hazards === true ? matchFrames : 0) % q.motion.swap; q.warn = c >= q.motion.swap - 180 && c < q.motion.swap - 120 ? q.motion.swap - 120 - c : 0; }   // M2-STG-10; M2-STG-07d: q.warn 60 .. 1 before a car leaves
    players.forEach(p => { if (p.onGround && p.onPlat === i) { p.x += dx; p.y += dy; } });
    players.forEach(p => { if (p.ledge && q.main && (p.ledgeBody || 0) === i) { p.x += dx; p.y += dy; } });   // M2-STG-07c: a player hanging on a moving solid body's ledge moves with it
    projectiles.forEach(o => { if (o.ground === 'stop' && o.vx === 0 && Math.abs(o.y + o.r - (surfaceY(q, o.x + dx) - dy)) < 1e-6 && o.x + o.r > q.x - dx && o.x - o.r < q.x - dx + q.w) { o.x += dx; o.y += dy; } });   // M2-STG-08d: a resting 'stop' projectile rides a moving sloped platform
    items.forEach(o => { const r = ITEM_TYPES[o.type].r; if (o.holder < 0 && o.state === 'ground' && Math.abs(o.y + r - (surfaceY(q, o.x + dx) - dy)) < 1e-6 && o.x > q.x - dx && o.x < q.x - dx + q.w) { o.x += dx; o.y += dy; } });   // M2-STG-08d: a resting item rides a moving sloped platform
  });
}
export function stepWind() {   // M2-STG-03b (exact name): a stage's wind blows only with settings.hazards; a pure function of matchFrames
  const W = settings.hazards === true && STAGES[currentStage] && STAGES[currentStage].wind; if (!W) return;
  if (matchFrames % W.every < W.every - W.dur) return;
  const dir = Math.floor(matchFrames / W.every) % 2 === 0 ? 1 : -1;
  players.forEach(p => { if (p.stocks > 0 && !p.ledge && !(p.action && p.action.type === 'grabbed')) p.x += dir * W.push; });
}
export function wreckingBall(mf) {   // M2-STG-06b (exact name): the ball's centre and radius, a pure function of matchFrames; null when it is not out
  const B = currentStage === 'craneyard' && settings.hazards === true && STAGES.craneyard.ball; if (!B) return null;
  const t = mf % B.every - (B.every - B.dur); if (t < 0) return null;
  const m = platforms[0], dir = Math.floor(mf / B.every) % 2 === 0 ? 1 : -1, th = -dir * B.amp * Math.cos(Math.PI * t / B.dur);
  return { x: m.x + m.w / 2 + B.len * Math.sin(th), y: m.y - B.pivot + B.len * Math.cos(th), r: B.r };
}
export function hazardHits() {   // M2-STG-06b (exact name): the wrecking ball hits every player it touches; no KO credit (owner -1)
  const b = wreckingBall(matchFrames), B = STAGES.craneyard.ball; if (!b) return;
  players.forEach(op => { if (op.stocks <= 0 || op.hitstop > 0 || op.hitstun > 0 || isIntangible(op) || (op.action && op.action.type === 'grabbed') || !circleHitsCapsule(b.x, b.y, b.r, hurtCapsule(op))) return;
    queueHit(projHitter({ owner: -1, x: b.x, y: b.y, vx: op.x - b.x }), op, B.dmg, B.bkb, B.angle, B.kbg); });
}
export function lavaOn() { return currentStage === 'lavatemple' && (solo ? !!solo.M.hazards : settings.hazards === true); }
export function lavaClock(mf) { return Math.floor(mf * ((solo && solo.S.lava) || 1)); }   // an event may make it rise more often
export function lavaTop(mf = matchFrames) { return lavaOn() ? platforms[0].y - lavaLevel(lavaClock(mf)) : 1e6; }   // M2-STG-09 (exact name): the lava's surface in the world; far below without the hazard
export function lavaHits() {   // M2-STG-09 (exact name): the lava burns whoever stands in it and throws them straight up, always equally hard: it never takes a stock by itself
  const y = lavaTop(), L = STAGES.lavatemple.lava; if (y > 1e5) return;
  players.forEach(op => { if (op.stocks <= 0 || op.hitstop > 0 || op.lavaT > matchFrames || op.invincible > 0 || isIntangible(op) || (op.action && /grabbed|respawn/.test(op.action.type)) || op.y + 40 < y + 3) return;
    op.lavaT = matchFrames + L.again; endLedge(op); queueHit(projHitter({ owner: -1, x: op.x, y: y + 30, vx: 0 }), op, L.dmg, 0, 90, 100, { setKB: L.kb, poke: true }); });
}
export function pillarBox(i) { const q = STAGES.lavatemple.pillars[i], s = platforms[1 + q.plat]; return { x: s.x + s.w / 2 - q.w / 2, y: s.y0 + 12, w: q.w, h: platforms[0].y - s.y0 - 12 }; }   // (exact name) the stone under side platform i
export function stepPillars() {   // M2-STG-09 (exact name): attacks wear the two pillars down; a broken one drops its platform for 20 seconds. The state sits on the platform (hp, gone), so snapshots carry it
  if (!lavaOn()) return;
  STAGES.lavatemple.pillars.forEach((P, i) => { const s = platforms[1 + P.plat], B = pillarBox(i); if (s.gone) { if (matchFrames >= s.gone) { s.gone = 0; s.hp = P.hp; s.y = s.y0; emit('fx', 'ring', B.x + B.w / 2, B.y + B.h, { dur: 20, color: '#ffd23f', r: 60 }); } return; }
    if (s.hp === undefined) s.hp = P.hp; const key = 'pillar' + i;
    players.forEach(p => { const S = p.hitSnap; if (!S || s.gone || (p.hitLog && p.hitLog[key])) return; const n = S.list.findIndex(h => Math.hypot(h.x - Math.max(B.x, Math.min(B.x + B.w, h.x)), h.y - Math.max(B.y, Math.min(B.y + B.h, h.y))) < h.r); if (n < 0) return;
      p.hitLog = Object.assign(p.hitLog || {}, { [key]: true }); s.hp -= S.ahs[n].dmg; emit('fx', 'clank', B.x + B.w / 2, S.list[n].y); emit('sfx', 'block'); if (s.hp > 0) return;
      s.gone = matchFrames + P.back; s.y = 1e5; players.forEach(q => { if (q.onPlat === 1 + P.plat) q.onPlat = -1; }); for (const k of [0.2, 0.5, 0.8]) emit('fx', 'boom', B.x + B.w / 2, B.y + B.h * k, { dur: 22, color: '#ffb35c', r: 46 }); emit('shake', 10); emit('sfx', 'boom'); }); });
}
export function capsOn() { return currentStage === 'forest' && (solo ? !!solo.M.hazards : settings.hazards === true); }
export function stepCaps() {   // M2-STG-12 (exact name): the mushroom cap that has swallowed a spring throws up whoever is on it, unhurt and with every jump back
  const C = STAGES.forest.caps, q = capsOn() ? capsAt(matchFrames, C) : null; if (!q) return; const s = platforms[1 + q.i]; if (q.t === -C.warn) emit('sfx', 'twinkle'); if (q.t < 0) return;
  players.forEach(p => { if (p.stocks <= 0 || !p.onGround || p.onPlat !== 1 + q.i || p.hitstop > 0 || (p.action && /grabbed|respawn/.test(p.action.type))) return; if (p.attackFrame > 0) endAttack(p); p.action = null; endShield(p); p.jumpsquat = 0;
    p.onGround = false; p.y -= 3; p.vy = -C.up; p.jumps = p.s.airJumps; p.fastFalling = false; emit('fx', 'ring', p.x, s.y, { dur: 18, color: '#ffdd40', r: 70 }); emit('sfx', 'boing'); });
}
export function leakEvery() { const L = (STAGES[currentStage] || {}).leaks; return !L ? 0 : solo ? solo.M.leaks || 0 : settings.hazards === true ? L.every : 0; }   // (exact name) M3-BOSS-02: the updates of one round of the Mainframe's hazards, 0 = off
export function leakHits() {   // M3-BOSS-02 (exact name): coolant from a burst pipe, the pool it leaves, a cut cable that goes live, and a pool under current; nobody gets the credit, and a burn waits 40 updates for the next one
  const every = leakEvery(); if (!every) return; const L = STAGES.mainframe.leaks, Q = leaksAt(matchFrames, L, every), m = platforms[0], P = Q.pour, W = Q.wire, pool = Q.pool, y = m.y;
  if (P && P.t === -L.warn) emit('sfx', 'hiss'); if (P && P.t === 0) { emit('sfx', 'boom'); emit('shake', 7); } if (P && P.t >= 0 && P.t < L.pour - 10 && P.t % 5 === 0) emit('particles', m.x + P.x, y - 14, 3, P.t % 10 ? 1 : -1, ['#5dff7a', '#1fbf4a', '#d8ffe0']); if (W && (W.t === 0 || W.t === 32)) emit('sfx', 'hit', 12, false, 'zap');
  players.forEach(op => {
    if (op.stocks <= 0 || op.hitstop > 0 || op.invincible > 0 || isIntangible(op) || (op.action && /grabbed|respawn/.test(op.action.type))) return; const C = hurtCapsule(op), burn = (x, o) => { op.leakT = matchFrames + 40; endLedge(op); queueHit(projHitter({ owner: -1, x: x, y: op.y, vx: op.x - x || 1 }), op, o.dmg, o.bkb, o.angle, o.kbg, { electric: !!o.electric }); };
    if (pool && !pool.live && matchFrames % 30 === 0 && op.onGround && op.onPlat === 0 && Math.abs(op.x - m.x - pool.x) < pool.r) { op.hp = Math.min(999, op.hp + L.seep); if (op.stats) op.stats.taken += L.seep; emit('particles', op.x, y - 8, 4, 0, ['#5dff7a', '#d8ffe0']); }   // it burns a little, and throws nobody
    if (op.leakT > matchFrames) return;
    if (P && P.t >= 0 && P.t < L.pour - 10 && Math.min(Math.abs(C.x1 - m.x - P.x), Math.abs(C.x2 - m.x - P.x)) < L.w / 2 - 6 + C.r && Math.max(C.y1, C.y2) > y - L.top) { burn(m.x + P.x, { dmg: L.pourDmg, angle: 70, bkb: 46, kbg: 40 }); return; }
    if (W && W.t >= 0 && [14, 46, 78].some(h => circleHitsCapsule(m.x + W.x, y - h, L.wireR, C))) { burn(m.x + W.x, { dmg: L.wireDmg, angle: 76, bkb: 52, kbg: 56, electric: true }); return; }
    if (pool && pool.live && op.onGround && op.onPlat === 0 && Math.abs(op.x - m.x - pool.x) < pool.r) burn(m.x + pool.x, { dmg: L.wireDmg, angle: 82, bkb: 52, kbg: 56, electric: true });
  });
}
