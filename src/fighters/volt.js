// Volt (ROADMAP M2-FTR-VOLT): electric fast-faller with a reflector (Fox / Falco archetype). Numbers: design/fighters/volt-complete.txt,
// changed where ROADMAP or play asks for it (GDD "Deviations from Melee", estimates). Format: DEV_RULES.md "Fighter kits".
// arms [near S, near E, far S, far E], legs [near H, near K, far H, far K] in degrees; lean > 0 = forward; drop > 0 = hips lower.
const VOLT_IDLE = { arms: [45, 125, 30, 140], legs: [14, 8, -14, 8], lean: 0, drop: 0 };
export const VOLT = {
  victory: [   // results screen: nothing held, A, B
    { dur: 80, poses: [{ f: 0, ...VOLT_IDLE }, { f: 10, arms: [70, 120, 60, 130], legs: [34, 60, -30, 40], lean: 8, drop: 16 }, { f: 20, arms: [118, 0, -118, 0], legs: [28, 6, -28, 6], lean: -8, drop: 2 }, { f: 80, arms: [112, 0, -112, 0], legs: [28, 6, -28, 6], lean: -10, drop: 2 }] },
    { dur: 90, poses: [{ f: 0, ...VOLT_IDLE }, { f: 12, arms: [-24, 104, -34, 108], legs: [14, 4, -12, 4], lean: -8, drop: 0 }, { f: 26, arms: [-24, 104, -34, 108], legs: [26, 0, -12, 4], lean: -8, drop: 0 }, { f: 32, arms: [-24, 104, -34, 108], legs: [14, 4, -12, 4], lean: -8, drop: 0 }, { f: 42, arms: [-24, 104, -34, 108], legs: [26, 0, -12, 4], lean: -8, drop: 0 }, { f: 48, arms: [-24, 104, -34, 108], legs: [14, 4, -12, 4], lean: -8, drop: 0 }, { f: 62, arms: [96, 0, -34, 108], legs: [14, 4, -12, 4], lean: -10, drop: 0 }, { f: 90, arms: [96, 0, -34, 108], legs: [14, 4, -12, 4], lean: -10, drop: 0 }] },
    { dur: 90, poses: [{ f: 0, ...VOLT_IDLE }, { f: 14, arms: [30, 130, 20, 130], legs: [40, 70, -36, 60], lean: 14, drop: 24 }, { f: 30, arms: [30, 130, 20, 130], legs: [40, 70, -36, 60], lean: 16, drop: 26 }, { f: 38, arms: [148, 0, -46, 20], legs: [12, 20, -30, 40], lean: -4, drop: -30 }, { f: 48, arms: [148, 0, -46, 20], legs: [30, 24, -26, 24], lean: -4, drop: 8 }, { f: 90, arms: [148, 0, -46, 20], legs: [22, 6, -22, 6], lean: -6, drop: 0 }] },
  ],
  alts: [{}, { name: 'Toxic', body: '#6ee04a', ink: '#0b2406', cloth: '#ffffff' }, { name: 'Copper', body: '#e08a4a', ink: '#2a1003', cloth: '#6ffcff' }, { name: 'Ultraviolet', body: '#8a5cff', ink: '#100530', cloth: '#ffef5a' }, { name: 'Static', body: '#e8ecff', ink: '#1d2247', cloth: '#ff4fd8' }, { name: 'Blackout', body: '#3a3f55', ink: '#04050a', cloth: '#8dff5a' }],   // outfits (M2-COS-01): {} = the player's own colour
  info: { look: 'Jagged hair, mask, lightning seams', speed: 'Fast, falls very fast',   // words for the move list and the README (tools/move-list.js)
    moves: { jab: 'Static jabs', ftilt: 'Side kick', utilt: 'Heel up', dtilt: 'Tail sweep', dashatk: 'Sliding shin', fsmash: 'Roundhouse', usmash: 'Flip kick', dsmash: 'Splits', nair: 'Spark kick', fair: 'Five-hit kick', bair: 'Back spark', uair: 'Flip double', dair: 'Drill', nspecial: 'Darts', sspecial: 'Bolt dash', uspecial: 'Charged launch', dspecial: 'Shine' },
    specials: { nspecial: 'quick shots; in the air they only damage', sspecial: 'a dash straight through', uspecial: 'aims in 16 directions after a charge', dspecial: 'hits on frame 1, reflects shots while held, can be jumped out of' } },
  name: 'Volt', desc: 'Fast-faller: quick pokes, darts and a reflector', weight: 75, power: 0.92, walk: 5.5, dash: 9.4, initialDash: 11, full: -17.8, short: -11.2, dj: -17.2, jumpsquat: 3, airJumps: 1, wallJump: true,
  gravity: 0.95, maxFall: 16.5, fastFall: 21, airMax: 5.4, airAccel: 0.7, line: 2.7, head: 14, look: 'bolt', slideFriction: 0.955,
  actions: { spotdodge: { dur: 24, inv: [2, 15] }, runbrake: { dur: 14 }, runturn: { dur: 17 },
    taunt: { dur: 66, poses: [{ f: 0, ...VOLT_IDLE }, { f: 8, arms: [70, 120, 60, 130], legs: [34, 60, -30, 40], lean: 8, drop: 16 }, { f: 16, arms: [118, 0, -118, 0], legs: [28, 6, -28, 6], lean: -8, drop: 2 }, { f: 48, arms: [112, 0, -112, 0], legs: [28, 6, -28, 6], lean: -10, drop: 2 }, { f: 66, ...VOLT_IDLE }] } },   // arms flung wide
  jabEnd: 'rapidjab',
  cpu: { near: 62, oos: { s: 'd', at: 62 }, like: { dspecial: 0.9, usmash: 0.4 }, thr: [{ t: 'uthrow', hp: [0, 90] }],   // habits of the CPU (DEV_RULES "Fighter kits")
    b: [{ s: 'd', p: 0.04, at: [0, 900], y: [-900, 900], foe: 'shot' }, { s: 'n', hop: true, p: 0.03, at: [200, 700], face: true, air: false }, { s: 'n', p: 0.03, at: [230, 900], face: true }, { s: 's', p: 0.012, at: [110, 280], room: 310, air: false }] },
  throws: { fthrow: { dmg: 6, bkb: 40, kbg: 60, angle: 40 }, bthrow: { dmg: 7, bkb: 45, kbg: 72, angle: 40 }, uthrow: { dmg: 5, bkb: 62, kbg: 70, angle: 88 }, dthrow: { dmg: 4, bkb: 58, kbg: 25, angle: 75 } },
  moves: {
    jab:      { startup: 2, active: 2, recovery: 8, dmg: 3, bkb: 8, kbg: 45, angle: 361 },
    jab2:     { startup: 2, active: 2, recovery: 8, dmg: 3, bkb: 10, kbg: 50, angle: 361 },
    rapidjab: { startup: 2, active: 1, recovery: 5, dmg: 1, bkb: 4, kbg: 20, angle: 361, cycle: 2 },
    ftilt: { startup: 3, active: 3, recovery: 10, dmg: 9, bkb: 6, kbg: 100, angle: 361,   // side kick
      hitboxes: [{ joint: 'foot', dx: 6, dy: 0, r: 13 }, { joint: 'body', dx: 24, dy: 0, r: 12 }],
      poses: [{ f: 0, arms: [45, 110, 20, 130], legs: [60, 105, -10, 12], lean: -4 }, { f: 2, arms: [10, 90, -30, 70], legs: [92, 4, -18, 8], lean: -14 }, { f: 7, arms: [10, 90, -30, 70], legs: [92, 4, -18, 8], lean: -14 }, { f: 16, ...VOLT_IDLE }] },
    utilt: { startup: 3, active: 3, recovery: 10, dmg: 9, bkb: 28, kbg: 120, angle: 85,   // heel straight up
      hitboxes: [{ joint: 'foot', dx: 0, dy: -4, r: 15 }, { joint: 'body', dx: 10, dy: -34, r: 16 }],
      poses: [{ f: 0, arms: [30, 60, -20, 60], legs: [80, 110, -8, 10], lean: 6 }, { f: 2, arms: [-40, 20, -70, 30], legs: [150, 0, -22, 8], lean: -20 }, { f: 7, arms: [-40, 20, -70, 30], legs: [158, 0, -22, 8], lean: -20 }, { f: 16, ...VOLT_IDLE }] },
    dtilt: { startup: 2, active: 2, recovery: 8, dmg: 8, bkb: 24, kbg: 70, angle: 70 },
    dashatk: { startup: 4, active: 5, recovery: 11, dmg: 7, bkb: 30, kbg: 60, angle: 60,   // sliding shin kick
      hitboxes: [{ joint: 'foot', dx: 2, dy: 0, r: 14 }, { joint: 'body', dx: 18, dy: 2, r: 13 }],
      poses: [{ f: 0, arms: [60, 60, -40, 60], legs: [50, 90, -30, 20], lean: 14 }, { f: 3, arms: [-30, 40, 110, 20], legs: [84, 6, 30, 110], lean: -16, drop: 8 }, { f: 10, arms: [-30, 40, 110, 20], legs: [84, 6, 30, 110], lean: -16, drop: 8 }, { f: 20, ...VOLT_IDLE }] },
    fsmash: { startup: 6, active: 4, recovery: 14, dmg: 17, bkb: 25, kbg: 98, angle: 40, chargeFrame: 4, electric: true,   // roundhouse kick
      hitboxes: [{ joint: 'foot', dx: 8, dy: 0, r: 16 }, { joint: 'body', dx: 24, dy: -6, r: 13, dmg: 14 }],
      poses: [{ f: 0, arms: [-40, 70, 60, 90], legs: [-40, 70, -4, 10], lean: 12, drop: 4 }, { f: 4, arms: [-50, 60, 70, 90], legs: [-46, 80, -4, 10], lean: 16, drop: 6 }, { f: 6, arms: [-60, 10, 120, 20], legs: [98, 0, -22, 6], lean: -18 }, { f: 11, arms: [-60, 10, 120, 20], legs: [104, 0, -22, 6], lean: -20 }, { f: 24, ...VOLT_IDLE }] },
    usmash: { startup: 5, active: 4, recovery: 15, dmg: 18, bkb: 36, kbg: 110, angle: 84, chargeFrame: 4, electric: true, spin: -1,   // flip kick
      hitboxes: [{ joint: 'foot', dx: 0, dy: 0, r: 18 }, { joint: 'body', dx: 0, dy: -46, r: 28 }],
      poses: [{ f: 0, arms: [20, 100, 0, 100], legs: [30, 90, 10, 80], drop: 14 }, { f: 4, arms: [20, 100, 0, 100], legs: [30, 90, 10, 80], drop: 16 }, { f: 6, arms: [150, 10, 130, 20], legs: [92, 0, 40, 70], drop: -22 }, { f: 8, arms: [150, 10, 130, 20], legs: [90, 0, 40, 76], drop: -44 }, { f: 12, arms: [150, 10, 130, 20], legs: [80, 10, 40, 80], drop: -40 }, { f: 17, arms: [60, 60, 40, 60], legs: [20, 20, -16, 20], drop: 6 }, { f: 24, ...VOLT_IDLE }] },
    dsmash: { startup: 5, active: 4, recovery: 14, dmg: 14, bkb: 30, kbg: 95, angle: 20, chargeFrame: 4, electric: true,   // splits
      hitboxes: [{ joint: 'foot', dx: 4, dy: -2, r: 15 }, { joint: 'foot2', dx: -4, dy: -2, r: 15 }, { joint: 'body', dx: 0, dy: 18, r: 16 }],
      poses: [{ f: 0, arms: [70, 80, 50, 90], legs: [40, 90, -20, 70], drop: 6 }, { f: 4, arms: [120, 40, 110, 40], legs: [50, 100, -30, 80], drop: 2 }, { f: 6, arms: [60, 0, -60, 0], legs: [84, 0, -84, 0], drop: 32 }, { f: 11, arms: [60, 0, -60, 0], legs: [84, 0, -84, 0], drop: 32 }, { f: 23, ...VOLT_IDLE }] },
    nair: { startup: 2, active: 12, recovery: 8, dmg: 11, bkb: 20, kbg: 98, angle: 361, autocancel: 16, landingLag: 10,   // sex kick: strong for 3 frames, then weak
      hitboxes: [{ joint: 'foot', dx: 0, dy: 0, r: 17, frames: [3, 5] }, { joint: 'body', dx: 8, dy: 0, r: 26, frames: [3, 5] }, { joint: 'foot', dx: 0, dy: 0, r: 14, frames: [6, 14], dmg: 7, bkb: 8, kbg: 90 }, { joint: 'body', dx: 8, dy: 0, r: 20, frames: [6, 14], dmg: 7, bkb: 8, kbg: 90 }],
      poses: [{ f: 0, arms: [70, 70, 30, 90], legs: [70, 110, 20, 80], lean: 4 }, { f: 2, arms: [-40, 30, 110, 20], legs: [80, 0, 20, 100], lean: -8 }, { f: 15, arms: [-40, 30, 110, 20], legs: [76, 4, 20, 100], lean: -8 }, { f: 22, arms: [60, 60, 30, 70], legs: [30, 40, -10, 30], lean: 0 }] },
    fair: { startup: 4, active: 14, recovery: 12, dmg: 2, bkb: 14, kbg: 0, angle: 50, autocancel: 24, landingLag: 14, rehit: [8, 11, 14, 17],   // five kicks, the last one launches
      hitboxes: [{ joint: 'foot', dx: 2, dy: 0, r: 15, frames: [5, 16] }, { joint: 'foot2', dx: 2, dy: 0, r: 15, frames: [5, 16] }, { joint: 'body', dx: 20, dy: 0, r: 16, frames: [5, 16] }, { joint: 'foot', dx: 4, dy: 0, r: 17, frames: [17, 18], dmg: 7, bkb: 24, kbg: 100, angle: 40 }, { joint: 'body', dx: 22, dy: 0, r: 17, frames: [17, 18], dmg: 7, bkb: 24, kbg: 100, angle: 40 }],
      poses: [{ f: 0, arms: [60, 80, 20, 90], legs: [60, 110, 30, 90], lean: 6 }, { f: 4, arms: [-20, 60, 60, 60], legs: [92, 0, 40, 100], lean: -10 }, { f: 7, arms: [40, 60, -20, 60], legs: [40, 100, 92, 0], lean: -10 }, { f: 10, arms: [-20, 60, 60, 60], legs: [92, 0, 40, 100], lean: -10 }, { f: 13, arms: [40, 60, -20, 60], legs: [40, 100, 92, 0], lean: -10 }, { f: 16, arms: [-50, 10, 110, 20], legs: [100, 0, 10, 60], lean: -14 }, { f: 20, arms: [-50, 10, 110, 20], legs: [96, 4, 10, 60], lean: -12 }, { f: 30, arms: [60, 60, 30, 70], legs: [30, 40, -10, 30], lean: 0 }] },
    bair: { startup: 3, active: 4, recovery: 9, dmg: 13, bkb: 14, kbg: 98, angle: 36, autocancel: 11, landingLag: 12,   // back kick, a KO move
      hitboxes: [{ joint: 'foot', dx: -4, dy: 0, r: 16 }, { joint: 'body', dx: -22, dy: 0, r: 15, dmg: 10 }],
      poses: [{ f: 0, arms: [80, 90, 60, 90], legs: [40, 120, 20, 90], lean: 8 }, { f: 3, arms: [100, 10, 60, 40], legs: [-92, 0, 30, 100], lean: 16 }, { f: 8, arms: [100, 10, 60, 40], legs: [-88, 4, 30, 100], lean: 16 }, { f: 16, arms: [60, 60, 30, 70], legs: [20, 40, -10, 30], lean: 0 }] },
    uair: { startup: 3, active: 7, recovery: 10, dmg: 4, bkb: 26, kbg: 0, angle: 88, autocancel: 15, landingLag: 12, rehit: [8], spin: -1,   // flip: a light first hit into a strong kick
      hitboxes: [{ joint: 'body', dx: 4, dy: -42, r: 26, frames: [4, 6] }, { joint: 'foot', dx: 0, dy: 0, r: 18, frames: [8, 10], dmg: 13, bkb: 30, kbg: 116, angle: 85 }, { joint: 'body', dx: 0, dy: -46, r: 27, frames: [8, 10], dmg: 13, bkb: 30, kbg: 116, angle: 85 }],
      poses: [{ f: 0, arms: [80, 70, 60, 70], legs: [60, 100, 40, 100] }, { f: 4, arms: [140, 10, 120, 20], legs: [90, 20, 60, 80] }, { f: 8, arms: [-40, 30, -60, 30], legs: [40, 0, 80, 60] }, { f: 12, arms: [-40, 30, -60, 30], legs: [30, 10, 80, 60] }, { f: 20, arms: [60, 60, 30, 70], legs: [20, 40, -10, 30] }] },
    dair: { startup: 5, active: 15, recovery: 8, dmg: 3, bkb: 6, kbg: 76, angle: 290, autocancel: 23, landingLag: 14, rehit: [9, 12, 15, 18],   // drill, five hits
      hitboxes: [{ joint: 'body', dx: 0, dy: 48, r: 18 }, { joint: 'body', dx: 0, dy: 24, r: 16 }],
      poses: [{ f: 0, arms: [100, 100, 80, 110], legs: [70, 120, 50, 120], lean: 4 }, { f: 5, arms: [160, 10, -160, 10], legs: [6, 0, -2, 0], lean: 6 }, { f: 8, arms: [90, 40, -90, 40], legs: [-4, 0, 8, 0], lean: -6 }, { f: 11, arms: [160, 10, -160, 10], legs: [6, 0, -2, 0], lean: 6 }, { f: 14, arms: [90, 40, -90, 40], legs: [-4, 0, 8, 0], lean: -6 }, { f: 17, arms: [160, 10, -160, 10], legs: [6, 0, -2, 0], lean: 6 }, { f: 20, arms: [90, 40, -90, 40], legs: [-4, 0, 8, 0], lean: 0 }, { f: 28, arms: [60, 60, 30, 70], legs: [30, 40, -10, 30], lean: 0 }] },
    nspecial: { startup: 4, active: 2, recovery: 10, dmg: 3, bkb: 0, kbg: 0, angle: 0, special: 'dart', heavy: false, again: 10, landingLag: 4, hitboxes: [],
      dart: { ground: { speed: 17, r: 7, life: 40, dmg: 3, bkb: 26, flinch: true }, air: { speed: 26, r: 5, life: 32, dmg: 3, bkb: 0, flinch: false } },
      poses: [{ f: 0, arms: [150, 80, 70, 40], legs: [18, 14, -22, 10], lean: -6 }, { f: 4, arms: [96, 0, -40, 40], legs: [30, 16, -26, 4], lean: 10 }, { f: 9, arms: [90, 6, -40, 40], legs: [30, 16, -26, 4], lean: 8 }, { f: 16, ...VOLT_IDLE }] },
    sspecial: { startup: 4, active: 11, recovery: 18, dmg: 7, bkb: 42, kbg: 62, angle: 70, selfVel: 24, special: 'bolt', heavy: false, helpless: true, landingLag: 14, electric: true,
      hitboxes: [{ joint: 'body', dx: 6, dy: -8, r: 26 }],
      poses: [{ f: 0, arms: [40, 110, -40, 60], legs: [50, 100, -30, 40], lean: 14, drop: 8 }, { f: 4, arms: [100, 0, -100, 0], legs: [40, 80, -70, 20], lean: 44, drop: 10 }, { f: 16, arms: [100, 0, -100, 0], legs: [40, 80, -70, 20], lean: 44, drop: 10 }, { f: 20, arms: [-40, 30, 60, 60], legs: [34, 6, -20, 40], lean: -14, drop: 4 }, { f: 33, ...VOLT_IDLE }] },
    uspecial: { startup: 12, active: 45, recovery: 14, dmg: 2, bkb: 8, kbg: 0, angle: 80, special: 'charge', heavy: false, helpless: true, landingLag: 16, electric: true, rehit: [19, 25, 31, 41],
      launch: { at: 41, frames: 16, speed: 19 },
      hitboxes: [{ joint: 'body', dx: 0, dy: -8, r: 40, frames: [13, 36] }, { joint: 'body', dx: 0, dy: -8, r: 28, frames: [41, 57], dmg: 14, bkb: 50, kbg: 66, angle: 70 }],
      poses: [{ f: 0, arms: [60, 120, 40, 130], legs: [50, 100, -10, 60], lean: 0, drop: 8 }, { f: 14, arms: [80, 140, 70, 140], legs: [80, 130, 60, 130], lean: 8, drop: 14 }, { f: 40, arms: [80, 140, 70, 140], legs: [84, 134, 64, 134], lean: 12, drop: 16 }, { f: 42, arms: [176, 0, 168, 0], legs: [4, 0, -8, 10], lean: 0, drop: 0 }, { f: 58, arms: [176, 0, 168, 0], legs: [4, 0, -8, 10], lean: 0, drop: 0 }, { f: 71, arms: [150, 30, 130, 40], legs: [20, 30, -10, 30], lean: 0, drop: 0 }] },
    dspecial: { startup: 0, active: 12, recovery: 14, dmg: 5, bkb: 80, kbg: 0, angle: 0, groundAngle: 0, special: 'shine', heavy: false, electric: true, jumpCancel: [4, 26], hold: 8, landingLag: 4,
      hitboxes: [{ joint: 'body', dx: 0, dy: -8, r: 40, frames: [1, 1] }, { joint: 'body', dx: 0, dy: -8, r: 46, frames: [3, 12], reflect: 1.5, noHit: true }],
      poses: [{ f: 0, arms: [70, 100, 60, 110], legs: [44, 70, -30, 60], lean: 0, drop: 14 }, { f: 12, arms: [80, 90, 70, 100], legs: [46, 74, -32, 64], lean: 2, drop: 15 }, { f: 26, ...VOLT_IDLE }] },
  },
};
