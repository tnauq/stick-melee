import { fiSil, fiLimb, fiPoly, fiInked, fiPart } from './ink.js';
// Pieces the looks of the seventeen fighters of owner decision 47 are put together from (ROADMAP M2-FTR-MORE); the pen itself is src/render/ink.js. Same frame and same F as src/render/fighters.js: facing right, hips at 0, 0.
export const lkTurn = (x, y, a) => { const k = Math.cos(a), s = Math.sin(a); return (u, v) => [x + u * k - v * s, y + u * s + v * k]; };   // a frame of its own: u along a, v to its right
export const lkHand = (F, j) => [j.hx, F.shoulderY + j.hy];
export const lkAim = (F, j) => Math.atan2(j.hy - j.ey, j.hx - j.ex);   // which way a forearm points
export function lkRod(c, F, P, w, dark, lit) { fiInked(c, F, (dx, dy, q) => fiLimb(c, P, w.map(v => v * q), dx, dy), dark, F.sil ? null : lit); }
export function lkArm(c, F, j, near, w = [7, 6, 5.6], col) { const [d, l] = col || (near ? [F.far, F.col] : [F.dark, F.far]); lkRod(c, F, [[0, F.shoulderY], [j.ex, F.shoulderY + j.ey], [j.hx, F.shoulderY + j.hy]], w, d, l); }
export function lkLeg(c, F, j, near, w = [8.4, 7, 6.4], col) { const [d, l] = col || (near ? [F.far, F.col] : [F.dark, F.far]); lkRod(c, F, [[0, 0], [j.kx, j.ky], [j.fx, j.fy - 2]], w, d, l); }
export function lkBall(c, F, x, y, r, dark, lit, w = 3, sy = 1) { fiInked(c, F, (dx, dy, q) => { c.beginPath(); c.ellipse(x + dx * 1.3, y + dy * 1.3, r * (q === 1 ? 1 : 0.74), r * sy * (q === 1 ? 1 : 0.74), 0, 0, Math.PI * 2); }, dark, F.sil ? null : lit, w); }
// A foot at the end of a leg, turned with the shin. pts and lit in the foot's own frame, toe to the right, sole at y = 4.
export function lkShoe(c, F, j, pts, dark, litPts, lit, turn = 0.6) {
  c.save(); c.translate(j.fx, j.fy - 1); c.rotate(Math.max(-1.2, Math.min(1.1, Math.atan2(j.fx - j.kx, j.fy - j.ky) * -turn))); fiPart(c, F, pts, dark, 2.8); if (!F.sil && litPts) { fiPoly(c, litPts); c.fillStyle = lit; c.fill(); } c.restore();
}
export const LK_BOOT = [[-6.6, -9], [5, -9.4], [6.4, -4.4], [12, -2.6], [13.4, 1.4], [13.4, 4], [-7.6, 4], [-7.8, -2]], LK_BOOT_LIT = [[-5, -7.4], [3.8, -7.8], [4.8, -3.6], [10.4, -1.4], [11, 0.6], [-5.8, 0.6]];
export function lkFill(c, F, pts, col) { if (F.sil) return; fiPoly(c, pts); c.fillStyle = col; c.fill(); }   // a patch inside something that is inked already
export function lkLine(c, F, pts, w, col, ink = 0) {   // an open line, with an edge of ink if asked
  c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (F.sil) { c.strokeStyle = F.sil; c.lineWidth = w + ink + (F.grow || 0) * 2; c.stroke(); return; } if (ink) { c.strokeStyle = F.ink; c.lineWidth = w + ink; c.stroke(); } c.strokeStyle = col; c.lineWidth = w; c.stroke();
}
export function lkDot(c, F, x, y, r, fill, w = 0) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); if (F.sil) { if (w) fiSil(c, F); return; } if (w) { c.strokeStyle = F.ink; c.lineWidth = w; c.stroke(); } c.fillStyle = fill; c.fill(); }
// The trunk between shoulders and hips: half widths at the shoulders, the ribs, the hips.
export function lkTrunk(c, F, a, b, d, dark, lit, top = 6) { const sy = F.shoulderY; fiInked(c, F, (dx, dy, q) => fiPoly(c, [[-a * 0.8 * q + dx, sy - top], [a * 0.8 * q + dx, sy - top], [a * q + dx, sy + 1], [b * q + dx, sy + 12], [d * q + dx, 0], [-d * q + dx, 0], [-b * q + dx, sy + 12], [-a * q + dx, sy + 1]]), dark, F.sil ? null : lit); }
export const lkMix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
// A coil spring from (x0, y0) to (x1, y1): the half of every turn that is behind, then the half in front.
export function lkSpring(c, F, x0, y0, x1, y1, n, r, col, dark, w = 4.4) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / l, uy = (y1 - y0) / l, at = (k, s) => [x0 + ux * l * k - uy * r * s, y0 + uy * l * k + ux * r * s], half = (i, back) => { const a = at(i / n, back ? 1 : -1), b = at((i + (back ? 0.5 : 0.5)) / n, back ? -1 : 1); return back ? [at((i + 0.5) / n, 1), at((i + 1) / n, -1)] : [a, b]; };
  c.lineCap = 'round'; if (F.sil) { for (let i = 0; i < n; i++) for (const q of [true, false]) lkLine(c, F, half(i, q), w, F.sil, 3.4); return; } for (let i = 0; i < n; i++) lkLine(c, F, half(i, true), w * 0.86, dark, 3); for (let i = 0; i < n; i++) lkLine(c, F, half(i, false), w, col, 3.4);
}
// A look's pictures in the world, after the fighter: how far a point is from him in his own frame (F.x0 = where he stands).
export const lkOwn = (F, x, y) => [(x - F.wx) * F.face, y - F.wy];
