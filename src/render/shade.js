import { fiSil, fiLimb, fiPoly, fiInked, fiPart, fiEyes } from './ink.js';
// Shade's drawing (ROADMAP M2-FTR-SHADE): a wide straw hat over a wrapped face, a cloak of straw, wraps around forearms and shins. The hat is the outline: twice as wide as his shoulders.
// Same frame and same F as src/render/fighters.js: facing right, hips at 0, 0. F.stored (0-1) = how many of the six needles he holds between his fingers.
const KA_WRAP = '#23264a', KA_LIT = '#454b80', KA_STEEL = '#e6edff';
function kaWraps(c, a, b, w, n) {   // bandages along a limb from a to b
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; c.save(); c.lineCap = 'butt'; c.strokeStyle = KA_WRAP; c.lineWidth = w * 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  c.strokeStyle = KA_LIT; c.lineWidth = 1.3; c.beginPath(); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n * l, x = a[0] + ux * k, y = a[1] + uy * k; c.moveTo(x - uy * w + ux * 1.2, y + ux * w + uy * 1.2); c.lineTo(x + uy * w - ux * 1.2, y - ux * w - uy * 1.2); } c.stroke(); c.restore();
}
const kaOn = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
function kaArm(c, F, j, near) {
  const sy = F.shoulderY, A = [0, sy], E = [j.ex, sy + j.ey], H = [j.hx, sy + j.hy], lit = F.sil ? null : near ? F.col : F.far, a = Math.atan2(H[1] - E[1], H[0] - E[0]), n = near ? Math.round((F.stored || 0) * 6) : 0;
  if (n && !F.sil) for (const [col, w] of [[F.ink, 4], [KA_STEEL, 1.7]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i < n; i++) { const q = a - 1.15 + (i - (n - 1) / 2) * 0.34; c.moveTo(H[0] + Math.cos(q) * 3, H[1] + Math.sin(q) * 3); c.lineTo(H[0] + Math.cos(q) * 17, H[1] + Math.sin(q) * 17); } c.stroke(); }   // the needles he keeps
  fiInked(c, F, (dx, dy, k) => fiLimb(c, [A, E, H], [4.9 * k, 3.9 * k, 3.9 * k], dx, dy), near ? F.far : F.dark, lit); if (!F.sil) kaWraps(c, kaOn(E, H, 0.12), kaOn(E, H, 0.84), 2, 3);
  fiInked(c, F, (dx, dy, k) => { c.beginPath(); c.arc(H[0] + dx * 0.6, H[1] + dy * 0.6, 4.7 * (k === 1 ? 1 : 0.62), 0, Math.PI * 2); }, near ? F.far : F.dark, lit);
}
function kaLeg(c, F, j, near) {
  const K = [j.kx, j.ky], T = [j.fx, j.fy], lit = F.sil ? null : near ? F.col : F.far; fiInked(c, F, (dx, dy, k) => fiLimb(c, [[0, 0], K, T], [6.8 * k, 5 * k, 3.6 * k], dx, dy), near ? F.far : F.dark, lit); if (!F.sil) kaWraps(c, kaOn(K, T, 0.2), kaOn(K, T, 0.92), 2.1, 4);
  c.save(); c.translate(T[0], T[1]); c.rotate(Math.max(-1.3, Math.min(1.1, Math.atan2(T[0] - K[0], T[1] - K[1]) * -0.62))); fiPart(c, F, [[-4.4, -4], [2.4, -4.2], [5, -1], [10.4, 0.6], [10.6, 3], [-4.8, 3]], KA_WRAP, 2.6); if (!F.sil) { c.strokeStyle = KA_LIT; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-3, -1.6); c.lineTo(3.4, -1.2); c.stroke(); } c.restore();
}
function kaCloak(c, F, back) {   // straw, tied at the neck: a ragged edge that swings
  const sy = F.shoulderY, s = Math.sin(F.t * 0.09) * 1.6 + (F.blow || 0) * 5, k = back ? 1.12 : 1, low = back ? 8 : 0; if (back) { fiPart(c, F, [[-4, sy - 7], [4, sy - 7], [9, sy + 14], [2, sy + 21 + low], [-2 + s, sy + 16 + low], [-7 + s, sy + 25 + low], [-11 + s, sy + 17 + low], [-17 + s, sy + 23 + low], [-13, sy + 2]], F.cl.strawShade, 2.8); return; }
  const P = [[-4.6, sy - 9], [5, sy - 9], [10.8, sy - 2], [14.6 + s * 0.4, sy + 11], [9.8 + s * 0.4, sy + 8.4], [7.4 + s * 0.5, sy + 15.6], [3 + s * 0.6, sy + 10], [-1 + s * 0.7, sy + 17.6], [-5.4 + s * 0.8, sy + 11], [-10 + s * 0.9, sy + 17], [-12.6 + s, sy + 9.6], [-17.4 + s, sy + 12], [-12.4, sy - 1.6]].map(([x, y]) => [x * k, y]);
  fiPart(c, F, P, F.cl.strawShade, 2.8); if (F.sil) return; fiPoly(c, [[-3.6, sy - 7.6], [4, sy - 7.6], [8.8, sy - 1.6], [10 + s * 0.4, sy + 5], [4 + s * 0.5, sy + 6.4], [-1 + s * 0.6, sy + 11], [-5 + s * 0.7, sy + 6.6], [-10 + s * 0.8, sy + 9], [-12.6 + s * 0.8, sy + 5], [-10.4, sy - 1.6]]); c.fillStyle = F.cl.straw; c.fill();
  c.strokeStyle = F.cl.strawShade; c.lineWidth = 1.3; c.beginPath(); for (const [x, X, Y] of [[-2.6, -8.6, 7], [-0.6, -3, 8], [1.4, 3, 6], [3.2, 8, 3]]) { c.moveTo(x, sy - 6); c.lineTo(X + s * 0.6, sy + Y); } c.stroke();
}
function kaScarf(c, F, back) {   // around the neck, one short end behind him
  const sy = F.shoulderY, s = Math.sin(F.t * 0.12) * 2 + (F.blow || 0) * 6; if (back) { fiPart(c, F, [[-3, sy - 15], [-3, sy - 8], [-12, sy - 6 + s * 0.4], [-21, sy - 1 + s], [-26, sy - 5 + s * 1.3], [-22, sy - 10 + s * 1.2], [-13, sy - 14 + s * 0.4]], F.cl.capeShade, 2.8); return; }
  fiPart(c, F, [[-6.4, sy - 16.5], [6, sy - 16.5], [8.2, sy - 11], [6.4, sy - 5.6], [-6.8, sy - 5.6], [-8.4, sy - 11]], F.cl.capeShade, 2.8); if (F.sil) return; fiPoly(c, [[-6.8, sy - 11.6], [6.6, sy - 12.4], [6.4, sy - 9.4], [-6.6, sy - 8.4]]); c.fillStyle = F.cl.cape; c.fill();
}
export function drawKasaHead(c, F) {   // also the picture on tiles and in the corner of the screen
  const R = F.head, y = F.headY, s = R / 15, P = L => L.map(([u, v]) => [u * R, y + v * R]), dip = Math.sin(F.t * 0.07) * 0.02; c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); c.arc(0, y, R, 0, Math.PI * 2); if (F.sil) fiSil(c, F); else {
    c.strokeStyle = F.ink; c.lineWidth = 3.2; c.stroke(); c.fillStyle = F.far; c.fill(); c.beginPath(); c.arc(F.rimX * 1.2, y + F.rimY, R * 0.86, 0, Math.PI * 2); c.fillStyle = F.col; c.fill();
    c.save(); c.beginPath(); c.arc(0, y, R + 0.4, 0, Math.PI * 2); c.clip(); c.fillStyle = KA_WRAP; fiPoly(c, P([[-1.2, 0.26], [0.2, 0.42], [1.2, 0.2], [1.2, 1.2], [-1.2, 1.2]])); c.fill(); c.strokeStyle = KA_LIT; c.lineWidth = 1.6; c.beginPath(); for (const v of [0.42, 0.66, 0.9]) { c.moveTo(-R, y + (v - 0.08) * R); c.quadraticCurveTo(R * 0.2, y + (v + 0.14) * R, R, y + (v - 0.12) * R); } c.stroke();
    c.fillStyle = 'rgba(8, 10, 30, 0.42)'; c.fillRect(-R - 1, y - R, R * 2 + 2, R * 0.74); c.restore(); fiEyes(c, F, R * 0.3, y + R * 0.08, s * 1.04);
  }
  const tip = [-0.16 + dip, -1.72], rim = -0.4; fiPart(c, F, P([[-2.24, rim + 0.06 - dip * 4], [-1.1, rim + 0.26], [0.1, rim + 0.32], [1.3, rim + 0.22], [2.34, rim - 0.06 + dip * 4], [1.2, rim - 0.1], [-1.1, rim - 0.02]]), F.sil ? F.cl.strawShade : F.cl.strawDeep, 3);   // under the brim
  fiPart(c, F, P([[-2.3, rim + 0.06 - dip * 4], [-1.3, -1.02], [tip[0] - 0.26, tip[1] + 0.06], [tip[0] + 0.12, tip[1] - 0.04], [tip[0] + 0.42, tip[1] + 0.14], [1.3, -1.04], [2.4, rim - 0.06 + dip * 4], [1.2, rim + 0.1], [0, rim + 0.16], [-1.2, rim + 0.13]]), F.cl.strawShade, 3.2); if (F.sil) { c.restore(); return; }
  fiPoly(c, P([[-1.96, rim - 0.04], [-1.12, -0.98], [tip[0] - 0.16, tip[1] + 0.14], [tip[0] + 0.12, tip[1] + 0.1], [0.62, -0.98], [1.02, rim - 0.06], [0, rim + 0.03], [-1.1, rim + 0.02]])); c.fillStyle = F.cl.straw; c.fill();
  c.strokeStyle = F.cl.strawShade; c.lineWidth = 1.3; c.beginPath(); for (const [u, v] of [[-1.5, rim - 0.02], [-0.8, rim + 0.03], [-0.1, rim + 0.04], [0.56, rim]]) { c.moveTo(tip[0] * R, y + (tip[1] + 0.18) * R); c.lineTo(u * R, y + v * R); } c.stroke();
  c.strokeStyle = F.ink; c.lineWidth = 4.4; const band = () => { c.beginPath(); c.moveTo(-0.92 * R, y - 1.13 * R); c.quadraticCurveTo(-0.1 * R, y - 0.92 * R, 0.86 * R, y - 1.15 * R); c.stroke(); }; band(); c.strokeStyle = F.cl.capeShade; c.lineWidth = 2.4; band(); c.restore();
}
export function drawKasa(c, F, weapon) {   // weapon = draws a held item
  const sy = F.shoulderY, lit = F.sil ? null : F.col; c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  kaScarf(c, F, true); kaCloak(c, F, true); kaLeg(c, F, F.fLeg, false); kaArm(c, F, F.fArm, false);
  fiInked(c, F, (dx, dy, k) => fiPoly(c, [[-3 * k + dx, sy - 7], [3 * k + dx, sy - 7], [6.8 * k + dx, sy - 1], [5.4 * k + dx, sy + 8], [4.2 * k + dx, -2], [-4.2 * k + dx, -2], [-5.4 * k + dx, sy + 8], [-6.8 * k + dx, sy - 1]]), F.far, lit); if (!F.sil) { c.fillStyle = KA_WRAP; c.fillRect(-5.4, -6.4, 10.8, 5); c.fillStyle = KA_LIT; c.fillRect(-5.4, -4.6, 10.8, 1.3); }
  const high = F.nLeg.fy < -14; if (!high) kaLeg(c, F, F.nLeg, true); kaCloak(c, F, false); kaScarf(c, F, false); drawKasaHead(c, F); if (high) kaLeg(c, F, F.nLeg, true); weapon(c, F); kaArm(c, F, F.nArm, true); c.restore();
}
export function drawNeedle(c, q) {
  c.save(); c.translate(q.x, q.y); c.rotate(Math.atan2(q.vy, q.vx)); c.lineCap = 'round'; for (const [col, w] of [['#0b0e22', 5], [KA_STEEL, 2.2]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-13, 0); c.lineTo(10, 0); c.stroke(); } c.globalAlpha *= 0.45; c.strokeStyle = KA_STEEL; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-34, 0); c.lineTo(-16, 0); c.stroke(); c.restore();
}
// A chain from the hand to its end: links that hang a little, a sickle's weight at the tip. tip = 'blade' (Shade) or a drawing of its own (c, angle).
export function drawChain(c, x0, y0, x1, y1, tip) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(d / 9)), sag = Math.max(0, 30 - d * 0.16), at = k => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(Math.PI * k) * sag]; c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = '#0b0e22'; c.lineWidth = 7; c.beginPath(); for (let i = 0; i <= n; i++) { const p = at(i / n); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); } c.stroke();
  for (let i = 0; i < n; i++) { const a = at(i / n), b = at((i + 1) / n), r = Math.atan2(b[1] - a[1], b[0] - a[0]); c.save(); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); c.rotate(r); c.strokeStyle = i % 2 ? '#aab4d0' : KA_STEEL; c.lineWidth = 1.8; c.beginPath(); if (i % 2) { c.moveTo(-4, 0); c.lineTo(4, 0); } else c.ellipse(0, 0, 4.6, 2.1, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
  const e = at((n - 0.6) / n), r = Math.atan2(y1 - e[1], x1 - e[0]); c.translate(x1, y1); c.rotate(r); if (typeof tip === 'function') tip(c); else { fiPoly(c, [[-7, -4], [2, -6.4], [16, 0], [2, 6.4], [-7, 4]]); c.strokeStyle = '#0b0e22'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#aab4d0'; c.fill(); fiPoly(c, [[-6, -2.6], [2, -4.6], [13, 0], [-6, 0]]); c.fillStyle = KA_STEEL; c.fill(); } c.restore();
}
