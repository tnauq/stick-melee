import { fiSil, fiPoly, fiInked, fiPart, fiEyes, fiMouth } from './ink.js';
import { lkTurn, lkHand, lkAim, lkRod, lkArm, lkLeg, lkBall, lkShoe, LK_BOOT, LK_BOOT_LIT, lkFill, lkLine, lkDot, lkTrunk, lkMix, lkSpring } from './look-kit.js';
// The looks of Boing (coil), Rook (tower), Mop (mop), Snowball (snow), Doodle (pen) and Hive (veil) (ROADMAP M2-FTR-MORE). Every look = the whole figure and the head alone (for tiles and the corner of the screen).

// ---- Boing: a head in a cap, a spring, two gloves, two boots with soles like pillows. F.sp.k = how far the spring is pressed together (0 to 3).
const BG_SOLE = [[-8, -9], [5, -9], [7, -4], [13, -2.6], [15, 1], [15, 5], [-9, 5], [-9, -2]];
function bgGlove(c, F, x, y, a, near) {
  const P = lkTurn(x, y, a), d = near ? F.cl.mittShade : lkMix(F.cl.mittShade, '#000000', 0.25), l = near ? F.cl.mitt : F.cl.mittShade; fiPart(c, F, [P(-7, -5), P(-1, -5.4), P(-1, 5.4), P(-7, 5)], '#fff3d6', 2.6); const [u, v] = P(5.6, 0); lkBall(c, F, u, v, 8.6, d, l); if (F.sil) return; const T = P(3, 6.4); lkDot(c, F, T[0], T[1], 3.7, d, 2.4);
}
export function drawCoilHead(c, F) {
  const R = F.head, y = F.headY, s = R / 15, P = L => L.map(([u, v]) => [u * R, y + v * R]); lkBall(c, F, 0, y, R, F.far, F.col, 3.4);
  if (!F.sil) { fiEyes(c, F, R * 0.3, y + R * 0.1, s); fiMouth(c, F, R * 0.38, y + R * 0.64, s); }
  fiPart(c, F, P([[-1.06, -0.24], [-1, -0.8], [-0.5, -1.24], [0.2, -1.3], [0.8, -0.96], [1.02, -0.4], [1.66, -0.3], [1.72, -0.08], [0.9, -0.16], [-0.3, -0.16]]), F.cl.mittShade, 3); lkFill(c, F, P([[-0.8, -0.4], [-0.74, -0.74], [-0.36, -1.04], [0.2, -1.1], [0.66, -0.82], [0.8, -0.44]]), F.cl.mitt);
  if (F.sil) { lkBall(c, F, 0, y - R * 1.62, R * 0.24, '#000', null, 2); return; } const w = Math.sin(F.t * 0.2) * 2 + (F.blow || 0) * 2, h = -R * 1.6; lkSpring(c, F, 0, y - R * 1.16, w, y + h, 2, 2.6, '#dfe6f4', '#8f98b8', 1.8); lkDot(c, F, w, y + h - 2, 3.4, F.cl.mitt, 2.4);
}
export function drawCoil(c, F, weapon) {
  const sy = F.shoulderY, k = F.sp && F.sp.k ? F.sp.k : 0, steel = '#e6ebf7', shade = '#8791b0'; c.save(); c.lineJoin = c.lineCap = 'round';
  for (const [j, near] of [[F.fLeg, false], [F.nLeg, true]]) { lkSpring(c, F, j.kx * 0.1, j.ky * 0.1, j.fx, j.fy - 8, 4, 3.6, near ? steel : shade, '#5c6688', 2.6); lkShoe(c, F, j, BG_SOLE, near ? F.cl.mittShade : lkMix(F.cl.mittShade, '#000000', 0.25), [[-6.4, -7.4], [3.8, -7.4], [5.6, -3], [11.4, -1.4], [12, 0.6], [-6.6, 0.6]], near ? F.cl.mitt : F.cl.mittShade); }
  { const j = F.fArm, [x, y] = lkHand(F, j); lkSpring(c, F, 0, sy, x, y, 4, 3.2, shade, '#5c6688', 2.4); bgGlove(c, F, x, y, lkAim(F, j), false); }
  lkSpring(c, F, 0, 2, 0, sy - 7, 5 - Math.min(1, k * 0.34), 10.5 + k * 2.6, F.sil ? F.sil : k ? lkMix(F.col, '#ffffff', 0.14 * k) : F.col, F.dark, 5.4); fiInked(c, F, (dx, dy, q) => { c.beginPath(); c.ellipse(dx, 1 + dy, 9.6 * q, 4.6 * q, 0, 0, Math.PI * 2); }, F.dark, F.sil ? null : F.far, 3);
  drawCoilHead(c, F); weapon(c, F); { const j = F.nArm, [x, y] = lkHand(F, j); lkSpring(c, F, 0, sy, x, y, 4, 3.4, steel, '#5c6688', 2.8); if (!F.out) bgGlove(c, F, x, y, lkAim(F, j), true); } c.restore();
}

