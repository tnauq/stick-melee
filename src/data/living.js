import { STAGES } from './stages.js';
import { Math } from '../sim/exact.js';
// The 23 stages of owner decision 47 (docs/concepts-1.0.md; original designs, all numbers are estimates). `lives` = src/sim/living.js plays them; what the fields mean is written there. dx = from the main stage's left edge (main and
// bodies too: from where it would stand in the middle), dy = above its top. A period or `every` of 60 = one second. hz = only while the hazards are on.
const lvAdd = (key, S) => { STAGES[key] = Object.assign({ lives: true }, S); };

// Two gondolas on a glass front, hung on one rope: weight pulls one down and the other up, by one ordinary jump at most.
lvAdd('windows', { name: 'Window Cleaners', blast: [-215, 215, 205, -112], main: { dx: -200, w: 330, depth: 40, scale: { mate: 1, max: 62, v: 1.5 } }, spawns: [-60, 460, 60, 340], bodies: [{ dx: 200, dy: 0, w: 330, depth: 40 }], plats: [{ dx: 75, dy: 205, w: 180 }] });

// A bowl: the ground runs up to both sides, the ledges are at the copings, a rail to grind in the middle.
lvAdd('halfpipe', { name: 'Halfpipe', blast: [-228, 228, 205, -110], main: { w: 380, depth: 90, ledges: [false, false] }, spawns: [-140, 140, -60, 60],
  bodies: [{ dx: 380, dy: 0, w: 110, slope: -0.42, depth: 90, ledges: [false, false] }, { dx: 490, dy: 46.2, w: 80, slope: -1.15, depth: 136.2, ledges: [false, false] }, { dx: 570, dy: 138.2, w: 92, depth: 228.2, ledges: [false, true] },
    { dx: -110, dy: 46.2, w: 110, slope: 0.42, depth: 136.2, ledges: [false, false] }, { dx: -190, dy: 138.2, w: 80, slope: 1.15, depth: 228.2, ledges: [false, false] }, { dx: -282, dy: 138.2, w: 92, depth: 228.2, ledges: [true, false] }], plats: [{ dx: 105, dy: 152, w: 170 }] });

// Two belts over the counter, in opposite directions. A plate that carries two wobbles for a second and drops them.
lvAdd('sushi', { name: 'Belt Sushi', blast: [-218, 218, 205, -110], main: { w: 640, depth: 90 }, spawns: [-150, 150, -70, 70],
  plats: [...[0, 0.25, 0.5, 0.75].map(phase => ({ dx: 0, dy: 122, w: 108, tip: { wobble: 60, back: 210 }, motion: { belt: { from: -420, to: 960, v: 1.15, phase } } })), ...[0, 0.333, 0.667].map(phase => ({ dx: 0, dy: 236, w: 108, tip: { wobble: 60, back: 210 }, motion: { belt: { from: -420, to: 960, v: -0.95, phase } } }))] });

// A frozen lake. Whoever comes down hard cracks the ice, the second time it breaks and stays open for ten seconds.
lvAdd('aurora', { name: 'Aurora', blast: [-240, 240, 200, -118], main: { w: 900, depth: 60 }, spawns: [-200, 200, -90, 90], ice: { panels: [[130, 128], [258, 128], [386, 128], [514, 128], [642, 128]], hard: 1.02, hits: 2, back: 600 }, plats: [{ dx: 96, dy: 126, w: 168 }, { dx: 636, dy: 126, w: 168 }] });

// A pier. The tide comes in and leaves nothing dry but three posts; in the water one is slow, and off the ground one floats.
lvAdd('hightide', { name: 'High Tide', blast: [-236, 236, 200, -112], main: { w: 860, depth: 90 }, spawns: [-190, 190, -80, 80], tide: { every: 3000, keys: [[0, -70], [900, -70], [1320, 64], [2160, 64], [2580, -70]], calm: -34, drift: 1.1, reach: 170 }, plats: [{ dx: 116, dy: 124, w: 112 }, { dx: 374, dy: 166, w: 112 }, { dx: 632, dy: 124, w: 112 }] });

