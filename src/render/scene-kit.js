import { matPlace, mixColor, linColor, ANIM } from './mesh.js';
// What several scenes are built from (src/render/scenes.js explains a scene). Scene space: x right, y up, z towards the viewer; 0 = the middle of the main stage's top, the fight is on z = 0.
export const SC = { front: 14, back: -170, soft: -96, glow: (c, k) => linColor(c).map(v => v * k), wave: (t, period, ph) => Math.sin(t / period * Math.PI * 2 + (ph || 0)) };
// The rough underside of a floating stage: lumps of rock that shrink as they go down.
export function scRock(b, w, top, bottom, cols, z0 = SC.back, z1 = SC.front) {
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    const f = r / rows, y1 = top + (bottom - top) * f, y0 = top + (bottom - top) * (r + 1) / rows, hw = w / 2 * Math.pow(1 - f, 0.75) * (r ? 0.98 : 1), n = Math.max(2, Math.round(hw / 60));
    for (let i = 0; i < n; i++) { const x = -hw + (i + 0.5) * hw * 2 / n, ww = hw * 2 / n; b.box(x + b.range(-6, 6) * (r ? 1 : 0), y0 - (r ? b.range(0, 34) : 0), (z0 + z1) / 2 - r * 6, ww * b.range(0.72, 0.86), y1 - y0 + (r ? b.range(20, 40) : 0), (z1 - z0) * (1 - f * 0.55) * b.range(0.82, 0.96), mixColor(b.pick(cols), '#000000', f * 0.35), { taper: 1.28 }); }
  }
}
// Mountains: a ridge of cones with lit snow caps.
export function scPeaks(b, n, z, x0, x1, base, h0, h1, col, cap) {
  for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + b.rnd()) / n, h = b.range(h0, h1), r = h * b.range(0.55, 0.85), k = 6 + Math.floor(b.rnd() * 3), zz = z + b.range(-300, 300), ry = b.rnd() * 6;
    b.cyl(x, base, zz, r, cap ? r * 0.3 : 0, cap ? h * 0.7 : h, k, col, { ry }); if (cap) b.cyl(x, base + h * 0.7, zz, r * 0.3, 0, h * 0.3, k, cap, { ry }); }
}
export function scTree(b, x, y, z, h, trunk, leaf, under) {
  b.cyl(x, y, z, h * 0.06, h * 0.035, h * 0.5, 5, trunk); for (let i = 0; i < 4; i++) b.ball(x + b.range(-0.18, 0.18) * h, y + h * b.range(0.5, 0.86), z + b.range(-0.14, 0.14) * h, h * b.range(0.18, 0.28), leaf, { n: 7, jit: 0.25, shade: under, k: ANIM.sway, a: h * 0.008 });
}
export function scPillar(b, x, y, z, r, h, col, broken) {
  b.box(x, y, z, r * 3, r * 0.7, r * 3, col); b.cyl(x, y + r * 0.7, z, r, r * 0.86, h, 10, col, broken ? { rz: 0 } : {});
  if (broken) b.cyl(x + r * 0.2, y + h + r * 0.6, z, r * 0.84, r * 0.4, r * 0.9, 7, col, { rz: 0.3 }); else { b.cyl(x, y + h + r * 0.7, z, r * 0.9, r * 1.35, r * 0.6, 10, col); b.box(x, y + h + r * 1.3, z, r * 3, r * 0.55, r * 3, col); }
}
// Lattice steelwork between two points: 2 rails and zigzag bracing, for cranes and girders.
export function scLattice(b, a, c, deep, t, col, steps) {
  const d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), up = Math.abs(d[1]) > l * 0.7 ? [deep, 0, 0] : [0, deep, 0], n = steps || Math.max(3, Math.round(l / deep)), P = (f, s) => [a[0] + d[0] * f + up[0] * s, a[1] + d[1] * f + up[1] * s, a[2] + d[2] * f];
  for (const s of [-0.5, 0.5]) b.bar(P(0, s), P(1, s), t, col);
  for (let i = 0; i < n; i++) { const s = i % 2 ? 0.5 : -0.5; b.bar(P(i / n, s), P((i + 1) / n, -s), t * 0.6, col); }
}
// One block of a spectator: only the faces a player can ever see (front, top, the side towards the pitch).
export function scFan(b, x, y, z, w, h, d, col, ph) {
  const o = { k: ANIM.crowd, a: ph }, a = w / 2, f = d / 2, s = x > 0 ? -a : a, c = [x, y + h / 2, z]; b.quad([x - a, y, z + f], [x + a, y, z + f], [x + a, y + h, z + f], [x - a, y + h, z + f], col, o, c); b.quad([x - a, y + h, z - f], [x + a, y + h, z - f], [x + a, y + h, z + f], [x - a, y + h, z + f], col, o, c); b.quad([x + s, y, z - f], [x + s, y, z + f], [x + s, y + h, z + f], [x + s, y + h, z - f], col, o, c);
}
// A unit bar along +x, placed so it runs from a to b (cables, booms): mesh = scUnitBar, matrix = scSpan(a, b, thickness).
export function scSpan(a, b, t = 1) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = Math.hypot(d[0], d[2]), l = Math.hypot(h, d[1]) || 1; return matPlace(a[0], a[1], a[2], { ry: Math.atan2(-d[2], d[0]), rz: Math.atan2(d[1], h), s: [l, t, t] }); }
export function scUnitBar(b, col, o) { b.bar([0, 0, 0], [1, 0, 0], 1, col, o); }
export const scHash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export const scEase = (x, a, b) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };


