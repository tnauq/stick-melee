// Companions and traits (src/sim/crew.js): Strings, Ribbon, Flambe, Orbit, Magnus.
import { Math } from './exact.js';
import { ownOf, clampTo, crewFall, crewOut, crewFoes, crewBite, crewNew } from './crew-kit.js';

export const CREW_C = {
  // The wooden cross over Strings. A blow against it cuts him loose for m.cut updates: no floating, no hoist worth the name, and if he hangs in the air just then he drops.
  bar(q, p, G, S) {
    const o = ownOf(p), lost = o.cut > 0, x = p.x + Math.sin(G.mf() * 0.05) * 5 - p.vx * 1.5, y = p.y - 158 - (lost ? 26 : 0); q.x += (x - q.x) * 0.3; q.y += (y - q.y) * 0.34; q.tilt = clampTo((x - q.x) * 0.6 + (lost ? 26 : 0), -34, 34); if (Math.hypot(q.x - p.x, q.y - p.y) > 420) { q.x = p.x; q.y = p.y - 158; }
    const B = lost ? null : G.blow(q, 17) || G.blow({ x: (q.x + p.x) / 2, y: (q.y + p.y - 50) / 2, owner: q.owner, kind: 'string' }, 9); if (!B) return; o.cut = 200; S.emit('sfx', 'glass'); S.emit('particles', q.x, q.y + 20, 10, B.dir, ['#ffffff', '#f0d8a8']); if (!p.onGround && !(p.hitstun > 0) && !p.ledge) { S.endAttack(p); p.helpless = true; p.vy = Math.max(p.vy, 3); }
  },
  // The pancake. Up: it comes down again; under it the pan makes it one step hotter, up to four. On the floor it is dinner: the first one there eats it, whoever that is.
  cake(q, p, G, S) {
    q.turn = (q.turn || 0) + 0.24; if (crewOut(q, G)) { G.gone(q); return; } const n = q.lv || 0; if (q.st === 'up') {
      crewFall(q, G, { g: 0.42, rub: 0.6 }); if (q.rest) { q.st = 'food'; q.vx = 0; q.life = 400; S.emit('sfx', 'land', p.fighter); return; } if (q.y < p.y - 60 || q.vy < 0) crewBite(q, G, { dmg: 3 + 2 * n, bkb: 22 + 4 * n, kbg: 40, angle: 75, effect: n >= 3 ? 'fire' : undefined }, 40);
      if (q.vy > 0 && Math.abs(q.x - p.x - p.facing * 22) < 40 && q.y > p.y - 44 && q.y < p.y - 2 && p.stocks > 0 && !(p.hitstun > 0) && !p.ledge && !(p.action && /grabbed|respawn|knockdown/.test(p.action.type))) { const o = ownOf(p); G.gone(q); o.cake = Math.min(4, n + 1); S.emit('sfx', 'key', 0.8 + 0.3 * o.cake); S.emit('fx', 'ring', p.x + p.facing * 30, p.y - 26, { dur: 12, color: o.cake > 2 ? '#ff7a1f' : S.pink, r: 24 + 6 * o.cake }); if (o.cake === 4) { p.twinkle = 30; S.emit('sfx', 'twinkle'); } } return;
    }
    crewFall(q, G); for (const v of G.players()) { if (v.stocks <= 0 || !(v.hp > 0) || v.hitstun > 0 || (v.action && /grabbed|respawn/.test(v.action.type)) || Math.abs(v.x - q.x) > 28 || Math.abs(v.y + 40 - q.y - q.r) > 30) continue; v.hp = Math.max(0, v.hp - 4 - 3 * n); G.gone(q); S.emit('sfx', 'heal'); S.emit('fx', 'star', v.x, v.y - 40, { dur: 18, r: 26 }); return; }
  },
  // Pepper: it grows, it hangs in the air, and it is patient.
  pepper(q, p, G, S) { q.vx *= 0.93; q.vy *= 0.93; q.x += q.vx; q.y += q.vy; q.r = Math.min(q.most, q.r + 0.9); const N = q.nose; for (const v of crewFoes(q, G)) { if (!G.near(q.x, q.y, q.r * 0.9, v) || N[v.id] < 0) continue; N[v.id] = (N[v.id] || 0) + 1; if (N[v.id] < 24) continue; N[v.id] = -1; G.strike(p.id, v, { dmg: 3, bkb: 0, kbg: 0, angle: 80, effect: 'stun', stun: 30 }, q.x, q.y); S.emit('sfx', 'puff'); S.emit('fx', 'puff', v.x + v.facing * 22, v.y - 46, { dur: 16, color: '#ffffff', r: 20 }); } },
  // The moon: round him, on its way out and back (sent), tight and fast (tight), or somewhere else because somebody hit it (lost).
  moon(q, p, G, S) {
    q.a = (q.a || 0) + (q.st === 'tight' ? 0.42 : 0.056); const ox = p.x + Math.cos(q.a) * (q.st === 'tight' ? 44 : 68), oy = p.y - 16 + Math.sin(q.a) * (q.st === 'tight' ? 15 : 21);
    if (q.st === 'sent') { q.t++; const u = q.t / 62, g = u * Math.PI * 2, bx = q.x0 + (p.x - q.x0) * u, by = q.y0 + (p.y - 16 - q.y0) * u, px = q.x; q.x = bx + q.d * (1 - Math.cos(g)) * 148; q.y = by - Math.sin(g) * 34 + (q.tilt || 0) * Math.sin(Math.PI * u) * 130; q.vx = q.x - px; if (q.t === 31) q.bit = {}; crewBite(q, G, { dmg: 9, bkb: 32, kbg: 76, angle: 48 }, 30, 16); if (u >= 1) { q.st = ''; q.a = 0; } }
    else if (q.st === 'lost') { q.x += q.vx; q.y += q.vy; q.vx *= 0.95; q.vy *= 0.95; if (--q.t <= 0) q.st = ''; } else { q.vx = 0; q.x += (ox - q.x) * 0.5; q.y += (oy - q.y) * 0.5; if (q.st !== 'tight') crewBite(q, G, { dmg: 3, bkb: 26, kbg: 34, angle: 62 }, 54, 11); }
    if (q.st === 'lost' || q.st === 'tight') return; const B = G.blow(q, 11); if (B) { q.st = 'lost'; q.t = 80; q.vx = B.dir * (9 + B.dmg * 0.5); q.vy = -3; }
  },
  scrap(q, p, G, S) {
    let t = null, best = 300; for (const v of crewFoes(q, G)) if (v.pole && v.pole.by === p.id) { const d = Math.hypot(v.x - q.x, v.y - 12 - q.y); if (d < best) { best = d; t = v; } } if (t) { q.vx += (t.x - q.x) / (best || 1) * 0.75; q.vy += (t.y - 12 - q.y) / (best || 1) * 0.75; const v = Math.hypot(q.vx, q.vy); if (v > 12) { q.vx *= 12 / v; q.vy *= 12 / v; } } else q.vy += 0.3; const py = q.y; q.x += q.vx; q.y += q.vy; q.turn = (q.turn || 0) + 0.26;
    if (crewBite(q, G, { dmg: q.dmg, bkb: 26, kbg: 58, angle: 48 }, 999)) { G.gone(q); return; } if (crewOut(q, G)) { G.gone(q); return; } for (const s of G.platforms()) if (!s.gone && q.x > s.x && q.x < s.x + s.w) { const y = G.floor(s, q.x); if (py + q.r <= y + 1 && q.y + q.r > y) { S.emit('fx', 'clank', q.x, y - 4); S.emit('sfx', 'block'); G.gone(q); return; } }
  },
};
export const TRAITS_C = {
  // Strings: jump held on the way down, and he hangs from the cross for up to 76 updates, whatever else he does.
  strings: { step(p, G, S) { const o = ownOf(p), i = p.input || {}; if (!G.crew(p, 'bar')) crewNew(p, G, S, 'bar', { x: p.x, y: p.y - 158, r: 16, ground: 'pass', more: { tilt: 0 } }); if (o.cut > 0 && --o.cut === 0) { S.emit('sfx', 'key', 1.6); S.emit('fx', 'star', p.x, p.y - 158, { dur: 16, r: 18 }); } if (p.onGround || p.ledge) o.hang = 0; o.up = false; if (p.onGround || p.ledge || p.helpless || p.hitstun > 0 || p.action || !i.jump || p.vy < 0 || o.cut > 0 || o.hang >= 76) return; o.hang = (o.hang || 0) + 1; o.up = true; p.vy = Math.min(p.vy, 0.4); p.noGrav = true; p.fastFalling = false; } },
  // Orbit: the tank fills up on the ground; there is always one moon.
  orbit: { step(p, G, S) { const o = ownOf(p); if (o.fuel === undefined) o.fuel = 100; if (p.onGround || p.ledge) o.fuel = Math.min(100, o.fuel + 2.4); if (!G.crew(p, 'moon')) crewNew(p, G, S, 'moon', { x: p.x + 60, y: p.y - 16, r: 12, ground: 'pass', more: { a: 0, st: '', vx: 0, vy: 0 } }); } },
  // Magnus: his blows leave a charge for eight seconds (v.pole = { s: its sign, t, by }), and whoever carries one is pushed off or drawn in, the nearer the more.
  magnus: {
    step(p, G) { const o = ownOf(p); if (!o.pole) o.pole = 1; for (const v of G.players()) { const c = v.pole; if (!c || c.by !== p.id) continue; if (--c.t <= 0 || v.stocks <= 0) { v.pole = null; continue; } if (!G.free(v) || v.ledge || v.hitstun > 0 || p.hitstun > 0) continue; const dx = v.x - p.x, dy = v.y - p.y, d = Math.hypot(dx, dy); if (d > 270 || d < 30) continue; const k = (c.s === o.pole ? 1 : -1) * 0.62 * (1 - d / 270), cap = v.onGround ? 5 : 6.5; if (Math.abs(v.vx) < cap || Math.sign(v.vx) !== Math.sign(dx * k)) v.vx += dx / d * k * (v.onGround ? 1.5 : 1); if (!v.onGround) v.vy += dy / d * k * 0.6; } },
    struck(p, v, dealt, x, G, S) { if (dealt < 1) return; const o = ownOf(p); if (!v.pole || v.pole.s !== o.pole) S.emit('fx', 'ring', v.x, v.y - 16, { dur: 12, color: o.pole > 0 ? '#ff4a5a' : '#4a9aff', r: 34 }); v.pole = { s: o.pole || 1, t: 480, by: p.id }; },
  },
  // Flambe has nothing to do all the time but to stand under his pancake.
  flambe: { step(p) { const o = ownOf(p); if (o.cake === undefined) o.cake = 0; } },
};
