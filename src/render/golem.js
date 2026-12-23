import { fiSil, fiLimb, fiPoly, fiInked, fiPart, fiEyes, fiMouth } from './ink.js';
// Golem's drawing (ROADMAP M2-FTR-GOLEM): boulders held together by habit. Broad shoulders with moss on them, a head hardly bigger than an eye between them, a sprout on top, fists like rocks.
// Same frame and same F as src/render/fighters.js: facing right, hips at 0, 0. F.stored (0-1) = how much punch is wound up: the cracks in the near fist light up.
const GO_ROCK = [[-0.96, -0.24], [-0.6, -0.86], [0.12, -1.02], [0.78, -0.7], [1.02, 0.06], [0.66, 0.82], [-0.2, 1], [-0.86, 0.52]], GO_LIT = [[-0.78, -0.2], [-0.5, -0.72], [0.1, -0.86], [0.6, -0.58], [0.3, -0.2], [-0.3, -0.06]];
function goBoulder(c, F, x, y, r, a, fill, lit, w = 3) {   // one rock: outline, body, the facet that faces the light, a shaded foot
  const s = Math.sin(a), k = Math.cos(a), put = (L, q) => L.map(([u, v]) => [x + (u * k - v * s) * r * q, y + (u * s + v * k) * r * q]); fiPoly(c, put(GO_ROCK, 1)); if (F.sil) { fiSil(c, F); return; }
  c.strokeStyle = F.ink; c.lineWidth = w; c.stroke(); c.fillStyle = fill; c.fill(); if (!lit) return;
  fiPoly(c, GO_LIT.map(([u, v]) => [x + u * r + F.rimX * 0.7, y + v * r + F.rimY * 0.4])); c.fillStyle = lit; c.fill();   // the light does not turn with the rock
}
function goCracks(c, F, x, y, r, L, col, w = 1.4) { if (F.sil) return; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const P of L) P.forEach(([u, v], i) => (i ? c.lineTo(x + u * r, y + v * r) : c.moveTo(x + u * r, y + v * r))); c.stroke(); }
function goMoss(c, F, x, y, r, n) {   // a tuft that hangs over the edge of a rock
  const top = [[-0.92, -0.3], [-0.62, -0.96], [0.1, -1.14], [0.82, -0.8], [0.98, -0.26]], drip = []; for (let i = 0; i <= n * 2; i++) drip.push([0.98 - 1.9 * i / (n * 2), i % 2 ? 0.16 + 0.16 * ((i * 7) % 3) : -0.24]);
  const P = L => L.map(([u, v]) => [x + u * r, y + v * r]); fiPart(c, F, P([...top, ...drip]), F.cl.mossShade, 2.6); if (F.sil) return; fiPoly(c, P([[-0.78, -0.36], [-0.54, -0.84], [0.1, -1], [0.7, -0.7], [0.72, -0.4], [0.36, -0.3], [0.1, -0.5], [-0.24, -0.26], [-0.46, -0.46]])); c.fillStyle = F.cl.moss; c.fill();
}
function goArm(c, F, j, near, rx) {
  const sy = F.shoulderY, fill = near ? F.far : F.dark, lit = F.sil ? null : near ? F.col : F.far, E = [j.ex + rx * 0.4, sy + j.ey], H = [j.hx, sy + j.hy], a = Math.atan2(H[1] - E[1], H[0] - E[0]), s = Math.sin(a), k = Math.cos(a), at = (u, v) => [E[0] + u * k - v * s, E[1] + u * s + v * k];
  fiInked(c, F, (dx, dy, q) => fiLimb(c, [[rx, sy], E], [11 * q, 9 * q], dx, dy), fill, lit); fiPart(c, F, [at(-5, -3.4), at(-1, -5.4), at(9, -8), at(11, 8), at(-1, 5.4), at(-5, 3)], fill); if (!F.sil) { fiPoly(c, [at(-3, -2.8), at(0, -4), at(8, -6.2), at(8.4, -1), at(-2, -0.4)]); c.fillStyle = lit; c.fill(); }
  goBoulder(c, F, H[0] + k * 1.5, H[1] + s * 1.5, 10.6, a, fill, lit); const g = near && F.stored ? F.stored : 0, hot = g > 0 ? (g >= 1 && F.t % 20 < 10 ? '#fffbe0' : F.cl.moss) : F.ink;
  if (g > 0 && !F.sil) { c.save(); c.globalAlpha *= 0.25 + 0.3 * g; c.fillStyle = F.cl.moss; c.beginPath(); c.arc(H[0], H[1], 13 + 7 * g + (g >= 1 ? Math.sin(F.t * 0.5) * 2 : 0), 0, Math.PI * 2); c.fill(); c.restore(); }
  goCracks(c, F, H[0] + k * 1.5, H[1] + s * 1.5, 10.6, [[[0.86, -0.2], [0.34, -0.06], [0.42, 0.34], [0.02, 0.62]], [[0.34, -0.06], [-0.1, -0.3]]], hot, g > 0 ? 1.4 + g * 1.4 : 1.4);
}
function goSeg(A, B) { const l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, k = (B[0] - A[0]) / l, s = (B[1] - A[1]) / l; return { l, at: (u, v) => [A[0] + u * k - v * s, A[1] + u * s + v * k] }; }   // u along the bone, v across it
function goLeg(c, F, j, near, rx) {   // two blocks and a slab
  const fill = near ? F.far : F.dark, lit = near ? F.col : F.far, T = goSeg([rx, 0], [j.kx, j.ky]), Q = goSeg([j.kx, j.ky], [j.fx, j.fy - 2]), a = Math.atan2(j.fx - j.kx, j.fy - j.ky), t = T.at, q = Q.at, side = F.rimX > 0 ? -1 : 1;
  fiPart(c, F, [q(-4, -5), q(3, -7.4), q(Q.l * 0.7, -9.4), q(Q.l + 1, -9.6), q(Q.l + 1, 9.6), q(Q.l * 0.6, 9), q(3, 7), q(-4, 4.6)], fill); if (!F.sil) { fiPoly(c, [q(0, 4.6 * side), q(4, 5.4 * side), q(Q.l * 0.72, 7.2 * side), q(Q.l * 0.66, 0.6 * side), q(1, -0.6 * side)]); c.fillStyle = lit; c.fill(); }
  c.save(); c.translate(j.fx, j.fy - 1.4); c.rotate(Math.max(-1, Math.min(1, a * -0.22))); fiPart(c, F, [[-11.5, -6.4], [9, -6.4], [14, -1], [14, 4], [-12, 4], [-13, -1]], fill); if (!F.sil) { fiPoly(c, [[-10, -5], [8, -5], [11.4, -1.4], [-11, -1.4]]); c.fillStyle = lit; c.fill(); } c.restore();
  fiPart(c, F, [t(-5, -7), t(3, -10), t(T.l * 0.62, -9.4), t(T.l + 3, -5), t(T.l + 3, 5), t(T.l * 0.6, 9), t(2, 9.4), t(-5, 6)], fill); if (!F.sil) { fiPoly(c, [t(-2, 5.6 * side), t(3, 7.8 * side), t(T.l * 0.6, 7.4 * side), t(T.l * 0.8, 1.4 * side), t(2, -1.4 * side)]); c.fillStyle = lit; c.fill(); }
}
export function drawRockHead(c, F) {   // also the picture on tiles and in the corner of the screen
  const R = F.head, y = F.headY + R * 0.34, x = R * 0.24, s = R / 15, P = L => L.map(([u, v]) => [x + u * R, y + v * R]), sway = Math.sin(F.t * 0.09) * 0.12 + (F.blow || 0) * 0.3; c.save(); c.lineJoin = 'round';
  const tip = [0.06 + sway * 1.4, -1.98]; if (!F.sil) { c.lineCap = 'round'; c.strokeStyle = F.ink; c.lineWidth = 5; c.beginPath(); c.moveTo(x - R * 0.06, y - R * 0.86); c.quadraticCurveTo(x, y - R * 1.5, x + tip[0] * R, y + tip[1] * R); c.stroke(); c.strokeStyle = F.cl.mossShade; c.lineWidth = 2.2; c.stroke(); }
  for (const [d, l] of [[-1, 1.02], [1, 0.86]]) { const q = [[0, 0.1], [0.34 * d, -0.36], [0.86 * l * d, -0.5], [1.12 * l * d, -0.24], [0.72 * d, 0.06], [0.3 * d, 0.16]].map(([u, v]) => [u + tip[0], v + tip[1] + d * sway * 0.5]); fiPart(c, F, P(q), F.cl.mossShade, 2.6); if (!F.sil) { fiPoly(c, P([[0.1 * d, -0.02], [0.4 * d, -0.26], [0.84 * l * d, -0.38], [0.94 * l * d, -0.26], [0.5 * d, -0.06]].map(([u, v]) => [u + tip[0], v + tip[1] + d * sway * 0.5]))); c.fillStyle = F.cl.moss; c.fill(); } }   // the sprout
  fiInked(c, F, (dx, dy, k) => fiPoly(c, [[-1, -0.3], [-0.62, -0.92], [0.16, -1.04], [0.82, -0.78], [1.06, -0.14], [1.12, 0.52], [0.66, 1.04], [-0.44, 1.02], [-0.98, 0.5]].map(([u, v]) => [x + u * R * k + dx * 0.8, y + v * R * k + dy * 0.8])), F.far, F.col, 3);
  if (!F.sil) { fiEyes(c, F, x + R * 0.26, y + R * 0.06, s * 1.02); if (F.mood !== 'hurt' && F.mood !== 'out') { fiPoly(c, P([[-0.56, -0.6], [1.08, -0.62], [1.12, -0.26], [0.32, -0.18], [-0.5, -0.32]])); c.fillStyle = F.far; c.strokeStyle = F.ink; c.lineWidth = 2; c.stroke(); c.fill(); } fiMouth(c, F, x + R * 0.36, y + R * 0.68, s * 0.94); }
  c.restore();
}
export function drawRock(c, F, weapon) {   // weapon = draws a held item
  const sy = F.shoulderY, lit = F.sil ? null : F.col; c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  goLeg(c, F, F.fLeg, false, 6); goArm(c, F, F.fArm, false, 11); goBoulder(c, F, 15, sy - 8, 13, 0.4, F.dark, F.sil ? null : F.far); goMoss(c, F, 15, sy - 9, 12.6, 4);
  const body = [[-15, sy - 13], [-3, sy - 18], [15, sy - 14], [22, sy - 3], [19.5, sy + 9], [14.5, -2], [10, 7], [-9, 7], [-15, -2], [-20, sy + 8], [-22, sy - 3]]; fiPart(c, F, body, F.far, 3.2);
  if (!F.sil) {
    fiPoly(c, [[-9, sy - 13], [0, sy - 16], [13, sy - 12], [18.5, sy - 3], [11, sy + 3], [3, sy - 3], [-8, sy + 1]]); c.fillStyle = F.col; c.fill(); fiPoly(c, [[-18, sy + 6], [-6, sy + 8], [-1, 3.5], [-8, 5.4], [-13.4, -2.6]]); c.fillStyle = F.dark; c.fill(); fiPoly(c, [[3, sy + 6], [16, sy + 5], [11.6, -2], [6, 4]]); c.fillStyle = F.col; c.globalAlpha *= 0.55; c.fill(); c.globalAlpha /= 0.55;
    goCracks(c, F, 0, 0, 1, [[[19, sy - 2], [11, sy + 3], [3, sy - 3], [-3, sy + 4], [-1, sy + 11]], [[11, sy + 3], [12.5, sy + 10], [9, sy + 14]]], F.ink, 1.5);
  }
  drawRockHead(c, F); goLeg(c, F, F.nLeg, true, -5); if (F.weapon) weapon(c, F); goArm(c, F, F.nArm, true, -8); goBoulder(c, F, -11, sy - 6, 15, -0.3, F.far, lit, 3.2); goCracks(c, F, -11, sy - 6, 15, [[[0.9, 0.12], [0.4, 0.2], [0.2, 0.56]]], F.ink); goMoss(c, F, -11, sy - 7.4, 14.4, 5); c.restore();
}
