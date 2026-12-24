import { Math } from '../sim/exact.js';
// The secret at the end of Adventure+ (ROADMAP M3-BOSS-03, owner decision 44): Shroom, at home. Three fights in one, each with a bar of its own: (1) he himself; knocked out of the picture he grows out of the ground again,
// and that costs him WOOD.fall. (2) The mushroom was only the fruit, the forest is the creature: a face as wide as the stage behind it, that lets things grow, sneezes, throws its hat, and has to bend down to get it back:
// that is when it can be hit. (3) Three of him, and only one is real; the other two flicker, hurt nobody and burst into spores. Everything is plain numbers in S.wood, so snapshots and replays carry it.
// What the forest does is a list of phases as in src/modes/boss.js: 'tell' = a warning, never shorter than WOOD.warn updates; 'act' = it hurts; 'rest' = nothing. How it looks: src/render/wood.js (2D), src/render/forest.js (the face, in 3D).
export const WOOD = { name: 'Shroom', hp: [120, 190, 130], names: ['Shroom', 'The forest', 'Shroom, one of three'], fall: 30, warn: 34, lv: [8, 7], open: 176, r: 112, seed: 110, wake: 170, sink: 130, end: 190, shuffle: 42, back: 300, cols: 7, colW: 34, rootH: 172, ringV: 6, ringW: 17, gap: 0.5, hat: 124, skin: '#ecd6bd' };
const WTURN = Math.PI * 2, wClamp = (v, a, b) => Math.max(a, Math.min(b, v)), wEase = k => k * k * (3 - 2 * k);
function wFloor(G) { const m = G.platforms[0]; return { l: m.x, r: m.x + m.w, c: m.x + m.w / 2, y: m.y, w: m.w }; }
export function newWood() { return { part: 'seed', t: 0, stage: 0, hp: WOOD.hp[0], max: WOOD.hp[0], real: 1, last: 0, at: 0, y: 0, rise: 0, bend: 0, eyes: 1, mouth: 0, look: 0, aim: -1, hurt: 0, move: null, ph: 0, u: 0, n: 0, was: null, cols: null, rings: [], hats: [], hat: null, hits: 0, back: [0, 0, 0, 0], swap: 0, dead: 0, side: 1, mid: 0 }; }
const wPart = (B, part) => { B.part = part; B.t = 0; };
const wThud = (G, x, y, r = 100, col = '#ffdd40') => { G.emit('shake', 13); G.emit('sfx', 'boom'); G.emit('fx', 'boom', x, y, { dur: 20, color: col, r }); G.emit('fx', 'shock', x, y, { dur: 18, color: col, r: r * 1.5 }); };
const wPuff = (G, x, y) => { G.emit('fx', 'ring', x, y, { dur: 24, color: '#c888f8', r: 80 }); G.emit('particles', x, y, 16, 0, ['#ff3da5', '#ffdd40', '#22d6be', '#963ef2', '#fff6d2']); G.emit('sfx', 'puff'); };
const wCloud = (G, x, y, o) => G.shoot(Object.assign({ kind: 'spores', cloud: true, x, y, vx: 0, vy: 0, drag: 0.97, grow: 1.4, most: 46, r: 14, life: 230, dmg: 1, ground: 'pass', clanks: false, reflectable: false, absorbable: false, pierce: true }, o));

// ---- what the forest does. A phase gets (B, G, me, u = 1 .. its updates, k = u / its updates, W = the floor)
export const woodX = (W, i) => W.l + (i + 0.5) * W.w / WOOD.cols;   // the ground in seven places
const wRoots = (n, flip) => [['tell', n, (B, G, me, u, k, W) => {   // the ground cracks open and glows where they come: where you stand, and three more, but never on both sides of you; the second time where nothing came before
    if (u === 1) { const here = wClamp(Math.floor((me.x - W.l) / (W.w / WOOD.cols)), 0, WOOD.cols - 1), all = Array.from({ length: WOOD.cols }, (_, i) => i); let on; if (flip && B.cols) on = all.filter(i => !B.cols.on.includes(i)); else { const by = [here - 1, here + 1].filter(i => i >= 0 && i < WOOD.cols), free = by[Math.floor(G.rnd() * by.length)], rest = all.filter(i => i !== here && i !== free); on = [here]; while (on.length < 4) on.push(rest.splice(Math.floor(G.rnd() * rest.length), 1)[0]); } B.cols = { on, k: 0, h: 0 }; G.emit('sfx', 'hiss'); }
    B.cols.k = k; }],
  ['act', 26, (B, G, me, u, k, W) => { const C = B.cols; C.k = 1; C.h = WOOD.rootH * (u < 7 ? wEase(u / 6) : u < 18 ? 1 : 1 - (u - 18) / 9); if (u === 1) { G.emit('shake', 9); G.emit('sfx', 'throw'); C.on.forEach(i => G.emit('particles', woodX(W, i), W.y - 10, 7, 0, ['#e8c79a', '#8a5a2e', '#ff8ad0'])); }
    if (!B.hits && u < 20) for (const i of C.on) { const x = woodX(W, i); if (Array.from({ length: 7 }, (_, j) => j * WOOD.rootH / 7 + 10).some(h => h < C.h && G.touch(me, x, W.y - h, WOOD.colW - h * 0.09))) { if (G.hit(me, { x, y: W.y - 60, vx: Math.sign(me.x - x) || 1, dmg: 11, angle: 82, bkb: 62, kbg: 52 })) B.hits = 1; break; } } }],
  ['rest', 12, (B, G, me, u, k) => { B.cols.h = 0; B.cols.k = 1 - k; }]];
