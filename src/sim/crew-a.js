// Companions and traits (src/sim/crew.js): Rook, Mop, Snowball, Hive.
import { Math } from './exact.js';
import { ownOf, clampTo, crewFall, crewOut, crewFoes, crewBite, crewUnder, crewNew } from './crew-kit.js';
export const towerHome = (p, G, S, q) => { const o = ownOf(p); o.bare = 0; o.back = 0; o.g = 40; G.undo(p, 'stance'); if (q) G.gone(q); S.emit('sfx', 'block'); S.emit('fx', 'ring', p.x + p.facing * 20, p.y - 10, { dur: 12, color: S.pink, r: 40 }); };

export const CREW_A = {
  // ---- Rook ---- his shield, thrown or kicked: it slides, lies, and everybody may give it a push. Called (q.home) it comes back by itself.
  tower(q, p, G, S) {
    q.age = (q.age || 0) + 1; if (q.home) {
      const dx = p.x - q.x, dy = p.y + 8 - q.y, d = Math.hypot(dx, dy) || 1, v = Math.min(16, 3 + q.home++ * 0.55); q.vx = dx / d * v; q.vy = dy / d * v; q.x += q.vx; q.y += q.vy; crewBite(q, G, { dmg: 8, bkb: 34, kbg: 60, angle: 55 }, 60);
    } else {
      crewFall(q, G, { g: 0.55, rub: 0.97, hop: 0.24 }); const B = G.blow(q, 20); if (B) { q.vx = B.dir * (4.5 + B.dmg * 0.5); q.vy = -(1.5 + B.dmg * 0.12); q.bit = {}; q.soft = 1; }
      if (Math.abs(q.vx) > 3) crewBite(q, G, q.soft ? { dmg: 5, bkb: 24, kbg: 50, angle: 60 } : { dmg: 12, bkb: 30, kbg: 74, angle: 46 }, 90);
    }
    if (q.age > 24 && p.stocks > 0 && !(p.hitstun > 0) && Math.hypot(p.x - q.x, p.y + 12 - q.y) < 36) { towerHome(p, G, S, q); return; } if (q.age > 900 && !q.home) q.home = 1; if (crewOut(q, G)) { G.gone(q); ownOf(p).back = 200; }
  },
  // ---- Mop ---- the yellow sign. Whoever runs past it goes down; three blows and it is gone.
  sign(q, p, G, S) {
    crewFall(q, G); if (crewOut(q, G)) { G.gone(q); return; } if (q.tilt) q.tilt *= 0.9; const B = G.blow(q, 18); if (B) { q.tilt = B.dir * 24; if (--q.hp <= 0) { S.emit('fx', 'puff', q.x, q.y, { dur: 20, r: 24 }); S.emit('sfx', 'land', p.fighter); G.gone(q); return; } } if (!q.rest) return;
    const L = q.slip || (q.slip = {}); for (const v of crewUnder(q, G)) { if (v.action || v.hitstun > 0 || v.shielding || Math.abs(v.vx) < 3.4 || L[v.id] > G.mf()) continue; L[v.id] = G.mf() + 130; const d = Math.sign(v.vx); G.strike(p.id, v, { dmg: 4, bkb: 52, kbg: 6, angle: 68 }, v.x, v.y, d); S.emit('sfx', 'boing'); S.emit('particles', v.x, v.y + 36, 6, d, ['#bff0ff', '#ffffff', '#6fd0ff']); }
  },
  // ---- Snowball ---- his own head. It rolls until he comes after it or it comes home.
  snowhead(q, p, G, S) {
    q.age = (q.age || 0) + 1; crewFall(q, G, { g: 0.36, rub: 0.985, hop: 0.45 }); q.turn = (q.turn || 0) + q.vx * 0.07; if (Math.abs(q.vx) > 1.5) crewBite(q, G, { dmg: q.dmg, bkb: 24, kbg: 70, angle: 50 }, 500); if (q.age < 110 && !crewOut(q, G)) return; G.gone(q); const o = ownOf(p); if (o.head) { o.head = 0; S.emit('sfx', 'key', 1.3); }
  },
  // ---- Hive ---- the swarm: home (over his shoulder), go (sent), stay (hovers and stings), fist (it closes, then it hits), lost (somebody has beaten it apart).
  swarm(q, p, G, S) {
    const mf = G.mf(), hx = p.x - p.facing * 30, hy = p.y - 70 + Math.sin(mf * 0.07) * 6; if (q.t > 0) q.t--;
    if (q.st === 'go') { q.x += q.vx; q.y += q.vy; q.vx *= 0.955; q.vy *= 0.955; if (!q.t) { q.st = 'stay'; q.t = 170; } }
    else if (q.st === 'fist') { if (q.t > 12) { q.x -= q.dx * 0.9; q.y -= q.dy * 0.9; } else if (q.t > 3) { q.x += q.dx * 9.5; q.y += q.dy * 9.5; if (q.t === 11) { q.bit = {}; S.emit('sfx', 'throw'); } crewBite(q, G, { dmg: 10, bkb: 34, kbg: 84, angle: q.dy < -0.5 ? 84 : 46 }, 60, 24); } if (!q.t) { q.st = 'stay'; q.t = 120; } }
    else if (q.st === 'stay') { q.y += Math.sin(mf * 0.1) * 0.5; if (!q.t) q.st = 'home'; } else if (q.st === 'lost') { q.x += Math.sin(mf * 0.23) * 1.2; q.y -= 0.35; if (!q.t) q.st = 'home'; }
    else { q.x += clampTo((hx - q.x) * 0.16, -15, 15); q.y += clampTo((hy - q.y) * 0.16, -15, 15); }
    if (q.st === 'go' || q.st === 'stay') { if (crewBite(q, G, { dmg: 1, quiet: true }, 15, 22)) S.emit('sfx', 'key', 2.4); const B = G.blow(q, 18); if (B) { q.st = 'lost'; q.t = 80 + Math.round(B.dmg * 4); q.x += B.dir * 14; S.emit('particles', q.x, q.y, 10, B.dir, ['#ffd23f', '#1a1408', '#ffffff']); } if (Math.hypot(q.x - p.x, q.y - p.y) > 560) q.st = 'home'; }
  },
  // A jar of honey, then what was in it: a puddle in which people walk as if they had all day.
  honey(q, p, G, S) {
    if (!q.open) { crewFall(q, G, { g: 0.42 }); q.turn = (q.turn || 0) + 0.2; const hit = crewBite(q, G, { dmg: 5, bkb: 18, kbg: 40, angle: 60 }, 500); if (crewOut(q, G)) { G.gone(q); return; } if (hit && !q.rest) { q.vx *= 0.2; } if (!q.rest) return; q.open = 1; q.vx = 0; q.wide = 66; q.life = 330; S.emit('sfx', 'glass'); S.emit('particles', q.x, q.y, 8, 0, ['#ffb52e', '#ffe08a']); return; }
    crewFall(q, G); for (const v of crewUnder(q, G)) { if (Math.abs(v.vx) > 1.7) v.vx *= 0.74; v.dashT = 0; v.running = false; }
  },
};

