export const ITEM_FREQ = { off: 0, verylow: 2400, low: 1500, medium: 900, high: 600, veryhigh: 300 };   // M2-ITM-00a (exact): updates between item spawns per settings.items (estimate, GDD deviations)
export const ITEM_TYPES = { capsule: { r: 9, dmg: 6, bkb: 20, kbg: 60 } };   // M2-ITM-00a (exact name): the first item type (thrown hit; estimate); M2-ITM-02..17 add the rest
export const ITEM_CATCH_R = 40;   // M2-ITM-00d (exact): catch reach around (x, y - 10) (estimate)
export const ITEM_PICK_R = 36;   // M2-ITM-00b (exact): pickup reach from the feet (estimate)
export const ITEM_THROW = { fwd: [[5, -2], [10, -1.5]], up: [[0, -8], [0, -13]], down: [[0, 6], [0, 10]] };   // M2-ITM-00c (exact): [vx, vy] of a soft / hard throw, vx x facing (estimate, GDD deviations)
export const ITEM_LIFE = 1200, ITEM_BLINK = 180; // M2-ITM-00e (exact): a free item lasts 20 s and blinks for its last 3 s (ROADMAP M2-ITM-00)
export const ITEM_MAX = 4, ITEM_GRAV = 0.35, ITEM_FALL = 7;   // M2-ITM-00a (exact): items out at once; gravity and fall speed of a free item (estimate)