// ---- since the 23 stages of owner decision 47 ----
export function scTower(b, x, y, z, w, h, d, col, lit, o = {}) {   // a block of flats: lit windows in front; o.k = how many are lit, o.top = its roof, o.e = how bright
  b.box(x, y, z, w, h, d, col, { top: o.top || mixColor(col, '#ffffff', 0.12) }); const n = Math.max(2, Math.round(w / (o.cell || 34))), m = Math.max(2, Math.round(h / (o.floor || 46)));
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (b.rnd() < (o.k === undefined ? 0.4 : o.k)) { const x0 = x - w / 2 + (i + 0.2) * w / n, x1 = x0 + w / n * 0.6, y0 = y + (j + 0.25) * h / m, y1 = y0 + h / m * 0.5; b.quad([x0, y0, z + d / 2 + 1], [x1, y0, z + d / 2 + 1], [x1, y1, z + d / 2 + 1], [x0, y1, z + d / 2 + 1], Array.isArray(lit) ? b.pick(lit) : lit, { e: o.e === undefined ? 1 : o.e }); }
}
export function scCity(b, n, z, x0, x1, base, h0, h1, cols, lit, o = {}) { for (let i = 0; i < n; i++) scTower(b, x0 + (x1 - x0) * (i + b.rnd()) / n, base, z + b.range(-160, 160), b.range(o.w0 || 110, o.w1 || 220), b.range(h0, h1), b.range(90, 160), b.pick(cols), lit, o); }   // a row of them
export function scCloudSea(b, n, y, x, z0, z1, col, shade, o = {}) { for (let i = 0; i < n; i++) { const z = z0 + (z1 - z0) * Math.pow(b.rnd(), o.pow || 1.2), k = 1 - z / 1700; b.ball(b.range(-x, x) * k, y - b.rnd() * (o.drop || 130), z, b.range(130, 300) * (0.8 + k * 0.2), col, { n: 8, jit: 0.16, sy: o.sy || 0.5, shade, e: o.e || 0.05 }); } }
export function scPalm(b, x, y, z, h, lean = 0.12, leaf = '#3f8a4a', trunk = '#8a6242') {   // a trunk in five pieces and nine fronds
  let px = x, py = y; for (let i = 0; i < 5; i++) { const nx = px + lean * h * (i + 1) / 15, ny = py + h / 5; b.bar([px, py, z], [nx, ny, z], h * (0.052 - i * 0.005), i % 2 ? trunk : mixColor(trunk, '#000000', 0.2)); px = nx; py = ny; }
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.3, r = h * 0.42, q = [px + Math.cos(a) * r * 0.55, py + h * 0.07, z + Math.sin(a) * r * 0.55], e = [px + Math.cos(a) * r, py - h * 0.1, z + Math.sin(a) * r], s = [-Math.sin(a) * h * 0.05, 0, Math.cos(a) * h * 0.05], o = { k: ANIM.sway, a: h * 0.01 }; b.tri([px, py, z], [q[0] + s[0], q[1], q[2] + s[2]], [q[0] - s[0], q[1], q[2] - s[2]], leaf, o, 'up'); b.tri(e, [q[0] + s[0], q[1], q[2] + s[2]], [q[0] - s[0], q[1], q[2] - s[2]], mixColor(leaf, '#0b2a20', 0.25), o, 'up'); }
}
export function scFolk(b, x, y, z, s, col, skin = '#d8a27a', o = {}) { b.box(x, y, z, 15 * s, 26 * s, 9 * s, o.legs || '#2b2f4c', o); b.box(x, y + 24 * s, z, 20 * s, 28 * s, 11 * s, col, Object.assign({ taper: 1.12 }, o)); b.ball(x, y + 62 * s, z, 9.5 * s, skin, Object.assign({ n: 7 }, o)); }   // somebody who only watches
export function scBody(b, w, depth, side, top, o = {}) {   // the usual solid ground: a top slab, a body, a darker foot; o.h = the slab's height, o.inset
  const zc = (SC.front + SC.back) / 2, d = SC.front - SC.back, h = o.h || 14; b.box(0, -h, zc, w, h, d, o.edge || side, { top }); if (depth > h) b.box(0, -depth, zc, w - (o.inset || 10), depth - h, d - 10, side); if (o.foot) b.box(0, -depth - o.foot, zc, w - 30, o.foot, d - 26, mixColor(side, '#000000', 0.35), { taper: 1.06 });
}
export function scBoard(b, w, side, top, h = 12, d = 110) { b.box(0, -h, -41, w, h, d, side, { top }); }   // the usual soft platform
export const scPlace = (q, z = 0, o = {}) => matPlace(q.x + q.w / 2 - 800, 612 - q.y - (q.slope ? q.slope * q.w / 2 : 0), z, o);   // where a platform is, for a part that goes with it
export const scHere = q => q && q.y < 5000;   // is it there at all?
