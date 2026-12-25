// Hats (ROADMAP M2-COS-02): drawn over the head in the fighter's own frame (facing right). They change nothing a hit can touch. Units: the head's radius; F as in src/render/fighters.js.
import { INK } from './fighters.js';
import { OWN_HATS } from './hats-own.js';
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
  paper(c, F, R) { hatPart(c, F, R, [[-1.24, -0.62], [0.05, -1.98], [1.3, -0.62]], '#fbf6ea', 2.6); hatPart(c, F, R, [[-1.5, -0.4], [-1.24, -0.82], [1.3, -0.82], [1.56, -0.4], [0.03, -0.62]], '#e4ddca', 2.6); hatFlat(c, F, R, [[-0.62, -1.02], [0.7, -1.02], [0.62, -0.94], [-0.56, -0.94]], '#9fb7e6'); hatFlat(c, F, R, [[-0.36, -1.3], [0.42, -1.3], [0.36, -1.22], [-0.3, -1.22]], '#9fb7e6'); },
  campfire(c, F, R) { campfireHat(brushes(c, F, R), F.t); },
  goldstar(c, F, R) { const L = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.34 : 0.78; L.push([0.05 + Math.cos(a) * r, -1.86 + Math.sin(a) * r]); } hatPart(c, F, R, L, '#ffd23f', 2.4); hatFlat(c, F, R, [[0.05, -2.46], [0.05, -1.86], [-0.27, -2.2]], '#fff0a8'); },
  laurel(c, F, R) { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + s * (0.42 + i * 0.3), x = Math.cos(a) * 1.06, y = Math.sin(a) * 1.06, d = a + s * 0.9, u = Math.cos(d), v = Math.sin(d); hatPart(c, F, R, [[x - u * 0.08, y - v * 0.08], [x + u * 0.26 - v * 0.17, y + v * 0.26 + u * 0.17], [x + u * 0.62, y + v * 0.62], [x + u * 0.26 + v * 0.17, y + v * 0.26 - u * 0.17]], i % 2 ? '#7ccf4a' : '#4fae3a', 1.9); } },
  crown(c, F, R) { hatPart(c, F, R, [[-0.88, -0.6], [-1.06, -1.7], [-0.5, -1.2], [0, -2], [0.5, -1.2], [1.06, -1.7], [0.88, -0.6]], GOLD); hatFlat(c, F, R, [[-0.84, -0.82], [0.84, -0.82], [0.82, -0.66], [-0.82, -0.66]], GOLD_D); for (const [x, y, q] of [[0, -1.06, '#e8243f'], [-0.5, -1, '#37b6ff'], [0.5, -1, '#37e6a0']]) if (!F.sil) hatDot(c, F, R, x, y, 0.13, q, 1.4); },
};
const pairs = L => { const q = []; for (let i = 0; i < L.length; i += 2) q.push([L[i], L[i + 1]]); return q; };
function brushes(c, F, R) {   // what a piece of headgear in hats-own.js is drawn with
  return { sil: F.sil || null, ink: F.sil || F.ink || INK, p: (fill, L, w) => hatPart(c, F, R, pairs(L), fill, w), f: (fill, L) => hatFlat(c, F, R, pairs(L), fill), d: (fill, x, y, r, w) => hatDot(c, F, R, x, y, r, fill, w), e(fill, x, y, rx, ry, a = 0, w = 2.8) { c.beginPath(); c.ellipse(x * R, y * R, rx * R, ry * R, a, 0, Math.PI * 2); hatInk(c, F, fill, w); },
    l(color, w, L) { if (F.sil && w < 5) return; c.beginPath(); pairs(L).forEach(([x, y], i) => (i ? c.lineTo(x * R, y * R) : c.moveTo(x * R, y * R))); c.lineCap = 'round'; c.strokeStyle = F.sil || color; c.lineWidth = w * R / 15 + (F.sil && F.grow ? F.grow * 2 : 0); c.stroke(); },
    g(fill, L) { if (F.sil) return hatPart(c, F, R, pairs(L), fill); c.beginPath(); pairs(L).forEach(([x, y], i) => (i ? c.lineTo(x * R, y * R) : c.moveTo(x * R, y * R))); c.closePath(); c.save(); c.globalAlpha *= 0.42; c.fillStyle = fill; c.fill(); c.restore(); c.strokeStyle = F.ink || INK; c.lineWidth = 2.6; c.stroke(); } };   // glass
}
function campfireHat(b, t) {   // All-Star: he has brought the fire along
  for (const [x, q] of [[-0.62, 0.5], [0.62, -0.5]]) { b.l('#5a3a28', 6, [x, -0.86, -x, -1.12]); b.d('#d8b48a', x, -0.86, 0.13, 1.6); b.d('#d8b48a', -x, -1.12, 0.13, 1.6); } const f = (k, p) => Math.sin(t * k + p) * 0.13;
  b.p('#ff6a1f', [-0.56, -1.06, -0.72, -1.7, -0.36 + f(0.31, 0), -2.3 + f(0.2, 1), -0.2, -1.86, 0.06 + f(0.27, 2), -2.9 + f(0.23, 0), 0.26, -2.0, 0.48 + f(0.35, 1), -2.4 + f(0.29, 2), 0.7, -1.66, 0.54, -1.06], 2.6); b.f('#ffb03a', [-0.36, -1.1, -0.42, -1.6, -0.1 + f(0.33, 1), -2.0, 0.08 + f(0.3, 0), -2.36 + f(0.26, 1), 0.2, -1.8, 0.44, -1.56, 0.36, -1.1]); b.f('#fff0b0', [-0.16, -1.12, -0.18, -1.46, 0.04 + f(0.4, 0), -1.86, 0.22, -1.44, 0.16, -1.12]);
  b.l('#8a6242', 2, [0.5, -1.0, 1.36, -1.72]); b.d('#ffffff', 1.36, -1.76, 0.2, 2); if (!b.sil) for (let i = 0; i < 4; i++) { const k = (t * 0.017 + i / 4) % 1; b.d('#ffd23f', Math.sin(i * 2.3 + k * 4) * 0.5, -1.9 - k * 1.5, 0.05 * (1 - k) + 0.02, 0.4); }
}
const WORN = {   // what a match puts on a head: a traffic cone, a little large for it
  cone(c, F, R) { hatPart(c, F, R, [[-1.5, -0.42], [1.5, -0.42], [1.5, -0.78], [-1.5, -0.78]], '#ff9a4a'); hatPart(c, F, R, [[-1.02, -0.76], [1.02, -0.76], [0.3, -3.1], [-0.3, -3.1]], '#ff7a2e'); hatFlat(c, F, R, [[-0.8, -1.4], [0.8, -1.4], [0.62, -1.98], [-0.62, -1.98]], '#ffffff'); hatFlat(c, F, R, [[-0.5, -2.36], [0.5, -2.36], [0.4, -2.7], [-0.4, -2.7]], '#ffffff'); },
};
export function hatOn(c, key, F, R) { if (WORN[key]) WORN[key](c, F, R); else if (HATS[key]) HATS[key](c, F, R); else if (OWN_HATS[key]) OWN_HATS[key](brushes(c, F, R), F.t); }   // the hat alone, the head's middle at 0, 0
export function drawHat(c, key, F) {
  if (!HATS[key] && !OWN_HATS[key] && !WORN[key]) return; const round = F.look === 'ball' && F.ball, R = round ? F.ball.r * 0.8 : F.head; c.save(); c.lineJoin = 'round'; c.translate(0, F.headY - (F.look === 'shroom' && !F.bare ? R * (1.12 + (F.lid || 0)) : round ? F.ball.r * F.ball.sq * 0.34 : F.look === 'square' ? R * 0.42 : R * 0.16)); c.rotate(-0.07); hatOn(c, key, F, R); c.restore();
}
