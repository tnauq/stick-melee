export const AIR_LANDING_LAG = { nair: 14, fair: 22, bair: 20, dair: 26, uair: 18, nspecial: 12, sspecial: 12, dspecial: 16 };
export const AC_EARLY = { nair: 2, fair: 2, bair: 2, uair: 2, dair: 3 };   // M1-ATK-04: early autocancel, landing with attackFrame <= this (estimate; Melee Mario fair 1-2, uair 1)
// THROWS: `into` (a kit's own) = instead of throwing, this move goes on with the victim in hand (Golem's cargo).
export const THROWS = {
  fthrow: { dmg: 8,  bkb: 45, kbg: 65, angle: 40, release: 8 },
  bthrow: { dmg: 10, bkb: 45, kbg: 80, angle: 40, release: 8 },
  uthrow: { dmg: 6,  bkb: 55, kbg: 90, angle: 88, release: 8 },
  dthrow: { dmg: 6,  bkb: 70, kbg: 20, angle: 70, release: 8 },   // combo throw: low growth
};