export const WOOD_RINGS = [0.62, 1.05, 1.57, 2.09, 2.52];   // where the opening of a ring can be: angles from the third eye, straight down = 1.57
const WOOD_MOVES = {
  // something grows, twice: aside, and back
  roots: [...wRoots(54), ...wRoots(46, true), ['rest', 26, B => { B.cols = null; }]],
  // rings of thought out of the third eye, one after the other, each with an opening: be in it when it comes. Where the first one is open, the eye shows with a beam of light before it starts
  rings: [['tell', 52, (B, G, me, u, k) => { B.look = k; if (u === 1) { B.rings = []; B.aim = G.rnd() < 0.5 ? 1 : 3; G.emit('sfx', 'wow'); } }],
    ['act', 236, (B, G, me, u, k, W) => { const n = B.stage && B.hp < B.max / 2 ? 4 : 3, x = W.c + B.at, y = W.y - 318; B.look = 1 - k; if (u % 48 === 1 && (u - 1) / 48 < n) { const last = B.rings.length ? B.rings[B.rings.length - 1].i : -1, i = last < 0 ? B.aim : last + (last === 0 ? 1 : last === 4 ? -1 : G.rnd() < 0.5 ? -1 : 1); B.rings.push({ i, a: WOOD_RINGS[i], r: 30, x, y, hit: false }); G.emit('sfx', 'twinkle'); }
      B.rings.forEach(q => { q.r += WOOD.ringV; if (q.hit || !(q.r > 60)) return; const dx = me.x - q.x, dy = me.y - 12 - q.y, d = Math.hypot(dx, dy); if (Math.abs(d - q.r) > WOOD.ringW + 8 || Math.abs(Math.atan2(dy, dx) - q.a) < WOOD.gap) return; if (G.hit(me, { x: me.x, y: me.y, vx: Math.sign(dx) || 1, dmg: 8, angle: 48, bkb: 48, kbg: 46 })) q.hit = true; }); B.rings = B.rings.filter(q => q.r < 900); }], ['rest', 20, B => { B.rings = []; B.look = 0; B.aim = -1; }]],
  // it breathes in, and sneezes six clouds over the stage; one place in seven stays clear
  sneeze: [['tell', 56, (B, G, me, u, k, W) => { B.mouth = -k; if (u === 1) B.free = Math.floor(G.rnd() * WOOD.cols); G.pull(me, (Math.sign(W.c + B.at - me.x) || 1) * 0.9 * k); if (u % 6 === 0) G.emit('particles', me.x, me.y - 30, 1, Math.sign(W.c - me.x), ['#fff6d2', '#c888f8']); }],
    ['act', 24, (B, G, me, u, k, W) => { B.mouth = 1 - k * 0.5; if (u === 1) { G.emit('sfx', 'boom'); G.emit('shake', 10); G.emit('fx', 'puff', W.c + B.at, W.y - 210, { dur: 26, r: 80 }); for (let i = 0; i < WOOD.cols; i++) if (i !== B.free) wCloud(G, W.c + B.at, W.y - 210, { vx: (woodX(W, i) - W.c - B.at) * 0.0325, vy: (i % 2 ? 92 : 170) * 0.0325, life: 250 + i * 7 }); } G.pull(me, (Math.sign(me.x - W.c - B.at) || 1) * 2.4 * (1 - k)); }], ['rest', 34, (B, G, me, u, k) => { B.mouth = 0.5 * (1 - k); }]],
  // four hats come flying through the picture, high and low: over one, under the next
  hats: [['tell', 50, (B, G, me, u, k, W) => { if (u === 1) { B.side = me.x < W.c ? 1 : -1; const P = [[34, 208, 34, 34], [208, 34, 208, 34], [34, 34, 208, 34]][Math.floor(G.rnd() * 3)]; B.hats = P.map((h, i) => ({ h, x: W.c + B.side * (W.w / 2 + 200 + i * 640), hit: false })); G.emit('sfx', 'horn'); } B.sweep = k; }],
    ['act', 300, (B, G, me, u, k, W) => { B.sweep = 0; B.hats.forEach(q => { q.x -= B.side * 10.4; if (!q.hit && G.touch(me, q.x, W.y - q.h, 22) && G.hit(me, { x: q.x, y: W.y - q.h, vx: -B.side, dmg: 9, angle: 46, bkb: 46, kbg: 56 })) q.hit = true; }); }], ['rest', 16, B => { B.hats = []; }]],
  // its own hat comes down on you; then it has to bend down for it, and that is your turn
  slam: [['tell', 64, (B, G, me, u, k, W) => { if (u === 1) { B.hat = { x: me.x, y: W.y - 760, k: 0 }; G.emit('sfx', 'throw'); } if (k < 0.7) B.hat.x += (wClamp(me.x, W.l + 130, W.r - 130) - B.hat.x) * 0.2; B.hat.k = k; }],
    ['act', 9, (B, G, me, u, k, W) => { const H = B.hat; H.y = W.y - 760 + 760 * k * k; if (!B.hits && u > 4 && Math.abs(me.x - H.x) < WOOD.hat && me.y > H.y - 40 && G.hit(me, { x: H.x, y: me.y - 30, vx: Math.sign(me.x - H.x) || 1, dmg: 16, angle: 60, bkb: 62, kbg: 72 })) B.hits = 1; if (u === 9) wThud(G, H.x, W.y - 6, 150); }],
    ['rest', 40, (B, G, me, u, k, W) => { B.bend = wEase(k); B.at += (B.hat.x + (B.hat.x < W.c ? 1 : -1) * 205 - W.c - B.at) * 0.14; }], ['open', WOOD.open, (B, G, me, u) => { B.bend = 1; B.eyes = u % 90 < 6 ? 0.2 : 1; }],
    ['rest', 44, (B, G, me, u, k, W) => { B.bend = 1 - wEase(k); if (u === 1) { G.emit('sfx', 'throw'); G.emit('shake', 6); } B.hat.y = W.y - 760 * k * k; B.hat.k = -k; if (k >= 1) B.hat = null; B.at *= 0.94; }]],
};
export function woodPhases(move) { return WOOD_MOVES[move]; }
function wClear(B) { B.cols = null; B.rings = []; B.hats = []; B.hat = null; B.look = 0; B.aim = -1; B.mouth = 0; B.sweep = 0; B.bend = 0; }
export function woodPace(B) { return B.hp < B.max / 2 ? 0.84 : 1; }
function wForest(B, G, me, W) {   // two of its ideas, then the hat
  if (B.hurt > 0) B.hurt--; if (!B.move) { B.at *= 0.95; if (B.rest > 0) { B.rest--; return; } if (me.stocks <= 0 || (me.action && me.action.type === 'respawn')) return; const L = ['roots', 'rings', 'sneeze', 'hats'].filter(k => k !== B.was && k !== B.was2); B.was2 = B.was; B.move = B.n % 3 === 2 ? 'slam' : L[Math.floor(G.rnd() * L.length)]; if (B.move !== 'slam') B.was = B.move; B.n++; B.ph = 0; B.u = 0; }
  const P = WOOD_MOVES[B.move], [kind, n0, f] = P[B.ph], n = kind === 'act' || kind === 'open' ? n0 : Math.max(kind === 'tell' ? WOOD.warn : 8, Math.round(n0 * woodPace(B))); if (!B.u) B.hits = 0; B.u++; f(B, G, me, B.u, B.u / n, W);
  if (kind === 'open') for (const h of G.blows()) { const x = W.c + B.at, y = W.y - 118, d = Math.hypot(h.x - x, h.y - y); if (d > h.r + WOOD.r) continue; const q = d > 1 ? Math.min(1, WOOD.r * 0.8 / d) : 0; if (!h.land(x + (h.x - x) * q, y + (h.y - y) * q)) continue; B.hp = Math.max(0, B.hp - h.dmg); B.hurt = 10; if (B.hp <= 0) return; }
  if (B.u >= n) { B.u = 0; if (++B.ph >= P.length) { B.move = null; wClear(B); B.rest = Math.round((B.n % 3 === 0 ? 50 : 26) * woodPace(B)); } }
}