// The skeleton of a dinosaur: the spine is the ground, the tail runs out to the left, the skull lifts its jaw once in a while.
lvAdd('bonehall', { name: 'Bone Hall', blast: [-230, 230, 205, -110], main: { w: 540, depth: 46 }, spawns: [-170, 170, -70, 70],
  plats: [{ dx: -232, dy: 74, w: 104, look: 'tail' }, { dx: -118, dy: 30, w: 104, look: 'tail' }, { dx: 180, dy: 178, w: 170, look: 'wing' }, { dx: 548, dy: 58, w: 84, look: 'neck' }, { dx: 636, dy: 112, w: 176, look: 'skull', motion: { hz: true, every: 1560, leave: 900, keys: [[0, 0, 0], [900, 0, 0], [990, 0, 118], [1260, 0, 118], [1380, 0, 0]] } }] });

// Two coils and a spark between them: along the ground, over the side platforms or over the top one. A dotted line shows which, a second and a half before.
lvAdd('transformer', { name: 'Transformer', blast: [-224, 224, 200, -108.8], main: { w: 740 }, spawns: [-160, 160, -70, 70], plats: [{ dx: 56, dy: 122, w: 164 }, { dx: 520, dy: 122, w: 164 }, { dx: 288, dy: 238, w: 164 }],
  acts: [{ id: 'spark', every: 780, at: 460, warn: 90, dur: 30, live: [0, 20], alt: [{ box: [-70, 26, 810, 60] }, { box: [-70, 150, 810, 186] }, { box: [-70, 266, 810, 300] }], pick: [0, 1, 0, 2, 1], hit: { dmg: 13, bkb: 42, kbg: 72, angle: 72, again: 60, electric: true, dir: 'out' }, sound: ['hiss', ['hit', 14, false, 'zap']], shake: 6 }] });

// Four stalks that bend under whoever stands on them and swing back when he leaves.
lvAdd('bamboo', { name: 'Bamboo', blast: [-222, 222, 208, -110], main: { w: 620, depth: 90 }, spawns: [-150, 150, -60, 60], plats: [[-78, 128], [118, 214], [394, 214], [590, 128]].map(([dx, dy]) => ({ dx, dy, w: 108, load: { give: 68, k: 0.02, damp: 0.17, back: 0.075 } })) });

// A rock in the storm. The sea draws back first, then a wave washes over that side: up the rock, and back down with whoever is in it.
lvAdd('lighthouse', { name: 'Lighthouse', blast: [-222, 222, 202, -110], main: { w: 640 }, spawns: [-150, 150, -60, 60], plats: [{ dx: 230, dy: 176, w: 180 }],
  acts: [{ id: 'wave', every: 1080, at: 660, warn: 130, dur: 34, alt: [{ box: [-190, -60, 218, 112], push: [5.2, 0.25], hit: { dmg: 8, bkb: 26, kbg: 50, angle: 62, dir: 1, again: 200 } }, { box: [422, -60, 830, 112], push: [-5.2, 0.25], hit: { dmg: 8, bkb: 26, kbg: 50, angle: 62, dir: -1, again: 200 } }], pick: [0, 1, 1, 0], sound: ['puff', 'boom'], shake: 7 },
    { id: 'ebb', quiet: true, every: 1080, at: 694, warn: 0, dur: 84, alt: [{ box: [-190, -60, 218, 62], push: [-3.4, 0] }, { box: [422, -60, 830, 62], push: [3.4, 0] }], pick: [0, 1, 1, 0] }] });