// ---- Rook: a bucket helm on a small knight; the shield hangs on the far arm and turns with it (F.own.bare = it is gone, F.act / F.move = under his feet on the sled).
const RK_WALL = [[-3, -54], [4, -57], [9, -52], [11, -10], [9, 34], [3, 40], [-3, 38], [-5, -8]];
export function rookWall(c, F, P, s = 1) {   // the shield, seen from the side it shows: also the one that lies on the floor (src/render/crew.js)
  const Q = L => L.map(([u, v]) => P(u * s, v * s)); fiPart(c, F, Q(RK_WALL), F.far, 3.4); if (F.sil) return; lkFill(c, F, Q([[-1.4, -50], [4, -53], [7.4, -49], [9, -10], [7.4, 32], [3, 36], [1, -8]]), F.col); fiPart(c, F, Q([[1.4, -30], [9.6, -28], [10, 8], [2, 12]]), F.cl.wallShade, 2.2);
  lkFill(c, F, Q([[3, -26], [8.4, -24.6], [8.6, 5], [3.4, 8]]), F.cl.wall); for (const [u, v] of [[5, -44], [6, 24]]) { const [x, y] = P(u * s, v * s); lkDot(c, F, x, y, 2 * s, '#ffe9a0', 1.6); }
}
export function drawTowerHead(c, F) {
  const R = F.head * 1.14, y = F.headY + 1, P = L => L.map(([u, v]) => [u * R, y + v * R]), sway = Math.sin(F.t * 0.12) * 0.08 + (F.blow || 0) * 0.16;
  fiPart(c, F, P([[-0.1, -0.98], [-0.2, -1.5], [-0.7 - sway, -1.86], [-1.5 - sway * 2, -1.7], [-1.9 - sway * 3, -1.1], [-1.4 - sway * 2, -1.24], [-0.9, -0.9]]), F.far, 3); lkFill(c, F, P([[-0.24, -1.1], [-0.36, -1.44], [-0.8 - sway, -1.7], [-1.36 - sway * 2, -1.56], [-0.8, -1.2]]), F.col);
  fiInked(c, F, (dx, dy, q) => fiPoly(c, [[-0.94, -0.62], [-0.7, -1], [0.7, -1.04], [0.98, -0.66], [1.06, 0.1], [0.94, 0.86], [0.3, 1.06], [-0.86, 0.96], [-1, 0.2]].map(([u, v]) => [u * R * (q === 1 ? 1 : 0.8) + dx, y + v * R * (q === 1 ? 1 : 0.8) + dy])), '#8a94b2', F.sil ? null : '#d5dcec', 3.4); if (F.sil) return;
  fiPart(c, F, P([[-0.34, -0.3], [1.04, -0.34], [1.06, 0.02], [-0.34, 0.04]]), '#10131f', 1.6); c.save(); fiPoly(c, P([[-0.34, -0.3], [1.04, -0.34], [1.06, 0.02], [-0.34, 0.04]])); c.clip(); fiEyes(c, F, R * 0.4, y - R * 0.12, R / 15); c.restore();
  fiPart(c, F, P([[0.36, 0.1], [0.56, 0.1], [0.56, 0.92], [0.36, 0.96]]), '#5c6688', 1.4); c.fillStyle = '#10131f'; for (const [u, v] of [[0.14, 0.34], [0.14, 0.6], [0.78, 0.3], [0.78, 0.56]]) { c.beginPath(); c.arc(u * R, y + v * R, 1.2, 0, Math.PI * 2); c.fill(); }
}
export function drawTower(c, F, weapon) {
  const sy = F.shoulderY, bare = F.own && F.own.bare, ride = F.move === 'sspecial' && !F.variant && F.at > 6, S = [['#5c6688', '#8a94b2'], ['#8a94b2', '#d5dcec']]; c.save(); c.lineJoin = c.lineCap = 'round';
  if (!bare && ride) rookWall(c, F, lkTurn(4, 36, Math.PI / 2 - 0.12), 0.94); lkLeg(c, F, F.fLeg, false, [8.6, 8, 7.4], S[0]); lkShoe(c, F, F.fLeg, LK_BOOT, '#5c6688', LK_BOOT_LIT, '#8a94b2'); lkArm(c, F, F.fArm, false, [8, 7, 6.6], S[0]);
  lkTrunk(c, F, 13, 11.6, 8.8, '#8a94b2', '#d5dcec'); if (!F.sil) { fiPart(c, F, [[-8, sy + 8], [9, sy + 7], [8.4, -2], [10, 9], [-8.6, 9], [-7.6, -2]], F.far, 2.4); lkFill(c, F, [[-5, sy + 9], [7, sy + 8.4], [6.6, -2], [7.6, 6.6], [-3, 6.6]], F.col); lkLine(c, F, [[-9.4, -1.6], [9.8, -1.8]], 3, '#ffcf5a', 2.4); }
  lkLeg(c, F, F.nLeg, true, [9, 8.4, 7.8], S[1]); lkShoe(c, F, F.nLeg, LK_BOOT, '#8a94b2', LK_BOOT_LIT, '#d5dcec'); drawTowerHead(c, F); lkBall(c, F, -1, sy + 1, 7.4, '#8a94b2', '#eef2fb', 2.8, 0.86);
  if (!bare && !ride) { const [x, y] = lkHand(F, F.fArm), a = lkAim(F, F.fArm); rookWall(c, F, lkTurn(x + 3 * Math.cos(a), y + 8 * Math.cos(a), a * 0.94)); } weapon(c, F); lkArm(c, F, F.nArm, true, [8.4, 7.4, 6.8], S[1]); const [x, y] = lkHand(F, F.nArm); lkBall(c, F, x, y, 5.6, '#5c6688', '#8a94b2', 2.6); c.restore();
}

