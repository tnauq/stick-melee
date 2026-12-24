import { drawFighter, INK } from './fighters.js';
import { drawWood } from './wood.js';
import { drawBoss } from './boss.js';
// Drawings of the solo modes (src/modes/solo.js), all on the 2D canvas: the straw dummy, the outline enemies, and what a mode puts into the world (barrier, distance signs, targets).
// Presentation only. The figures are drawn in the fighter's own frame like fighters.js does it (facing right, hips at 0, 0; feet at y = 40).
const soPoly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
export function drawStraw(c, F) {   // look `straw`: a bundle of straw on a post, a target on its chest, a sewn-up burlap head
  const y = F.headY, part = (path, fill, w = 3) => { path(); if (F.sil) { c.fillStyle = F.sil; c.fill(); if (F.grow) { c.strokeStyle = F.sil; c.lineWidth = F.grow * 2; c.stroke(); } return; } c.strokeStyle = F.ink; c.lineWidth = w; c.stroke(); c.fillStyle = fill; c.fill(); };
  const poly = (pts, fill, w) => part(() => soPoly(c, pts), fill, w), white = F.col === '#ffffff', P = white ? { post: '#dfe6ff', straw: '#ffffff', lit: '#ffffff', dark: '#dfe6ff', rope: '#c3c9e6', head: '#ffffff' } : { post: '#7a4f2e', straw: '#d79c33', lit: '#f6cf62', dark: '#a86f1f', rope: '#7a4f2e', head: '#c79a62' };
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  poly([[-3.4, -4], [3.4, -4], [3.4, 37], [-3.4, 37]], P.post); poly([[-15, 35], [15, 35], [18, 40.5], [-18, 40.5]], P.post);
  poly([[-29, y + 20], [29, y + 17], [29, y + 23], [-29, y + 26]], P.post);
  for (const s of [-1, 1]) poly([[s * 22, y + 15], [s * 33, y + 12], [s * 38, y + 17], [s * 34, y + 20], [s * 39, y + 24], [s * 32, y + 28], [s * 22, y + 27]], P.straw, 2.6);   // straw hands
  poly([[-12, y + 12], [12, y + 12], [17, y + 32], [13, 9], [16, 17], [7, 13], [2, 19], [-4, 13], [-10, 18], [-13, 9], [-17, y + 32]], P.straw);
  if (!F.sil) {
    c.fillStyle = P.lit; soPoly(c, [[-10, y + 14], [-1, y + 14], [-3, 8], [-10, 8], [-14, y + 32]]); c.fill(); c.strokeStyle = P.dark; c.lineWidth = 1.3; c.beginPath(); for (const [a, b, d] of [[7, 20, 9], [11, 30, 10], [3, 36, 4], [-7, 34, -9]]) { c.moveTo(a, y + b); c.lineTo(d, y + b + 12); } c.stroke();
    c.strokeStyle = F.ink; c.lineWidth = 6; const rope = (h, w) => { c.beginPath(); c.moveTo(-w, h); c.quadraticCurveTo(0, h + 3, w, h - 1); c.stroke(); }; rope(y + 17, 12.5); rope(6, 13); c.strokeStyle = P.rope; c.lineWidth = 3.2; rope(y + 17, 12.5); rope(6, 13);
    for (const [r, col] of [[9.6, '#ffffff'], [6.6, white ? '#c3c9e6' : '#e8443f'], [3, '#ffffff']]) { c.beginPath(); c.ellipse(1.5, y + 31, r * 0.94, r, 0, 0, Math.PI * 2); if (r > 9) { c.strokeStyle = F.ink; c.lineWidth = 2.4; c.stroke(); } c.fillStyle = col; c.fill(); }
  }
  for (const [a, b, d] of [[-7, -15, -11], [0, -18, 2], [7, -14, 13]]) poly([[a - 3, y - 8], [d, y + b - 4], [a + 3, y - 8]], P.straw, 2.4);   // a tuft on top
  part(() => { c.beginPath(); c.ellipse(0, y, 13.4, 13.8, 0, 0, Math.PI * 2); }, P.head);
  if (!F.sil) {
    c.fillStyle = 'rgba(255,240,205,0.35)'; c.beginPath(); c.ellipse(-3.5, y - 4, 7, 6, -0.5, 0, Math.PI * 2); c.fill(); c.strokeStyle = F.ink; c.lineWidth = 2.2; const hurt = F.mood === 'hurt' || F.mood === 'out';
    for (const x of [-1.5, 7]) { c.beginPath(); if (hurt) { c.moveTo(x - 2.6, y - 5); c.lineTo(x + 2.6, y + 0.4); c.moveTo(x + 2.6, y - 5); c.lineTo(x - 2.6, y + 0.4); } else { c.moveTo(x, y - 4.4); c.lineTo(x, y - 0.4); c.moveTo(x - 2, y - 2.4); c.lineTo(x + 2, y - 2.4); } c.stroke(); }
    c.lineWidth = 1.8; c.beginPath(); c.moveTo(-3, y + 5.4); c.lineTo(9, y + 4.4); for (const x of [-1, 2, 5, 8]) { c.moveTo(x, y + 3); c.lineTo(x + 0.4, y + 7); } c.stroke();
  }
  c.restore();
}
export function drawWire(c, F, col) {   // an outline enemy (M3-MODE-05): the fighter as a dotted figure on a breath of its silhouette
  const S = F.shoulderY, B = F.ball, limb = P => P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))), a = c.globalAlpha;
  c.save(); c.globalAlpha = a * 0.2; drawFighter(c, Object.assign({}, F, { sil: col, grow: 0 })); c.globalAlpha = a;
  c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  if (B) { c.moveTo(B.r, F.headY); c.ellipse(0, F.headY, B.r, B.r * B.sq, 0, 0, Math.PI * 2); for (const [j, k] of [[F.nArm, 'h'], [F.fArm, 'h'], [F.nLeg, 'f'], [F.fLeg, 'f']]) { const x = j[k + 'x'], y = j[k + 'y'], l = Math.hypot(x, y) || 1, r = B.r * B.sq; c.moveTo(x / l * r, F.headY + y / l * r); c.lineTo(x / l * (r + 17), F.headY + y / l * (r + 17)); } }
  else { c.moveTo(F.head, F.headY); c.arc(0, F.headY, F.head, 0, Math.PI * 2); limb([[0, F.headY + F.head], [0, 0]]); for (const j of [F.fArm, F.nArm]) limb([[0, S], [j.ex, S + j.ey], [j.hx, S + j.hy]]); for (const j of [F.fLeg, F.nLeg]) limb([[0, 0], [j.kx, j.ky], [j.fx, j.fy]]); const W = F.weapon, x = F.nArm.hx, y = S + F.nArm.hy; if (W) limb([[x, y], [x + Math.sin(W.a) * W.len * (1 - W.grip), y + Math.cos(W.a) * W.len * (1 - W.grip)]]); }
  c.strokeStyle = INK; c.lineWidth = 7; c.globalAlpha = a * 0.7; c.stroke(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 3.2; c.setLineDash([0.1, 5.6]); c.lineDashOffset = -F.t * 0.22; c.lineWidth = 3.9; c.stroke(); c.setLineDash([]);
  c.restore();
}
// What the mode shows in the world. S = the mode's state, V = { platforms, x0, x1 (world x at the screen's edges), t, face, best (the record), calm (fewer flashes) }.
export function drawSoloWorld(c, key, S, V) {
  if (key === 'homerun') { hrField(c, S, V); hrBarrier(c, S, V); }
  if (S.targets) S.targets.forEach((q, i) => { if (q.on) bullseye(c, q, V.t + i * 13); });
  if (S.wood) drawWood(c, S.wood, { me: V.me, t: V.t, calm: V.calm, deep: V.deep, y: V.platforms[0].y, w: V.platforms[0].w, x0: V.platforms[0].x });
  if (S.boss) drawBoss(c, S.boss, { me: V.me, t: V.t, face: V.face, calm: V.calm, deep: V.deep, y: V.platforms[0].y, w: V.platforms[0].w, x0: V.platforms[0].x });
}
function bullseye(c, q, t) {   // a tough target wears a steel rim with rivets, and rattles when a hit was too weak
  const r = q.r, k = 1 + 0.045 * Math.sin(t * 0.09); c.save(); c.translate(q.x + (q.dent > 0 ? Math.sin(q.dent * 2.2) * 3 : 0), q.y); c.scale(k, k);
  if (q.hard) { c.beginPath(); c.arc(0, 0, r * 1.32, 0, Math.PI * 2); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.fillStyle = '#8f98b8'; c.fill(); c.fillStyle = '#e6ecff'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.4; c.beginPath(); c.arc(Math.cos(a) * r * 1.17, Math.sin(a) * r * 1.17, 1.9, 0, Math.PI * 2); c.fill(); } }
  for (const [f, col] of [[1, '#ff4d4d'], [0.72, '#ffffff'], [0.46, '#ff4d4d'], [0.2, '#ffffff']]) { c.beginPath(); c.arc(0, 0, r * f, 0, Math.PI * 2); if (f === 1) { c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); } c.fillStyle = col; c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-r * 0.36, -r * 0.42, r * 0.26, r * 0.14, -0.7, 0, Math.PI * 2); c.fill(); c.restore();
}
function hrField(c, S, V) {   // distance signs: a peg every 10 m, a sign every 50 m, a flag on the record
  const m = V.platforms[0], f = V.platforms[1], X0 = m.x + m.w; if (!f) return; c.save(); c.textAlign = 'center'; c.lineJoin = 'round'; const last = Math.floor((V.x1 - X0) / 100) + 1;
  for (let i = Math.max(0, Math.floor((V.x0 - X0) / 100) - 1); i <= last; i++) {
    const x = X0 + i * 100; if (x < f.x + 8 || !i) continue; const big = i % 5 === 0; c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(x - 1.5, f.y - (big ? 0 : 9), 3, big ? 6 : 13); if (!big) continue;
    const n = String(i * 10), w = 26 + n.length * 13, h = i % 10 === 0 ? 74 : 56; c.fillStyle = INK; c.fillRect(x - 3.5, f.y - h, 7, h); c.fillStyle = '#c3c9e6'; c.fillRect(x - 1.6, f.y - h, 3.2, h);
    soPoly(c, [[x - w / 2 + 5, f.y - h - 30], [x + w / 2 + 5, f.y - h - 30], [x + w / 2 - 5, f.y - h], [x - w / 2 - 5, f.y - h]]); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.fillStyle = i % 10 === 0 ? '#e8443f' : '#26407f'; c.fill(); c.fillStyle = '#fff'; c.font = '800 24px ' + V.face; c.fillText(n, x, f.y - h - 6.5);
  }
  const flag = (x, y, col, text) => { c.fillStyle = INK; c.fillRect(x - 2.6, y - 92, 5.2, 92); c.fillStyle = '#fff'; c.fillRect(x - 1.1, y - 92, 2.2, 92); soPoly(c, [[x + 1, y - 90], [x + 34 + Math.sin(V.t * 0.12) * 3, y - 79 + Math.sin(V.t * 0.17) * 2], [x + 1, y - 66]]); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = col; c.fill(); c.font = '800 19px ' + V.face; c.strokeStyle = INK; c.lineWidth = 5; c.strokeText(text, x, y - 100); c.fillStyle = col; c.fillText(text, x, y - 100); };
  if (V.best > 0 && X0 + V.best > f.x) flag(X0 + V.best, f.y, '#ffd23f', 'Best'); if (S.land) flag(S.land, f.y, '#5dff9a', (S.dist / 10).toFixed(1) + ' m');
  c.restore();
}
function hrBarrier(c, S, V) {   // two walls of light that hold the dummy until the time is up; they flicker in the last second
  if (S.phase !== 'hit') return; const m = V.platforms[0], left = V.hit - S.t, a = left < 60 && !V.calm ? (Math.floor(left / 5) % 2 ? 0.35 : 1) : 1, top = m.y - 520; c.save(); c.globalAlpha = a;
  for (const x of [m.x + 4, m.x + m.w - 4]) {
    const g = c.createLinearGradient ? c.createLinearGradient(0, top, 0, m.y) : null; if (g) { g.addColorStop(0, 'rgba(45,226,255,0)'); g.addColorStop(0.4, 'rgba(45,226,255,0.28)'); g.addColorStop(1, 'rgba(45,226,255,0.6)'); } c.fillStyle = g || 'rgba(45,226,255,0.35)'; c.fillRect(x - 7, top, 14, m.y - top);
    c.fillStyle = 'rgba(230,252,255,0.85)'; c.fillRect(x - 1.2, top + 150, 2.4, m.y - top - 150); for (let i = 0; i < 7; i++) { const y = m.y - ((V.t * 2.2 + i * 74) % 518); c.globalAlpha = a * Math.min(1, (y - top) / 220) * 0.8; c.fillRect(x - 9, y, 18, 2.4); } c.globalAlpha = a;
  }
  c.restore();
}