// The ticket booth is the ground, eight gondolas come past. The wheel stops to let people in; a bell says when, and when it goes on.
lvAdd('ferris', { name: 'Ferris Wheel', blast: [-222, 222, 222, -112], main: { w: 340, depth: 120 }, spawns: [-120, 120, -50, 50], wheel: { cx: 170, cy: 338, r: 240, go: 250, rest: 110 },
  plats: Array.from({ length: 8 }, (_, i) => ({ dx: 170 - 47, dy: 338, w: 94, look: 'gondola', motion: { wheel: { r: 240, phase: Math.PI * 2 * i / 8, steps: 8, go: 250, rest: 110, dir: -1 } } })) });

// On the back of a dragon that banks to one side and to the other: the ground tilts about its middle.
lvAdd('dragon', { name: 'Dragonback', blast: [-232, 232, 205, -115], main: { w: 720, depth: 60, motion: { hz: true, every: 1860, keys: [[0, 0, 0, 0], [420, 0, 0, 0], [600, 0, 72, 0.2], [960, 0, 72, 0.2], [1140, 0, 0, 0], [1260, 0, 0, 0], [1440, 0, -72, -0.2], [1740, 0, -72, -0.2]] } }, spawns: [-170, 170, -70, 70],
  plats: [{ dx: 44, dy: 142, w: 176, look: 'wing', motion: { ax: 0, ay: 22, period: 300, phase: 0 } }, { dx: 500, dy: 142, w: 176, look: 'wing', motion: { ax: 0, ay: 22, period: 300, phase: 0 } }] });

// A hotel lift: walls on both sides until the doors open, each time on another floor. The roof is always open.
lvAdd('lift', { name: 'Lift 13', blast: [-222, 222, 196, -110], main: { w: 620, depth: 70 }, spawns: [-150, 150, -60, 60], floors: { every: 1800, open: [1800 - 60, 540] },
  bodies: [{ dx: -36, dy: 440, w: 36 }, { dx: 620, dy: 440, w: 36 }].map(b => Object.assign(b, { depth: 460, ledges: [false, false], wall: true, motion: { hz: true, every: 1800, keys: [[0, 0, 900], [540, 0, 900], [610, 0, 0], [1690, 0, 0], [1760, 0, 900]], out: [[0, 539], [1761, 1800]] } })), plats: [{ dx: 52, dy: 136, w: 150 }, { dx: 418, dy: 136, w: 150 }] });

// A street at night: awnings that throw people up, a string of lanterns above, and a scooter that comes through.
const lvScooter = dir => ({ box: [-64, 0, 64, 62], move: [[0, dir > 0 ? -320 : 1100, 0], [112, dir > 0 ? 1100 : -320, 0]], hit: { dmg: 11, bkb: 40, kbg: 64, angle: 54, dir, again: 90 } });
lvAdd('market', { name: 'Night Market', blast: [-226, 226, 205, -110], main: { w: 780 }, spawns: [-170, 170, -70, 70], plats: [{ dx: 54, dy: 116, w: 190, bounce: 17.5, look: 'awning' }, { dx: 536, dy: 116, w: 190, bounce: 17.5, look: 'awning' }, { dx: 300, dy: 268, w: 180 }],
  acts: [{ id: 'scooter', every: 1320, at: 780, warn: 130, dur: 112, alt: [lvScooter(1), lvScooter(-1)], sound: ['horn', 'swing'] }] });

// A child's room: blocks fall and stay as ground until the toy train comes through and knocks them over.
const lvBlock = (dx, at, gone) => ({ dx, dy: 98, w: 98, depth: 98, ledges: [false, false], look: 'block', motion: { hz: true, every: 2700, keys: [[0, 0, 760], [at, 0, 760], [at + 34, 0, 0], [gone, 0, 0]], out: [[0, at], [gone, 2700]] } });
lvAdd('toybox', { name: 'Toy Box', blast: [-224, 224, 202, -110], main: { w: 760 }, spawns: [-170, 170, -70, 70], bodies: [lvBlock(104, 360, 2146), lvBlock(558, 820, 2204), lvBlock(331, 1280, 2175)], plats: [{ dx: 286, dy: 262, w: 188, look: 'shelf' }],
  acts: [...[[104, 360], [558, 820], [331, 1280]].map(([dx, at], i) => ({ id: 'fall' + i, every: 2700, at: at + 12, warn: 102, dur: 22, box: [dx - 2, 0, dx + 100, 110], hit: { dmg: 12, bkb: 38, kbg: 60, angle: 68, again: 40 }, sound: [null, 'land'], shake: 5 })), { id: 'train', every: 2700, at: 2100, warn: 130, dur: 156, box: [-96, 0, 96, 58], move: [[0, -330, 0], [156, 1090, 0]], hit: { dmg: 10, bkb: 38, kbg: 60, angle: 60, dir: 1, again: 120 }, sound: ['horn', 'puff'] }] });

