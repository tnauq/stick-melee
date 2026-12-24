// 3D scenery, part 4: the items, as models. Same rules as scenes.js: meshes built in code. The origin is the item's centre; its lowest point is
// at y = -r (r = ITEM_TYPES[type].r), so it rests on whatever the sim rests it on. itemPose gives each one its own way of moving.
import { ANIM, mixColor } from './mesh.js';
import { GADGET_MODELS, GADGET_GLOW, gadgetIcon } from './gadgets.js';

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
// ---- the rest of the items (ROADMAP M2-ITM-02 .. 17) ----
Object.assign(ITEM_MODELS, {
  // The bat: brushed aluminium, red grip.
  bat: b => b.at(0, -0.4, 0, { rz: -1.36 }, () => { b.cyl(0, -27, 0, 3.4, 3.4, 2.4, 10, '#c9d2e8'); b.cyl(0, -25, 0, 2.2, 2.2, 15, 10, '#e8243f'); for (let i = 0; i < 4; i++) b.cyl(0, -23 + i * 3.6, 0, 2.5, 2.5, 1, 10, '#ff7a6a'); b.cyl(0, -10, 0, 2.2, 5, 18, 12, '#aeb7d2'); b.cyl(0, 8, 0, 5, 5.4, 17, 12, '#dfe6f4'); b.ball(0, 25, 0, 5.4, '#eef2ff', { n: 12, m: 5, sy: 0.45 }); b.cyl(0, 13, 0, 5.6, 5.6, 2.2, 12, '#2de2ff', { e: 0.5 }); }),
  // The neon tube: a shop sign's letter I, torn off and still lit.
  neon: b => b.at(0, 2.4, 0, { rz: -1.3 }, () => { b.cyl(0, -26, 0, 4, 4, 13, 10, '#3a4166', { top: '#8f98b8' }); b.cyl(0, -20, 0, 4.4, 4.4, 2, 10, '#ffd23f', { e: 0.6 }); b.cyl(0, -13, 0, 3, 3, 36, 12, '#ff4fd8', { e: 2.6, k: ANIM.flicker, a: 0.1 }); b.cyl(0, -13, 0, 1.4, 1.4, 36.6, 8, '#fff0fb', { e: 3 }); b.ball(0, 23, 0, 3, '#ff4fd8', { n: 10, e: 2.4 }); }),
  // The paper fan.
  fan: b => { for (let i = 0; i < 9; i++) { const a = -0.95 + i * 0.2375, c = i % 2 ? '#fff3d6' : '#e8243f'; b.at(0, -8, 0, { rz: -a }, () => { b.box(0, 3, i % 2 ? 0.5 : -0.5, 4.6, 20, 0.7, c, { taper: 1.3 }); b.box(0, -0.6, 0, 1.4, 24, 1.4, '#7a4a24'); }); } b.ball(0, -7.4, 0, 1.9, '#ffd23f', { n: 8 }); },
  // The slingshot.
  sling: b => { b.box(0, -10, 0, 4.4, 14, 4.4, '#8a5a34', { taper: 0.9 }); b.bar([0, 3, 0], [-7, 13, 0], 3.6, '#a06a3e'); b.bar([0, 3, 0], [7, 13, 0], 3.6, '#a06a3e'); for (const x of [-1, 1]) { b.cyl(x * 7.3, 12, 0, 2.4, 2.4, 3, 8, '#e8243f'); b.bar([x * 7, 13, 0], [0, 7, 7], 1.1, '#2b2f45'); } b.box(0, 5, 7, 5, 4, 1.4, '#2b2f45'); b.box(0, -8, 0, 5, 2, 5, '#ffd23f'); },
  // The skateboard.
  skate: b => { b.box(0, -0.6, 0, 34, 2.2, 11, '#e8243f', { top: '#23223a' }); for (const s of [-1, 1]) { b.at(s * 17, 0.4, 0, { rz: s * 0.42 }, () => b.box(s * 4, -0.8, 0, 9, 2.1, 10, '#e8243f', { top: '#23223a' })); b.box(s * 11, -3.4, 0, 3, 3, 8, '#c9d2e8'); for (const z of [-1, 1]) b.cyl(s * 11, -4.6, z * 4.6 - 1.4, 3.4, 3.4, 2.8, 12, '#ffd23f', { rx: Math.PI / 2 }); } b.box(0, 1.8, 0, 14, 0.4, 5, '#2de2ff', { e: 0.8 }); },
  // Small food: a rice ball and a burger.
  onigiri: b => { b.slab([[-11, -9], [11, -9], [12, -6], [3, 10], [-3, 10], [-12, -6]], -4.4, 4.4, '#f7f4ea', { side: '#e6e0cc' }); b.box(0, -9.2, 0, 11, 9, 9.4, '#1d2b24'); for (const [x, y] of [[-5, 3], [2, 5], [6, -1], [-1, 1]]) b.box(x, y, 4.5, 1.3, 1, 0.4, '#23223a'); },
  burger: b => { b.cyl(0, -10, 0, 9.6, 11, 4.4, 16, '#d8903a'); b.cyl(0, -5.8, 0, 11.6, 11.6, 2, 16, '#5dc94a'); b.cyl(0, -4, 0, 11, 11, 3.4, 16, '#6a3319'); b.box(0, -0.8, 0, 17, 1, 17, '#ffc53a', { ry: 0.6 }); b.cyl(0, 0, 0, 11.2, 10.6, 1.8, 16, '#e8443f'); b.ball(0, 1.8, 0, 11, '#e8a24a', { n: 16, m: 8, sy: 0.72 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 2 + i * 0.75; b.box(Math.cos(a) * r, 9.4 - i * 0.45, Math.sin(a) * r, 1.6, 0.8, 0.9, '#fff3d6', { ry: a }); } },
  // The heart: extra life, straight off the arcade screen.
  heart: b => { const H = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']; H.forEach((r, y) => [...r].forEach((q, x) => { if (q === '#') b.box((x - 3) * 4, 8 - y * 4, 0, 4, 4, 6, y === 1 && x === 1 ? '#ffffff' : '#ff3b6b', { e: 0.8 }); })); },
  // The cups: the XXL soda and the espresso.
  soda: b => { b.cyl(0, -13, 0, 7.4, 10.6, 22, 18, '#e8243f'); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.at(0, -12.6, 0, { ry: a }, () => b.box(0, 0, 8.7, 2.6, 20, 0.8, '#fff3d6', { rx: 0.144 })); } b.cyl(0, 9, 0, 11.4, 11.4, 2.2, 18, '#f4f7ff'); b.bar([2, 10, 0], [6, 24, 0], 2, '#2de2ff'); b.bar([6, 24, 0], [12, 26, 0], 2, '#2de2ff'); b.box(0, -5, 10, 9, 7, 0.8, '#ffd23f', { e: 0.6 }); b.at(0, -5, 10.6, {}, () => { b.box(-1.4, 1.2, 0, 1.6, 4.4, 0.5, '#e8243f'); b.box(1.6, 1.2, 0, 1.6, 4.4, 0.5, '#e8243f'); }); },
  espresso: b => { b.cyl(0, -8, 0, 9.4, 10, 1.6, 18, '#f4f7ff'); b.cyl(0, -6.2, 0, 4, 6.2, 9.6, 14, '#ffffff', { top: '#5a2f16' }); b.ring(7, -1, 0, 2.8, 1.4, 1.4, 12, '#ffffff'); b.cyl(0, -1, 0, 5.5, 5.8, 1.6, 14, '#2de2ff', { e: 0.4 }); for (const [x, k] of [[-1.6, 0], [1.4, 0.5]]) b.bar([x, 4.6, 0], [x + 1.6, 9 + k * 3, 0], 0.7, '#dfe6f4', { e: 0.4 }); },
  // The feather.
  feather: b => b.at(0, 1, 0, { rz: 0.5 }, () => { b.bar([0, -10, 0], [0, 15, 0], 1.1, '#fff3d6'); for (let i = 0; i < 9; i++) { const y = -4 + i * 2.1, w = 3 + Math.sin((i + 1) / 9.6 * 3.14) * 6; for (const s of [-1, 1]) b.at(0, y, 0, { rz: s * -0.72 }, () => b.box(s * w / 2, 0, 0, w, 1.9, 0.7, i > 6 ? '#2de2ff' : '#ffffff', { e: 0.25 })); } }),
  // The capsule machine's ball, and what may be in it.
  gacha: b => { b.ball(0, 0, 0, 10, '#f4f7ff', { n: 18, m: 11, shade: '#cfe0ff' }); b.cyl(0, -11, 0, 3.6, 8, 3.4, 18, '#1fb8a8'); b.cyl(0, -7.6, 0, 8, 10.7, 6.2, 18, '#2de2c8', { top: '#f4f7ff' }); for (const [x, y, w, h] of [[0, 8, 4.4, 1.4], [2.4, 5.6, 1.4, 2.8], [1.2, 4, 1.4, 2], [0.4, 2.4, 1.4, 1.8], [0.4, 0, 1.4, 1.4]]) b.box(x, y - 0.6, 10.1 - Math.max(0, y - 4) * 0.5, w, h, 1, '#ff4f8b', { e: 0.6 }); b.cyl(0, 9.4, 0, 1.6, 1.2, 1.8, 8, '#ffd23f'); },
  // A plush dragon that spits fire.
  flamer: b => { b.ball(0, -5, 0, 11, '#ff7a2e', { n: 12, sy: 0.95 }); b.ball(0, -7, 5, 7.6, '#ffe0a0', { n: 10 }); b.ball(2, 8, 2, 8.4, '#ff7a2e', { n: 12 }); b.box(9, 4, 2, 7, 5, 7, '#ff9a4a'); b.ball(12.4, 7, 4.2, 1.2, '#23223a', { n: 6 }); for (const z of [-3, 5]) { b.ball(5.6, 11.6, z * 0.9 + 1.4, 2.2, '#ffffff', { n: 8 }); b.ball(7.2, 11.6, z * 0.9 + 1.6, 1.1, '#0b0e22', { n: 6 }); b.cyl(0, 14, z, 1.9, 0, 6, 6, '#ffd23f'); } for (const s of [-1, 1]) { b.ball(s * 5.6, -14, 4, 3.4, '#ff9a4a', { n: 8, sy: 0.6 }); b.at(-6, 4, s * 7, { ry: s * 0.5, rz: 0.5 }, () => b.slab([[0, 0], [-12, 8], [-9, 0], [-12, -4]], -0.6, 0.6, '#e8243f')); } b.bar([-9, -9, 0], [-19, -4, 0], 4, '#ff7a2e'); b.cyl(-20, -5, 0, 3.4, 0, 7, 6, '#ffd23f', { rz: 0.9, e: 0.8 }); },
  // A pinball that found its own legs.
  pinball: b => { b.ball(0, 0, 0, 14.6, '#c9d2e8', { n: 18, m: 11, shade: '#7a84a8' }); for (const x of [-4.6, 4.6]) { b.ball(x, 3, 12.4, 3.6, '#ffffff', { n: 10 }); b.ball(x + 0.6, 3, 15.2, 1.7, '#0b0e22', { n: 8 }); } b.box(0, -6, 13, 9, 2, 1.6, '#0b0e22'); b.ring(0, 0, 0, 15.2, 1.6, 2, 24, '#ff4f8b', { e: 1.2, }); b.box(-4.6, 7.4, 13.4, 5, 1.4, 1.2, '#0b0e22', { rz: -0.4 }); b.box(4.6, 7.4, 13.4, 5, 1.4, 1.2, '#0b0e22', { rz: 0.4 }); },
  // A snow globe's own little cloud.
  frost: b => { for (const [x, y, z, r] of [[0, 0, 0, 12], [-10, -4, 0, 8.6], [10, -4, 1, 9], [-4, 7, -1, 8], [6, 6, 0, 7.4], [0, -10, 0, 8]]) b.ball(x, y, z, r, '#e4f6ff', { n: 10, shade: '#9fd4ff', e: 0.25 }); for (const x of [-4, 4]) b.ball(x, 1.4, 11.4, 1.9, '#14304a', { n: 8 }); b.box(0, -5, 11.4, 5, 1.4, 1, '#14304a'); for (let i = 0; i < 4; i++) b.cyl(-9 + i * 6, -17.6, 2, 0.4, 1.8, 6, 6, '#bff4ff', { e: 0.8 }); },
  // The music box with the ballerina: a lullaby nobody can stay awake for.
  lullaby: b => { b.box(0, -14, 0, 26, 11, 18, '#7a2fd0', { top: '#a66bff' }); b.box(0, -11, 9.2, 20, 5, 0.6, '#ffd23f', { e: 0.5 }); b.at(0, -3, -9, { rx: -0.5 }, () => b.box(0, 0, 0, 26, 15, 1.6, '#a66bff')); b.cyl(0, -3, 0, 5, 5, 1.2, 14, '#ffd23f', { e: 0.4 }); b.cyl(0, -2, 0, 0.8, 0.8, 6, 6, '#ffd8c2'); b.cyl(0, 3, 0, 7, 1.6, 4, 14, '#ffd0ee', { e: 0.3 }); b.cyl(0, 6, 0, 1.6, 1.4, 4.6, 8, '#ff9ec4'); b.ball(0, 13, 0, 2.6, '#ffd8c2', { n: 8 }); b.ball(0, 15.2, 0, 1.6, '#5a2f16', { n: 6 }); b.bar([0, 9, 0], [-4, 17, 0], 1, '#ffd8c2'); b.bar([0, 9, 0], [4, 17, 0], 1, '#ffd8c2'); b.bar([13, -9, 0], [17, -9, 0], 1.6, '#c9d2e8'); b.bar([17, -9, 0], [17, -3, 0], 1.6, '#c9d2e8'); },
});
Object.assign(ITEM_MODELS, GADGET_MODELS);
// How an item sits or flies: { ry, rx, rz, dy }. state: 'ground' | 'air' | 'held' | 'thrown' | 'live'.
const LIVELY = {   // how the creatures and whatever is awake move
  tramp: () => ({ rx: 0, ry: 0, rz: 0, dy: 0 }), teeth: (t, s) => ({ rx: 0, ry: (s > 0 ? Math.PI : 0) - 0.35, rz: Math.sin(t * 26) * 0.1, dy: Math.abs(Math.sin(t * 13)) * 3 }), jack: (t, s) => ({ rx: 0, ry: -0.35 * s, rz: Math.sin(t * 4) * 0.02, dy: 0 }), potato: t => ({ rx: 0, ry: t * 2, rz: Math.sin(t * 20) * 0.12, dy: Math.abs(Math.sin(t * 9)) * 2 }),
  flamer: (t, s) => ({ rx: 0, ry: s < 0 ? Math.PI : 0, rz: Math.sin(t * 9) * 0.06, dy: Math.abs(Math.sin(t * 6)) * 2 }), pinball: (t, s) => ({ rx: 0, ry: -0.3 * s, rz: -s * t * 5, dy: 0 }),
  frost: t => ({ rx: 0, ry: Math.sin(t) * 0.4, rz: 0, dy: Math.sin(t * 3) * 3 }), lullaby: t => ({ rx: 0, ry: Math.sin(t * 1.5) * 0.5, rz: Math.sin(t * 7) * 0.03, dy: 0 }),
};
export function itemPose(type, state, t, vx, seed) {
  const s = Math.sign(vx) || 1;
  if (type === 'vinyl') return state === 'thrown' ? { rx: 0.42, ry: -s * t * 34, rz: 0.1 * s, dy: 0 } : state === 'ground' ? { rx: 1.2, ry: t * 1.6, rz: 0, dy: 3 } : { rx: 1.25, ry: t * 3, rz: 0, dy: 0 };
  if (type === 'skate' && state === 'thrown') return { rx: 0, ry: s < 0 ? 3.1 : 0.05, rz: Math.sin(t * 30) * 0.03, dy: 0 };
  if (state === 'live' && LIVELY[type]) return LIVELY[type](t, s, seed);
  if (type === 'duck' && state === 'thrown') return { rx: 0, ry: s > 0 ? -0.4 : Math.PI + 0.4, rz: Math.sin(t * 11) * 0.22, dy: 0 };
  if (type === 'heart') return { rx: 0, ry: t * 1.8 + seed, rz: 0, dy: state === 'ground' ? 3 + Math.sin(t * 3 + seed) * 2 : 0 };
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
  else if (type === 'bat') { c.rotate(-0.25); box(-22, -2, 14, 4, '#e8243f'); box(-8, -3, 12, 6, '#aeb7d2'); box(4, -4.6, 18, 9.2, '#dfe6f4'); }
  else if (type === 'neon') { c.rotate(-0.25); box(-20, -3.6, 11, 7.2, '#3a4166'); box(-9, -3, 30, 6, '#ff4fd8'); c.fillStyle = '#fff0fb'; c.fillRect(-7, -1, 26, 2); }
  else if (type === 'fan') { c.beginPath(); c.moveTo(0, 8); c.arc(0, 8, 21, -Math.PI + 0.62, -0.62); c.closePath(); c.stroke(); c.fillStyle = '#fff3d6'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = '#e8243f'; c.beginPath(); for (let i = 0; i < 7; i++) { const a = -Math.PI + 0.62 + i * 0.316; c.moveTo(0, 8); c.lineTo(Math.cos(a) * 20, 8 + Math.sin(a) * 20); } c.stroke(); }
  else if (type === 'sling') { c.beginPath(); c.moveTo(0, 10); c.lineTo(0, -1); c.lineTo(-7, -10); c.moveTo(0, -1); c.lineTo(7, -10); c.lineWidth = 7; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = '#a06a3e'; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#2b2f45'; c.beginPath(); c.moveTo(-7, -10); c.lineTo(0, -4); c.lineTo(7, -10); c.stroke(); }
  else if (type === 'skate') { c.beginPath(); c.moveTo(-22, -5); c.lineTo(-15, 0); c.lineTo(15, 0); c.lineTo(22, -5); c.lineWidth = 7; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = '#e8243f'; c.stroke(); c.strokeStyle = ink; c.lineWidth = 2; dot(-11, 5, 3.2, '#ffd23f'); dot(11, 5, 3.2, '#ffd23f'); }
  else if (type === 'onigiri') { c.beginPath(); c.moveTo(0, -11); c.lineTo(12, 8); c.lineTo(-12, 8); c.closePath(); c.stroke(); c.fillStyle = '#f7f4ea'; c.fill(); box(-5, 1, 10, 7, '#1d2b24'); }
  else if (type === 'burger') { box(-11, 4, 22, 5, '#d8903a'); box(-12, 1, 24, 3, '#5dc94a'); box(-11, -3, 22, 4, '#6a3319'); c.beginPath(); c.arc(0, -3, 11, Math.PI, 0); c.closePath(); c.stroke(); c.fillStyle = '#e8a24a'; c.fill(); }
  else if (type === 'heart') { c.beginPath(); c.moveTo(0, 11); c.bezierCurveTo(-20, -3, -10, -16, 0, -6); c.bezierCurveTo(10, -16, 20, -3, 0, 11); c.stroke(); c.fillStyle = '#ff3b6b'; c.fill(); c.fillStyle = '#ffffff'; c.fillRect(-7, -6, 3, 3); }
  else if (type === 'soda') { c.beginPath(); c.moveTo(-11, -9); c.lineTo(11, -9); c.lineTo(8, 13); c.lineTo(-8, 13); c.closePath(); c.stroke(); c.fillStyle = '#e8243f'; c.fill(); c.fillStyle = '#fff3d6'; c.fillRect(-2, -9, 4, 22); box(-12, -12, 24, 3, '#f4f7ff'); c.beginPath(); c.moveTo(3, -12); c.lineTo(7, -23); c.stroke(); }
  else if (type === 'espresso') { box(-9, 5, 18, 2.4, '#f4f7ff'); box(-5.5, -5, 11, 10, '#ffffff'); c.beginPath(); c.arc(7, 0, 3, -1.6, 1.6); c.stroke(); c.fillStyle = '#5a2f16'; c.fillRect(-5, -5, 10, 2.4); }
  else if (type === 'feather') { c.rotate(0.5); c.beginPath(); c.ellipse(0, -2, 5.4, 13, 0, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 14); c.lineTo(0, -12); c.stroke(); }
  else if (type === 'gacha') { dot(0, 0, r, '#f4f7ff'); c.beginPath(); c.arc(0, 0, r, 0.1, Math.PI - 0.1); c.closePath(); c.stroke(); c.fillStyle = '#2de2c8'; c.fill(); c.fillStyle = '#ff4f8b'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.fillText('?', 0, -1); }
  else if (type === 'flamer') { dot(-2, 4, 11, '#ff7a2e'); dot(3, -8, 8, '#ff7a2e'); box(8, -9, 7, 5, '#ff9a4a'); dot(4, -10, 1.6, '#0b0e22'); }
  else if (type === 'pinball') { dot(0, 0, r, '#c9d2e8'); dot(-4.6, -2, 3, '#ffffff'); dot(4.6, -2, 3, '#ffffff'); c.fillStyle = '#0b0e22'; c.fillRect(-5, 5, 10, 2); }
  else if (type === 'frost') { dot(-9, 3, 8, '#e4f6ff'); dot(9, 3, 8, '#e4f6ff'); dot(0, -2, 12, '#e4f6ff'); c.fillStyle = '#14304a'; c.fillRect(-5, -3, 3, 3); c.fillRect(3, -3, 3, 3); }
  else if (type === 'lullaby') { box(-13, 2, 26, 12, '#7a2fd0'); box(-9, 5, 18, 4, '#ffd23f'); dot(0, -10, 3, '#ffd8c2'); box(-5, -5, 10, 5, '#ffd0ee'); }
  else if (type === 'capsule' || !gadgetIcon(c, type, r, t, ink)) { dot(0, 0, r, '#e8c84a'); box(-r, -1.6, r * 2, 3.2, '#e8443f'); }
  c.restore();
}
export const ITEM_GLOW = { capsule: '#ffd23f', boombox: '#ff5ab0', disco: '#cfe0ff', vinyl: '#ff4f8b', cabinet: '#2de2ff', ramen: '#ffb84a', mixtape: '#ffd23f', bat: '#dfe6f4', neon: '#ff4fd8', fan: '#fff3d6', sling: '#c98f56', skate: '#ff7a6a', onigiri: '#f7f4ea', burger: '#ffc53a', heart: '#ff3b6b', soda: '#ff7a6a', espresso: '#2de2ff', feather: '#cfe0ff', gacha: '#2de2c8', flamer: '#ff8a2e', pinball: '#ff4f8b', frost: '#bff4ff', lullaby: '#a66bff' };
Object.assign(ITEM_GLOW, GADGET_GLOW);
export function propTint(type, k) { return mixColor(ITEM_GLOW[type] || '#ffffff', '#ffffff', 0.2).map(v => v * k); }
