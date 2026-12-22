// Zip (ROADMAP M2-FTR-ZIP): light and fast (Captain Falcon meets Sheik). Kicks, a forward air "knee" with a 2-frame sweet spot, a dash that goes through
// people and a flip kick that bounces off them. `power` 0.9 multiplies these damages. Format: DEV_RULES.md "Fighter kits".
const ZIP_IDLE = { arms: [45, 125, 30, 140], legs: [14, 8, -14, 8], lean: 0, drop: 0 }, ZIP_AIR = { arms: [70, 70, 40, 80], legs: [25, 35, -10, 25], lean: 0, drop: 0 };
export const KIT_ZIP = {
  victory: [   // results screen: nothing held, A, B
    { dur: 80, poses: [{ f: 0, ...ZIP_IDLE }, { f: 8, arms: [150, 90, -30, 40], legs: [20, 8, -20, 8], lean: -8, drop: 0 }, { f: 16, arms: [-120, 20, -30, 40], legs: [20, 8, -20, 8], lean: -16, drop: 0 }, { f: 40, arms: [-20, 118, 40, 100], legs: [24, 6, -18, 10], lean: -14, drop: 0 }, { f: 80, arms: [-20, 118, 40, 100], legs: [24, 6, -18, 10], lean: -12, drop: 0 }] },
    { dur: 96, poses: [{ f: 0, ...ZIP_IDLE }, { f: 7, arms: [70, 90, -60, 90], legs: [70, 90, -30, 30], lean: 14, drop: 2 }, { f: 14, arms: [-60, 90, 70, 90], legs: [-30, 30, 70, 90], lean: 14, drop: 0 }, { f: 21, arms: [70, 90, -60, 90], legs: [70, 90, -30, 30], lean: 14, drop: 2 }, { f: 28, arms: [-60, 90, 70, 90], legs: [-30, 30, 70, 90], lean: 14, drop: 0 }, { f: 35, arms: [70, 90, -60, 90], legs: [70, 90, -30, 30], lean: 14, drop: 2 }, { f: 46, arms: [104, 0, -70, -60], legs: [34, 20, -26, 6], lean: -8, drop: 8 }, { f: 96, arms: [104, 0, -70, -60], legs: [34, 20, -26, 6], lean: -8, drop: 8 }] },
    { dur: 90, poses: [{ f: 0, ...ZIP_IDLE }, { f: 10, arms: [-40, 20, -60, 20], legs: [40, 70, -20, 60], lean: 16, drop: 20 }, { f: 20, arms: [150, 60, 140, 60], legs: [90, 120, 70, 120], lean: -120, drop: -46 }, { f: 30, arms: [130, 100, 120, 100], legs: [100, 130, 80, 130], lean: -250, drop: -46 }, { f: 40, arms: [120, 20, -110, 20], legs: [34, 40, -34, 40], lean: -360, drop: 14 }, { f: 52, arms: [132, 0, -132, 0], legs: [22, 6, -22, 6], lean: -368, drop: 0 }, { f: 90, arms: [132, 0, -132, 0], legs: [22, 6, -22, 6], lean: -368, drop: 0 }] },
  ],
  alts: [{}, { name: 'Lime', body: '#a6e22e', ink: '#162205', cloth: '#2b2f55' }, { name: 'Tangerine', body: '#ff9a3c', ink: '#2b1202', cloth: '#ffffff' }, { name: 'Orchid', body: '#e06ad6', ink: '#2a0828', cloth: '#7ef0ff' }, { name: 'Frost', body: '#e4f6ff', ink: '#14304a', cloth: '#ff5fa2' }, { name: 'Night', body: '#3d4672', ink: '#05070f', cloth: '#c6ff3d' }],   // outfits (M2-COS-01): {} = the player's own colour
  info: { look: 'Visor, fin and yellow scarf, thin lines', speed: 'Fast, floaty',   // words for the move list and the README (tools/move-list.js)
    moves: { jab: 'Quick jabs', ftilt: 'Spinning back kick', utilt: 'Crescent kick', dtilt: 'Slide poke', dashatk: 'Cartwheel', fsmash: 'Flying side kick', usmash: 'Double palm lift', dsmash: 'Spinning sweep', nair: 'Double kick', fair: 'Knee', bair: 'Heel snap', uair: 'Overhead arc', dair: 'One-leg stomp', nspecial: 'Two-palm push', sspecial: 'Dash slash', uspecial: 'Spinning rise', dspecial: 'Springboard kick' },
    specials: { nspecial: 'a quick push with both palms', sspecial: 'passes through people, untouchable on the way', uspecial: 'climbs and grabs the ledge from far away', dspecial: 'a dive kick that bounces off whoever it hits' } },
  name: 'Zip', desc: 'Light: fast and floaty, easy to launch', weight: 80, power: 0.9, walk: 6.1, dash: 10.4, initialDash: 11, full: -17.6, short: -12.2, dj: -15.6, jumpsquat: 3, airJumps: 1, wallJump: true,
  gravity: 0.66, maxFall: 13.5, fastFall: 17.5, airMax: 6.0, airAccel: 0.78, line: 2.6, head: 13, look: 'scarf', slideFriction: 0.96,
  actions: { runbrake: { dur: 15 }, runturn: { dur: 18 },
    taunt: { dur: 60, poses: [{ f: 0, ...ZIP_IDLE }, { f: 8, arms: [150, 90, -30, 40], legs: [20, 8, -20, 8], lean: -8 }, { f: 16, arms: [-120, 20, -30, 40], legs: [20, 8, -20, 8], lean: -16 }, { f: 40, arms: [-110, 30, 40, 100], legs: [24, 6, -18, 10], lean: -14 }, { f: 60, ...ZIP_IDLE }] } },   // flicks the scarf over his shoulder
  cpu: { like: { nspecial: 0.4, fair: 2 }, likeAir: { nspecial: 0.4 }, hop: 0.026, thr: [{ t: 'uthrow', hp: [100, 999] }],   // habits of the CPU (DEV_RULES "Fighter kits")
    b: [{ s: 's', p: 0.08, at: [40, 170], foe: 'shield', room: 220, air: false }, { s: 's', p: 0.014, at: [90, 220], room: 260, air: false }, { s: 'd', p: 0.01, at: [30, 150], room: 200, air: false }, { s: 'd', p: 0.03, at: [10, 90], y: [40, 130], room: 110, air: true }] },
  moves: {
    jab:  { startup: 2, active: 1, recovery: 4, dmg: 4, bkb: 8, kbg: 48 },
    jab2: { startup: 2, active: 2, recovery: 5, dmg: 5, bkb: 10, kbg: 55 },
    rapidjab: { cycle: 2, kbg: 25 },
    ftilt: { startup: 3, active: 3, recovery: 7, dmg: 9, bkb: 8, kbg: 98,   // spinning back kick
      hitboxes: [{ joint: 'foot', dx: 8, dy: 0, r: 14 }, { joint: 'body', dx: 26, dy: -4, r: 12 }],
      poses: [{ f: 0, arms: [-30, 60, 60, 100], legs: [-50, 80, -4, 12], lean: 16 }, { f: 2, arms: [-60, 20, 90, 60], legs: [98, 0, -26, 6], lean: -24 }, { f: 7, arms: [-60, 20, 90, 60], legs: [102, 0, -26, 6], lean: -26 }, { f: 13, ...ZIP_IDLE }] },
    utilt: { startup: 3, active: 4, recovery: 7, dmg: 8, bkb: 28, kbg: 118, angle: 82,   // crescent kick, front to back over the head
      hitboxes: [{ joint: 'foot', dx: 0, dy: -4, r: 15 }, { joint: 'body', dx: 6, dy: -38, r: 17 }],
      poses: [{ f: 0, arms: [40, 80, -10, 80], legs: [60, 90, -6, 10], lean: 4 }, { f: 3, arms: [90, 20, -90, 20], legs: [124, 0, -14, 6], lean: -10 }, { f: 7, arms: [90, 20, -90, 20], legs: [176, 0, -26, 8], lean: -24 }, { f: 14, ...ZIP_IDLE }] },
    dtilt: { startup: 2, active: 2, recovery: 6, dmg: 8, bkb: 20, kbg: 72 },
    dashatk: { startup: 4, active: 7, recovery: 10, dmg: 9, bkb: 34, kbg: 60, angle: 58, spin: 1,   // cartwheel, a heel in front twice
      hitboxes: [{ joint: 'foot', dx: 0, dy: 0, r: 15 }, { joint: 'foot2', dx: 0, dy: 0, r: 15 }, { joint: 'body', dx: 10, dy: -8, r: 24 }],
      poses: [{ f: 0, arms: [120, 30, 60, 80], legs: [30, 40, -30, 30] }, { f: 4, arms: [170, 0, 150, 0], legs: [50, 0, -50, 0], drop: -10 }, { f: 12, arms: [170, 0, 150, 0], legs: [50, 0, -50, 0], drop: -10 }, { f: 17, arms: [80, 60, 40, 80], legs: [30, 40, -20, 30], drop: 6 }, { f: 21, ...ZIP_IDLE }] },
    fsmash: { startup: 6, active: 4, recovery: 15, dmg: 18, bkb: 25, kbg: 97, chargeFrame: 4,   // flying side kick
      hitboxes: [{ joint: 'foot', dx: 10, dy: 0, r: 17 }, { joint: 'body', dx: 24, dy: -4, r: 14 }],
      poses: [{ f: 0, arms: [30, 100, 20, 110], legs: [40, 110, -20, 40], lean: 6, drop: 6 }, { f: 4, arms: [40, 110, 20, 120], legs: [70, 130, -26, 50], lean: 10, drop: 8 }, { f: 6, arms: [80, 40, -100, 10], legs: [88, 0, -40, 90], lean: -8, drop: -12 }, { f: 11, arms: [80, 40, -100, 10], legs: [90, 0, -40, 90], lean: -8, drop: -10 }, { f: 18, arms: [60, 80, 10, 100], legs: [30, 40, -20, 30], lean: 4, drop: 6 }, { f: 25, ...ZIP_IDLE }] },
    usmash: { startup: 4, dmg: 20, bkb: 30, kbg: 112, angle: 80,
      lean: -35, arms: { wind: [20, 120], strike: [170, 0], far: [20, 120], farStrike: [165, 5] } },   // both arms straight up, body arched back
    dsmash: { startup: 4, active: 8, recovery: 13, dmg: 14, bkb: 30, kbg: 93, angle: 22,   // spinning sweep: in front on frames 5-8, behind on 9-12
      hitboxes: [{ joint: 'foot', dx: 4, dy: -2, r: 16, frames: [5, 8] }, { joint: 'body', dx: 26, dy: 22, r: 14, frames: [5, 8] }, { joint: 'foot2', dx: -4, dy: -2, r: 16, frames: [9, 12] }, { joint: 'body', dx: -26, dy: 22, r: 14, frames: [9, 12] }],
      poses: [{ f: 0, arms: [40, 60, 0, 60], legs: [50, 120, 10, 110], drop: 18, lean: 8 }, { f: 4, arms: [20, 10, -40, 30], legs: [84, 0, -6, 130], drop: 26, lean: 4 }, { f: 8, arms: [20, 10, -40, 30], legs: [80, 0, -10, 130], drop: 26, lean: 0 }, { f: 9, arms: [40, 30, -20, 10], legs: [30, 140, -84, 0], drop: 26, lean: -4 }, { f: 13, arms: [40, 30, -20, 10], legs: [30, 140, -84, 0], drop: 26, lean: -4 }, { f: 25, ...ZIP_IDLE }] },
    nair: { startup: 3, active: 13, recovery: 8, dmg: 5, bkb: 16, kbg: 30, angle: 361, autocancel: 18, rehit: [10],   // two kicks, the second one harder
      hitboxes: [{ joint: 'foot', dx: 0, dy: 0, r: 16, frames: [4, 8] }, { joint: 'body', dx: 10, dy: -2, r: 25, frames: [4, 8] }, { joint: 'foot2', dx: 0, dy: 0, r: 17, frames: [10, 16], dmg: 9, bkb: 22, kbg: 98 }, { joint: 'body', dx: 10, dy: -2, r: 27, frames: [10, 16], dmg: 9, bkb: 22, kbg: 98 }],
      poses: [{ f: 0, arms: [70, 80, 30, 90], legs: [70, 110, 20, 80], lean: 0 }, { f: 3, arms: [-40, 30, 90, 30], legs: [94, 0, 10, 90], lean: -14 }, { f: 8, arms: [-40, 30, 90, 30], legs: [90, 4, 10, 90], lean: -14 }, { f: 10, arms: [90, 30, -60, 20], legs: [10, 100, 92, 0], lean: -14 }, { f: 16, arms: [90, 30, -60, 20], legs: [10, 100, 88, 4], lean: -14 }, { f: 24, ...ZIP_AIR }] },
    fair: { startup: 13, active: 8, recovery: 12, dmg: 7, bkb: 14, kbg: 60, angle: 40, autocancel: 26, landingLag: 18,   // the knee: 22 % on frames 14-15, 6 % after
      hitboxes: [{ joint: 'body', dx: 21, dy: 2, r: 17, frames: [14, 15], dmg: 24, bkb: 24, kbg: 58, angle: 34, electric: true }, { joint: 'body', dx: 21, dy: 4, r: 16, frames: [16, 21] }],
      poses: [{ f: 0, arms: [60, 90, 40, 100], legs: [40, 80, 0, 40], lean: 0 }, { f: 10, arms: [-40, 60, -60, 60], legs: [10, 120, -20, 30], lean: 14 }, { f: 13, arms: [-70, 30, -90, 30], legs: [100, 146, -26, 20], lean: -12 }, { f: 22, arms: [-70, 30, -90, 30], legs: [96, 140, -26, 20], lean: -10 }, { f: 33, ...ZIP_AIR }] },
    bair: { startup: 3, active: 3, recovery: 9, dmg: 11, bkb: 12, kbg: 100 },
    uair: { startup: 3, active: 5, recovery: 8, dmg: 10, bkb: 8, kbg: 102, angle: 80, landingLag: 14,   // overhead arc kick
      hitboxes: [{ joint: 'foot', dx: 0, dy: 0, r: 17 }, { joint: 'body', dx: 4, dy: -48, r: 28 }],
      poses: [{ f: 0, arms: [70, 60, 40, 70], legs: [70, 110, 20, 70], lean: 0 }, { f: 3, arms: [110, 10, -90, 10], legs: [118, 0, 20, 90], lean: -20 }, { f: 8, arms: [110, 10, -90, 10], legs: [182, 0, 30, 90], lean: -34 }, { f: 16, ...ZIP_AIR }] },
    dair: { startup: 5, active: 4, recovery: 11, dmg: 11, bkb: 16, kbg: 90, angle: 270, landingLag: 20,   // one-legged stomp
      hitboxes: [{ joint: 'foot', dx: 0, dy: 6, r: 18 }, { joint: 'body', dx: 0, dy: 26, r: 14 }],
      poses: [{ f: 0, arms: [120, 40, 80, 60], legs: [90, 130, 40, 100], lean: 0 }, { f: 5, arms: [140, 10, -130, 10], legs: [2, 0, 76, 130], lean: 2 }, { f: 10, arms: [140, 10, -130, 10], legs: [2, 0, 76, 130], lean: 2 }, { f: 20, ...ZIP_AIR }] },
    nspecial: { startup: 5, recovery: 10, dmg: 6, kbg: 60,
      lean: 14, arms: { wind: [-50, 130], strike: [90, 0], far: [-50, 130], farStrike: [85, 5] } },   // two-palm push
    sspecial: { startup: 6, active: 8, recovery: 16, dmg: 11, bkb: 32, kbg: 78, angle: 42, special: 'slash', heavy: false, helpless: true, landingLag: 14, selfVel: 22, inv: [4, 8],   // dash slash: passes through people, untouchable on frames 4-8
      hitboxes: [{ joint: 'hand', dx: 8, dy: 0, r: 16 }, { joint: 'body', dx: 4, dy: -10, r: 25 }],
      poses: [{ f: 0, arms: [-40, 90, 50, 110], legs: [50, 80, -30, 40], lean: 16, drop: 8 }, { f: 6, arms: [-90, 40, 40, 110], legs: [60, 60, -56, 20], lean: 30, drop: 12 }, { f: 9, arms: [100, 0, -60, 20], legs: [60, 50, -60, 14], lean: 34, drop: 12 }, { f: 15, arms: [140, 0, -60, 20], legs: [50, 40, -50, 20], lean: 24, drop: 10 }, { f: 30, ...ZIP_IDLE }] },
    uspecial: { autocancel: 15, startup: 3, dmg: 5, rise: 21, spin: 2, ledgeReach: 1.8 },   // two full body spins while rising; catches the ledge from farther away
    dspecial: { startup: 6, active: 14, recovery: 14, dmg: 12, bkb: 34, kbg: 74, angle: 62, groundAngle: 62, special: 'flipkick', heavy: false, landingLag: 14,   // flip kick: hops off the ground or dives in the air, bounces off whoever it hits
      hitboxes: [{ joint: 'foot', dx: 2, dy: 2, r: 18 }, { joint: 'body', dx: 14, dy: 14, r: 20 }],
      poses: [{ f: 0, arms: [60, 100, 30, 110], legs: [60, 120, 30, 110], lean: -10, drop: 10 }, { f: 6, arms: [-60, 20, -90, 20], legs: [54, 0, 70, 120], lean: -22 }, { f: 20, arms: [-60, 20, -90, 20], legs: [50, 0, 70, 120], lean: -18 }, { f: 34, ...ZIP_AIR }] },
  },
};
