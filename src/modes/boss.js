import { Math } from '../sim/exact.js';
import { STAGES } from '../data/stages.js';
// The Author (ROADMAP M3-BOSS-01), the end of Classic: whoever draws stick figures can rub them out again. A giant pencil with health instead of a percentage; nothing launches it.
// Everything about it is plain numbers in S.boss, so snapshots and replays carry it; the match lends it G (src/modes/solo.js: soloApi). Its drawing: src/render/boss.js.
// An attack = phases [kind, updates, what happens]: 'tell' = the warning, never shorter than BOSS.warn updates; 'act' = it hurts; 'rest' = it is stuck, the time to hit it.
// A phase gets (B, G, me, u = 1 .. its updates, k = u / its updates, W = the floor { l, r, c, y, w }).
STAGES.page = { name: 'The Blank Page', solo: true, music: 'boss', blast: [-224, 224, 200, -108.8], main: { w: 760 }, spawns: [-190, 190, -90, 90], respawns: [-110, 110, -110, 110], plats: [{ dx: 70, dy: 128, w: 160 }, { dx: 530, dy: 128, w: 160 }] };
export const BOSS = { name: 'The Author', len: 330, r: 30, warn: 30, hp: [150, 220, 300, 370, 450], pace: [1.35, 1.15, 1, 0.9, 0.82], power: [0.65, 0.85, 1, 1.1, 1.2], wait: [104, 84, 64, 50, 40], broken: 0.86, end: 170 };   // by difficulty 1-5; broken = how much faster it gets once its tip has snapped
const TURN = Math.PI * 2, bClamp = (v, a, b) => Math.max(a, Math.min(b, v)), bWrap = a => (a > Math.PI ? a - TURN : a < -Math.PI ? a + TURN : a), bUp = -Math.PI / 2;
export function bossPoint(B, k) { const d = (k - 0.5) * BOSS.len; return { x: B.x + Math.cos(B.a) * d, y: B.y + Math.sin(B.a) * d }; }   // a point along the pencil: 0 = the eraser, 1 = the tip
function bGlide(B, x, y, a, k) { B.x += (x - B.x) * k; B.y += (y - B.y) * k; B.a = bWrap(B.a + bWrap(a - B.a) * k); }
function bTip(B, x, y, a) { B.a = a; B.x = x - Math.cos(a) * BOSS.len / 2; B.y = y - Math.sin(a) * BOSS.len / 2; }
const bSpan = (B, a, b) => { const L = [], n = Math.max(1, Math.round((b - a) * 9)); for (let i = 0; i <= n; i++) L.push(bossPoint(B, a + (b - a) * i / n)); return L; };
function bBlow(B, G, me, list, r, o) {   // one hit per attack; o = { dmg, bkb, angle, kbg, vx }
  if (B.hits) return false; const q = list.find(p => G.touch(me, p.x, p.y, r)); if (!q || !G.hit(me, Object.assign({}, o, { x: q.x, y: q.y, dmg: o.dmg * BOSS.power[B.diff - 1] }))) return false; B.hits = 1; return true;
}
const bFlat = s => (s > 0 ? Math.PI : 0);   // lying flat with the tip towards the other side; s = the side it comes from (1 = right)
const bThud = (G, x, y, r = 90) => { G.emit('shake', 14); G.emit('sfx', 'boom'); G.emit('fx', 'boom', x, y, { dur: 20, color: '#ffffff', r }); G.emit('fx', 'shock', x, y, { dur: 18, color: '#ffffff', r: r * 1.6 }); };
const bHover = (B, G, me, u, k, W) => bGlide(B, W.c + B.side * 330, W.y - 330, Math.atan2(me.y - B.y, me.x - B.x), 0.05);