// A rocket on its ramp: a big board counts down, at zero there is fire on both sides and the arms swing away.
lvAdd('launchpad', { name: 'Launch Pad', blast: [-226, 226, 206, -112], main: { w: 660, depth: 100 }, spawns: [-160, 160, -60, 60], count: { every: 2400, at: 1800 },
  plats: [{ dx: 26, dy: 128, w: 136, motion: { hz: true, every: 2400, leave: 1690, keys: [[0, 0, 0], [1690, 0, 0], [1770, -330, 0], [2080, -330, 0], [2180, 0, 0]] } }, { dx: 498, dy: 128, w: 136, motion: { hz: true, every: 2400, leave: 1690, keys: [[0, 0, 0], [1690, 0, 0], [1770, 330, 0], [2080, 330, 0], [2180, 0, 0]] } }, { dx: 255, dy: 244, w: 150 }],
  acts: [{ id: 'fire', every: 2400, at: 1800, warn: 130, dur: 110, live: [6, 100], box: [-420, -20, 176, 126], hit: { dmg: 16, bkb: 48, kbg: 66, angle: 78, dir: 1, again: 50 }, sound: ['hiss', 'boom'], shake: 12 }, { id: 'fire2', every: 2400, at: 1800, warn: 130, dur: 110, live: [6, 100], box: [484, -20, 1080, 126], hit: { dmg: 16, bkb: 48, kbg: 66, angle: 78, dir: -1, again: 50 } }] });

// A theatre: three sets of scenery come down one after the other, and with every change one trapdoor opens under a spotlight.
const lvSet = (k, L) => L.map(([dx, dy, w]) => ({ dx, dy, w, look: 'set' + k, motion: { hz: true, every: 4500, leave: 1380, phase: -1500 * k, keys: [[0, 0, 0], [1380, 0, 0], [1470, 0, 760], [4400, 0, 760]], out: [[1471, 4400]] } }));
lvAdd('theatre', { name: 'Stage Fright', blast: [-226, 226, 204, -110], main: { w: 800, depth: 100 }, spawns: [-180, 180, -80, 80], holes: [{ every: 1500, at: 900, warn: 120, dur: 220, alt: [{ dx: 112, w: 116 }, { dx: 342, w: 116 }, { dx: 572, w: 116 }], pick: [1, 0, 2, 1, 2, 0] }], plats: [...lvSet(0, [[86, 128, 158], [556, 128, 158]]), ...lvSet(1, [[296, 142, 208], [30, 236, 124]]), ...lvSet(2, [[150, 112, 124], [338, 218, 124], [526, 112, 124]])] });

// Inside a pinball machine: two flippers that whip up when the row of bulbs has run down, three bumpers that always kick.
lvAdd('pinball', { name: 'Pinball', blast: [-222, 222, 210, -110], main: { w: 660 }, spawns: [-160, 160, -60, 60], plats: [{ dx: 14, dy: 142, w: 160, slope: 0.2, look: 'flipper' }, { dx: 486, dy: 110, w: 160, slope: -0.2, look: 'flipper' }], bumpers: [{ dx: 330, dy: 286, r: 32, kick: 13 }, { dx: 210, dy: 372, r: 27, kick: 12 }, { dx: 450, dy: 372, r: 27, kick: 12 }],
  acts: [{ id: 'flip', every: 600, at: 500, warn: 120, dur: 12, on: [1, 2], box: [10, 96, 650, 230], lift: 21, sound: [null, 'swing'] }] });

