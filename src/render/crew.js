import { fiPoly, fiPart, fiEyes } from './ink.js';
import { lkTurn, lkBall, lkFill, lkLine, lkDot, lkMix, lkSpring } from './look-kit.js';
import { rookWall } from './looks-a.js';
import { CREW_ART_B, LINE_ART_B, BACK_ART_B, SHOT_ART_B } from './crew-b.js';
import { CREW_ART_C, LINE_ART_C, BACK_ART_C, SHOT_ART_C } from './crew-c.js';
// How the companions, the things left lying about and the thrown things of src/sim/crew.js look (ROADMAP M2-FTR-MORE), in world units. q = the entry of `projectiles`; L = crewLook(q) of index.html: p (whose it is), his colours (col, far, dark, cl), t (updates, for what only moves), mf (the clock of the match).
export const crewPen = (L, ink) => ({ ink, sil: null, grow: 0, rimX: -1, rimY: -1, cl: L.cl, col: L.col, far: L.far, dark: L.dark, t: L.t, mood: 'calm' });
function crSwarm(c, q, L, F) {   // a cloud of bees; before it hits it closes to a fist
  const st = q.st, n = st === 'lost' ? 15 : 26, fist = st === 'fist' ? 1 - Math.max(0, q.t - 14) / 14 : 0, R = st === 'lost' ? 34 : st === 'home' ? 15 : 21, t = L.t * 0.09, a = Math.atan2(q.dy || 0, q.dx || 1); c.save(); c.translate(q.x, q.y);
  c.globalAlpha *= 0.2; lkDot(c, F, 0, 0, st === 'lost' ? 10 : R + 5, L.col); c.globalAlpha /= 0.2; if (fist > 0.2) { c.save(); c.globalAlpha *= Math.min(1, fist * 1.2); c.rotate(a); if (Math.cos(a) < 0) c.scale(1, -1); fiPart(c, F, [[-22, -9], [-6, -11], [0, -16], [12, -16], [19, -10], [20, 6], [14, 14], [0, 14], [-6, 10], [-22, 8]], '#d9901e', 3); lkFill(c, F, [[-18, -6], [-4, -8], [2, -12], [11, -12], [15, -8], [15, 0], [-16, 1]], '#ffcf3a'); for (const y of [-7, 0, 7]) lkLine(c, F, [[8, y], [19, y - 0.6]], 2.2, '#2a1c06'); c.restore(); }
  for (let i = 0; i < n; i++) { const g = i * 2.4 + t * (1.4 + (i % 3) * 0.5), r = R * (0.25 + 0.75 * ((i * 0.618) % 1)) * (1 - fist * 0.35), x = Math.cos(g) * r + Math.sin(t * 2.1 + i) * 3, y = Math.sin(g * 1.13) * r * 0.86 + Math.cos(t * 1.7 + i * 2) * 3, d = -Math.sin(g) > 0 ? 1 : -1; c.save(); c.translate(x, y); c.scale(d, 1); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(-0.6, -3, 2.7, 1.5, -0.6 + Math.sin(t * 20 + i) * 0.5, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(0, 0, 3.7, 2.6, 0, 0, Math.PI * 2); c.strokeStyle = F.ink; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#ffcf3a'; c.fill(); c.fillStyle = '#1c1405'; c.fillRect(-1.6, -2.4, 1.2, 4.8); c.fillRect(0.8, -2.2, 1.2, 4.4); c.restore(); }
  c.restore();
}
function crHoney(c, q, L, F) {
  c.save(); c.translate(q.x, q.y); if (!q.open) { c.rotate(q.turn || 0); fiPart(c, F, [[-8, -7], [8, -7], [9.4, 8], [6, 11], [-6, 11], [-9.4, 8]], '#ffb52e', 3); lkFill(c, F, [[-6, -5], [-1, -5], [-1.4, 8.4], [-6, 7]], '#ffe08a'); fiPart(c, F, [[-9, -12], [9, -12], [9, -7], [-9, -7]], L.cl.strawHat, 2.6); c.restore(); return; }
  const y = q.r, k = Math.min(1, q.life / 40), W = q.wide, w = Math.min(1, (330 - q.life) / 14); c.globalAlpha *= k; c.scale(w, 1); const edge = s => { c.beginPath(); c.moveTo(-W * s, y); for (let i = 0; i <= 10; i++) c.lineTo(-W * s + i / 10 * W * 2 * s, y - (3 + 2.6 * Math.sin(i * 1.9 + 0.6)) * (i % 10 ? 1 : 0.2)); c.lineTo(W * s, y + 6); for (let i = 5; i >= 0; i--) c.quadraticCurveTo(-W * s + (i + 0.5) / 6 * W * 2 * s, y + 6 + 9 * ((i * 0.37) % 1), -W * s + i / 6 * W * 2 * s, y + 5); c.closePath(); }; edge(1); c.strokeStyle = F.ink; c.lineWidth = 2.6; c.stroke(); c.fillStyle = '#e8971e'; c.fill(); edge(0.86); c.fillStyle = '#ffc64a'; c.fill();
  c.fillStyle = '#fff3c0'; for (const [x, r] of [[-W * 0.5, 7], [W * 0.1, 4], [W * 0.56, 6]]) { c.beginPath(); c.ellipse(x, y - 1.6, r, 1.5, 0, 0, Math.PI * 2); c.fill(); } c.restore();
}
export const CREW_ART = {
  swarm: crSwarm, honey: crHoney,
  tower(c, q, L, F) { const lie = q.rest && !q.home, a = lie ? Math.PI / 2 : Math.PI / 2 + (q.x * 0.03) % (Math.PI * 2) * (q.home ? 2 : 1); c.save(); if (q.age > 860 && !q.home && q.age % 10 < 5) c.globalAlpha *= 0.6; rookWall(c, F, lkTurn(q.x + (lie ? 4 : 0), q.y + (lie ? 12 : 0), a), 0.9); c.restore(); },
  sign(c, q, L, F) {
    const y = q.y + q.r; if (q.rest) { c.save(); c.globalAlpha *= 0.55 * Math.min(1, q.life / 40); c.fillStyle = '#8fdcff'; c.beginPath(); c.ellipse(q.x, y + 1, q.wide, 5, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ffffff'; for (const k of [-0.6, -0.2, 0.34, 0.7]) { c.beginPath(); c.ellipse(q.x + q.wide * k, y, 9, 1.4, 0, 0, Math.PI * 2); c.fill(); } c.restore(); }
    c.save(); c.translate(q.x, y); c.rotate((q.tilt || 0) * Math.PI / 180); fiPart(c, F, [[4, 0], [11, -2], [3, -34], [-1, -34]], '#b98a10', 2.8); fiPart(c, F, [[-13, 0], [9, 0], [4, -35], [-6, -35]], '#ffd23f', 3); lkFill(c, F, [[-10, -2], [-1, -2], [-1, -32], [-4.4, -32]], '#fff0a0');
    c.strokeStyle = F.ink; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4, -21); c.lineTo(1, -14); c.lineTo(5, -7); c.moveTo(1, -14); c.lineTo(-5, -9); c.moveTo(-3, -19); c.lineTo(4, -21); c.stroke(); lkDot(c, F, -5.4, -25, 2.6, F.ink); c.restore();
  },
  snowhead(c, q, L, F) {
    c.save(); c.translate(q.x, q.y); c.rotate(q.turn || 0); const R = q.r, P = l => l.map(([u, v]) => [u * R, v * R]); lkBall(c, F, 0, 0, R, lkMix(L.col, '#ffffff', 0.45), lkMix(L.col, '#ffffff', 0.84), 3.2); fiPart(c, F, P([[0.5, 0.06], [0.6, 0.4], [1.8, 0.3]]), '#e8651e', 2.4); fiEyes(c, F, R * 0.26, -R * 0.02, R / 15); fiPart(c, F, P([[-0.92, -0.66], [-0.6, -1.6], [0.52, -1.7], [0.94, -0.78]]), L.cl.woolShade, 2.8); lkFill(c, F, P([[-0.6, -0.8], [-0.4, -1.44], [0.36, -1.52], [0.62, -0.88]]), L.cl.wool); c.restore();
  },
  ...CREW_ART_B, ...CREW_ART_C,
};
// Shots of theirs that fly like any other (no `crew`): by kind.
export const SHOT_ART = {
  slosh(c, q, L, F) {
    const r = q.r, d = Math.sign(q.vx) || 1, t = L.t * 0.3; c.save(); c.translate(q.x, q.y); c.scale(d, 1); c.rotate(Math.atan2(q.vy, Math.abs(q.vx)) * 0.7); const body = s => { c.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2, z = r * s * (1 + 0.13 * Math.sin(a * 5 + t)); const x = Math.cos(a) * z * (Math.cos(a) < 0 ? 1.7 : 1), y = Math.sin(a) * z; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); };
    body(1); c.strokeStyle = F.ink; c.lineWidth = 3; c.stroke(); c.fillStyle = '#3fb4f0'; c.fill(); body(0.76); c.fillStyle = '#7fd4ff'; c.fill(); body(0.42); c.fillStyle = '#e6f8ff'; c.fill(); for (let i = 0; i < 4; i++) lkDot(c, F, -r * (1.4 + 0.4 * i), Math.sin(t + i * 2) * r * 0.8, 2.4 + r * 0.06, '#7fd4ff', 1.8); c.restore();
  },
  ...SHOT_ART_B, ...SHOT_ART_C,
};
// A line somebody has out (lineOut of index.html) from his hand h to its end e, for the looks that have one of their own.
export const LINE_ART = {
  coil(c, h, e, L, F) { const a = Math.atan2(e.y - h.y, e.x - h.x), P = lkTurn(e.x, e.y, a); lkSpring(c, F, h.x, h.y, e.x - Math.cos(a) * 8, e.y - Math.sin(a) * 8, Math.max(4, Math.round(Math.hypot(e.x - h.x, e.y - h.y) / 11)), 5, '#e6ebf7', '#5c6688', 3); fiPart(c, F, [P(-9, -6), P(-2, -7), P(-2, 7), P(-9, 6)], '#fff3d6', 2.6); lkBall(c, F, ...P(6, 0), 12, L.cl.mittShade, L.cl.mitt, 3); lkDot(c, F, ...P(2, 9), 4.6, L.cl.mittShade, 2.4); },
  ...LINE_ART_B, ...LINE_ART_C,
};
const BACK_ART = { ...BACK_ART_B, ...BACK_ART_C };
export function drawCrew(c, q, L, ink) { const f = CREW_ART[q.kind]; if (!f) return; c.save(); c.lineJoin = c.lineCap = 'round'; f(c, q, L, crewPen(L, ink)); c.restore(); }
export function drawShotMore(c, q, L, ink) { const f = SHOT_ART[q.kind]; if (!f) return false; c.save(); c.lineJoin = c.lineCap = 'round'; f(c, q, L(q), crewPen(L(q), ink)); c.restore(); return true; }
export function drawLineMore(c, look, h, e, L, ink) { const f = LINE_ART[look]; if (!f) return false; c.save(); c.lineJoin = c.lineCap = 'round'; f(c, h, e, L, crewPen(L, ink)); c.restore(); return true; }
export function drawCrewLines(c, q, L, ink) { const f = BACK_ART[q.kind]; if (!f || !L.p || L.p.stocks <= 0) return; c.save(); c.lineJoin = c.lineCap = 'round'; f(c, q, L, crewPen(L, ink)); c.restore(); }   // behind everybody: strings
// What a move holds up (`prop` on a move): kinds of this file. r = how big, f = which way it looks.
export const PROP_ART = {
  smoker(c, x, y, r, o) { const F = { ink: '#0b0e22', sil: null, rimX: -1, rimY: -1 }; c.save(); c.translate(x, y); c.scale(o.f * r / 13, r / 13); c.lineJoin = 'round'; fiPart(c, F, [[-14, -8], [-6, -10], [-6, 10], [-14, 8]], '#6e452a', 2.8); fiPart(c, F, [[-6, -10], [7, -10], [7, 11], [-6, 11]], '#8a94b2', 2.8); lkFill(c, F, [[-4, -8], [2, -8], [2, 9], [-4, 9]], '#d5dcec'); fiPart(c, F, [[-6, -10], [1, -17], [16, -14], [17, -9], [7, -8]], '#8a94b2', 2.8); c.restore(); if (o.t < 14) for (let i = 0; i < 3; i++) { c.save(); c.globalAlpha *= 0.55; c.fillStyle = '#e9e4f4'; c.beginPath(); c.arc(x + o.f * r * (1.6 + i * 0.7 + o.t * 0.05), y - r * (1 + 0.2 * i), r * (0.4 + 0.15 * i), 0, Math.PI * 2); c.fill(); c.restore(); } },
};
