export const MELEE_SCALE = 5.26;   // world units per Melee unit
export const KB_SPEED = 0.03 * MELEE_SCALE, KB_DECAY = 0.051 * MELEE_SCALE, WEIGHT = 100, SDI_DIST = 6 * MELEE_SCALE, ASDI_DIST = 3 * MELEE_SCALE;
export const AMSAH_MAX_ANGLE = 45;   // M1-TECH-06: amsah tech works below this launch angle (deg, estimate)
export const LAND_CANCEL_SPEED = 2.63;   // M1-ENG-02e (exact): Melee launch speed 0.5 x 5.26 (SmashWiki "Hitstun")
export const SLEEP_BASE = 90, SLEEP_PER_PCT = 1.0, SLEEP_MASH = 3;   // M1-HIT-04a: sleep length and mash (estimate, GDD deviations)
export const BURY_BASE = 40, BURY_PER_PCT = 0.8;   // M1-HIT-04d (estimate, GDD deviations); mashing uses SLEEP_MASH
export const FREEZE_BASE = 60, FREEZE_PER_PCT = 0.5;   // M1-HIT-04c: freeze length (estimate, GDD deviations); mashing uses SLEEP_MASH
export const STUN_BASE = 40, STUN_PER_PCT = 0.6;   // M1-HIT-04b (estimate, GDD deviations)