export const TRAITS_A = {
  // Rook: what comes from the front bounces off while his hands are free (o.g = how much the arm can still take, 40 at most); without his shield he is somebody else (OVERRIDES 'rook:bare').
  rook: {
    step(p, G, S) { const o = ownOf(p); if (o.g === undefined) o.g = 40; o.g = Math.min(40, o.g + 0.17); if (o.bare && o.back > 0 && --o.back === 0) towerHome(p, G, S, null); },
    guard(p, from, dmg, x, G, S) {
      const o = ownOf(p), plant = p.attackType === 'dspecial' && p.variant === null && p.attackFrame > 5, sled = p.attackType === 'sspecial' && !p.variant && p.attackFrame > 6, idle = !(p.attackFrame > 0) && !p.action && !(p.hitstun > 0) && !p.ledge && !p.helpless && !p.shielding && !p.grabInfo;
      if (o.bare || (Math.sign(from.x - p.x) || p.facing) !== p.facing || !(idle || plant || sled) || (o.g <= 0 && !plant)) return false; o.g -= dmg * (plant ? 0.3 : 1); if (!sled) p.vx -= p.facing * Math.min(6, dmg * 0.3);
      S.emit('fx', 'clank', p.x + p.facing * 28, p.y - 14); S.emit('sfx', 'block'); if (o.g <= 0) { o.g = -16; S.emit('sfx', 'boom'); S.emit('fx', 'ring', p.x + p.facing * 24, p.y - 10, { dur: 16, color: '#ff8a5a', r: 50 }); } return true;
    },
  },
  // Snowball: o.m = how much snow he is (0 to 100); three sizes, never anything in between. Every hit knocks some off.
  snow: {
    step(p, G, S) { const o = ownOf(p); if (o.m === undefined) o.m = 50; if (o.m < 50 && G.mf() % 4 === 0) o.m += 0.12; const k = o.m < 34 ? 0 : o.m < 67 ? 1 : 2; if (k === o.k) return; if (o.k !== undefined) { S.emit('sfx', k > o.k ? 'land' : 'puff', p.fighter); S.emit('fx', 'puff', p.x, p.y + 10, { dur: 18, color: '#ffffff', r: 34 }); } o.k = k; if (k === 1) G.undo(p, 'snow'); else G.over(p, { id: 'snow', use: 'snow:' + k }); },
    hurt(p, dealt) { const o = ownOf(p); o.m = Math.max(0, (o.m === undefined ? 50 : o.m) - dealt * 1.15); return false; },
  },
  // Hive: there is always one swarm, and it knows whose it is.
  hive: { step(p, G, S) { if (!G.crew(p, 'swarm')) crewNew(p, G, S, 'swarm', { x: p.x - p.facing * 30, y: p.y - 70, r: 20, ground: 'pass', more: { st: 'home', t: 0 } }); } },
};
