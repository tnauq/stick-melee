// 3D scenery, part 4: the items, as models. Same rules as scenes.js: meshes built in code. The origin is the item's centre; its lowest point is
// at y = -r (r = ITEM_TYPES[type].r), so it rests on whatever the sim rests it on. itemPose gives each one its own way of moving.
import { ANIM, mixColor } from './mesh.js';

export const ITEM_MODELS = {
  // A chrome capsule with a glowing seal.
  capsule: b => { b.at(0, 0, 0, { rz: 1.57 }, () => { b.cyl(0, -7, 0, 8, 8, 5.4, 12, '#e8443f'); b.cyl(0, 1.6, 0, 8, 8, 5.4, 12, '#dfe6f4'); b.cyl(0, -1.6, 0, 8.7, 8.7, 3.2, 12, '#ffd23f', { e: 1.6 }); b.ball(0, 7, 0, 8, '#dfe6f4', { n: 12, m: 6, sy: 0.8 }); b.ball(0, -7, 0, 8, '#e8443f', { n: 12, m: 6, sy: 0.8 }); }); },
  // The boombox: thrown or dropped hard, it plays one very loud note.
  boombox: b => {
    b.box(0, -13, 0, 46, 25, 13, '#2b2f45', { top: '#4a5070' }); b.box(0, -11.5, 6.6, 43, 22, 1, '#8f98b8'); b.box(0, 8, 6.9, 42, 3, 1, '#1a1d2e');
    for (const s of [-1, 1]) { b.cyl(s * 13.5, -2, 6, 9.4, 9.4, 3, 18, '#14162a', { rx: Math.PI / 2 }); b.ring(s * 13.5, -2, 9, 9, 2, 1.6, 18, '#ff5ab0', { e: 0.9 }); b.cyl(s * 13.5, -2, 8.4, 6.6, 3, 1.6, 14, '#3a3f5c', { rx: Math.PI / 2 }); b.ball(s * 13.5, -2, 9.6, 2.6, '#ffd23f', { n: 8, e: 0.6 }); }
    b.box(0, -9, 7, 9, 7.4, 1.6, '#1b1e33'); b.box(0, -8, 8, 7, 3.6, 0.6, '#ffe9a8', { e: 0.5 }); for (let i = 0; i < 6; i++) b.box(-3.6 + i * 1.45, 1, 7.2, 1, 2 + (i * 7) % 4, 1, i > 3 ? '#ff4a3a' : '#5dff9a', { e: 2.2, k: ANIM.flicker, a: i * 0.17 });
    for (const s of [-1, 1]) b.bar([s * 17, 11, 0], [s * 17, 18, 0], 2.4, '#c9d2e8'); b.bar([-17, 18, 0], [17, 18, 0], 3, '#c9d2e8'); b.bar([19, 12, -3], [28, 32, -3], 1.2, '#c9d2e8');
  },
  // The disco mine: sticks where it lands, spins up, and goes off when someone dances too close.
  disco: b => {
    const n = 14, m = 9, R = 12; b.ball(0, 0, 0, R - 0.8, '#3a3f5c', { n: 12 }); const tint = ['#dfe6f4', '#9fb4e8', '#ffd0ee', '#b9fff0', '#ffffff'];
    for (let v = 0; v < m; v++) for (let i = 0; i < n; i++) { const p0 = (v + 0.08) / m * Math.PI, p1 = (v + 0.92) / m * Math.PI, a0 = (i + 0.06) / n * 6.283, a1 = (i + 0.94) / n * 6.283, P = (p, a) => [Math.sin(p) * Math.cos(a) * R, Math.cos(p) * R, Math.sin(p) * Math.sin(a) * R], c = tint[(i * 5 + v * 3) % 5], hot = (i * 7 + v * 11) % 6 === 0; b.quad(P(p0, a0), P(p0, a1), P(p1, a1), P(p1, a0), c, { e: hot ? 2.4 : 0.12, k: hot ? ANIM.flicker : 0, a: (i * 0.13 + v * 0.31) % 1 }, [0, 0, 0]); }
    b.cyl(0, R - 1, 0, 3, 2.4, 4, 8, '#ffd23f'); b.ring(0, R + 5, 0, 2.6, 1.1, 1.1, 10, '#c9d2e8');
  },
  // A 12-inch record: thrown, it flies dead level and cuts through everyone in its way.
  vinyl: b => { b.cyl(0, -0.7, 0, 15, 15, 1.4, 28, '#14131f'); for (const r of [13, 11, 9]) b.at(0, 0, 0, { rx: Math.PI / 2 }, () => { for (const z of [-0.95, 0.95]) b.ring(0, 0, z, r, 0.5, 0.2, 28, '#4a4a66'); }); b.cyl(0, -1, 0, 5.6, 5.6, 2, 18, '#ff4f8b', { e: 0.35 }); b.box(2.6, -1.15, 0, 3, 2.3, 1.6, '#fff3d6', { e: 0.4 }); b.cyl(0, -1.3, 0, 1, 1, 2.6, 8, '#0b0e22'); b.ring(0, 0, 0, 0.1, 0.1, 0.1, 3, '#14131f'); },
  // A full-size arcade cabinet, because why not. Slow to throw; hits like a truck.
  cabinet: b => {
    const side = [[-15, -20], [15, -20], [15, -2], [9, 2], [6, 22], [13, 25], [13, 33], [-15, 33]]; b.at(0, 0, 0, { ry: -Math.PI / 2 }, () => { b.slab(side, -14, -12, '#7a2fd0', { side: '#4a1a8a' }); b.slab(side, 12, 14, '#7a2fd0', { side: '#4a1a8a' }); b.slab(side.map(([x, y]) => [x * 0.94, y * 0.97]), -12, 12, '#1b1640'); });
    b.at(0, 12, 8.4, { rx: -0.16 }, () => { b.box(0, -9, 0, 22, 18, 1, '#0b0e22'); b.box(0, -7.5, 0.8, 19, 15, 0.5, '#2de2ff', { e: 0.9, k: ANIM.flicker, a: 0.4 }); for (const [x, y, c] of [[-6, 3, '#ff4f8b'], [0, 3, '#ff4f8b'], [6, 3, '#ff4f8b'], [-3, -1, '#ffd23f'], [3, -1, '#ffd23f'], [0, -6, '#ffffff']]) b.box(x, y, 1.4, 3, 2, 0.4, c, { e: 2.4 }); });
    b.box(0, 26, 13.4, 24, 6, 0.8, '#ffd23f', { e: 1.7 }); for (const x of [-8, -3, 2, 7]) b.box(x, 27.6, 14, 3, 2.8, 0.5, '#e8243f', { e: 0.6 });
    b.at(0, 0.6, 12, { rx: 0.35 }, () => { b.box(0, -1, 0, 24, 2, 8, '#2a2358'); b.cyl(-6, 1, 0, 0.8, 0.8, 5, 6, '#c9d2e8'); b.ball(-6, 7, 0, 2, '#ff3b3b', { n: 8, e: 0.4 }); for (const [x, c] of [[1, '#ffd23f'], [5, '#5dff9a'], [9, '#2de2ff']]) b.cyl(x, 1, 0, 1.5, 1.5, 1.1, 8, c, { e: 0.8 }); }); b.box(0, -14, 14.8, 7, 8, 0.6, '#0b0e22'); b.box(0, -9.6, 15.2, 2, 2.4, 0.4, '#ff8a1e', { e: 2 });
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.box(s * 14.3, -16 + i * 9, -2 + i * 3, 0.5, 5, 20, ['#ff4f8b', '#ffd23f', '#2de2ff'][i], { e: 0.5, rx: 0.5 });
  },
  // Late-night ramen: heals.
  ramen: b => { b.cyl(0, -10, 0, 6, 7, 2.4, 14, '#e8443f'); b.cyl(0, -7.6, 0, 7.4, 14, 10, 18, '#f4efe6', { top: '#e0a24a' }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; b.box(Math.cos(a) * 12.5, -1.4, Math.sin(a) * 12.5, 3.2, 2, 1.4, '#e8443f', { ry: -a + 1.57 }); } for (let i = 0; i < 9; i++) b.ring(b.range(-4, 5), 2.6, b.range(-4, 5), b.range(3, 6), 1, 1, 10, '#ffe08a', { rx: 0 }); b.at(0, 2.9, 0, { rx: -Math.PI / 2 }, () => { for (let i = 0; i < 4; i++) b.ring(b.range(-3, 4), b.range(-4, 3), 0, b.range(3, 6), 1.1, 1, 12, '#ffd66e'); }); for (const [x, z] of [[-6, 4], [-2, 7.5]]) { b.cyl(x, 2.4, z, 3.4, 3.4, 1.4, 10, '#ffffff'); b.cyl(x, 3.4, z, 1.7, 1.7, 0.9, 8, '#ff9a2e', { e: 0.3 }); } b.cyl(5.5, 2.4, 5, 3.2, 3.2, 1.4, 10, '#ffffff'); b.at(5.5, 4, 5, { rx: -Math.PI / 2 }, () => b.ring(0, 0, 0, 1.5, 0.9, 0.6, 10, '#ff6fa8', { to: 4.6 })); b.box(8, 1.6, -5, 9, 9, 0.7, '#1f4a3a', { rx: -0.2 }); for (const z of [-1.4, 1]) b.bar([-3, 3, z], [19, 13, z - 4], 1.2, '#b5433a'); },
  // The mixtape: side A is six seconds of not caring who hits you.
  mixtape: b => { b.box(0, -8.5, 0, 28, 17, 4, '#262a44'); b.box(0, -6, 2, 25, 13.6, 0.5, '#ffd23f', { e: 0.35 }); b.box(0, 4.2, 2.3, 23, 2.2, 0.4, '#fff3d6'); for (const [i, c] of ['#ff4f8b', '#ff8a1e', '#2de2ff'].entries()) b.box(0, -5.6 + i * 2, 2.4, 25, 1.5, 0.3, c, { e: 0.9 }); b.box(0, -1.4, 2.4, 15, 5.2, 0.6, '#0b0e22'); for (const s of [-1, 1]) { b.ring(s * 4.6, 1.2, 3, 1.9, 0.9, 0.6, 10, '#ffffff', { e: 0.7 }); for (let i = 0; i < 3; i++) b.box(s * 4.6, 0.8, 3.1, 0.7, 0.8, 0.4, '#ffffff', { rz: i * 2.09 }); } b.box(0, -8.5, 2.1, 17, 3, 0.8, '#3a4068'); },
};
// How an item sits or flies: { ry, rx, rz, dy }. state: 'ground' | 'air' | 'held' | 'thrown' | 'live'.
export function itemPose(type, state, t, vx, seed) {
  const s = Math.sign(vx) || 1;
  if (type === 'vinyl') return state === 'thrown' ? { rx: 0.42, ry: -s * t * 34, rz: 0.1 * s, dy: 0 } : state === 'ground' ? { rx: 1.2, ry: t * 1.6, rz: 0, dy: 3 } : { rx: 1.25, ry: t * 3, rz: 0, dy: 0 };
  if (state === 'thrown') return { rx: 0, ry: -0.4, rz: -s * t * (type === 'cabinet' ? 5 : 13), dy: 0 };
  if (state === 'live') return { rx: 0, ry: t * 9, rz: 0, dy: 0 };
  if (state === 'held') return { rx: 0, ry: -0.5 * s, rz: 0, dy: type === 'cabinet' ? 8 : 2 };
  if (state === 'air') return { rx: 0.3 * Math.sin(t * 3 + seed), ry: t * 2.4 + seed, rz: 0.3 * Math.sin(t * 2.3 + seed), dy: 0 };
  return { rx: 0, ry: type === 'disco' ? t * 1.3 : -0.42 + Math.sin(t * 1.4 + seed) * 0.5, rz: type === 'boombox' ? Math.sin(t * 12.5) * 0.035 : 0, dy: type === 'boombox' ? Math.abs(Math.sin(t * 6.25)) * 1.6 : 0 };
}
// The same items as flat inked icons, for the flat stage.
export function itemIcon(c, type, x, y, r, t, ink) {
  c.save(); c.translate(x, y); c.lineWidth = 2.4; c.strokeStyle = ink; c.lineJoin = 'round'; const box = (a, b, w, h, col) => { c.beginPath(); c.rect(a, b, w, h); c.stroke(); c.fillStyle = col; c.fill(); }, dot = (a, b, q, col) => { c.beginPath(); c.arc(a, b, q, 0, Math.PI * 2); c.stroke(); c.fillStyle = col; c.fill(); };
  if (type === 'boombox') { box(-20, -12, 40, 24, '#8f98b8'); dot(-11, 1, 7, '#2b2f45'); dot(11, 1, 7, '#2b2f45'); box(-14, -18, 28, 4, '#c9d2e8'); }
  else if (type === 'disco') { dot(0, 0, r, '#b9c8f0'); c.beginPath(); for (const k of [-0.5, 0, 0.5]) { c.moveTo(-r * 0.86, k * r); c.lineTo(r * 0.86, k * r); c.moveTo(k * r, -r * 0.86); c.lineTo(k * r, r * 0.86); } c.lineWidth = 1; c.stroke(); }
  else if (type === 'vinyl') { dot(0, 0, 14, '#23223a'); c.lineWidth = 1; dot(0, 0, 5, '#ff4f8b'); dot(Math.cos(t * 9) * 9, Math.sin(t * 9) * 9, 1, '#ffffff'); }
  else if (type === 'cabinet') { box(-14, -30, 28, 50, '#7a2fd0'); box(-10, -20, 20, 16, '#2de2ff'); box(-14, -30, 28, 7, '#ffd23f'); }
  else if (type === 'ramen') { c.beginPath(); c.moveTo(-14, -3); c.lineTo(14, -3); c.lineTo(7, 10); c.lineTo(-7, 10); c.closePath(); c.stroke(); c.fillStyle = '#f4efe6'; c.fill(); box(-14, -6, 28, 4, '#ffd66e'); box(-12, 1, 24, 2, '#e8443f'); }
  else if (type === 'mixtape') { box(-14, -9, 28, 18, '#ffd23f'); box(-8, -3, 16, 6, '#0b0e22'); c.lineWidth = 1; dot(-4, 0, 2, '#ffffff'); dot(4, 0, 2, '#ffffff'); }
  else { dot(0, 0, r, '#e8c84a'); box(-r, -1.6, r * 2, 3.2, '#e8443f'); }
  c.restore();
}
export const ITEM_GLOW = { capsule: '#ffd23f', boombox: '#ff5ab0', disco: '#cfe0ff', vinyl: '#ff4f8b', cabinet: '#2de2ff', ramen: '#ffb84a', mixtape: '#ffd23f' };
export function propTint(type, k) { return mixColor(ITEM_GLOW[type] || '#ffffff', '#ffffff', 0.2).map(v => v * k); }