// ---- the ten attacks ----
const bPoke = n => [['tell', n, (B, G, me, u, k, W) => { if (k < 0.62) { B.tx = me.x; B.ty = bClamp(me.y, W.y - 330, W.y - 30); } bGlide(B, B.tx + B.side * (365 + 50 * k * k), B.ty, bFlat(B.side), 0.2); }],
  ['act', 9, (B, G, me) => { B.x -= B.side * 31; bBlow(B, G, me, bSpan(B, 0.6, 1), 21, { dmg: 9, angle: 38, bkb: 46, kbg: 70, vx: -B.side }); }], ['rest', 15, B => { B.x += B.side * 7; }]];
const bLine = n => [['tell', n, (B, G, me, u, k, W) => { if (u === 1) { B.lines = B.lines.filter(q => q.t < 40); B.lines.push({ x: bClamp(me.x, W.l - 80, W.r + 80), t: -1 }); } const X = B.lines[B.lines.length - 1].x, a = Math.PI / 2 + 0.42 * B.side, y = W.y - 470 + 470 * k; bGlide(B, X - Math.cos(a) * BOSS.len / 2, y - Math.sin(a) * BOSS.len / 2, a, u < 8 ? 0.45 : 0.8); }],
  ['act', 8, (B, G, me, u, k, W) => { const q = B.lines[B.lines.length - 1]; if (u === 1) { q.t = 0; G.emit('sfx', 'hit', 12, false, 'zap'); G.emit('fx', 'vstreak', q.x, W.y - 200, { dur: 10, color: '#ffffff' }); G.emit('shake', 6); } bBlow(B, G, me, Array.from({ length: 13 }, (_, i) => ({ x: q.x, y: W.y - 12 - i * 42 })), 14, { dmg: 12, angle: 84, bkb: 58, kbg: 72, vx: Math.sign(me.x - q.x) || 1 }); }]];
const bShot = ['act', 18, (B, G, me, u) => { const a = Math.atan2(me.y - 10 - B.y, me.x - B.x); B.a = bWrap(B.a + bWrap(a - B.a) * 0.25); if (u !== 6) { if (u < 6) { B.x -= Math.cos(B.a) * 5; B.y -= Math.sin(B.a) * 5; } else { B.x += Math.cos(B.a) * 2.5; B.y += Math.sin(B.a) * 2.5; } return; }
  const p = bossPoint(B, 1.02), t = B.a + (G.rnd() - 0.5) * 0.2; G.shoot({ x: p.x, y: p.y, vx: Math.cos(t) * 8.6, vy: Math.sin(t) * 8.6, r: 14, life: 130, dmg: 6 * BOSS.power[B.diff - 1], bkb: 32, kbg: 58, angle: 361, kind: 'ink' }); G.emit('sfx', 'throw'); G.emit('fx', 'star', p.x, p.y, { color: '#6f7bd6' }); }];
