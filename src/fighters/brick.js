// Brick (ROADMAP M2-FTR-BRICK): the heavy (Bowser / DK archetype without a carry throw). Everything starts 2-4 frames later than Stick's and hits about a
// quarter harder (`power` 1.12 on top of these numbers); the forward smash has super armour. Fists, shoulders and bulk, hardly any kicks. Format: DEV_RULES.md.
const BRICK_IDLE = { arms: [45, 125, 30, 140], legs: [16, 10, -16, 10], lean: 0, drop: 0 }, BRICK_AIR = { arms: [70, 70, 40, 80], legs: [25, 35, -10, 25], lean: 0, drop: 0 };
export const KIT_BRICK = {
  victory: [   // results screen: nothing held, A, B
    { dur: 90, poses: [{ f: 0, ...BRICK_IDLE }, { f: 14, arms: [96, 78, -96, -78], legs: [28, 14, -28, 14], lean: 0, drop: 8 }, { f: 30, arms: [106, 84, -106, -84], legs: [28, 14, -28, 14], lean: 0, drop: 6 }, { f: 40, arms: [96, 78, -96, -78], legs: [28, 14, -28, 14], lean: 0, drop: 8 }, { f: 52, arms: [106, 84, -106, -84], legs: [28, 14, -28, 14], lean: 0, drop: 6 }, { f: 90, arms: [106, 84, -106, -84], legs: [28, 14, -28, 14], lean: 0, drop: 6 }] },
    { dur: 90, poses: [{ f: 0, ...BRICK_IDLE }, { f: 16, arms: [176, 10, 168, 14], legs: [24, 10, -24, 10], lean: -14, drop: 0 }, { f: 24, arms: [34, 6, 28, 8], legs: [40, 60, -30, 50], lean: 30, drop: 26 }, { f: 46, arms: [34, 6, 28, 8], legs: [40, 60, -30, 50], lean: 30, drop: 26 }, { f: 64, arms: [130, 20, -130, -20], legs: [30, 14, -30, 14], lean: -18, drop: 6 }, { f: 90, arms: [130, 20, -130, -20], legs: [30, 14, -30, 14], lean: -18, drop: 6 }] },
    { dur: 84, poses: [{ f: 0, ...BRICK_IDLE }, { f: 12, arms: [30, 130, -70, 50], legs: [26, 10, -26, 10], lean: -12, drop: 4 }, { f: 20, arms: [70, 40, 20, 140], legs: [26, 10, -26, 10], lean: -10, drop: 4 }, { f: 28, arms: [30, 130, -70, 50], legs: [26, 10, -26, 10], lean: -12, drop: 4 }, { f: 36, arms: [70, 40, 20, 140], legs: [26, 10, -26, 10], lean: -10, drop: 4 }, { f: 50, arms: [60, 60, 50, 70], legs: [22, 6, -22, 6], lean: -8, drop: 2 }, { f: 84, arms: [60, 60, 50, 70], legs: [22, 6, -22, 6], lean: -8, drop: 2 }] },
  ],
  alts: [{}, { name: 'Cedar', body: '#c07a3e', ink: '#241003', cloth: '#e9e2c8' }, { name: 'Cactus', body: '#3fae72', ink: '#062114', cloth: '#ffcf4a' }, { name: 'Grape', body: '#8b57d6', ink: '#12072a', cloth: '#ffb37a' }, { name: 'Marble', body: '#e7e4da', ink: '#2a2620', cloth: '#4a5c8a' }, { name: 'Coal', body: '#4a4a55', ink: '#060608', cloth: '#ff8a2b' }],   // outfits (M2-COS-01): {} = the player's own colour
  info: { look: 'Square head, thick lines, slab fists', speed: 'Slow, falls fast',   // words for the move list and the README (tools/move-list.js)
    moves: { jab: 'Slab jab', ftilt: 'Wide hook', utilt: 'Overhead swat', dtilt: 'Low straight', dashatk: 'Shoulder ram', fsmash: 'Two-handed hammer', usmash: 'Double fist lift', dsmash: 'Lariat', nair: 'Body press', fair: 'Double chop', bair: 'Mule kick', uair: 'Skull lift', dair: 'Double stomp', nspecial: 'Slab burst', sspecial: 'Shoulder charge', uspecial: 'Fortress', dspecial: 'Ground pound' },
    specials: { nspecial: 'a slow, heavy burst', sspecial: 'a charge behind the shoulder', uspecial: 'a spinning ball: rolls on the ground, climbs in the air', dspecial: 'a wide shockwave; a dive in the air' } },
  name: 'Brick', desc: 'Heavy: hard to launch, hits hard, slow', weight: 125, power: 1.12, walk: 4.3, dash: 7.3, initialDash: 13, full: -16.4, short: -11.2, dj: -14.2, jumpsquat: 6, airJumps: 1, wallJump: false,
  gravity: 0.8, maxFall: 15.5, fastFall: 19.5, airMax: 4.2, airAccel: 0.48, line: 4.6, head: 17, look: 'square', slideFriction: 0.86,
  actions: { roll: { dur: 34, inv: [4, 19] }, spotdodge: { dur: 32, inv: [3, 20] }, runbrake: { dur: 22 }, runturn: { dur: 24 },
    taunt: { dur: 84, poses: [{ f: 0, ...BRICK_IDLE }, { f: 12, arms: [60, 60, -60, 60], legs: [26, 10, -26, 10], lean: -10, drop: 4 }, { f: 20, arms: [30, 130, -70, 50], legs: [26, 10, -26, 10], lean: -12, drop: 4 }, { f: 28, arms: [70, 40, 20, 140], legs: [26, 10, -26, 10], lean: -10, drop: 4 }, { f: 36, arms: [30, 130, -70, 50], legs: [26, 10, -26, 10], lean: -12, drop: 4 }, { f: 44, arms: [70, 40, 20, 140], legs: [26, 10, -26, 10], lean: -10, drop: 4 }, { f: 54, arms: [120, 20, -120, 20], legs: [30, 14, -30, 14], lean: -18, drop: 6 }, { f: 72, arms: [120, 20, -120, 20], legs: [30, 14, -30, 14], lean: -18, drop: 6 }, { f: 84, ...BRICK_IDLE }] } },   // beats his chest and roars
  cpu: { near: 78, like: { nspecial: 0.4, dspecial: 0.5, fsmash: 0.13 }, likeAir: { nspecial: 0.4 }, oos: { s: 'u', at: 72 }, thr: [{ t: 'bthrow', hp: [90, 999] }],   // habits of the CPU (DEV_RULES "Fighter kits")
    b: [{ mv: 'fsmash', p: 0.09, at: [0, 86], foe: 'jab', air: false }, { s: 's', lv: 6, p: 0.018, at: [56, 92], room: 160, air: false }, { s: 'd', p: 0.03, at: [0, 40], y: [70, 360], room: 1, air: true }] },
  // Base damage; `power` multiplies it.
  moves: {
    jab:  { startup: 4, active: 2, recovery: 6, dmg: 6, bkb: 14, kbg: 55 },
    jab2: { startup: 5, active: 2, recovery: 8, dmg: 7, bkb: 16, kbg: 62 },
    ftilt: { startup: 7, active: 3, recovery: 11, dmg: 11, bkb: 10, kbg: 100, lean: 16, arms: { wind: [-80, 60], strike: [100, 24], far: [60, 110] },   // wide hook
      hitboxes: [{ joint: 'hand', dx: 22, dy: 0, r: 17 }, { joint: 'body', dx: 20, dy: -18, r: 15 }] },
    utilt: { startup: 7, active: 4, recovery: 11, dmg: 10, bkb: 30, kbg: 118, lean: -8, arms: { wind: [-30, 20], strike: [164, 10], far: [40, 120] },   // overhead swat
      hitboxes: [{ joint: 'hand', dx: 4, dy: -8, r: 19 }, { joint: 'body', dx: 10, dy: -44, r: 18 }] },
    dtilt: { startup: 6, active: 3, recovery: 10, dmg: 10, bkb: 24, kbg: 74, angle: 28, lean: 26, stance: 'crouch', arms: { wind: [-30, 50], strike: [58, 0], far: [40, 120] },   // low straight
      hitboxes: [{ joint: 'hand', dx: 14, dy: 4, r: 16 }, { joint: 'body', dx: 28, dy: 20, r: 14 }] },
    dashatk: { startup: 8, active: 6, recovery: 15, dmg: 12, bkb: 36, kbg: 66, angle: 48, lean: 36, arms: { wind: [-10, 130], strike: [30, 140], far: [-20, 130] },   // shoulder ram
      hitboxes: [{ joint: 'body', dx: 22, dy: -16, r: 25 }] },
    fsmash: { startup: 10, dmg: 21, bkb: 30, kbg: 100, armor: { frames: [4, 9], threshold: 12 },
      arms: { wind: [195, 40], strike: [135, 0], far: [185, 40], farStrike: [130, 5] } },   // two-handed hammer; frames 4-9 shrug off anything up to 12 %
    usmash: { startup: 9, active: 5, recovery: 17, dmg: 18, bkb: 34, kbg: 92, angle: 86, lean: -4, arms: { wind: [30, 60], strike: [172, 0], far: [20, 60], farStrike: [166, 10] },   // both fists overhead
      hitboxes: [{ joint: 'hand', dx: 0, dy: -6, r: 24 }, { joint: 'body', dx: 0, dy: -52, r: 32 }] },
    dsmash: { startup: 9, active: 5, recovery: 19, dmg: 17, bkb: 30, kbg: 82, angle: 28, lean: 0, arms: { wind: [70, 100], strike: [84, 0], far: [-60, 90], farStrike: [-84, 0] },   // lariat, both sides
      hitboxes: [{ joint: 'body', dx: 42, dy: 2, r: 22 }, { joint: 'body', dx: -42, dy: 2, r: 22 }, { joint: 'body', dx: 0, dy: 18, r: 20 }] },
    nair: { startup: 5, active: 8, recovery: 11, dmg: 13, bkb: 20, kbg: 78, angle: 361, autocancel: 16,   // body press
      hitboxes: [{ joint: 'body', dx: 4, dy: -6, r: 38 }],
      poses: [{ f: 0, arms: [80, 80, 40, 90], legs: [60, 100, 40, 90], lean: 0 }, { f: 5, arms: [120, 0, -110, 0], legs: [40, 10, -50, 10], lean: 34 }, { f: 13, arms: [120, 0, -110, 0], legs: [40, 10, -50, 10], lean: 40 }, { f: 24, ...BRICK_AIR }] },
    fair: { startup: 8, active: 4, recovery: 15, dmg: 14, bkb: 16, kbg: 82, angle: 38, autocancel: 20, lean: 18, arms: { wind: [195, 50], strike: [72, 0], far: [188, 50], farStrike: [66, 5] },   // two-handed chop
      hitboxes: [{ joint: 'hand', dx: 18, dy: 0, r: 20 }, { joint: 'body', dx: 18, dy: -14, r: 16 }] },
    bair: { startup: 6, active: 4, recovery: 12, dmg: 13, bkb: 14, kbg: 82, angle: 36, autocancel: 17,   // mule kick, both heels
      hitboxes: [{ joint: 'foot', dx: -4, dy: 0, r: 19 }, { joint: 'body', dx: -22, dy: 0, r: 17 }],
      poses: [{ f: 0, arms: [70, 80, 60, 90], legs: [70, 130, 60, 130], lean: 20 }, { f: 6, arms: [120, 10, 110, 10], legs: [-78, 0, -86, 0], lean: 34 }, { f: 11, arms: [120, 10, 110, 10], legs: [-78, 0, -86, 0], lean: 34 }, { f: 22, ...BRICK_AIR }] },
    uair: { startup: 7, active: 4, recovery: 12, dmg: 12, bkb: 8, kbg: 104, angle: 86, autocancel: 17,   // rising headbutt
      hitboxes: [{ joint: 'head', dx: 0, dy: -6, r: 25 }, { joint: 'body', dx: 0, dy: -52, r: 28 }],
      poses: [{ f: 0, arms: [30, 60, 0, 60], legs: [50, 90, 30, 80], lean: 24 }, { f: 6, arms: [-30, 60, -50, 60], legs: [50, 90, 30, 80], lean: 30 }, { f: 8, arms: [-70, 10, -90, 10], legs: [10, 20, -20, 30], lean: -10 }, { f: 12, arms: [-70, 10, -90, 10], legs: [10, 20, -20, 30], lean: -18 }, { f: 23, ...BRICK_AIR }] },
    dair: { startup: 9, active: 5, recovery: 15, dmg: 14, bkb: 18, kbg: 92, angle: 270, autocancel: 24,   // double stomp
      hitboxes: [{ joint: 'body', dx: 0, dy: 52, r: 21 }, { joint: 'body', dx: 0, dy: 28, r: 18 }],
      poses: [{ f: 0, arms: [110, 60, 90, 70], legs: [90, 130, 80, 130], lean: 0 }, { f: 8, arms: [130, 50, -120, 30], legs: [100, 140, 90, 140], lean: 0, drop: -4 }, { f: 10, arms: [165, 0, -165, 0], legs: [8, 0, -8, 0], lean: 0, drop: 4 }, { f: 16, arms: [165, 0, -165, 0], legs: [8, 0, -8, 0], lean: 0, drop: 4 }, { f: 29, ...BRICK_AIR }] },
    nspecial: { startup: 11, active: 3, recovery: 19, dmg: 13, bkb: 26, kbg: 82, lean: 14 },
    sspecial: { autocancel: 15, startup: 10, active: 5, dmg: 15, bkb: 35, kbg: 72, selfVel: 8,
                                lean: 30, arms: { wind: [-25, 135], strike: [15, 140], far: [-5, 135] } },   // shoulder first, fists tucked
    uspecial: { startup: 5, active: 26, recovery: 16, dmg: 3, bkb: 24, kbg: 20, angle: 60, special: 'fortress', helpless: true, landingLag: 20, rise: 15, spin: 3, rehit: [10, 14, 18, 22, 26, 30],   // fortress: a spinning ball of brick; on the ground it rolls with the stick, in the air it climbs
      hitboxes: [{ joint: 'body', dx: 0, dy: -8, r: 37, frames: [6, 9], dmg: 10, bkb: 44, kbg: 66, angle: 70 }, { joint: 'body', dx: 0, dy: -8, r: 33, frames: [10, 29] }, { joint: 'body', dx: 0, dy: -8, r: 37, frames: [30, 31], dmg: 5, bkb: 46, kbg: 60, angle: 70 }],
      poses: [{ f: 0, arms: [70, 120, 50, 130], legs: [60, 100, 30, 100], drop: 10 }, { f: 5, arms: [100, 140, 80, 140], legs: [110, 140, 90, 140], drop: 2 }, { f: 32, arms: [100, 140, 80, 140], legs: [110, 140, 90, 140], drop: 2 }, { f: 47, ...BRICK_AIR }] },
    dspecial: { autocancel: 14, startup: 8, dmg: 13, kbg: 80, stomp: 20, shockR: 115 },   // wider shockwave
  },
};
