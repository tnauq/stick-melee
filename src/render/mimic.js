import { ballEnd } from '../sim/kit.js';
import { fiSil, fiLimb, fiPoly, fiInked, fiPart, fiEyes } from './ink.js';
// Mimic's drawing (ROADMAP M2-FTR-MIMIC): a treasure chest. The lid is hinged at the back and is the upper half of the face, teeth along both rims, a tongue over the edge, paws of brass.
// Same frame and same F as src/render/fighters.js: facing right, the body is one circle of radius F.ball.r around (0, F.headY). F.lid = how far it is open (1 = 58 degrees; below 0 = shut tight, an ordinary chest), F.full = somebody is in there, F.copy = the look whose neutral B it has: that head looks out over the lid. F.out = the tongue (the spring, the key) is out.
const MI_DEEP = '#2b0a26', MI_GUM = '#c23a63', MI_LICK = '#ff6f8f', MI_LICKLIT = '#ffb0c0', MI_TOOTH = '#fff6df', MI_INK = '#0b0e22', MI_GOLD = '#ffcf5a', MI_GOLDSHADE = '#b97f1e';
function miLimb(c, F, j, leg, near) {   // a peg out of the side and a paw on it; the rest of it is behind the box
  const x = leg ? j.fx : j.hx, y = leg ? j.fy : j.hy, l = Math.hypot(x, y) || 1, B = F.ball, e = ballEnd(B, x, y, leg ? B.leg : B.arm), Y = F.headY, r = B.r * 0.55, a = [x / l * r, Y + y / l * r], E = [e.x, Y + e.y];
  fiInked(c, F, (dx, dy, k) => fiLimb(c, [a, [(a[0] + E[0]) / 2, (a[1] + E[1]) / 2], E], (leg ? [10, 9, 8] : [7, 6, 6]).map(v => v * k), dx, dy), F.dark, F.sil || !near ? null : F.far); c.save(); c.translate(E[0], E[1]);
  if (leg) {
    c.rotate(Math.max(-1.3, Math.min(1.3, Math.atan2(x, y) * -0.8))); fiPart(c, F, [[-7, -4.6], [2.6, -6.4], [9, -3.6], [12, 1], [11, 4.2], [-6.6, 4.2], [-8.6, 0]], F.cl.lockShade, 2.8);
    if (!F.sil) { fiPoly(c, [[-5.4, -3], [2.4, -4.6], [7.6, -2.4], [9.6, 0.4], [-6.4, 0.6]]); c.fillStyle = near ? F.cl.lock : F.cl.lockShade; c.fill(); c.strokeStyle = F.ink; c.lineWidth = 1.4; c.beginPath(); for (const u of [3.6, 7.6]) { c.moveTo(u, 0.2); c.lineTo(u + 0.7, 4); } c.stroke(); }
  } else fiInked(c, F, (dx, dy, k) => { c.beginPath(); c.arc(dx * 0.6, dy * 0.6, 5.6 * (k === 1 ? 1 : 0.6), 0, Math.PI * 2); }, F.cl.lockShade, F.sil || !near ? null : F.cl.lock);
  c.restore();
}
function miTeeth(c, F, pts) { for (const t of pts) { fiPoly(c, t); if (F.sil) { fiSil(c, F); continue; } c.strokeStyle = F.ink; c.lineWidth = 2; c.stroke(); c.fillStyle = MI_TOOTH; c.fill(); } }
function miBox(c, F, head) {   // the chest itself, around 0, 0
  const R = F.ball ? F.ball.r : F.head, sq = F.ball ? F.ball.sq : 1, fat = F.full ? 1.1 + Math.sin(F.t * 0.7) * 0.035 : 1, W = R * 1.12, top = -R * 0.08, low = R * 0.92, lid = F.lid === undefined ? 0.24 : F.lid, a = Math.max(0, lid) * 1.02, shut = lid < -0.3, hx = -W + 1.6, L = 2 * W - 1.6, ca = Math.cos(a), sa = Math.sin(a), at = (u, v) => [hx + u * L * ca + v * R * sa, top - u * L * sa + v * R * ca];
  const metal = (pts, w = 2) => { fiPoly(c, pts); c.strokeStyle = F.ink; c.lineWidth = w; c.stroke(); c.fillStyle = F.cl.lock; c.fill(); }; c.save(); c.scale((2 - sq) ** 0.5 * fat, sq * fat);
  if (F.copy && head) { const q = at(0.36, -1.2); c.save(); c.translate(q[0], q[1]); c.rotate(-a * 0.8); c.scale(0.86, 0.86); head(c, Object.assign({}, F, { look: F.copy.look, head: F.copy.head, headY: 0, ball: null, copy: null, lid: 0.2, col: '#eef2ff', far: '#b9c4e6', dark: '#6d78a8', hairLit: '#cdd6f6', cl: F.copy.cl, mood: F.mood === 'hurt' ? 'hurt' : 'calm' })); c.restore(); }   // what it swallowed
  if (a > 0.04) fiPart(c, F, [[hx, top + 3], [W, top + 3], [W, top], at(1, 0), at(0.5, -0.08), [hx, top - 2]], MI_DEEP, 3.2);
  if (a > 0.12 && !F.sil) { c.fillStyle = F.cl.lockShade; for (const [u, r] of [[-0.6, 4.6], [-0.24, 5.4], [0.12, 4.4]]) { c.beginPath(); c.arc(u * W, top + 0.6, r, 0, Math.PI * 2); c.fill(); } c.fillStyle = F.cl.lock; for (const [u, r] of [[-0.56, 3], [-0.18, 3.6]]) { c.beginPath(); c.arc(u * W, top - 0.6, r, 0, Math.PI * 2); c.fill(); } }   // there is something in it
  if (!shut && a > 0.03) { const n = 5, tooth = []; for (let i = 0; i < n; i++) { const u = 0.4 + i * 0.121, w = 0.118; tooth.push([at(u, -0.04), at(u + w, -0.04), at(u + w * 0.55, 0.28 + (i === n - 1 ? 0.08 : 0))]); const x = -W * 0.14 + i * W * 0.228; tooth.push([[x, top + 1], [x + W * 0.22, top + 1], [x + W * 0.12, top - R * (i === n - 1 ? 0.32 : 0.25)]]); } miTeeth(c, F, tooth); }
  fiPart(c, F, [at(0, 0), at(1, 0), at(1, -0.42), at(0.93, -0.76), at(0.75, -1), at(0.26, -1), at(0.07, -0.76), at(0, -0.42)], F.far, 3.6);   // the lid
  if (!F.sil) {
    fiPoly(c, [at(0.05, -0.24), at(0.955, -0.24), at(0.955, -0.44), at(0.89, -0.72), at(0.73, -0.92), at(0.29, -0.92), at(0.12, -0.72), at(0.05, -0.46)]); c.fillStyle = F.col; c.fill(); c.strokeStyle = F.dark; c.lineWidth = 1.3; c.beginPath(); c.moveTo(...at(0.03, -0.55)); c.lineTo(...at(0.97, -0.55)); c.moveTo(...at(0.12, -0.8)); c.lineTo(...at(0.88, -0.8)); c.stroke();
    metal([at(0.1, -0.1), at(0.22, -0.1), at(0.24, -0.98), at(0.13, -0.86)]); if (shut) metal([at(0.77, -0.1), at(0.89, -0.1), at(0.86, -0.86), at(0.76, -0.98)]); metal([at(0.005, 0), at(0.995, 0), at(0.995, -0.2), at(0.005, -0.2)]); c.fillStyle = 'rgba(255,255,255,0.5)'; fiPoly(c, [at(0.3, -0.92), at(0.6, -0.92), at(0.58, -0.86), at(0.28, -0.86)]); c.fill();
    if (!shut) { const q = at(0.62, -0.56); c.save(); c.translate(q[0], q[1]); c.rotate(-a * 0.7); fiEyes(c, F, 0, 0, R / 15 * 0.84); c.restore(); }
  }
  fiPart(c, F, [[-W, top], [W, top], [W * 0.93, low], [-W * 0.93, low]], F.far, 3.6);   // the box
  if (!F.sil) {
    fiPoly(c, [[-W * 0.93, top + R * 0.2], [W * 0.93, top + R * 0.2], [W * 0.9, top + R * 0.56], [-W * 0.9, top + R * 0.56]]); c.fillStyle = F.col; c.fill(); c.strokeStyle = F.dark; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-W * 0.96, top + R * 0.57); c.lineTo(W * 0.96, top + R * 0.57); c.stroke();
    metal([[-W * 0.78, top + 2], [-W * 0.54, top + 2], [-W * 0.52, low - 1], [-W * 0.74, low - 1]]); metal([[-W + 0.4, top + 0.6], [W - 0.4, top + 0.6], [W - 0.8, top + R * 0.19], [-W + 0.8, top + R * 0.19]]); for (const d of [-1, 1]) metal([[d * W * 0.93, low], [d * W * 0.93 - d * R * 0.34, low], [d * W * 0.95, low - R * 0.36]], 1.6);
    metal([[W * 0.3, top + R * 0.08], [W * 0.74, top + R * 0.08], [W * 0.74, top + R * 0.48], [W * 0.52, top + R * 0.68], [W * 0.3, top + R * 0.48]]); c.fillStyle = F.ink; c.beginPath(); c.arc(W * 0.52, top + R * 0.28, R * 0.085, 0, Math.PI * 2); c.fill(); fiPoly(c, [[W * 0.49, top + R * 0.28], [W * 0.55, top + R * 0.28], [W * 0.58, top + R * 0.5], [W * 0.46, top + R * 0.5]]); c.fill();   // the lock
  }
  if (a > 0.1 && !F.out && !shut) {   // the tongue hangs over the edge
    const s = Math.sin(F.t * 0.09) * 1.6, w = R * 0.2, T = [[W * 0.66, top - 1], [W * 1.02, top - R * 0.02], [W * 1.06 + s, top + R * (0.36 + a * 0.3)]]; fiInked(c, F, (dx, dy, k) => fiLimb(c, T, [w * 2 * k, w * 2 * k, w * 1.7 * k], dx, dy), F.sil ? null : MI_GUM, F.sil ? null : MI_LICK, 2.8);
  }
  c.restore();
}
export function drawChestHead(c, F, head) { c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.translate(0, F.headY); miBox(c, F, head); c.restore(); }   // also the picture on tiles and in the corner of the screen
export function drawChest(c, F, weapon, head) {   // weapon = draws a held item, head = the head of another look
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; if (F.lid < -0.3) { const R = F.ball.r, w = R * 1.12 * (2 - F.ball.sq) ** 0.5; for (const d of [-1, 1]) fiPart(c, F, [[d * w * 0.9, F.headY + R * 0.7 * F.ball.sq], [d * w * 0.5, F.headY + R * 0.7 * F.ball.sq], [d * w * 0.56, F.headY + R * 0.92 * F.ball.sq + 4.4], [d * w * 0.9, F.headY + R * 0.92 * F.ball.sq + 4.4]], F.cl.lockShade, 2.8); drawChestHead(c, F, head); c.restore(); return; }   // shut: a piece of furniture
  miLimb(c, F, F.fArm, false, false); miLimb(c, F, F.fLeg, true, false); miLimb(c, F, F.nLeg, true, true); drawChestHead(c, F, head);
  if (F.weapon) { const e = ballEnd(F.ball, F.nArm.hx, F.nArm.hy, F.ball.arm); weapon(c, F, [e.x, F.headY + e.y]); } miLimb(c, F, F.nArm, false, true); c.restore();
}
// What comes out of the chest, in the world: from (x0, y0) to (x1, y1). kind: 'tongue', 'spring' (a glove on a spring) or 'key'.
export function drawLick(c, kind, x0, y0, x1, y1) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / l, uy = (y1 - y0) / l; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (kind === 'tongue') {
    const m = Math.min(10, l * 0.1), way = d => { c.beginPath(); c.moveTo(x0, y0 + d); c.quadraticCurveTo(x0 + ux * l * 0.55 + uy * m, y0 + uy * l * 0.55 - ux * m + d, x1, y1 + d); }; way(0); c.strokeStyle = MI_INK; c.lineWidth = 17; c.stroke(); c.beginPath(); c.arc(x1, y1, 11, 0, Math.PI * 2); c.fillStyle = MI_INK; c.fill();
    way(0); c.strokeStyle = MI_GUM; c.lineWidth = 11.6; c.stroke(); c.beginPath(); c.arc(x1, y1, 8.2, 0, Math.PI * 2); c.fillStyle = MI_GUM; c.fill(); way(-1.6); c.strokeStyle = MI_LICK; c.lineWidth = 7.4; c.stroke(); c.beginPath(); c.arc(x1 - 0.6, y1 - 1.6, 5.8, 0, Math.PI * 2); c.fillStyle = MI_LICK; c.fill(); way(-3.6); c.strokeStyle = MI_LICKLIT; c.lineWidth = 2; c.stroke();
  } else if (kind === 'spring') {
    const n = 9, way = () => { c.beginPath(); c.moveTo(x0, y0); for (let i = 1; i <= n; i++) { const k = i / (n + 1), s = (i % 2 ? 1 : -1) * 8; c.lineTo(x0 + ux * l * k - uy * s, y0 + uy * l * k + ux * s); } c.lineTo(x1, y1); }; way(); c.strokeStyle = MI_INK; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#c9d2e8'; c.lineWidth = 3; c.stroke();
    c.translate(x1, y1); c.rotate(Math.atan2(uy, ux)); fiPoly(c, [[-13, -7], [-5, -7], [-5, 7], [-13, 7]]); c.strokeStyle = MI_INK; c.lineWidth = 3.4; c.stroke(); c.fillStyle = '#fff3d6'; c.fill(); const glove = k => { c.beginPath(); c.moveTo(-6 * k, -9 * k); c.quadraticCurveTo(6 * k, -15 * k, 13 * k, -8 * k); c.quadraticCurveTo(18 * k, 0, 12 * k, 8 * k); c.quadraticCurveTo(4 * k, 13 * k, -6 * k, 9 * k); c.closePath(); }; glove(1.08); c.stroke(); c.fillStyle = '#b3122e'; c.fill(); c.translate(1, -1.6); glove(0.78); c.fillStyle = '#f23a4e'; c.fill(); c.strokeStyle = MI_INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-3, 5.6); c.quadraticCurveTo(5, 3, 8, 7.6); c.stroke(); c.fillStyle = '#ffb3ae'; c.beginPath(); c.ellipse(7, -5, 3.2, 1.7, 0.4, 0, Math.PI * 2); c.fill();
  } else {   // the key: a ring in the hand, a long shaft, a bit with two teeth
    c.translate(x0, y0); c.rotate(Math.atan2(uy, ux)); const shape = () => { c.beginPath(); c.moveTo(4, 0); c.lineTo(l + 6, 0); c.moveTo(l - 16, 0); c.lineTo(l - 16, 13); c.moveTo(l - 5, 0); c.lineTo(l - 5, 16); c.moveTo(l + 5, 0); c.lineTo(l + 5, 11); c.moveTo(l - 27, -5); c.lineTo(l - 27, 5); }; c.lineCap = 'butt'; c.strokeStyle = MI_INK; c.lineWidth = 12; c.beginPath(); c.arc(-7, 0, 10, 0, Math.PI * 2); c.stroke(); c.lineCap = 'square'; shape(); c.lineWidth = 11; c.stroke();
    c.strokeStyle = MI_GOLDSHADE; c.lineWidth = 5.6; c.lineCap = 'butt'; c.beginPath(); c.arc(-7, 0, 10, 0, Math.PI * 2); c.stroke(); shape(); c.lineWidth = 6.4; c.stroke(); c.strokeStyle = MI_GOLD; c.lineWidth = 2.6; c.beginPath(); c.arc(-7, -1, 10, 0, Math.PI * 2); c.moveTo(4, -1.4); c.lineTo(l + 7, -1.4); c.stroke();
  }
  c.restore();
}
export function drawBreath(c, x, y, d, reach, t) {   // the air that goes into the open lid: streaks that run in and get thinner on the way
  c.save(); c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const k = ((t * 0.05 + i * 0.382) % 1), a = (i % 7 - 3) * 0.19, u = 1 - k, r = 14 + reach * u, q = 14 + reach * Math.max(0, u - 0.2), at = v => [x + d * v * Math.cos(a), y + v * Math.sin(a) * (0.55 + 0.45 * u)], P = at(r), Q = at(q); c.globalAlpha = 0.85 * Math.min(1, k * 4) * Math.min(1, u * 3 + 0.3); for (const [w, col] of [[6.4, MI_INK], [3.8, i % 3 ? '#ffffff' : '#ffe9a8']]) { c.strokeStyle = col; c.lineWidth = w * (0.5 + 0.6 * u); c.beginPath(); c.moveTo(P[0], P[1]); c.lineTo(Q[0], Q[1]); c.stroke(); } } c.restore();
}
export function drawCoins(c, q) {   // a handful of coins that roll along the ground
  const d = Math.sign(q.vx || 1); c.save(); c.translate(q.x, q.y + q.r - 6); for (let i = 0; i < 6; i++) { const x = -d * i * 8 + Math.sin(i * 7 + q.life) * 2, y = -Math.abs(Math.sin(q.life * 0.45 + i * 1.7)) * (15 - i * 1.4), k = Math.abs(Math.cos(q.life * 0.5 + i)), r = 6 - i * 0.35; c.beginPath(); c.ellipse(x, y, r * (0.35 + 0.65 * k) + 2, r + 2, 0, 0, Math.PI * 2); c.fillStyle = MI_INK; c.fill(); c.beginPath(); c.ellipse(x, y, r * (0.35 + 0.65 * k), r, 0, 0, Math.PI * 2); c.fillStyle = MI_GOLDSHADE; c.fill(); c.beginPath(); c.ellipse(x - 0.6, y - 0.8, r * (0.35 + 0.65 * k) * 0.66, r * 0.7, 0, 0, Math.PI * 2); c.fillStyle = MI_GOLD; c.fill(); } c.restore();
}
