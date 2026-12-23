// Glitch (ROADMAP M2-FTR-GLITCH, owner decisions 8 and 42): the last secret of Adventure+, a drawing that never finished loading. A flat figure that jumps from pose to pose (`snap`: how many
// updates an idle picture stays) and hits with things from a desktop (`prop`, drawn by src/render/glitch.js at the first live circle of the move). Light, odd, and one sign in nine is the end of
// somebody. Format: DEV_RULES.md "Fighter kits".
const GLITCH_IDLE = { arms: [22, 36, -22, 36], legs: [12, 0, -12, 0], lean: 0, drop: 0 }, GLITCH_AIR = { arms: [96, 0, -96, 0], legs: [34, 50, -34, 50], lean: 0, drop: 0 };
export const KIT_GLITCH = {
  victory: [   // results screen: nothing held, A, B
    { dur: 96, poses: [{ f: 0, ...GLITCH_IDLE }, { f: 12, arms: [176, 0, -176, 0], legs: [30, 0, -30, 0], lean: 0, drop: 5 }, { f: 24, ...GLITCH_IDLE }, { f: 36, arms: [176, 0, -176, 0], legs: [30, 0, -30, 0], lean: 0, drop: 5 }, { f: 48, ...GLITCH_IDLE }, { f: 60, arms: [176, 0, -176, 0], legs: [30, 0, -30, 0], lean: 0, drop: 5 }, { f: 96, arms: [176, 0, -176, 0], legs: [30, 0, -30, 0], lean: 0, drop: 5 }] },
    { dur: 96, poses: [{ f: 0, ...GLITCH_IDLE }, { f: 14, arms: [96, 0, -20, 30], legs: [12, 0, -12, 0], lean: 0, drop: 0 }, { f: 28, arms: [96, 60, -20, 30], legs: [12, 0, -12, 0], lean: 0, drop: 0 }, { f: 42, arms: [96, 0, -20, 30], legs: [12, 0, -12, 0], lean: 0, drop: 0 }, { f: 56, arms: [96, 60, -20, 30], legs: [12, 0, -12, 0], lean: 0, drop: 0 }, { f: 96, arms: [96, 0, -20, 30], legs: [12, 0, -12, 0], lean: 0, drop: 0 }] },
    { dur: 96, poses: [{ f: 0, ...GLITCH_IDLE }, { f: 16, arms: [60, 0, 60, 0], legs: [90, 90, 78, 90], lean: 0, drop: 36 }, { f: 40, arms: [20, 0, 60, 0], legs: [90, 90, 78, 90], lean: 0, drop: 36 }, { f: 64, arms: [60, 0, 20, 0], legs: [90, 90, 78, 90], lean: 0, drop: 36 }, { f: 96, arms: [60, 0, 60, 0], legs: [90, 90, 78, 90], lean: 0, drop: 36 }] },
  ],
  alts: [{}, { name: 'Terminal', body: '#4dff9d', ink: '#04140c', cloth: '#d7ff3e' }, { name: 'Blue screen', body: '#ffffff', ink: '#2242d6', cloth: '#a9c6ff' }, { name: 'Negative', body: '#ff3bd0', ink: '#f2f3ff', cloth: '#19c8ff' }, { name: 'Amber', body: '#ffb000', ink: '#1c1000', cloth: '#ff5a1e' }, { name: 'Rose', body: '#ff9ccb', ink: '#3a0f2c', cloth: '#8fe9ff' }],   // outfits (M2-COS-01): body and cloth are the two colours that peel off him, ink is he himself
  info: { look: 'A flat shape made of squares, out of register', speed: 'Light and jerky',   // words for the move list and the README (tools/move-list.js)
    moves: { jab: 'Noise', ftilt: 'Block', utilt: 'Please wait', dtilt: 'Red squiggle', dashatk: 'Loading bar', fsmash: 'Big cursor', usmash: 'Pop-up', dsmash: 'Brackets', nair: 'Scatter', fair: 'Folder', bair: 'Progress', uair: 'Fan', dair: 'Caps lock', nspecial: 'Dead pixels', sspecial: 'Error', uspecial: 'Arrow key', dspecial: 'Buffer' },
    specials: { nspecial: 'little squares in an arc; B again for the next one', sspecial: 'a sign with a number from 1 to 9: 1 hurts him, 7 heals him, 8 freezes, 9 is the end', uspecial: 'the key throws him straight up; he may act again, but only once per trip off the ground', dspecial: 'swallows three shots, then lets them all out at once' } },
  name: 'Glitch', desc: 'Out of order: light, jerky, and every sign is a surprise', weight: 60, power: 1.0, walk: 4.8, dash: 8.6, initialDash: 10, full: -16.4, short: -10.8, dj: -14.4, jumpsquat: 4, airJumps: 1, wallJump: false,
  gravity: 0.7, maxFall: 12.8, fastFall: 17.4, airMax: 5.2, airAccel: 0.56, line: 3, head: 14, look: 'pixel', snap: 8, slideFriction: 0.91, guard: [22, 36, -22, 36], jabEnd: 'rapidjab',
  actions: { roll: { dur: 30, inv: [4, 18] }, spotdodge: { dur: 26, inv: [2, 17] }, runbrake: { dur: 18 }, runturn: { dur: 20 },
    taunt: { dur: 70, poses: [{ f: 0, ...GLITCH_IDLE }, { f: 8, arms: [150, 0, -22, 36], legs: [12, 0, -12, 0], lean: 0, drop: 0 }, { f: 18, arms: [150, 50, -22, 36], legs: [12, 0, -12, 0], lean: 0, drop: 0 }, { f: 28, arms: [150, 0, -22, 36], legs: [12, 0, -12, 0], lean: 0, drop: 0 }, { f: 38, arms: [150, 50, -22, 36], legs: [12, 0, -12, 0], lean: 0, drop: 0 }, { f: 48, arms: [150, 0, -22, 36], legs: [12, 0, -12, 0], lean: 0, drop: 0 }, { f: 70, ...GLITCH_IDLE }] } },
  throws: { fthrow: { dmg: 8, bkb: 60, kbg: 60, angle: 45 }, bthrow: { dmg: 9, bkb: 60, kbg: 64, angle: 45 }, uthrow: { dmg: 8, bkb: 62, kbg: 66, angle: 88 }, dthrow: { dmg: 6, bkb: 56, kbg: 40, angle: 80 } },
  cpu: { near: 74, hop: 0.012, like: { ftilt: 1.3, dtilt: 1.2, fsmash: 0.4, usmash: 0.5, dsmash: 0.6 }, likeAir: { nair: 1.4, fair: 1.5, bair: 1.6 }, edge: { fair: 3, dair: 2 }, thr: [{ t: 'dthrow', hp: [0, 60] }, { t: 'uthrow', hp: [60, 110] }, { t: 'bthrow', hp: [110, 999] }],   // habits of the CPU (DEV_RULES "Fighter kits")
    b: [{ s: 'd', lv: 4, p: 0.5, foe: 'shot', face: true }, { s: 'd', p: 0.2, at: [0, 76], full: true, face: true, air: false }, { s: 's', p: 0.03, at: [20, 84], face: true, air: false }, { s: 'n', p: 0.012, at: [110, 260], face: true, air: false }] },
  moves: {
    jab: { startup: 3, active: 2, recovery: 11, dmg: 2, bkb: 6, kbg: 30, angle: 361, prop: 'noise',
      hitboxes: [{ joint: 'hand', dx: 14, dy: 0, r: 16 }, { joint: 'body', dx: 24, dy: -10, r: 12 }],
      poses: [{ f: 0, arms: [40, 90, -22, 36], lean: 0 }, { f: 3, arms: [90, 0, -22, 36], lean: 0 }, { f: 8, arms: [22, 36, -22, 36], lean: 0 }] },
    jab2: { startup: 3, active: 2, recovery: 13, dmg: 2, bkb: 6, kbg: 30, angle: 361, prop: 'noise',
      hitboxes: [{ joint: 'hand', dx: 14, dy: 0, r: 16 }, { joint: 'body', dx: 24, dy: -10, r: 12 }],
      poses: [{ f: 0, arms: [40, 90, -22, 36], lean: 0 }, { f: 3, arms: [80, 0, 100, 0], lean: 0 }, { f: 8, arms: [22, 36, -22, 36], lean: 0 }] },
    rapidjab: { prop: 'noise', hitboxes: [{ joint: 'body', dx: 40, dy: -12, r: 20 }, { joint: 'body', dx: 22, dy: -10, r: 14 }], poses: [{ f: 0, arms: [96, 0, 74, 0], lean: 0 }, { f: 4, arms: [74, 0, 96, 0], lean: 0 }, { f: 7, arms: [96, 0, 74, 0], lean: 0 }] },
    ftilt: { startup: 8, active: 6, recovery: 19, dmg: 12, bkb: 22, kbg: 88, angle: 361, prop: 'block',   // a block that was not there before
      hitboxes: [{ joint: 'hand', dx: 14, dy: 0, r: 20 }, { joint: 'body', dx: 22, dy: -12, r: 13 }],
      poses: [{ f: 0, arms: [-40, 20, -50, 20], lean: 0 }, { f: 8, arms: [92, 0, 80, 0], lean: 0 }, { f: 22, arms: [22, 36, -22, 36], lean: 0 }] },
    utilt: { startup: 6, active: 6, recovery: 18, dmg: 10, bkb: 34, kbg: 100, angle: 90, prop: 'wait',   // the little wheel that turns while nothing happens
      hitboxes: [{ joint: 'body', dx: 0, dy: -84, r: 22 }, { joint: 'body', dx: 0, dy: -54, r: 18 }],
      poses: [{ f: 0, arms: [60, 60, -60, -60], lean: 0, drop: 6 }, { f: 6, arms: [150, 14, -150, -14], lean: 0, drop: 0 }, { f: 18, arms: [22, 36, -22, 36], lean: 0, drop: 0 }] },
    dtilt: { startup: 6, active: 3, recovery: 15, dmg: 10, bkb: 32, kbg: 68, angle: 34, prop: 'squiggle',   // he has been spelled wrong
      hitboxes: [{ joint: 'body', dx: 44, dy: 32, r: 15 }, { joint: 'body', dx: 20, dy: 32, r: 14 }],
      poses: [{ f: 0, arms: [30, 40, -30, 40], legs: [44, 104, -14, 78], lean: 0, drop: 20 }, { f: 6, arms: [66, 0, -40, 0], legs: [44, 104, -14, 78], lean: 0, drop: 20 }, { f: 15, arms: [30, 40, -30, 40], legs: [44, 104, -14, 78], lean: 0, drop: 20 }] },
    dashatk: { startup: 6, active: 11, recovery: 22, dmg: 9, bkb: 36, kbg: 60, angle: 50, prop: { kind: 'bar', at: [8, 26, 30] },   // on his belly along a loading bar
      hitboxes: [{ joint: 'head', dx: 4, dy: 2, r: 19 }, { joint: 'body', dx: 10, dy: 20, r: 20 }],
      poses: [{ f: 0, arms: [60, 0, -60, 0], legs: [30, 20, -30, 20], lean: 10, drop: 4 }, { f: 6, arms: [176, 0, 170, 0], legs: [-4, 0, 6, 0], lean: 84, drop: 18 }, { f: 24, arms: [40, 0, -40, 0], legs: [40, 90, -20, 70], lean: 0, drop: 18 }, { f: 32, ...GLITCH_IDLE }] },
    fsmash: { startup: 12, active: 4, recovery: 31, dmg: 18, bkb: 28, kbg: 92, angle: 361, chargeFrame: 6, prop: 'cursor',   // click
      hitboxes: [{ joint: 'hand', dx: 30, dy: 0, r: 21 }, { joint: 'hand', dx: 6, dy: 0, r: 16 }],
      poses: [{ f: 0, arms: [30, 60, 20, 60], lean: 0 }, { f: 4, arms: [-70, 20, -80, 20], lean: 0 }, { f: 12, arms: [94, 0, 84, 0], lean: 0 }, { f: 26, arms: [70, 0, 60, 0], lean: 0 }, { f: 38, arms: [22, 36, -22, 36], lean: 0 }] },
    usmash: { startup: 14, active: 4, recovery: 30, dmg: 17, bkb: 32, kbg: 88, angle: 90, chargeFrame: 8, prop: 'popup',   // nobody has asked for it
      hitboxes: [{ joint: 'body', dx: 4, dy: -88, r: 27 }, { joint: 'body', dx: 4, dy: -56, r: 21 }],
      poses: [{ f: 0, arms: [30, 60, -30, 60], legs: [40, 80, -30, 80], lean: 0, drop: 14 }, { f: 6, arms: [60, 100, -60, -100], legs: [44, 104, -34, 104], lean: 0, drop: 22 }, { f: 14, arms: [152, 10, -152, -10], legs: [12, 0, -12, 0], lean: 0, drop: 0 }, { f: 32, ...GLITCH_IDLE }] },
    dsmash: { startup: 10, active: 4, recovery: 33, dmg: 16, bkb: 32, kbg: 78, angle: 32, chargeFrame: 5, prop: { kind: 'bracket', all: true },   // one on each side
      hitboxes: [{ joint: 'body', dx: 42, dy: 14, r: 20 }, { joint: 'body', dx: -42, dy: 14, r: 20 }],
      poses: [{ f: 0, arms: [30, 40, -30, 40], legs: [30, 60, -30, 60], lean: 0, drop: 10 }, { f: 5, arms: [30, 130, -30, -130], legs: [36, 80, -36, 80], lean: 0, drop: 16 }, { f: 10, arms: [70, 0, -70, 0], legs: [36, 80, -36, 80], lean: 0, drop: 16 }, { f: 26, ...GLITCH_IDLE }] },
    nair: { startup: 6, active: 16, recovery: 20, dmg: 4, bkb: 10, kbg: 0, angle: 80, autocancel: 34, landingLag: 20, noLCancel: true, rehit: [12, 18], prop: { kind: 'scatter', at: [0, -10, 40] },   // comes apart three times
      hitboxes: [{ joint: 'body', dx: 0, dy: -8, r: 36, frames: [7, 9], setKB: 10 }, { joint: 'body', dx: 0, dy: -8, r: 36, frames: [12, 14], setKB: 10 }, { joint: 'body', dx: 0, dy: -8, r: 38, frames: [18, 22], dmg: 6, bkb: 26, kbg: 88, angle: 361 }],
      poses: [{ f: 0, arms: [40, 60, -40, -60], legs: [40, 80, -20, 80], lean: 0 }, { f: 6, arms: [120, 0, -120, 0], legs: [56, 0, -56, 0], lean: 0 }, { f: 11, arms: [80, 0, -80, 0], legs: [30, 0, -30, 0], lean: 0 }, { f: 17, arms: [130, 0, -130, 0], legs: [64, 0, -64, 0], lean: 0 }, { f: 26, ...GLITCH_AIR }] },
    fair: { startup: 12, active: 6, recovery: 30, dmg: 15, bkb: 24, kbg: 84, angle: 361, autocancel: 38, landingLag: 24, prop: 'folder',   // everything he owns
      hitboxes: [{ joint: 'hand', dx: 12, dy: 2, r: 22, frames: [13, 14] }, { joint: 'hand', dx: 12, dy: 2, r: 19, frames: [15, 18], dmg: 9, kbg: 70 }],
      poses: [{ f: 0, arms: [60, 60, 50, 60], legs: [30, 50, -20, 50], lean: 0 }, { f: 6, arms: [176, 0, 166, 0], legs: [40, 60, -30, 60], lean: 0 }, { f: 12, arms: [92, 0, 82, 0], legs: [20, 40, -40, 40], lean: 0 }, { f: 24, arms: [50, 0, 40, 0], legs: [20, 40, -40, 40], lean: 0 }, { f: 34, ...GLITCH_AIR }] },
    bair: { startup: 8, active: 15, recovery: 22, dmg: 2, bkb: 10, kbg: 0, angle: 100, autocancel: 36, landingLag: 20, noLCancel: true, rehit: [12, 15, 18, 21], prop: { kind: 'load', back: true },   // 25, 50, 75, 100 %
      hitboxes: [{ joint: 'body', dx: -36, dy: -14, r: 22, frames: [9, 20], setKB: 10 }, { joint: 'body', dx: -40, dy: -14, r: 25, frames: [21, 23], dmg: 5, bkb: 28, kbg: 92, angle: 42 }],
      poses: [{ f: 0, arms: [40, 60, 30, 60], legs: [30, 60, -10, 60], lean: 0 }, { f: 8, arms: [-88, 0, -78, 0], legs: [30, 60, -10, 60], lean: 0 }, { f: 20, arms: [-96, 0, -70, 0], legs: [40, 40, -30, 40], lean: 0 }, { f: 30, ...GLITCH_AIR }] },
    uair: { startup: 8, active: 20, recovery: 20, dmg: 0, bkb: 0, kbg: 0, angle: 90, autocancel: 40, landingLag: 20, noLCancel: true, special: 'fan', gust: { dy: -100, r: 58, up: 1.5, max: 13 }, hitboxes: [], prop: { kind: 'fan', at: [0, -88, 22] },   // hurts nobody, but up they go
      poses: [{ f: 0, arms: [60, 60, -60, -60], legs: [30, 50, -30, 50], lean: 0 }, { f: 8, arms: [174, 0, -174, 0], legs: [12, 0, -12, 0], lean: 0 }, { f: 16, arms: [160, 0, -160, 0], legs: [20, 0, -20, 0], lean: 0 }, { f: 24, arms: [174, 0, -174, 0], legs: [12, 0, -12, 0], lean: 0 }, { f: 32, ...GLITCH_AIR }] },
    dair: { startup: 12, active: 22, recovery: 24, dmg: 14, bkb: 24, kbg: 80, angle: 270, autocancel: 50, landingLag: 26, special: 'capslock', prop: { kind: 'key', at: [0, 52, 20] }, landingHit: { r: 46, dmg: 6, bkb: 36, kbg: 50, angle: 70 },   // stands on it and comes down
      hitboxes: [{ joint: 'body', dx: 0, dy: 54, r: 21, frames: [13, 16] }, { joint: 'body', dx: 0, dy: 54, r: 19, frames: [17, 34], dmg: 9, bkb: 26, kbg: 70, angle: 62 }],
      poses: [{ f: 0, arms: [60, 60, -60, -60], legs: [40, 80, -40, 80], lean: 0 }, { f: 6, arms: [150, 0, -150, 0], legs: [70, 130, 60, 130], lean: 0, drop: -6 }, { f: 12, arms: [170, 0, -170, 0], legs: [8, 0, -8, 0], lean: 0, drop: 0 }, { f: 40, ...GLITCH_AIR }] },
    nspecial: { startup: 12, active: 1, recovery: 22, dmg: 3, bkb: 12, kbg: 40, angle: 361, special: 'pixels', heavy: false, landingLag: 12, again: 19, shot: { g: 0.44, r: 8, life: 90 }, hitboxes: [],
      poses: [{ f: 0, arms: [30, 60, -22, 36], lean: 0 }, { f: 5, arms: [20, 110, -22, 36], lean: 0 }, { f: 12, arms: [120, 0, -22, 36], lean: 0 }, { f: 18, arms: [60, 40, -22, 36], lean: 0 }, { f: 26, arms: [22, 36, -22, 36], lean: 0 }] },
    sspecial: { startup: 18, active: 3, recovery: 27, dmg: 2, bkb: 10, kbg: 20, angle: 361, special: 'error', heavy: false, landingLag: 18, prop: 'sign',
      hitboxes: [{ joint: 'hand', dx: 20, dy: 0, r: 23 }, { joint: 'hand', dx: 0, dy: 0, r: 17 }],
      variants: { 1: { dmg: 2, bkb: 8, kbg: 10 }, 2: { dmg: 4, bkb: 24, kbg: 30 }, 3: { dmg: 6, bkb: 30, kbg: 44, shield: 5 }, 4: { dmg: 8, bkb: 30, kbg: 70, angle: 80 }, 5: { dmg: 10, bkb: 34, kbg: 74, angle: 40, effect: 'electric', electric: true }, 6: { dmg: 12, bkb: 40, kbg: 78, angle: 60, effect: 'fire' }, 7: { dmg: 14, bkb: 36, kbg: 72, angle: 45 }, 8: { dmg: 16, bkb: 14, kbg: 40, angle: 60, effect: 'freeze' }, 9: { dmg: 32, bkb: 60, kbg: 92, angle: 42 } },
      poses: [{ f: 0, arms: [30, 60, 20, 60], lean: 0 }, { f: 6, arms: [176, 0, 166, 0], lean: 0 }, { f: 14, arms: [206, 0, 196, 0], lean: 0 }, { f: 18, arms: [80, 0, 70, 0], lean: 0, drop: 4 }, { f: 36, arms: [40, 20, 30, 20], lean: 0 }, { f: 44, arms: [22, 36, -22, 36], lean: 0 }] },
    uspecial: { startup: 6, active: 6, recovery: 20, dmg: 0, bkb: 0, kbg: 0, angle: 90, special: 'arrowkey', heavy: false, landingLag: 10, rise: 21, oncePerAir: true, hitboxes: [],
      poses: [{ f: 0, arms: [30, 40, -30, 40], legs: [44, 104, -34, 104], lean: 0, drop: 24 }, { f: 6, arms: [174, 0, -174, 0], legs: [4, 0, -4, 0], lean: 0, drop: 0 }, { f: 20, ...GLITCH_AIR }] },
    dspecial: { startup: 2, active: 20, recovery: 12, dmg: 0, bkb: 0, kbg: 0, angle: 361, special: 'buffer', heavy: false, landingLag: 12, hold: 20, prop: { kind: 'buffer', at: [32, -8, 25] },
      hitboxes: [{ joint: 'body', dx: 32, dy: -8, r: 28, noHit: true, store: 3 }],
      poses: [{ f: 0, arms: [80, 20, 70, 20], lean: 0 }, { f: 22, arms: [80, 0, 70, 0], lean: 0 }, { f: 28, arms: [22, 36, -22, 36], lean: 0 }],
      variants: { out: { startup: 8, active: 6, recovery: 26, dmg: 1, bkb: 40, kbg: 66, angle: 40, prop: 'flood', hitboxes: [{ joint: 'body', dx: 50, dy: -10, r: 36 }, { joint: 'body', dx: 18, dy: -8, r: 24 }], poses: [{ f: 0, arms: [-60, 20, -70, 20], lean: 0 }, { f: 8, arms: [94, 0, 84, 0], lean: 0 }, { f: 30, arms: [22, 36, -22, 36], lean: 0 }] } } },
  },
};
