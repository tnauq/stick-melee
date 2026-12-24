import { Math } from './exact.js';
import { STAGES } from '../data/stages.js';
// Stages that live (ROADMAP M2-STG-14, owner decision 47): moving parts, parts that give way under a load, holes, a tide and hazards, all described as data (src/data/living.js) and played here. Pure but for what is on the
// platforms and players themselves (load, sway, tip, holes; actT, wet), so snapshots, rollback and replays carry everything. Offsets: dx to the right, dy upwards, from the main stage's left edge and top.
//   motion (of the main stage, a body or a platform); hz: true = it only moves while the hazards are on (without them it stays where the round begins)
//     keys: [[t, dx, dy, slope?], ...] in a round of `every`: it goes smoothly from one to the next and back to the first; out: [[from, to], ...] = in these updates of the round it is not there at all; leave = when in the round it sets off with whoever stands on it (a sign, src/render/signs.js)
//     wheel: { r, phase, steps, go, rest, dir }  on a circle: `steps` to a turn, each takes `go` updates, then it stands for `rest`; ry = another radius upwards
//     belt: { from, to, v, phase }  travels from `from` to `to` and begins again
//   load: { give, k, damp }  sinks by `give` under one player (more under two) and swings back;  scale: { mate, max, v }  a pair of scales with platform `mate`;  tip: { wobble, back }  with two on it, it wobbles, then drops them and is gone for a while
//   bounce: v  throws up whoever lands on it (held down: he falls through);  roll: v  carries whoever stands on it sideways, without moving itself
// S.holes = [{ dx, w, every, at, dur, warn, alt, pick }]  a trapdoor in the main stage; S.ice = { panels: [[dx, w]], hard, hits, back }  a hole where somebody has landed hard twice, until it has frozen over
// S.tide = { every, keys: [[t, level]], calm, drift, reach }  water that comes and goes; S.bumpers = [{ dx, dy, r, kick }]
// S.acts = the hazards, each { id, every, at, warn, dur, box: [x0, y0, x1, y1] | ball: [x, y, r], move: [[t, dx, dy], ...], alt: [{...}, ...], pick: [which alternative in which round], hit: { dmg, bkb, kbg, angle, again, electric, dir }, push: [x, y], away: v (from its middle to both sides), lift: v (throws up; on: [platforms] = only whoever stands on these), sound: [warning, go], shake, quiet: no sign of its own }
const smoothK = k => k * k * (3 - 2 * k), FULL = Math.PI * 2, wrapAt = (t, n) => ((t % n) + n) % n;

