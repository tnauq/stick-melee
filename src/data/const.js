export const MELEE_SCALE = 5.26;   // world units per Melee unit
export const MOONWALK_ACCEL = 1.5, MOONWALK_CAP = 0.5, MOONWALK_MAX = 20;   // M1-MOV-09: backward accel per update, top speed x dash, longest moonwalk in updates (estimate, GDD deviations "Moonwalk")
export const STAGE_DEPTH = 130, BODY_HALF_W = 10;
export const WALL_BOUNCE = 0.5;
export const SLOPE_SNAP = 8;   // M2-STG-08a (exact): a grounded player follows a sloped platform down by up to 8 units per update
export const SQUAT_FRAMES = 3, STANDUP_FRAMES = 6;   // M1-MOV-05a: crouch entry / stand-up frames (estimate, GDD deviations)
export const HEAVY_HOLD = 8; // frames (~133 ms)
export const DJ_CANCEL = 3;  // frames after an up-jump in the air where A/B cancels it (tap-jump up-air)
export const KB_SPEED = 0.03 * MELEE_SCALE, KB_DECAY = 0.051 * MELEE_SCALE, WEIGHT = 100, SDI_DIST = 6 * MELEE_SCALE, ASDI_DIST = 3 * MELEE_SCALE;
export const AMSAH_MAX_ANGLE = 45;   // M1-TECH-06: amsah tech works below this launch angle (deg, estimate)
export const LAND_CANCEL_SPEED = 2.63;   // M1-ENG-02e (exact): Melee launch speed 0.5 x 5.26 (SmashWiki "Hitstun")
export const SLEEP_BASE = 90, SLEEP_PER_PCT = 1.0, SLEEP_MASH = 3;   // M1-HIT-04a: sleep length and mash (estimate, GDD deviations)
export const BURY_BASE = 40, BURY_PER_PCT = 0.8;   // M1-HIT-04d (estimate, GDD deviations); mashing uses SLEEP_MASH
export const FREEZE_BASE = 60, FREEZE_PER_PCT = 0.5;   // M1-HIT-04c: freeze length (estimate, GDD deviations); mashing uses SLEEP_MASH
export const STUN_BASE = 40, STUN_PER_PCT = 0.6;   // M1-HIT-04b (estimate, GDD deviations)
export const SHIELD_MAX = 60, SHIELD_DRAIN = 0.28, SHIELD_REGEN = 0.07, SHIELD_DMG_MULT = 0.7, POWERSHIELD_FRAMES = 4, RELEASE_PUSH = 6, WAVELAND_SIDE = 0.3, RESPAWN_INVINCIBLE = 120, PUMMEL_DMG = 3;
export const SHIELD_LIGHT_PRESS = 0.3;   // M1-DEF-01: lightest analog shield press (Melee 0.3 .. 1.0)
export const SHIELD_TILT = 0.4;   // M1-DEF-02b: full tilt moves the bubble 0.4 x (42 - current radius); 42 = full hard shield (estimate)
export const AIR_RELEASE_VX = 3, AIR_RELEASE_VY = -8;   // M1-GRAB-01b: air release velocity (estimate; SmashWiki "Grab release" gives no numbers)
export const LCANCEL_WINDOW = 7, TECH_WINDOW = 20;
export const CHARGE_MAX = 60, CHARGE_HOLD = 0, CHARGE_BONUS = 0.367; // Melee: full charge = 1.367x damage, up to 60 frames
export const ROLL_DIST = 74;
export const PROJ_MAX = 32;   // M2-ENG-03a (exact): cap on live projectiles (ROADMAP M2-ENG-03)
export const PROJ_BOUNCE = 0.7;   // M2-ENG-03d (exact): a 'bounce' projectile keeps 70 % of its fall speed (estimate, GDD deviations)
export const POWERSHIELD_REFLECT = 0.5;   // M2-ENG-03c (exact): a powershield-reflected projectile keeps half its damage (SmashWiki "Power shield")
export const DASH_ATK_SPEED = 6.5;
export const LEDGE_HANG_MAX = 300, LEDGE_SLOW_EXTRA = 20, LEDGE_INV = 37, LEDGE_REGRAB_LOCK = 29;
export const CLANK_RANGE = 9;   // M1-ATK-09: Melee priority range (damage difference)
export const SNAP_RING = 16;   // M4-DET-03b (exact): rollback snapshots kept
export const MAX_STEPS_PER_FRAME = 6;   // M5-ENG-01: 100 ms, the longest stall the clock counts (src/main.js), is made up for in full
export const WORLD_W = 1600;
export const WORLD_H = 900;
export const BLAST_TOP = -120;
export const gravity = 0.72;
export const maxFall = 14.5;
export const fastFall = 18.0;
export const groundFriction = 0.78;
export const airFriction = 0.98;
export const walkSpeed = 5.2;
export const dashSpeed = 8.8;
export const fullJump = -17.2;
export const shortHop = -11.8;
export const doubleJump = -15.0;
export const airMax = 5.0;
export const airAccel = 0.6;
export const PARTNER_DELAY = 6, PARTNER_FAR = [170, 190], PARTNER_NEAR = [64, 90];   // M2-ENG-04: how many updates the second body is behind the first one's buttons (Melee: 6); how far off (dx, dy) it stops copying, how near it starts again
export const START_STOCKS = 4;
export const VERSION = '1.5.2';   // M4-REL-05a: semantic version shown on the title (exact name; the reviewer bumps it per milestone)
export const BUILD = 'local';   // M3-UI-07: the deploy writes the commit here (guard-and-deploy.yml, only in the copy that goes to the site)
export const SOURCE = '';   // M4-NET-06: the deploy writes the fingerprint of src/ here, in the same way: two games can only play the same match when it is the same one
export const TIME_LIMIT = 8 * 60 * 60;
export const DESYNC_N = 60;   // M4-DET-07b (exact): updates kept for a desync report
