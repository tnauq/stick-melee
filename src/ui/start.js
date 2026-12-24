// The start screen (M3-UI-14, owner request 2026-12-23): two halves of the cast run into each other under the big name; whatever the player presses opens the main menu.
// index.html draws the figures, they need the game's own pen. Here: who stands where, how it all moves, the blow in the middle. t = updates since the screen opened.
const ST_TURN = Math.PI * 2, stClamp = (v, a, b) => Math.max(a, Math.min(b, v)), stEase = v => 1 - (1 - stClamp(v, 0, 1)) ** 3;
export const RUSH = 26, ROUND = 330;   // the first clash; a round = blow, push, apart, run in again
export const CREW = [   // [fighter, move, update of the move, x, y, size, depth 0 far .. 1 near, turn]: x and y from the clash in units of the picture (startUnit), x < 0 = the blue side
  ['boing', 'nair', 12, -0.62, -0.42, 0.36, 0, -6], ['rook', 'fair', 12, -0.84, -0.37, 0.38, 0, 4], ['mop', 'fair', 12, -1.06, -0.31, 0.36, 0, 0], ['snowball', 'nair', 12, -1.27, -0.23, 0.36, 0, 6], ['doodle', 'fair', 12, -1.44, -0.08, 0.36, 0.05, 4], ['hive', 'nair', 12, -1.5, 0.1, 0.36, 0.05, 0], ['rikishi', 'nair', 12, -1.45, 0.29, 0.42, 0.3, 4], ['orbit', 'fair', 12, -0.34, -0.43, 0.34, 0, -8], ['burrow', 'nair', 12, -0.98, 0.42, 0.38, 0.3, 4],   // M2-FTR-MORE: a second row behind
  ['strings', 'fair', 12, 0.62, -0.42, 0.36, 0, 6], ['ribbon', 'nair', 12, 0.84, -0.37, 0.36, 0, -4], ['gust', 'fair', 12, 1.06, -0.31, 0.36, 0, 0], ['brolly', 'nair', 12, 1.27, -0.23, 0.36, 0, -6], ['flambe', 'fair', 12, 1.44, -0.08, 0.36, 0.05, -4], ['dyno', 'nair', 12, 1.5, 0.1, 0.38, 0.05, 0], ['magnus', 'fair', 12, 1.45, 0.29, 0.42, 0.3, -4], ['hose', 'fair', 12, 0.98, 0.42, 0.38, 0.3, -4],
  ['puff', 'fair', 12, -0.46, -0.25, 0.44, 0.1, -10], ['hook', 'fair', 19, -0.95, -0.1, 0.46, 0.15, 4], ['twins', 'fair', 16, -1.22, 0.06, 0.46, 0.2, 0], ['shade', 'nair', 14, -0.71, -0.21, 0.46, 0.2, 6],
  ['slick', 'nair', 16, 0.46, -0.21, 0.46, 0.1, -6], ['mimic', 'fair', 16, 0.94, -0.06, 0.46, 0.15, -6], ['golem', 'fair', 18, 1.22, 0.05, 0.5, 0.2, 0], ['echo', 'nair', 14, 0.71, -0.23, 0.46, 0.2, 4],
  ['zip', 'nair', 10, -0.56, 0.22, 0.6, 0.5, 8], ['blade', 'fsmash', 11, -0.8, 0.02, 0.62, 0.55, -4], ['ogre', 'nair', 12, -1.05, 0.25, 0.68, 0.6, 6],
  ['volt', 'nair', 8, 0.58, 0.21, 0.6, 0.5, 6], ['lancer', 'nair', 15, 0.82, 0.0, 0.62, 0.55, -4], ['brick', 'fair', 10, 1.05, 0.26, 0.68, 0.6, 4], ['glitch', 'fair', 13, 0.3, 0.34, 0.42, 0.45, 0], ['shroom', 'uair', 8, -0.3, 0.35, 0.42, 0.45, 0],
];
export function startUnit(W, H) { return Math.min(H, W * 0.9); }
export function roundAt(t) {   // where the two in front are: k = how far apart (0 = they touch), hit = updates since the blow (-1 = none yet), n = the round, press = 0 .. 1 how hard they push
  if (t < RUSH) return { k: 1 - (t / RUSH) ** 2, hit: -1, n: 0, press: 0 };
  const s = (t - RUSH) % ROUND, n = Math.floor((t - RUSH) / ROUND) + 1; if (s < 236) return { k: 0, hit: s, n, press: stClamp(s / 60, 0, 1) };
  if (s < 276) return { k: 0.42 * stEase((s - 236) / 34), hit: s, n, press: 0 }; if (s < 308) return { k: 0.42, hit: s, n, press: 0 }; return { k: 0.42 * (1 - ((s - 308) / 22) ** 2), hit: s, n, press: 0 };
}
export function crewAt(q, t, i, wide = 2) {   // the place of one of the others: runs in from its side, then hangs in the air and sways; those near move more. wide = width by height of the screen: they stand closer on a narrow one
  const side = q[3] < 0 ? -1 : 1, run = stEase((t - 2 - i % 5 * 3) / (30 - q[6] * 8)), R = roundAt(t), blow = R.hit >= 0 && R.hit < 40 ? Math.exp(-R.hit * 0.13) : 0, near = 0.3 + q[6];
  return { x: q[3] * stClamp(0.36 + wide * 0.3, 0.6, 1.08) + side * (1 - run) * 1.9 + side * blow * 0.05 * near + Math.sin(t * 0.011 + i * 1.7) * 0.012 * near, y: q[4] + Math.sin(t * 0.017 + i * 2.3) * 0.014 * near - blow * 0.012, a: run > 0 ? 1 : 0, turn: q[7] + Math.sin(t * 0.013 + i) * 1.6 };
}
function stStar(c, x, y, r, inner, n, turn) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = turn + i / (n * 2) * ST_TURN, k = i % 2 ? inner : 1 - (i % 4 ? 0.22 : 0); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); } c.closePath(); }
export function drawClash(c, x, y, u, t, calm, ink) {   // between the two: a star of light that jumps with the blow and trembles while they push
  const R = roundAt(t); if (R.hit < 0 || R.k > 0.05 || t < RUSH) return; const s = R.hit, jump = Math.exp(-s * 0.09), r = u * (0.115 + 0.2 * jump + (calm ? 0 : Math.sin(t * 0.9) * 0.006)), turn = R.n * 0.7 + (calm ? 0 : Math.floor(t / 5) * 0.21);
  c.save(); c.lineJoin = 'round'; if (s < 26) { c.globalAlpha = 1 - s / 26; c.strokeStyle = '#ffffff'; c.lineWidth = u * 0.03 * (1 - s / 26) + 1; c.beginPath(); c.ellipse(x, y, u * (0.1 + s * 0.026), u * (0.08 + s * 0.017), 0, 0, ST_TURN); c.stroke(); }
  c.globalAlpha = 1; stStar(c, x, y, r * 1.12, 0.5, 9, turn); c.fillStyle = ink; c.fill(); stStar(c, x, y, r, 0.5, 9, turn); c.fillStyle = '#ffb21e'; c.fill(); stStar(c, x, y, r * 0.74, 0.5, 9, turn + 0.1); c.fillStyle = '#ffe45c'; c.fill(); stStar(c, x, y, r * 0.44, 0.56, 9, turn + 0.2); c.fillStyle = '#ffffff'; c.fill(); c.restore();
}
export function drawSplinters(c, x, y, u, t) {   // splinters of the blow, and a few that spray while they push: worked out from t, nothing is kept
  const R = roundAt(t); if (R.hit < 0) return; c.save(); c.lineCap = 'round';
  const bit = (age, life, a, v, col, w) => { if (age < 0 || age > life) return; const k = age / life, d = u * v * (1 - (1 - k) ** 2), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + u * 0.16 * k * k, l = u * 0.05 * (1 - k); c.globalAlpha = 1 - k * k; c.strokeStyle = col; c.lineWidth = Math.max(1, w * u * (1 - k)); c.beginPath(); c.moveTo(px, py); c.lineTo(px - Math.cos(a) * l, py - Math.sin(a) * l); c.stroke(); };
  for (let i = 0; i < 26; i++) { const h = Math.abs(Math.sin(i * 78.233 + R.n * 12.9) * 43758.5) % 1; bit(R.hit, 34 + h * 30, i / 26 * ST_TURN + h, 0.3 + h * 0.5, i % 3 ? '#fff3b0' : i % 2 ? '#33ccff' : '#ff5a5a', 0.013); }
  if (R.k === 0) for (let i = 0; i < 9; i++) { const life = 26, z = t + i * 3, age = z % life, h = Math.abs(Math.sin(Math.floor(z / life) * 12.9898 + i * 4.1) * 43758.5) % 1; bit(age, life, -Math.PI / 2 + (h - 0.5) * 2.6, 0.12 + h * 0.16, h > 0.5 ? '#ffe45c' : '#ffffff', 0.008); }
  c.restore();
}
export function drawStreaks(c, x, y, u, t) {   // streaks behind the two crowds while they run in
  const k = t < 40 ? 1 - t / 40 : 0; if (k <= 0) return; c.save(); c.lineCap = 'round'; for (let i = 0; i < 34; i++) { const h = Math.abs(Math.sin(i * 91.7) * 43758.5) % 1, side = i % 2 ? 1 : -1, d = (0.25 + h * 1.3) * u, py = y + (Math.abs(Math.sin(i * 17.3) * 1000) % 1 - 0.55) * u * 0.8; c.globalAlpha = k * (0.25 + h * 0.5); c.strokeStyle = i % 3 ? '#ffffff' : side < 0 ? '#7fe0ff' : '#ff9a9a'; c.lineWidth = u * (0.004 + h * 0.008); c.beginPath(); c.moveTo(x + side * d, py); c.lineTo(x + side * (d + u * (0.2 + h * 0.5) * k), py); c.stroke(); } c.restore();
}
