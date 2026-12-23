import { fiPoly, fiEyes, fiMouth } from './ink.js';
// The Twins' drawing (ROADMAP M2-FTR-TWINS): two paper dolls. White paper with a cut edge all around, clothes printed on it in the player's colour, a crease down the middle; arms and legs are flat strips.
// The first wears a folded hat, the second (F.second) a bow. Same frame and same F as src/render/fighters.js: facing right, hips at 0, 0.
const TW_PAPER = '#fffaf0', TW_SHADE = '#e2dccb', TW_INK = '#0b0e22', TW_CHEEK = '#ff9db0';
function twShape(c, F, pts, fill, w = 2) { fiPoly(c, pts); twFill(c, F, fill, w); }
function twFill(c, F, fill, w = 2) { if (F.sil) { c.fillStyle = F.sil; c.fill(); if (F.grow) { c.strokeStyle = F.sil; c.lineWidth = F.grow * 2; c.stroke(); } return; } c.strokeStyle = F.ink; c.lineWidth = w; c.stroke(); c.fillStyle = fill; c.fill(); }
function twStrip(c, F, P, w, fill) { const go = (lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); }; if (F.sil) { go(w + (F.grow || 0) * 2, F.sil); return; } go(w + 2.4, F.ink); go(w, fill); }
function twArm(c, F, j, near) {
  const sy = F.shoulderY, S = [near ? -1 : 1, sy - 1], E = [j.ex, sy + j.ey], H = [j.hx, sy + j.hy], m = [E[0] + (H[0] - E[0]) * 0.55, E[1] + (H[1] - E[1]) * 0.55]; twStrip(c, F, [S, E, H], 5.4, TW_PAPER); twStrip(c, F, [S, E, m], 7.4, near ? F.col : F.far); c.beginPath(); c.arc(H[0], H[1], 4.6, 0, Math.PI * 2); twFill(c, F, TW_PAPER);
}
function twLeg(c, F, j, near) {
  const K = [j.kx, j.ky], T = [j.fx, j.fy - 2]; twStrip(c, F, [[0, 0], K, T], 5.8, near ? TW_PAPER : TW_SHADE); c.save(); c.translate(j.fx, j.fy - 1); c.rotate(Math.max(-1.1, Math.min(1.1, Math.atan2(j.fx - j.kx, j.fy - j.ky) * -0.6))); twShape(c, F, [[-4.6, -4.4], [2.6, -4.4], [9, -0.6], [9, 3], [-4.8, 3]], near ? F.far : F.dark); c.restore();
}
export function drawPaperHead(c, F) {   // also the picture on tiles and in the corner of the screen
  if (F.sil) { twHead(c, Object.assign({}, F, { grow: (F.grow || 0) + 4.6 })); return; }
  twHead(c, Object.assign({}, F, { sil: TW_INK, grow: 5.6 })); twHead(c, Object.assign({}, F, { sil: TW_PAPER, grow: 4.2 })); twHead(c, F);
}
function twHead(c, F) {
  const R = F.head, P = L => L.map(([x, y]) => [x * R, y * R]), s = R / 15, sway = Math.sin(F.t * 0.12) * 0.04 + (F.blow || 0) * 0.08; c.save(); c.translate(0, F.headY); c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); twFill(c, F, TW_PAPER);
  if (!F.sil) { c.fillStyle = TW_CHEEK; for (const [x, y] of [[-0.16, 0.42], [0.82, 0.4]]) { c.beginPath(); c.ellipse(x * R, y * R, R * 0.17, R * 0.12, 0, 0, Math.PI * 2); c.fill(); } fiEyes(c, F, R * 0.32, R * 0.08, s * 0.94); fiMouth(c, F, R * 0.42, R * 0.62, s * 0.9); }
  if (F.second) {   // a fringe and a bow
    twShape(c, F, P([[-1.02, 0.3], [-1.04, -0.34], [-0.7, -0.86], [0, -1.08], [0.7, -0.86], [1.02, -0.36], [0.72, -0.5], [0.42, -0.34], [0.14, -0.56], [-0.16, -0.32], [-0.46, -0.5], [-0.62, -0.1]]), F.dark); twShape(c, F, P([[0, -1.1], [-1.3, -1.86 + sway], [-1.42, -1.1], [-1.1, -0.5 - sway]]), F.far); twShape(c, F, P([[0, -1.1], [1.34, -1.82 - sway], [1.44, -1.06], [1.14, -0.46 + sway]]), F.col); c.beginPath(); c.ellipse(0, -1.1 * R, R * 0.3, R * 0.34, 0, 0, Math.PI * 2); twFill(c, F, F.cl.twin);
  } else {   // a folded hat
    twShape(c, F, P([[-1.24, -0.3], [0.04 + sway, -2.3], [1.3, -0.38]]), F.far); if (!F.sil) { fiPoly(c, P([[0.02, -0.36], [0.04 + sway, -2.16], [1.18, -0.42]])); c.fillStyle = F.col; c.fill(); } twShape(c, F, P([[-1.32, -0.2], [-1.2, -0.62], [1.24, -0.7], [1.38, -0.28]]), F.cl.twin);
  }
  c.restore();
}
function twFigure(c, F, weapon) {
  const sy = F.shoulderY; c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; twArm(c, F, F.fArm, false); twLeg(c, F, F.fLeg, false); twLeg(c, F, F.nLeg, true);
  twShape(c, F, [[-6.4, sy - 8], [6.4, sy - 8], [9.6, sy + 3], [13.4, 6], [-13.4, 6], [-9.6, sy + 3]], F.col); if (!F.sil) {
    c.save(); fiPoly(c, [[-6.4, sy - 8], [6.4, sy - 8], [9.6, sy + 3], [13.4, 6], [-13.4, 6], [-9.6, sy + 3]]); c.clip(); c.fillStyle = F.far; c.fillRect(-15, sy - 10, 15, 40); c.fillStyle = F.cl.twin; c.fillRect(-15, 0.4, 30, 3.4); for (const y of [sy + 1, sy + 7.6]) { c.beginPath(); c.arc(3.6, y, 1.7, 0, Math.PI * 2); c.fill(); } c.restore();
    c.save(); c.globalAlpha *= 0.5; c.strokeStyle = F.ink; c.lineWidth = 1; c.setLineDash([2.4, 2]); c.beginPath(); c.moveTo(0, sy - 7); c.lineTo(0, 5); c.stroke(); c.restore();
  }
  twHead(c, F); if (!F.sil) weapon(c, F); twArm(c, F, F.nArm, true); c.restore();
}
export function drawPaper(c, F, weapon) {   // weapon = draws a held item
  if (F.sil) { twFigure(c, Object.assign({}, F, { grow: (F.grow || 0) + 4.6 }), weapon); weapon(c, F); return; }
  twFigure(c, Object.assign({}, F, { sil: TW_INK, grow: 5.6 }), weapon); weapon(c, F); twFigure(c, Object.assign({}, F, { sil: TW_PAPER, grow: 4.2 }), weapon); twFigure(c, F, weapon);
}
// The chain of little dolls that unfolds between the two.
export function drawUnfold(c, x0, y0, x1, y1, col) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(d / 17)), a = Math.atan2(y1 - y0, x1 - x0); c.save(); c.translate(x0, y0); c.rotate(a); c.lineJoin = 'round'; c.lineCap = 'round';
  for (const [w, ink] of [[9, TW_INK], [5.4, TW_PAPER]]) { c.strokeStyle = ink; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.lineTo(d, 0); c.stroke(); }
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * d / n; for (const [k, fill] of [[2.4, TW_INK], [0, TW_PAPER]]) { c.fillStyle = fill; c.beginPath(); c.arc(x, -7.4, 4.4 + k, 0, Math.PI * 2); c.fill(); fiPoly(c, [[x - 2.4 - k, -5], [x + 2.4 + k, -5], [x + 5.4 + k, 8 + k], [x - 5.4 - k, 8 + k]]); c.fill(); } c.fillStyle = i % 2 ? col : TW_SHADE; fiPoly(c, [[x - 2, -2], [x + 2, -2], [x + 4.4, 6.6], [x - 4.4, 6.6]]); c.fill(); } c.restore();
}
export function drawPlane(c, q) {   // a folded plane
  const d = Math.sign(q.vx || 1); c.save(); c.translate(q.x, q.y + Math.sin(q.life * 0.3) * 1.6); c.scale(d * 1.15, 1.15); c.rotate(Math.sin(q.life * 0.3) * 0.08 + (q.vy > 0.5 ? 0.2 : 0)); c.lineJoin = 'round'; fiPoly(c, [[17, 1], [-14, -11], [-8, 1], [-12, 9]]); c.strokeStyle = TW_INK; c.lineWidth = 5; c.stroke(); c.fillStyle = TW_PAPER; c.fill(); fiPoly(c, [[17, 1], [-8, 1], [-12, 9]]); c.fillStyle = '#b9b3a2'; c.fill(); fiPoly(c, [[17, 1], [-14, -11], [-10, -3]]); c.fillStyle = TW_SHADE; c.fill(); c.strokeStyle = TW_INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(17, 1); c.lineTo(-8, 1); c.stroke(); c.restore();
}
