// 3D scenery, part 3: one scene per stage, written as code (no models, no images). Scene space as in mesh.js: (0, 0, 0) = the middle of the
// main stage's top surface, y up, the fight on z = 0. Each scene has:
//   look(f)          sky, sun, fog and light colours for this frame (f = the frame data backdrop.js draws: time, wind, form, excite ...)
//   build(b, info)   everything that never moves; info.w = the main stage's width
//   parts(info)      moving pieces: { build(b), at(t, f) -> a matrix, a list of matrices or null }
//   deck(b, w, depth, i) / plat(b, w, q, i)   the solid stage body and a soft platform, with their top centre at (0, 0, 0)
//   water, shafts, glows, motes   a water plane, light shafts, lamps and drifting particles (all optional)
import { matPlace, matMul, linColor, mixColor, ANIM } from './mesh.js';
import { lavaLevel } from '../sim/stage.js';

const SC = { front: 14, back: -170, soft: -96, glow: (c, k) => linColor(c).map(v => v * k), wave: (t, period, ph) => Math.sin(t / period * Math.PI * 2 + (ph || 0)) };
// The rough underside of a floating stage: lumps of rock that shrink as they go down.
function scRock(b, w, top, bottom, cols, z0 = SC.back, z1 = SC.front) {
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    const f = r / rows, y1 = top + (bottom - top) * f, y0 = top + (bottom - top) * (r + 1) / rows, hw = w / 2 * Math.pow(1 - f, 0.75) * (r ? 0.98 : 1), n = Math.max(2, Math.round(hw / 60));
    for (let i = 0; i < n; i++) { const x = -hw + (i + 0.5) * hw * 2 / n, ww = hw * 2 / n; b.box(x + b.range(-6, 6) * (r ? 1 : 0), y0 - (r ? b.range(0, 34) : 0), (z0 + z1) / 2 - r * 6, ww * b.range(0.72, 0.86), y1 - y0 + (r ? b.range(20, 40) : 0), (z1 - z0) * (1 - f * 0.55) * b.range(0.82, 0.96), mixColor(b.pick(cols), '#000000', f * 0.35), { taper: 1.28 }); }
  }
}
// Mountains: a ridge of cones with lit snow caps.
function scPeaks(b, n, z, x0, x1, base, h0, h1, col, cap) {
  for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + b.rnd()) / n, h = b.range(h0, h1), r = h * b.range(0.55, 0.85), k = 6 + Math.floor(b.rnd() * 3), zz = z + b.range(-300, 300), ry = b.rnd() * 6;
    b.cyl(x, base, zz, r, cap ? r * 0.3 : 0, cap ? h * 0.7 : h, k, col, { ry }); if (cap) b.cyl(x, base + h * 0.7, zz, r * 0.3, 0, h * 0.3, k, cap, { ry }); }
}
function scTree(b, x, y, z, h, trunk, leaf, under) {
  b.cyl(x, y, z, h * 0.06, h * 0.035, h * 0.5, 5, trunk); for (let i = 0; i < 4; i++) b.ball(x + b.range(-0.18, 0.18) * h, y + h * b.range(0.5, 0.86), z + b.range(-0.14, 0.14) * h, h * b.range(0.18, 0.28), leaf, { n: 7, jit: 0.25, shade: under, k: ANIM.sway, a: h * 0.008 });
}
function scPillar(b, x, y, z, r, h, col, broken) {
  b.box(x, y, z, r * 3, r * 0.7, r * 3, col); b.cyl(x, y + r * 0.7, z, r, r * 0.86, h, 10, col, broken ? { rz: 0 } : {});
  if (broken) b.cyl(x + r * 0.2, y + h + r * 0.6, z, r * 0.84, r * 0.4, r * 0.9, 7, col, { rz: 0.3 }); else { b.cyl(x, y + h + r * 0.7, z, r * 0.9, r * 1.35, r * 0.6, 10, col); b.box(x, y + h + r * 1.3, z, r * 3, r * 0.55, r * 3, col); }
}
// Lattice steelwork between two points: 2 rails and zigzag bracing, for cranes and girders.
function scLattice(b, a, c, deep, t, col, steps) {
  const d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), up = Math.abs(d[1]) > l * 0.7 ? [deep, 0, 0] : [0, deep, 0], n = steps || Math.max(3, Math.round(l / deep)), P = (f, s) => [a[0] + d[0] * f + up[0] * s, a[1] + d[1] * f + up[1] * s, a[2] + d[2] * f];
  for (const s of [-0.5, 0.5]) b.bar(P(0, s), P(1, s), t, col);
  for (let i = 0; i < n; i++) { const s = i % 2 ? 0.5 : -0.5; b.bar(P(i / n, s), P((i + 1) / n, -s), t * 0.6, col); }
}
// One block of a spectator: only the faces a player can ever see (front, top, the side towards the pitch).
function scFan(b, x, y, z, w, h, d, col, ph) {
  const o = { k: ANIM.crowd, a: ph }, a = w / 2, f = d / 2, s = x > 0 ? -a : a, c = [x, y + h / 2, z]; b.quad([x - a, y, z + f], [x + a, y, z + f], [x + a, y + h, z + f], [x - a, y + h, z + f], col, o, c); b.quad([x - a, y + h, z - f], [x + a, y + h, z - f], [x + a, y + h, z + f], [x - a, y + h, z + f], col, o, c); b.quad([x + s, y, z - f], [x + s, y, z + f], [x + s, y + h, z + f], [x + s, y + h, z - f], col, o, c);
}
// A unit bar along +x, placed so it runs from a to b (cables, booms): mesh = scUnitBar, matrix = scSpan(a, b, thickness).
function scSpan(a, b, t = 1) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = Math.hypot(d[0], d[2]), l = Math.hypot(h, d[1]) || 1; return matPlace(a[0], a[1], a[2], { ry: Math.atan2(-d[2], d[0]), rz: Math.atan2(d[1], h), s: [l, t, t] }); }
function scUnitBar(b, col, o) { b.bar([0, 0, 0], [1, 0, 0], 1, col, o); }
const scHash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const scEase = (x, a, b) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// Crane Yard's hazard, as the scene sees it. Two tower cranes stand behind the stage; before each strike one of them slews its boom out of the
// background until the tip hangs exactly over the sim's pivot, so the ball it drags arrives on the fight's plane the moment the sim says it hits.
// BALL = STAGES.craneyard.ball. d = the strike's direction (+1 left to right). Returns the crane of side d: boom tip, ball, how far it is out (0..1), alarm.
export function craneState(d, mf, BALL, t) {
  const n0 = Math.floor(mf / BALL.every); let u = -9999; for (const n of [n0 - 1, n0]) if (n >= 0 && (n % 2 === 0 ? 1 : -1) === d) { const v = mf - (n * BALL.every + BALL.every - BALL.dur); if (v >= -CRANE_LEAD && v < BALL.dur + CRANE_BACK) u = v; }
  const out = u < -CRANE_LEAD ? 0 : u < 0 ? Math.pow((u + CRANE_LEAD) / CRANE_LEAD, 2.4) : u < BALL.dur ? 1 : 1 - scEase(u, BALL.dur, BALL.dur + CRANE_BACK);
  const mast = [d * 430, 300, -760], R = Math.hypot(430, 760), a = Math.atan2(760, 430) * out, tip = [mast[0] - d * Math.cos(a) * R, 440 + (BALL.pivot - 440) * Math.pow(out, 0.8), mast[2] + Math.sin(a) * R];
  const th = u < -CRANE_LEAD ? 0.05 * Math.sin(t * 0.9 + d) : u < 0 ? -d * BALL.amp * scEase(u, -CRANE_LEAD * 0.75, 0) : u < BALL.dur ? -d * BALL.amp * Math.cos(Math.PI * u / BALL.dur) : d * BALL.amp * Math.cos((u - BALL.dur) * 0.035) * Math.exp(-(u - BALL.dur) * 0.018), lag = u < 0 && u > -CRANE_LEAD ? -70 * Math.sin(Math.PI * (u + CRANE_LEAD) / CRANE_LEAD) : 0;
  return { u, out, mast, tip, ball: [tip[0] + BALL.len * Math.sin(th), tip[1] - BALL.len * Math.cos(th), tip[2] + lag], alarm: u >= -CRANE_LEAD && u < BALL.dur ? 1 : 0 };
}
export const CRANE_LEAD = 170, CRANE_BACK = 190;   // updates: the boom swings out before a strike, and back after it
const BOOKS = ['#8c2f39', '#1f5c6b', '#d08a2e', '#3c4f8a', '#4f7a4a', '#7a3f73', '#b5533c'];
// A closed book lying flat, its top at y, spine to the left or right.
function scBook(b, x, y, z, w, h, d, col, o = {}) {
  const c = Math.min(5, h * 0.18); b.at(x, y - h, z, { ry: o.ry || 0 }, () => {
    b.box(0, 0, 0, w, c, d, col); b.box(0, h - c, 0, w, c, d, col); b.box(-w / 2 + c, 0, 0, c * 2, h, d, col); const n = Math.max(2, Math.round((h - c * 2) / 7));
    for (let i = 0; i < n; i++) b.box(c, c + (h - c * 2) * i / n, 0, w - c * 4 - (i % 2) * 2, (h - c * 2) / n, d - 8 - (i % 2) * 2, i % 2 ? '#e8dcc0' : '#d6c7a4');
    if (h > 26) for (const f of [-0.3, 0.3]) b.box(-w / 2 - 0.5, h * 0.12, d * f, 2, h * 0.76, 4, '#e6c46a', { e: 0.1 });
  });
}

