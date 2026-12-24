import { Math } from '../sim/exact.js';
import { SM_PROPS } from './shroom.js';
// Glitch's drawing (ROADMAP M2-FTR-GLITCH): a flat figure of squares and bars in one colour, with two colours that peel off it to the left and to the right, two square eyes, now and then a
// strip that slips; and the desktop things he hits with (`prop` of a move). Same frame and same F as src/render/fighters.js: facing right, hips at 0, 0. Nothing here is read by the sim.
const GL_INK = '#0b0b14', bright = c => { const n = parseInt(c.slice(1), 16); return (n >> 16 & 255) * 0.3 + (n >> 8 & 255) * 0.59 + (n & 255) * 0.11 > 150; };
function glBar(c, x0, y0, x1, y1, w) {   // a limb: a bar with square ends
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / l * w / 2, uy = (y1 - y0) / l * w / 2; c.moveTo(x0 - ux + uy, y0 - uy - ux); c.lineTo(x1 + ux + uy, y1 + uy - ux); c.lineTo(x1 + ux - uy, y1 + uy + ux); c.lineTo(x0 - ux - uy, y0 - uy + ux); c.closePath();
}
const glBox = (c, x, y, w, h) => { c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); };
const HEAD_ROWS = ['.XXXX', 'XXXXX', 'XXXXX', 'XXXXX', '.XXX.', 'X.XX.'];
function glHead(c, F, y) { const q = F.head * 0.46; HEAD_ROWS.forEach((r, j) => { for (let i = 0; i < 5; i++) if (r[i] === 'X') glBox(c, (i - 2.5) * q - 0.3, y + (j - 3) * q - 0.3, q + 0.6, q + 0.6); }); const k = Math.floor(F.t / 16) % 4; glBox(c, [2.9, 3.3, -3.9, -3.4][k] * q, y + [-3.4, -1.2, -2.6, 0.4][k] * q, q * 0.8, q * 0.8); }   // the last square is one that got away
function glBody(c, F) {   // everything he is, as one path
  const sy = F.shoulderY; c.beginPath();
  for (const j of [F.fLeg, F.nLeg]) { glBar(c, 0, 0, j.kx, j.ky, 7); glBar(c, j.kx, j.ky, j.fx, j.fy - 2, 6.4); glBox(c, j.fx - 4.6, j.fy - 3.4, 13, 6); }
  glBox(c, -6.6, sy - 8, 14, 11); glBox(c, -5.6, sy + 3, 11, (-3 - sy) * 0.5); glBox(c, -6.4, sy + 3 + (-3 - sy) * 0.5, 12, (-3 - sy) * 0.5 + 1);
  for (const j of [F.fArm, F.nArm]) { glBar(c, 0, sy, j.ex, sy + j.ey, 6); glBar(c, j.ex, sy + j.ey, j.hx, sy + j.hy, 5.6); glBox(c, j.hx - 4.6, sy + j.hy - 4.6, 9.2, 9.2); }
  glHead(c, F, F.headY);
}
function glEyes(c, F, y) {
  const q = F.head * 0.46, m = F.mood; c.fillStyle = bright(F.ink) ? GL_INK : '#ffffff'; for (const x of [0.1, 1.5]) {
    if (m === 'hurt' || m === 'out') { c.save(); c.translate((x + 0.35) * q, y - 0.6 * q); c.rotate(Math.PI / 4); c.fillRect(-q * 0.62, -q * 0.17, q * 1.24, q * 0.34); c.fillRect(-q * 0.17, -q * 0.62, q * 0.34, q * 1.24); c.restore(); }
    else { const h = m === 'blink' ? 0.24 : m === 'fierce' || m === 'charge' ? 0.7 : 1.3; c.fillRect(x * q, y - (0.55 + h / 2) * q, q * 0.72, h * q); } }
  if (m === 'fierce') c.fillRect(0.4 * q, y + 0.62 * q, q * 1.5, q * 0.42);
}
function glPasses(c, F, path, eyes) {
  if (F.sil) { path(); c.fillStyle = F.sil; c.fill(); if (F.grow) { c.strokeStyle = F.sil; c.lineWidth = F.grow * 2; c.lineJoin = 'miter'; c.stroke(); } return; }
  const off = F.mood === 'hurt' || F.mood === 'out' ? 5 : F.mood === 'charge' ? 3.4 : 2.3;
  c.save(); c.translate(off, 0.8); path(); c.fillStyle = F.cl.band; c.fill(); c.restore(); c.save(); c.translate(-off, -0.8); path(); c.fillStyle = F.col; c.fill(); c.restore(); path(); c.fillStyle = F.ink; c.fill(); eyes();
}
export function drawPixelHead(c, F) { c.save(); glPasses(c, F, () => { c.beginPath(); glHead(c, F, F.headY); }, () => glEyes(c, F, F.headY)); c.restore(); }
export function drawPixel(c, F) {
  const all = () => glPasses(c, F, () => glBody(c, F), () => glEyes(c, F, F.headY)), beat = Math.floor(F.t) % 97; if (F.sil || (beat > 7 && F.mood !== 'hurt')) { all(); return; }
  const Y = [-200, F.headY - 4, F.headY + 14, F.shoulderY + 22, 200], s = Math.floor(F.t / 3); for (let i = 0; i < 4; i++) { c.save(); c.beginPath(); c.rect(-200, Y[i], 400, Y[i + 1] - Y[i]); c.clip(); c.translate([5, -6, 7, -4, 0][(i + s) % 5], 0); all(); c.restore(); }   // out of step for a moment
}
// ---- the things in his hands. K = { f: facing, t: updates since it came up, n: variant or number }; r = the circle that hits ----
const glPlate = (c, x, y, w, h, fill, line = 2.6) => { c.beginPath(); glBox(c, x, y, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = line + 3; c.stroke(); c.strokeStyle = GL_INK; c.lineWidth = line; c.stroke(); c.fillStyle = fill; c.fill(); };
const glText = (c, s, x, y, px, col) => { c.font = '800 ' + px + 'px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };
const glCap = (c, r, sign) => { glPlate(c, -r, -r * 0.86, r * 2, r * 1.8, '#c9cede'); glPlate(c, -r * 0.8, -r * 0.94, r * 1.6, r * 1.44, '#f4f6ff', 1.6); sign(); };
export const PROPS = {
  noise(c, r, K) { for (let i = 0; i < 14; i++) { const a = (i * i * 7 + K.t * 5) % 11 / 11 - 0.5, b = (i * 31 + i * i * 3 + K.t * 7) % 13 / 13 - 0.5; c.fillStyle = ['#ffffff', GL_INK, '#8b90a8'][(i + K.t) % 3]; c.fillRect(a * r * 2.2, b * r * 2.2, 5, 5); } },
  block(c, r) { glPlate(c, -r * 0.8, -r * 0.8, r * 1.6, r * 1.6, '#5b6178'); c.fillStyle = '#aab1cc'; c.fillRect(-r * 0.8, -r * 0.8, r * 1.6, r * 0.3); c.fillRect(-r * 0.8, -r * 0.8, r * 0.3, r * 1.6); c.fillStyle = GL_INK; c.fillRect(-r * 0.12, -r * 0.12, r * 0.4, r * 0.4); },
  wait(c, r, K) { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, k = (i - Math.floor(K.t / 2) + 80) % 8 / 8; c.beginPath(); glBox(c, Math.cos(a) * r * 0.8 - 4.5, Math.sin(a) * r * 0.8 - 4.5, 9, 9); c.strokeStyle = GL_INK; c.lineWidth = 3; c.stroke(); c.fillStyle = k > 0.8 ? '#ffffff' : k > 0.5 ? '#9fb4ff' : '#4a5488'; c.fill(); } },
  squiggle(c, r) { c.lineJoin = 'miter'; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(-r * 2.4 + i * r * 0.48, (i % 2 ? -1 : 1) * r * 0.36); c.strokeStyle = GL_INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#ff3349'; c.lineWidth = 4.6; c.stroke(); },
  bar(c, r, K) { glPlate(c, -r * 1.5, -6, r * 3, 12, '#2a2f45'); c.fillStyle = '#4dff9d'; for (let i = 0; i < Math.min(8, 1 + K.t); i++) c.fillRect(-r * 1.42 + i * r * 0.36, -3.4, r * 0.28, 6.8); },
  cursor(c, r) { c.rotate(Math.PI * 0.62); c.scale(r / 15, r / 15); c.beginPath(); [[0, -20], [0, 9], [6.4, 3.4], [10.6, 13], [15, 11], [10.8, 1.8], [19, 1.4]].forEach(([x, y], i) => (i ? c.lineTo(x - 7, y) : c.moveTo(x - 7, y))); c.closePath(); c.lineJoin = 'miter'; c.strokeStyle = GL_INK; c.lineWidth = 6; c.stroke(); c.fillStyle = '#ffffff'; c.fill(); },
  popup(c, r, K) { const w = r * 2.1, h = r * 1.5; glPlate(c, -w / 2, -h / 2, w, h, '#e9ecf8'); c.fillStyle = '#3557ff'; c.fillRect(-w / 2, -h / 2, w, h * 0.28); c.fillStyle = '#ff3349'; c.fillRect(w / 2 - h * 0.28, -h / 2, h * 0.28, h * 0.28); c.save(); c.scale(K.f, 1); glText(c, '!', 0, h * 0.16, r * 0.95, GL_INK); c.restore(); },
  bracket(c, r, K) { const s = K.side; c.lineJoin = 'miter'; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-s * r * 0.5, -r); c.lineTo(s * r * 0.4, -r); c.lineTo(s * r * 0.4, r); c.lineTo(-s * r * 0.5, r); c.strokeStyle = '#ffffff'; c.lineWidth = 14; c.stroke(); c.strokeStyle = GL_INK; c.lineWidth = 9; c.stroke(); },
  scatter(c, r, K) { const k = [0.5, 1, 0.7][Math.floor(K.t / 5) % 3]; for (let i = 0; i < 12; i++) { const a = i * 0.5236 + (i % 2 ? 0.2 : 0), l = r * k * (i % 2 ? 1 : 0.78); c.beginPath(); glBox(c, Math.cos(a) * l - 4, Math.sin(a) * l - 4, 8, 8); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke(); c.fillStyle = GL_INK; c.fill(); } },
  folder(c, r) { const w = r * 1.8, h = r * 1.3; glPlate(c, -w / 2, -h * 0.72, w * 0.42, h * 0.4, '#d9992b'); glPlate(c, -w / 2, -h / 2, w, h, '#ffcf5a'); c.fillStyle = '#ffe7a3'; c.fillRect(-w / 2 + 2, -h / 2 + 2, w - 4, h * 0.2); },
  load(c, r, K) { const n = Math.min(4, 1 + Math.floor(K.t / 4)), w = r * 2.1; glPlate(c, -w / 2, -9, w, 18, '#2a2f45'); c.fillStyle = n === 4 ? '#4dff9d' : '#9fb4ff'; c.fillRect(-w / 2 + 2, -6, (w - 4) * n / 4, 12); c.save(); c.scale(K.f, 1); glText(c, n * 25 + '%', 0, -20, 15, '#ffffff'); c.restore(); },
  fan(c, r, K) { c.save(); c.scale(K.t % 4 < 2 ? 1 : 0.35, 1); glPlate(c, -r, -5, r * 2, 10, '#c9cede'); c.restore(); glPlate(c, -4, -9, 8, 22, '#5b6178'); c.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 6; i++) { const k = (K.t * 3 + i * 23) % 70; c.fillRect((i - 2.5) * r * 0.42, -14 - k, 3, 12); } },
  key(c, r, K) { glCap(c, r, () => { c.save(); c.scale(K.f, 1); glText(c, 'CAPS', 0, -r * 0.2, r * 0.56, GL_INK); c.restore(); }); },
  arrow(c, r) { glCap(c, r, () => { c.fillStyle = GL_INK; c.beginPath(); c.moveTo(0, -r * 0.74); c.lineTo(r * 0.44, -r * 0.2); c.lineTo(r * 0.16, -r * 0.2); c.lineTo(r * 0.16, r * 0.3); c.lineTo(-r * 0.16, r * 0.3); c.lineTo(-r * 0.16, -r * 0.2); c.lineTo(-r * 0.44, -r * 0.2); c.closePath(); c.fill(); }); },
  sign(c, r, K) { const n = K.n || '?', hot = n === '9' ? '#ff3349' : n === '1' ? '#8b90a8' : n === '7' ? '#2fc46b' : n === '8' ? '#6fd8ff' : '#ffcf5a'; glPlate(c, -3, r * 0.5, 6, r * 0.9, '#5b6178'); glPlate(c, -r, -r, r * 2, r * 1.6, hot); c.save(); c.scale(K.f, 1); glText(c, 'ERROR', 0, -r * 0.68, r * 0.44, GL_INK); glText(c, String(n), 0, -r * 0.06, r * 1.1, GL_INK); c.restore(); },
  buffer(c, r, K) { glPlate(c, -r * 0.5, -r, r, r * 2, '#1a1f36'); for (let i = 0; i < 3; i++) { c.fillStyle = i < K.held ? '#4dff9d' : '#39415f'; c.fillRect(-r * 0.32, r * (0.42 - i * 0.6), r * 0.64, r * 0.42); } },
  flood(c, r, K) { for (let i = 0; i < 26; i++) { const x = ((i * 17 + K.t * 9) % 60 / 60 - 0.5) * r * 2.6, y = ((i * 29) % 47 / 47 - 0.5) * r * 2; c.beginPath(); glBox(c, x, y, 9, 9); c.strokeStyle = GL_INK; c.lineWidth = 3; c.stroke(); c.fillStyle = ['#4dff9d', '#ffffff', '#2bb8ff'][i % 3]; c.fill(); } },
  cells(c, r, K) { for (let i = 0; i < 3; i++) { c.beginPath(); glBox(c, (i - 1.5) * r * 1.7 + r * 0.15, 0, r * 1.4, r * 1.4); c.strokeStyle = GL_INK; c.lineWidth = 3; c.stroke(); c.fillStyle = i < K.held ? (K.held > 2 && K.t % 16 < 8 ? '#ffffff' : '#4dff9d') : '#39415f'; c.fill(); } },
  pixel(c, r) { c.beginPath(); glBox(c, -r * 0.8, -r * 0.8, r * 1.6, r * 1.6); c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.stroke(); c.fillStyle = GL_INK; c.fill(); c.fillStyle = '#ff3349'; c.fillRect(-r * 0.8, -r * 0.8, r * 0.52, r * 1.6); c.fillStyle = '#2bb8ff'; c.fillRect(r * 0.28, -r * 0.8, r * 0.52, r * 1.6); },
};
export function drawProp(c, kind, x, y, r, K) { c.save(); c.translate(x, y); c.scale(K.f || 1, 1); c.lineCap = 'butt'; c.lineJoin = 'miter'; (PROPS[kind] || SM_PROPS[kind])(c, r, K); c.restore(); }