// ---- the three fights ----
const wSpots = (G, W) => [...G.platforms.slice(1, 4).map(q => [q.x + q.w / 2, q.y - 42]), [W.l + 120, W.y - 42], [W.r - 120, W.y - 42]];
function wMid(B, G, k) { const q = G.platforms[2], y = G.platforms[0].y + 74; q.y0 = k >= 1 ? 1e5 : B.mid + (y - B.mid) * wEase(k); }   // the cap in the middle was the top of its head: while it is awake there is none
function wEnter(B, G, p, x, y, lv) { G.own(p, 'shroom'); p.color = WOOD.skin; G.enter(p, x, y); G.level(p, lv); p.facing = G.players[0].x < x ? -1 : 1; wPuff(G, x, y - 20); }
function wCount(B, G) { const p = G.players[B.real]; if (p.stocks > 0 && p.hp > B.last) { B.hp = Math.max(0, B.hp - (p.hp - B.last)); B.last = p.hp; return true; } return false; }   // what the real one took in this update
function wDeal(B, G, W) {   // everybody somewhere else, and another one is real
  const S = wSpots(G, W), me = G.players[0]; for (let i = S.length - 1; i > 0; i--) { const j = Math.floor(G.rnd() * (i + 1)); [S[i], S[j]] = [S[j], S[i]]; } S.sort((a, b) => (Math.abs(b[0] - me.x) > 110 ? 1 : 0) - (Math.abs(a[0] - me.x) > 110 ? 1 : 0)); B.real = 1 + Math.floor(G.rnd() * 3); B.last = 0; B.took = 0; [1, 2, 3].forEach((i, k) => { B.back[i] = 0; wEnter(B, G, G.players[i], S[k][0], S[k][1], i === B.real ? WOOD.lv[0] : WOOD.lv[1]); });
}
export function stepWood(B, G) {   // one update; true = it is over
  const W = wFloor(G), me = G.players[0]; B.t++; const t = B.t;
  if (B.part === 'seed') { if (t === 30 || t === 62) { G.emit('sfx', 'boing'); G.emit('fx', 'ring', W.c + 170, W.y - 8, { dur: 16, color: '#ffdd40', r: 34 }); } if (t < WOOD.seed) return false; wEnter(B, G, G.players[1], W.c + 170, W.y - 42, WOOD.lv[0]); B.real = 1; G.emit('say', 'Shroom'); wPart(B, 'one'); return false; }
  if (B.part === 'one') { wCount(B, G); if (B.hp > 0) return false; const p = G.players[1]; B.x = wClamp(p.x, W.l + 90, W.r - 90); wPuff(G, p.x, p.y - 20); G.leave(p); G.emit('flash', 'screen'); G.spawnItem('ramen', W.c, W.y - 220); wPart(B, 'wake'); return false; }
  if (B.part === 'wake') {   // a small mushroom is left, and it laughs; then the ground shakes, and what was a tree in the background opens its eyes
    if (t === 30 || t === 44 || t === 58) G.emit('sfx', 'boing'); if (t > 64) { if (t % 9 === 0) G.emit('shake', 5 + (t - 64) * 0.05); if (t % 26 === 0) G.emit('sfx', 'boom'); } B.rise = wEase(wClamp((t - 70) / 84, 0, 1)); if (t === 1) B.mid = G.platforms[2].y0; if (t >= 70) wMid(B, G, (t - 70) / 50); B.eyes = t < 140 ? 0 : wClamp((t - 140) / 16, 0, 1); if (t === 150) G.emit('say', 'The forest wakes');
    if (t >= WOOD.wake) { B.stage = 1; B.hp = B.max = WOOD.hp[1]; B.rest = 40; B.n = 0; wPart(B, 'two'); } return false;
  }
  if (B.part === 'two') { wForest(B, G, me, W); if (B.hp > 0) return false; wClear(B); G.emit('flash', 'screen'); G.emit('sfx', 'shieldBreak'); wThud(G, W.c + B.at, W.y - 120, 190, '#ff3da5'); G.spawnItem('ramen', W.c, W.y - 220); wPart(B, 'sink'); return false; }
  if (B.part === 'sink') { B.eyes = Math.max(0, 1 - t / 20); B.rise = 1 - wEase(wClamp((t - 24) / 90, 0, 1)); if (t >= 70) wMid(B, G, Math.max(0, 0.98 - (t - 70) / 50)); if (t % 12 === 0 && t < 90) G.emit('shake', 6); if (t < WOOD.sink) return false; B.stage = 2; B.hp = B.max = WOOD.hp[2]; wDeal(B, G, W); G.emit('say', 'One of three'); wPart(B, 'three'); return false; }
  if (B.part === 'three') {
    if (B.swap > 0) { if (--B.swap === 0) wDeal(B, G, W); return false; } const h = B.hp; wCount(B, G); B.took += h - B.hp;
    if (B.hp <= 0) { const p = G.players[B.real]; B.x = p.x; B.y = p.y; [1, 2, 3].forEach(i => { const q = G.players[i]; if (q.stocks > 0) { wPuff(G, q.x, q.y - 20); G.leave(q); } }); G.emit('flash', 'screen'); G.emit('sfx', 'shieldBreak'); wPart(B, 'end'); return false; }
    if (B.took >= WOOD.shuffle) { [1, 2, 3].forEach(i => { const q = G.players[i]; if (q.stocks > 0) { wPuff(G, q.x, q.y - 20); G.leave(q); } }); B.took = 0; B.swap = 44; return false; }
    [1, 2, 3].forEach(i => { if (i === B.real) return; const q = G.players[i]; if (q.stocks > 0) { if (q.hp > 0) { wCloud(G, q.x, q.y - 20, { most: 52, vy: -0.4 }); wPuff(G, q.x, q.y - 20); G.leave(q); B.back[i] = WOOD.back; } } else if (B.back[i] > 0 && --B.back[i] === 0) { const S = wSpots(G, W), far = S.sort((a, b) => Math.abs(b[0] - me.x) - Math.abs(a[0] - me.x))[Math.floor(G.rnd() * 3)]; wEnter(B, G, q, far[0], far[1], WOOD.lv[1]); } });
    return false;
  }
  if (t % 14 === 0 && t < 130) { const a = G.rnd() * WTURN, r = 40 + G.rnd() * 240; wPuff(G, W.c + Math.cos(a) * r, W.y - 180 + Math.sin(a) * r * 0.5); } if (t === 24) G.emit('sfx', 'star'); if (t === 90) G.emit('sfx', 'heal'); return t >= WOOD.end;   // everything blooms
}
export const WOOD_MODE = {
  name: WOOD.name, words: 'He has been waiting for somebody to talk to', plates: 1, music: 'forest', stage: () => 'forest', more: 'low', bubble: true, hazards: false,
  slots: (f, alt) => [{ f, alt, cpu: false, team: 0 }, ...[1, 2, 3].map(() => ({ f: 'shroom', lv: WOOD.lv[0], team: 1 }))],
  start(S, G) { S.wood = newWood(); G.players.slice(1).forEach(p => G.leave(p)); },
  act(S, G) { if (stepWood(S.wood, G)) S.won = true; },
  step(S, G) { if (S.won) S.done = { score: G.matchFrames }; },
  ko(S, G, p) {   // out of the picture: he comes out of the ground again, and it has cost him
    const B = S.wood, W = wFloor(G); if (p.id === B.real && (B.part === 'one' || B.part === 'three') && !B.swap) { wCount(B, G); B.hp = Math.max(0, B.hp - WOOD.fall); B.took = (B.took || 0) + WOOD.fall; B.last = 0; if (B.hp > 0) { const x = W.c + (G.players[0].x < W.c ? 200 : -200); wEnter(B, G, p, x, W.y - 42, WOOD.lv[0]); return; } } else if (B.part === 'three' && !B.swap) B.back[p.id] = WOOD.back; G.leave(p); },
  hurts: (a, move, S) => !dreams(S, a.id),
  view(S, G) { const W = wFloor(G), me = G.players[0]; return { x: W.c + wClamp((me.x - W.c) * 0.3, -150, 150), y: W.y - 212, h: 660, w: 1000, k: 0.08 }; },
  bar(S) { const B = S.wood; return { name: WOOD.names[B.stage], k: B.part === 'wake' || B.part === 'sink' ? 0 : B.hp / B.max, on: B.part !== 'seed' && B.part !== 'end' }; },
  rows: (S, G) => [['Time', wTime(G.matchFrames)]], hud: (S, G) => [wTime(G.matchFrames), ''], show: v => wTime(v),
};
function wTime(f) { const s = Math.max(0, f) / 60; return Math.floor(s / 60) + ':' + (s % 60).toFixed(2).padStart(5, '0'); }
export function dreams(S, id) { const B = S && S.wood; return !!B && B.part === 'three' && id > 0 && id !== B.real; }   // (exact name) he is one of the two who are not there
