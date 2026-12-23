import { Math } from '../sim/exact.js';
import { STAGES } from '../data/stages.js';
// CPU (ROADMAP M3-BOSS-02, the owner's idea of 2026-12-23), the end of Classic and of Adventure: the machine that has been playing all your opponents. A colossal Olmec head of steel (the owner's picture of 2026-12-23), with health
// instead of a percentage; nothing launches it. Everything about it is plain numbers in S.boss, so snapshots and replays carry it; the match lends it G (src/modes/solo.js: soloApi). How he looks: src/render/olmec.js (the head, in 3D), src/render/boss.js (his poses, warnings and weapons).
// An attack = phases [kind, updates, what happens]: 'tell' = the warning, never shorter than BOSS.warn updates; 'act' = it hurts; 'rest' = it is stuck, the time to hit it.
// A phase gets (B, G, me, u = 1 .. its updates, k = u / its updates, W = the floor { l, r, c, y, w }).
STAGES.page = { name: 'The Blank Page', blast: [-224, 224, 200, -108.8], main: { w: 760 }, spawns: [-190, 190, -90, 90], respawns: [-110, 110, -110, 110], plats: [{ dx: 70, dy: 128, w: 160 }, { dx: 530, dy: 128, w: 160 }] };
// The Mainframe (original hazard stage; numbers are estimates): pipes along the ceiling that burst at a joint and leave a green pool, and cut cables that go live; one of each in every `every` updates, a pure function
// of the match clock (src/sim/stage.js: leaksAt). joints, wires: x from the main body's left edge; top = the pipe's height above the floor. A live cable next to a pool puts the whole pool under current.
STAGES.mainframe = { name: 'Mainframe', blast: [-224, 224, 200, -108.8], main: { w: 760 }, spawns: [-190, 190, -90, 90], respawns: [-110, 110, -110, 110], plats: [{ dx: 60, dy: 126, w: 170 }, { dx: 530, dy: 126, w: 170 }],
  leaks: { every: 1080, top: 455, joints: [145, 380, 615], wires: [262, 498], warn: 80, pour: 110, pool: 330, live: 64, w: 88, poolW: 186, wireR: 24, pourDmg: 8, wireDmg: 11, seep: 1.5 } };
export const BOSS = { name: 'CPU', r: 92, warn: 30, hp: [165, 240, 325, 405, 490], pace: [1.35, 1.15, 1, 0.9, 0.82], power: [0.65, 0.85, 1, 1.1, 1.2], wait: [104, 84, 64, 50, 40], leaks: [1500, 1260, 1080, 960, 860], broken: 0.86, end: 200, lick: 430, scene: 312 };   // by difficulty 1-5; broken = how much faster it gets once it has overheated; lick = how far the ram reaches; scene = the updates of its entrance
const TURN = Math.PI * 2, bClamp = (v, a, b) => Math.max(a, Math.min(b, v)), bWrap = a => (a > Math.PI ? a - TURN : a < -Math.PI ? a + TURN : a);
export const bossMouth = B => ({ x: B.x, y: B.y + 34 });
function bGlide(B, x, y, k) { B.x += (x - B.x) * k; B.y += (y - B.y) * k; B.a -= B.a * 0.12; }
function bBlow(B, G, me, list, r, o) {   // one hit per attack; o = { dmg, bkb, angle, kbg, vx, electric }
  if (B.hits) return false; const q = list.find(p => G.touch(me, p.x, p.y, p.r || r)); if (!q || !G.hit(me, Object.assign({}, o, { x: q.x, y: q.y, dmg: o.dmg * BOSS.power[B.diff - 1] }))) return false; B.hits = 1; return true;
}
const bThud = (G, x, y, r = 90, col = '#ffffff') => { G.emit('shake', 14); G.emit('sfx', 'boom'); G.emit('fx', 'boom', x, y, { dur: 20, color: col, r }); G.emit('fx', 'shock', x, y, { dur: 18, color: col, r: r * 1.6 }); };
const bHover = (B, G, me, u, k, W) => bGlide(B, W.c + B.side * 310, W.y - 300, 0.05);

