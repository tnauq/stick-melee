import { kitOf } from './workshop.js';
// Mop (ROADMAP M2-FTR-MORE, owner decision 47): the janitor. What people throw at him ends in his bucket (p.stored, three lines), and the bucket ends on people. The keys on his belt give him away.
export const KIT_MOP = kitOf({
  name: 'Mop', desc: 'The janitor: wipes up shots and pours them back out', look: 'mop', looks: 'Overalls, a peaked cap, a bucket with three lines, a big bunch of keys', speed: 'Average, long reach', trait: null,
  weight: 98, power: 1.07, walk: 4.4, dash: 7.6, initialDash: 9.6, full: -16.4, short: -10.8, dj: -14.6, jumpsquat: 5, airJumps: 1, wallJump: false, gravity: 0.74, maxFall: 14.4, fastFall: 18.4, airMax: 4.6, airAccel: 0.52, line: 3.2, head: 14.5, slideFriction: 0.93, stand: { near: 15, far: -15, drop: 2 },
  weapon: { len: 82, grip: 0.42, rest: 74, style: 'mop', two: true }, idle: '24 84 70 40 | 18 10 -18 10 | 0 2', air: '50 60 80 30 | 28 40 -12 34 | 0 0',
  taunt: [96, '@14 40 60 60 40 | 14 6 -14 6 | 6 0 > @24 20 60 40 40 | 14 6 -14 6 | 8 0 > @34 40 60 60 40 | 14 6 -14 6 | 6 0 > @44 20 60 40 40 | 14 6 -14 6 | 8 0 > @58 160 100 60 40 | 14 6 -14 6 | -8 0 > @84 160 100 60 40 | 14 6 -14 6 | -8 0'],
  victory: [[100, '@16 40 60 60 40 | 14 6 -14 6 | -4 0 > @30 160 90 60 40 | 14 6 -14 6 | -8 0 > @42 170 40 60 40 | 14 6 -14 6 | -10 0 > @56 160 90 60 40 | 14 6 -14 6 | -8 0'], [110, '@14 30 40 60 30 | 40 20 -30 10 | 10 6 > @24 60 40 90 30 | 40 20 -30 10 | 4 6 > @34 30 40 60 30 | 40 20 -30 10 | 10 6 > @44 60 40 90 30 | 40 20 -30 10 | 4 6 > @60 90 60 100 60 | 16 6 -16 6 | -8 0'], [96, '@16 50 100 40 110 | 16 6 50 100 | -10 0 > @90 50 100 40 110 | 16 6 50 100 | -12 0']],
  alts: [['Caretaker', '#6fa8dc', '#0a1c30', '#ffd23f'], ['Boiler room', '#c96a4a', '#2a0d05', '#3a3f55'], ['Pine', '#5fae6a', '#0a2410', '#ffffff'], ['Night shift', '#565a7a', '#0a0b18', '#6ffcff'], ['Lemon', '#e8d84a', '#2c2704', '#3f7ad8']],
  names: 'Handle jabs / Long wipe / Ceiling cobweb / Under the bed / Rush job / Spring clean / Chandelier / Both corners / Wring out / Halberd / Behind the door / Lamp duty / Plunger / Mop up / Slosh / Mop copter / Wet floor',
  say: ['swallows shots into the bucket; held, the pump fills it line by line', 'pours the bucket out: the fuller, the harder', 'turns around the mop and up', 'puts up the sign; whoever runs past it slips'],
  throws: { fthrow: [8, 48, 64, 40], bthrow: [9, 46, 70, 42], uthrow: [7, 56, 80, 88], dthrow: [6, 68, 24, 74] },
  cpu: { near: 92, hop: 0.012, like: { ftilt: 1.6, dtilt: 1.2, fsmash: 0.3 }, likeAir: { fair: 1.6, bair: 1.4 }, thr: [{ t: 'dthrow', hp: [0, 70] }, { t: 'uthrow', hp: [90, 999] }], b: [{ s: 'n', p: 0.09, at: [0, 800], foe: 'shot', face: true }, { s: 'n', p: 0.02, at: [330, 900], air: false, hold: 60 }, { s: 's', p: 0.02, at: [60, 210], face: true, store: [2, 3] }, { s: 's', p: 0.016, at: [50, 170], face: true, air: false }, { s: 'd', p: 0.02, at: [120, 420], air: false }] },
  moves: {
    jab: ['10 70 50 30 | 16 14 -18 14 | 0 2 -60 > 60 30 86 20 | 28 12 -24 8 | 8 3 -60 # wp 1 11, body 34 -14 13', 3, 2, 7, 4, 12, 44, 361],
    jab2: ['30 60 70 30 | 16 14 -18 14 | 0 2 -40 > 80 10 100 10 | 30 12 -26 8 | 10 3 -40 # wp 1 12, body 40 -18 13', 5, 3, 11, 6, 24, 66, 44],
    ftilt: ['-10 70 40 40 | 14 16 -24 14 | -8 2 -30 > 88 0 96 10 | 42 16 -34 4 | 14 5 -10 # wp 1 15, wp .75 13 !9, wp .5 11 !7', 6, 4, 11, 11, 20, 88, 361],
    utilt: ['60 40 80 20 | 16 10 -18 10 | 6 2 20 > 150 10 150 0 | 14 4 -14 4 | -10 0 20 # wp 1 16, wp .7 13, body 6 -48 16', 6, 7, 12, 10.5, 32, 96, 86],
    dtilt: ['20 40 50 30 | 50 80 -10 60 | 12 16 20 > 60 0 70 0 | 54 80 -20 60 | 18 18 10 # wp 1 13, wp .7 12, body 30 32 12', 5, 4, 11, 9, 26, 60, 74],
    dashatk: ['30 40 60 30 | 50 80 -30 40 | 20 8 0 > 74 0 84 0 | 40 30 -40 20 | 24 8 10 # wp 1 18, body 26 16 18', 6, 11, 15, 10, 42, 62, 62],
    fsmash: ['200 40 180 30 | 8 10 -26 12 | -18 2 20 > 78 0 70 10 | 46 16 -36 2 | 24 8 10 # wp 1 19, wp .75 16, wp .5 13 !12', 11, 4, 22, 19, 28, 98, 361, { chargeFrame: 4 }],
    usmash: ['20 60 30 50 | 40 60 -10 50 | 10 14 30 > 160 10 160 0 | 12 4 -12 4 | -8 -6 10 # wp 1 20, wp .7 16, body 0 -56 18', 9, 6, 20, 17, 34, 98, 88, { chargeFrame: 5 }],
    dsmash: ['60 40 60 40 | 40 60 -30 50 | 0 14 40 > 70 10 40 30 | 60 70 -50 50 | 6 20 0 # wp 1 16 @7-9, body 40 28 15 @7-9, body -42 28 17 @11-15', 6, 9, 17, 14, 36, 82, 28, { chargeFrame: 4 }],
    nair: ['60 40 80 20 | 30 50 0 50 | 0 0 40 > 100 0 100 0 | 30 50 0 50 | 0 0 60 # body 30 -14 19, body -30 -14 19, body 0 -10 20', 5, 17, 11, 10.5, 20, 82, 361, { spin: 1, landingLag: 12, autocancel: 23 }],
    fair: ['190 20 170 10 | 34 44 -14 40 | -14 0 10 > 60 0 60 10 | 30 30 -20 30 | 20 0 10 # wp 1 17, wp .7 14, wp .45 11 !10.2', 9, 6, 16, 14.5, 24, 88, 361, { landingLag: 17, autocancel: 27 }],
    bair: ['60 60 80 40 | 30 40 -10 40 | 8 0 150 > 40 30 60 20 | 20 30 -24 20 | -10 0 180 # body -42 -12 17, body -22 -14 15, body -58 -10 14', 6, 5, 15, 12, 22, 90, 361, { landingLag: 13, autocancel: 22 }],
    uair: ['60 40 80 20 | 30 40 -10 40 | 10 0 0 > 160 10 160 0 | 20 20 -10 20 | -14 0 0 # wp 1 18, wp .7 14, body 0 -60 16', 6, 8, 14, 10, 28, 90, 86, { landingLag: 13, autocancel: 23 }],
    dair: ['150 30 160 20 | 60 100 40 100 | 0 0 0 > 30 0 40 0 | 50 90 30 90 | 6 0 0 # wp 1 18, wp .6 14, body 4 36 16', 10, 8, 18, 13, 22, 84, 275, { landingLag: 21, autocancel: 32 }],
    nspecial: ['30 60 60 30 | 20 20 -20 16 | 6 6 -10 > 56 10 70 10 | 44 24 -34 6 | 16 8 -10 > @24 30 50 50 40 | 34 30 -24 20 | 10 12 -20 # wp 1 24 @7-24 !3/22/30/40, wp .7 20 @7-24 !3/22/30/40', 6, 18, 12, 3, 22, 30, 40, { special: 'wipe', heavy: false, holdAt: 22, pump: 44, landingLag: 8, hitboxes: null }],
    sspecial: ['-20 60 -40 60 | 20 20 -26 14 | -14 4 60 > 90 20 100 10 | 44 14 -30 4 | 20 4 60 #', 12, 3, 20, 0, 0, 0, 0, { special: 'slosh', heavy: false, helpless: false, landingLag: 12, pour: { speed: 8.6, up: 3.6, g: 0.4, r: [11, 17, 23, 30], life: 34, dmg: [4, 10, 16, 23], bkb: [18, 34, 44, 54], kbg: 74, angle: 42 } }],
    uspecial: ['120 30 130 20 | 40 70 20 70 | 0 14 10 > 172 0 168 0 | 14 20 -10 30 | 0 0 0 # wp 1 20 @7-25, body 0 -60 22 @7-25, body 0 -16 22 @7-25, wp 1 22 @26-28 !6/50/60/80', 6, 22, 14, 2, 22, 26, 84, { special: 'spinclimb', heavy: false, rise: 18.6, landingLag: 18, rehit: [11, 16, 21, 26] }],
    dspecial: ['40 60 30 60 | 40 60 -10 50 | 14 12 40 > 60 40 40 30 | 60 90 -20 60 | 20 22 40 #', 10, 2, 18, 0, 0, 0, 0, { special: 'wetfloor', heavy: false, landingLag: 10, shot: { life: 540, wide: 88 } }],
  },
});
// The circles of the wipe keep up to three shots: the same circles once more, hitting nobody.
KIT_MOP.moves.nspecial.hitboxes = [{ joint: 'weapon', at: 0.95, r: 26, noHit: true, store: 3 }, { joint: 'body', dx: 34, dy: 4, r: 30, noHit: true, store: 3 }, { joint: 'weapon', at: 1, r: 15, frames: [7, 11] }];
