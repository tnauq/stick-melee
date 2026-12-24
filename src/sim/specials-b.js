// Behaviours of special moves, continued (src/sim/specials.js has the hooks and the rules): Rikishi, Hose, Gust, Dyno, Brolly, Burrow (ROADMAP M2-FTR-MORE, owner decision 47).
import { Math } from './exact.js';
import { ownOf, clampTo, crewFoes, crewNew } from './crew-kit.js';
import { stickOf, calmDown, touchDown, way16 } from './specials-a.js';
import { dynaBlast } from './crew-b.js';

const reelTo = (p, m, S) => { const T = p.sp, dx = T.got.x - p.x, dy = T.got.y - p.y, d = Math.hypot(dx, dy) || 1; T.x = T.got.x; T.y = T.got.y + 22; p.noGrav = true; p.fastFalling = false; if (++T.n > 34) { S.endAttack(p); return; } if (d < 26) { p.vx = 0; p.vy = 0.5; } else { p.vx = dx / d * 15; p.vy = dy / d * 15; } p.attackFrame = Math.min(p.attackFrame, m.startup + m.active - 1); };

export const SPECIALS_B = {
  // ---- Rikishi ----
  // Palm after palm while B is held or pressed again (from m.again on), a small step with each; the one after the last pushes people off for good (variant `last`).
  harite: { onFrame(p, f, m, S) {
    const i = p.input || {}; if (f === 1) p.sp = { n: p.sp && p.sp.n ? p.sp.n : 1, more: false }; if (!p.sp) return; if (!p.onGround) p.vy = Math.min(p.vy, 2.6); if (p.variant) { if (f === m.startup + 1) p.vx = p.facing * 5; else p.vx *= 0.86; return; } p.vx = p.onGround ? p.facing * 2.5 : p.vx * 0.96;
    if (f === m.startup + 1) S.emit('sfx', 'swing', false, p.fighter); if (f > m.startup && (i.specialPressed || i.specialHeld)) p.sp.more = true; if (f < m.again) return; if (p.sp.more && p.sp.n < m.most) { p.attackFrame = 1; p.hitLog = {}; p.hitThisMove = false; p.sp = { n: p.sp.n + 1, more: false }; } else { p.variant = 'last'; p.attackFrame = 0; p.hitLog = {}; }
  }, onLand() { return true; } },
  // The first step of a bout: both hands low, then everything he weighs at once. Whoever he gets hold of goes along (variant `got`) until his breath or the ground runs out; in the air it is only his body.
  tachiai: { onStart(p) { p.variant = p.onGround ? null : 'air'; }, onFrame(p, f, m, S) {
    if (p.variant === 'got') {
      if (!p.grabInfo) return; const at = S.G.platforms()[p.onPlat], edge = !at || (p.facing > 0 ? p.x > at.x + at.w - 26 : p.x < at.x + 26); if (f <= m.startup && p.onGround && !edge) { p.vx = p.facing * m.push; S.carry(p, 34, -2); if (f % 5 === 0) { S.emit('particles', p.x - p.facing * 10, p.y + 38, 2, -p.facing, ['#fff', '#e8dcc0']); S.emit('sfx', 'land', p.fighter); } return; }
      if (f <= m.startup) { p.attackFrame = m.startup; return; } if (f === m.startup + 1) { S.carry(p, 40, -6); S.emit('fx', 'ring', p.x + p.facing * 40, p.y - 14, { dur: 16, color: S.pink, r: 70 }); S.emit('shake', 6); S.emit('sfx', 'boom'); S.letGo(p, m); p.vx = 0; } else p.vx *= 0.8; return;
    }
    if (f <= m.startup) { p.vx *= 0.7; if (!p.onGround) p.vy = Math.min(p.vy, 2); return; } if (f <= m.startup + m.active) { p.vx = p.facing * m.selfVel * (p.variant ? 0.8 : 1); if (f % 3 === 0) S.emit('fx', 'streak', p.x - p.facing * 14, p.y - 10, { dur: 8, color: S.pink, dir: p.facing }); } else p.vx *= 0.88;
  }, onLand() { return true; }, onEnd(p, S) { if (p.grabInfo) S.letGo(p); } },
  // Up, far higher than anybody would think, and down with all of it: the ground around the place he lands jumps (m.quake).
  bigleap: { onFrame(p, f, m, S) {
    const x = stickOf(p)[0], u = f - m.startup; if (f <= m.startup) { p.vx *= 0.7; if (!p.onGround) p.vy = Math.min(p.vy, 1.2); return; } if (u === 1) { p.vy = -m.rise; p.vx = x * 5; p.onGround = false; p.fastFalling = false; S.emit('sfx', 'jump', p.fighter); S.emit('fx', 'shock', p.x, p.y + 40, { dur: 14, color: S.pink, r: 60 }); }
    if (u < m.top) { p.vx = clampTo(p.vx + x * 0.42, -6, 6); return; } if (u === m.top && !S.G.platforms().some(q => !q.gone && p.x > q.x - 10 && p.x < q.x + q.w + 10 && S.G.floor(q, p.x) > p.y)) { S.endAttack(p); p.helpless = true; return; }   // nothing under him to come down on: then he only falls if (u < m.top + 5) { p.vy = 0; p.vx *= 0.7; p.noGrav = true; return; } if (f <= m.startup + m.active) { p.vy = 16.5; p.noGrav = true; p.vx = x * 1.8; if (f % 3 === 0) S.emit('fx', 'vstreak', p.x, p.y - 40, { dur: 7, color: S.pink }); if (f === m.startup + m.active && p.y < S.G.zone().bottom) p.attackFrame--; }
  }, onLand(p, m, S) {
    if (p.attackFrame <= m.startup + m.top) return true; for (const v of S.G.foes(p)) if (S.G.free(v) && v.onGround && Math.abs(v.x - p.x) < m.quake.r && Math.abs(v.y - p.y) < 30) S.G.strike(p.id, v, m.quake, p.x, p.y + 30); S.emit('fx', 'shock', p.x, p.y + 40, { dur: 22, color: S.pink, r: 110 }); S.emit('shake', 10); S.emit('sfx', 'boom'); S.endAttack(p); S.startAction(p, 'landing', { dur: m.landingLag }); return true;
  } },
  // The leg goes up, and the leg comes down: under the foot people go into the ground (the move's own circle), everybody else who stands within m.quake.r hops.
  shiko: { onFrame(p, f, m, S) {
    p.vx *= 0.7; if (!p.onGround) p.vy = Math.min(p.vy, 5); if (f !== m.startup + 1) return; S.emit('fx', 'shock', p.x + p.facing * 24, p.y + 40, { dur: 20, color: S.pink, r: 90 }); S.emit('shake', 7); S.emit('sfx', 'boom'); if (!p.onGround) return;
    for (const v of S.G.foes(p)) { const d = Math.abs(v.x - p.x); if (d > 54 && d < m.quake.r && S.G.free(v) && v.onGround && Math.abs(v.y - p.y) < 34) { S.G.strike(p.id, v, m.quake, p.x, p.y + 30); S.emit('fx', 'puff', v.x, v.y + 38, { dur: 14, r: 16 }); } }
  }, onLand() { return true; } },

  // ---- Hose ----
  // A blow with a limb of rubber (the move's `reach`, `more` with the charge or the heavy version): it is out until it has come back, the longer the longer, and all of it can be hit.
  rubber: { onFrame(p, f, m, S) {
    const G = S.G, R = m.reach, L = R ? R.len + (R.more || 0) * (p.chargeK || 0) : 0, e = m.startup + m.active; if (f === 1) p.chargeK = p.heavy ? 1 : clampTo((p.chargeMult - 1) / 0.3671, 0, 1); if (f === m.startup + 1 && L > 50) S.emit('sfx', 'boing'); if (f <= m.startup || L < 26) return;
    if (f === e + 2) { if (!p.sp) p.sp = { wait: Math.round(L * 0.14) }; if (p.sp.wait-- > 0) p.attackFrame--; } if (f > e + 6 || !p.hand) return; const T = R.limb[0] === 'h' ? p.hand : null; if (!T) return;
    for (const k of [0.95, 0.55]) { const q = { x: p.x + (T.x - p.x) * k, y: p.y - 20 + (T.y - p.y + 20) * k, owner: p.id, kind: 'limb' }, B = G.blow(q, 9); if (!B) continue; S.endAttack(p); G.strike(B.p.id, p, { dmg: Math.round(B.dmg * 0.7), bkb: 24, kbg: 60, angle: 40 }, q.x, q.y); return; }
  }, onEnd(p) { p.chargeK = 0; } },
  // The arm goes where the stick points (8 directions, m.reach at most) for as long as B is held. In the air it holds on to a free ledge and pulls him there; somebody it hits comes along.
  longarm: { onFrame(p, f, m, S) {
    const [x, y, i] = stickOf(p); if (!p.onGround) { p.vy = Math.min(p.vy, 2.6); p.vx *= 0.97; } else p.vx *= 0.8; if (f < m.startup) return; if (f === m.startup) { const d = way16(x, y) || [p.facing, 0]; if (Math.abs(d[0]) > 0.3) p.facing = Math.sign(d[0]); p.sp = { dx: d[0], dy: p.onGround ? Math.min(0.1, d[1]) : d[1], d: 26, x: p.x, y: p.y, n: 0, got: null, back: false }; S.emit('sfx', 'boing'); }
    const T = p.sp; if (!T || T.dx === undefined) return; if (T.got) { reelTo(p, m, S); return; } if (!T.back) { T.d = Math.min(m.far, T.d + 13); if ((!i.specialHeld && T.d > 70) || T.d >= m.far) T.back = true; } else T.d -= 11; T.x = p.x + T.dx * T.d; T.y = p.y - 22 + T.dy * T.d;
    if (!p.onGround && !T.back) { T.got = S.ledgeNear(p, T.x, T.y, 34); if (T.got) { S.emit('sfx', 'block'); return; } } if (T.back && T.d < 30) { p.sp = null; p.attackFrame = Math.max(p.attackFrame, m.startup + m.active); return; } if (f === m.startup + m.active - 1) p.attackFrame--;
  }, onHit(p, v, m, S) { if (p.sp) p.sp.back = true; S.emit('sfx', 'boing'); }, onLand() { return true; } },
  // His legs are a wheel now. Jump, shield or B again and they are legs.
  wheelie: { onFrame(p, f, m, S) {
    const i = p.input || {}, x = stickOf(p)[0]; if (f === 1) p.sp = { v: 0, w: 1 }; if (!p.sp) return; calmDown(p, m, f, 2); if (f <= m.startup) { p.sp.w = 1; return; } if (f > m.startup + m.active) { p.vx *= 0.9; return; } p.sp.v = clampTo(p.sp.v + 0.9 - (x * p.facing < -0.4 ? 1.6 : 0), 3, m.selfVel); p.vx = p.facing * p.sp.v; if (p.onGround && f % 4 === 0) S.emit('particles', p.x - p.facing * 12, p.y + 38, 1, -p.facing, ['#ffffff', '#cfcabb']); if (f % 10 === 1) S.emit('sfx', 'key', 0.7);
    if (f > m.startup + 8 && (i.jumpPressed || i.shieldPressed || i.specialPressed)) { S.endAttack(p); if (i.jumpPressed && p.onGround) { p.vy = -13.5; p.onGround = false; } }
  }, onLand() { return true; } },
  // Both arms up, and up, and up: a ledge near the hands is as good as reached; if there is none he snaps after them.
  upstretch: { onFrame(p, f, m, S) {
    const x = stickOf(p)[0]; if (f <= m.startup) { p.vx *= 0.8; if (!p.onGround) p.vy = Math.min(p.vy, 1); return; } if (f === m.startup + 1) { p.sp = { d: 30, a: clampTo(x, -1, 1) * 0.5, x: p.x, y: p.y, n: 0, got: null }; p.fastFalling = false; S.emit('sfx', 'boing'); }
    const T = p.sp; if (!T || T.a === undefined) return; if (T.got) { reelTo(p, m, S); return; } const u = f - m.startup; if (u <= m.stretch) { T.d = 30 + (m.far - 30) * Math.sin(Math.min(1, u / m.stretch) * Math.PI / 2); p.vy = p.onGround ? 0 : Math.min(p.vy, 0.6); p.vx *= 0.8; p.noGrav = !p.onGround; T.x = p.x + Math.sin(T.a) * T.d; T.y = p.y - 22 - Math.cos(T.a) * T.d; if (!p.onGround) { T.got = S.ledgeNear(p, T.x, T.y, 46); if (T.got) S.emit('sfx', 'block'); } return; }
    if (u === m.stretch + 1) { p.vy = -m.rise; p.vx = Math.sin(T.a) * m.rise * 0.8; p.onGround = false; S.emit('sfx', 'jump', p.fighter); } T.d = Math.max(0, T.d - 16); T.x = p.x + Math.sin(T.a) * T.d; T.y = p.y - 22 - Math.cos(T.a) * T.d; if (T.d <= 0 && p.sp.x !== undefined) p.sp = { a: undefined };
  }, onLand(p, m) { return p.attackFrame <= m.startup + m.stretch + 2; } },
  // Folds himself up like an accordion: most of what is swung at him goes over him. Let go and all of it comes up again (variant `pop`).
  accordion: { onFrame(p, f, m, S) {
    const i = p.input || {}; if (p.variant === 'pop') { if (f === 1) S.G.undo(p, 'stance'); if (f === m.startup + 1) { S.emit('sfx', 'boing'); S.emit('fx', 'ring', p.x, p.y - 20, { dur: 14, color: S.pink, r: 60 }); if (!p.onGround) p.vy = -9; } return; }
    if (f === 1) p.sp = { n: 0 }; if (p.onGround) p.vx *= 0.8; if (f === m.startup) { S.G.over(p, { id: 'stance', use: 'hose:flat' }); S.emit('sfx', 'hiss'); } if (f === m.holdAt && p.sp) { if (i.specialHeld && ++p.sp.n < 60) p.attackFrame--; else { p.variant = 'pop'; p.attackFrame = 0; p.hitLog = {}; } }
  }, onLand() { return true; }, onEnd(p, S) { if ((p.overs || []).some(q => q.use === 'hose:flat')) S.G.undo(p, 'stance'); } },

  // ---- Gust ----
  // The kite goes where the stick points while B is held; fast, it hits.
  steerkite: { onFrame(p, f, m, S) {
    const [x, y, i] = stickOf(p), G = S.G; calmDown(p, m, f, 2); let q = G.crew(p, 'kite'); if (f === m.startup + 1 && !q) q = crewNew(p, G, S, 'kite', { x: p.x, y: p.y - 60, r: 17, ground: 'pass', life: p.s.trait === 'gust' ? 1e6 : 150, more: { vx: 0, vy: 0 } }); if (f <= m.startup || !q) return; if (f > m.startup + m.active) { q.st = ''; return; } if (!p.onGround) { p.vy = Math.min(p.vy, 1.6); p.vx *= 0.95; } else p.vx *= 0.8;
    const l = Math.hypot(x, y); q.st = 'steer'; q.tx = p.x + (l > 0.3 ? x * 215 : p.facing * 210); q.ty = p.y - 30 + (l > 0.3 ? y * 190 : -14); if (f === m.startup + 1) S.emit('sfx', 'throw'); if (f === m.startup + m.active) { if (!p.sp) p.sp = { n: 0 }; if (i.specialHeld && ++p.sp.n < 80) p.attackFrame--; else q.st = ''; }
  }, onEnd(p, S) { const q = S.G.crew(p, 'kite'); if (q && q.st === 'steer') q.st = ''; }, onLand() { return true; } },
  // The kite goes out as far as the string allows, and between her hand, the kite and the ground under it everything drifts the way she looks.
  breeze: { onFrame(p, f, m, S) {
    calmDown(p, m, f, 2); const G = S.G, q = G.crew(p, 'kite'); if (!q) return; if (f > m.startup + m.active) { q.st = ''; q.wind = 0; return; } q.st = 'steer'; q.tx = p.x + p.facing * 225; q.ty = p.y - 128; if (!p.onGround) p.vy = Math.min(p.vy, 1.8); if (f <= m.startup) return; q.wind = p.facing; if (f % 10 === 1) S.emit('sfx', 'hiss');
    for (const v of G.foes(p)) { if (!G.free(v) || v.ledge || !G.inWind(p, q, v)) continue; const cap = v.onGround ? 6.4 : 9; if (v.vx * p.facing < cap) v.vx += p.facing * (v.onGround ? 0.9 : 0.75); if (!v.onGround && v.vy > -3) v.vy -= 0.42; if (f % 12 === 0) G.strike(p.id, v, { dmg: 1, quiet: true }, p.x, v.y); }
  }, onEnd(p, S) { const q = S.G.crew(p, 'kite'); if (q) { q.st = ''; q.wind = 0; } }, onLand() { return true; } },
  // Up the string to the kite, then down slowly under it; A, B, shield or down lets go.
  upstring: { onFrame(p, f, m, S) {
    const [x, y, i] = stickOf(p), G = S.G, q = G.crew(p, 'kite'); if (f === 1) { p.sp = { n: 0 }; p.fastFalling = false; } if (!p.sp) return; calmDown(p, m, f, 1); const u = f - m.startup; if (u <= 0) { if (q) { q.st = 'steer'; q.tx = p.x + x * 60; q.ty = p.y - 205; } return; }
    if (u === 1) { p.onGround = false; S.emit('sfx', 'jump', p.fighter); } if (q) { q.st = 'steer'; q.tx = p.x + x * 24; q.ty = p.y - (u < m.climb ? 150 : 96); } if (u < m.climb) { p.vy = -m.rise * (1 - 0.5 * u / m.climb); p.vx = clampTo(p.vx + x * 0.5, -5.4, 5.4); p.noGrav = true; return; } p.vx = clampTo(p.vx + x * 0.32, -4.8, 4.8); p.vy = Math.min(p.vy + 0.05, m.fall); if (p.vy > 0) p.noGrav = true;
    if (p.sp.n > 8 && (y > 0.6 || i.shieldPressed || i.attackPressed || i.specialPressed)) { S.endAttack(p); p.helpless = true; return; } if (f === m.startup + m.active && ++p.sp.n < m.glide) p.attackFrame--;
  }, onEnd(p, S) { const q = S.G.crew(p, 'kite'); if (q) q.st = ''; }, onLand(p, m, S) { return touchDown(p, m, S); } },
  // A small thunderstorm just for the kite; then all of it comes down the string.
  lightning: { onFrame(p, f, m, S) {
    calmDown(p, m, f, 2.4); const G = S.G, q = G.crew(p, 'kite'); if (!q) return; if (f <= m.startup) { q.storm = f / m.startup; q.st = 'steer'; q.tx = p.x + p.facing * 130; q.ty = p.y - 170; if (f === 6) S.emit('sfx', 'puff'); if (f % 6 === 0) S.emit('particles', q.x, q.y - 10, 1, 0, ['#fff6a8', '#8fe9ff']); return; }
    if (f !== m.startup + 1) { if (f > m.startup + m.active) { q.st = ''; q.storm = 0; } return; } q.bolt = G.mf(); S.emit('sfx', 'boom'); S.emit('shake', 8); S.emit('fx', 'ring', q.x, q.y, { dur: 14, color: '#fff6a8', r: 60 }); const x0 = p.x + p.facing * 14, y0 = p.y - 26, hit = {};
    for (let k = 0; k <= 8; k++) for (const v of G.foes(p)) { const x = x0 + (q.x - x0) * k / 8, y = y0 + (q.y - y0) * k / 8; if (hit[v.id] || !G.free(v) || !G.near(x, y, k === 8 ? 38 : 20, v)) continue; hit[v.id] = 1; G.strike(p.id, v, { dmg: m.dmg, bkb: m.bkb, kbg: m.kbg, angle: m.angle, electric: true }, x - p.facing * 4, y); }
  }, onEnd(p, S) { const q = S.G.crew(p, 'kite'); if (q) { q.st = ''; q.storm = 0; } }, onLand() { return true; } },

  // ---- Dyno ----
  // Held, he cuts the fuse to one, two or three seconds (a step every m.step updates); let go it flies, and whoever hits it on the way sends it somewhere else (MATES.dyna).
  fuse: { onFrame(p, f, m, S) {
    const [, y, i] = stickOf(p), G = S.G; if (p.onGround) p.vx *= 0.82; else { p.vy = Math.min(p.vy, 3); p.vx *= 0.97; } if (f === 1) p.sp = { n: 1, t: 0 }; if (!p.sp) return; if (f === m.holdAt && i.specialHeld && p.sp.t < 90) { p.attackFrame--; if (++p.sp.t % m.step === 0 && p.sp.n < 3) { p.sp.n++; S.emit('sfx', 'key', 0.8 + 0.4 * p.sp.n); if (p.sp.n === 3) p.twinkle = 30; } }
    if (f !== m.startup + 1) return; const L = G.shots().filter(q => q.crew && q.kind === 'dyna' && q.owner === p.id); if (L.length >= 2) G.gone(L[0]); const n = p.sp.n; crewNew(p, G, S, 'dyna', { x: p.x + p.facing * 24, y: p.y - 34, r: 11, vx: p.facing * m.shot.speed * (y > 0.5 ? 0.2 : 1), vy: y > 0.5 ? 0 : -m.shot.up + y * 4, life: 900, more: { fuse: 60 * n, size: n, by: p.id } }); S.emit('sfx', 'throw');
  }, onLand() { return true; } },
  // A leap behind the pickaxe; near a ledge it bites into the rock and he hangs on it.
  pickaxe: { onFrame(p, f, m, S) {
    if (f === 1) p.fastFalling = false; if (p.sp && p.sp.got) { reelTo(p, m, S); return; } calmDown(p, m, f, 1.2); if (f <= m.startup) return; if (f === m.startup + 1) { p.vx = p.facing * m.selfVel; p.vy = -m.hop; p.onGround = false; S.emit('sfx', 'swing', true, p.fighter); } if (f > m.startup + m.active) return; p.vx = p.facing * m.selfVel * (1 - 0.3 * (f - m.startup) / m.active); if (p.onGround) return;
    const got = S.ledgeNear(p, p.x + p.facing * 34, p.y - 24, 40); if (got) { p.sp = { x: got.x, y: got.y, n: 0, got }; S.emit('sfx', 'block'); }
  }, onLand(p, m, S) { return touchDown(p, m, S); } },
  // One stick, no fuse to speak of, and his boots on top of it.
  blastoff: { onFrame(p, f, m, S) {
    const x = stickOf(p)[0]; calmDown(p, m, f, 1); if (f < m.startup && f % 4 === 0) S.emit('particles', p.x, p.y + 38, 2, 0, S.sparks); if (f !== m.startup + 1) { if (f > m.startup && f < m.startup + 16) { p.vx = clampTo(p.vx + x * 0.3, -6, 6); if (f % 2) S.emit('particles', p.x, p.y + 34, 1, 0, S.sparks); } return; }
    p.vy = -m.rise; p.vx = x * 6; p.onGround = false; p.fastFalling = false; p.hp = Math.min(999, p.hp + 1); S.emit('fx', 'boom', p.x, p.y + 40, { dur: 24, color: '#ffb13d', r: 62 }); S.emit('shake', 7); S.emit('sfx', 'boom');
  } },
  // Everything of his that still has a fuse goes off now; if there is nothing out there he lays one down.
  plunger: { onFrame(p, f, m, S) {
    calmDown(p, m, f); if (f !== m.startup + 1) return; const G = S.G, L = G.shots().filter(q => q.crew && q.kind === 'dyna' && q.owner === p.id); if (L.length) { L.forEach(q => dynaBlast(q, p, G, S)); return; } crewNew(p, G, S, 'dyna', { x: p.x + p.facing * 18, y: p.y + 26, r: 11, life: 900, more: { fuse: 75, size: 1, by: p.id } }); S.emit('sfx', 'land', p.fighter);
  }, onLand() { return true; } },

  // ---- Brolly ----
  // Her own weather: it looks for the nearest person and stays over them.
  rainmaker: { onFrame(p, f, m, S) { calmDown(p, m, f, 2); if (f !== m.startup + 1) return; const G = S.G, old = G.crew(p, 'rain'); if (old) G.gone(old); crewNew(p, G, S, 'rain', { x: p.x + p.facing * 20, y: p.y - 92, r: 20, ground: 'pass', life: m.shot.life, more: { vx: p.facing * 3, vy: 0 } }); S.emit('sfx', 'puff'); S.emit('fx', 'puff', p.x + p.facing * 20, p.y - 92, { dur: 20, color: '#dfe9ff', r: 34 }); }, onLand() { return true; } },
  // A lunge behind the point; at the end of it the umbrella opens, whoever is still there or not.
  lunge2: { onFrame(p, f, m, S) { if (f <= m.startup) { p.vx *= 0.8; if (!p.onGround) { p.vy = Math.min(p.vy, 1); p.noGrav = true; } return; } if (f <= m.startup + 9) { p.vx = p.facing * m.selfVel; if (!p.onGround) { p.vy = 0; p.noGrav = true; } if (f % 2) S.emit('fx', 'streak', p.x, p.y - 18, { dur: 7, color: S.pink, dir: p.facing }); } else p.vx *= 0.86; if (f === m.startup + 12) { S.emit('sfx', 'puff'); S.emit('fx', 'ring', p.x + p.facing * 44, p.y - 18, { dur: 12, color: S.pink, r: 40 }); } } },
  // Up under the open umbrella and down as slowly as she likes; down, A or shield closes it, and she comes down point first (variant `dive`).
  parachute: { onFrame(p, f, m, S) {
    const [x, y, i] = stickOf(p); if (p.variant === 'dive') { if (f === 1) { p.vy = -2; p.vx = p.facing * 2; S.emit('sfx', 'swing', true, p.fighter); } if (f > m.startup && f <= m.startup + m.active) { p.vy = 17; p.vx = p.facing * 4 + x * 1.5; p.noGrav = true; if (f % 3 === 0) S.emit('fx', 'vstreak', p.x, p.y - 30, { dur: 6, color: S.pink }); if (f === m.startup + m.active) p.attackFrame--; } return; }
    if (f === 1) { p.sp = { n: 0 }; p.fastFalling = false; } if (!p.sp) return; calmDown(p, m, f, 1.2); if (f <= m.startup) return; if (f === m.startup + 1) { p.vy = -m.rise; p.vx = x * 3.8; p.onGround = false; S.emit('sfx', 'jump', p.fighter); S.emit('sfx', 'puff'); } if (f < m.glideAt) { p.vx = clampTo(p.vx + x * 0.3, -4.6, 4.6); return; } if (f !== m.glideAt) return;
    p.fastFalling = false; p.vy = Math.min(p.vy, m.fall); p.vx = clampTo(p.vx + x * 0.36, -m.drift, m.drift); if (p.sp.n > 6 && (y > 0.6 || i.attackPressed || i.shieldPressed)) { p.variant = 'dive'; p.attackFrame = 0; p.hitLog = {}; return; } if (++p.sp.n < m.glide) p.attackFrame--;
  }, onLand(p, m, S) { return touchDown(p, m, S); } },
  // Opens it: whatever flight she was on ends there and then; what comes from the front bounces off as long as B is held.
  canopy: { onFrame(p, f, m, S) { const i = p.input || {}; if (f === m.startup) { p.vx = 0; p.vy = 0; S.emit('sfx', 'puff'); } if (p.onGround) p.vx *= 0.7; else { p.vy = Math.min(p.vy, 1.4); p.vx *= 0.9; } if (f === 1) p.sp = { n: 0 }; if (f === m.startup + m.active && p.sp && i.specialHeld && ++p.sp.n < 45) p.attackFrame--; }, onLand() { return true; } },

  // ---- Burrow ----
  // A clod, straight ahead: he throws where he smells you. Held it gets bigger (m.holdMax updates).
  clod: { onFrame(p, f, m, S) { calmDown(p, m, f, 2.6); if (f === 1) p.sp = { c: 0 }; if (!p.sp) return; if (f === m.holdAt && p.input && p.input.specialHeld && p.sp.c < m.holdMax) { p.sp.c++; p.attackFrame--; if (p.sp.c === m.holdMax) { p.twinkle = 30; S.emit('sfx', 'twinkle'); } } if (f !== m.startup + 1) return; const k = p.sp.c / m.holdMax, q = m.shot; S.spawnProjectile(p, { kind: 'clod', x: p.x + p.facing * 30, y: p.y - 12, vx: p.facing * (q.speed + q.fast * k), r: q.r + q.big * k, life: q.life, dmg: m.dmg + q.more * k, bkb: m.bkb + 16 * k, kbg: m.kbg, angle: m.angle }); S.emit('sfx', 'throw'); }, onLand() { return true; } },
  // Claws first, turning.
  auger: { onFrame(p, f, m, S) { const y = stickOf(p)[1]; if (f <= m.startup) { p.vx *= 0.75; if (!p.onGround) { p.vy = Math.min(p.vy, 1); p.noGrav = true; } return; } if (f <= m.startup + m.active) { p.vx = p.facing * m.selfVel; if (!p.onGround) { p.vy = y * 3.2; p.noGrav = true; } if (f % 3 === 0) S.emit('particles', p.x + p.facing * 20, p.y - 6, 1, -p.facing, ['#8a5a34', '#c98d58']); if (f % 6 === 0) S.emit('sfx', 'swing', false, p.fighter); } else p.vx *= 0.85; } },
  // Into the ground. Down there he runs (m.speed) under whoever is above, and nothing but a blow from above finds him; B, A or jump brings him up (variant `out`), and what he leaves is a molehill. On a thin platform his helmet sticks out, and everybody can hit it. In the air he goes down head first until there is ground.
  dig: { onStart(p) { p.variant = p.onGround ? null : 'fall'; }, onFrame(p, f, m, S) {
    const [x, , i] = stickOf(p), G = S.G; if (p.variant === 'fall') { if (f <= m.startup) { p.vy = Math.min(p.vy, 0.6); p.vx *= 0.9; return; } if (f <= m.startup + m.active) { p.vy = 15.5; p.vx = x * 2.4; p.noGrav = true; if (f === m.startup + m.active) p.attackFrame--; } return; }
    if (p.variant === 'out') { if (f === m.startup + 1) { p.sp = { gone: false }; p.vy = -m.hop; p.onGround = false; S.emit('fx', 'boom', p.x, p.y + 30, { dur: 18, color: '#8a5a34', r: 44 }); S.emit('particles', p.x, p.y + 30, 14, 0, ['#8a5a34', '#c98d58', '#5a3a20']); S.emit('sfx', 'boom'); S.emit('shake', 4); } return; }
    if (f === 1) p.sp = { n: 0, gone: false }; const T = p.sp; if (!T) return; p.vx *= 0.6; if (f <= m.startup) { if (f % 3 === 0) S.emit('particles', p.x, p.y + 36, 2, 0, ['#8a5a34', '#c98d58']); return; } if (!p.onGround) { p.sp = null; S.endAttack(p); return; }
    const s = G.platforms()[p.onPlat]; if (f === m.startup + 1) { T.gone = true; T.thin = !s || !!s.soft; T.face = p.facing; S.emit('sfx', 'land', p.fighter); } if (f > m.startup + m.active) return; const v = clampTo(x * m.speed, -m.speed, m.speed); p.vx = v; if (Math.abs(v) > 1) { p.facing = Math.sign(v); if (f % 5 === 0) S.emit('particles', p.x, p.y + 38, 1, -p.facing, ['#8a5a34', '#c98d58']); if (++T.step % 14 === 0) S.emit('sfx', 'key', 0.5); } T.step = T.step || 0;
    if (s) { if (p.x < s.x + 18) { p.x = s.x + 18; p.vx = 0; } if (p.x > s.x + s.w - 18) { p.x = s.x + s.w - 18; p.vx = 0; } } p.intangible = Math.max(p.intangible, T.thin ? 0 : 2); const B = G.blow({ x: p.x, y: p.y + 34, owner: p.id, kind: 'hump' }, T.thin ? 17 : 13); if (B && (T.thin || /dair|dspecial|dsmash|dtilt|stomp/.test(B.type || ''))) { T.gone = false; p.intangible = 0; S.endAttack(p); G.strike(B.p.id, p, { dmg: Math.max(5, B.dmg), bkb: 44, kbg: 60, angle: 80 }, p.x - B.dir * 6, p.y + 30); return; }
    if (T.n > 8 && (i.specialPressed || i.attackPressed || i.jumpPressed || T.n > m.most)) { p.variant = 'out'; p.attackFrame = 0; p.hitLog = {}; const L = G.shots().filter(q => q.crew && q.kind === 'hill' && q.owner === p.id); if (L.length >= 2) G.gone(L[0]); crewNew(p, G, S, 'hill', { x: p.x, y: p.y + 28, r: 12, life: 560, more: { wide: 22 } }); return; } T.n++; if (f === m.startup + m.active) p.attackFrame--;
  }, onLand(p, m, S) { if (p.variant === 'fall') { if (p.attackFrame > m.startup) { p.variant = null; p.attackFrame = m.startup - 3; p.hitLog = {}; p.sp = { n: 0, gone: false }; } else p.variant = null; } return true; }, onEnd(p) { if (p.sp) p.sp.gone = false; } },
};