// ---- the attacks ----
const bLick = n => [['tell', n, (B, G, me, u, k, W) => { if (k < 0.62) { B.tx = me.x; B.ty = bClamp(me.y - 6, W.y - 330, W.y - 34); } B.jaw = Math.min(1, k * 1.6); bGlide(B, B.tx + B.side * (350 + 46 * k * k), B.ty - 34, 0.2); }],
  ['act', 9, (B, G, me, u) => { B.lick = BOSS.lick * Math.min(1, u / 5); const m = bossMouth(B), L = []; for (let d = 40; d <= B.lick; d += 22) L.push({ x: m.x - B.side * d, y: m.y }); if (u === 1) G.emit('sfx', 'throw'); bBlow(B, G, me, L, 20, { dmg: 9, angle: 38, bkb: 46, kbg: 70, vx: -B.side }); }],
  ['rest', 16, (B, G, me, u, k) => { B.lick = BOSS.lick * (1 - k); B.jaw = 1 - k; }]];
const bZap = n => [['tell', n, (B, G, me, u, k, W) => { if (u === 1) { B.cords = B.cords.filter(q => q.t < 40); B.cords.push({ x: bClamp(me.x, W.l - 70, W.r + 70), t: -1, k: 0 }); } const q = B.cords[B.cords.length - 1]; q.k = k; if (u % 9 === 0) G.emit('particles', q.x, W.y - 250 + 110 * k, 3, 0, ['#fff6a8', '#9fe8ff', '#ffffff']); bGlide(B, W.c - B.side * 60, W.y - 334, 0.06); }],
  ['act', 8, (B, G, me, u, k, W) => { const q = B.cords[B.cords.length - 1]; if (u === 1) { q.t = 0; G.emit('sfx', 'hit', 12, false, 'zap'); G.emit('fx', 'vstreak', q.x, W.y - 200, { dur: 10, color: '#bff4ff' }); G.emit('shake', 6); } bBlow(B, G, me, Array.from({ length: 13 }, (_, i) => ({ x: q.x, y: W.y - 12 - i * 42 })), 15, { dmg: 12, angle: 84, bkb: 58, kbg: 72, vx: Math.sign(me.x - q.x) || 1, electric: true }); }]];
const bSlug = ['act', 17, (B, G, me, u) => {
  if (u < 6) { B.jaw = u / 5; B.y -= 1.2; return; } B.jaw = Math.max(0, 1 - (u - 6) / 9); B.y += 0.6; if (u !== 6) return;
  const m = bossMouth(B), a = Math.atan2(me.y - 10 - m.y, me.x - m.x) + (G.rnd() - 0.5) * 0.2, x = Math.cos(a), y = Math.sin(a); G.shoot({ x: m.x + x * 24, y: m.y + y * 24, vx: x * 8.6, vy: y * 8.6, r: 15, life: 130, dmg: 6 * BOSS.power[B.diff - 1], bkb: 32, kbg: 58, angle: 361, kind: 'slug' }); G.emit('sfx', 'throw'); }];
const bBurst = off => ['act', 3, (B, G, me, u) => { if (u !== 1) return; B.rays = 0; G.emit('sfx', 'hit', 14, true); G.emit('fx', 'ring', B.x, B.y, { dur: 16, color: '#ffd23f', r: 130 });
  for (let i = 0; i < 8; i++) { const a = B.aim + off + i * Math.PI / 4, x = Math.cos(a), y = Math.sin(a); G.shoot({ x: B.x + x * 96, y: B.y + y * 96, vx: x * 6.6, vy: y * 6.6, r: 15, life: 120, dmg: 7 * BOSS.power[B.diff - 1], bkb: 38, kbg: 60, angle: 361, kind: 'spike' }); } }];