export const BOSS_MOVES = {
  // three stabs at the height you stand at: change it
  poke: [...bPoke(46), ...bPoke(34), ...bPoke(34), ['rest', 46, B => { B.y -= 0.6; }]],
  // the eraser from above, and a shock through the floor beside it: run
  stamp: [['tell', 56, (B, G, me, u, k, W) => { if (k < 0.68) B.tx = bClamp(me.x, W.l + 40, W.r - 40); bGlide(B, B.tx, W.y - 385 - 40 * k * k, bUp, 0.2); }],
    ['act', 8, (B, G, me, u, k, W) => { if (u === 1) B.ty = B.y; B.a = bUp; B.x = B.tx; B.y = B.ty + (W.y - BOSS.len / 2 - B.ty) * k * k; bBlow(B, G, me, bSpan(B, 0.04, 0.34), 40, { dmg: 16, angle: 72, bkb: 58, kbg: 80, vx: Math.sign(me.x - B.x) || 1 }); }],
    ['act', 5, (B, G, me, u, k, W) => { if (u === 1) bThud(G, B.x, W.y - 4); if (me.onGround && me.y > W.y - 60 && Math.abs(me.x - B.x) < 80 + u * 18) bBlow(B, G, me, [{ x: me.x, y: W.y - 14 }], 30, { dmg: 5, angle: 82, bkb: 62, kbg: 30, vx: Math.sign(me.x - B.x) || 1 }); }], ['rest', 74, () => 0]],
  // along the floor from the far end: jump, or be on a platform
  sweep: [['tell', 52, (B, G, me, u, k, W) => { if (u === 1) B.side = me.x < W.c ? 1 : -1; bGlide(B, W.c + B.side * (W.w / 2 + 250 + 30 * k), W.y - 28, bFlat(B.side), 0.16); }],
    ['act', 74, (B, G, me, u, k, W) => { B.x -= B.side * (W.w + 540) / 74; if (u % 5 === 0) G.emit('particles', bossPoint(B, 1).x, W.y - 6, 4, B.side); bBlow(B, G, me, bSpan(B, 0, 1), 23, { dmg: 11, angle: 64, bkb: 60, kbg: 64, vx: -B.side }); }], ['rest', 32, (B, G, me, u, k, W) => { B.y -= 7; }]],
  // out of a corner of the sky, along the dotted line: step off it
  drill: [['tell', 56, (B, G, me, u, k, W) => { if (u === 1) B.side = G.rnd() < 0.5 ? 1 : -1; const X = W.c + B.side * 420, Y = W.y - 350; if (k < 0.66) B.aim = Math.atan2(bClamp(me.y, W.y - 260, W.y - 20) - Y, me.x - X); B.spin += 0.12 + 0.5 * k; bGlide(B, X, Y, B.aim, 0.18); }],
    ['act', 34, (B, G, me, u, k, W) => { if (u === 1) B.stuck = 0; if (B.stuck) return; B.spin += 0.7; B.x += Math.cos(B.a) * 25; B.y += Math.sin(B.a) * 25; const t = bossPoint(B, 1); bBlow(B, G, me, bSpan(B, 0.45, 1), 27, { dmg: 14, angle: 46, bkb: 54, kbg: 76, vx: Math.cos(B.a) }); if (t.y > W.y + 26 && t.x > W.l - 10 && t.x < W.r + 10) { B.stuck = 1; bThud(G, t.x, W.y - 4, 60); } }], ['rest', 70, B => { if (B.stuck) B.a += Math.sin(B.u * 1.3) * 0.004; }]],
  // blots of ink, one after the other: shield, or keep moving
  flick: [['tell', 44, (B, G, me, u, k, W) => bGlide(B, bClamp(me.x + B.side * 380, W.l - 60, W.r + 60), W.y - 265, Math.atan2(me.y - B.y, me.x - B.x), 0.12)], bShot, bShot, bShot, bShot, ['rest', 44, bHover]],
  // three lines through the page, each where you stand when it begins: step aside
  line: [...bLine(42), ...bLine(34), ...bLine(34), ['rest', 48, (B, G, me, u, k, W) => { B.y -= 1.5; }]],
  // a loop around you, then it scribbles the loop full: leave it in time
  scribble: [['tell', 56, (B, G, me, u, k, W) => { if (u === 1) B.ring = { x: me.x, y: bClamp(me.y, W.y - 320, W.y - 46), r: 94, t: -1 }; const R = B.ring, f = bUp + bClamp((k - 0.18) / 0.78, 0, 1) * TURN, a = Math.PI / 2 + 0.5 * B.side, x = R.x + Math.cos(f) * R.r, y = R.y + Math.sin(f) * R.r; bGlide(B, x - Math.cos(a) * BOSS.len / 2, y - Math.sin(a) * BOSS.len / 2, a, k < 0.18 ? 0.3 : 0.75); }],
    ['act', 42, (B, G, me, u, k, W) => { const R = B.ring, d = Math.hypot(me.x - R.x, me.y - R.y); R.t = u; if (u === 1) { B.caught = d < R.r ? 1 : 0; G.emit('sfx', 'tech'); } const q = u * 2.4, a = Math.PI / 2 + 0.5 * B.side; bTip(B, R.x + Math.cos(q) * R.r * 0.7, R.y + Math.sin(q * 1.31) * R.r * 0.6, a);
      if (!B.caught || d > R.r + 50) return; if (u === 38) G.hit(me, { x: R.x, y: R.y + 20, dmg: 7 * BOSS.power[B.diff - 1], angle: 86, bkb: 70, kbg: 66, vx: Math.sign(me.x - W.c) || 1 }); else if (u % 7 === 1 && u < 36) G.hit(me, { x: R.x, y: R.y, dmg: 2, angle: 90, bkb: 0, kbg: 100, set: 14, vx: Math.sign(R.x - me.x) || 1 }); }], ['rest', 42, (B, G, me, u, k, W) => { if (u === 1) B.ring = null; bHover(B, G, me, u, k, W); }]],
  // flat on the ground, like a tree that comes down: not under it, not in front of it
  swat: [['tell', 48, (B, G, me, u, k, W) => { if (u === 1) B.side = me.x < W.c ? 1 : -1; if (k < 0.68) B.tx = bClamp(me.x + B.side * 215, W.l + 16, W.r - 16); const a = bUp + B.side * 0.44 * k; bGlide(B, B.tx + Math.cos(a) * BOSS.len / 2, W.y - 12 + Math.sin(a) * BOSS.len / 2, a, 0.24); }],
    ['act', 10, (B, G, me, u, k, W) => { const a = bUp + B.side * (0.44 - (0.44 + Math.PI / 2 - 0.07) * k * k); B.a = a; B.x = B.tx + Math.cos(a) * BOSS.len / 2; B.y = W.y - 12 + Math.sin(a) * BOSS.len / 2; bBlow(B, G, me, bSpan(B, 0.2, 1), 26, { dmg: 17, angle: 42, bkb: 64, kbg: 78, vx: -B.side }); if (u === 10) bThud(G, bossPoint(B, 0.8).x, W.y - 4, 70); }], ['rest', 66, () => 0]],
  // two more fighters, drawn on the spot
  doodles: [['tell', 70, (B, G, me, u, k, W) => { if (u === 1) B.spots = [W.c - 180, W.c + 180]; const i = k < 0.5 ? 0 : 1, f = (k * 2 - i) * TURN * 2.5; const a = Math.PI / 2 + 0.45 * B.side; bGlide(B, B.spots[i] + Math.cos(f) * 24 - Math.cos(a) * BOSS.len / 2, W.y - 60 + 40 * Math.sin(f * 0.7) - Math.sin(a) * BOSS.len / 2, a, 0.35); }],
    ['act', 2, (B, G, me, u, k, W) => { if (u !== 1) return; B.drawn++; B.spots.forEach((x, i) => { const p = G.players[i + 1], K = G.keys; G.own(p, K[Math.floor(G.rnd() * K.length)]); G.enter(p, x, W.y - 60); G.add(p, { id: 'wire', use: 'wire', until: 'never' }); G.level(p, B.diff + 1); G.emit('fx', 'ring', x, W.y - 50, { dur: 20, color: '#2de2ff', r: 70 }); }); G.emit('sfx', 'twinkle'); B.spots = null; }], ['rest', 40, bHover]],
  // it sketches itself a second time, and both of them come at you from the sides, at your height: change it
  clap: [['tell', 58, (B, G, me, u, k, W) => { if (k < 0.66) B.ty = bClamp(me.y, W.y - 330, W.y - 30); const X = W.w / 2 + 300; if (u === 1) B.two = { x: W.c * 2 - B.x, y: B.y, a: 0 }; bGlide(B, W.c + X, B.ty, Math.PI, 0.17); bGlide(B.two, W.c - X, B.ty, 0, 0.17); }],
    ['act', 15, (B, G, me, u, k, W) => { const d = (W.w / 2 + 300 - BOSS.len / 2) / 15; B.x -= d; B.two.x += d; const o = { dmg: 15, angle: 78, bkb: 64, kbg: 76, vx: Math.sign(me.x - W.c) || 1 }; bBlow(B, G, me, bSpan(B, 0, 1), 23, o); bBlow(B, G, me, bSpan(Object.assign({}, B.two), 0, 1), 23, o); if (u === 15) bThud(G, W.c, B.ty, 80); }],
    ['rest', 46, (B, G, me, u, k, W) => { B.x += 5 * k; B.two.x -= 5 * k; if (u >= 45) B.two = null; }]],
};
// Between the attacks: it comes in, loses its tip at half health, and breaks for good at none.
const BOSS_PARTS = {
  enter: [['rest', 84, (B, G, me, u, k, W) => { if (u === 1) { B.x = W.c + 330; B.y = W.y - 1000; B.a = Math.PI / 2; } bGlide(B, W.c + 330, W.y - 330, Math.PI / 2 + 0.6, 0.07); if (u === 50) G.emit('say', BOSS.name); }]],
  snap: [['rest', 24, (B, G, me, u) => { if (u === 1) { const t = bossPoint(B, 1); B.broke = true; B.two = null; B.ring = null; B.spots = null; bThud(G, t.x, t.y, 110); G.emit('flash', 'screen'); G.emit('sfx', 'shieldBreak'); } B.a += Math.sin(u * 1.7) * 0.05; }],
    ['rest', 20, (B, G, me, u, k, W) => { if (u === 1) { B.ty = B.y; B.tx = bClamp(B.x, W.l + 175, W.r - 175); B.aim = Math.cos(B.a) >= 0 ? 0 : Math.PI; } B.x += (B.tx - B.x) * 0.2; B.a = bWrap(B.a + bWrap(B.aim - B.a) * 0.25); B.y = B.ty + (W.y - 29 - B.ty) * k * k; if (u === 20) bThud(G, B.x, W.y - 4); }],
    ['rest', 116, () => 0], ['rest', 64, (B, G, me, u, k, W) => { B.spin += 0.5; bGlide(B, W.c + B.side * 330, W.y - 330, Math.PI / 2 + 0.5 * B.side, 0.08); if (u % 6 === 0) G.emit('particles', bossPoint(B, 1).x, bossPoint(B, 1).y, 5, B.side); if (u === 60) G.emit('sfx', 'twinkle'); }]],
};
const BOSS_POOL = { poke: 3, stamp: 3, sweep: 2, drill: 2, flick: 2, line: 2, scribble: 2, swat: 3, doodles: 2, clap: 3 };
export function newBoss(diff) { return { diff, hp: BOSS.hp[diff - 1], max: BOSS.hp[diff - 1], x: 0, y: -2000, a: Math.PI / 2, side: 1, move: 'enter', ph: 0, u: 0, wait: 0, last: null, n: 0, drawn: 0, hits: 0, lines: [], ring: null, spots: null, two: null, spin: 0, hurt: 0, broke: false, dead: 0, tx: 0, ty: 0, aim: 0, stuck: 0, caught: 0, hitAt: null }; }
export function bossPhases(move) { return BOSS_MOVES[move] || BOSS_PARTS[move]; }
export function phaseLength(B, kind, n) {   // the level sets how long it warns and rests, a snapped tip makes it faster; what hurts always goes at the same speed
  if (kind === 'act' || !BOSS_MOVES[B.move]) return n; const f = BOSS.pace[B.diff - 1] * (B.broke ? BOSS.broken : 1); return Math.max(kind === 'tell' ? BOSS.warn : 12, Math.round(n * f));
}
function bChoose(B, G, me) {   // the dice of the match pick; never the same twice in a row
  const busy = G.players.slice(1).some(p => p.stocks > 0), ok = k => k !== B.last && (k !== 'clap' || (B.broke && (B.diff >= 4 || B.hp < B.max * 0.3))) && (k !== 'doodles' || (!busy && B.n >= 3 && B.drawn < (B.diff > 3 ? 3 : 2)));
  const L = Object.keys(BOSS_POOL).filter(ok); let r = G.rnd() * L.reduce((a, k) => a + BOSS_POOL[k], 0); return L.find(k => (r -= BOSS_POOL[k]) < 0) || L[0];
}
export function bossSolid(B) { return B.move !== 'enter' && B.dead === 0; }
function bTake(B, G, W) {   // what hits it in this update; it flashes, shudders and gives way a little
  if (!bossSolid(B)) return; const e = bossPoint(B, 0.05), t = bossPoint(B, 0.95), dx = t.x - e.x, dy = t.y - e.y, L = dx * dx + dy * dy;
  for (const h of G.blows()) {
    const k = bClamp(((h.x - e.x) * dx + (h.y - e.y) * dy) / L, 0, 1), x = e.x + dx * k, y = e.y + dy * k, d = Math.hypot(h.x - x, h.y - y); if (d > h.r + BOSS.r) continue;
    const px = d > 1 ? x + (h.x - x) / d * BOSS.r * 0.8 : x, py = d > 1 ? y + (h.y - y) / d * BOSS.r * 0.8 : y; if (!h.land(px, py)) continue; B.hp = Math.max(0, B.hp - h.dmg); B.hurt = 10; B.hitAt = [px, py]; B.y -= 1.5; B.x += Math.sign(x - h.x) * Math.min(5, h.dmg * 0.25);
    if (B.hp <= 0) { B.dead = 1; B.two = null; B.ring = null; B.lines = []; B.spots = null; G.emit('flash', 'screen'); G.emit('sfx', 'shieldBreak'); bThud(G, x, y, 130); return; }
    if (!B.broke && B.hp <= B.max / 2) { B.move = 'snap'; B.ph = 0; B.u = 0; B.lines = []; return; }
  }
}
export function stepBoss(B, G) {   // one update; true = it is over
  const m = G.platforms[0], W = { l: m.x, r: m.x + m.w, c: m.x + m.w / 2, y: m.y, w: m.w }, me = G.players[0], here = me.stocks > 0 && !(me.action && me.action.type === 'respawn');
  if (B.hurt > 0) B.hurt--; B.lines.forEach(q => { if (q.t >= 0) q.t++; }); B.lines = B.lines.filter(q => q.t < 40);
  if (B.dead > 0) { B.dead++; B.a += Math.sin(B.dead * 1.9) * 0.02; if (B.dead % 14 === 0 && B.dead < 100) { const p = bossPoint(B, G.rnd()); G.emit('fx', 'boom', p.x, p.y, { dur: 16, color: '#ffd23f', r: 46 }); G.emit('sfx', 'boom'); G.emit('shake', 6); } if (B.dead === 104) { bThud(G, B.x, B.y, 190); G.emit('flash', 'screen'); G.emit('sfx', 'star'); } return B.dead >= BOSS.end; }
  bTake(B, G, W); if (B.dead > 0) return false;
  if (!B.move) {   // it hovers, looks at you, and picks
    if (B.wait > 0 || !here) { if (B.wait > 0) B.wait--; const s = B.n * 1.7 + B.wait * 0.03; bGlide(B, W.c + B.side * (300 + 40 * Math.sin(s)), W.y - 330 + 20 * Math.sin(s * 1.6), Math.atan2(me.y - B.y, me.x - B.x), 0.06); return false; }
    B.move = B.last = bChoose(B, G, me); B.ph = 0; B.u = 0; B.n++;
  }
  const P = bossPhases(B.move), [kind, n0, f] = P[B.ph], n = phaseLength(B, kind, n0); if (B.u === 0 && kind === 'tell') B.hits = 0;
  B.u++; f(B, G, me, B.u, B.u / n, W);
  if (B.u >= n) { B.u = 0; if (++B.ph >= P.length) { B.move = null; B.ph = 0; B.wait = Math.round(BOSS.wait[B.diff - 1] * (B.broke ? 0.75 : 1)); B.side = me.x < W.c ? 1 : -1; if (Math.abs(B.a) > Math.PI) B.a = bWrap(B.a); } }
  return false;
}
