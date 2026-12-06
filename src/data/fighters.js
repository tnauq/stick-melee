// Stick Melee - Fighter data (extracted for M2-ENG-01 module split)
export const FIGHTERS = {
  stick: { name: 'Stick', desc: 'Balanced', weight: 100, power: 1.0, walk: 5.2, dash: 8.8, initialDash: 10, full: -17.2, short: -11.8, dj: -15.0, jumpsquat: 4, airJumps: 1, wallJump: true, actions: { spotdodge: { dur: 27, inv: [2, 18] } },
           gravity: 0.72, maxFall: 14.5, fastFall: 18.0, airMax: 5.0, airAccel: 0.6, line: 3.2, head: 15, look: 'round', slideFriction: 0.92 },
  brick: { name: 'Brick', desc: 'Heavy: hard to launch, hits hard, slow', weight: 125, power: 1.12, walk: 4.3, dash: 7.3, initialDash: 13, full: -16.4, short: -11.2, dj: -14.2, jumpsquat: 6, airJumps: 1, wallJump: false, actions: { roll: { dur: 34, inv: [4, 19] }, spotdodge: { dur: 32, inv: [3, 20] } },
           gravity: 0.8, maxFall: 15.5, fastFall: 19.5, airMax: 4.2, airAccel: 0.48, line: 4.6, head: 17, look: 'square', slideFriction: 0.86,
           moves: { sspecial: { autocancel: 15, startup: 10, active: 5, dmg: 15, bkb: 35, kbg: 85, selfVel: 8,
                                lean: 30, arms: { wind: [-25, 135], strike: [15, 140], far: [-5, 135] } },
                    dspecial: { autocancel: 14, startup: 8, dmg: 13, kbg: 80, stomp: 20, shockR: 115 },
                    fsmash:   { startup: 10, dmg: 21, bkb: 30, kbg: 100,
                                arms: { wind: [195, 40], strike: [135, 0], far: [185, 40], farStrike: [130, 5] } } } },
  zip:   { name: 'Zip', desc: 'Light: fast and floaty, easy to launch', weight: 80, power: 0.9, walk: 6.1, dash: 10.4, initialDash: 11, full: -17.6, short: -12.2, dj: -15.6, jumpsquat: 3, airJumps: 1, wallJump: true,
           gravity: 0.66, maxFall: 13.5, fastFall: 17.5, airMax: 6.0, airAccel: 0.78, line: 2.6, head: 13, look: 'scarf', slideFriction: 0.96,
           moves: { nspecial: { startup: 5, recovery: 10, dmg: 6, kbg: 60,
                                lean: 14, arms: { wind: [-50, 130], strike: [90, 0], far: [-50, 130], farStrike: [85, 5] } },
                    uspecial: { autocancel: 15, startup: 3, dmg: 5, rise: 21, spin: 2 },
                    usmash:   { startup: 4, dmg: 20, bkb: 30, kbg: 112, angle: 80,
                                lean: -35, arms: { wind: [20, 120], strike: [170, 0], far: [20, 120], farStrike: [165, 5] } } } }
};
export const FIGHTER_KEYS = Object.keys(FIGHTERS);
export function setFighter(p, key) { p.fighter = key; p.s = FIGHTERS[key]; }