const bCol = (W, i) => W.l + (i + 0.5) * W.w / 6;   // the floor in six columns
const bPress = n => [['tell', n, (B, G, me, u, k, W) => {   // two of the six stay free, the nearest one no more than two columns away
    if (u === 1) { const at = bClamp(Math.floor((me.x - W.l) / (W.w / 6)), 0, 5), near = [at - 2, at - 1, at + 1, at + 2].filter(i => i >= 0 && i < 6), g1 = near[Math.floor(G.rnd() * near.length)], rest = [0, 1, 2, 3, 4, 5].filter(i => i !== at && i !== g1), g2 = rest[Math.floor(G.rnd() * rest.length)]; B.cols = { on: [0, 1, 2, 3, 4, 5].filter(i => i !== g1 && i !== g2), t: -1, k: 0, y: W.y - 500 }; }
    B.cols.k = k; bGlide(B, W.c, W.y - 350, 0.1); }],
  ['act', 26, (B, G, me, u, k, W) => { const C = B.cols; C.t = u; C.y = W.y - 500 + 458 * k * k; bBlow(B, G, me, C.on.flatMap(i => [-34, 0, 34].map(d => ({ x: bCol(W, i) + d, y: C.y }))), 40, { dmg: 12, angle: 74, bkb: 56, kbg: 70, vx: Math.sign(me.x - W.c) || 1 }); if (u === 26) { C.on.forEach(i => G.emit('particles', bCol(W, i), W.y - 40, 10, 0, ['#8a8f9b', '#ff8a4a', '#ffffff'])); G.emit('shake', 12); G.emit('sfx', 'boom'); } }]];