// A greenhouse: two beds, between them the shortest way across, and under it something that is hungry. Leaves sink slowly under weight.
lvAdd('hothouse', { name: 'Hothouse', blast: [-222, 222, 204, -110], main: { dx: -212, w: 310, depth: 100 }, spawns: [-60, 480, 50, 370], bodies: [{ dx: 212, dy: 0, w: 310, depth: 100 }], plats: [{ dx: -190, dy: 128, w: 146, load: { give: 92, k: 0.0036, damp: 0.09, back: 0.02 }, look: 'leaf' }, { dx: 354, dy: 128, w: 146, load: { give: 92, k: 0.0036, damp: 0.09, back: 0.02 }, look: 'leaf' }, { dx: 88, dy: 206, w: 134, load: { give: 70, k: 0.0036, damp: 0.09, back: 0.02 }, look: 'leaf' }],
  acts: [{ id: 'bite', every: 900, at: 560, warn: 110, dur: 34, live: [0, 12], box: [306, -80, 428, 74], hit: { dmg: 14, bkb: 56, kbg: 58, angle: 88, again: 60 }, sound: ['puff', 'grab'], shake: 4 }] });

// A chess board in the park with one rook on it: it slides to the square that lights up and stays there as a wall until its next move.
const LV_SQ = [3, 1, 4, 2, 0], lvSquare = i => LV_SQ[i % 5] * 160 + 26;
lvAdd('chess', { name: 'Checkmate', blast: [-230, 230, 196, -112], main: { w: 800 }, spawns: [-180, 180, -80, 80], rook: { squares: LV_SQ, w: 160 },
  bodies: [{ dx: 0, dy: 132, w: 108, depth: 132, ledges: [false, false], look: 'rook', motion: { hz: true, every: 3000, phase: -240, keys: LV_SQ.flatMap((_, i) => [[i * 600, lvSquare(i), i ? 0 : 0], [i * 600 + 556, lvSquare(i), 0]]), out: [[2760, 3000]] } }],
  acts: [{ id: 'rook', every: 600, at: 196, warn: 120, dur: 44, alt: LV_SQ.map((_, i) => ({ box: [0, 0, 108, 126], move: [[0, lvSquare((i + 4) % 5), 0], [44, lvSquare(i), 0]], hit: { dmg: 12, bkb: 42, kbg: 64, angle: 48, dir: lvSquare(i) > lvSquare((i + 4) % 5) ? 1 : -1, again: 60 } })), pick: [0, 1, 2, 3, 4], sound: ['key', 'throw'], shake: 4 }] });

// ---- the four that had just missed and that the owner added ----
// A planetarium: brass planets on two orbits round a lamp are the platforms. When they stand in line it grows dark, and they stop for a moment.
const lvOrbit = (r, ry, phase, dir, w) => ({ dx: 220 - w / 2, dy: 208, w, look: 'planet', motion: { wheel: { r, ry, phase, steps: 4, go: 430, rest: 130, dir } } });
lvAdd('orrery', { name: 'Orrery', blast: [-226, 226, 214, -110], main: { w: 440, depth: 90 }, spawns: [-150, 150, -60, 60], orbits: { cx: 220, cy: 208, go: 430, rest: 130 }, plats: [lvOrbit(318, 126, 0, 1, 112), lvOrbit(318, 126, Math.PI, 1, 112), lvOrbit(172, 84, Math.PI / 2, -1, 92)] });

