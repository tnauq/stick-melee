// Stick Melee - Attack frame data (extracted for M2-ENG-01)
export const attacks = {
  jab: { startup: 2, active: 2, recovery: 4, dmg: 5, bkb: 10, kbg: 50, angle: 361 },
  jab2: { startup: 3, active: 2, recovery: 6, dmg: 6, bkb: 12, kbg: 60, angle: 361 },
  ftilt: { startup: 4, active: 3, recovery: 8, dmg: 9, bkb: 6, kbg: 100, angle: 361 },
  utilt: { startup: 4, active: 3, recovery: 9, dmg: 8, bkb: 26, kbg: 122, angle: 85 },
  dtilt: { startup: 3, active: 2, recovery: 7, dmg: 8, bkb: 20, kbg: 70, angle: 20 },
  nair: { startup: 3, active: 5, recovery: 8, dmg: 8, bkb: 10, kbg: 80, angle: 361 },
  fair: { startup: 5, active: 3, recovery: 10, dmg: 10, bkb: 15, kbg: 90, angle: 45 },
  bair: { startup: 6, active: 3, recovery: 12, dmg: 11, bkb: 20, kbg: 95, angle: 135 },
  uair: { startup: 4, active: 4, recovery: 9, dmg: 9, bkb: 18, kbg: 100, angle: 80 },
  dair: { startup: 5, active: 3, recovery: 14, dmg: 12, bkb: 25, kbg: 80, angle: 270 }
  // full table continues in future passes
};
