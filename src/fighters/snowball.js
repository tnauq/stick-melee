import { kitOf } from './workshop.js';
// Snowball (ROADMAP M2-FTR-MORE, owner decision 47): three balls of snow with a carrot. How much of him there is says everything (TRAITS.snow, three sizes): small he is quick and hard to hit, big he is a heavyweight. Rolling makes him grow, every hit knocks some off.
export const KIT_SNOWBALL = kitOf({
  name: 'Snowball', desc: 'Grows when he rolls, shrinks when he is hit; throws his own head', look: 'snow', looks: 'Three balls of snow, twigs for arms, a carrot, a bucket for a hat', speed: 'Small: fast. Big: slow', trait: 'snow',
  weight: 94, power: 1.25, walk: 4.5, dash: 7.7, initialDash: 9.4, full: -16.2, short: -10.6, dj: -15, jumpsquat: 5, airJumps: 1, wallJump: false, gravity: 0.7, maxFall: 13.6, fastFall: 17.6, airMax: 4.8, airAccel: 0.56, line: 3, head: 13, slideFriction: 0.96, stand: { near: 12, far: -12, drop: 8 },
  idle: '50 60 40 70 | 14 26 -14 26 | 0 8', air: '110 20 100 20 | 24 40 -14 40 | 0 0',
  taunt: [90, '@12 90 40 -90 40 | 14 26 -14 26 | 0 8 > @22 150 60 -90 40 | 14 26 -14 26 | -6 8 > @32 90 40 -150 60 | 14 26 -14 26 | 6 8 > @42 150 60 -90 40 | 14 26 -14 26 | -6 8 > @56 60 100 50 110 | 30 60 0 60 | 8 20 > @78 60 100 50 110 | 30 60 0 60 | 8 20'],
  victory: [[90, '@16 150 0 -150 0 | 14 26 -14 26 | 0 8 > @30 170 0 -170 0 | 14 10 -14 10 | 0 -14 > @40 150 0 -150 0 | 14 26 -14 26 | 0 8'], [100, '@14 80 90 60 100 | 14 26 -14 26 | -10 8 > @90 80 90 60 100 | 14 26 -14 26 | -12 8'], [96, '@14 120 20 -120 20 | 50 90 -50 90 | 0 26 > @84 120 20 -120 20 | 50 90 -50 90 | 0 26']],
  alts: [['Slush', '#8fd8ff', '#0a2436', '#ff8a3a'], ['Yellow', '#f2e27a', '#322c06', '#7a4f38'], ['Cherry ice', '#ff9fb4', '#360a16', '#ffffff'], ['Coal', '#555b6e', '#08090e', '#ff7a45'], ['Mint choc', '#a8ecc8', '#0c2c1c', '#6a4028']],
  names: 'Twig slaps / Carrot stab / Bucket butt / Snow shovel / Belly slide / Avalanche arm / Hat trick / Slush / Snow angel / Carrot dive / Rear bump / Bucket up / Bottom ball / Heads up / Pack snow / Geyser / Shake off',
  say: ['throws his head; B again and the rest of him goes after it', 'rolls and grows; hold for longer', 'the smaller he is, the higher', 'bursts and goes down one size'],
  throws: { fthrow: [7, 48, 64, 42], bthrow: [8, 46, 70, 42], uthrow: [6, 58, 78, 88], dthrow: [6, 66, 26, 74] },
  cpu: { near: 64, hop: 0.02, like: { ftilt: 1.4, usmash: 0.4 }, likeAir: { nair: 1.3, bair: 1.5 }, thr: [{ t: 'dthrow', hp: [0, 70] }, { t: 'bthrow', hp: [90, 999] }], b: [{ s: 'n', p: 0.014, at: [130, 380], face: true }, { s: 's', p: 0.02, at: [240, 700], room: 260, face: true, air: false, hold: 60 }, { s: 's', p: 0.012, at: [110, 300], room: 300, face: true, air: false }, { s: 'd', p: 0.024, at: [0, 70], foe: 'ground' }, { s: 'd', p: 0.05, at: [0, 80], foe: 'startup', air: false }] },
  moves: {
    jab: ['30 100 30 90 | 14 26 -14 26 | 0 8 > 96 0 30 90 | 22 24 -18 22 | 8 6 # hand 4 0 11, body 22 -16 12', 3, 2, 7, 3, 10, 42, 361],
    jab2: ['30 90 30 100 | 18 26 -14 26 | 4 8 > 30 90 100 0 | 24 24 -20 22 | 12 6 # body 34 -20 13, body 20 -14 12', 4, 3, 12, 5, 22, 62, 40],
    ftilt: ['0 110 40 90 | 14 30 -18 26 | -8 8 > 92 0 30 90 | 40 24 -30 14 | 16 6 # hand 14 0 12 !11, hand 2 0 11, body 22 -18 12', 4, 3, 11, 9, 12, 94, 361],
    utilt: ['60 60 60 60 | 24 50 -10 50 | 10 18 > 30 40 -30 40 | 14 16 -14 16 | -14 0 # head 2 -8 19, body 0 -50 17', 4, 6, 11, 8.5, 30, 106, 88],
    dtilt: ['10 40 20 40 | 40 80 -10 70 | 10 24 > 60 10 40 30 | 40 80 -20 70 | 20 26 # hand 8 4 14, body 26 30 14', 3, 4, 9, 8, 24, 58, 76],
    dashatk: ['80 30 70 30 | 40 60 -20 50 | 24 10 > 120 0 110 0 | -60 40 -80 30 | 74 28 # body 14 14 26 @7-13, body 12 14 22 @14-25 !5.8/20/50/70', 6, 19, 13, 11, 40, 64, 56],
    fsmash: ['-60 60 60 60 | 10 26 -24 24 | -18 8 > 86 0 30 80 | 40 24 -34 14 | 22 8 # hand 14 0 22, body 28 -12 19, hand 0 0 14 !12', 9, 4, 19, 18, 28, 98, 40, { chargeFrame: 5 }],
    usmash: ['30 100 30 100 | 40 80 0 80 | 0 24 > 160 10 150 10 | 10 14 -10 14 | -4 0 # head 0 -14 24, body 0 -60 20', 7, 5, 18, 16, 34, 98, 88, { chargeFrame: 4 }],
    dsmash: ['130 10 -130 10 | 20 30 -20 30 | 0 4 > 60 0 -60 0 | 50 90 -50 90 | 0 26 # body 32 26 22, body -32 26 22, body 0 24 20', 6, 5, 18, 14, 36, 82, 26, { chargeFrame: 4 }],
    nair: ['70 40 -70 40 | 30 60 10 60 | 0 0 > 96 0 -96 0 | 50 30 -50 30 | 0 0 # body 0 -6 30 @4-7, body 0 -6 27 @8-22 !7.2/12/70/361', 3, 19, 9, 11.5, 18, 88, 361, { landingLag: 10, autocancel: 22 }],
    fair: ['170 30 40 60 | 30 50 -10 50 | -14 0 > 70 0 40 60 | 30 40 -20 40 | 18 0 # hand 12 0 16, body 26 -10 15', 7, 6, 14, 13.5, 22, 88, 361, { landingLag: 14, autocancel: 24 }],
    bair: ['60 60 60 60 | 30 60 10 60 | 10 0 > 80 20 80 20 | 60 80 40 90 | -20 0 # body -26 4 21, body -14 -10 17', 5, 6, 13, 12, 24, 88, 361, { landingLag: 11, autocancel: 20 }],
    uair: ['80 40 70 40 | 30 60 10 60 | 14 0 > 40 20 -40 20 | 20 40 0 40 | -12 0 # head 0 -12 21, body 0 -50 17', 5, 7, 13, 10, 30, 92, 88, { landingLag: 11, autocancel: 21 }],
    dair: ['120 10 -120 10 | 70 130 50 130 | 0 0 > 150 10 -150 10 | 20 40 0 40 | 0 0 # body 0 36 25', 9, 16, 16, 13, 24, 84, 272, { landingLag: 21, autocancel: 38 }],
    nspecial: ['40 100 40 110 | 18 30 -14 28 | -14 10 > 100 0 90 10 | 34 24 -24 20 | 16 8 #', 11, 3, 17, 8, 24, 70, 50, { special: 'headsup', heavy: false, landingLag: 10, shot: { speed: 9.5, up: 5.5 }, variants: { after: ['60 40 -60 40 | 20 40 -20 40 | 0 10 > 110 0 -110 0 | 30 20 -30 20 | 0 0 # body 0 0 34', 14, 5, 14, 9, 40, 70, 72, { inv: [1, 16] }] } }],
    sspecial: ['60 110 50 110 | 70 130 50 130 | 10 20 > 70 120 60 120 | 90 134 70 134 | 0 20 # body 0 0 27', 9, 44, 14, 7, 36, 66, 52, { special: 'packsnow', heavy: false, helpless: false, selfVel: 5.6, most: 11.4, landingLag: 8 }],
    uspecial: ['40 60 -40 60 | 50 100 20 100 | 0 26 > 150 0 -150 0 | 10 10 -10 10 | 0 0 # body 0 40 24 @8-14, body 0 -20 24 @8-18 !5/34/50/84', 7, 18, 16, 8, 44, 62, 70, { special: 'geyser', heavy: false, rise: 18.2, landingLag: 18 }],
    dspecial: ['50 110 40 120 | 40 80 10 80 | 0 22 > 130 0 -130 0 | 26 20 -26 20 | 0 2 # body 0 -8 54', 13, 4, 20, 14, 44, 76, 50, { special: 'shakeoff', heavy: false, landingLag: 12, variants: { s0: { dmg: 5, bkb: 30, kbg: 40, hitboxes: [{ joint: 'body', dx: 0, dy: -4, r: 44 }] }, s1: {}, s2: { dmg: 20, bkb: 50, kbg: 88, hitboxes: [{ joint: 'body', dx: 0, dy: -12, r: 62 }] } } }],
  },
});
export const SNOW_SIZES = {
  0: { stats: { scale: 0.78, weight: 70, walk: 5.8, dash: 9.8, initialDash: 11, airMax: 5.8, airAccel: 0.74, jumpsquat: 3, full: -17.4, power: 0.82 } },
  2: { stats: { scale: 1.24, weight: 122, walk: 3.6, dash: 6.2, initialDash: 11, airMax: 4.1, airAccel: 0.44, jumpsquat: 6, full: -15.2, power: 1.16, bodyR: 16 } },
};