// ---- Mop: a peaked cap, a moustache, overalls; the bucket on his back shows how full it is (F.stored, three lines), and the keys swing.
export function drawMopHead(c, F) {
  const R = F.head, y = F.headY, s = R / 15, P = L => L.map(([u, v]) => [u * R, y + v * R]); lkBall(c, F, 0, y, R, F.far, F.col, 3.4); fiPart(c, F, P([[-0.86, -0.2], [-1.2, 0.1], [-1.14, 0.5], [-0.8, 0.5]]), F.far, 2.4);
  if (!F.sil) { fiEyes(c, F, R * 0.32, y + R * 0.06, s * 0.94); fiPart(c, F, P([[0.0, 0.5], [0.36, 0.34], [0.74, 0.36], [1.12, 0.52], [1.0, 0.78], [0.6, 0.66], [0.3, 0.72], [0.04, 0.84]]), F.dark, 2); }
  fiPart(c, F, P([[-1.1, -0.3], [-1.12, -0.86], [-0.7, -1.32], [0.3, -1.4], [1.0, -1.02], [1.04, -0.5], [1.72, -0.34], [1.66, -0.12], [0.8, -0.28], [-0.4, -0.26]]), F.cl.workShade, 3); lkFill(c, F, P([[-0.9, -0.6], [-0.86, -0.86], [-0.54, -1.14], [0.26, -1.2], [0.8, -0.9], [0.84, -0.6]]), F.cl.work); if (!F.sil) { const [[x, v]] = P([[0.56, -0.84]]); lkDot(c, F, x, v, 3, '#ffe9a0', 1.6); }
}
export function drawMop(c, F, weapon) {
  const sy = F.shoulderY; c.save(); c.lineJoin = c.lineCap = 'round'; lkLeg(c, F, F.fLeg, false, [9.6, 9, 8.6], [lkMix(F.cl.workShade, '#000000', 0.3), F.cl.workShade]); lkShoe(c, F, F.fLeg, LK_BOOT, '#23262f', LK_BOOT_LIT, '#3a3f4c'); lkArm(c, F, F.fArm, false);
  { const [x, y] = lkHand(F, F.fArm); lkBall(c, F, x, y, 5, F.dark, F.far, 2.6); } const n = Math.round((F.stored || 0) * 3), B = [[-24, sy + 14], [-7, sy + 14], [-9, sy + 34], [-22, sy + 34]]; lkLine(c, F, [[-24, sy + 14], [-20, sy + 4], [-11, sy + 4], [-7, sy + 14]], 1.8, '#8f98b8', 2.4); fiPart(c, F, B, 'rgba(214,236,255,0.92)', 2.8);
  if (!F.sil) { for (let i = 0; i < n; i++) lkFill(c, F, [[-21.2 - i * 0.6, sy + 33 - i * 6.2], [-9.8 + i * 0.6, sy + 33 - i * 6.2], [-9.2 + i * 0.6, sy + 27.6 - i * 6.2], [-21.8 - i * 0.6, sy + 27.6 - i * 6.2]], ['#3fb4f0', '#5fc8ff', '#a0e4ff'][i]); c.strokeStyle = F.ink; c.lineWidth = 1.2; c.beginPath(); for (const v of [20, 26]) { c.moveTo(-22, sy + v); c.lineTo(-17, sy + v); } c.stroke(); }
  lkTrunk(c, F, 10.4, 9.6, 8.6, F.far, F.col); if (!F.sil) { fiPart(c, F, [[-6.6, sy + 5], [7.4, sy + 5], [9.6, 0], [9.2, 3], [-9.2, 3], [-9.4, 0]], F.cl.workShade, 2.4); lkFill(c, F, [[-4.4, sy + 7], [6, sy + 7], [7.8, 0], [-3, 0]], F.cl.work); lkLine(c, F, [[-6, sy + 6], [-8, sy - 5]], 3, F.cl.workShade, 1.6); lkLine(c, F, [[6.6, sy + 6], [6, sy - 5]], 3, F.cl.work, 1.6); lkDot(c, F, 5, sy + 8, 1.7, '#ffe9a0', 1.2); }
  lkLeg(c, F, F.nLeg, true, [10.4, 9.6, 9], [F.cl.workShade, F.cl.work]); lkShoe(c, F, F.nLeg, LK_BOOT, '#2c303b', LK_BOOT_LIT, '#4b5164'); if (!F.sil) { const w = Math.sin(F.t * 0.3) * (Math.abs(F.vx) > 2 ? 4 : 1); lkLine(c, F, [[7, 0], [9 + w, 7]], 1.4, '#c9d2e8', 1.4); for (const a of [-0.5, 0, 0.5]) lkLine(c, F, [[9 + w, 7], [9 + w * 1.4 + Math.sin(a) * 7, 7 + Math.cos(a) * 8]], 2, '#ffcf5a', 1.8); }
  drawMopHead(c, F); weapon(c, F); lkArm(c, F, F.nArm, true); const [x, y] = lkHand(F, F.nArm); lkBall(c, F, x, y, 5.2, F.far, F.col, 2.6); c.restore();
}

