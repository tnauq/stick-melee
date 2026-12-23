import { INK } from './fighters.js';
import { BOSS, BOSS_MOVES } from '../modes/boss.js';
// The Author (ROADMAP M3-BOSS-01) on the 2D canvas: a giant pencil with a temper, what it sketches before it strikes, and its ink. Presentation only: it reads S.boss and changes nothing.
// drawAuthor(c, B, V): V = { me (whom it looks at), t, face (the font), calm (fewer flashes), y (the floor) }; B may be a bare { x, y, a } for a picture.
const PEN_WOOD = { deep: '#b8681a', dark: '#e08f1f', base: '#ffb52e', lit: '#ffd873', wood: '#eec48d', woodDark: '#c99558', lead: '#2a3158', leadLit: '#5b659c', tin: '#c9d2e8', tinDark: '#7d88ab', tinLit: '#f4f8ff', rub: '#ff7f8f', rubDark: '#cf5265', rubLit: '#ffb3bc' };
const PEN_PAPER = { deep: '#cfc8b4', dark: '#ded8c6', base: '#f1ecdc', lit: '#fbf8ee', wood: '#f6f2e6', woodDark: '#d8d2c0', lead: '#8f97bd', leadLit: '#b7bdd8', tin: '#e6e2d4', tinDark: '#c4bfae', tinLit: '#ffffff', rub: '#efe4dc', rubDark: '#d5c8be', rubLit: '#ffffff' };
const PEN_H = BOSS.len / 2, PEN_T = 30, penPath = (c, L) => { c.beginPath(); L.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
function drawPencil(c, a, spin, P, o) {   // along +x: the eraser at -PEN_H, the tip at +PEN_H; o = { broke, from, to (only this stretch of it), text, face }
  const from = o.from === undefined ? -PEN_H : o.from, to = o.to === undefined ? PEN_H : o.to, tip = o.broke ? 142 : PEN_H, sa = Math.sin(a), ca = Math.cos(a); c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); c.rect(from - (from <= -PEN_H ? 20 : 0), -60, to - from + (from <= -PEN_H ? 20 : 0) + (to >= PEN_H ? 20 : 0), 120); if (from > -PEN_H || to < PEN_H) c.clip();
  const shape = () => { c.beginPath(); c.moveTo(-PEN_H + 16, -PEN_T + 2); c.quadraticCurveTo(-PEN_H - 3, -PEN_T + 3, -PEN_H - 2, 0); c.quadraticCurveTo(-PEN_H - 3, PEN_T - 3, -PEN_H + 16, PEN_T - 2); c.lineTo(-108, PEN_T); c.lineTo(88, PEN_T); if (o.broke) penOn(c, [[140, 10], [146, 4], [139, 1], [148, -5], [140, -10]]); else { c.lineTo(tip - 6, 3.4); c.quadraticCurveTo(tip + 1, 0, tip - 6, -3.4); } c.lineTo(88, -PEN_T); c.lineTo(-108, -PEN_T); c.closePath(); };
  shape(); c.strokeStyle = INK; c.lineWidth = 9; c.stroke();
  // the painted wood: three or four faces of a six-sided stick, each lit by the way it looks
  const faces = []; for (let k = 0; k < 6; k++) { const n = spin + (k + 0.5) * Math.PI / 3, e0 = Math.sin(spin + k * Math.PI / 3), e1 = Math.sin(spin + (k + 1) * Math.PI / 3); if (Math.cos(n) < 0.02) continue; const v = 0.34 * Math.cos(n) + Math.sin(n) * (sa * 0.42 - ca * 0.8); faces.push([Math.min(e0, e1), Math.max(e0, e1), v > 0.62 ? P.lit : v > 0.12 ? P.base : v > -0.32 ? P.dark : P.deep]); }
  c.fillStyle = P.base; c.fillRect(-110, -PEN_T, 204, 2 * PEN_T);
  for (const [v0, v1, col] of faces) { c.fillStyle = col; c.beginPath(); c.moveTo(-110, v0 * PEN_T); c.lineTo(88, v0 * PEN_T); c.quadraticCurveTo(108, (v0 + v1) * PEN_T / 2, 88, v1 * PEN_T); c.lineTo(-110, v1 * PEN_T); c.closePath(); c.fill(); }
  // the sharpened end: the paint ends in arcs, then bare wood, then lead
  const L = o.broke ? 146 : tip, thin = x => PEN_T * Math.max(0.08, (PEN_H - x) / (PEN_H - 88)); c.save(); c.beginPath(); c.moveTo(70, -PEN_T); for (const [v0, v1] of faces.map(f => [f[0], f[1]]).sort((p, q) => p[0] - q[0])) { c.lineTo(88, v0 * PEN_T); c.quadraticCurveTo(108, (v0 + v1) * PEN_T / 2, 88, v1 * PEN_T); } c.lineTo(88, PEN_T); c.lineTo(L - 4, thin(L - 4)); c.lineTo(L - 4, -thin(L - 4)); c.lineTo(88, -PEN_T); c.closePath();
  c.fillStyle = P.wood; c.fill(); c.clip(); c.fillStyle = P.woodDark; const low = ca >= 0 ? 1 : -1; penPath(c, [[84, low * PEN_T], [PEN_H, low * 2], [PEN_H, low * 0.5], [84, low * PEN_T * 0.38]]); c.fill(); c.strokeStyle = P.woodDark; c.lineWidth = 1.6; for (const v of [-0.5, -0.1, 0.24]) { penPath(c, [[104, v * PEN_T], [136, v * thin(136)]]); c.stroke(); }
  c.fillStyle = P.lead; c.beginPath(); c.moveTo(133, -PEN_T); c.quadraticCurveTo(140, 0, 133, PEN_T); c.lineTo(PEN_H + 4, PEN_T); c.lineTo(PEN_H + 4, -PEN_T); c.closePath(); c.fill(); c.strokeStyle = P.leadLit; c.lineWidth = 2.4; penPath(c, [[141, -low * 5.5], [156, -low * 2]]); c.stroke(); c.restore();
  c.strokeStyle = INK; c.lineWidth = 2.6; c.globalAlpha = 0.5; for (const f of faces) if (Math.abs(f[1]) < 0.97) { penPath(c, [[-108, f[1] * PEN_T], [86, f[1] * PEN_T]]); c.stroke(); } c.globalAlpha = 1;
  // tin and rubber
  c.fillStyle = P.tin; c.fillRect(-140, -PEN_T - 1, 33, 2 * PEN_T + 2); c.fillStyle = P.tinLit; c.fillRect(-140, -low * PEN_T * 0.62 - 5, 33, 9); c.fillStyle = P.tinDark; c.fillRect(-140, low > 0 ? PEN_T * 0.45 : -PEN_T - 1, 33, PEN_T * 0.55 + 1); c.strokeStyle = INK; c.lineWidth = 2.6; for (const x of [-139, -130, -118, -108]) { penPath(c, [[x, -PEN_T], [x, PEN_T]]); c.stroke(); }
  c.save(); c.beginPath(); c.moveTo(-140, -PEN_T + 2); c.lineTo(-PEN_H + 16, -PEN_T + 2); c.quadraticCurveTo(-PEN_H - 3, -PEN_T + 3, -PEN_H - 2, 0); c.quadraticCurveTo(-PEN_H - 3, PEN_T - 3, -PEN_H + 16, PEN_T - 2); c.lineTo(-140, PEN_T - 2); c.closePath(); c.fillStyle = P.rub; c.fill(); c.clip(); c.fillStyle = P.rubDark; c.fillRect(-PEN_H - 4, low > 0 ? PEN_T * 0.35 : -PEN_T, 34, PEN_T * 0.65); c.fillStyle = P.rubLit; c.beginPath(); c.ellipse(-PEN_H + 13, -low * PEN_T * 0.45, 9, 5, 0, 0, Math.PI * 2); c.fill(); c.restore();
  if (o.text && Math.abs(Math.sin(spin * 3)) < 0.2) { c.save(); if (ca < -0.001) c.scale(-1, -1); c.font = '800 13px ' + o.text; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(110, 52, 4, 0.72)'; c.fillText('2B OR NOT 2B', ca < -0.001 ? -34 : 34, 0.5); c.restore(); }
  c.restore();
}
function penOn(c, L) { L.forEach(([x, y]) => c.lineTo(x, y)); }
function penFace(c, B, V, mood) {   // always the right way up: it slides around the wood as the pencil turns
  const f = { x: B.x - Math.cos(B.a) * 52, y: B.y - Math.sin(B.a) * 52 }, flat = Math.abs(Math.cos(B.a)), gap = 12.5 + 3 * flat, look = V.me ? Math.atan2(V.me.y - f.y, V.me.x - f.x) : 0.4, r = 12, t = V.t || 0, shut = mood !== 'out' && mood !== 'hurt' && t % 210 < 6;
  let lean = Math.PI / 2 - B.a; while (lean > Math.PI / 2) lean -= Math.PI; while (lean < -Math.PI / 2) lean += Math.PI; if (flat > 0.7) lean = Math.abs(B.a) < 1.2 ? -B.a : Math.PI - Math.abs(B.a) < 1.2 ? (B.a > 0 ? Math.PI - B.a : -Math.PI - B.a) : 0;
  c.save(); c.translate(f.x, f.y); c.rotate(-lean * 0.55); c.lineJoin = 'round'; c.lineCap = 'round';
  for (const s of [-1, 1]) {
    c.beginPath(); c.ellipse(s * gap, 0, r * 0.98, shut ? 2.4 : mood === 'tell' ? r * 0.82 : r * 1.08, 0, 0, Math.PI * 2); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.fillStyle = shut ? '#b8681a' : '#ffffff'; c.fill(); if (shut) continue; c.strokeStyle = INK; c.lineWidth = 4;
    if (mood === 'out') { penPath(c, [[s * gap - 5, -5], [s * gap + 5, 5]]); c.stroke(); penPath(c, [[s * gap + 5, -5], [s * gap - 5, 5]]); c.stroke(); } else if (mood === 'hurt') { penPath(c, [[s * (gap - 5), -5], [s * (gap + 4), 0], [s * (gap - 5), 5]]); c.stroke(); }
    else if (mood === 'dizzy') { c.lineWidth = 2.8; c.beginPath(); for (let i = 0; i < 16; i++) { const q = i * 0.62 + t * 0.12 * s, k = i * 0.52; c.lineTo(s * gap + Math.cos(q) * k, Math.sin(q) * k); } c.stroke(); }
    else { c.fillStyle = INK; c.beginPath(); c.arc(s * gap + Math.cos(look) * 5, Math.sin(look) * 5, mood === 'tell' ? 4.4 : 5.6, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(s * gap + Math.cos(look) * 5 - 1.8, Math.sin(look) * 5 - 2, 1.7, 0, Math.PI * 2); c.fill(); }
  }
  const up = mood === 'dizzy' || mood === 'out' ? -4 : mood === 'hurt' ? 5 : mood === 'tell' ? 8 : 5.5, y = mood === 'tell' ? -9 : -13; c.strokeStyle = INK; c.lineWidth = 6.5; for (const s of [-1, 1]) { penPath(c, [[s * (gap + 10), y - up], [s * (gap - 9), y + up * 0.7]]); c.stroke(); }
  c.lineWidth = 4.5; c.beginPath(); if (mood === 'hurt') { c.ellipse(0, 22, 6, 4.5, 0, 0, Math.PI * 2); c.fillStyle = INK; c.fill(); } else if (mood === 'dizzy' || mood === 'out') { c.moveTo(-9, 22); c.quadraticCurveTo(-4.5, 18, 0, 22); c.quadraticCurveTo(4.5, 26, 9, 22); c.stroke(); } else { c.moveTo(-9, mood === 'tell' ? 22 : 20); c.quadraticCurveTo(0, mood === 'tell' ? 18 : 25, 9, mood === 'tell' ? 22 : 19); c.stroke(); }
  c.restore();
}
// Sketched lines: white at first, red when it is about to happen.
function penDots(c, L, k, t, w = 5) { const hot = k > 0.6; c.save(); c.lineCap = 'round'; c.setLineDash([0.1, w * 2.9]); c.lineDashOffset = -t * 0.7; penPath(c, L); c.strokeStyle = INK; c.lineWidth = w + 5; c.stroke(); c.strokeStyle = hot ? '#ff5a5a' : '#ffffff'; c.lineWidth = w; c.stroke(); c.setLineDash([]); c.restore(); }
function penLine(c, L, w = 5, col = '#ffffff') { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; penPath(c, L); c.strokeStyle = INK; c.lineWidth = w + 5; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.restore(); }
const penWob = (i, t) => { const s = Math.sin(i * 127.1 + Math.floor(t / 6) * 31.7) * 43758.5; return (s - Math.floor(s) - 0.5) * 2; };   // the shiver of a line drawn by hand, new every six updates
function penWarn(c, B, V) {
  const P = BOSS_MOVES[B.move], ph = P && P[B.ph], tell = ph && ph[0] === 'tell', y = V.y, t = V.t || 0; if (!P) return; const k = tell ? Math.min(1, B.u / Math.max(1, ph[1] * 0.95)) : 0, ca = Math.cos(B.a), sa = Math.sin(B.a), tx = B.x + ca * PEN_H, ty = B.y + sa * PEN_H;
  if (tell) {
    if (B.move === 'poke') penDots(c, [[tx - B.side * 20, B.ty], [tx - B.side * 330, B.ty]], k, t);
    if (B.move === 'clap' && B.two) penDots(c, [[B.x - PEN_H - 20, B.ty], [B.two.x + PEN_H + 20, B.ty]], k, t);
    if (B.move === 'sweep') { penDots(c, [[tx - B.side * 20, y - 28], [tx - B.side * (V.w + 160), y - 28]], k, t); }
    if (B.move === 'drill') { const far = Math.min(900, sa > 0.05 ? (y - ty) / sa : 900); penDots(c, [[tx + ca * 20, ty + sa * 20], [tx + ca * far, ty + sa * far]], k, t); }
    if (B.move === 'flick') penDots(c, [[tx + ca * 16, ty + sa * 16], [tx + ca * 130, ty + sa * 130]], k, t);
    if (B.move === 'stamp') { const x = B.tx, w = 48 + 8 * Math.sin(t * 0.25); for (const s of [-1, 1]) penDots(c, [[x + s * 40, B.y + PEN_H + 14], [x + s * 40, y - 8]], k, t, 4); c.save(); c.globalAlpha = 0.4 + 0.4 * k; c.fillStyle = k > 0.6 ? '#ff5a5a' : '#ffffff'; c.beginPath(); c.ellipse(x, y - 1, w, 8, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
    if (B.move === 'swat') { const L = []; for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 - B.side * (i / 14) * 1.45; L.push([B.tx + Math.cos(a) * (BOSS.len + 6), y - 12 + Math.sin(a) * (BOSS.len + 6)]); } penDots(c, L, k, t); }
  }
  if (B.lines) B.lines.forEach(q => { const top = y - 520, now = q.t < 0; if (now) { const down = tell && B.lines[B.lines.length - 1] === q ? Math.min(y, Math.max(top, ty)) : y; penDots(c, [[q.x, y - 4], [q.x, down + 12]], k, t, 4); const L = []; for (let Y = top, i = 0; Y < down; Y += 26, i++) L.push([q.x + penWob(i, t) * 2.2, Y]); L.push([q.x, down]); penLine(c, L, 4); return; }
    const f = q.t / 40, w = q.t < 9 ? 24 - q.t : 5; c.save(); c.globalAlpha = q.t < 9 ? 1 : 1 - f; penLine(c, [[q.x, top - 80], [q.x, y]], w, q.t < 9 ? (V.calm ? '#ffd23f' : q.t % 4 < 2 ? '#ffffff' : '#ffd23f') : '#ffffff'); c.restore(); });
  if (B.ring) { const R = B.ring, a0 = -Math.PI / 2, k2 = R.t < 0 ? Math.max(0, Math.min(1, (k * 0.95 - 0.18) / 0.78)) : 1, L = []; c.save(); if (R.t < 0) { c.globalAlpha = 0.16 + 0.16 * k; c.fillStyle = k > 0.6 ? '#ff5a5a' : '#ffffff'; c.beginPath(); c.arc(R.x, R.y, R.r, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; }
    for (let i = 0; i <= Math.floor(44 * k2); i++) { const a = a0 + i / 44 * Math.PI * 2; L.push([R.x + Math.cos(a) * (R.r + penWob(i, t) * 2.4), R.y + Math.sin(a) * (R.r + penWob(i + 50, t) * 2.4)]); } if (L.length > 1) penLine(c, L, 5, k > 0.6 || R.t >= 0 ? '#ff5a5a' : '#ffffff');
    if (R.t >= 0) { const S = []; for (let i = 0; i < Math.min(60, R.t * 2.4); i++) { const a = i * 2.4 * 0.42 + penWob(i, 0) * 0.5, q = R.r * (0.55 + 0.4 * Math.abs(penWob(i + 9, 0))); S.push([R.x + Math.cos(a * 2.3 + i) * q, R.y + Math.sin(a * 1.7 + i * 1.9) * q]); } if (S.length > 1) penLine(c, S, 4.5); } c.restore(); }
  if (B.spots && tell) B.spots.forEach((x, i) => { const q = Math.max(0, Math.min(1, k * 2 - i)); if (q > 0) penDoodle(c, x, y - 40, q, t); });
}
function penDoodle(c, x, y, k, t) {   // a stick figure that is being drawn: head, body, arms, legs, one stroke after the other
  const part = (i, n) => Math.max(0, Math.min(1, (k * n - i))), j = i => penWob(i, t) * 1.8, seg = (a, b, q, i) => { if (q > 0) penLine(c, [[x + a[0] + j(i), y + a[1] + j(i + 1)], [x + a[0] + (b[0] - a[0]) * q, y + a[1] + (b[1] - a[1]) * q + j(i + 2)]], 4.5, '#2de2ff'); };
  const h = part(0, 6), L = []; for (let i = 0; i <= Math.floor(22 * h); i++) { const a = -Math.PI / 2 + i / 22 * Math.PI * 2; L.push([x + Math.cos(a) * 14 + j(i), y - 52 + Math.sin(a) * 14 + j(i + 7)]); } if (L.length > 1) penLine(c, L, 4.5, '#2de2ff');
  seg([0, -38], [0, 0], part(1, 6), 30); seg([0, -28], [-24, -8], part(2, 6), 33); seg([0, -28], [24, -10], part(3, 6), 36); seg([0, 0], [-15, 38], part(4, 6), 39); seg([0, 0], [16, 38], part(5, 6), 42);
}
export function drawAuthor(c, B, V) {
  const mv = BOSS_MOVES[B.move], ph = mv && mv[B.ph], white = B.hurt > 7 && !V.calm, mood = B.dead > 0 ? 'out' : B.hurt > 4 ? 'hurt' : B.move === 'snap' || (ph && ph[0] === 'rest' && B.ph === mv.length - 1 && B.move !== 'poke' && B.move !== 'flick' && B.move !== 'line') ? 'dizzy' : ph && ph[0] !== 'rest' ? 'tell' : 'calm';
  if (B.move && !B.dead) penWarn(c, B, V); const sx = B.hurt > 0 ? Math.sin(B.hurt * 2.6) * B.hurt * 0.45 : 0, body = (Q, P, o) => { c.save(); c.translate(Q.x + sx, Q.y); c.rotate(Q.a); drawPencil(c, Q.a, B.spin || 0, P, o); c.restore(); };
  if (B.two) { body(B.two, PEN_PAPER, { broke: B.broke }); }
  if (B.dead > 104) { const t = B.dead - 104; for (const s of [-1, 1]) { const Q = { x: B.x + Math.cos(B.a) * s * t * 2.4, y: B.y + Math.sin(B.a) * s * t * 2.4 - t * 3.4 + t * t * 0.16, a: B.a + s * t * 0.045 }; body(Q, PEN_WOOD, s < 0 ? { broke: true, to: 6 } : { broke: true, from: 6 }); if (s < 0) penFace(c, Object.assign({}, B, Q), V, 'out'); } return; }
  const P = white ? Object.fromEntries(Object.keys(PEN_WOOD).map(k => [k, '#ffffff'])) : PEN_WOOD; body(B, P, { broke: B.broke, text: white ? null : V.face });
  if (B.move === 'drill' && B.ph < 2 || (B.move === 'snap' && B.ph === 3)) { const x = B.x + Math.cos(B.a) * (PEN_H - 40), y = B.y + Math.sin(B.a) * (PEN_H - 40), t = V.t || 0; c.save(); c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const q = (t * 0.045 + i * 0.2) % 1, a = B.a + Math.PI + penWob(i, 0) * 1.4, d = 20 + q * 110, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + q * q * 60; c.globalAlpha = 1 - q; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(px, py, 9 + 5 * q, a + q * 7, a + q * 7 + 3.6); c.stroke(); c.strokeStyle = i % 2 ? '#eec48d' : '#ffb52e'; c.lineWidth = 4; c.stroke(); } c.restore(); }
  penFace(c, Object.assign({}, B, { x: B.x + sx }), V, mood);
}
export function drawInk(c, q) {   // a blot of ink on its way, with a tail of drops
  const a = Math.atan2(q.vy, q.vx), r = q.r, k = 1 + 0.08 * Math.sin(q.life * 0.7); c.save(); c.translate(q.x, q.y); c.rotate(a); const blob = w => { c.beginPath(); c.moveTo(-r * 2.1, 0); c.quadraticCurveTo(-r * 0.7, -r * 0.95 * k, r * 0.25, -r * 0.92); c.quadraticCurveTo(r * 1.15 * k, -r * 0.6, r * 1.1 * k, 0); c.quadraticCurveTo(r * 1.15 * k, r * 0.6, r * 0.25, r * 0.92); c.quadraticCurveTo(-r * 0.7, r * 0.95 * k, -r * 2.1, 0); if (w) { c.lineWidth = w; c.stroke(); } else c.fill(); };
  c.lineJoin = 'round'; c.strokeStyle = '#e8ecff'; blob(7); c.fillStyle = '#2a2f6e'; blob(0); c.fillStyle = '#7d88e0'; c.beginPath(); c.ellipse(r * 0.28, -r * 0.4, r * 0.34, r * 0.2, 0.3, 0, Math.PI * 2); c.fill(); for (const [d, s] of [[2.7, 0.24], [3.4, 0.15]]) { c.beginPath(); c.arc(-r * d, Math.sin(q.life * 0.4 + d) * 3, r * s, 0, Math.PI * 2); c.fillStyle = '#e8ecff'; c.lineWidth = 0; c.fill(); } c.restore();
}