// Behind the dial of a clock tower: gears turn and carry whoever stands on them, the hand sweeps past, and on the hour the bell drives everybody to the edges.
lvAdd('clocktower', { name: 'Clock Tower', blast: [-222, 222, 206, -110], main: { w: 600, depth: 100 }, spawns: [-150, 150, -60, 60], plats: [{ dx: -30, dy: 122, w: 150, roll: 1.4, look: 'gear' }, { dx: 480, dy: 122, w: 150, roll: -1.4, look: 'gear' }, { dx: 222, dy: 240, w: 156, roll: 1, look: 'gear' }],
  acts: [{ id: 'hand', every: 1800, at: 760, warn: 120, dur: 190, ball: [300, 440, 30], alt: [1, -1].map(d => ({ move: Array.from({ length: 13 }, (_, i) => { const a = d * (-1.25 + i / 12 * 2.5); return [i / 12 * 190, Math.sin(a) * 372, -Math.cos(a) * 372]; }), hit: { dmg: 13, bkb: 44, kbg: 66, angle: 48, dir: d, again: 70 } })), sound: ['key', 'swing'] },
    { id: 'bell', every: 1800, at: 1560, warn: 120, dur: 40, box: [-260, -60, 860, 420], away: 6.2, sound: ['twinkle', 'boom'], shake: 8 }] });

// Three baskets under three balloons: the burner lifts one after the other, birds come through and push.
const lvRise = at => ({ hz: true, every: 1980, keys: [[0, 0, 0], [at, 0, 0], [at + 130, 0, 92], [at + 420, 0, 92], [at + 560, 0, 0]] });
lvAdd('balloons', { name: 'Balloon Regatta', blast: [-226, 226, 214, -112], main: { w: 270, depth: 62, motion: lvRise(760) }, spawns: [-80, 80, -340, 340], bodies: [{ dx: -334, dy: 0, w: 262, depth: 62, motion: lvRise(120) }, { dx: 342, dy: 0, w: 262, depth: 62, motion: lvRise(1400) }], plats: [{ dx: 60, dy: 212, w: 150 }],
  acts: [{ id: 'birds', every: 1650, at: 980, warn: 110, dur: 130, alt: [{ box: [-420, 24, 700, 176], push: [3.1, 0], dir: 1 }, { box: [-420, 24, 700, 176], push: [-3.1, 0], dir: -1 }], sound: ['wow', 'puff'] }] });

// Two ships side by side on the waves, a plank between them: they rise and fall against each other, one fires at the other, and now and then an arm out of the water takes the plank.
const lvSwell = ph => ({ ax: 0, ay: 24, period: 540, phase: ph });
const lvBall = d => ({ ball: [0, 0, 24], move: [[0, d > 0 ? -330 : 720, 96], [24, d > 0 ? -70 : 460, 124], [52, d > 0 ? 233 : 157, 100], [80, d > 0 ? 540 : -150, 26], [92, d > 0 ? 680 : -290, -30]], hit: { dmg: 14, bkb: 46, kbg: 66, angle: 46, dir: d, again: 60 } });
lvAdd('ships', { name: 'Two Ships', blast: [-226, 226, 204, -112], main: { dx: -230, w: 390, depth: 80, motion: lvSwell(0) }, spawns: [-90, 540, 60, 400], bodies: [{ dx: 230, dy: 0, w: 390, depth: 80, motion: lvSwell(Math.PI) }], plats: [{ dx: 134, dy: 4, w: 122, look: 'plank', motion: { hz: true, every: 2700, leave: 1500, keys: [[0, 0, 0], [1500, 0, 0], [1560, 0, -420], [2300, 0, -420], [2400, 0, 0]], out: [[1561, 2299]] } }, { dx: -206, dy: 188, w: 130, look: 'nest', motion: lvSwell(0) }, { dx: 466, dy: 188, w: 130, look: 'nest', motion: lvSwell(Math.PI) }],
  acts: [{ id: 'cannon', every: 1020, at: 700, warn: 110, dur: 92, alt: [lvBall(1), lvBall(-1)], sound: ['key', 'boom'], shake: 5 }] });
export const LIVING = Object.keys(STAGES).filter(k => STAGES[k].lives);   // the keys of these stages, in the order they were built