// ---- Snowball: three balls, twigs, a carrot, coal, a bucket on top. The lowest ball stands where the feet are. F.own.head = his head is on its way.
const SB_LIT = '#ffffff';
export function drawSnowHead(c, F) {
  if (F.own && F.own.head) return; const R = F.head * 1.06, y = F.headY + 3.6, P = L => L.map(([u, v]) => [u * R, y + v * R]); lkBall(c, F, 0, y, R, lkMix(F.col, '#ffffff', 0.45), lkMix(F.col, SB_LIT, 0.82), 3.4);
  if (!F.sil) { fiEyes(c, F, R * 0.3, y - R * 0.02, R / 15); c.fillStyle = F.ink; if (F.mood !== 'fierce') for (let i = 0; i < 4; i++) { c.beginPath(); c.arc((0.02 + i * 0.24) * R, y + (0.6 + (i === 0 || i === 3 ? -0.08 : 0.02)) * R, 1.5, 0, Math.PI * 2); c.fill(); } else fiMouth(c, F, R * 0.36, y + R * 0.66, R / 15); }
  fiPart(c, F, P([[0.5, 0.06], [0.6, 0.4], [1.9, 0.3]]), '#e8651e', 2.4); lkFill(c, F, P([[0.6, 0.12], [0.64, 0.24], [1.6, 0.27]]), '#ffa24a'); fiPart(c, F, P([[-0.92, -0.66], [-0.6, -1.7], [0.52, -1.84], [0.94, -0.78]]), F.cl.woolShade, 3); lkFill(c, F, P([[-0.6, -0.8], [-0.4, -1.54], [0.36, -1.64], [0.62, -0.88]]), F.cl.wool); fiPart(c, F, P([[-1.02, -0.6], [1.02, -0.74], [1.04, -0.54], [-1.02, -0.4]]), F.cl.woolShade, 2.4);
}
export function drawSnow(c, F, weapon) {
  const sy = F.shoulderY, d = lkMix(F.col, '#ffffff', 0.45), l = lkMix(F.col, SB_LIT, 0.84), fx = (F.nLeg.fx + F.fLeg.fx) / 2, fy = (F.nLeg.fy + F.fLeg.fy) / 2, twig = (j, near) => { const P0 = [0, sy + 4], E = [j.ex, sy + j.ey], [x, y] = lkHand(F, j), a = lkAim(F, j), Q = lkTurn(x, y, a), col = near ? '#8a5a34' : '#5c3a20'; lkLine(c, F, [P0, E, [x, y]], 3.2, col, 3); for (const u of [-0.6, 0, 0.6]) lkLine(c, F, [Q(-1, 0), Q(8 * Math.cos(u), 8 * Math.sin(u))], 2.2, col, 2.4); };
  c.save(); c.lineJoin = c.lineCap = 'round'; twig(F.fArm, false); lkBall(c, F, fx * 0.8, fy - 17, 18.5, d, l, 3.4, 0.92); lkBall(c, F, fx * 0.24, sy + 5, 14.4, d, l, 3.4, 0.94); if (!F.sil) { c.fillStyle = F.ink; for (const [x, y] of [[6.6, sy + 5], [6.4, sy + 12], [5 + fx * 0.6, fy - 22]]) { c.beginPath(); c.arc(x, y, 1.9, 0, Math.PI * 2); c.fill(); } }
  fiPart(c, F, [[-11, sy - 10], [11, sy - 11], [12, sy - 4.6], [-11, sy - 3.6]], F.cl.woolShade, 2.6); lkFill(c, F, [[-9, sy - 8.4], [10, sy - 9.4], [10.4, sy - 6.8], [-9, sy - 5.8]], F.cl.wool); { const w = Math.sin(F.t * 0.14) * 3 - Math.min(9, Math.max(-4, F.vx || 0)); fiPart(c, F, [[-9, sy - 7], [-13 + w * 0.6, sy + 5], [-17 + w, sy + 21], [-10 + w, sy + 22], [-7 + w * 0.6, sy + 11], [-4, sy + 2]], F.cl.woolShade, 2.4); }
  drawSnowHead(c, F); weapon(c, F); twig(F.nArm, true); c.restore();
}