export function pathAt(m, mf) {   // (exact name) where a piece is at update mf of the match: { dx, dy, slope, gone }
  const o = { dx: 0, dy: 0, slope: undefined, gone: false }, t = m.every ? wrapAt(mf + (m.phase || 0), m.every) : 0;
  if (m.keys) { const K = m.keys; let i = K.length - 1; while (i > 0 && K[i][0] > t) i--; const a = K[i], b = K[i + 1] || [m.every, ...K[0].slice(1)], k = b[0] > a[0] ? smoothK((t - a[0]) / (b[0] - a[0])) : 1, mix = j => a[j] + (b[j] - a[j]) * k; o.dx = mix(1); o.dy = mix(2); if (a[3] !== undefined) o.slope = mix(3); }
  if (m.out) o.gone = m.out.some(([a, b]) => t >= a && t < b);
  if (m.wheel) { const W = m.wheel, c = W.go + W.rest, n = Math.floor(mf / c), a = W.phase + (W.dir || 1) * FULL * (n + smoothK(Math.min(1, (mf - n * c) / W.go))) / W.steps; o.dx += Math.cos(a) * W.r; o.dy += Math.sin(a) * (W.ry || W.r); }
  if (m.belt) { const B = m.belt, L = B.to - B.from; o.dx += B.from + wrapAt(mf * B.v + (B.phase || 0) * L, L); }
  return o;
}
export const livesBy = m => !!(m && (m.keys || m.wheel || m.belt || m.out));
export function putPiece(q, mf, hazards) {   // (exact name) -> the place where q belongs at update mf (its own swing on top); slope and gone are set on q
  const m = q.motion, p = livesBy(m) ? pathAt(m, m.hz && !hazards ? 0 : mf) : null, s = m && m.period ? Math.sin(FULL * mf / m.period + (m.phase || 0)) : 0; let x = q.x0 + (m && m.period ? m.ax * s : 0), y = q.y0 + (m && m.period ? m.ay * s : 0) + (q.sway || 0), gone = (q.off || 0) > 0;
  if (p) { x += p.dx; y -= p.dy; if (p.slope !== undefined) q.slope = p.slope; gone = gone || p.gone; } return { x, y: gone ? 1e5 : y, gone };
}
const weighs = p => (p.s && p.s.weight ? p.s.weight : 100) / 100;
export function giveWay(P, players) {   // (exact name) once per update, before the pieces are put: loads, scales, plates that tip
  const on = P.map(() => 0), heads = P.map(() => 0); players.forEach(p => { if (p.stocks > 0 && p.onGround && p.onPlat >= 0 && p.onPlat < P.length) { on[p.onPlat] += weighs(p); heads[p.onPlat]++; } });
  P.forEach((q, i) => {
    if (q.load) { const L = q.load, goal = L.give * Math.min(1.5, on[i]), k = on[i] ? L.k : L.back || L.k * 3; q.swayV = (q.swayV || 0) + (goal - (q.sway || 0)) * k - (q.swayV || 0) * L.damp; q.sway = (q.sway || 0) + q.swayV; if (!on[i] && Math.abs(q.sway) < 0.05 && Math.abs(q.swayV) < 0.05) q.sway = q.swayV = 0; }
    if (q.scale) { const S = q.scale, d = on[i] - on[S.mate], goal = d > 0.02 ? S.max : d < -0.02 ? -S.max : 0, n = Math.max(-S.v, Math.min(S.v, (goal - (q.sway || 0)) * 0.05)); q.sway = (q.sway || 0) + n; P[S.mate].sway = -q.sway; }
    if (q.tip) { if (q.off > 0) q.off--; else { q.tipT = heads[i] >= 2 ? (q.tipT || 0) + 1 : Math.max(0, (q.tipT || 0) - 2); if (q.tipT >= q.tip.wobble) { q.off = q.tip.back; q.tipT = 0; } } }
  });
}
// ---- the hazards ----
export function actAt(A, mf) {   // (exact name) -> null, or { n: which round, t: updates since it began (negative: it is still warning), v: which alternative, k: 0 .. 1 }
  const n = Math.floor(mf / A.every), t = mf - n * A.every - A.at; if (t < -A.warn || t >= A.dur) return null; const v = A.alt ? (A.pick ? A.pick[n % A.pick.length] : n % A.alt.length) : 0; return { n, t, v, k: Math.max(0, t / A.dur), A: A.alt ? Object.assign({}, A, A.alt[v]) : A };
}
export function actsAt(S, mf) { return (S.acts || []).map(A => actAt(A, mf)).filter(Boolean); }   // (exact name)
export function actShape(q, m, t = Math.max(0, q.t)) {   // (exact name) where it is, in the world: { box: [left, top, right, bottom] } or { ball: [x, y, r] }; m = the main stage's platform
  const A = q.A; let dx = 0, dy = 0; if (A.move) { const K = A.move; let i = K.length - 1; while (i > 0 && K[i][0] > t) i--; const a = K[i], b = K[i + 1] || a, k = b[0] > a[0] ? Math.min(1, (t - a[0]) / (b[0] - a[0])) : 0; dx = a[1] + (b[1] - a[1]) * k; dy = a[2] + (b[2] - a[2]) * k; }
  const x = m.x0 === undefined ? m.x : m.x0, y = m.y0 === undefined ? m.y : m.y0; return A.ball ? { ball: [x + A.ball[0] + dx, y - A.ball[1] - dy, A.ball[2]] } : { box: [x + A.box[0] + dx, y - A.box[3] - dy, x + A.box[2] + dx, y - A.box[1] - dy] };
}
export function touches(F, C) {   // a shape and a body (hurtCapsule)
  if (F.ball) { const [x, y, r] = F.ball, vx = C.x2 - C.x1, vy = C.y2 - C.y1, l = vx * vx + vy * vy, u = l > 0 ? Math.max(0, Math.min(1, ((x - C.x1) * vx + (y - C.y1) * vy) / l)) : 0; return Math.hypot(C.x1 + vx * u - x, C.y1 + vy * u - y) < r + C.r; }
  const [l, t, r, b] = F.box; for (const u of [0, 0.5, 1]) { const x = C.x1 + (C.x2 - C.x1) * u, y = C.y1 + (C.y2 - C.y1) * u; if (Math.hypot(x - Math.max(l, Math.min(r, x)), y - Math.max(t, Math.min(b, y))) < C.r) return true; } return false;
}
export function holesAt(S, m, mf, hazards) {   // (exact name) the gaps in the main stage now: [[left, right], ...] in the world, or null
  const L = []; if (S.holes && hazards) S.holes.forEach(H => { const q = actAt(H, mf); if (q && q.t >= 0) L.push([m.x + q.A.dx, m.x + q.A.dx + q.A.w]); }); if (S.ice && m.ice) S.ice.panels.forEach(([dx, w], i) => { if (m.ice[i].t > 0) L.push([m.x + dx, m.x + dx + w]); }); return L.length ? L : null;
}
export const holed = (s, x) => !!s.holes && s.holes.some(h => x > h[0] && x < h[1]);   // (exact name) is there nothing to stand on at x?
export function tideAt(S, mf, hazards) {   // (exact name) how high the water stands above the main stage's top (negative: below it)
  const T = S.tide; if (!T) return -1e5; if (!hazards) return T.calm; return pathAt({ every: T.every, keys: T.keys.map(([t, v]) => [t, v, 0]) }, mf).dx;
}
export function wetAt(S, m, mf, hazards, x) { const y = tideAt(S, mf, hazards); return y > -1e4 && x > m.x - S.tide.reach && x < m.x + m.w + S.tide.reach ? m.y - y : 1e5; }   // the surface over x, in the world; far below where there is no water

