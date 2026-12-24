export const AIR_LANDING_LAG = { nair: 14, fair: 22, bair: 20, dair: 26, uair: 18, nspecial: 12, sspecial: 12, dspecial: 16 };
export const AC_EARLY = { nair: 2, fair: 2, bair: 2, uair: 2, dair: 3 };   // M1-ATK-04: early autocancel, landing with attackFrame <= this (estimate; Melee Mario fair 1-2, uair 1)
// THROWS: `into` (a kit's own) = instead of throwing, this move goes on with the victim in hand (Golem's cargo).
export const THROWS = {
  fthrow: { dmg: 8,  bkb: 45, kbg: 65, angle: 40, release: 8 },
  bthrow: { dmg: 10, bkb: 45, kbg: 80, angle: 40, release: 8 },
  uthrow: { dmg: 6,  bkb: 55, kbg: 90, angle: 88, release: 8 },
  dthrow: { dmg: 6,  bkb: 70, kbg: 20, angle: 70, release: 8 },   // combo throw: low growth
};
export const REACH = 1.2;
export const STEP_IN = 4.5;   // holding left/right while attacking lunges forward this fast (px/frame) for extra reach
export const JAB_END = { brick: 'jab3', stick: 'rapidjab', zip: 'rapidjab' };   // M1-ATK-02b: the move a neutral A during jab 2 chains into, per fighter key (M1-ATK-02c adds rapidjab)
export const SLIDE_HIT = { dmg: 7, bkb: 50, kbg: 55, angle: 85 };   // slide pops the opponent up for a follow-up
export const KO_CREDIT_FRAMES = 480, KO_CREDIT_GROUND = 60;   // M3-STAT-01a (exact): credit lasts 8 s, or until 60 updates grounded and actionable (ROADMAP M3-RULE-08)
export const SPORES = { dose: 55, trip: 180, bite: 24, blast: { r: 18, dmg: 15, bkb: 44, kbg: 66 } };   // M2-FTR-SHROOM: the cloud of spores (dose, trip and bite in updates; the blast when something burns inside)
