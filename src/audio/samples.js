// Every sample the game plays, as recipes for src/audio/dsp.js. A sample is baked when it is first needed (or in quiet moments before) and kept.
// One-shots return a Float32Array (or [left, right]); tones are loops at several pitches, see TONES.
import { bakeLayers, toPeak, inRoom, loopTone } from './dsp.js';
const mono = (seed, layers) => toPeak(bakeLayers(layers, seed), 0.95);
const roomy = (seed, room, layers) => toPeak(inRoom(bakeLayers(layers, seed, room.more || 0.3), room), 0.95);
const backwards = c => c.map(x => x.slice().reverse());
const bell = (seed, notes, d, g = 1) => notes.map(([hz, at], i) => ({ w: 'sine', f: hz, at, d, g: g * (1 - i * 0.12), fm: [3.5, 0.9] }));
const stab = (seed, third) => roomy(seed, { time: 2, size: 1.25, wet: 0.3, damp: 0.3, more: 0.9 }, [[1, 0.9], [2, 1], [3, 0.7], [4, 0.9], [4 * third, 0.7], [6, 0.7], [8, 0.55], [8 * third, 0.35]].flatMap(([k, g]) => [0.996, 1.005].map(u => ({ w: 'saw', f: [111.3 * k * u, 110 * k * u], s: 0.04, a: 0.004, h: 0.05, d: 0.5, lp: [8500, 900], g: g * 0.5 }))).concat([{ w: 'noise', bp: 3000, q: 0.5, d: 0.05, g: 0.9 }, { w: 'sine', f: [150, 55], s: 0.05, h: 0.04, d: 0.5, drive: 2.4, g: 1.6 }]));
export const SAMPLES = {
  // ---- a blow, layer by layer: contact (the first thousandths of a second), body (what hits what), low end (a kick drum with a bass under it), tail (the room)
  click1: () => mono(3, [{ w: 'noise', hp: 3600, d: 0.014, g: 0.9 }, { w: 'sine', f: [3400, 1300], s: 0.006, d: 0.022, g: 0.6 }]),
  click2: () => mono(4, [{ w: 'noise', bp: 4800, q: 0.6, d: 0.012 }, { w: 'tri', f: [2700, 900], s: 0.007, d: 0.026, g: 0.55 }]),
  crack: () => mono(5, [{ w: 'noise', bp: [2700, 1500], q: 0.7, d: 0.05, drive: 4 }, { w: 'square', f: [1900, 260], s: 0.012, d: 0.035, g: 0.45 }, { w: 'noise', hp: 5200, at: 0.004, d: 0.03, g: 0.5 }]),
  punch1: () => mono(6, [{ w: 'noise', bp: [1500, 720], d: 0.03, drive: 2.5 }, { w: 'noise', bp: [1250, 640], at: 0.007, d: 0.035, drive: 2.5, g: 0.9 }, { w: 'noise', bp: [1100, 480], at: 0.015, d: 0.11, drive: 2, g: 0.8 }, { w: 'tri', f: [340, 118], s: 0.05, d: 0.13, drive: 1.8, g: 0.85 }]),
  punch2: () => mono(7, [{ w: 'noise', bp: [1700, 800], d: 0.026, drive: 3 }, { w: 'noise', bp: [1000, 520], at: 0.01, d: 0.13, drive: 2, g: 0.85 }, { w: 'tri', f: [300, 105], s: 0.06, d: 0.14, drive: 2, g: 0.9 }]),
  slab1: () => mono(8, [{ w: 'noise', bp: [760, 270], q: 0.7, d: 0.2, drive: 3.5 }, { w: 'tri', f: [190, 60], s: 0.08, d: 0.24, drive: 2.6 }, { w: 'noise', hp: 2300, d: 0.03, g: 0.35 }, { w: 'noise', bp: 1300, q: 1.2, at: 0.03, d: 0.3, am: [70, 1, 1], g: 0.3 }]),
  slab2: () => mono(9, [{ w: 'noise', bp: [900, 240], q: 0.7, d: 0.17, drive: 3.5 }, { w: 'tri', f: [165, 55], s: 0.09, d: 0.26, drive: 2.8 }, { w: 'noise', bp: 1700, q: 1, at: 0.04, d: 0.26, am: [90, 1, 1], g: 0.28 }]),
  snap1: () => mono(10, [{ w: 'noise', bp: [4300, 2300], q: 0.9, d: 0.03 }, { w: 'noise', bp: [3400, 1900], q: 0.9, at: 0.011, d: 0.05, g: 0.8 }, { w: 'tri', f: [1000, 420], s: 0.02, d: 0.06, g: 0.7 }]),
  snap2: () => mono(11, [{ w: 'noise', bp: [3900, 2000], q: 0.9, d: 0.045 }, { w: 'tri', f: [1150, 470], s: 0.018, d: 0.06, g: 0.75 }]),
  zap1: () => mono(12, [{ w: 'noise', bp: [5600, 1700], q: 2.2, d: 0.22, am: [210, 0.95, 1], drive: 2 }, { w: 'saw', f: [2100, 190], s: 0.1, d: 0.17, fm: [1.41, 2.6], bp: [3200, 700], drive: 2, g: 0.8 }, { w: 'square', f: 118, am: [59, 0.9], bp: 900, d: 0.24, g: 0.45, drive: 2 }]),
  zap2: () => mono(13, [{ w: 'noise', bp: [4300, 2400], q: 2.2, d: 0.19, am: [260, 0.95, 1], drive: 2 }, { w: 'saw', f: [1500, 260], s: 0.07, d: 0.15, fm: [2.23, 2.2], bp: [3800, 900], drive: 2, g: 0.85 }]),
  blade1: () => mono(14, [{ w: 'noise', bp: [5200, 8200], q: 1.1, d: 0.06, g: 0.9 }, { w: 'metal', f: 1730, d: 0.42, g: 0.75 }, { w: 'noise', bp: [1300, 700], d: 0.07, drive: 2, g: 0.6 }, { w: 'sine', f: [5300, 4900], d: 0.2, g: 0.12 }]),
  blade2: () => mono(15, [{ w: 'noise', bp: [6400, 3800], q: 1.1, d: 0.07, g: 0.9 }, { w: 'metal', f: 1490, d: 0.36, g: 0.8 }, { w: 'noise', bp: [1500, 800], d: 0.06, drive: 2, g: 0.55 }]),
  soft1: () => mono(16, [{ w: 'sine', f: [470, 165], s: 0.055, d: 0.13 }, { w: 'noise', lp: [900, 300], d: 0.05, g: 0.5 }, { w: 'tri', f: [940, 360], s: 0.04, d: 0.06, g: 0.22 }]),
  soft2: () => mono(17, [{ w: 'sine', f: [420, 150], s: 0.06, d: 0.14 }, { w: 'noise', lp: [800, 260], d: 0.06, g: 0.5 }]),
  low1: () => mono(18, [{ w: 'sine', f: [190, 78], s: 0.05, d: 0.12, drive: 2 }]),
  low2: () => mono(19, [{ w: 'sine', f: [290, 56], s: 0.09, h: 0.03, d: 0.2, drive: 3 }, { w: 'sine', f: 56, at: 0.03, a: 0.02, d: 0.2, g: 0.35 }]),
  low3: () => mono(20, [{ w: 'sine', f: [370, 47], s: 0.12, h: 0.05, d: 0.32, drive: 4 }, { w: 'sine', f: 47, at: 0.06, a: 0.03, d: 0.4, g: 0.4 }]),
  gate: () => roomy(21, { time: 1.7, size: 1.15, damp: 0.25, wet: 1, dry: 0, gate: 0.21, more: 0.26 }, [{ w: 'noise', bp: [1900, 700], q: 0.5, d: 0.06 }]),
  spark: () => mono(22, [{ w: 'noise', bp: [2600, 6200], q: 1.6, a: 0.004, d: 0.14 }, { w: 'saw', f: [620, 250], d: 0.16, lp: [2600, 500], g: 0.6, drive: 2 }]),
  // ---- air
  whoosh1: () => mono(23, [{ w: 'noise', bp: [900, 2300], q: 1.3, s: 0.16, a: 0.045, d: 0.09 }, { w: 'noise', hp: 4200, a: 0.05, d: 0.05, g: 0.35 }]),
  whoosh2: () => mono(24, [{ w: 'noise', bp: [380, 1300], q: 1.2, s: 0.3, a: 0.09, d: 0.2 }, { w: 'noise', bp: [1500, 3600], q: 1.2, s: 0.25, a: 0.1, d: 0.12, g: 0.5 }, { w: 'sine', f: [70, 120], a: 0.09, d: 0.16, g: 0.5 }]),
  ringair: () => mono(25, [{ w: 'metal', f: [2600, 3100], a: 0.03, d: 0.22 }, { w: 'noise', bp: [5200, 8800], q: 2, a: 0.03, d: 0.1, g: 0.6 }]),
  // ---- body noises and gestures
  thud1: () => mono(26, [{ w: 'noise', lp: [900, 240], d: 0.055 }, { w: 'sine', f: [130, 62], s: 0.04, d: 0.1, drive: 1.5 }]),
  thud2: () => mono(27, [{ w: 'noise', lp: [700, 170], d: 0.12, drive: 2 }, { w: 'sine', f: [120, 42], s: 0.06, h: 0.02, d: 0.3, drive: 2.6 }, { w: 'noise', bp: 1500, q: 1.2, at: 0.03, d: 0.22, am: [60, 1, 1], g: 0.22 }]),
  grip: () => mono(28, [{ w: 'noise', bp: 1100, q: 0.9, a: 0.008, d: 0.09, am: [160, 0.7, 1] }, { w: 'tri', f: [190, 260], d: 0.08, g: 0.6 }, { w: 'noise', lp: 500, at: 0.05, d: 0.05, g: 0.8 }]),
  rise: () => mono(29, [{ w: 'tri', f: [400, 660], s: 0.12, a: 0.006, d: 0.12, lp: 2600 }, { w: 'saw', f: [402, 664], s: 0.12, a: 0.006, d: 0.09, lp: [900, 2400], g: 0.35 }]),
  bubble: () => mono(30, [{ w: 'sine', f: [420, 900], s: 0.1, a: 0.004, d: 0.12, fm: [0.5, 0.5] }]),
  cry: () => mono(31, [{ w: 'saw', f: [640, 250], s: 0.5, a: 0.02, h: 0.05, d: 0.42, bp: [1250, 700], q: 1.6, drive: 1.5 }, { w: 'saw', f: [644, 252], s: 0.5, a: 0.02, h: 0.05, d: 0.36, bp: [2700, 2100], q: 3, g: 0.5 }, { w: 'tri', f: [640, 250], s: 0.5, a: 0.02, h: 0.05, d: 0.4, g: 0.5, am: [7, 0.25] }]),
  tok: () => mono(32, [{ w: 'tri', f: [760, 390], s: 0.03, d: 0.07 }, { w: 'metal', f: 1900, d: 0.24, g: 0.22 }, { w: 'noise', bp: 2100, d: 0.025, g: 0.6 }, { w: 'sine', f: [180, 95], d: 0.09, g: 0.6 }]),
  shatter: () => roomy(33, { time: 1.4, size: 0.8, wet: 0.25, more: 0.5 }, [{ w: 'noise', hp: [2600, 5200], d: 0.4, am: [120, 0.8, 1] }, { w: 'sine', f: [330, 46], s: 0.3, h: 0.05, d: 0.55, drive: 2.6 }, ...[0, 0.03, 0.05, 0.09, 0.13, 0.16, 0.21, 0.28].map((at, i) => ({ w: 'metal', f: 1500 + (i * 977) % 2300, at, d: 0.3, g: 0.4 }))]),
  ping: () => roomy(34, { time: 0.8, size: 0.6, wet: 0.2, more: 0.3 }, [{ w: 'noise', bp: 3200, d: 0.02, g: 0.7 }, { w: 'sine', f: [660, 990], s: 0.05, d: 0.16, fm: [2, 0.6] }]),
  tick: () => mono(35, [{ w: 'sine', f: 1320, d: 0.05, fm: [2.76, 0.5] }, { w: 'noise', hp: 5000, d: 0.008, g: 0.4 }]),
  sparkle: () => roomy(36, { time: 1.6, size: 0.9, wet: 0.3, damp: 0.1, more: 0.6 }, [...bell(0, [[1568, 0], [2093, 0.06], [3136, 0.12]], 0.34), { w: 'noise', hp: 8000, a: 0.03, d: 0.2, g: 0.14 }]),
  heal: () => roomy(37, { time: 1.4, size: 0.9, wet: 0.3, more: 0.5 }, bell(0, [[523, 0], [659, 0.07], [784, 0.14], [1047, 0.21]], 0.34)),
  star: () => roomy(38, { time: 1.2, size: 0.8, wet: 0.25, more: 0.4 }, [659, 784, 988, 1319, 1568].map((f, i) => ({ w: 'saw', f, at: i * 0.07, d: 0.24, lp: [6000, 1200], g: 0.7, fm: [1.003, 0.02] }))),
  horn: () => roomy(39, { time: 1.6, size: 1.2, wet: 0.3, more: 0.7 }, [0, 0.46].flatMap((at, k) => [311, 370, 466, 554].map((f, i) => ({ w: 'saw', f: [f * 0.985, f], s: 0.1, at, a: 0.03, h: k ? 0.62 : 0.24, d: 0.16, lp: 2300, drive: 2, g: 0.6 - i * 0.05 })))),
  uitick: () => mono(40, [{ w: 'sine', f: [1100, 820], s: 0.03, d: 0.07, fm: [2, 0.8] }, { w: 'noise', hp: 6000, d: 0.008, g: 0.3 }, { w: 'sine', f: [240, 150], d: 0.05, g: 0.5 }]),
  uiyes: () => roomy(41, { time: 0.9, size: 0.7, wet: 0.22, more: 0.35 }, [[392, 0], [587, 0.05], [784, 0.1]].map(([f, at]) => ({ w: 'saw', f, at, d: 0.26, lp: [5200, 900], drive: 1.4 }))),
  uino: () => mono(42, [{ w: 'saw', f: [330, 220], s: 0.08, d: 0.16, lp: [2200, 500], drive: 1.6 }]),
  // ---- explosions and knock-outs
  boomlow: () => mono(43, [{ w: 'sine', f: [150, 27], s: 0.5, h: 0.1, d: 1.2, drive: 3 }, { w: 'noise', lp: [420, 60], d: 0.9, drive: 2, g: 0.8 }]),
  blast: () => roomy(44, { time: 2.4, size: 1.3, wet: 0.3, more: 1.1 }, [{ w: 'noise', lp: [9000, 260], s: 0.8, d: 1, drive: 2.5 }, { w: 'noise', bp: [2600, 500], q: 0.6, d: 0.14, drive: 4 }, { w: 'noise', bp: 1500, q: 1, at: 0.12, d: 0.8, am: [38, 1, 1], g: 0.4 }]),
  orch: () => stab(45, 1.1892), orchmaj: () => stab(45, 1.2599),   // the orchestra stab of the 80s on A (110 Hz), minor and major
  // ---- drums
  kick: () => mono(50, [{ w: 'noise', hp: 3000, d: 0.007, g: 0.5 }, { w: 'tri', f: [520, 150], s: 0.02, d: 0.035, g: 0.6 }, { w: 'sine', f: [190, 49], s: 0.06, h: 0.03, d: 0.22, drive: 2 }]),
  hardkick: () => { const x = bakeLayers([{ w: 'sine', f: [1700, 49], s: 0.07, h: 0.07, d: 0.22, drive: 5 }, { w: 'noise', hp: 2500, d: 0.01, g: 0.6 }, { w: 'tri', f: [900, 200], s: 0.02, d: 0.05, drive: 4, g: 0.6 }, { w: 'sine', f: [330, 98], s: 0.05, at: 0.004, h: 0.05, d: 0.16, drive: 5, g: 0.35 }], 51); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 1.8); return toPeak(x, 0.95); },   // hardstyle: a knock, then a distorted tail at 49 Hz (G1)
  snare: () => roomy(52, { time: 1.6, size: 1.1, damp: 0.2, wet: 0.45, gate: 0.2, more: 0.2 }, [{ w: 'tri', f: [290, 185], s: 0.03, d: 0.11, drive: 1.6 }, { w: 'noise', hp: 1100, d: 0.17, drive: 1.6, g: 0.8 }, { w: 'noise', bp: 4600, d: 0.08, g: 0.6 }]),   // with the gated room of the 80s
  clap: () => roomy(53, { time: 1.1, size: 0.8, wet: 0.3, gate: 0.18, more: 0.2 }, [0, 0.011, 0.021].map((at, i) => ({ w: 'noise', bp: 1500, q: 0.9, at, d: i < 2 ? 0.018 : 0.17, drive: 2 }))),
  hat: () => mono(54, [{ w: 'noise', hp: 8200, d: 0.04 }, { w: 'metal', f: 4100, d: 0.035, g: 0.35 }]),
  ohat: () => mono(55, [{ w: 'noise', hp: 7600, d: 0.3 }, { w: 'metal', f: 3900, d: 0.25, g: 0.35 }]),
  ride: () => mono(56, [{ w: 'metal', f: 2900, d: 0.7 }, { w: 'noise', hp: 9000, d: 0.35, g: 0.4 }]),
  crash: () => roomy(57, { time: 2, size: 1, wet: 0.2, damp: 0.1, more: 0.4 }, [{ w: 'noise', hp: [2600, 5200], d: 1.9 }, { w: 'metal', f: 2450, d: 1.2, g: 0.3 }, { w: 'noise', bp: 3800, d: 0.1, g: 0.6 }]),
  swell: () => backwards(roomy(58, { time: 2, size: 1, wet: 0.2, damp: 0.1, more: 0 }, [{ w: 'noise', hp: [2200, 6000], d: 1.9 }, { w: 'metal', f: 2300, d: 1.4, g: 0.3 }])),
  tom: () => mono(59, [{ w: 'sine', f: [230, 98], s: 0.09, d: 0.36, drive: 1.8 }, { w: 'noise', bp: 1500, d: 0.03, g: 0.5 }]),
  timp: () => roomy(60, { time: 2, size: 1.3, wet: 0.22, more: 0.8 }, [[1, 1], [1.5, 0.6], [1.99, 0.45], [2.44, 0.3]].map(([k, g]) => ({ w: 'sine', f: [98 * k * 1.04, 98 * k], s: 0.06, d: 1.3 / k, g })).concat([{ w: 'noise', lp: [1500, 200], d: 0.06, g: 0.7 }])),   // tuned to G2 (98 Hz)
  taiko: () => roomy(61, { time: 1.4, size: 1.3, wet: 0.25, more: 0.6 }, [{ w: 'sine', f: [125, 58], s: 0.07, h: 0.02, d: 0.5, drive: 2.2 }, { w: 'noise', lp: [1700, 260], d: 0.07, drive: 1.5 }, { w: 'tri', f: [260, 120], d: 0.06, g: 0.4 }]),
  clank: () => roomy(62, { time: 1.2, size: 0.9, wet: 0.25, more: 0.5 }, [{ w: 'metal', f: 620, d: 0.4 }, { w: 'metal', f: 1370, d: 0.22, g: 0.6 }, { w: 'noise', bp: 2600, d: 0.03, drive: 3 }]),   // a hammer on a girder
  riser: () => backwards(toPeak(inRoom(bakeLayers([{ w: 'noise', bp: [8200, 420], q: 1.1, s: 5, d: 3.6 }, { w: 'saw', f: [880, 220], s: 5, d: 3.4, lp: [5200, 500], g: 0.35 }], 63), { time: 1, wet: 0.2 }), 0.95)),
  impact: () => roomy(64, { time: 2.8, size: 1.5, wet: 0.35, more: 1.4 }, [{ w: 'sine', f: [140, 32], s: 0.25, h: 0.1, d: 0.9, drive: 3 }, { w: 'noise', lp: [5000, 300], d: 0.5, drive: 2, g: 0.8 }]),
};
// ---- tones: loops at pitches four semitones apart; the player picks the nearest and corrects the rest by speed
const near = (f, c, w) => { const x = Math.log2(f / c) / w; return Math.exp(-x * x); };
const saws = (roll, top) => (k, f) => Math.pow(k, -roll) / Math.sqrt(1 + Math.pow(f / top, 4));
const TONES = {
  strings: { from: 40, to: 88, amp: (k, f) => Math.pow(k, -0.85) * (0.35 + near(f, 290, 0.6) + 0.8 * near(f, 1050, 0.7) + 0.95 * near(f, 3000, 0.7)) / Math.sqrt(1 + Math.pow(f / 8500, 4)), o: { smear: 24 } },   // a section of players: every overtone blurred, the wooden body around 300, 1000 and 2700 Hz
  choir: { from: 48, to: 76, amp: (k, f) => Math.pow(k, -0.9) * (0.06 + near(f, 760, 0.32) + 0.6 * near(f, 1180, 0.25) + 0.3 * near(f, 2850, 0.2) + 0.16 * near(f, 3700, 0.2)), o: { smear: 32 } },   // "aah"
  saw: { from: 48, to: 92, amp: saws(1, 9500), o: { voices: [-25, -15, -7, 0, 7, 16, 26], size: 32768, wide: 0.45 } },   // the supersaw of trance and hardstyle
  brass: { from: 44, to: 80, amp: (k, f) => Math.pow(k, -0.55) * (0.4 + near(f, 620, 0.9)) / Math.sqrt(1 + Math.pow(f / 3800, 4)), o: { voices: [-7, 0, 6], size: 32768, wide: 0.6 } },
  bass: { from: 26, to: 54, amp: (k, f) => (k === 1 ? 1.5 : 1) * Math.pow(k, -0.9) / Math.sqrt(1 + Math.pow(f / 1500, 4)), o: { voices: [0, 6], size: 32768, wide: 0.15 } },
  offbass: { from: 26, to: 50, amp: (k, f) => Math.pow(k, -0.45) * (0.6 + near(f, 260, 0.8)) / Math.sqrt(1 + Math.pow(f / 1100, 6)), o: { voices: [-5, 0, 7], size: 32768, wide: 0.1 } },   // the hard, hollow bass between two kicks
};
const PLUCKS = {   // one-shots at several pitches: overtones that die one after the other
  harp: { from: 48, to: 88, list: [1, 2, 3, 4, 5, 6, 8].map(k => [k, Math.pow(k, -1.3), 1.5 / (0.6 + k * 0.4)]), tap: 0.12 },
  bells: { from: 60, to: 92, list: [[1, 1, 1.6], [2.76, 0.45, 0.8], [5.4, 0.25, 0.4], [8.93, 0.1, 0.2]], tap: 0.06 },
  organ: { from: 48, to: 84, list: [[0.5, 0.4, 0.3], [1, 1, 0.32], [2, 0.7, 0.3], [3, 0.45, 0.26], [4, 0.35, 0.2], [6, 0.2, 0.16]], tap: 0.05 },
};
export const STEP_NOTES = 4;
export const hzOf = n => 440 * Math.pow(2, (n - 69) / 12);
export function toneAt(kind, note) { const T = TONES[kind] || PLUCKS[kind]; return Math.max(T.from, Math.min(T.to, T.from + Math.round((note - T.from) / STEP_NOTES) * STEP_NOTES)); }   // the baked pitch nearest to a note
export function bakeTone(kind, note) {   // -> { ch: [left, right] | [mono], hz, loop }
  const T = TONES[kind], hz = hzOf(note); if (T) { const q = loopTone(hz, T.amp, Object.assign({ seed: note * 31 + kind.length }, T.o)); return { ch: [q.l, q.r], hz: q.hz, loop: true }; }
  const P = PLUCKS[kind], long = hz > 700 ? 0.7 : 1; return { ch: [mono(note, P.list.map(([k, g, d]) => ({ w: 'sine', f: hz * k, d: d * long, g })).filter(l => l.f < 15000).concat([{ w: 'noise', bp: Math.min(9000, hz * 4), d: 0.02, g: P.tap }]))], hz, loop: false };
}
export function toneNotes(kind) { const T = TONES[kind] || PLUCKS[kind], o = []; for (let n = T.from; n <= T.to; n += STEP_NOTES) o.push(n); return o; }
