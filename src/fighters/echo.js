// Echo (ROADMAP M2-FTR-ECHO, owner decision 8): the first secret fighter, Stick's other self. `extends: 'stick'`: every move that is not here is Stick's, and of a move that is
// here only the listed fields differ (src/data/fighters.js puts the two together). Harder smashes, forward air and back air; slower in the air, a lower climb; instead of the
// palm burst a ball of sound that hops along the ground. `secret`: not on any list until it has been met and beaten (src/data/unlocks.js). Format: DEV_RULES.md "Fighter kits".
const ECHO_IDLE = { arms: [45, 125, 30, 140], legs: [24, 18, -6, 18], lean: 0, drop: 0 };
export const KIT_ECHO = {
  extends: 'stick', secret: true,
  victory: [   // results screen: nothing held, A, B
    { dur: 90, poses: [{ f: 0, ...ECHO_IDLE }, { f: 14, arms: [138, 96, -10, 60], legs: [24, 18, -6, 18], lean: 0, drop: 0 }, { f: 40, arms: [144, 90, -10, 60], legs: [24, 18, -6, 18], lean: 6, drop: 0 }, { f: 54, arms: [98, 0, -30, 60], legs: [24, 18, -6, 18], lean: -4, drop: 0 }, { f: 90, arms: [98, 0, -30, 60], legs: [24, 18, -6, 18], lean: -4, drop: 0 }] },
    { dur: 90, poses: [{ f: 0, ...ECHO_IDLE }, { f: 18, arms: [6, 52, -26, 62], legs: [24, 18, -6, 18], lean: -6, drop: 0 }, { f: 44, arms: [6, 52, -26, 62], legs: [24, 18, -6, 18], lean: -10, drop: 0 }, { f: 52, arms: [60, 130, -26, 62], legs: [24, 18, -6, 18], lean: -10, drop: 0 }, { f: 58, arms: [6, 52, -26, 62], legs: [24, 18, -6, 18], lean: -8, drop: 0 }, { f: 90, arms: [6, 52, -26, 62], legs: [24, 18, -6, 18], lean: -8, drop: 0 }] },
    { dur: 96, poses: [{ f: 0, ...ECHO_IDLE }, { f: 12, arms: [150, 20, 140, 30], legs: [24, 18, -6, 18], lean: -8, drop: 0 }, { f: 22, arms: [96, 60, 80, 60], legs: [40, 40, -20, 36], lean: 12, drop: 10 }, { f: 30, arms: [150, 20, 140, 30], legs: [24, 18, -6, 18], lean: -8, drop: 0 }, { f: 40, arms: [96, 60, 80, 60], legs: [40, 40, -20, 36], lean: 12, drop: 10 }, { f: 54, arms: [44, 118, 38, 126], legs: [24, 18, -6, 18], lean: -6, drop: 0 }, { f: 96, arms: [44, 118, 38, 126], legs: [24, 18, -6, 18], lean: -6, drop: 0 }] },
  ],
  alts: [{}, { name: 'Mint', body: '#63d3a6', ink: '#0a2a20', cloth: '#2f3860' }, { name: 'Sepia', body: '#cda56c', ink: '#2a1a08', cloth: '#6b3f2a' }, { name: 'Violet', body: '#9a74e8', ink: '#170a33', cloth: '#ffd2ee' }, { name: 'Static', body: '#e9edf5', ink: '#1c2233', cloth: '#7f8bb0' }, { name: 'Feedback', body: '#3a3f52', ink: '#05060a', cloth: '#c8ff5a' }],   // outfits (M2-COS-01): {} = the player's own colour
  info: { look: 'Long coat, round mirror on the forehead', speed: 'Like Stick, slower in the air',   // words for the move list; the other names are Stick's
    moves: { nspecial: 'Ping' },
    specials: { nspecial: 'a ball of sound that hops along the ground', uspecial: 'climbs less than Stick\'s; the first frame hits hardest' } },
  name: 'Echo', desc: 'Stick\'s other self: hits harder, comes back worse', airMax: 4.5, look: 'coat',
  actions: { taunt: { dur: 80, poses: [{ f: 0, ...ECHO_IDLE }, { f: 14, arms: [160, 50, -10, 50], legs: [30, 26, -14, 22], lean: 12, drop: 4 }, { f: 30, arms: [160, 50, -10, 50], legs: [30, 26, -14, 22], lean: 14, drop: 4 }, { f: 38, arms: [160, 50, -10, 50], legs: [30, 26, -14, 22], lean: 20, drop: 5 }, { f: 46, arms: [160, 50, -10, 50], legs: [30, 26, -14, 22], lean: 14, drop: 4 }, { f: 62, arms: [160, 50, -10, 50], legs: [30, 26, -14, 22], lean: 14, drop: 4 }, { f: 80, ...ECHO_IDLE }] } },   // a hand behind the ear: what was that?
  cpu: { like: { dspecial: 0.6, fair: 1.8, fsmash: 0.5, usmash: 0.5, dsmash: 0.5 }, likeAir: {}, edge: { fair: 5 }, thr: [{ t: 'bthrow', hp: [110, 999] }],   // Stick's habits with more smashes, and the ping from afar
    b: [{ s: 'n', p: 0.016, at: [150, 420], y: [-60, 120], face: true, air: false }, { s: 's', lv: 6, p: 0.012, at: [60, 100], room: 160, air: false }, { s: 'd', p: 0.03, at: [0, 36], y: [70, 360], room: 1, air: true }] },
  moves: {
    fsmash: { kbg: 109 }, usmash: { kbg: 112 }, dsmash: { kbg: 109 },   // Stick's x 1.15
    fair: { dmg: 14, kbg: 106 }, bair: { dmg: 13, kbg: 106 },
    uspecial: { rise: 14.2 },   // 70 % of Stick's height
    nspecial: { startup: 11, active: 2, recovery: 19, dmg: 6, bkb: 22, kbg: 42, angle: 62, special: 'ping', heavy: false, landingLag: 10, hitboxes: [], shot: { speed: 6.2, up: 3.4, g: 0.36, r: 10, life: 130 },   // a hopping ball of sound
      poses: [{ f: 0, arms: [40, 110, 20, 130], legs: [24, 18, -6, 18], lean: 0 }, { f: 7, arms: [-60, 100, 60, 70], legs: [34, 30, -20, 30], lean: -10, drop: 4 }, { f: 11, arms: [92, 0, -40, 60], legs: [40, 34, -34, 20], lean: 14, drop: 6 }, { f: 18, arms: [92, 0, -40, 60], legs: [40, 34, -34, 20], lean: 14, drop: 6 }, { f: 32, ...ECHO_IDLE }] },
  },
};
