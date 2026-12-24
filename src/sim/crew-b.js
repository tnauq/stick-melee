// Companions and traits (src/sim/crew.js): Rikishi, Hose, Gust, Dyno, Brolly, Burrow.
import { Math } from './exact.js';
import { ownOf, clampTo, crewFall, crewOut, crewFoes, crewBite, crewUnder, crewNew } from './crew-kit.js';

// A stick of dynamite goes off: everybody in it but whoever touched it last (q.by); he is only thrown upwards, which is what Dyno uses it for.
export function dynaBlast(q, p, G, S) {
  const n = q.size || 1, r = 48 + 13 * n, H = { dmg: 8 + 4 * n, bkb: 34 + 6 * n, kbg: 76, angle: 361, effect: 'fire' }; G.gone(q); S.emit('fx', 'boom', q.x, q.y, { dur: 28, color: '#ffb13d', r: r + 10 }); S.emit('shake', 5 + 2 * n); S.emit('sfx', 'boom');
  for (const v of G.players()) { if (v.stocks <= 0 || !G.free(v) || !G.near(q.x, q.y, r, v)) continue; if (v.id === q.by || G.team(q.by, v)) { if (v.id === q.by && !(v.hitstun > 0) && !v.ledge) { const dx = clampTo((v.x - q.x) * 0.16, -7, 7); v.vy = -(14.5 + 1.6 * n); v.vx += dx; v.onGround = false; v.fastFalling = false; } continue; } G.strike(q.by, v, H, q.x, q.y + 14); }
}
export const CREW_B = {
  dyna(q, p, G, S) {
    crewFall(q, G, { g: 0.42, rub: 0.9, hop: 0.34 }); q.turn = (q.turn || 0) + q.vx * 0.03 + (q.rest ? 0 : 0.12); if (crewOut(q, G)) { G.gone(q); return; } const shooter = G.body(q.by), B = G.blow(Object.assign({}, q, { owner: q.by }), 15, 'dyna'); if (B) { q.vx = B.dir * (6.5 + B.dmg * 0.4); q.vy = -(5 + B.dmg * 0.2); q.by = B.p.id; }
    if (q.fuse % 8 === 0) S.emit('particles', q.x, q.y - 12, 1, 0, S.sparks); if (q.fuse % 60 === 0 || (q.fuse < 60 && q.fuse % 15 === 0)) S.emit('sfx', 'key', q.fuse < 60 ? 2 : 1.2); if (--q.fuse <= 0 || !shooter) dynaBlast(q, p, G, S);
  },
  // The kite: over her shoulder, or where she steers it; never further away than the string is long. A blow sends it reeling for a moment.
  kite(q, p, G, S) {
    if (q.reel > 0) q.reel--; const mf = G.mf(), hx = p.x + p.facing * 58 + Math.sin(mf * 0.031) * 12, hy = p.y - 146 + Math.sin(mf * 0.053) * 8, on = q.st === 'steer' && !q.reel, tx = on ? q.tx : hx, ty = on ? q.ty : hy, k = on ? 0.05 : 0.03; q.vx = (q.vx + (tx - q.x) * k) * 0.84; q.vy = (q.vy + (ty - q.y) * k) * 0.84; q.x += q.vx; q.y += q.vy;
    const dx = q.x - p.x, dy = q.y - p.y + 24, d = Math.hypot(dx, dy); if (d > 262) { q.x = p.x + dx / d * 262; q.y = p.y - 24 + dy / d * 262; } if (d > 700) { q.x = hx; q.y = hy; } const v = Math.hypot(q.vx, q.vy); if (on && v > 5.5 && !q.wind) crewBite(q, G, { dmg: 7, bkb: 26, kbg: 64, angle: q.vy > 5 ? 290 : 58 }, 34); const B = G.blow(q, 15); if (B) { q.vx = B.dir * (8 + B.dmg * 0.4); q.vy = -4; q.reel = 40; }
  },
  // The little rain cloud: slowly after the nearest one, a hand's breadth over his head. One good blow and it is gone.
  rain(q, p, G, S) {
    let t = null, best = 1e9; for (const v of crewFoes(q, G)) { const d = Math.hypot(v.x - q.x, v.y - 104 - q.y); if (d < best) { best = d; t = v; } } const tx = t ? t.x : p.x, ty = t ? t.y - 104 : p.y - 110; q.vx = clampTo(q.vx + clampTo((tx - q.x) * 0.02, -0.16, 0.16), -3, 3) * 0.985; q.vy = clampTo(q.vy + clampTo((ty - q.y) * 0.02, -0.14, 0.14), -2.6, 2.6) * 0.97; q.x += q.vx; q.y += q.vy;
    q.wet = 0; for (const v of crewFoes(q, G)) if (Math.abs(v.x - q.x) < 30 && v.y > q.y && v.y - q.y < 210) { q.wet = 1; if (G.mf() % 15 === 0) G.strike(p.id, v, { dmg: 1, quiet: true }, q.x, q.y); if (!v.onGround && v.vy < 0) v.vy += 0.12; } const B = G.blow(q, 18); if (B && B.dmg >= 5) { S.emit('fx', 'puff', q.x, q.y, { dur: 22, color: '#dfe9ff', r: 40 }); S.emit('particles', q.x, q.y, 12, B.dir, ['#8fdcff', '#ffffff']); G.gone(q); } if (crewOut(q, G)) G.gone(q);
  },
  // A molehill: whoever runs over it goes down, and then it is flat.
  hill(q, p, G, S) { crewFall(q, G); if (crewOut(q, G)) { G.gone(q); return; } if (!q.rest) return; const B = G.blow(q, 12); if (B) { q.life = Math.min(q.life, 6); return; } for (const v of crewUnder(q, G)) { if (v.action || v.hitstun > 0 || v.shielding || Math.abs(v.vx) < 3.2) continue; const d = Math.sign(v.vx); G.strike(p.id, v, { dmg: 3, bkb: 50, kbg: 8, angle: 66 }, v.x, v.y, d); S.emit('sfx', 'land', p.fighter); S.emit('particles', q.x, q.y, 8, d, ['#8a5a34', '#c98d58']); q.life = Math.min(q.life, 8); return; } },
};
export const TRAITS_B = {
  // Rikishi walks forward through what is weak (up to m.walkTakes): the foot that stands holds him, from one to the other he is as easy to move as anybody (20 of every 30 updates).
  rikishi: {
    step(p, G, S) { const o = ownOf(p), on = p.onGround && !(p.attackFrame > 0) && !p.action && !(p.hitstun > 0) && !p.shielding && Math.abs(p.vx) > 0.8 && Math.sign(p.vx) === p.facing && Math.abs(p.vx) <= p.s.walk + 0.7; if (!on) { o.s = 0; return; } o.s = (o.s || 0) % 30 + 1; if (o.s === 1) { S.emit('particles', p.x + p.facing * 12, p.y + 38, 3, 0, ['#ffffff', '#e8dcc0']); S.emit('sfx', 'land', p.fighter); } },
    hurt(p, dealt, from, o, G, S) { const w = ownOf(p); if (!(w.s > 0 && w.s <= 20) || dealt > p.s.walkTakes) return false; S.emit('fx', 'ring', p.x, p.y - 10, { dur: 10, color: S.pink, r: 40 }); return true; },
  },
  // Gust: there is always one kite.
  gust: { step(p, G, S) { if (!G.crew(p, 'kite')) crewNew(p, G, S, 'kite', { x: p.x + p.facing * 58, y: p.y - 120, r: 17, ground: 'pass', more: { vx: 0, vy: 0, st: '' } }); } },
};
