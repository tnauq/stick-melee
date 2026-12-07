// Stick Melee - Full core attack data (M2-ENG-01 refinement)
export const attacks = {
  jab: { startup: 2, active: 2, recovery: 4, dmg: 5, bkb: 10, kbg: 50, angle: 361, hitboxes: [{dx: 30, dy: -30, r: 18}] },
  jab2: { startup: 3, active: 2, recovery: 6, dmg: 6, bkb: 12, kbg: 60, angle: 361, hitboxes: [{dx: 32, dy: -28, r: 18}] },
  ftilt: { startup: 4, active: 3, recovery: 8, dmg: 9, bkb: 6, kbg: 100, angle: 361, hitboxes: [{dx: 40, dy: -25, r: 22}] },
  utilt: { startup: 4, active: 3, recovery: 9, dmg: 8, bkb: 26, kbg: 122, angle: 85, hitboxes: [{dx: 8, dy: -60, r: 20}] },
  dtilt: { startup: 3, active: 2, recovery: 7, dmg: 8, bkb: 20, kbg: 70, angle: 20, hitboxes: [{dx: 35, dy: 5, r: 20}] },
  nair: { startup: 3, active: 5, recovery: 8, dmg: 8, bkb: 10, kbg: 80, angle: 361, autocancel: 10, hitboxes: [{dx: 0, dy: -30, r: 28}] },
  fair: { startup: 5, active: 3, recovery: 10, dmg: 10, bkb: 15, kbg: 90, angle: 45, autocancel: 12, hitboxes: [{dx: 40, dy: -20, r: 22}] },
  bair: { startup: 6, active: 3, recovery: 12, dmg: 11, bkb: 20, kbg: 95, angle: 135, autocancel: 14, hitboxes: [{dx: -40, dy: -20, r: 22}] },
  uair: { startup: 4, active: 4, recovery: 9, dmg: 9, bkb: 18, kbg: 100, angle: 80, autocancel: 11, hitboxes: [{dx: 5, dy: -55, r: 22}] },
  dair: { startup: 5, active: 3, recovery: 14, dmg: 12, bkb: 25, kbg: 80, angle: 270, autocancel: 16, hitboxes: [{dx: 0, dy: 10, r: 24}] },
  fsmash: { startup: 8, active: 4, recovery: 16, dmg: 18, bkb: 30, kbg: 100, angle: 45, hitboxes: [{dx: 50, dy: -20, r: 28}] },
  usmash: { startup: 6, active: 5, recovery: 14, dmg: 16, bkb: 35, kbg: 110, angle: 80, hitboxes: [{dx: 0, dy: -70, r: 26}] },
  dsmash: { startup: 7, active: 4, recovery: 15, dmg: 15, bkb: 28, kbg: 90, angle: 20, hitboxes: [{dx: 0, dy: 10, r: 30}] },
  nspecial: { startup: 5, active: 4, recovery: 10, dmg: 7, bkb: 15, kbg: 70, angle: 361, hitboxes: [{dx: 35, dy: -30, r: 20}] },
  sspecial: { startup: 6, active: 5, recovery: 12, dmg: 9, bkb: 20, kbg: 80, angle: 45, hitboxes: [{dx: 45, dy: -15, r: 22}] },
  uspecial: { startup: 4, active: 6, recovery: 15, dmg: 8, bkb: 25, kbg: 90, angle: 80, hitboxes: [{dx: 0, dy: -50, r: 24}] },
  dspecial: { startup: 5, active: 3, recovery: 12, dmg: 10, bkb: 30, kbg: 60, angle: 270, hitboxes: [{dx: 0, dy: 15, r: 26}] }
};