const bLift = (B, W, k) => { const C = B.cols; if (!C) return; C.t = 27; C.y = W.y - 42 - 640 * k * k; if (k >= 1) B.cols = null; };   // the presses go up again; they only hurt on the way down
export const BOSS_MOVES = {
  // a steel ram out of his mouth, three times, at the height you stand at: change it
  ram: [...bLick(48), ...bLick(35), ...bLick(35), ['rest', 46, B => { B.y -= 0.6; B.lick = 0; }]],
  // the whole head from above, and a shock through the floor beside it: run
  drop: [['tell', 58, (B, G, me, u, k, W) => { if (k < 0.66) B.tx = bClamp(me.x, W.l + 60, W.r - 60); bGlide(B, B.tx, W.y - 352 - 40 * k * k, 0.2); }],
    ['act', 9, (B, G, me, u, k, W) => { if (u === 1) B.ty = B.y; B.x = B.tx; B.y = B.ty + (W.y - BOSS.r + 6 - B.ty) * k * k; bBlow(B, G, me, [{ x: B.x, y: B.y }], 82, { dmg: 16, angle: 72, bkb: 58, kbg: 80, vx: Math.sign(me.x - B.x) || 1 }); }],
    ['act', 5, (B, G, me, u, k, W) => { if (u === 1) bThud(G, B.x, W.y - 4); if (me.onGround && me.y > W.y - 60 && Math.abs(me.x - B.x) < 88 + u * 18) bBlow(B, G, me, [{ x: me.x, y: W.y - 14 }], 30, { dmg: 5, angle: 82, bkb: 62, kbg: 30, vx: Math.sign(me.x - B.x) || 1 }); }], ['rest', 76, () => 0]],
  // rolls over the stage in three leaps: stand where it flies, not where it lands
  bounce: [['tell', 54, (B, G, me, u, k, W) => { if (u === 1) B.side = me.x < W.c ? 1 : -1; bGlide(B, W.c + B.side * (W.w / 2 + 170), W.y - BOSS.r - 214, 0.14); }],
    ['act', 100, (B, G, me, u, k, W) => { const R = W.w / 2 + 170, x = W.c + B.side * R * (1 - 2 * k), land = Math.min(...[1, 3, 5].map(i => Math.abs(k * 6 - i))); B.a += (x - B.x) / BOSS.r; B.x = x; B.y = W.y - BOSS.r + 4 - 214 * Math.abs(Math.cos(3 * Math.PI * k)); if (land < 0.029 && x > W.l - 40 && x < W.r + 40) bThud(G, x, W.y - 4, 60); bBlow(B, G, me, [{ x: B.x, y: B.y }], 80, { dmg: 13, angle: 58, bkb: 58, kbg: 70, vx: -B.side }); }],
    ['rest', 38, (B, G, me, u, k, W) => { if (u === 1) { B.side = -B.side; B.a = bWrap(B.a % TURN); } bHover(B, G, me, u, k, W); }]],
  // red-hot iron, piece after piece: shield, or keep moving
  slugs: [['tell', 44, (B, G, me, u, k, W) => { B.jaw = k * 0.6; bGlide(B, bClamp(me.x + B.side * 370, W.l - 40, W.r + 40), W.y - 262, 0.12); }], bSlug, bSlug, bSlug, bSlug, ['rest', 44, bHover]],
  // its eight rays fly off, one of them at you, then eight more between them: a step aside, and back
  rays: [['tell', 50, (B, G, me, u, k, W) => { B.rays = k; bGlide(B, W.c + bClamp((me.x - W.c) * 0.4, -120, 120), W.y - 268, 0.1); if (k < 0.7) B.aim = Math.atan2(me.y - B.y, me.x - B.x); }], bBurst(0), ['tell', 40, (B, G, me, u, k) => { B.rays = k; }], bBurst(Math.PI / 8), ['rest', 52, bHover]],
  // cut cables strike where you stand, three times: step aside
  zap: [...bZap(42), ...bZap(34), ...bZap(34), ['rest', 48, bHover]],
  // it bites a pipe open and a wave runs along the floor: jump, or be on a platform
  flood: [['tell', 56, (B, G, me, u, k, W) => { if (u === 1) B.side = me.x < W.c ? 1 : -1; B.jaw = k; bGlide(B, W.c + B.side * (W.w / 2 + 64), W.y - 200 + 6 * Math.sin(u * 1.4) * k, 0.16); if (u > 24 && u % 4 === 0) G.emit('particles', W.c + B.side * (W.w / 2 + 40), W.y - 60, 3, -B.side, ['#5dff7a', '#1fbf4a', '#d8ffe0']); }],
    ['act', 84, (B, G, me, u, k, W) => { const w = W.c + B.side * (W.w / 2 + 70 - (W.w + 230) * k); if (u === 1) { G.emit('sfx', 'boom'); G.emit('shake', 8); } B.wave = { x: w, d: -B.side, k }; bBlow(B, G, me, [{ x: w, y: W.y - 24, r: 30 }, { x: w + B.side * 40, y: W.y - 16, r: 22 }, { x: w + B.side * 74, y: W.y - 8, r: 12 }].filter(q => q.x > W.l - 20 && q.x < W.r + 20), 24, { dmg: 11, angle: 64, bkb: 60, kbg: 64, vx: -B.side }); }],
    ['rest', 34, (B, G, me, u, k, W) => { B.wave = null; B.jaw = 1 - k; bHover(B, G, me, u, k, W); }]],
  // its fan starts and pulls you in: run the other way
  fan: [['tell', 56, (B, G, me, u, k, W) => { if (u === 1) B.side = me.x < W.c ? 1 : -1; B.spin = k; bGlide(B, W.c + B.side * (W.w / 2 - 26), W.y - 104, 0.14); }],
    ['act', 126, (B, G, me, u) => { const m = bossMouth(B), dx = m.x - me.x, d = Math.hypot(dx, m.y - me.y); B.spin = 1; B.jaw = bClamp(1.5 - d / 300, 0.35, 1); if (B.hits) return; G.pull(me, Math.sign(dx) * (3 + 0.22 * B.diff) * bClamp(1.3 - d / 1000, 0.5, 1.1)); if (u % 5 === 0) G.emit('particles', me.x + (G.rnd() - 0.5) * 90, me.y - 60 * G.rnd(), 1, Math.sign(dx), ['#bff4ff', '#ffffff']);
      if (bBlow(B, G, me, [m], 66, { dmg: 18, angle: 40, bkb: 66, kbg: 78, vx: -B.side })) { G.emit('sfx', 'shieldBreak'); G.emit('shake', 12); } }], ['rest', 58, (B, G, me, u, k) => { B.spin = 1 - k; B.jaw = 0.4 * (1 - k); }]],
  // a row of presses: find the column that has none, twice
  press: [...bPress(62), ['rest', 14, (B, G, me, u, k, W) => bLift(B, W, k)], ...bPress(54), ['rest', 46, (B, G, me, u, k, W) => { bLift(B, W, Math.min(1, k * 2.4)); bHover(B, G, me, u, k, W); }]],
  // two outlines are forged and fight for him
  load: [['tell', 74, (B, G, me, u, k, W) => { if (u === 1) B.spots = [W.c - 180, W.c + 180]; B.load = k; if (u % 12 === 0) G.emit('sfx', 'block'); bGlide(B, W.c, W.y - 336, 0.08); }],
    ['act', 2, (B, G, me, u, k, W) => { if (u !== 1) return; B.drawn++; B.spots.forEach((x, i) => { const p = G.players[i + 1], K = G.keys; G.own(p, K[Math.floor(G.rnd() * K.length)]); G.enter(p, x, W.y - 60); G.add(p, { id: 'wire', use: 'wire', until: 'never' }); G.level(p, B.diff + 1); G.emit('fx', 'ring', x, W.y - 50, { dur: 20, color: '#ff5a32', r: 70 }); }); G.emit('sfx', 'twinkle'); B.spots = null; B.load = 0; }], ['rest', 40, bHover]],
  // two clamps on long cables come from the sides at your height: change it
  cables: [['tell', 60, (B, G, me, u, k, W) => { if (k < 0.66) B.ty = bClamp(me.y - 6, W.y - 330, W.y - 30); const X = W.w / 2 + 210; if (u === 1) B.two = { l: B.x - 60, r: B.x + 60, y: B.y + 60 }; const q = B.two; q.l += (W.c - X - q.l) * 0.14; q.r += (W.c + X - q.r) * 0.14; q.y += (B.ty - q.y) * 0.17; bGlide(B, W.c, W.y - 344, 0.1); }],
    ['act', 15, (B, G, me, u, k, W) => { const q = B.two, d = (W.w / 2 + 210 - 34) / 15; q.l += d; q.r -= d; bBlow(B, G, me, [0, 40, 80].flatMap(b => [{ x: q.l - b, y: q.y }, { x: q.r + b, y: q.y }]), 26, { dmg: 15, angle: 78, bkb: 64, kbg: 76, vx: Math.sign(me.x - W.c) || 1, electric: true }); if (u === 15) { bThud(G, W.c, q.y, 80, '#bff4ff'); G.emit('sfx', 'hit', 14, false, 'zap'); } }],
    ['rest', 46, (B, G, me, u, k, W) => { const q = B.two; if (!q) return; q.l += (B.x - 60 - q.l) * 0.09; q.r += (B.x + 60 - q.r) * 0.09; q.y += (B.y + 60 - q.y) * 0.09; if (u >= 45) B.two = null; }]],
};
// Between the attacks: at half health it overheats, falls down and starts again, hotter and faster; at none it goes out for good.
const BOSS_PARTS = {
  crash: [['rest', 26, (B, G, me, u) => { if (u === 1) { B.broke = true; bCalm(B); bThud(G, B.x, B.y, 120, '#ff8a5a'); G.emit('flash', 'screen'); G.emit('sfx', 'shieldBreak'); } B.a = Math.sin(u * 1.7) * 0.07; B.x += Math.sin(u * 2.3) * 2; }],
    ['rest', 20, (B, G, me, u, k, W) => { if (u === 1) { B.ty = B.y; B.tx = bClamp(B.x, W.l + 110, W.r - 110); } B.x += (B.tx - B.x) * 0.2; B.a = -0.22 * k * B.side; B.y = B.ty + (W.y - BOSS.r + 8 - B.ty) * k * k; if (u === 20) bThud(G, B.x, W.y - 4); }],
    ['rest', 130, (B, G, me, u, k) => { B.boot = k; if (u % 13 === 0) G.emit('sfx', 'block'); }],
    ['rest', 64, (B, G, me, u, k, W) => { if (u === 1) { B.boot = 0; G.emit('sfx', 'twinkle'); G.emit('fx', 'ring', B.x, B.y, { dur: 24, color: '#ff6a3c', r: 170 }); } bGlide(B, W.c + B.side * 310, W.y - 300, 0.08); if (u % 6 === 0) G.emit('particles', B.x, B.y - 60, 5, 0, ['#ff8a5a', '#5a5f7a', '#ffd23f']); }]],
};
function bCalm(B) { B.cords = []; B.cols = null; B.wave = null; B.two = null; B.spots = null; B.lick = 0; B.jaw = 0; B.rays = 0; B.spin = 0; B.load = 0; B.boot = 0; }
const BOSS_POOL = { ram: 3, drop: 3, bounce: 2, slugs: 2, rays: 2, zap: 2, flood: 2, fan: 2, press: 2, load: 2, cables: 3 };
export function newBoss(diff, m) {   // m = the main body; it waits over the right half until the first attack
  const B = { diff, hp: BOSS.hp[diff - 1], max: BOSS.hp[diff - 1], x: m.x + m.w / 2 + 310, y: m.y - 300, a: 0, side: 1, move: null, ph: 0, u: 0, wait: 50, last: null, n: 0, drawn: 0, hits: 0, aim: 0, hurt: 0, broke: false, dead: 0, tx: 0, ty: 0, hitAt: null }; bCalm(B); return B;
}
export function bossPhases(move) { return BOSS_MOVES[move] || BOSS_PARTS[move]; }
export function phaseLength(B, kind, n) {   // the level sets how long it warns and rests, overheated it is faster; what hurts always goes at the same speed
  if (kind === 'act' || !BOSS_MOVES[B.move]) return n; const f = BOSS.pace[B.diff - 1] * (B.broke ? BOSS.broken : 1); return Math.max(kind === 'tell' ? BOSS.warn : 12, Math.round(n * f));
}
function bChoose(B, G) {   // the dice of the match pick; never the same twice in a row
  const busy = G.players.slice(1).some(p => p.stocks > 0), ok = k => k !== B.last && (k !== 'cables' || (B.broke && (B.diff >= 3 || B.hp < B.max * 0.35))) && (k !== 'load' || (!busy && B.n >= 3 && B.drawn < (B.diff > 3 ? 3 : 2)));
  const L = Object.keys(BOSS_POOL).filter(ok); let r = G.rnd() * L.reduce((a, k) => a + BOSS_POOL[k], 0); return L.find(k => (r -= BOSS_POOL[k]) < 0) || L[0];
}
export function bossSolid(B) { return B.dead === 0; }
function bTake(B, G) {   // what hits it in this update; it flashes, shudders and gives way a little
  if (!bossSolid(B)) return;
  for (const h of G.blows()) {
    const d = Math.hypot(h.x - B.x, h.y - B.y); if (d > h.r + BOSS.r) continue; const k = d > 1 ? Math.min(1, BOSS.r * 0.86 / d) : 0, px = B.x + (h.x - B.x) * k, py = B.y + (h.y - B.y) * k; if (!h.land(px, py)) continue;
    B.hp = Math.max(0, B.hp - h.dmg); B.hurt = 10; B.hitAt = [px, py]; B.y -= 1.5; B.x += Math.sign(B.x - h.x) * Math.min(5, h.dmg * 0.25);
    if (B.hp <= 0) { B.dead = 1; bCalm(B); G.emit('flash', 'screen'); G.emit('sfx', 'shieldBreak'); bThud(G, B.x, B.y, 150); return; }
    if (!B.broke && B.hp <= B.max / 2) { B.move = 'crash'; B.ph = 0; B.u = 0; return; }
  }
}
export function stepBoss(B, G) {   // one update; true = it is over
  const m = G.platforms[0], W = { l: m.x, r: m.x + m.w, c: m.x + m.w / 2, y: m.y, w: m.w }, me = G.players[0], here = me.stocks > 0 && !(me.action && me.action.type === 'respawn');
  if (B.hurt > 0) B.hurt--; B.cords.forEach(q => { if (q.t >= 0) q.t++; }); B.cords = B.cords.filter(q => q.t < 40);
  if (B.dead > 0) {
    B.dead++; if (B.dead < 112) { B.a = Math.sin(B.dead * 1.9) * 0.05; B.y += 0.35; } if (B.dead % 13 === 0 && B.dead < 108) { const a = G.rnd() * TURN, r = G.rnd() * 80, x = B.x + Math.cos(a) * r, y = B.y + Math.sin(a) * r; G.emit('fx', 'boom', x, y, { dur: 16, color: '#ffd23f', r: 46 }); G.emit('sfx', 'boom'); G.emit('shake', 6); }
    if (B.dead === 146) { bThud(G, B.x, B.y, 220); G.emit('flash', 'screen'); G.emit('sfx', 'star'); } return B.dead >= BOSS.end;
  }
  bTake(B, G); if (B.dead > 0) return false;
  if (!B.move) {   // it hovers, looks at you, and picks
    if (B.wait > 0 || !here) { if (B.wait > 0) B.wait--; const s = B.n * 1.7 + B.wait * 0.03; bGlide(B, W.c + B.side * (290 + 40 * Math.sin(s)), W.y - 300 + 18 * Math.sin(s * 1.6), 0.06); return false; }
    B.move = B.last = bChoose(B, G); B.ph = 0; B.u = 0; B.n++;
  }
  const P = bossPhases(B.move), [kind, n0, f] = P[B.ph], n = phaseLength(B, kind, n0); if (B.u === 0 && kind === 'tell') B.hits = 0;
  B.u++; f(B, G, me, B.u, B.u / n, W);
  if (B.u >= n) { B.u = 0; if (++B.ph >= P.length) { B.move = null; B.ph = 0; bCalm(B); B.wait = Math.round(BOSS.wait[B.diff - 1] * (B.broke ? 0.75 : 1)); B.side = me.x < W.c ? 1 : -1; } }
  return false;
}