// ---- Doodle: everything about him is drawn in a hurry: the outline moves a little eight times a second. A paper hat, a big grin, the marker is a weapon of style `pen`.
const DD_W = (F, i) => F.sil ? 0 : Math.sin(i * 12.99 + Math.floor((F.t || 0) / 7) * 78.23) * 0.95;
export function drawPenHead(c, F) {
  const R = F.head, y = F.headY, s = R / 15, P = L => L.map(([u, v], i) => [u * R + DD_W(F, i), y + v * R + DD_W(F, i + 40)]), ring = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; ring.push([Math.cos(a) * (1 + 0.03 * Math.sin(i * 5)), Math.sin(a)]); }
  fiPart(c, F, P([[-0.5, -0.7], [-1.1, -0.96], [-0.96, -0.4], [-1.5, -0.2], [-0.9, 0.1]]), F.dark, 3); fiPart(c, F, P(ring), F.far, 3.2); lkFill(c, F, P(ring.map(([u, v]) => [u * 0.8 - 0.1, v * 0.8 - 0.1])), F.col); if (!F.sil) { fiEyes(c, F, R * 0.3, y + R * 0.06, s * 1.02); if (F.mood === 'calm' || !F.mood) { c.strokeStyle = F.ink; c.lineWidth = 2; c.beginPath(); c.arc(R * 0.34, y + R * 0.42, R * 0.34, 0.2, Math.PI - 0.4); c.stroke(); } else fiMouth(c, F, R * 0.36, y + R * 0.64, s); }
  fiPart(c, F, P([[-1.24, -0.5], [-0.5, -0.66], [0.02, -1.94], [0.56, -0.74], [1.36, -0.66], [1.0, -0.36], [-0.86, -0.24]]), F.cl.paper, 2.8); lkFill(c, F, P([[0.02, -1.8], [0.5, -0.74], [0.1, -0.66]]), F.cl.paperShade); if (!F.sil) lkLine(c, F, P([[-0.9, -0.42], [0, -0.52], [1.08, -0.5]]), 1.3, F.cl.paperShade);
}
export function drawPen(c, F, weapon) {
  const sy = F.shoulderY, w = i => DD_W(F, i), limb = (P, W, near) => lkRod(c, F, P.map(([x, y], i) => [x + (i ? w(i + x * 0.1) : 0), y + (i ? w(i + 9) : 0)]), W, near ? F.far : F.dark, near ? F.col : F.far); c.save(); c.lineJoin = c.lineCap = 'round';
  const leg = (j, near) => { limb([[0, 0], [j.kx, j.ky], [j.fx, j.fy - 2]], [6.4, 5.4, 4.6], near); lkShoe(c, F, j, [[-6, -5], [3, -6], [10 + w(3), -2], [12, 3], [-6, 3.6]], near ? F.cl.paperShade : '#8f98b8', [[-4.4, -3.4], [2.6, -4.2], [8, -1], [-4, 0.4]], F.cl.paper); }, arm = (j, near) => { limb([[0, sy], [j.ex, sy + j.ey], [j.hx, sy + j.hy]], [5.4, 4.6, 4.2], near); const [x, y] = lkHand(F, j); lkBall(c, F, x + w(7), y, 4.6, near ? F.far : F.dark, near ? F.col : F.far, 2.6); };
  leg(F.fLeg, false); arm(F.fArm, false); fiPart(c, F, [[-7 + w(1), sy - 5], [7, sy - 5 + w(2)], [8.6 + w(3), sy + 10], [10, 2], [-9.6 + w(4), 2.4], [-8, sy + 10]], F.cl.paperShade, 3); if (!F.sil) { lkFill(c, F, [[-5, sy - 3], [5, sy - 3], [6.8, sy + 10], [7.8, 0], [-5, 0.2]], F.cl.paper); lkLine(c, F, [[-3, sy + 4 + w(5)], [0.5, sy + 9], [5, sy + 2 + w(6)]], 1.8, F.col); lkLine(c, F, [[-5, -6], [6, -6.6 + w(8)]], 1.3, F.cl.paperShade); }
  leg(F.nLeg, true); drawPenHead(c, F); weapon(c, F); arm(F.nArm, true); c.restore();
}

