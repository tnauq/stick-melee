import { kitOf, wsMove, wsPose } from './workshop.js';
// Rook (ROADMAP M2-FTR-MORE, owner decision 47): a small knight behind a tower shield. From the front he is a wall that walks (TRAITS.rook, src/sim/crew.js); the back is open. He throws the shield, rides it, plants it, and until he has it back he is a quick swordsman (ROOK_BARE = OVERRIDES 'rook:bare').
const RK_IDLE = '30 60 46 44 | 20 14 -18 14 | 0 3';
export const KIT_ROOK = kitOf({
  name: 'Rook', desc: 'A wall that walks: nothing gets past his shield, until he throws it', look: 'tower', looks: 'A great helm, and a tower shield bigger than himself', speed: 'Slow; without the shield quick', trait: 'rook',
  weight: 112, power: 1.04, walk: 3.6, dash: 6.4, initialDash: 11, full: -15.6, short: -10.2, dj: -13.4, jumpsquat: 6, airJumps: 1, wallJump: false, gravity: 0.86, maxFall: 16.2, fastFall: 20.4, airMax: 4, airAccel: 0.42, line: 3.6, head: 14, slideFriction: 0.86, stand: { near: 16, far: -16, drop: 3 },
  weapon: { len: 44, grip: 0.12, rest: 40, style: 'sword' }, idle: RK_IDLE, air: '60 50 56 40 | 26 40 -14 34 | 0 0',
  taunt: [80, '@10 30 60 90 10 | 20 14 -18 14 | 0 3 > @20 120 0 90 10 | 20 14 -18 14 | -6 3 > @26 86 0 90 10 | 26 14 -22 10 | 10 3 > @32 120 0 90 10 | 20 14 -18 14 | -6 3 > @38 86 0 90 10 | 26 14 -22 10 | 10 3 > @52 160 20 40 40 | 18 10 -18 10 | -10 0'],
  victory: [[90, '@14 170 0 70 40 | 16 6 -16 6 | -8 0 > @40 170 0 70 40 | 16 6 -16 6 | -8 0 > @54 60 90 70 40 | 16 6 -16 6 | 0 0'], [100, '@16 20 20 80 20 | 60 100 -30 100 | 6 26 > @90 20 20 80 20 | 60 100 -30 100 | 8 26'], [96, '@12 90 0 60 60 | 24 10 -24 10 | 0 0 > @20 200 0 60 60 | 24 10 -24 10 | -8 0 > @28 90 0 60 60 | 30 10 -30 10 | 10 6 > @44 40 100 30 110 | 12 4 -12 4 | -4 0']],
  alts: [['Castle', '#b9b2a4', '#231f18', '#b8333a'], ['Rust', '#c9703a', '#2a1003', '#e8d9a8'], ['Jade', '#4fb88a', '#052a1c', '#f3cf5a'], ['Royal', '#6a5cd8', '#0e0a30', '#ffd23f'], ['Soot', '#4a4e5c', '#08090d', '#e0e6f2']],
  names: 'Rim and pommel / Shield shove / Rampart / Low rim / Battering ram / Drawbridge / Roof / Portcullis / Turn about / Chop / Back cut / Spire / Gate drop / Hurl / Sled / Hoist / Plant',
  say: ['the shield slides, lies there, and anybody can kick it; without it: a lunge', 'rides the shield; without it: a dash with the sword in front', 'up behind the shield; without it: a turning leap', 'holds the shield up, then a bash; without it: whistles, and the shield comes home'],
  throws: { fthrow: [9, 50, 62, 42], bthrow: [9, 50, 66, 40], uthrow: [8, 56, 72, 88], dthrow: [8, 66, 30, 66] },
  actions: { roll: { dur: 36, inv: [4, 18] }, spotdodge: { dur: 32, inv: [3, 18] }, runbrake: { dur: 24 } },
  cpu: { near: 74, hop: 0.008, like: { ftilt: 1.6, dtilt: 1.2, fsmash: 0.3 }, likeAir: { fair: 1.6, bair: 1.4 }, thr: [{ t: 'dthrow', hp: [0, 70] }, { t: 'bthrow', hp: [90, 999] }], b: [{ s: 'n', p: 0.012, at: [150, 420], face: true, air: false }, { s: 's', p: 0.012, at: [130, 320], room: 330, face: true, air: false }, { s: 'd', p: 0.05, at: [0, 700], foe: 'shot', face: true, hold: 36, air: false }, { s: 'd', at: [0, 110], y: [-70, 70], foe: 'startup', face: true, hold: 26, air: false }, { s: 'd', p: 0.007, at: [30, 130], face: true, hold: 18, air: false }] },
  moves: {
    jab: ['20 100 90 20 | 20 14 -18 14 | 0 3 > 40 90 96 0 | 28 12 -22 10 | 8 3 # body 34 -16 15', 3, 3, 9, 5, 14, 44, 361],
    jab2: ['-20 90 80 40 | 20 14 -18 14 | -6 3 > 88 0 60 70 | 28 12 -24 10 | 10 3 # wp .5 11, wp 1 11, hand 0 0 12', 5, 3, 13, 7, 26, 74, 40],
    ftilt: ['20 90 50 100 | 16 20 -20 14 | -8 4 > 30 80 100 0 | 40 14 -30 6 | 14 4 # body 40 -14 19, body 22 -10 16', 6, 4, 13, 10, 34, 74, 361],
    utilt: ['30 60 60 60 | 24 24 -14 20 | 0 8 > 40 60 172 0 | 14 6 -14 6 | -4 -6 # body 10 -74 20, body 4 -52 18', 6, 6, 12, 9.5, 38, 92, 86],
    dtilt: ['20 40 40 40 | 50 80 -20 60 | 8 18 > 30 40 60 0 | 56 80 -30 60 | 16 20 # body 38 22 17, body 20 20 15', 4, 3, 12, 9, 30, 58, 36],
    dashatk: ['20 80 70 60 | 30 40 -20 30 | 20 8 > 30 70 96 6 | 44 20 -40 20 | 26 10 # body 36 -4 23', 6, 8, 17, 12, 48, 66, 44],
    fsmash: ['20 80 200 30 | 10 10 -26 14 | -18 4 > 30 60 74 0 | 40 20 -34 8 | 24 10 # body 46 10 24, body 40 -18 20, body 20 -40 15 !14', 13, 4, 24, 20, 34, 94, 361, { chargeFrame: 5 }],
    usmash: ['30 60 30 60 | 40 70 0 60 | 4 20 > 160 20 170 0 | 12 4 -12 4 | -2 -8 # body 0 -78 28, body 0 -50 22', 8, 6, 21, 17, 38, 92, 88, { chargeFrame: 5 }],
    dsmash: ['30 60 150 40 | 20 20 -20 20 | -6 4 > 70 60 20 10 | 40 60 -40 60 | 4 22 # body 30 28 22, body -28 28 20, body 0 26 18', 8, 5, 21, 16, 40, 78, 30, { chargeFrame: 5 }],
    nair: ['60 60 60 60 | 30 50 0 50 | 0 0 > 90 0 -90 0 | 40 60 10 60 | 0 0 # body 26 -14 20, body -26 -14 20, body 0 -10 20', 5, 13, 13, 11.5, 24, 80, 361, { spin: 1, landingLag: 13, autocancel: 24 }],
    fair: ['190 20 70 50 | 30 40 -10 40 | -14 0 > 60 0 60 60 | 30 30 -20 30 | 18 0 # wp .4 12, wp .8 13, wp 1.0 13, hand 0 0 13', 8, 6, 16, 14.5, 26, 84, 361, { landingLag: 17, autocancel: 26 }],
    bair: ['80 90 60 60 | 30 40 -10 40 | 10 0 > -84 0 70 60 | 20 40 -20 30 | 6 0 # wp .5 12, wp 1 13, hand 0 0 13', 6, 5, 15, 12, 26, 86, 361, { landingLag: 13, autocancel: 22 }],
    uair: ['40 90 100 60 | 30 40 -10 40 | 0 0 > 176 0 170 0 | 20 30 -10 30 | -6 0 # wp .6 13, wp 1 13, body 0 -66 20', 6, 7, 15, 11, 32, 84, 86, { landingLag: 14, autocancel: 23 }],
    dair: ['150 20 160 10 | 60 110 40 110 | 0 0 > 60 60 6 0 | 40 90 20 90 | 0 0 # body 0 40 24, body 0 16 18', 13, 14, 18, 14, 26, 82, 270, { landingLag: 23, autocancel: 42 }],
    nspecial: ['20 60 -30 60 | 14 20 -24 12 | -16 4 > 40 60 100 0 | 40 20 -30 6 | 18 4 #', 14, 4, 20, 0, 0, 0, 0, { special: 'castle', heavy: false, shot: 13.5, landingLag: 10, variants: { bare: ['10 100 40 90 | 20 30 -20 20 | -8 6 > 94 0 -40 40 | 50 16 -44 6 | 18 8 # wp .4 11, wp .8 12, wp 1 13', 7, 7, 15, 9, 24, 78, 361, { selfVel: 11 }] } }],
    sspecial: ['40 60 40 60 | 40 60 0 50 | 0 14 > 110 20 -100 20 | 40 70 -20 60 | 4 22 # body 16 18 27', 10, 42, 16, 11, 44, 66, 52, { special: 'sled', heavy: false, selfVel: 11, landingLag: 10, helpless: false, variants: { bare: ['10 110 40 90 | 30 50 -20 30 | 10 8 > 96 0 -60 20 | 50 20 -54 10 | 30 12 # wp .4 13, wp 1 14, body 14 -10 18', 6, 9, 17, 8, 34, 66, 50, { selfVel: 17 }] } }],
    uspecial: ['40 60 40 60 | 50 90 20 90 | 0 20 > 60 40 172 0 | 10 6 -14 12 | 0 0 # body 0 -76 26 @8-13, body 0 -66 22 @14-26 !6/40/40/88', 7, 20, 14, 10, 52, 54, 86, { special: 'lift', heavy: false, rise: 16.6, landingLag: 20, variants: { bare: ['30 110 40 90 | 50 90 20 90 | 0 16 > 96 0 -96 0 | 20 40 -10 40 | 0 0 # wp .5 14, wp 1 15, body 0 -14 22', 5, 22, 12, 3, 24, 30, 82, { rise: 19.5, spin: 2, rehit: [10, 15, 20, 25] }] } }],
    dspecial: ['30 60 60 40 | 26 30 -20 30 | 0 8 > 30 80 92 0 | 40 50 -30 40 | 6 14 > @26 30 80 92 0 | 40 50 -30 40 | 6 14 #', 8, 12, 12, 0, 0, 0, 0, { special: 'plant', heavy: false, holdAt: 12, landingLag: 6, variants: { bash: ['20 90 40 100 | 20 40 -20 30 | -8 12 > 30 80 104 0 | 50 20 -36 6 | 18 6 # body 42 -12 24, body 20 -10 18', 5, 4, 18, 12, 42, 82, 44], bare: ['40 130 60 40 | 18 10 -18 10 | -6 0 > 44 136 60 40 | 18 10 -18 10 | -6 0 #', 6, 4, 10, 0, 0, 0, 0] } }],
  },
});
const rkRest = wsPose(RK_IDLE), rkFast = o => wsMove(o, rkRest);
export const ROOK_BARE = {
  stats: { walk: 6.2, dash: 9.9, initialDash: 11.4, weight: 86, full: -18.4, short: -11.4, dj: -16.4, jumpsquat: 4, airMax: 5.8, airAccel: 0.68, wallJump: true },
  moves: {
    jab: rkFast(['20 110 40 90 | 20 14 -18 14 | 0 3 > 94 0 40 90 | 26 12 -22 10 | 8 3 # wp .5 10, wp 1 10, hand 0 0 10', 2, 2, 7, 4, 10, 44, 361]),
    ftilt: rkFast(['0 110 40 90 | 20 14 -24 14 | -6 3 > 96 0 -30 60 | 44 10 -34 4 | 14 4 # wp .4 11, wp .8 12, wp 1 12', 4, 3, 11, 9, 12, 92, 361]),
    utilt: rkFast(['60 40 40 90 | 20 14 -18 14 | 4 3 > 170 0 40 90 | 16 6 -16 6 | -8 0 # wp .5 13, wp 1 14, hand 0 0 12', 4, 5, 10, 8, 30, 104, 86]),
    fsmash: rkFast(['220 40 60 60 | 10 10 -26 14 | -14 4 > 72 0 -40 60 | 44 14 -34 4 | 20 6 # wp .4 13, wp .8 14, wp 1 14, hand 0 0 13 !12', 9, 4, 22, 16, 30, 96, 361, { chargeFrame: 5 }]),
    usmash: rkFast(['40 100 40 90 | 40 70 0 60 | 6 16 > 176 0 40 90 | 14 4 -14 4 | -6 -4 # wp .5 15, wp 1 17, body 0 -50 18', 7, 5, 18, 13, 34, 98, 86, { chargeFrame: 5 }]),
    dsmash: rkFast(['40 80 40 80 | 40 80 -10 70 | 0 20 > 80 0 -60 40 | 60 80 -50 60 | 4 24 # wp .6 13, wp 1 14, body -26 24 15, body 0 22 16', 6, 4, 18, 12, 34, 82, 26, { chargeFrame: 4 }]),
  },
};