// ---- the entrance: CPU is a part of the back wall, wakes up, tears loose and comes forward ----
// A picture before the match clock starts (index.html: stepEntrance); it changes nothing in the fight, so no replay and no snapshot knows it. Depth z: BOSS_WALL.z = in the wall, 0 = where the fighters are.
export const BOSS_WALL = { z: -430, y: -262 };   // the socket: over the middle of the main body, y from its top
const bEase = (x, a, b) => { const k = bClamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
export function sceneAt(t) {   // the picture at update t: { z (depth), x, y (from the middle of the main body's top), eyes (0 dark .. 1), stone (1 = part of the wall), shake, a (tilt), title (0..1), bars (0..1) }
  const out = bEase(t, 150, 178), go = bEase(t, 252, 300);
  return { z: BOSS_WALL.z * (1 - out) + Math.sin(bClamp((t - 172) / 22, 0, 1) * Math.PI) * 58, x: 310 * go, y: BOSS_WALL.y - 30 * out + (-300 - BOSS_WALL.y + 30) * go, eyes: bEase(t, 62, 74), stone: 1 - bEase(t, 60, 170), shake: t > 104 && t < 152 ? 1.5 + 5 * (t - 104) / 48 : 0, a: Math.sin(bEase(t, 150, 186) * TURN) * 0.16,
    title: t < 184 ? 0 : t < 252 ? 1 : 1 - bEase(t, 252, 266), bars: bEase(t, 0, 14) * (1 - bEase(t, 288, 312)) };
}
export function sceneView(t, m) {   // the camera: close to the wall, back with the blow, out to the fight
  const a = bEase(t, 0, 140), far = bEase(t, 148, 176), go = bEase(t, 252, 312); return { x: m.x + m.w / 2, y: m.y - 236 + 26 * a * (1 - far) + 22 * far + 9 * go, h: 330 - 60 * a * (1 - far) + 170 * far + 140 * go, w: 340 + 640 * go };
}
export function sceneStep(t, G) {   // the noises and sparks of update t
  const m = G.platforms[0], c = m.x + m.w / 2, y = m.y + BOSS_WALL.y; if (t >= 26 && t <= 60 && (t - 26) % 5 === 0) G.emit('sfx', 'key', 0.6 + (t - 26) / 34); if (t === 64) G.emit('sfx', 'twinkle'); if (t === 80 || t === 92) G.emit('sfx', 'key', 0.7);
  if (t > 104 && t < 150 && t % 6 === 0) { const a = t * 2.4, px = c + Math.cos(a) * 66, py = y + Math.sin(a) * 66; G.emit('particles', px, py, 6, 0, ['#8a8f9b', '#4a4e58', '#ff8a4a']); if (t % 12 === 0) { G.emit('sfx', 'hit', 9, false); G.emit('fx', 'star', px, py, { r: 16 }); } }
  if (t === 150) { G.emit('sfx', 'shieldBreak'); G.emit('shake', 18); G.emit('fx', 'boom', c, y, { dur: 24, color: '#ffffff', r: 120 }); } if (t === 178) { G.emit('sfx', 'boom'); G.emit('shake', 22); G.emit('flash', 'screen'); G.emit('fx', 'shock', c, m.y - 240, { dur: 24, color: '#ff5a32', r: 300 }); } if (t === 184) G.emit('say', 'C P U');
}