export const TRAIN_V = 1200;   // Train Top: scene units per second (20 per update)
export const SCENES = {
  // Proving Grounds: a ruined training ground on a floating rock above a sea of clouds, at sunrise.
  battlefield: {
    look: () => ({ zenith: linColor('#27377f'), mid: linColor('#b9577f'), horizon: linColor('#ffab5e'), below: linColor('#a55d72'), sun: [-0.62, 0.46, -0.42], sunCol: SC.glow('#ffb877', 2.5), ambTop: SC.glow('#8f93e0', 0.6), ambBot: SC.glow('#d97a72', 0.36), fog: 0.00016, clouds: 0.46, exposure: 0.8, disc3: [0.20, 0.115, -1], disc: 0.9905, discGain: 1.5, bands: 24, rays: 0.3, bloom: 0.6, glowFrom: 1, grade: { lift: [0.05, 0, 0.13], gain: [1.05, 0.99, 0.9], con: 1.06 } }),
    build(b, { w }) {
      b.field(-7000, 7000, -9000, 260, 60, 48, () => -400, () => '#f6dcd4', { k: ANIM.clouds });
      scPeaks(b, 9, -5200, -4600, 4600, -600, 900, 2000, '#6d6f92', '#f6dcd2'); scPeaks(b, 7, -3300, -3600, 3600, -620, 420, 1000, '#5d5a78', null);
      const st = ['#a08e84', '#94857f', '#b09d8f'];
      for (let i = 0; i < 9; i++) { const [px, pz] = [[-1040, -720], [-850, -830], [-370, -900], [-255, -858], [0, -1240], [165, -858], [360, -940], [850, -830], [1050, -720]][i]; scPillar(b, px, -160, pz, 25, [330, 430, 260, 420, 190, 434, 220, 300, 390][i], b.pick(st), [1, 0, 1, 0, 1, 0, 1, 1, 0][i]); }
      b.box(-45, 316, -858, 520, 34, 78, st[0], { rz: 0.03 });   // the lintel two pillars still carry
      for (const [x, z, rr] of [[-930, -760, 230], [930, -760, 230], [0, -960, 470]]) { b.cyl(x, -186, z, rr, rr * 0.96, 26, 15, '#7d8f62', { top: '#a0ad78' }); scRock2(b, x, -186, z, rr, 300); }
      for (const [x, y, z, s] of [[-1250, 60, -1500, 1], [1180, 210, -1900, 1.2], [560, 470, -2900, 1.3], [-620, 420, -2500, 0.8], [1900, -60, -1300, 0.9]]) b.at(x, y, z, { s }, () => { b.cyl(0, 0, 0, 190, 180, 26, 11, '#7d8f62', { top: '#93a86c' }); scRock2(b, 0, 0, 0, 180, 260); scPillar(b, -60, 26, 0, 14, 130, st[1], 0); scPillar(b, 50, 26, 10, 14, 80, st[2], 1); scTree(b, 100, 26, -30, 130, '#5a4636', '#7f9a5b', '#53683f'); });
      for (const s of [-1, 1]) { const x = s * (w / 2 - 40); b.cyl(x, 0, -138, 4.5, 3.5, 262, 7, '#4b3c3a'); b.ball(x, 266, -138, 8, '#e2b45c', { n: 6 }); b.bar([x - s * 2, 246, -138], [x - s * 78, 246, -138], 4, '#4b3c3a');
        for (let i = 0; i < 9; i++) { const y1 = 242 - i * 17, y0 = y1 - 17; b.quad([x - s * 6, y1, -138], [x - s * 74, y1, -138], [x - s * 74, y0 - (i === 8 ? 16 : 0), -138], [x - s * 6, y0, -138], mixColor(s < 0 ? '#1f7fb0' : '#c23f45', '#ffffff', i === 2 || i === 3 ? 0.65 : 0), { k: ANIM.sway, a: q => 1 + (242 - q[1]) * 0.062 }); } }
    },
    deck(b, w, depth) {
      const n = Math.round(w / 60); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) b.box(-w / 2 + (i + 0.5) * w / n, -20, SC.back + 31 + k * 61.4, w / n - 1.6, 20 - b.range(0, 0.8), 60, mixColor('#c9b5a2', '#8d7b78', b.rnd() * 0.75));
      b.box(0, -30, (SC.front + SC.back) / 2, w - 8, 12, SC.front - SC.back - 8, '#6f605f'); scRock(b, w - 6, -28, -depth - 250, ['#a08a80', '#8f7c78', '#ad9788']);
    },
    plat(b, w) { b.box(0, -12, (SC.front + SC.soft) / 2, w, 12, SC.front - SC.soft, '#b8a594', { top: '#d2bfab' }); b.box(0, -20, (SC.front + SC.soft) / 2, w - 22, 9, 80, '#7f6f6c', { taper: 1.1 }); for (let i = -2; i <= 2; i++) b.box(i * w * 0.18, -30 - (i % 2 ? 0 : 7), -40, w * 0.13, 18, 46, '#6d5f63', { taper: 1.4 }); },
    parts: () => [{ build: b => { b.tri([0, 0, 0], [-16, 7, 5], [-2, 1, -7], '#3b3444'); b.tri([0, 0, 0], [16, 7, 5], [2, 1, -7], '#3b3444'); },
      at: t => [0, 1, 2, 3, 4].map(i => { const a = t * 0.13 + i * 0.16; return matPlace(Math.cos(a) * 900 + i * 14, 330 + Math.sin(t * 0.5 + i) * 26 + i * 12, -1250 + Math.sin(a) * 420, { ry: -a, s: [1.4, 1 + Math.sin(t * 7 + i * 2) * 1.2, 1.4] }); }) }],
    motes: r => Array.from({ length: 60 }, () => ({ p: [r.range(-1000, 1000), r.range(-250, 420), r.range(-900, 40)], v: [16, 5, 0], life: r.range(9, 16), ph: r.rnd(), size: r.range(3, 6), sway: 14, col: '#ffe2b8', i: 0.5 })), moteGlow: true,
  },

  // Last Stand: a black monolith turning in front of a ringed planet.
  fd: {
    look: f => ({ zenith: SC.glow('#070818', 1), mid: SC.glow('#0d0d26', 1), horizon: SC.glow('#1a1440', 1), below: SC.glow('#070716', 1), sun: [0.74, 0.5, 0.3], sunCol: SC.glow('#ffe7d0', 2.1), ambTop: SC.glow('#5e6bd0', 0.30), ambBot: SC.glow('#b04fc0', 0.30), fog: 0.00002, stars: 1, nebula: SC.glow('#5a2f9c', 0.7), aurora: SC.glow('#1fd6b0', 0.34 + f.excite * 0.6), exposure: 1.02, disc3: [0.42, 0.24, -1], bloom: 0.95, glowFrom: 0.6, rays: 0.3, grade: { lift: [0.03, 0, 0.12], gain: [1.02, 0.98, 1.06], con: 1.08, sat: 1.1 } }),
    build(b) {
      b.ball(-1500, 430, -5200, 1150, '#4d74a8', { n: 30, m: 22, shade: '#2b3a70' });
      for (let i = 0; i < 46; i++) { const a = b.rnd() * 6.28, r = b.range(900, 1900); b.ball(Math.cos(a) * r, b.range(-520, 620), -700 - Math.abs(Math.sin(a)) * 1800, b.range(9, 46), b.pick(['#4a4660', '#3c3a54', '#5a5068']), { n: 6, jit: 0.5 }); }
    },
    parts: ({ w }) => [
      { build: b => { for (let r = 0; r < 4; r++) b.ring(0, 0, r * -3, 1610 + r * 150, r === 1 ? 24 : 100, 4, 96, ['#b59a86', '#d9c4a8', '#8f7f8c', '#6f6a86'][r], { e: 0.12 }); }, at: () => matPlace(-1500, 430, -5200, { rx: -1.28, ry: 0.34 }) },
      ...[[560, 0.11, 6, '#6fe3ff'], [690, -0.07, 5, '#b48cff'], [840, 0.045, 8, '#ff7fd0']].map(([R, sp, n, c], j) => ({ build: b => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; b.ring(0, 0, 0, R, 34, 30, 9, '#2b2942', { from: a, to: a + 6.283 / n * 0.72 }); b.ring(0, 0, 17, R, 5, 3, 9, c, { from: a + 0.03, to: a + 6.283 / n * 0.69, e: 1.5 }); } }, at: t => matMul(matPlace(0, 40, -760 - j * 190, { rx: 0.16 * SC.wave(t, 31, j), ry: 0.22 * SC.wave(t, 43, j * 2) }), matPlace(0, 0, 0, { rz: t * sp })) })),
      { add: true, build: b => b.box(0, 0, 0, 1.6, 1.6, 230, '#9fc4ff', { e: 0.5 }), at: t => Array.from({ length: 34 }, (_, i) => { const a = scHash(i) * 6.283, R = 420 + scHash(i + 50) * 1500, z = ((t * (900 + scHash(i + 9) * 900) + scHash(i + 77) * 7000) % 7000) - 6800; return matPlace(Math.cos(a) * R, 60 + Math.sin(a) * R * 0.7, z); }) },
      { build: b => { b.box(0, 0, 0, 46, 5, 5, '#bdf6ff', { e: 5 }); }, at: t => [-1, 1].map(d => matPlace(d * (((t * 420) % (w + 400)) - w / 2 - 200), -18, 9, { s: Math.abs(((t * 420) % (w + 400)) - w / 2 - 200) < w / 2 - 12 ? 1 : 0.001 })) },
      { build: b => b.ball(0, 0, 0, 34, '#cfd4ff', { n: 8, m: 6, e: 1.1 }), at: t => matPlace(0, -430, -80, { ry: t * 0.5, s: 1 + 0.05 * Math.sin(t * 2) }) },
      { build: b => { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; b.box(Math.cos(a) * 150, 0, Math.sin(a) * 90, 14, 30, 9, '#2e2b47', { ry: -a, rz: 0.2 }); } }, at: t => matPlace(0, -440, -80, { ry: t * 0.35 }) }],
    deck(b, w, depth) {
      const zc = (SC.front + SC.back) / 2, d = SC.front - SC.back; b.box(0, -16, zc, w, 16, d, '#39365a', { top: '#4a4670' }); for (let i = -4; i <= 4; i++) b.box(i * w / 9, 0.05, zc, 2, 0.4, d - 26, '#7de8ff', { e: 0.7 }); b.box(0, 0.05, SC.front - 9, w - 30, 0.4, 2.5, '#7de8ff', { e: 1 });
      b.box(0, -20, zc, w - 14, 4, d - 12, '#7de8ff', { e: 1.6 });   // the glowing seam
      const rows = [[w - 6, 70], [w * 0.86, 56], [w * 0.62, 66], [w * 0.36, 78], [w * 0.15, 90]]; let y = -20; rows.forEach(([ww, h], i) => { b.box(0, y - h, zc, ww * 0.84, h, d * (1 - i * 0.14), i % 2 ? '#252340' : '#2c2a49', { taper: 1.19 }); for (const s of [-1, 1]) b.box(s * ww * 0.3, y - h, zc + d * (1 - i * 0.14) / 2 - 1, 3, h * 0.8, 3, i % 2 ? '#ff7fd0' : '#7de8ff', { e: 1.1 }); y -= h; });
    },
    plat(b, w) { b.box(0, -12, -41, w, 12, 110, '#39365a', { top: '#4a4670' }); b.box(0, -15, -41, w - 12, 3, 100, '#7de8ff', { e: 1.4 }); },
    glows: () => [{ p: [0, -400, -60], size: 520, col: '#7d8cff', i: 0.5 }, { p: [1700, 900, -5000], size: 900, col: '#ffd9b0', i: 0.35 }],
    motes: r => Array.from({ length: 90 }, () => ({ p: [r.range(-900, 900), r.range(-700, -100), r.range(-700, 60)], v: [0, 62, 0], life: r.range(8, 15), ph: r.rnd(), size: r.range(3, 7), sway: 6, col: r.pick(['#8fe9ff', '#c7a6ff']), i: 0.9 })), moteGlow: true,
  },

  // Dream Fields: rolling farmland and windmills; the stage's wind hazard turns the sails faster and carries the petals.
  dreamfields: {
    look: f => { const g = Math.min(1, Math.abs(f.gust || 0)), m = (a, b) => mixColor(a, b, g * 0.6); return { zenith: m('#1f6fc8', '#3b4a78'), mid: m('#6fbbec', '#8a8fb4'), horizon: m('#e6f5e4', '#e0c49a'), below: linColor('#a8cfa4'), sun: [0.52, 0.74, 0.32], sunCol: SC.glow('#fff0c4', 2.4 - g * 0.9), ambTop: SC.glow('#a9d4f2', 0.72), ambBot: SC.glow('#8fae6e', 0.4), fog: 0.00013, clouds: 0.56 + g * 0.2, exposure: 0.62, disc3: [0.34, 0.27, -1], disc: 0.9988, discGain: 3, rays: 0.1, bloom: 0.4, glowFrom: 1.5, cloudShadow: 0.6, grade: { lift: [0, 0.01, 0.06], gain: [1.04, 1.02, 0.94], sat: 1.08, vig: 0.35 } }; },
    build(b) {
      const hill = (x, z) => -330 + Math.sin(x * 0.0016 + 1) * 90 + Math.sin(x * 0.0041 + z * 0.002) * 46 + Math.cos(z * 0.0027) * 60 - (z + 400) * 0.042;
      b.field(-4600, 4600, -5200, -240, 74, 46, hill, (x, z, y) => { const s = Math.floor((x + z * 0.35) / 300) + Math.floor(z / 420) * 3; return mixColor(['#6fa84e', '#86b956', '#a9bf58', '#5f9a4c', '#c9b95c'][((s % 5) + 5) % 5], '#3f7a45', b.rnd() * 0.22); });
      scPeaks(b, 9, -6600, -5200, 5200, -400, 700, 1300, '#6f9db0', null);
      for (let i = 0; i < 74; i++) { const x = b.range(-2400, 2400), z = b.range(-3000, -620); scTree(b, x, hill(x, z) - 6, z, b.range(90, 190), '#6b4b35', b.pick(['#4f9148', '#66a550', '#3f8450', '#e59ab0']), '#2f6a40'); }
      for (const [x, z, s] of [[-700, -560, 1.35], [720, -600, 1.35], [-120, -2100, 1.3]]) b.at(x, hill(x, z) - 14, z, { s }, () => { b.cyl(0, 0, 0, 74, 46, 270, 8, '#f2e7d3'); b.cyl(0, 270, 0, 56, 0, 66, 8, '#b5483d'); b.box(0, 0, 70, 34, 62, 10, '#6b4b35'); for (const y of [110, 190]) b.box(0, y, 60 - (y - 110) * 0.12, 20, 26, 6, '#3f6f8a'); b.cyl(0, 256, 44, 7, 7, 34, 6, '#5a4636', { rx: Math.PI / 2 }); });
      for (const [x, z, r] of [[-260, -1020, 0.2], [330, -900, -0.3], [1250, -1500, 0.4]]) b.at(x, hill(x, z) - 4, z, { ry: r }, () => { b.box(0, 0, 0, 120, 62, 80, '#efe3cb'); b.slab([[-72, 62], [72, 62], [0, 116]], -46, 46, '#c2604a'); b.box(-26, 18, 41, 22, 22, 3, '#ffe9a8', { e: 0.25 }); b.box(30, 0, 41, 22, 40, 3, '#6b4b35'); });
      for (let i = 0; i < 40; i++) { const x = -1300 + i * 66; b.box(x, hill(x, -520) - 4, -520, 6, 42, 6, '#f1e6d0'); if (i) b.bar([x - 66, hill(x - 66, -520) + 26, -520], [x, hill(x, -520) + 26, -520], 4, '#f1e6d0'); }
    },
    parts: () => [...[[-700, -560, 1.35, 1], [720, -600, 1.35, -1], [-120, -2100, 1.3, 0]].map(([x, z, s, d], j) => ({ build: b => { for (let i = 0; i < 4; i++) b.at(0, 0, 0, { rz: i * Math.PI / 2 + 0.3 }, () => { b.bar([0, 0, 0], [0, 190, 0], 6, '#5a4636'); b.quad([4, 40, 3], [44, 40, -9], [44, 186, -9], [4, 186, 3], '#fbf3e2', {}, [20, 100, -40]); b.box(24, 40, -4, 40, 146, 2, '#e9dcc0'); for (let k = 0; k < 5; k++) b.bar([0, 50 + k * 32, 5], [42, 50 + k * 32, -5], 3, '#c2604a'); }); b.cyl(0, 0, -4, 13, 9, 14, 7, '#b5483d', { rx: Math.PI / 2 }); b.cyl(0, 0, -44, 6, 6, 44, 6, '#5a4636', { rx: Math.PI / 2 }); },
      at: (t, f) => { const hy = -330 + Math.sin(x * 0.0016 + 1) * 90 + Math.sin(x * 0.0041 + z * 0.002) * 46 + Math.cos(z * 0.0027) * 60 - (z + 400) * 0.042, g = d && Math.sign(f.gust || 0) === d ? Math.min(1, Math.abs(f.gust)) : 0, yaw = d * g * 1.32;   // the mill on the windward side turns to face the stage, then blows
        return matMul(matPlace(x, hy - 14 + 272 * s, z, { ry: yaw }), matPlace(0, 0, 78 * s, { s, rz: (d ? (f.spin || t) * (d === Math.sign(f.gust || d) ? 0.62 : 0.4) : t * 0.5) + j })); } })),
      { add: true, build: b => { b.quad([0, -1.3, 0], [320, -0.2, 0], [320, 0.2, 0], [0, 1.3, 0], '#ffffff', { e: 0.55 }); }, at: (t, f) => { const g = Math.abs(f.wind); if (g < 0.08) return null; const d = Math.sign(f.wind); return Array.from({ length: Math.round(30 * g) }, (_, i) => { const k = (t * (1.5 + scHash(i) * 1.2) + scHash(i + 40)) % 1; return matPlace(d * (k * 2700 - 1450), -60 + scHash(i + 5) * 560 + Math.sin(k * 7 + i) * 26, -420 + scHash(i + 23) * 480, { rz: d < 0 ? Math.PI + Math.cos(k * 7 + i) * 0.08 : Math.cos(k * 7 + i) * 0.08, s: [0.6 + g * 0.7, 1 + scHash(i + 3) * 1.6, 1] }); }); } },
      ...[0, 1, 2].map(j => ({ build: b => { for (let i = 0; i < 6; i++) b.ball((i - 2.5) * 78, b.range(-14, 26), b.range(-40, 40), b.range(54, 96), '#ffffff', { n: 8, jit: 0.18, sy: 0.62, shade: '#b9d3e6', e: 0.12 }); }, at: t => matPlace(((t * (7 + j * 3) + j * 1700) % 5200) - 2600, 560 + j * 130, -1900 - j * 700, { s: 1.3 + j * 0.4 }) }))],
    deck(b, w, depth) {
      const zc = (SC.front + SC.back) / 2, d = SC.front - SC.back; b.box(0, -14, zc, w, 14, d, '#5e9e47', { top: '#79bb55' }); const n = Math.round(w / 34);
      for (let i = 0; i < n; i++) b.box(-w / 2 + (i + 0.5) * w / n, -14 - b.range(6, 22), SC.front - 5, w / n + 1, 24, 10, i % 2 ? '#69ab4d' : '#5a9945');
      for (let i = 0; i < 46; i++) { const x = b.range(-w / 2 + 8, w / 2 - 8), z = b.range(SC.back + 6, -46); if (i % 3) b.cyl(x, 0, z, 2.4, 0, b.range(9, 18), 3, '#4e8f3f', { k: ANIM.sway, a: 1.4 }); else { b.cyl(x, 0, z, 0.8, 0.8, 13, 3, '#4e8f3f'); b.ball(x, 14, z, 4, b.pick(['#ffffff', '#ffd75e', '#f59bb5']), { n: 5, m: 3 }); } }
      b.box(0, -70, zc, w - 10, 58, d - 10, '#8a6242'); b.box(0, -96, zc, w - 30, 28, d - 16, '#74503a'); scRock(b, w - 30, -90, -depth - 210, ['#7d6a5c', '#6e5d52', '#8b7460']);
    },
    plat(b, w) { b.box(0, -7, -41, w, 7, 110, '#69ab4d', { top: '#86c55c' }); const n = Math.round(w / 22); for (let i = 0; i < n; i++) b.box(-w / 2 + (i + 0.5) * w / n, -14 - (i % 2) * 2, -41, w / n - 1.5, 8, 104, i % 2 ? '#a0784f' : '#b3885a'); for (const s of [-1, 1]) b.box(s * w * 0.34, -24, -41, 9, 12, 92, '#7a573b'); },
    motes: r => Array.from({ length: 110 }, () => ({ p: [r.range(-1200, 1100), r.range(150, 620), r.range(-900, 60)], v: [26, -34, 0], life: r.range(12, 20), ph: r.rnd(), size: r.range(5, 9), sway: 26, col: r.pick(['#ffc4d4', '#ffe3ea', '#fff2c4']) })),
  },

  // Story Heights: on top of a pile of books in a study at night.
  storyheights: {
    look: f => ({ zenith: SC.glow('#1b1626', 1), mid: SC.glow('#2c2236', 1), horizon: SC.glow('#4a3340', 1), below: SC.glow('#2a1c22', 1), sun: [0.5, 0.78, 0.42], sunCol: SC.glow('#ffcf8f', 1.75), ambTop: SC.glow('#7f78b8', 0.44), ambBot: SC.glow('#b8755a', 0.3), fog: 0.00016, exposure: 0.98, bloom: 1, glowFrom: 0.65, grade: { lift: [0.05, 0.01, 0.10], gain: [1.08, 1, 0.86], con: 1.08, vig: 0.8 }, lamps: [{ p: [640, 330, -420], c: SC.glow('#ffb65c', 3.4 + 0.12 * Math.sin(f.time * 9)) }, { p: [-760, 60, -380], c: SC.glow('#ff9440', 1.7 + 0.25 * Math.sin(f.time * 11) * Math.sin(f.time * 4.3)) }] }),
    build(b) {
      b.box(0, -700, -900, 5200, 60, 2600, '#5b3a2a', { top: '#7a4d35' });   // the desk
      b.box(0, -640, -2300, 6000, 2600, 60, '#4b3a55'); for (let i = 0; i < 40; i++) b.box(-2925 + i * 150, -640, -2266, 6, 2600, 6, '#564461');
      b.box(-260, 130, -2262, 900, 960, 20, '#6b4a3a'); b.box(-260, 170, -2250, 820, 880, 6, '#1d3766', { e: 0.55 }); for (let i = 0; i < 40; i++) b.box(-260 + b.range(-395, 395), 190 + b.range(0, 840), -2244, 5, 5, 3, '#ffffff', { e: 2, k: ANIM.flicker, a: b.rnd() });
      b.cyl(-40, 780, -2246, 120, 120, 6, 26, '#fff3cf', { rx: Math.PI / 2, e: 1.5 }); b.cyl(6, 812, -2238, 104, 104, 6, 26, '#1d3766', { rx: Math.PI / 2, e: 0.55 }); b.box(-260, 170, -2236, 22, 880, 14, '#6b4a3a'); b.box(-260, 590, -2236, 820, 22, 14, '#6b4a3a');
      const pile = (x, z, n, w) => { let y = -640; for (let i = 0; i < n; i++) { const h = b.range(34, 74), ww = w * b.range(0.82, 1.1); scBook(b, x + b.range(-22, 22), y + h, z + b.range(-14, 14), ww, h, ww * 0.68, BOOKS[Math.floor(b.rnd() * BOOKS.length)], { ry: b.range(-0.3, 0.3) + (b.rnd() < 0.5 ? Math.PI : 0) }); y += h; } return y; };
      pile(-1000, -780, 15, 400); pile(-560, -1300, 21, 420); pile(980, -980, 12, 430); pile(380, -1560, 17, 380); pile(1500, -1500, 24, 460); pile(-1650, -1400, 19, 460); pile(60, -1000, 8, 420);
      const sy = pile(-760, -400, 11, 250); b.cyl(-760, sy, -380, 30, 26, 74, 9, '#f3e6cf'); b.cyl(-760, sy + 74, -380, 2, 2, 12, 4, '#2b2020'); b.ball(-760, sy + 98, -380, 10, '#ffd98a', { n: 7, sy: 1.8, e: 4, k: ANIM.flicker, a: 0.3 });
      b.cyl(700, -640, -470, 120, 104, 24, 18, '#2f5b55'); b.bar([700, -620, -470], [860, -60, -520], 15, '#c59a4a'); b.bar([860, -60, -520], [660, 372, -440], 15, '#c59a4a'); b.ball(860, -60, -520, 17, '#e0b968', { n: 8 }); b.cyl(640, 330, -420, 122, 44, 96, 18, '#2f6b62', { open: true, rz: 0.2 }); b.ball(640, 344, -420, 34, '#fff0c4', { n: 8, e: 3 });
      for (const [x, z, h, c] of [[-330, -620, 120, '#e9ddc6'], [-215, -660, 170, '#f1e7d4'], [205, -640, 140, '#eadfc9'], [320, -690, 200, '#f4ead8'], [430, -620, 104, '#e4d6bd']]) { b.box(x, -130, z, 96, h, 60, c); b.slab([[x - 58, -130 + h], [x + 58, -130 + h], [x, -60 + h]], z - 36, z + 36, b.pick(['#b5533c', '#1f5c6b', '#8c2f39'])); for (let r = 0; r < Math.floor(h / 48); r++) for (const s of [-24, 24]) b.box(x + s, -110 + r * 46, z + 31, 17, 22, 2, '#ffd27a', { e: 1.5, k: ANIM.flicker, a: b.rnd() }); }
      scBook(b, 40, -130, -650, 1010, 74, 330, '#3c4f8a'); for (let y = -204, i = 0; y > -640; i++) { const h = 62; scBook(b, 40 + (i % 2) * 26, y, -650, 980, h, 340, BOOKS[(i * 3 + 2) % 7], { ry: 0.05 * (i % 2 ? 1 : -1) }); y -= h; }
      for (let i = 0; i < 13; i++) { const x = -900 + i * 150, y = 430 + Math.sin(i * 2.4) * 90, z = -520 - (i % 4) * 130; b.bar([x, y, z], [x, 1500, z], 1.6, '#8f7f9a'); b.at(x, y, z, { rz: 0.3 * i }, () => { for (let k = 0; k < 5; k++) { const a = k * 1.2566; b.tri([0, 0, 5], [Math.cos(a) * 22, Math.sin(a) * 22, 0], [Math.cos(a + 0.628) * 9, Math.sin(a + 0.628) * 9, 0], '#ffdf8f', { e: 0.55 }); b.tri([0, 0, 5], [Math.cos(a) * 22, Math.sin(a) * 22, 0], [Math.cos(a - 0.628) * 9, Math.sin(a - 0.628) * 9, 0], '#f0c565', { e: 0.4 }); } }); }
    },
    parts: () => [0, 1, 2].map(j => ({ build: b => { const c = ['#ffffff', '#f6e3b4', '#cfe3f2'][j]; b.tri([30, 0, 0], [-22, 6, -20], [-22, 6, -2], c, {}, 'up'); b.tri([30, 0, 0], [-22, 6, 20], [-22, 6, 2], c, {}, 'up'); b.tri([30, 0, 0], [-22, 6, -2], [-20, -9, 0], c); b.tri([30, 0, 0], [-22, 6, 2], [-20, -9, 0], c); },
      at: t => { const a = t * (0.26 + j * 0.05) + j * 2.2, R = 560 + j * 160; return matPlace(Math.cos(a) * R * 1.3, 210 + j * 90 + Math.sin(t * 0.9 + j) * 46, -720 + Math.sin(a) * 380, { ry: -a - Math.PI / 2, rz: 0.22 * Math.cos(t * 0.9 + j), rx: 0.35, s: 1.25 }); } })),
    deck(b, w, depth) { scBook(b, 0, 0, (SC.front + SC.back) / 2, w, 74, SC.front - SC.back, '#8c2f39'); b.box(w * 0.2, -0.1, -78, w * 0.3, 0.5, 100, '#e6c46a'); b.box(w * 0.2, 0.1, -78, w * 0.3 - 8, 0.6, 92, '#8c2f39'); scBook(b, 8, -74, (SC.front + SC.back) / 2 - 4, w - 26, 56, SC.front - SC.back - 14, '#1f5c6b', { ry: Math.PI }); let y = -130; for (let i = 0; i < 8; i++) { const h = [64, 48, 72, 52, 66, 50, 70, 60][i]; scBook(b, [-16, 22, -8, 14, -20, 10, -4, 16][i], y, -92, w * (0.9 - i * 0.012), h, 176, BOOKS[(i * 2 + 2) % 7], { ry: [0.03, -0.05, 0.04, -0.02, 0.06, -0.04, 0.02, 0][i] + (i % 2 ? Math.PI : 0) }); y -= h; } },
    plat(b, w, q, i) {
      if (q.motion) { for (const [x, z, r] of [[-26, 2, 15], [-6, 4, 20], [18, 2, 18], [-16, -44, 22], [14, -48, 24], [30, -30, 14]]) b.ball(x, -r * 0.62, z, r, '#ffffff', { n: 10, sy: 0.62, shade: '#b8c2e6', e: 0.14 }); b.box(0, -4, -20, w - 12, 3, 44, '#f4f7ff'); for (const x of [-20, 20]) b.bar([x, 0, -34], [0, 60, -34], 1, '#cfc4dd'); b.bar([0, 60, -34], [0, 1400, -34], 1, '#cfc4dd'); return; }   // the travelling cloud
      scBook(b, 0, 0, -41, w, 22, 110, BOOKS[(i * 2 + 1) % 7]); },
    shafts: b => { for (const x of [-560, -150]) for (const y of [180, 610]) b.quad([x, y, -2220], [x + 330, y, -2220], [x + 760, y - 860, -300], [x + 330, y - 860, -300], '#7f9cff', { e: 0.022 }), b.quad([x, y + 370, -2220], [x + 330, y + 370, -2220], [x + 760, y - 420, -300], [x + 330, y - 420, -300], '#7f9cff', { e: 0.022 }); const p = [640, 330, -420]; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, c = (i + 1) / 18 * 6.283, r = 600; b.tri(p, [p[0] - 90 + Math.cos(a) * r, -640, p[2] + Math.sin(a) * r * 0.7], [p[0] - 90 + Math.cos(c) * r, -640, p[2] + Math.sin(c) * r * 0.7], '#ffb45c', { e: 0.035 }); } },
    glows: () => [{ p: [640, 330, -400], size: 620, col: '#ffb45c', i: 0.55 }, { p: [-760, 0, -360], size: 330, col: '#ff9a48', i: 0.6 }, { p: [-40, 780, -2200], size: 760, col: '#a9c4ff', i: 0.3 }],
    motes: r => Array.from({ length: 80 }, () => ({ p: [r.range(-900, 900), r.range(-200, 520), r.range(-900, 40)], v: [5, -5, 0], life: r.range(12, 22), ph: r.rnd(), size: r.range(2.5, 5), sway: 16, col: '#ffd9a0', i: 0.45 })), moteGlow: true,
  },

  // Crane Yard: a container port at sunset. The wrecking ball hangs from the gantry overhead.
  craneyard: {
    look: f => { const A = [1, -1].map(d => craneState(d, f.mf || 0, f.BALL, f.time)), hot = f.hazards ? A.find(c => c.alarm) : null, beat = 0.5 + 0.5 * Math.sin(f.time * 14), arc = scHash(Math.floor(f.time * 24)) * (Math.sin(f.time * 0.9) > 0.2 ? 1 : 0);
      return { zenith: linColor('#23306a'), mid: linColor('#b04a78'), horizon: linColor('#ff8a3c'), below: linColor('#5a4358'), sun: [0.34, 0.16, -0.92], sunCol: SC.glow('#ff9a4a', 2.3), ambTop: SC.glow('#8d86d4', 0.74), ambBot: SC.glow('#c8745a', 0.42), fog: 0.00015, clouds: 0.6, exposure: 0.76, disc: 0.9962, discGain: 1.7, rays: 0.26, bloom: 0.6, glowFrom: 1.15, heat: 0.3, grade: { lift: [0, 0.02, 0.13], gain: [1.08, 0.98, 0.86], con: 1.08, sat: 1.06 },
        lamps: [...(hot ? [{ p: [hot.tip[0], hot.tip[1] - 30, hot.tip[2]], c: SC.glow('#ff3b1e', 2 + 5 * beat) }] : []), { p: [-520, 330, -230], c: SC.glow('#ffcf8a', 2.2) }, { p: [520, 330, -230], c: SC.glow('#ffcf8a', 2.2) }, { p: [-560, -120, -1000], c: SC.glow('#bfe0ff', 2.6 * arc) }] }; },
    water: { y: -330, mirror: true, build: b => b.field(-7000, 7000, -9000, 320, 1, 1, () => -330, () => '#2b3350', { k: ANIM.water }) },
    build(b, { w }) {
      const CC = ['#b5433a', '#2f6f8f', '#d59a3a', '#3f7f5f', '#8a4a6a', '#c9c2b4'], cont = (x, y, z, l, ry) => b.at(x, y, z, { ry }, () => { const c = b.pick(CC); b.box(0, 0, 0, l, 62, 60, c); for (let i = 0; i < Math.floor(l / 13); i++) b.box(-l / 2 + 7 + i * 13, 5, 30.5, 5, 52, 2, mixColor(c, '#000000', 0.25)); b.box(l / 2, 4, 0, 1.5, 54, 52, mixColor(c, '#ffffff', 0.15)); });
      b.box(-1250, -360, -900, 1300, 110, 900, '#6a6470', { top: '#7f7885' }); b.box(1300, -360, -1000, 1300, 110, 900, '#6a6470', { top: '#7f7885' });
      for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const c = i % 6, r = Math.floor(i / 6) % 4, l = b.rnd() < 0.7 ? 160 : 84; cont(s * (760 + c * 172) + b.range(-6, 6), -250 + r * 62, -640 - (i % 3) * 130, l, 0); }
      const crane = (x, z, s, dir) => b.at(x, -250, z, { s }, () => { const c = '#c8553a', d = '#a9432e'; for (const a of [-110, 110]) for (const e of [-70, 70]) b.bar([a, 0, e], [a * 0.72, 520, e], 16, c); for (const y of [170, 380]) { b.bar([-100, y, -70], [100, y, -70], 10, d); b.bar([-100, y, 70], [100, y, 70], 10, d); b.bar([-98, y, -70], [96, y - 190 + 20, -70], 6, d); }
        scLattice(b, [-300 * dir, 545, 0], [640 * dir, 545, 0], 44, 9, c, 24); b.box(-215 * dir, 520, 0, 130, 62, 70, '#e3ddd2'); b.bar([0, 560, 0], [0, 800, 0], 14, c); b.bar([0, 800, 0], [620 * dir, 566, 0], 5, d); b.bar([0, 800, 0], [-290 * dir, 566, 0], 5, d); b.bar([0, 800, 0], [300 * dir, 566, 0], 4, d); b.ball(0, 806, 0, 9, '#ff5a4a', { n: 6, e: 4, k: ANIM.flicker, a: 0.5 }); });
      crane(-1250, -1500, 1.3, 1); crane(1330, -1700, 1.4, -1); crane(260, -2900, 1.5, 1);
      for (let i = 0; i < 60; i++) { const x = -3600 + i * 124 + b.range(-30, 30), h = b.range(120, 560) * (1 - Math.abs(i - 30) / 60), z = -4700 + b.range(-300, 300); b.box(x, -330, z, b.range(70, 130), h, 90, '#4a4262'); for (let k = 0; k < h / 60; k++) if (b.rnd() < 0.6) b.box(x + b.range(-28, 28), -310 + k * 58, z + 47, 13, 16, 3, '#ffd08a', { e: 1.5 }); }
      b.at(-250, -345, -2050, { ry: 0.25, s: 1.2 }, () => { b.slab([[-420, 0], [400, 0], [500, 96], [-440, 96]], -70, 70, '#39465f'); b.box(-330, 96, 0, 120, 150, 110, '#e3ddd2'); b.box(-330, 200, 57, 100, 14, 3, '#ffd08a', { e: 1.2 }); b.cyl(-350, 246, 0, 22, 22, 70, 8, '#b5433a'); for (let i = 0; i < 18; i++) b.box(-210 + (i % 6) * 104, 96 + Math.floor(i / 6) * 44, 0, 98, 42, 100, b.pick(CC)); });
      for (const d of [1, -1]) { for (const a of [-34, 34]) for (const e of [-34, 34]) b.bar([d * 430 + a, -330, -760 + e], [d * 430 + a, 286, -760 + e], 11, '#e2553f'); for (let y = -320, i = 0; y < 270; y += 62, i++) for (const e of [-34, 34]) { b.bar([d * 430 - 34, y + (i % 2 ? 62 : 0), -760 + e], [d * 430 + 34, y + (i % 2 ? 0 : 62), -760 + e], 5, i % 4 < 2 ? '#f4efe6' : '#e2553f'); b.bar([d * 430 + e, y, -794], [d * 430 + e, y + 62, -726], 5, '#e2553f'); } b.box(d * 430, -360, -760, 200, 60, 200, '#5a5664'); }
      // the yard's own gantry, straddling the stage behind the fight
      for (const s of [-1, 1]) { const x = s * (w / 2 + 92); for (const z of [-250, -190]) b.bar([x, -330, z], [x, 470, z], 18, '#d8a03a'); for (let y = -300; y < 440; y += 88) { b.bar([x, y, -250], [x, y + 88, -190], 7, '#b5822c'); } b.box(s * 520, 318, -226, 60, 12, 26, '#3a3644'); b.box(s * 520, 314, -226, 50, 5, 20, '#fff0c8', { e: 5 }); b.bar([s * 520, 330, -226], [s * 520, 440, -226], 5, '#3a3644'); }
      for (const z of [-250, -190]) scLattice(b, [-w / 2 - 100, 462, z], [w / 2 + 100, 462, z], 46, 9, '#d8a03a', 26);
    },
    parts: ({ w }) => [
      { build: b => { b.box(0, 8, 0, 76, 26, 84, '#3a3644'); for (const s of [-1, 1]) b.bar([s * 26, 8, 0], [s * 26, -196, 0], 3, '#2b2833'); b.box(0, -204, 0, 92, 10, 60, '#d8a03a'); b.box(0, -270, 0, 168, 64, 62, '#2f6f8f'); for (let i = 0; i < 12; i++) b.box(-76 + i * 14, -264, 31.5, 5, 52, 2, '#235569'); }, at: t => matPlace(SC.wave(t, 38) * w * 0.44, 446, -220, { rz: 0.05 * SC.wave(t, 5.1) }) },
      { build: b => { b.box(0, 0, 0, 170, 62, 60, '#d59a3a'); for (const s of [-1, 1]) b.bar([s * 60, 62, 0], [0, 520, 0], 4, '#2b2833'); }, at: t => { const k = (t / 46) % 1; return matPlace(-620 + 360 * SC.wave(t, 60), -100 + 180 * (0.5 + 0.5 * SC.wave(t, 23)) * (k < 2 ? 1 : 0), -1150, { ry: 0.2 * SC.wave(t, 17) }); } },
      // the hazard: two slewing tower cranes (craneState above): slewing cab and counterweight, boom, cables, hook, ball
      { build: b => { b.box(0, -16, 0, 92, 30, 92, '#3a3644'); b.box(34, 14, 40, 54, 56, 46, '#f0b53a'); b.box(36, 30, 64, 44, 28, 2, '#bfe6ff', { e: 0.7 }); scLattice(b, [0, 14, 0], [-250, 30, 0], 34, 8, '#d8483a', 8); b.box(-236, -44, 0, 76, 74, 74, '#4b4654'); b.bar([0, 14, 0], [0, 190, 0], 13, '#d8483a'); b.bar([0, 190, 0], [-236, 34, 0], 4, '#24222c'); },
        at: (t, f) => [1, -1].map(d => { const c = craneState(d, f.hazards ? f.mf : 0, f.BALL, t); return matPlace(c.mast[0], c.mast[1], c.mast[2], { ry: Math.atan2(-(c.tip[2] - c.mast[2]), c.tip[0] - c.mast[0]) }); }) },
      { build: b => { const n = 26, L = 870, P = (a, y, z) => [a * L, y * (1 - a * 0.6), z * (1 - a * 0.6)]; for (const [y, z] of [[-20, -20], [-20, 20], [20, 0]]) b.bar(P(0, y, z), P(1, y, z), 7, '#e2553f'); for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n, s = i % 2 ? 1 : -1, g = i % 6 < 3 ? '#e2553f' : '#f4efe6'; b.bar(P(a, -20, -20 * s), P(c, -20, 20 * s), 4, g); b.bar(P(a, 20, 0), P(c, -20, 20 * s), 4, g); b.bar(P(a, 20, 0), P(c, -20, -20 * s), 4, g); } },
        at: (t, f) => [1, -1].map(d => { const c = craneState(d, f.hazards ? f.mf : 0, f.BALL, t); const m = scSpan(c.mast, c.tip); for (let i = 0; i < 3; i++) m[i] /= 870; return m; }) },
      { build: b => scUnitBar(b, '#24222c'), at: (t, f) => [1, -1].flatMap(d => { const c = craneState(d, f.hazards ? f.mf : 0, f.BALL, t), top = [c.mast[0], c.mast[1] + 190, c.mast[2]], mid = [0, 1, 2].map(i => c.mast[i] + (c.tip[i] - c.mast[i]) * 0.55); return [scSpan(top, c.tip, 3.4), scSpan(top, mid, 3.4), scSpan(c.tip, c.ball, 5)]; }) },
      { build: b => { b.box(0, -10, 0, 26, 20, 22, '#f0b53a'); b.cyl(0, -6, 12, 8, 8, 4, 10, '#24222c', { rx: Math.PI / 2 }); }, at: (t, f) => [1, -1].map(d => { const c = craneState(d, f.hazards ? f.mf : 0, f.BALL, t); return matPlace(...c.tip); }) },
      { build: b => { b.ball(0, 0, 0, 28, '#4a4858', { n: 16, m: 11 }); b.at(0, 0, 0, {}, () => { b.ring(0, 0, 0, 27, 4, 9, 20, '#f0b53a', { e: 0.2 }); }); b.cyl(0, 24, 0, 8, 6, 10, 8, '#24222c'); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 1 - (i + 0.5) / 4.5, q = Math.sqrt(1 - y * y); b.at(Math.cos(a) * q * 26, y * 26, Math.sin(a) * q * 26, {}, () => b.ball(0, 0, 0, 5, '#77758a', { n: 6, m: 4 })); } },
        at: (t, f) => [1, -1].map(d => { const c = craneState(d, f.hazards ? f.mf : 0, f.BALL, t); return matPlace(...c.ball, { ry: t * 0.7 * d }); }) },
      { build: b => b.ball(0, 0, 0, 12, '#ff3b1e', { n: 8, e: 7 }), at: (t, f) => f.hazards ? [1, -1].flatMap(d => { const c = craneState(d, f.mf, f.BALL, t); return c.alarm && Math.sin(t * 14) > 0 ? [matPlace(c.tip[0], c.tip[1] + 20, c.tip[2]), matPlace(c.mast[0], c.mast[1] + 200, c.mast[2], { s: 1.6 })] : []; }) : null },
      { build: b => { for (let i = 0; i < 9; i++) { const a = b.range(0, 6.28), l = b.range(20, 90); b.bar([0, 0, 0], [Math.cos(a) * l, Math.sin(a) * l * 0.8 - 10, 6], 2, '#cfe8ff', { e: 7 }); } }, at: t => Math.sin(t * 0.9) > 0.2 && scHash(Math.floor(t * 24)) > 0.35 ? matPlace(-560, -170, -1000, { rz: Math.floor(t * 24) * 1.7, s: 0.5 + scHash(Math.floor(t * 24) + 4) }) : null }],
    deck(b, w, depth) {
      const zc = (SC.front + SC.back) / 2, d = SC.front - SC.back; b.box(0, -18, zc, w, 18, d, '#77737f', { top: '#8f8b96' }); const n = Math.round(w / 26); for (let i = 0; i < n; i++) b.quad([-w / 2 + i * w / n, -15, SC.front + 0.4], [-w / 2 + (i + 0.5) * w / n, -15, SC.front + 0.4], [-w / 2 + (i + 1) * w / n, -3, SC.front + 0.4], [-w / 2 + (i + 0.5) * w / n, -3, SC.front + 0.4], '#f0b53a', { e: 0.15 });
      for (let i = 1; i < 8; i++) b.box(-w / 2 + i * w / 8, 0.05, zc, 1.6, 0.3, d, '#5c5865'); for (let i = 0; i < 9; i++) for (const y of [-depth + 26, -44]) b.box(-w / 2 + (i + 0.5) * w / 9, y, SC.front - 8, 4, 4, 5, '#4a4652');
      b.box(0, -depth, zc, w - 8, depth - 18, d - 10, '#5a5664'); for (let i = 0; i < 9; i++) b.box(-w / 2 + (i + 0.5) * w / 9, -depth, SC.front - 7, 11, depth - 20, 8, '#6d6877');
      for (const x of [-0.4, -0.14, 0.14, 0.4]) for (const z of [-140, -20]) b.cyl(x * w, -360, z, 15, 15, 240, 8, '#4b4654'); for (const z of [-140, -20]) for (const s of [-1, 1]) b.bar([s * 0.4 * w, -340, z], [s * 0.14 * w, -140, z], 8, '#4b4654');
    },
    plat(b, w, q) { b.box(0, -4, -41, w, 4, 110, '#e0a83e', { top: '#eebc55' }); b.box(0, -12, -41, w, 3, 110, '#c08a2c'); for (const z of [13, -40, -95]) scLattice(b, [-w / 2, -6, z], [w / 2, -6, z], 8, 2.6, '#b07a22', 14); if (q.motion) for (const s of [-1, 1]) { b.bar([s * w * 0.42, 0, -90], [0, 190, -205], 3, '#24222c'); b.bar([0, 190, -205], [0, 470, -220], 4, '#24222c'); } },
    glows: () => [{ p: [-520, 312, -200], size: 300, col: '#ffcf8a', i: 0.8 }, { p: [520, 312, -200], size: 300, col: '#ffcf8a', i: 0.8 }, ...[[-1250, 798, -1500], [1330, 878, -1700], [260, 959, -2900]].map(p => ({ p, size: 130, col: '#ff4a3a', i: 0.9 }))],
    motes: r => Array.from({ length: 40 }, () => ({ p: [r.range(-60, 60) - 1450, r.range(60, 90), -1700], v: [r.range(24, 40), r.range(44, 60), 0], life: r.range(12, 18), ph: r.rnd(), size: r.range(120, 210), sway: 20, col: '#ff9a68', i: 0.02 })), moteGlow: true,
  },

  // Arena Shift: a packed night stadium whose floor props and lights follow the stage's current form.
  arena: {
    form: { base: ['#dfe9ff', 0], fire: ['#ff8a4a', 1], grass: ['#a8ff8a', 1], rock: ['#ffd9a0', 1], water: ['#7ad0ff', 1] },
    look(f) { const T = SCENES.arena.form[f.form] || SCENES.arena.form.base, c = linColor(T[0]), k = f.formK === undefined ? 1 : f.formK, w = f.warn ? 0.5 + 0.5 * Math.sin(f.time * 16) : 0, m = v => mixColor(mixColor('#ffffff', c, 0.75 * k), '#ff2a1e', w * 0.7).map(q => q * v);
      return { zenith: SC.glow('#0a1230', 1), mid: SC.glow('#142250', 1), horizon: SC.glow('#2b3c7a', 1), below: SC.glow('#141c38', 1), sun: [-0.4, 0.8, 0.44], sunCol: m(1.75), ambTop: m(0.34), ambBot: SC.glow('#4c5fae', 0.4), fog: 0.00013, stars: 0.4, exposure: 0.92, tint: mixColor(c, '#ff2a1e', w), tintBeams: true, bloom: 0.95, glowFrom: 0.8, heat: f.formLift ? f.formLift.fire * 0.9 : 0, grade: { lift: [0.02, 0, 0.1], gain: [1.04, 1, 1.02], con: 1.1, sat: 1.12 }, lamps: [{ p: [0, 220, -980], c: c.map(v => v * (0.8 + f.excite * 2)) }] }; },
    build(b) {
      b.cyl(0, -330, -560, 1500, 1500, 20, 40, '#2f6f4a', { top: '#2f6a49' }); for (let i = 0; i < 8; i++) b.box(-1050 + i * 300, -309.6, -560, 150, 0.6, 1500, '#357553'); b.ring(0, 0, 0, 1, 0.1, 0.1, 3, '#ffffff');
      const crowd = ['#e2574c', '#4c9be2', '#f2c14e', '#f1efe6', '#6ab56f', '#a474c9', '#e88b4a'], skin = ['#e8b48c', '#b97a56', '#f0c8a4', '#7d4f38'];
      for (let t = 0; t < 15; t++) { const r = 1240 + t * 74, y = -240 + t * 50 + (t > 7 ? 70 : 0), n = 60;
        for (let i = 0; i < n; i++) { const a0 = Math.PI * (0.02 + 0.96 * i / n), a1 = Math.PI * (0.02 + 0.96 * (i + 1) / n), am = (a0 + a1) / 2, P = (a, q, yy) => [Math.cos(a) * q * 1.12, yy, -430 - Math.sin(a) * q], col = t > 7 ? '#37406e' : '#3f4a7c';
          b.quad(P(a0, r, y), P(a1, r, y), P(a1, r + 74, y), P(a0, r + 74, y), col, {}, 'up'); b.quad(P(a0, r, y - 50 - (t === 8 ? 70 : 0)), P(a1, r, y - 50 - (t === 8 ? 70 : 0)), P(a1, r, y), P(a0, r, y), t === 8 || t === 0 ? '#3f4f9c' : '#232a4e', { e: t === 8 || t === 0 ? 0.35 : 0 });
          for (let s = 0; s < 3; s++) if (b.rnd() < 0.86) { const a = a0 + (a1 - a0) * (s + 0.5) / 3, p = P(a, r + 36, y), ph = b.rnd(); scFan(b, p[0], y, p[2], 20, 30, 12, mixColor(b.pick(crowd), '#141c44', 0.78), ph); scFan(b, p[0], y + 31, p[2], 12, 13, 12, mixColor(b.pick(skin), '#141c44', 0.74), ph); } } }
      for (const [x, z] of [[-1500, -1500], [1500, -1500], [-620, -2250], [620, -2250]]) { for (const s of [-1, 1]) b.bar([x + s * 34, -300, z], [x + s * 14, 1060, z], 15, '#46507f'); for (let y = -200; y < 1000; y += 120) b.bar([x - 28, y, z], [x + 26, y + 110, z], 7, '#46507f'); b.box(x, 1050, z, 300, 150, 24, '#353d66'); for (let i = 0; i < 15; i++) b.cyl(x - 116 + (i % 5) * 58, 1078 + Math.floor(i / 5) * 46, z + 12, 19, 19, 8, 9, '#ffffff', { rx: Math.PI / 2, e: 5 }); }
      b.box(0, 440, -2050, 900, 420, 70, '#262d50'); for (const s of [-1, 1]) b.bar([s * 330, 0, -2050], [s * 330, 460, -2050], 26, '#262d50');
      b.quad([-420, 470, -2013], [420, 470, -2013], [420, 830, -2013], [-420, 830, -2013], '#ffffff', { e: 1.25, k: ANIM.screen }, [0, 640, -2100]);
    },
    parts() { const up = (name, y) => (t, f) => { const k = f.formLift ? f.formLift[name] || 0 : 0; return k > 0.01 ? matPlace(0, y - (1 - k) * 420, 0) : null; };
      return [
        { add: true, build: b => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, c = (i + 1) / 6 * 6.283; b.quad([Math.cos(a) * 3, 0, Math.sin(a) * 3], [Math.cos(c) * 3, 0, Math.sin(c) * 3], [Math.cos(c) * 12, 2600, Math.sin(c) * 12], [Math.cos(a) * 12, 2600, Math.sin(a) * 12], '#ffffff', { e: 0.55 }); } }, at: (t, f) => Array.from({ length: 8 }, (_, i) => { const s = i % 2 ? 1 : -1; return matPlace(s * (520 + (i >> 1) * 260), -300, -1500 - (i >> 1) * 90, { rz: -s * (0.28 + 0.34 * Math.sin(t * (0.6 + f.excite) + i * 0.9)), rx: 0.2 * Math.sin(t * 0.43 + i) }); }) },
        { build: b => { for (let i = 0; i < 4; i++) { const a = i * 0.785; b.tri([-Math.cos(a) * 26, -Math.sin(a) * 26, 0], [Math.cos(a) * 26, Math.sin(a) * 26, 0], [Math.sin(a) * 4, -Math.cos(a) * 4, 1], '#ffffff', { e: 9 }); b.tri([-Math.cos(a) * 26, -Math.sin(a) * 26, 0], [Math.cos(a) * 26, Math.sin(a) * 26, 0], [-Math.sin(a) * 4, Math.cos(a) * 4, 1], '#ffffff', { e: 9 }); } }, at: (t, f) => Array.from({ length: 6 + Math.round(f.excite * 26) }, (_, i) => { const n = Math.floor(t * 9 + i * 0.37) * 31 + i * 7, a = Math.PI * (0.06 + 0.88 * scHash(n)), q = Math.floor(scHash(n + 3) * 15), R = 1276 + q * 74; return matPlace(Math.cos(a) * R * 1.12, -200 + q * 50 + (q > 7 ? 70 : 0), -424 - Math.sin(a) * R, { s: 0.6 + scHash(n + 8) }); }) },
        { add: true, build: b => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, c = (i + 1) / 8 * 6.283; b.tri([Math.cos(a) * 16, 0, Math.sin(a) * 16], [Math.cos(c) * 16, 0, Math.sin(c) * 16], [0, 1, 0], '#ffffff', { e: 1.2 }); } }, at: (t, f) => f.warn ? Array.from({ length: 10 }, (_, i) => matPlace(-1000 + i * 222, -312, -260 - (i % 2) * 90, { s: [1.5, 380 + 160 * Math.sin(t * 23 + i * 2), 1.5] })) : null },
        { build: b => { for (let i = 0; i < 13; i++) { const x = -900 + i * 150 + b.range(-30, 30), z = b.range(-900, -330), h = b.range(120, 330); b.cyl(x, -320, z, 70, 22, h, 6, '#3a2830', { ry: i }); b.cyl(x, -320 + h, z, 20, 13, 7, 6, '#ff7a2a', { e: 4, k: ANIM.flicker, a: b.rnd() }); b.box(x + 14, -320, z + 40, 8, h * 0.7, 8, '#ff6a1a', { e: 3, rz: 0.12, k: ANIM.flicker, a: b.rnd() }); } b.cyl(0, -309, -560, 1150, 1150, 3, 30, '#ff5a1a', { e: 0.8, k: ANIM.flicker, a: 0.2 }); }, at: up('fire', 0) },
        { build: b => { for (let i = 0; i < 26; i++) scTree(b, b.range(-1050, 1050), -318, b.range(-1050, -340), b.range(170, 330), '#5c4334', b.pick(['#4f9c4a', '#6fb556', '#3f8b50']), '#2c6a3c'); }, at: up('grass', 0) },
        { build: b => { for (let i = 0; i < 24; i++) b.ball(b.range(-1000, 1000), -290, b.range(-1000, -330), b.range(60, 170), b.pick(['#9a7f64', '#846c58', '#b0937a']), { n: 7, jit: 0.45, sy: 1.25 }); }, at: up('rock', 0) },
        { build: b => { b.field(-1150, 1150, -1300, 20, 1, 1, () => -296, () => '#2f86b8', { k: ANIM.water }); for (let i = 0; i < 12; i++) b.cyl(b.range(-950, 950), -297, b.range(-950, -350), 46, 46, 4, 9, '#5fae5a'); }, at: up('water', 0) }]; },
    deck(b, w, depth) { const zc = (SC.front + SC.back) / 2, d = SC.front - SC.back; b.box(0, -18, zc, w, 18, d, '#5b659c', { top: '#7f8bc4' }); b.box(0, 0.05, zc, 170, 0.4, 118, '#e8ecff', { e: 0.15 }); b.box(0, 0.3, zc, 158, 0.4, 106, '#7f8bc4'); for (const s of [-1, 1]) { b.box(s * w * 0.42, 0.05, zc, 6, 0.4, d - 24, '#e8ecff', { e: 0.15 }); b.box(s * w * 0.49, 0.05, zc, w * 0.02, 0.4, d, s < 0 ? '#33ccff' : '#ff5a5a', { e: 0.7 }); }
      b.box(0, -24, zc, w - 10, 6, d - 8, '#8fb4ff', { e: 1.5 }); b.box(0, -depth, zc, w - 6, depth - 24, d - 6, '#3a4274'); for (let i = 0; i < 12; i++) b.box(-w / 2 + (i + 0.5) * w / 12, -depth + 14, SC.front - 3.4, w / 12 - 12, depth - 50, 2, i % 2 ? '#46508a' : '#404a82'); b.box(0, -330, zc - 10, w * 0.7, 210, d * 0.8, '#2d345e', { taper: 1.3 }); },
    plat(b, w, q, i) { const c = { fire: '#c8553a', grass: '#5a9e48', rock: '#a08468', water: '#3f94c4' }; const F = q.form && c[q.form] || '#6b77b4'; b.box(0, -12, -41, w, 12, 110, F, { top: mixColor(F, '#ffffff', 0.25) }); b.box(0, -15, -41, w - 10, 3, 102, '#dfe9ff', { e: 0.9 }); b.box(0, -24, -41, w * 0.4, 9, 50, '#3a4274', { taper: 1.3 }); },
    shafts: b => { for (const [x, z, tx] of [[-1500, -1500, -300], [1500, -1500, 300], [-620, -2250, 120], [620, -2250, -120]]) for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, c = (i + 1) / 14 * 6.283, r = 330; b.tri([x, 1125, z], [tx + Math.cos(a) * r, -320, -520 + Math.sin(a) * r], [tx + Math.cos(c) * r, -320, -520 + Math.sin(c) * r], '#ffffff', { e: 0.014 }); } },
    glows: () => [[-1500, -1480], [1500, -1480], [-620, -2230], [620, -2230]].map(([x, z]) => ({ p: [x, 1125, z], size: 900, col: '#cfdcff', i: 0.75 })),
    motes: r => Array.from({ length: 70 }, () => ({ p: [r.range(-1200, 1200), r.range(200, 900), r.range(-1300, 20)], v: [0, -46, 0], life: r.range(10, 18), ph: r.rnd(), size: r.range(5, 8), sway: 20, col: r.pick(['#33ccff', '#ff5a5a', '#ffd23f', '#ffffff']) })),
  },

  // Fountain Steps: moonlit water gardens. The side platforms ride on columns of water.
  fountain: {
    look: () => ({ zenith: linColor('#0a1236'), mid: linColor('#23327a'), horizon: linColor('#6a6fc4'), below: linColor('#1c2a55'), sun: [-0.30, 0.42, -0.86], sunCol: SC.glow('#c9d9ff', 1.8), ambTop: SC.glow('#8ea4ea', 0.6), ambBot: SC.glow('#7f6fd8', 0.38), fog: 0.00015, stars: 0.9, clouds: 0.36, exposure: 0.84, disc3: [-0.22, 0.235, -1], disc: 0.9945, discGain: 0.6, rays: 0.12, bloom: 0.75, glowFrom: 0.9, caustic: 0.9, grade: { lift: [0.03, 0, 0.14], gain: [0.98, 1, 1.08], con: 1.08, sat: 1.08 }, lamps: [{ p: [-430, 60, -260], c: SC.glow('#ffc27a', 1.7) }, { p: [430, 60, -260], c: SC.glow('#ffc27a', 1.7) }, { p: [0, 120, -620], c: SC.glow('#8fd0ff', 1.8) }] }),
    water: { y: -230, mirror: true, build: b => b.field(-6000, 6000, -8000, 340, 1, 1, () => -230, () => '#16264f', { k: ANIM.water }) },
    build(b) {
      const m = '#c9d0e6', m2 = '#a9b3d3';
      for (let i = 0; i < 13; i++) { const a = Math.PI * (0.03 + 0.94 * i / 12), a1 = Math.PI * (0.03 + 0.94 * (i + 1) / 12), R = 1000, x = Math.cos(a) * R * 1.2, z = -420 - Math.sin(a) * R; scPillar(b, x, -236, z, 26, 380, m, 0);
        if (i < 12) { const x1 = Math.cos(a1) * R * 1.2, z1 = -420 - Math.sin(a1) * R, L = Math.hypot(x1 - x, z1 - z); b.at((x + x1) / 2, 176, (z + z1) / 2, { ry: -Math.atan2(z1 - z, x1 - x) }, () => { b.ring(0, 0, 0, L / 2 - 14, 28, 44, 10, m2, { from: 0, to: Math.PI }); b.box(0, L / 2 - 6, 0, L + 40, 34, 62, m); b.box(0, L / 2 + 28, 0, L + 52, 10, 74, m2); }); } }
      b.cyl(0, -250, -640, 330, 320, 46, 28, m2, { top: '#dfe5f5' }); b.cyl(0, -204, -640, 270, 262, 6, 28, '#4f86c8', { e: 0.35 }); b.cyl(0, -204, -640, 40, 30, 150, 10, m); b.cyl(0, -60, -640, 40, 170, 40, 22, m, { top: '#5f9adf' }); b.cyl(0, -20, -640, 26, 20, 110, 10, m); b.cyl(0, 86, -640, 22, 92, 28, 18, m, { top: '#6fa8ea' }); b.cyl(0, 114, -640, 14, 8, 50, 8, m);
      for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) b.cyl(s * 430, -236 + i * 34, -260 - i * 6, 84 - i * 11, 82 - i * 11, 34, 16, i % 2 ? m2 : m); b.cyl(s * 430, -66, -284, 9, 7, 92, 7, '#3a4478'); b.box(s * 430, 26, -284, 34, 44, 34, '#ffce8a', { e: 2.6, taper: 1.2, k: ANIM.flicker, a: 0.2 }); b.cyl(s * 430, 70, -284, 32, 0, 24, 4, '#3a4478'); }
      for (let i = 0; i < 44; i++) { const x = (i % 2 ? 1 : -1) * b.range(350, 2600), z = b.range(-3200, -1600), h = b.range(260, 620); b.cyl(x, -240, z, h * 0.12, 0, h, 7, b.pick(['#1f3a4f', '#24425a', '#1a3148'])); }
      scPeaks(b, 9, -5600, -4600, 4600, -260, 600, 1300, '#33457f', null);
      for (let i = 0; i < 34; i++) { const x = b.range(-1100, 1100), z = b.range(-1100, -240); if (Math.hypot(x, z + 640) < 380 || Math.abs(Math.abs(x) - 430) < 110) continue; b.cyl(x, -229.5, z, b.range(20, 40), 26, 2, 9, '#2f6b62'); if (i % 3 === 0) { b.cyl(x, -228, z, 5, 15, 13, 6, '#f3b7d6', { e: 0.35 }); } }
    },
    parts: () => [{ add: true, build: b => b.tri([0, 0, 0], [-900, 5, 0], [-900, -5, 0], '#dfe8ff', { e: 2 }), at: t => { const k = (t % 7) / 0.9, n = Math.floor(t / 7); return k < 1 ? matPlace(-1800 + scHash(n) * 2600 + k * 2600, 2300 - scHash(n + 5) * 500 - k * 900, -5200, { rz: -0.33 }) : null; } }, { build: b => { b.box(0, 0, 0, 24, 30, 24, '#ffb765', { e: 2.4, taper: 1.25 }); b.box(0, -3, 0, 20, 3, 20, '#7a4a3a'); }, at: t => Array.from({ length: 16 }, (_, i) => { const k = (t * 0.012 + i * 0.137) % 1; return matPlace(-1200 + (i * 397) % 2400 + Math.sin(t * 0.3 + i) * 30, -190 + k * 1050, -900 - (i * 211) % 1300, { ry: t * 0.2 + i, s: 0.9 * Math.min(1, k * 12) }); }) },
      { build: b => { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; b.box(Math.cos(a) * 18, -1, Math.sin(a) * 11, 9, 1, 6, i % 3 ? '#79a9e2' : '#8fbdf0', { e: 0.22 }); } b.cyl(0, -1, 0, 17, 17, 1, 11, '#6c9ad8', { e: 0.2 }); }, at: (t, f) => f.platforms.filter(q => q.motion).map(q => { const y = 612 - q.y - 22; return matPlace(q.x + q.w / 2 - 800, y, -41, { ry: t * 2, s: [1.1 + 0.05 * Math.sin(t * 9), Math.max(1, y), 1.1] }); }) }],
    deck(b, w, depth) { const zc = (SC.front + SC.back) / 2, d = SC.front - SC.back; b.box(0, -14, zc, w, 14, d, '#cdd4ea', { top: '#e3e8f6' }); const n = 11; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) if ((i + k) % 2) b.box(-w / 2 + (i + 0.5) * w / n, 0.05, SC.back + 31 + k * 61, w / n - 3, 0.3, 57, '#aab5d8');
      b.box(0, -24, zc, w - 16, 10, d - 10, '#a3add0'); b.box(0, -depth, zc, w - 8, depth - 24, d - 8, '#8f9ac4'); for (let i = 0; i < 9; i++) { const x = -w / 2 + (i + 0.5) * w / 9; b.box(x, -depth + 6, SC.front - 5, w / 9 - 16, depth - 40, 3, '#a7b2d8'); b.cyl(x, -depth + 34, SC.front - 1, 13, 13, 3, 12, '#7f8bbc', { rx: Math.PI / 2 }); }
      for (let i = 0; i < 3; i++) b.box(0, -depth - 34 * (i + 1), zc, w + 40 + i * 70, 34, d + 20 + i * 26, i % 2 ? '#9aa5cd' : '#b4bddd'); },
    plat(b, w, q) { b.box(0, -12, -41, w, 12, 110, '#cdd4ea', { top: '#eaeefa' }); b.box(0, -22, -41, w * 0.72, 10, 78, '#8f9ac4', { taper: 1.25 }); if (!q.motion) { b.cyl(0, -40, -41, 8, 26, 20, 10, '#a3add0'); b.ball(0, -44, -41, 7, '#ffce8a', { n: 7, e: 2 }); } },
    glows: () => [{ p: [-430, 48, -264], size: 330, col: '#ffbf78', i: 0.75 }, { p: [430, 48, -264], size: 330, col: '#ffbf78', i: 0.75 }, { p: [0, 60, -600], size: 520, col: '#7fbaff', i: 0.35 }, { p: [-1900, 2660, -5450], size: 2600, col: '#a9c0ff', i: 0.22 }],
    motes: r => { const L = []; for (let i = 0; i < 150; i++) { const a = i / 150 * 6.283 * 7, v = i % 3 === 0 ? [70, 250] : i % 3 === 1 ? [96, 150] : [150, 60], y = i % 3 === 0 ? 160 : i % 3 === 1 ? 110 : -24; L.push({ p: [Math.cos(a) * (i % 3 === 2 ? 160 : i % 3 === 1 ? 80 : 4), y, -640 + Math.sin(a) * (i % 3 === 2 ? 160 : i % 3 === 1 ? 80 : 4)], v: [Math.cos(a) * v[0] * 0.5, v[1], Math.sin(a) * v[0] * 0.5], g: 300, life: i % 3 === 0 ? 2.3 : 1.7, ph: r.rnd(), size: r.range(7, 13), col: '#a8d4ff', i: 0.9 }); }
      for (let i = 0; i < 40; i++) L.push({ p: [r.range(-900, 900), r.range(-200, 200), r.range(-800, 30)], v: [6, 6, 0], life: r.range(6, 12), ph: r.rnd(), size: r.range(5, 8), sway: 26, col: '#d8ff9a', i: 0.8 }); return L; }, moteGlow: true,
  },
  // Train Top: three cars of a night express on a viaduct over the bay. Everything beside the train rushes left at TRAIN_V (the track hazard's 20 units an update).
  traintop: {
    look: f => { const k = ((f.time * TRAIN_V) % 2400) / 2400, x = 1200 - k * 2400; return { zenith: linColor('#0d1238'), mid: linColor('#3a1f6e'), horizon: linColor('#e0457f'), below: linColor('#1a1840'), sun: [-0.42, 0.5, 0.42], sunCol: SC.glow('#b9c6ff', 1.55), ambTop: SC.glow('#6a74d8', 0.62), ambBot: SC.glow('#d0508f', 0.4), fog: 0.00012, stars: 0.7, clouds: 0.34, exposure: 0.95, disc3: [-0.26, 0.2, -1], disc: 0.9925, discGain: 1.25, bands: 14, rays: 0.12, bloom: 0.8, glowFrom: 0.9, grade: { lift: [0.03, 0, 0.12], gain: [1.05, 0.98, 1.04], con: 1.07, sat: 1.1 },
      lamps: [{ p: [x, 250, -250], c: SC.glow('#ffc98a', 2.4 * Math.sin(Math.PI * k)) }, { p: [660, -90, 60], c: SC.glow('#fff2c4', 1.6) }] }; },
    water: { y: -560, mirror: true, build: b => b.field(-7000, 7000, -9000, 320, 1, 1, () => -560, () => '#1c2454', { k: ANIM.water }) },
    build(b) {
      scPeaks(b, 9, -6600, -5200, 5200, -580, 500, 1200, '#2c2a5e', null);
      const zc = (SC.front + SC.back) / 2; b.box(0, -276, zc, 5200, 42, 290, '#3b3a5c', { top: '#4a4870' }); b.box(0, -300, zc, 5200, 26, 230, '#2e2d4c');   // the viaduct
      for (const z of [-34, -122]) b.box(0, -234, z, 5200, 3, 7, '#c9d2ec', { e: 0.12 });
      for (const z of [44, -200]) { b.box(0, -236, z, 5200, 14, 8, '#57557e'); b.box(0, -224, z, 5200, 2, 3, '#ff5f9a', { e: 1.1 }); }
    },
    // One car, its roof at y = 0. i = the body's index in the platform list: 0 the lounge car, 1 the freight car, 2 the engine; wider than any car = the track.
    deck(b, w, depth, i) {
      const zc = (SC.front + SC.back) / 2, d = SC.front - SC.back; if (w > 1200) { b.box(0, -3, zc, w, 3, d + 40, '#4a4870'); return; }
      const base = i === 1 ? '#8a3a52' : i === 2 ? '#8f8cba' : '#2f3f8f', dark = i === 1 ? '#5d2740' : i === 2 ? '#5f5c8c' : '#212c68', trim = i === 1 ? '#ffb35c' : '#ff5f9a';
      b.box(0, -14, zc, w, 14, d, dark, { top: i === 2 ? '#a3a0cc' : i === 1 ? '#a35468' : '#5566b8' });   // the roof the fight stands on
      for (let k = 0; k < Math.round(w / 60); k++) b.box(-w / 2 + (k + 0.5) * w / Math.round(w / 60), 0.05, zc, 2, 0.5, d - 24, dark);
      b.box(0, 0.05, SC.front - 5, w - 16, 0.5, 3, trim, { e: 1.3 });
      b.box(0, -176, zc, w - 10, 162, d - 12, base); b.box(0, -182, zc, w - 22, 8, d - 30, '#1a1a30'); b.box(0, -58, SC.front - 5.5, w - 10, 4, 2, trim, { e: 0.9 });
      const f = SC.front - 5, n = Math.max(3, Math.round(w / 66));
      if (i === 1) for (let k = 0; k < n; k++) { const x = -w / 2 + 24 + (k + 0.5) * (w - 48) / n; b.box(x, -168, f, (w - 48) / n - 8, 100, 3, mixColor(base, '#000000', k % 2 ? 0.1 : 0.22)); b.bar([x - 22, -164, f + 3], [x + 22, -72, f + 3], 4, '#c26a7c'); }   // freight doors
      else for (let k = 0; k < n; k++) { const x = -w / 2 + 30 + (k + 0.5) * (w - (i === 2 ? 150 : 60)) / n, ww = (w - (i === 2 ? 150 : 60)) / n - 12; b.box(x, -124, f, ww + 6, 52, 2, dark); b.box(x, -121, f + 1.5, ww, 46, 2, b.rnd() < 0.82 ? '#ffc870' : '#6f78c0', { e: 0.8 }); if (b.rnd() < 0.6) { b.box(x + b.range(-8, 8), -121, f + 3, 13, 22, 1, '#3a2a4a'); b.ball(x + b.range(-3, 3), -93, f + 3, 6, '#3a2a4a', { n: 6 }); } }   // lit windows, passengers
      if (i === 2) { b.slab([[w / 2 - 6, -14], [w / 2 + 34, -96], [w / 2 + 40, -176], [w / 2 - 6, -176]], SC.back + 10, SC.front - 8, '#8f8cba', { side: '#7673a2' }); b.slab([[w / 2 - 80, -34], [w / 2 - 14, -34], [w / 2 + 14, -92], [w / 2 - 80, -92]], SC.front - 7, SC.front - 4, '#8fe9ff', { e: 0.8 }); b.box(w / 2 + 32, -132, SC.front - 34, 12, 15, 26, '#fff6d0', { e: 5 }); b.box(w / 2 + 32, -132, SC.back + 40, 12, 15, 26, '#fff6d0', { e: 5 }); }
      if (i === 1) b.box(-w / 2 + 3, -70, SC.front - 20, 5, 10, 12, '#ff3b3b', { e: 4 }); b.bar([w / 2 - 8, -166, zc], [w / 2 + 34, -166, zc], 9, '#15152a'); if (i !== 1) b.bar([-w / 2 + 8, -166, zc], [-w / 2 - 34, -166, zc], 9, '#15152a');
      for (const x of [-w / 2 + 62, w / 2 - 62]) { b.box(x, -204, zc, 96, 26, d - 60, '#24243f'); for (const e of [-28, 28]) for (const z of [-34, -122]) { b.cyl(x + e, -212, z + 6, 20, 20, 10, 12, '#6d6f92', { rx: Math.PI / 2 }); b.cyl(x + e, -212, z + 13, 8, 8, 5, 8, '#c9d2ec', { rx: Math.PI / 2 }); } }
    },
    plat(b, w) { b.box(0, -12, -41, w, 12, 110, '#2f3f8f', { top: '#5566b8' }); b.box(0, -15, -41, w - 12, 3, 100, '#ff5f9a', { e: 1.2 }); },
    parts: () => [
      { build: b => { for (let i = 0; i < 88; i++) b.box(-2610 + i * 60, -238, -78, 26, 5, 176, i % 4 ? '#2b2a47' : '#3a3860'); }, at: t => matPlace(-((t * TRAIN_V) % 240), 0, 0) },   // sleepers
      { build: b => { b.box(0, -240, -226, 22, 520, 22, '#4b4a74'); b.bar([0, 268, -226], [0, 268, -60], 8, '#4b4a74'); b.box(0, 254, -120, 44, 8, 14, '#ffd9a0', { e: 4.5 }); b.bar([0, 200, -226], [0, 262, -130], 5, '#4b4a74'); }, at: t => [0, 1, 2].map(i => matPlace(1800 - (t * TRAIN_V + i * 1200) % 3600, 0, 0)) },   // lamp poles
      { build: b => { b.bar([-2600, 246, -170], [2600, 246, -170], 2.4, '#15152a'); b.bar([-2600, 214, -170], [2600, 214, -170], 2, '#15152a'); }, at: () => matPlace(0, 0, 0) },
      ...[[-900, 7, 0.32, 0.55, '#231f52', 1], [-1700, 9, 0.13, 1, '#2a2560', 2], [-3000, 12, 0.05, 1.7, '#342b70', 3]].map(([z, n, sp, s, col, sd]) => ({   // three rows of city, slower the further away
        build: b => { const L = 3600 * s; for (let c = 0; c < 2; c++) { let h0 = sd * 977; const r = (a, e) => { h0++; return a + scHash(h0) * (e - a); }; for (let i = 0; i < n * 2; i++) { const x = c * L + (i + r(0.1, 0.9)) * L / (n * 2), w = r(90, 210) * s, h = r(220, 760) * s, dd = 110 * s; b.box(x, -560, z, w, h, dd, col, { top: mixColor(col, '#ff5f9a', 0.25) }); if (r(0, 1) < 0.35) { b.box(x, -560 + h, z, 4 * s, 90 * s, 4 * s, col); b.ball(x, -560 + h + 92 * s, z, 6 * s, '#ff5a6a', { n: 5, e: 3 }); }
          const cols = Math.max(2, Math.round(w / (30 * s))), rows = Math.round(h / (52 * s)); for (let u = 0; u < cols; u++) for (let v = 1; v < rows; v++) if (r(0, 1) < 0.34) b.quad([x - w / 2 + (u + 0.25) * w / cols, -560 + v * 52 * s, z + dd / 2 + 1], [x - w / 2 + (u + 0.75) * w / cols, -560 + v * 52 * s, z + dd / 2 + 1], [x - w / 2 + (u + 0.75) * w / cols, -560 + v * 52 * s + 20 * s, z + dd / 2 + 1], [x - w / 2 + (u + 0.25) * w / cols, -560 + v * 52 * s + 20 * s, z + dd / 2 + 1], ['#ffd08a', '#8fe9ff', '#ff8fc0'][Math.floor(r(0, 2.99))], { e: 1.3 });
          if (sd < 3 && r(0, 1) < 0.3) b.box(x, -560 + h * 0.62, z + dd / 2 + 3, w * 0.62, 70 * s, 4, ['#ff3f86', '#2de2ff', '#ffd23f'][Math.floor(r(0, 2.99))], { e: 1.5 }); } } },
        at: t => matPlace(-3600 * s - (t * TRAIN_V * sp) % (3600 * s) + 1800 * s, 0, 0) })),
      { add: true, build: b => b.box(0, 0, 0, 260, 1.6, 1.6, '#9fc4ff', { e: 0.5 }), at: t => Array.from({ length: 26 }, (_, i) => matPlace(1500 - (t * (1500 + scHash(i) * 1600) + scHash(i + 40) * 3000) % 3000, -210 + scHash(i + 80) * 560, -190 - scHash(i + 120) * 420)) },   // rushing air
    ],
    motes: r => Array.from({ length: 46 }, () => ({ p: [r.range(-400, 1500), r.range(-220, 60), r.range(-160, 40)], v: [-760, 40, 0], life: r.range(1.2, 2.4), ph: r.rnd(), size: r.range(2, 4), sway: 8, col: '#ffb36a', i: 0.9 })), moteGlow: true,
  },
  // Lava Temple (M2-STG-09): a basalt altar in the throat of a volcano, stepped temples on the far shore. The lava lake lies deep below and, with hazards on, climbs exactly as high as the sim says (lavaLevel).
  lavatemple: {
    look: f => { const up = f.hazards ? Math.max(0, 1 + Math.min(0, lavaLevel(f.mf)) / 640) : 0; return { zenith: linColor('#150a1c'), mid: linColor('#4a1230'), horizon: mixColor('#e2491f', '#ff8a2e', up), below: linColor('#8a2410'), sun: [0.35, 0.62, 0.5], sunCol: SC.glow('#ffc49a', 1.25), ambTop: SC.glow('#7a5fb0', 0.5), ambBot: SC.glow('#ff6a2a', 0.75 + up * 0.7), fog: 0.00016, stars: 0.35, clouds: 0.5, exposure: 0.98, disc3: [-0.1, 0.05, -1], disc: 2, bloom: 0.95, glowFrom: 0.8, heat: 0.45 + up * 0.75, grade: { lift: [0.05, 0, 0.07], gain: [1.08, 0.98, 0.92], con: 1.07, sat: 1.1 } }; },
    build(b) {
      for (let i = 0; i < 26; i++) { const a = Math.PI * (0.03 + 0.94 * i / 25), R = b.range(3300, 3900), h = b.range(900, 2100); b.cyl(Math.cos(a) * R, -700, -Math.sin(a) * R - 500, b.range(620, 900), b.range(160, 380), h, 7, b.pick(['#3a1f2e', '#452433', '#2f1a28']), { ry: i }); }   // the crater wall
      const temple = (x, z, s, col) => b.at(x, -640, z, { s }, () => { for (let k = 0; k < 6; k++) { b.box(0, k * 90, 0, 620 - k * 92, 90, 460 - k * 66, mixColor(col, '#000000', k % 2 ? 0.16 : 0)); b.box(0, k * 90 + 70, (460 - k * 66) / 2 + 1, 560 - k * 92, 7, 3, '#ff8a2e', { e: 1.4 }); } b.box(0, 0, 240, 130, 520, 60, '#5a3440', { taper: 0.9, rx: -0.42 }); b.box(0, 540, 0, 120, 100, 90, col); b.box(0, 560, 46, 44, 62, 4, '#ffb52e', { e: 2.4 }); b.box(0, 640, 0, 150, 24, 120, '#6b3f49'); });
      temple(-1150, -1500, 1.15, '#54303c'); temple(1250, -1750, 1.35, '#4a2b3a'); temple(60, -2700, 1.9, '#3f2434');
      for (const [x, z, h] of [[-640, -620, 700], [-820, -480, 560], [700, -640, 760], [880, -460, 520], [-300, -1100, 480], [360, -1200, 520]]) { b.cyl(x, -640, z, 62, 40, h, 6, '#3d2230', { ry: x }); b.cyl(x, -640 + h, z, 46, 34, 40, 6, '#5a3440'); b.ball(x, -640 + h + 62, z, 26, '#ffb35c', { n: 6, jit: 0.4, e: 3.2 }); }   // fire bowls on stone needles
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b.bar([s * (560 + i * 52), 520 - Math.pow((i - 4) / 4, 2) * -70, -700], [s * (560 + (i + 1) * 52), 520 - Math.pow((i - 3) / 4, 2) * -70, -700], 10, '#2a1a26');   // chains
    },
    deck(b, w, depth) {
      const zc = (SC.front + SC.back) / 2, d = SC.front - SC.back, n = Math.round(w / 86); for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) b.box(-w / 2 + (i + 0.5) * w / n, -22, SC.back + d * (k + 0.5) / 2, w / n - 2, 22 - b.range(0, 0.8), d / 2 - 2, mixColor('#6d5563', '#4d3a48', b.rnd()));
      b.box(0, 0.05, SC.front - 8, w - 26, 0.6, 5, '#ffb52e', { e: 0.9 }); for (let i = 0; i < 7; i++) { const x = (i - 3) * w / 7.6; b.box(x, -78, SC.front + 0.5, 34, 34, 2, '#3a2733'); b.box(x, -72, SC.front + 2, 22, 5, 2, '#ff7a24', { e: 2 }); b.box(x, -60, SC.front + 2, 5, 12, 2, '#ff7a24', { e: 2 }); b.box(x + (i % 2 ? 8 : -8), -60, SC.front + 2, 4, 8, 2, '#ff7a24', { e: 2 }); }   // carved signs that glow
      b.box(0, -depth, zc, w, depth - 22, d - 6, '#543f4d'); let y = -depth; [0.92, 0.8, 0.66, 0.6, 0.7].forEach((k, i) => { b.box(0, y - 104, zc - 6, w * k, 104, d - 14 - i * 6, i % 2 ? '#3f2b39' : '#493343'); b.box(0, y - 8, SC.front - 9 - i * 3, w * k - 14, 4, 3, '#ff7a24', { e: 0.8 }); y -= 104; });
    },
    plat(b, w, q, i) {
      b.box(0, -14, (SC.front + SC.soft) / 2, w, 14, SC.front - SC.soft, '#6d5563', { top: '#8a6f7e' }); b.box(0, -14, SC.front + 0.6, w - 10, 4, 1.4, '#ffb52e', { e: 0.8 }); b.box(0, -24, (SC.front + SC.soft) / 2, w - 34, 10, 84, '#4d3a48');
      if (i === 1 || i === 2) { b.box(0, -34, -30, 52, 12, 52, '#5f4856'); for (let k = 0; k < 4; k++) b.box(b.range(-1.5, 1.5), -138 + k * 26, -30, 32 - (k % 2) * 3, 25, 38, k % 2 ? '#7a6070' : '#6a5262'); b.box(0, -150, -30, 54, 12, 56, '#5f4856'); b.box(0, -96, -10.4, 12, 12, 1.4, '#ffb52e', { e: 1.2 }); }   // the pillar that carries it
      else for (const s of [-1, 1]) b.bar([s * (w / 2 - 14), 0, -60], [s * (w / 2 + 60), 460, -340], 5, '#2a1a26');
    },
    parts: () => [
      { build: b => { b.quad([-9000, 0, -8000], [9000, 0, -8000], [9000, 0, 900], [-9000, 0, 900], '#ff5a14', { e: 0.95 }, 'up'); for (let i = 0; i < 90; i++) { const x = b.range(-3400, 3400), z = b.range(-3600, 380), r = b.range(40, 150); b.cyl(x, -2, z, r, r * 0.92, 5, 6 + Math.floor(b.rnd() * 3), b.pick(['#5a1c12', '#4a1610', '#74240f']), { ry: b.rnd() * 6 }); } }, at: (t, f) => matPlace(Math.sin(t * 0.06) * 160, f.hazards ? lavaLevel(f.mf) : -640, Math.cos(t * 0.05) * 90) },   // the lake and its crust
      { build: b => { for (const s of [-1, 1]) b.bar([s * 9, -60, -10], [-s * 4, -104, -10], 2.6, '#ff7a24', { e: 3 }); b.bar([-10, -110, -10], [8, -132, -10], 2.2, '#ff7a24', { e: 3 }); }, at: (t, f) => [1, 2].filter(i => f.platforms[i] && f.platforms[i].hp < 18 && !f.platforms[i].gone).map(i => matPlace(f.platforms[i].x + f.platforms[i].w / 2 - 800, 150, 0)) },   // cracks
      { build: b => { for (let i = 0; i < 9; i++) b.box(b.range(-64, 64), 0, b.range(-60, 4), b.range(12, 28), b.range(8, 20), b.range(12, 24), b.pick(['#6a5262', '#7a6070', '#5f4856']), { ry: b.rnd() * 3, rz: b.range(-0.3, 0.3) }); }, at: (t, f) => [1, 2].filter(i => f.platforms[i] && f.platforms[i].gone).map(i => matPlace(f.platforms[i].x + f.platforms[i].w / 2 - 800, 0, -14)) },   // rubble
    ],
    glows: () => [{ p: [-700, -560, -900], size: 1500, col: '#ff6a24', i: 0.3 }, { p: [800, -560, -1000], size: 1600, col: '#ff6a24', i: 0.3 }, { p: [0, -600, -500], size: 1300, col: '#ff8a2e', i: 0.25 }],
    motes: r => Array.from({ length: 80 }, () => ({ p: [r.range(-1100, 1100), r.range(-640, -120), r.range(-800, 60)], v: [6, r.range(50, 120), 0], life: r.range(5, 10), ph: r.rnd(), size: r.range(2.5, 6), sway: 16, col: r.pick(['#ffb35c', '#ff7a24', '#ffd98a']), i: 1.2 })), moteGlow: true,
  },

  // The Target Test courses (solo, M3-MODE-02): a drafting table come to life: folded paper blocks in front of a blueprint, with a pencil, a ruler and a compass drifting behind them.
  targets: {
    look: () => ({ zenith: linColor('#0f2f6e'), mid: linColor('#1a4a9a'), horizon: linColor('#2a64bd'), below: linColor('#123a7a'), sun: [-0.45, 0.7, 0.55], sunCol: SC.glow('#fff4dc', 1.5), ambTop: SC.glow('#a9c6ff', 0.72), ambBot: SC.glow('#5f86d8', 0.5), fog: 0.00005, exposure: 0.86, bloom: 0.45, glowFrom: 1.2, grade: { lift: [0, 0.01, 0.06], gain: [1.02, 1, 0.98], con: 1.05, vig: 0.42 } }),
    build(b) {
      b.quad([-9000, -5000, -1000], [9000, -5000, -1000], [9000, 5000, -1000], [-9000, 5000, -1000], '#174a96', { e: 0.18 }, [0, 0, -2000]);
      for (let i = -44; i <= 44; i++) { const k = i % 5 === 0; b.box(i * 200, -5000, -996, k ? 5 : 2, 10000, 2, '#8fb8ff', { e: k ? 0.42 : 0.16 }); if (i > -25 && i < 25) b.box(0, i * 200, -996, 18000, k ? 5 : 2, 2, '#8fb8ff', { e: k ? 0.42 : 0.16 }); }
      for (const [x, y, R] of [[-900, 500, 260], [1500, 200, 380], [420, 1100, 300], [2700, 620, 240]]) { b.ring(x, y, -990, R, 6, 3, 48, '#cfe0ff', { e: 0.55 }); b.ring(x, y, -990, R * 0.62, 4, 3, 40, '#cfe0ff', { e: 0.4 }); b.box(x, y - R * 1.25, -990, 3, R * 2.5, 2, '#cfe0ff', { e: 0.4 }); b.box(x, y, -990, R * 2.5, 3, 2, '#cfe0ff', { e: 0.4 }); }
    },
    deck(b, w, depth) {
      const zc = (SC.front + SC.back) / 2, d = SC.front - SC.back, f = SC.front; b.box(0, -depth, zc, w, depth, d, '#c9d9fb', { top: '#ffffff' }); const e = { e: 0.25 }, ink = '#2f6bd6';
      for (const y of [-3, -depth]) b.box(0, y, f + 0.6, w, 3, 1.4, ink, e); for (const s of [-1, 1]) b.box(s * (w / 2 - 1.5), -depth, f + 0.6, 3, depth, 1.4, ink, e);
      const n = Math.max(1, Math.round((w + depth) / 34)); for (let i = 1; i < n; i++) { const t = i * (w + depth) / n, x0 = Math.min(w, t) - w / 2, y0 = -Math.max(0, t - w), x1 = Math.max(0, t - depth) - w / 2, y1 = -Math.min(depth, t); if (Math.hypot(x0 - x1, y0 - y1) > 12) b.bar([x0, y0, f + 0.4], [x1, y1, f + 0.4], 1.5, '#8fb0ee'); }   // pencil hatching
      if (w > 60) for (const s of [-1, 1]) b.box(s * (w / 2 - 16), 0.1, zc + s * 20, 26, 0.6, 60, '#ffd97a', { ry: s * 0.2 });   // strips of tape
    },
    plat(b, w) { b.box(0, -7, (SC.front + SC.soft) / 2, w, 7, SC.front - SC.soft, '#ffcf5a', { top: '#ffe9a8' }); b.box(0, -7, SC.front + 0.5, w, 2, 1.4, '#b97f1e'); for (let i = 1; i < Math.round(w / 12); i++) b.box(-w / 2 + i * 12, -0.4, SC.front - 5, 1.2, 0.8, i % 5 ? 8 : 16, '#7a5a1e'); },   // a ruler
    parts: () => [
      { build: b => { b.cyl(0, 0, 0, 26, 26, 420, 6, '#ffb52e', { top: '#e8443f' }); b.cyl(0, -70, 0, 4, 26, 70, 6, '#ffe2b8'); b.cyl(0, -84, 0, 0.5, 5, 16, 6, '#1a2247'); b.cyl(0, 420, 0, 27, 27, 26, 6, '#c9d2e8'); b.cyl(0, 446, 0, 25, 25, 40, 6, '#ff7f8f'); }, at: (t, f) => matPlace((f.view.x - 800) * 0.72 - 520, 200 + Math.sin(t * 0.5) * 20, -760, { rz: 0.7 + Math.sin(t * 0.23) * 0.12, ry: t * 0.2 }) },
      { build: b => { b.box(0, 0, 0, 620, 70, 8, '#d9e6ff', { e: 0.12 }); for (let i = 0; i < 31; i++) b.box(-300 + i * 20, 70 - (i % 5 ? 16 : 30), 5, 2.4, i % 5 ? 16 : 30, 2, '#2f6bd6', { e: 0.2 }); }, at: (t, f) => matPlace((f.view.x - 800) * 0.72 + 640, 420 + Math.sin(t * 0.4 + 2) * 24, -820, { rz: -0.35 + Math.sin(t * 0.19) * 0.1, ry: 0.3 }) },
      { build: b => { for (const s of [-1, 1]) { b.bar([0, 300, 0], [s * 110, 0, 0], 16, '#c9d2e8'); b.cyl(s * 118, -26, 0, 0.5, 7, 40, 6, s < 0 ? '#1a2247' : '#ffb52e', { rz: s * 0.34 }); } b.cyl(0, 296, -12, 22, 22, 26, 10, '#ffcf5a', { rx: Math.PI / 2 }); b.box(0, 306, 0, 12, 60, 12, '#8f98b8'); }, at: (t, f) => matPlace((f.view.x - 800) * 0.72 + 60 + Math.sin(t * 0.3) * 30, -420, -700, { ry: Math.sin(t * 0.6) * 0.9 }) },
    ],
    motes: r => Array.from({ length: 40 }, () => ({ p: [r.range(-900, 2600), r.range(-300, 900), r.range(-600, 20)], v: [6, 4, 0], life: r.range(8, 14), ph: r.rnd(), size: r.range(2, 4), sway: 10, col: '#dfe9ff', i: 0.5 })), moteGlow: true,
  },
  // Floating Isles (M2-STG-10): early morning over a sea of clouds. Every island is a stage body with a garden of its own; far off drift the ones nobody fights on, with water falling from them.
  isles: {
    look: f => ({ zenith: linColor('#2456b8'), mid: linColor('#7fb2ea'), horizon: linColor('#ffd9b0'), below: linColor('#f3d6d8'), sun: [-0.46, 0.5, 0.5], sunCol: SC.glow('#ffe2b8', 2.5), ambTop: SC.glow('#b9d2ff', 0.72), ambBot: SC.glow('#ffd3c4', 0.52), fog: 0.00016, clouds: 0.5, exposure: 0.62, disc3: [-0.42, 0.2, -1], disc: 0.9984, discGain: 3.4, rays: 0.16, bloom: 0.46, glowFrom: 1.4, cloudShadow: 0.35, grade: { lift: [0.02, 0, 0.05], gain: [1.05, 1.0, 0.95], sat: 1.1, vig: 0.34 } }),
    build(b) {
      for (let i = 0; i < 90; i++) { const z = -260 - Math.pow(b.rnd(), 1.4) * 5200, w = 1 + -z / 1500; b.ball(b.range(-1500, 1500) * w, -620 - b.rnd() * 160 + z * 0.02, z, b.range(150, 330) * (0.8 + w * 0.2), '#ffffff', { n: 8, jit: 0.16, sy: 0.5, shade: '#d3c6e2', e: 0.06 }); }
      for (const [x, y, z, s] of [[-1500, 120, -1900, 1.1], [1350, 330, -2300, 1.3], [-420, 420, -3300, 1.5], [2500, 60, -3000, 1.6], [-2900, 380, -3500, 1.9]]) b.at(x, y, z, { s }, () => { b.box(0, -16, 0, 420, 18, 260, '#76ad58', { top: '#93cb68' }); scRock(b, 400, -14, -330, ['#8d7a86', '#7c6b78', '#a08c94'], -130, 130); for (let k = 0; k < 6; k++) scTree(b, b.range(-170, 170), 0, b.range(-100, 90), b.range(70, 130), '#6b4b35', b.pick(['#5fa04f', '#7db85a', '#f1a7bd']), '#3f7a45'); b.box(120, 0, 60, 60, 46, 50, '#f3e6cf'); b.slab([[82, 46], [158, 46], [120, 86]], 32, 90, '#c2604a'); });
    },
    parts: () => [...[[-1500, 120, -1900, 1.1, 150], [1350, 330, -2300, 1.3, -120], [-420, 420, -3300, 1.5, 90]].map(([x, y, z, s, dx], j) => ({ add: true, build: b => { for (let i = 0; i < 7; i++) b.quad([-17 + i * 5, -600, 0], [-13 + i * 5, -600, 0], [-14 + i * 5, 0, 0], [-17 + i * 5, 0, 0], '#cfeaff', { e: 0.3 }); }, at: t => matPlace(x + dx * s, y - 6, z + 134 * s, { s: [s * (1 + Math.sin(t * 2.1 + j) * 0.12), s, 1] }) })),
      ...[0, 1, 2, 3].map(j => ({ build: b => { for (let i = 0; i < 6; i++) b.ball((i - 2.5) * 84, b.range(-16, 28), b.range(-40, 40), b.range(56, 100), '#ffffff', { n: 8, jit: 0.18, sy: 0.6, shade: '#cdd3ee', e: 0.12 }); }, at: t => matPlace(2700 - ((t * (16 + j * 5) + j * 1500) % 5400), [60, 640, 360, -240][j], -1200 - j * 620, { s: 1.1 + j * 0.4 }) })),
      { build: b => { b.ball(0, 0, 0, 74, '#e8505b', { n: 12, sy: 1.12 }); for (let i = 0; i < 4; i++) b.box(0, -8 + i * 0.1, 0, 150 - i, 16, 14, '#ffd76a', { ry: i * Math.PI / 4 }); for (const [x, z] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) b.bar([x * 2.1, -66, z * 2.1], [x, -128, z], 1.6, '#6b4b35'); b.box(0, -154, 0, 44, 28, 44, '#9a6a3c'); }, at: t => matPlace(1900 - ((t * 11) % 3800), 470 + Math.sin(t * 0.4) * 26, -1500, { ry: t * 0.05 }) },
      { build: b => { for (const s of [-1, 1]) b.quad([0, 0, 0], [s * 15, 5, 3], [s * 22, 1, 0], [s * 4, -2, -3], '#46507c'); }, at: t => Array.from({ length: 9 }, (_, i) => { const k = (t * 0.03 + scHash(i) * 0.12) % 1; return matPlace(-1500 + k * 3000 + scHash(i + 9) * 160, 330 + scHash(i + 4) * 130 + Math.sin(k * 9 + i) * 20, -760, { s: [1, 0.6 + Math.sin(t * 9 + i * 1.7), 1] }); }) }],
    deck(b, w, depth, i) {
      const zc = (SC.front + SC.back) / 2, d = SC.front - SC.back, set = [0, 1, 1, 2, 3, 3, 3, 4][i] || 0, [side, top, tuft, leaf] = [['#5e9e47', '#7fc05a', '#4e8f3f', '#58a04c'], ['#b8743a', '#dd9a4a', '#a65f2c', '#d8622f'], ['#7f9a6a', '#a3bd82', '#6d8a58', '#6f9a5c'], ['#6aa86a', '#93cf86', '#5a9a5c', '#f29bb8'], ['#8a7ec0', '#b0a0e6', '#7466ac', '#9d86dc']][set];
      b.box(0, -14, zc, w, 14, d, side, { top }); const n = Math.round(w / 34); for (let k = 0; k < n; k++) b.box(-w / 2 + (k + 0.5) * w / n, -14 - b.range(6, 22), SC.front - 5, w / n + 1, 24, 10, k % 2 ? side : tuft);
      for (let k = 0; k < w / 16; k++) { const x = b.range(-w / 2 + 8, w / 2 - 8), z = b.range(SC.back + 6, -44); if (k % 3) b.cyl(x, 0, z, 2.4, 0, b.range(9, 18), 3, tuft, { k: ANIM.sway, a: 1.4 }); else { b.cyl(x, 0, z, 0.8, 0.8, 13, 3, tuft); b.ball(x, 14, z, 4, b.pick(['#ffffff', '#ffd75e', leaf]), { n: 5, m: 3 }); } }
      b.box(0, -52, zc, w - 10, 40, d - 10, '#8a6a58'); scRock(b, w - 24, -46, -depth - 130, ['#8d7a86', '#7a6874', '#9c8890']);
      if (set === 2) { for (const [x, br] of [[-w * 0.36, 0], [-w * 0.1, 1], [w * 0.34, 0]]) scPillar(b, x, 0, -138, 13, br ? 60 : 150, '#e9dfd0', !!br); b.box(w * 0.12, 0, -120, 70, 14, 24, '#d8cdbd', { ry: 0.3 }); }
      else { scTree(b, -w * 0.34, 0, -132, Math.min(210, 110 + w * 0.16), '#6b4b35', leaf, tuft); if (w > 300) scTree(b, w * 0.3, 0, -146, 130, '#6b4b35', leaf, tuft); }
      if (set === 0) { b.box(w * 0.12, 0, -140, 96, 62, 52, '#f6ead4'); b.slab([[w * 0.12 - 62, 62], [w * 0.12 + 62, 62], [w * 0.12, 118]], -172, -108, '#c2604a'); b.box(w * 0.12 - 20, 20, -113, 22, 22, 3, '#ffe9a8', { e: 0.4 }); b.box(w * 0.12 + 22, 0, -113, 22, 42, 3, '#6b4b35'); }
      if (set === 4) for (let k = 0; k < 9; k++) b.at(-w * 0.2 + k * w * 0.075, 0, -120 - (k % 3) * 16, { ry: k }, () => { b.cyl(0, 0, 0, 1.6, 1.2, 42, 4, '#5a4636'); b.ball(0, 46, 0, 9, '#ffd98a', { n: 6, e: 0.7 }); });   // lamps on sticks
    },
    plat(b, w, q) { const c = ['#7fc05a', '#dd9a4a', '#a3bd82', '#93cf86', '#b0a0e6'][q.set || 0]; b.box(0, -8, -41, w, 8, 108, c, { top: c }); scRock(b, w - 8, -8, -46, ['#8d7a86', '#7a6874', '#9c8890'], -92, 10); },
    motes: r => Array.from({ length: 80 }, () => ({ p: [r.range(-1200, 1200), r.range(-60, 560), r.range(-900, 60)], v: [-22, -8, 0], life: r.range(12, 20), ph: r.rnd(), size: r.range(4, 8), sway: 22, col: r.pick(['#ffe3c4', '#ffffff', '#ffc4d4']) })),
  },
  // The Blank Page (solo, M3-BOSS-01): the artist's desk at night. The fight is on a pile of books in front of an open sketchbook; on the page: the tries before you.
  page: {
    look: () => ({ zenith: linColor('#141833'), mid: linColor('#1b2145'), horizon: linColor('#332c4c'), below: linColor('#171330'), sun: [-0.42, 0.66, 0.62], sunCol: SC.glow('#ffe6bf', 1.55), ambTop: SC.glow('#a7b4ff', 0.5), ambBot: SC.glow('#c08f73', 0.34), fog: 0.00006, exposure: 0.86, bloom: 0.42, glowFrom: 1.25, grade: { lift: [0.01, 0.01, 0.06], gain: [1.04, 1, 0.95], con: 1.07, vig: 0.62 }, lamps: [{ p: [-900, 560, -420], c: SC.glow('#ffcf8a', 3.2) }] }),
    build(b) {
      b.box(0, -640, -1500, 9000, 3400, 60, '#1c2145'); for (let i = 0; i < 26; i++) b.box(-3900 + i * 310, -640, -1466, 10, 3400, 8, '#242a55');   // the wall
      b.box(0, -640, -700, 7000, 60, 2200, '#5b3a2c', { top: '#7d5038' }); for (let i = 0; i < 9; i++) b.box(0, -580, -1700 + i * 240, 7000, 1.5, 7, '#5f3b2a');   // the desk
      // the page: paper, blue lines, a red margin, holes and wire along the top; a second one shows under it
      const Z = -880, W = 2500, y0 = -520, H = 1330; b.at(0, 0, 0, { rz: 0.012 }, () => { b.box(26, y0 - 22, Z - 26, W, H, 10, '#cfc6b2'); }); b.box(0, y0, Z - 12, W, H, 12, '#efe8d8', { e: 0.16 }); b.box(0, y0 - 40, Z - 44, W + 90, H + 70, 20, '#2b3566');
      for (let i = 1; i < 21; i++) b.box(0, y0 + 24 + i * 60, Z + 1, W - 6, 3, 1.5, '#9fb7e6', { e: 0.12 }); b.box(-W / 2 + 190, y0 + 4, Z + 1.5, 4, H - 8, 1.5, '#e58a8f', { e: 0.12 });
      for (let i = 0; i < 40; i++) { const x = -W / 2 + 46 + i * 61.8; b.cyl(x, y0 + H - 34, Z - 4, 11, 11, 8, 8, '#141833', { rx: Math.PI / 2 }); b.ring(x, y0 + H - 8, Z + 4, 27, 6, 6, 12, '#c9d2e8', { from: -0.6, to: 3.7 }); }
      // the tries: stick figures, arrows, a crossed-out one, a storyboard
      const ink = '#46548f', pen = (p, q, t = 7) => b.bar([p[0], p[1], Z + 4], [q[0], q[1], Z + 4], t, ink, { e: 0.05 }), fig = (x, y, s, L, r = 27) => { b.ring(x + L[0][0] * s, y + L[0][1] * s, Z + 4, r * s, 7, 5, 18, ink, { e: 0.05 }); for (const [p, q] of L.slice(1)) pen([x + p[0] * s, y + p[1] * s], [x + q[0] * s, y + q[1] * s]); };
      fig(-880, 170, 1.5, [[0, 150], [[0, 122], [-8, 50]], [[-4, 105], [-46, 76]], [[-46, 76], [-20, 60]], [[-4, 105], [52, 98]], [[52, 98], [86, 116]], [[-8, 50], [-34, 24]], [[-34, 24], [-52, -14]], [[-8, 50], [24, 28]], [[24, 28], [30, -14]]]);
      fig(-610, 176, 1.5, [[6, 142], [[4, 114], [14, 46]], [[6, 98], [44, 90]], [[44, 90], [62, 112]], [[6, 98], [-28, 70]], [[14, 46], [-14, 18]], [[-14, 18], [-26, -18]], [[14, 46], [40, 16]], [[40, 16], [62, -14]]]); for (const a of [0.2, 0.75, 1.3, 1.85, 2.4]) pen([-742 + Math.cos(a) * 34, 330 + Math.sin(a) * 34], [-742 + Math.cos(a) * 66, 330 + Math.sin(a) * 66], 5);
      fig(720, 250, 1.35, [[0, 150], [[0, 122], [0, 50]], [[0, 104], [-40, 66]], [[0, 104], [40, 66]], [[0, 50], [-26, -14]], [[0, 50], [26, -14]]]); pen([610, 200], [840, 500], 10); pen([840, 200], [610, 500], 10);   // no
      for (let i = 0; i < 3; i++) { const x = 930 + (i % 2) * 6, y = 470 - i * 190; for (const [p, q] of [[[-6, 0], [190, 4]], [[190, 0], [186, 150]], [[190, 150], [-4, 146]], [[0, 150], [0, -4]]]) pen([x + p[0], y + p[1]], [x + q[0], y + q[1]], 5); fig(x + 92, y + 44, 0.52, [[(i - 1) * 16, 150], [[(i - 1) * 10, 122], [0, 50]], [[4, 100], [-46, 80 + i * 22]], [[4, 100], [50, 120 - i * 30]], [[0, 50], [-30, -10]], [[0, 50], [34, -10 + i * 12]]], 30); }
      for (const [p, q] of [[[-300, 560], [-120, 590]], [[-120, 590], [-20, 540]], [[-20, 540], [-62, 552]], [[-20, 540], [-34, 580]], [[260, 90], [340, 150]], [[340, 150], [420, 80]], [[420, 80], [500, 160]], [[500, 160], [580, 100]]]) pen(p, q, 6); b.ring(190, 480, Z + 4, 78, 6, 5, 30, ink, { e: 0.05 }); b.ring(190, 480, Z + 4, 50, 5, 5, 26, ink, { e: 0.05 }); b.ring(190, 480, Z + 4, 20, 5, 5, 16, ink, { e: 0.05 });
      // on the desk: a mug of pencils, an ink bottle, an eraser, paper that did not work out, the lamp
      b.cyl(-1010, -580, -470, 96, 104, 230, 14, '#2f6f8f'); b.ring(-1128, -460, -470, 56, 20, 22, 14, '#2f6f8f', { from: 1.5, to: 4.8 }); b.cyl(-1010, -352, -470, 92, 92, 4, 14, '#141833');
      for (const [x, z, rz, h, c] of [[-1046, -450, 0.16, 330, '#e8443f'], [-1010, -500, -0.05, 380, '#ffb52e'], [-972, -450, -0.22, 320, '#37d67a'], [-1000, -430, 0.06, 290, '#b9a7ff']]) b.at(x, -480, z, { rz }, () => { b.cyl(0, 0, 0, 17, 17, h, 6, c); b.cyl(0, h, 0, 17, 5, 36, 6, '#eec48d'); b.cyl(0, h + 36, 0, 5, 0.5, 14, 6, '#2a3158'); });
      b.cyl(1010, -580, -480, 92, 92, 130, 10, '#26305e', { top: '#3b4a86' }); b.cyl(1010, -450, -480, 40, 40, 34, 10, '#c9d2e8'); b.cyl(1010, -416, -480, 48, 48, 26, 10, '#e8443f'); b.box(1010, -560, -384, 110, 76, 6, '#f1ecdc'); b.box(700, -580, -300, 170, 60, 90, '#ff8f9c', { top: '#ffb3bc', ry: 0.4 }); b.box(664, -580, -286, 86, 62, 92, '#3f8fd0', { ry: 0.4 });
      for (const [x, z, r] of [[-690, -330, 58], [-560, -480, 44], [1240, -250, 66], [1370, -420, 50]]) b.ball(x, -580 + r * 0.8, z, r, '#f4efe2', { n: 8, jit: 0.5, shade: '#b9b0c4' });
      b.cyl(-1430, -580, -620, 150, 134, 30, 18, '#c8553a'); b.bar([-1430, -560, -620], [-1560, 160, -660], 20, '#e0b968'); b.bar([-1560, 160, -660], [-1010, 640, -520], 20, '#e0b968'); b.ball(-1560, 160, -660, 24, '#c8553a', { n: 10 }); b.at(-985, 640, -505, { rz: 0.5 }, () => { b.cyl(0, -150, 0, 150, 52, 140, 20, '#c8553a', { open: true }); b.ball(0, -112, 0, 44, '#fff0c4', { n: 10, e: 3 }); });
    },
    deck(b, w, depth) {   // books: a sketchbook on top, two novels, a dictionary
      const zc = (SC.front + SC.back) / 2, d = SC.front - SC.back; scBook(b, 0, 0, zc, w, 58, d, '#26407f'); b.box(w * 0.31, -0.2, zc + 6, 118, 0.7, 60, '#f1ecdc'); for (const y of [-12, 6]) b.box(w * 0.31, 0.5, zc + 6 + y, 92, 0.4, 5, '#46548f'); b.box(-w * 0.2, -0.2, SC.front - 9, 26, 0.7, 18, '#e8443f'); b.box(-w * 0.2, -62, SC.front + 1, 26, 62, 2, '#e8443f');
      scBook(b, 14, -58, zc - 6, w - 30, 76, d - 12, '#8c2f39', { ry: Math.PI }); scBook(b, -10, -134, zc - 4, w - 64, 60, d - 10, '#d08a2e'); let y = -194; for (let i = 0; i < 6; i++) { const h = [84, 62, 70, 56, 74, 60][i]; scBook(b, (i % 2 ? 1 : -1) * 16, y, zc - 8, w - 90 - (i % 3) * 26, h, d - 20, BOOKS[(i * 3 + 1) % 7], { ry: i % 2 ? Math.PI : 0 }); y -= h; }
    },
    plat(b, w) { const z = (SC.front + SC.soft) / 2, d = SC.front - SC.soft; b.box(0, -9, z, w, 9, d, '#e6b053', { top: '#ffd98a' }); b.box(0, -9, SC.front + 0.5, w, 9, 1.2, '#c98f35'); for (let i = 1; i < Math.round(w / 8); i++) b.box(-w / 2 + i * 8, -0.3, SC.front - (i % 5 ? 4 : 8), 1.3, 0.8, i % 5 ? 8 : 16, '#6b4a1a'); b.box(0, -0.3, SC.soft + 12, w, 0.8, 3, '#c9d2e8'); },   // a wooden ruler
    parts: () => [0, 1, 2].map(j => ({ build: b => { b.quad([-60, 0, -42], [60, 6, -42], [60, 0, 42], [-60, 6, 42], '#fbf6ea', {}, 'up'); for (let i = -1; i < 2; i++) b.box(0, 5, i * 22, 90, 0.6, 3, '#9fb7e6'); }, at: t => { const k = (t * 0.035 + j * 0.37) % 1, a = t * 0.5 + j * 2; return matPlace(-1500 + 3000 * k, 520 - 760 * k + Math.sin(a * 1.7) * 70, -640 + j * 110, { rz: 0.5 * Math.sin(a), rx: 0.4 * Math.cos(a * 0.8), ry: a * 0.3 }); } })),   // loose sheets
    glows: () => [{ p: [-985, 520, -480], size: 900, col: '#ffcf8a', i: 0.5 }],
    motes: r => Array.from({ length: 60 }, () => ({ p: [r.range(-1300, 900), r.range(-300, 560), r.range(-700, 30)], v: [5, -4, 0], life: r.range(12, 22), ph: r.rnd(), size: r.range(2, 4), sway: 14, col: '#ffe3b0', i: 0.45 })), moteGlow: true,
  },
  // Home-Run Field (solo, M3-MODE-04): a jetty on a lake at sunset, and on the shore a mown field that goes on for as long as the dummy flies. Everything on land comes in tiles laid
  // out around the camera (f.view.x), each at a fixed place of its own, so it passes by like the real thing.
  homerun: {
    look: () => ({ zenith: linColor('#22318c'), mid: linColor('#8f5cae'), horizon: linColor('#ffa764'), below: linColor('#b8a08e'), sun: [-0.42, 0.52, 0.44], sunCol: SC.glow('#ffd3a4', 2.1), ambTop: SC.glow('#8f9be8', 0.62), ambBot: SC.glow('#c98a6a', 0.36), fog: 0.00011, stars: 0.25, clouds: 0.5, exposure: 0.84, disc3: [-0.34, 0.075, -1], disc: 0.9915, discGain: 1.5, rays: 0.25, bloom: 0.75, glowFrom: 0.95, cloudShadow: 0.25, grade: { lift: [0.04, 0, 0.1], gain: [1.05, 1, 0.94], con: 1.05, sat: 1.08 } }),
    water: { y: -292, build: b => b.field(-8000, 330, -9000, 330, 1, 1, () => -292, () => '#27406f', { k: ANIM.water }) },
    build(b) {
      scPeaks(b, 8, -6900, -6400, 900, -320, 500, 1250, '#6a4f8c', null);
      for (let i = 0; i < 30; i++) { const z = 250 - i * 96, h = b.range(150, 166); b.box(350 + b.range(-12, 8), -300, z, b.range(56, 100), h, 104, b.pick(['#8a7462', '#77645a', '#9a836c']), { taper: 0.84, top: '#6f9a4c' }); }   // the bank
      for (const [x0, x1, c] of [[340, 440, '#5f9a45'], [440, 690, '#74ad4f']]) b.quad([x0, -130, 900], [x1, -130, 900], [x1, -130, -3000], [x0, -130, -3000], c, {}, 'up');
      for (const [x, z, s, c] of [[-560, -520, 1, '#e8443f'], [-900, -1250, 1.3, '#f2e7d3'], [60, -1900, 1.2, '#3f8fd0']]) b.at(x, -292, z, { s, ry: x * 0.01 }, () => { b.slab([[-70, 30], [70, 30], [48, 0], [-46, 0]], -20, 20, c, { side: '#5a3a2e' }); b.cyl(4, 30, 0, 3, 2.4, 170, 6, '#5a3a2e'); b.tri([8, 44, 0], [70, 44, 0], [8, 194, 0], '#fff3d6'); b.tri([0, 50, 0], [-44, 50, 0], [0, 172, 0], '#ffd9b0'); });   // sailing boats
    },
    deck(b, w, depth, i) {
      const zc = (SC.front + SC.back) / 2, d = SC.front - SC.back, n = Math.round(w / 24); if (i) { b.box(-w / 2 + 7, -16, zc, 14, 17, d, '#d8cdb8', { top: '#f4efe2' }); return; }   // the field's kerb; the field itself: see parts
      for (let k = 0; k < n; k++) b.box(-w / 2 + (k + 0.5) * w / n, -11, zc, w / n - 1.8, 11 - b.range(0, 0.9), d, mixColor('#a8703f', '#c9935a', b.rnd()));
      for (const z of [SC.front - 12, zc, SC.back + 12]) b.box(0, -26, z, w - 6, 15, 13, '#7a4c2c'); b.box(0, 0.02, SC.front - 7, w - 6, 0.6, 5, '#ffd23f', { e: 0.35 });
      for (const x of [-w / 2 + 16, -w / 6, w / 6, w / 2 - 16]) for (const z of [SC.front - 14, SC.back + 14]) { b.cyl(x, -330, z, 9, 8, 306, 8, '#6b4226'); b.cyl(x, -120, z, 10.5, 10.5, 12, 8, '#d9c08a'); }
      for (const x of [-w / 3 - 2, 0, w / 3 + 2]) for (const s of [-1, 1]) b.bar([x - s * w / 7, -34, SC.front - 13], [x + s * w / 7, -depth + 4, SC.front - 13], 7, '#7a4c2c'); b.box(0, -depth - 4, SC.front - 13, w - 24, 9, 9, '#7a4c2c');
      for (const x of [-w / 2 + 20, w / 2 - 20]) { b.cyl(x, 0, SC.back + 12, 4, 3.4, 96, 7, '#4b3c3a'); b.ball(x, 104, SC.back + 12, 10, '#ffe2a6', { n: 8, e: 3 }); }
    },
    plat(b, w) { b.box(0, -12, -41, w, 12, 110, '#a8703f', { top: '#c9935a' }); },
    parts: () => { const tiles = (size, from, reach, fn) => (t, f) => { const v = f.view.x - 800, a = Math.max(0, Math.floor((v - reach - from) / size)), n = Math.ceil((v + reach - from) / size) - a, out = []; for (let i = 0; i < n; i++) out.push(fn(from + (a + i) * size, a + i, t)); return out.length ? out : null; }; return [
      { build: b => { for (const [x0, x1, c] of [[0, 250, '#5f9a45'], [250, 500, '#74ad4f']]) b.quad([x0, -130, 900], [x1, -130, 900], [x1, -130, -3000], [x0, -130, -3000], c, {}, 'up'); b.box(0, -130, -70, 5, 0.8, 290, '#f4f7ff', { e: 0.25 }); }, at: tiles(500, 690, 3400, x => matPlace(x, 0, 0)) },   // mown stripes, a line every 50 m
      { build: b => { b.quad([0, -133, -2900], [3000, -133, -2900], [3000, -60, -15000], [0, -60, -15000], '#4f8a4a', {}, 'up'); for (let i = 0; i < 9; i++) b.ball(170 + i * 330 + b.range(-90, 90), -170, b.range(-7000, -5200), b.range(300, 620), b.pick(['#4a7f52', '#5a8f56', '#476f5c']), { n: 9, sy: b.range(0.4, 0.75), jit: 0.1, shade: '#3b5a58' }); }, at: tiles(3000, 330, 9000, x => matPlace(x, 0, 0)) },   // the far land
      { build: b => { for (let i = 0; i < 5; i++) { const x = 90 + i * 170 + b.range(-50, 50), z = b.range(-2300, -820); scTree(b, x, -132, z, b.range(150, 270), '#5a3f30', b.pick(['#4f8a48', '#5f9a4c', '#c77f4a', '#417a4c']), '#2c5640'); } }, at: tiles(900, 420, 4200, (x, i) => matPlace(x, 0, -120 * scHash(i), { s: [scHash(i + 5) < 0.5 ? 1 : -1, 1, 1] })) },
      { build: b => { for (let i = 0; i < 6; i++) b.box(i * 100, -130, -420, 8, 46, 8, '#f4efe2'); for (const y of [-106, -90]) b.box(250, y, -420, 508, 6, 4, '#f4efe2'); for (let i = 0; i < 6; i++) b.tri([i * 100 + 6, -84, -416], [i * 100 + 60, -90, -416], [i * 100 + 6, -100, -416], ['#e8443f', '#ffd23f', '#2de2ff'][i % 3], { k: ANIM.sway, a: 3, e: 0.15 }); }, at: tiles(600, 420, 2600, x => matPlace(x, 0, 0)) },   // the fence and its pennants
      { build: b => { scLattice(b, [0, -130, -560], [0, 470, -560], 26, 5, '#3f4468', 11); b.box(0, 470, -556, 150, 74, 14, '#2f3456'); for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) b.cyl(-54 + i * 36, 488 + k * 34, -546, 13, 13, 5, 9, '#fff6d8', { rx: Math.PI / 2, e: 4.5 }); }, at: tiles(1400, 760, 3200, x => matPlace(x, 0, 0)) },   // floodlights
      { add: true, build: b => { b.quad([-60, 500, -540], [60, 500, -540], [330, -128, -60], [-330, -128, -60], '#ffe9b8', { e: 0.05 }); b.quad([-60, 500, -540], [60, 500, -540], [230, -128, -260], [-230, -128, -260], '#ffe9b8', { e: 0.05 }); }, at: tiles(1400, 760, 3200, x => matPlace(x, 0, 0)) },
    ]; },
    motes: r => Array.from({ length: 40 }, () => ({ p: [r.range(-900, 1200), r.range(-280, 240), r.range(-700, 30)], v: [9, 6, 0], life: r.range(6, 12), ph: r.rnd(), size: r.range(3, 6), sway: 16, col: '#ffe08a', i: 0.8 })), moteGlow: true,
  },
};
// The hanging rock under a round island: rings of blocks narrowing downwards.
function scRock2(b, x, y, z, r, h) {
  for (let k = 0; k < 4; k++) { const f = k / 4, rr = r * Math.pow(1 - f, 0.8), n = Math.max(3, Math.round(rr / 46)); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + k, hh = h / 4 * b.range(1.1, 1.7); b.box(x + Math.cos(a) * rr * 0.74, y - h * (k + 1) / 4 - b.range(0, 20), z + Math.sin(a) * rr * 0.74, rr * 0.62, hh, rr * 0.62, mixColor('#7d6b67', '#4f4654', f + b.rnd() * 0.25), { taper: 1.3, ry: a }); } b.cyl(x, y - h * (k + 1) / 4, z, rr * 0.62, rr * 0.84, h / 4, 8, mixColor('#73635f', '#4f4654', f)); }
}