// ---- Hive: a hat like a table, a veil down to the shoulders, a pale suit, thick gloves.
export function drawVeilHead(c, F) {
  const R = F.head, y = F.headY, s = R / 15, P = L => L.map(([u, v]) => [u * R, y + v * R]), sw = (F.blow || 0) * 0.12 + Math.sin(F.t * 0.1) * 0.03; lkBall(c, F, 0, y, R * 0.96, F.far, F.col, 3.2); if (!F.sil) { fiEyes(c, F, R * 0.28, y + R * 0.08, s * 0.92); fiMouth(c, F, R * 0.36, y + R * 0.62, s * 0.9); }
  const net = P([[-1.42, -0.42], [1.5, -0.46], [1.36 + sw, 0.7], [1.0 + sw, 1.36], [-0.96 + sw, 1.4], [-1.36 + sw, 0.7]]); if (F.sil) { fiPoly(c, net); fiSil(c, F); } else { c.save(); fiPoly(c, net); c.globalAlpha *= 0.34; c.fillStyle = '#eef2ff'; c.fill(); c.clip(); c.globalAlpha /= 0.34; c.globalAlpha *= 0.5; c.strokeStyle = '#2b3050'; c.lineWidth = 0.8; c.beginPath(); for (let i = -9; i < 10; i++) { c.moveTo(i * 5 - 14, y - R); c.lineTo(i * 5 + 14, y + R * 1.5); c.moveTo(i * 5 + 14, y - R); c.lineTo(i * 5 - 14, y + R * 1.5); } c.stroke(); c.restore(); fiPoly(c, net); c.strokeStyle = F.ink; c.lineWidth = 1.8; c.stroke(); }
  fiPart(c, F, P([[-0.8, -0.56], [-0.7, -1.2], [-0.2, -1.42], [0.36, -1.4], [0.8, -1.14], [0.86, -0.58]]), F.cl.strawHat, 3); fiPart(c, F, P([[-1.76, -0.44], [-0.9, -0.74], [0.9, -0.78], [1.86, -0.5], [1.7, -0.32], [-1.6, -0.24]]), F.cl.strawHatShade, 3); lkFill(c, F, P([[-1.5, -0.46], [-0.86, -0.66], [0.86, -0.7], [1.6, -0.5], [0, -0.42]]), F.cl.strawHat); if (!F.sil) { lkLine(c, F, P([[-0.82, -0.72], [0.86, -0.78]]), 3, F.dark); }
}
export function drawVeil(c, F, weapon) {
  const sy = F.shoulderY, suit = ['#c8bfa4', '#f6efdc'], far = ['#8f8870', '#c8bfa4'], glove = (j, near) => { const [x, y] = lkHand(F, j), Q = lkTurn(x, y, lkAim(F, j)); fiPart(c, F, [Q(-9, -5), Q(-2, -4.4), Q(-2, 4.4), Q(-9, 5)], near ? F.cl.strawHatShade : lkMix(F.cl.strawHatShade, '#000000', 0.3), 2.4); const [u, v] = Q(2, 0); lkBall(c, F, u, v, 6, near ? F.cl.strawHatShade : lkMix(F.cl.strawHatShade, '#000000', 0.3), near ? F.cl.strawHat : F.cl.strawHatShade, 2.6); };
  c.save(); c.lineJoin = c.lineCap = 'round'; lkLeg(c, F, F.fLeg, false, [10, 9.4, 9], far); lkShoe(c, F, F.fLeg, LK_BOOT, '#3a2c1c', LK_BOOT_LIT, '#5f4a30'); lkArm(c, F, F.fArm, false, [8, 7.6, 7], far); glove(F.fArm, false); lkTrunk(c, F, 11, 11.4, 10.4, F.far, F.col); if (!F.sil) { lkLine(c, F, [[1, sy + 1], [2, -2]], 1.4, F.dark); fiPart(c, F, [[-10.6, -5], [10.6, -5.6], [10.6, -0.6], [-10.6, 0]], F.dark, 2); for (const x of [-6, 0, 6]) lkFill(c, F, [[x - 1.6, -4.8], [x + 1.4, -5], [x + 1.4, -0.8], [x - 1.6, -0.6]], F.col); }
  lkLeg(c, F, F.nLeg, true, [10.6, 10, 9.6], suit); lkShoe(c, F, F.nLeg, LK_BOOT, '#5f4a30', LK_BOOT_LIT, '#8a6c48'); drawVeilHead(c, F); weapon(c, F); lkArm(c, F, F.nArm, true, [8.6, 8, 7.4], suit); glove(F.nArm, true); c.restore();
}