// G = what the game lends (livingApi in index.html): players(), platforms(), mf(), on: the hazards are on, body(p): his capsule, hit(p, x, y, H, dir), stop(p): whatever he does ends, busy(p): nothing can touch him now, emit(...)
export function stepLiving(key, G) {   // (exact name) once per update, after the players have moved and with the other hazards
  const S = STAGES[key]; if (!S || !S.lives) return; const P = G.platforms(), m = P[0], mf = G.mf(), on = G.on();
  G.players().forEach(p => {
    const q = p.onGround && p.onPlat >= 0 ? P[p.onPlat] : null; if (!q || p.stocks <= 0 || p.hitstop > 0 || (p.action && /grabbed|respawn/.test(p.action.type))) return; if (q.roll) p.x += q.roll;
    if (q.bounce) { G.stop(p); p.onGround = false; p.y -= 3; p.vy = -q.bounce; p.jumps = p.s.airJumps; p.fastFalling = false; q.boing = mf; G.emit('fx', 'ring', p.x, p.y + 40, { dur: 14, color: '#ffffff', r: 44 }); G.emit('sfx', 'boing'); }
  });
  P.forEach(q => { if (q.tip && q.tipT > 0 && q.tipT % 12 === 0) G.emit('sfx', 'key', 0.7 + q.tipT / q.tip.wobble); if (q.tip && q.off === q.tip.back) G.emit('sfx', 'throw'); });
  if (S.ice && m.ice) m.ice.forEach((q, i) => { if (q.t > 0 && --q.t === 0) { q.n = 0; G.emit('sfx', 'twinkle'); G.emit('fx', 'ring', m.x + S.ice.panels[i][0] + S.ice.panels[i][1] / 2, m.y, { dur: 18, color: '#bfe9ff', r: S.ice.panels[i][1] * 0.6 }); } });
  if (S.tide) swim(S, m, mf, on, G); if (S.bumpers) bump(S, m, mf, G); if (!on) return;
  if (S.holes) S.holes.forEach(H => { const q = actAt(H, mf); if (!q) return; if (q.t === -H.warn) G.emit('sfx', 'key', 0.6); if (q.t === 0) G.emit('sfx', 'land'); });
  actsAt(S, mf).forEach(q => {
    const A = q.A, F = actShape(q, m), mx = F.ball ? F.ball[0] : (F.box[0] + F.box[2]) / 2, my = F.ball ? F.ball[1] : (F.box[1] + F.box[3]) / 2; if (A.sound && q.t === -A.warn && A.sound[0]) G.emit('sfx', ...[].concat(A.sound[0])); if (A.sound && q.t === 0 && A.sound[1]) G.emit('sfx', ...[].concat(A.sound[1])); if (A.shake && q.t === 0) G.emit('shake', A.shake); if (q.t < 0) return;
    if (A.live && (q.t < A.live[0] || q.t >= A.live[1])) return;   // it can be seen for longer than it does anything
    G.players().forEach(p => {
      if (p.stocks <= 0 || p.hitstop > 0 || G.busy(p) || (p.ledge && !A.ledge) || (A.on ? !p.onGround || !A.on.includes(p.onPlat) : !touches(F, G.body(p)))) return; if (A.away) p.x += A.away * (1 - q.k) * (p.shielding ? 0.4 : 1) * (Math.sign(p.x - mx) || 1);
      if (A.push) { p.x += A.push[0] * (p.shielding ? 0.4 : 1); if (A.push[1] && !p.onGround) p.vy -= A.push[1]; if (p.onGround && A.push[1] > 0.5) { p.onGround = false; p.y -= 2; p.vy = -A.push[1] * 8; } }
      if (A.lift && !(p.actT > mf)) { p.actT = mf + 40; G.stop(p); p.onGround = false; p.y -= 3; p.vy = -A.lift; p.jumps = p.s.airJumps; p.fastFalling = false; G.emit('sfx', 'boing'); }
      if (A.hit && !(p.actT > mf)) { p.actT = mf + (A.hit.again || 45); const d = A.hit.dir === 'out' ? Math.sign(p.x - m.x - m.w / 2) || 1 : A.hit.dir === 'in' ? Math.sign(m.x + m.w / 2 - p.x) || 1 : A.hit.dir || Math.sign(p.x - mx) || 1; G.hit(p, mx, my, A.hit, d); }
    });
  });
}
function swim(S, m, mf, on, G) {   // water carries: whoever is in it sinks slowly, drifts a little, and can jump out of it again and again
  G.players().forEach(p => { const y = wetAt(S, m, mf, on, p.x), was = p.wet; p.wet = p.stocks > 0 && !p.ledge && p.y + 34 > y && !(p.action && /grabbed|respawn/.test(p.action.type)); if (p.wet !== !!was && p.stocks > 0 && y < 1e4 && Math.abs(p.vy) > 2.5) { G.emit('fx', 'ring', p.x, y, { dur: 16, color: '#bfeaff', r: 40 }); G.emit('sfx', 'puff'); }
    if (!p.wet || G.busy(p)) return; if (!p.onGround) { if (!(p.hitstun > 0)) { p.vy = Math.min(p.vy * 0.9, p.y + 10 > y ? 1.6 : 2.4); p.helpless = false; p.fastFalling = false; p.jumps = Math.max(p.jumps, 1); } p.x += S.tide.drift; } else p.vx *= 0.93; });
}
function bump(S, m, mf, G) {   // round things that kick whoever touches them; the kick goes away from their middle
  S.bumpers.forEach((B, i) => { const x = m.x + B.dx, y = m.y - B.dy; G.players().forEach(p => { if (p.stocks <= 0 || p.hitstop > 0 || p.bumpT > mf || G.busy(p) || p.ledge || !touches({ ball: [x, y, B.r] }, G.body(p))) return; const dx = p.x - x, dy = p.y - 10 - y, l = Math.hypot(dx, dy) || 1; p.bumpT = mf + 14; G.stop(p); p.onGround = false; p.vx = dx / l * B.kick; p.vy = dy / l * B.kick - 3; p.fastFalling = false; m.kicked = m.kicked || []; m.kicked[i] = mf; G.emit('sfx', 'boing'); G.emit('fx', 'ring', x, y, { dur: 12, color: '#ffffff', r: B.r + 16 }); }); });
}
export function hardLanding(key, p, v, G) {   // (exact name) ice: whoever comes down fast cracks the panel under his feet; the second time it breaks
  const S = STAGES[key], m = G.platforms()[0]; if (!S || !S.ice || p.onPlat !== 0 || v < p.s.maxFall * S.ice.hard || !G.on()) return; const i = S.ice.panels.findIndex(([dx, w]) => p.x > m.x + dx && p.x < m.x + dx + w); if (i < 0) return; const q = m.ice[i]; if (q.t > 0 || q.at > G.mf() - 20) return;
  q.n++; q.at = G.mf(); G.emit('sfx', 'glass'); if (q.n >= S.ice.hits) { q.t = S.ice.back; G.emit('shake', 6); G.emit('fx', 'boom', m.x + S.ice.panels[i][0] + S.ice.panels[i][1] / 2, m.y + 8, { dur: 18, color: '#d8f4ff', r: 50 }); }
}
// ---- what a CPU has to know: stretches of the ground that will hurt or be gone within `soon` updates ----
export function badGround(key, G, soon = 46) {   // (exact name) -> [{ x, r, jump }] in the world; jump = low and moving: over it rather than away from it
  const S = STAGES[key]; if (!S || !S.lives || !G.on()) { const m0 = G.platforms()[0]; return m0.holes ? m0.holes.map(([a, b]) => ({ x: (a + b) / 2, r: (b - a) / 2 + 16 })) : []; } const m = G.platforms()[0], mf = G.mf(), L = (m.holes || []).map(([a, b]) => ({ x: (a + b) / 2, r: (b - a) / 2 + 16 }));
  (S.holes || []).forEach(H => { const q = actAt(H, mf); if (q && q.t < 0 && q.t > -soon) L.push({ x: m.x + q.A.dx + q.A.w / 2, r: q.A.w / 2 + 18 }); });
  actsAt(S, mf).forEach(q => {
    const A = q.A; if (q.t < -soon || (!A.hit && !A.push && !A.away) || (A.live && q.t >= A.live[1])) return; const box = t => { const F = actShape(q, m, Math.max(0, Math.min(A.dur, t))); return F.box || [F.ball[0] - F.ball[2], F.ball[1] - F.ball[2], F.ball[0] + F.ball[2], F.ball[1] + F.ball[2]]; };
    const span = (a, b) => { const p = box(a), z = box(b); return [Math.min(p[0], z[0]), Math.min(p[1], z[1]), Math.max(p[2], z[2]), Math.max(p[3], z[3])]; }; let F = span(q.t, q.t + (A.move ? soon / 4 : 8)); if (A.move) { const way = span(Math.max(0, q.t), A.dur); if (way[2] - way[0] < m.w * 0.8) F = way; }   // a short way: out of all of it; a long one: over what comes
    const [l, t, r, b] = F; if (b < m.y - 78 || t > m.y) return; const wide = r - l > m.w * 0.7; L.push({ x: (l + r) / 2, r: (r - l) / 2 + 24, jump: m.y - t < 84 && (!!A.move || wide), wide, now: q.t > -14 });
  });
  return L;
}
