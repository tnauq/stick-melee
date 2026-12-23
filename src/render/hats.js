// Hats (ROADMAP M2-COS-02): drawn over the head in the fighter's own frame (facing right). They change nothing a hit can touch. Units: the head's radius; F as in src/render/fighters.js.
import { INK } from './fighters.js';
const GOLD = '#ffcf5a', GOLD_D = '#b97f1e';
function hatPart(c, F, R, pts, fill, w = 2.8) {   // an inked piece of [x, y] corners; one flat colour in a silhouette
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * R, y * R) : c.moveTo(x * R, y * R))); c.closePath(); hatInk(c, F, fill, w);
}
function hatInk(c, F, fill, w = 2.8) {
  if (F.sil) { c.fillStyle = F.sil; c.fill(); if (F.grow) { c.strokeStyle = F.sil; c.lineWidth = F.grow * 2; c.stroke(); } return; }
  c.strokeStyle = F.ink || INK; c.lineWidth = w; c.stroke(); c.fillStyle = fill; c.fill();
}
function hatFlat(c, F, R, pts, fill) { if (F.sil) return; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * R, y * R) : c.moveTo(x * R, y * R))); c.closePath(); c.fillStyle = fill; c.fill(); }
function hatDot(c, F, R, x, y, r, fill, w) { c.beginPath(); c.arc(x * R, y * R, r * R, 0, Math.PI * 2); hatInk(c, F, fill, w); }
export const HATS = {
  party(c, F, R) { hatPart(c, F, R, [[-0.72, -0.62], [0.1, -2.3], [0.72, -0.7]], '#ff4f8b'); hatFlat(c, F, R, [[-0.44, -1.2], [-0.3, -1.5], [0.44, -1.36], [0.54, -1.08]], '#ffd23f'); hatFlat(c, F, R, [[-0.1, -1.9], [0, -2.1], [0.2, -2.06], [0.28, -1.84]], '#37e6d0'); hatDot(c, F, R, 0.1, -2.36, 0.24, '#ffffff', 2.4); },
  propeller(c, F, R) {
    c.beginPath(); c.arc(0, -0.6 * R, 0.94 * R, Math.PI, 0); c.closePath(); hatInk(c, F, '#e8243f'); if (!F.sil) { c.save(); c.clip(); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(0, -1.6 * R); c.lineTo(-0.5 * R, -0.5 * R); c.lineTo(0.42 * R, -0.5 * R); c.closePath(); c.fill(); c.fillStyle = '#37b6ff'; c.beginPath(); c.moveTo(0, -1.6 * R); c.lineTo(0.42 * R, -0.5 * R); c.lineTo(1.1 * R, -0.5 * R); c.closePath(); c.fill(); c.restore(); }
    hatPart(c, F, R, [[0.5, -0.74], [1.55, -0.62], [1.5, -0.46], [0.5, -0.5]], '#e8243f'); const k = Math.sin(F.t * 0.5); hatPart(c, F, R, [[-0.06, -1.9], [0.06, -1.9], [0.08, -1.5], [-0.08, -1.5]], '#dfe6ff', 2); c.beginPath(); c.ellipse(0.5 * k * R, -1.94 * R, Math.max(0.08, 0.52 * Math.abs(k)) * R, 0.13 * R, 0, 0, Math.PI * 2); hatInk(c, F, '#37e6d0', 2); c.beginPath(); c.ellipse(-0.5 * k * R, -1.94 * R, Math.max(0.08, 0.52 * Math.abs(k)) * R, 0.13 * R, 0, 0, Math.PI * 2); hatInk(c, F, '#ff4f8b', 2);
  },
  phones(c, F, R) { c.beginPath(); c.arc(0, -0.1 * R, 1.2 * R, Math.PI * 1.08, Math.PI * 1.98); c.lineCap = 'round'; c.strokeStyle = F.sil || F.ink || INK; c.lineWidth = 0.46 * R + (F.sil && F.grow ? F.grow * 2 : 0); c.stroke(); if (!F.sil) { c.strokeStyle = '#37e6d0'; c.lineWidth = 0.22 * R; c.stroke(); } hatDot(c, F, R, -0.34, 0.14, 0.56, '#2b2f4a'); if (!F.sil) hatDot(c, F, R, -0.3, 0.12, 0.3, '#37e6d0', 1.6); },
  cone(c, F, R) { hatPart(c, F, R, [[-1.16, -0.72], [1.16, -0.72], [1.2, -0.46], [-1.2, -0.46]], '#e85d10'); hatPart(c, F, R, [[-0.74, -0.72], [-0.17, -2.36], [0.17, -2.36], [0.74, -0.72]], '#ff7a1e'); hatFlat(c, F, R, [[-0.54, -1.2], [-0.4, -1.62], [0.4, -1.62], [0.54, -1.2]], '#ffffff'); },
  chef(c, F, R) { for (const [x, y, r] of [[-0.62, -1.62, 0.56], [0.64, -1.6, 0.54], [0.02, -1.92, 0.66]]) hatDot(c, F, R, x, y, r, '#ffffff'); hatPart(c, F, R, [[-0.8, -1.4], [0.8, -1.4], [0.76, -0.56], [-0.76, -0.56]], '#ffffff'); hatFlat(c, F, R, [[-0.62, -1.62], [0.62, -1.62], [0.62, -1.3], [-0.62, -1.3]], '#ffffff'); hatFlat(c, F, R, [[-0.68, -0.86], [0.68, -0.86], [0.66, -0.64], [-0.66, -0.64]], '#d6dcf0'); },
  pot(c, F, R) { hatPart(c, F, R, [[-0.9, -1.12], [-2.2, -1.3], [-2.24, -1.08], [-0.9, -0.86]], '#3a4166'); hatPart(c, F, R, [[-1.04, -0.46], [-0.92, -1.56], [0.92, -1.56], [1.04, -0.46]], '#9aa3bd'); hatFlat(c, F, R, [[-0.72, -0.62], [-0.64, -1.42], [-0.3, -1.42], [-0.34, -0.62]], '#e6ebfa'); hatPart(c, F, R, [[-1.12, -0.62], [1.12, -0.62], [1.12, -0.42], [-1.12, -0.42]], '#77809f', 2.2); },
  halo(c, F, R) { const y = -1.86 + Math.sin(F.t * 0.06) * 0.08; c.beginPath(); c.ellipse(0, y * R, 0.95 * R, 0.26 * R, -0.06, 0, Math.PI * 2); c.strokeStyle = F.sil || F.ink || INK; c.lineWidth = 0.42 * R; c.stroke(); if (!F.sil) { c.strokeStyle = '#ffe27a'; c.lineWidth = 0.22 * R; c.stroke(); } },
  top(c, F, R) { hatPart(c, F, R, [[-0.8, -0.74], [-0.94, -2.2], [0.94, -2.2], [0.8, -0.74]], '#2a2d42'); hatFlat(c, F, R, [[-0.82, -1.02], [0.82, -1.02], [0.8, -0.76], [-0.8, -0.76]], '#e8243f'); hatFlat(c, F, R, [[-0.72, -2.04], [-0.42, -2.04], [-0.4, -1.1], [-0.64, -1.1]], '#5a6088'); hatPart(c, F, R, [[-1.4, -0.76], [1.4, -0.76], [1.34, -0.54], [-1.34, -0.54]], '#2a2d42'); },
  pencil(c, F, R) { hatPart(c, F, R, [[-1.3, -0.5], [0.72, -0.98], [0.8, -0.68], [-1.22, -0.18]], '#ffb52e', 2.4); hatPart(c, F, R, [[0.72, -0.98], [1.32, -0.98], [0.8, -0.68]], '#eec48d', 2.2); hatFlat(c, F, R, [[1.08, -0.98], [1.32, -0.98], [1.12, -0.86]], '#2a3158'); hatPart(c, F, R, [[-1.62, -0.42], [-1.3, -0.5], [-1.22, -0.18], [-1.54, -0.1]], '#ff7f8f', 2.2); },
  crown(c, F, R) { hatPart(c, F, R, [[-0.88, -0.6], [-1.06, -1.7], [-0.5, -1.2], [0, -2], [0.5, -1.2], [1.06, -1.7], [0.88, -0.6]], GOLD); hatFlat(c, F, R, [[-0.84, -0.82], [0.84, -0.82], [0.82, -0.66], [-0.82, -0.66]], GOLD_D); for (const [x, y, q] of [[0, -1.06, '#e8243f'], [-0.5, -1, '#37b6ff'], [0.5, -1, '#37e6a0']]) if (!F.sil) hatDot(c, F, R, x, y, 0.13, q, 1.4); },
};
export function drawHat(c, key, F) {
  const H = HATS[key]; if (!H) return; const round = F.look === 'ball' && F.ball, R = round ? F.ball.r * 0.8 : F.head; c.save(); c.lineJoin = 'round'; c.translate(0, F.headY - (round ? F.ball.r * F.ball.sq * 0.34 : F.look === 'square' ? R * 0.42 : R * 0.16)); c.rotate(-0.07); H(c, F, R); c.restore();
}
