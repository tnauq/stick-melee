export const CPU_OOS = [0, 0, 0, 0, 0.5, 0.6, 0.7, 0.8, 0.9, 1], OOS_GRAB_LEFT = 8, OOS_GRAB_X = 50;   // M1-CPU-08c: out-of-shield grab dice by level (exact name; estimate, GDD deviations)
export const CPU_WDOOS = [0, 0, 0, 0, 0, 0, 0, 0.4, 0.6, 0.8];   // M1-CPU-04c: chance to wavedash out of shield after a blocked hit, by level (estimate, GDD deviations)
export const CPU_TECHCHASE = [0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9], TC_GAP = 30;   // M1-CPU-07a: tech-chase dice by level; grab spacing from the tech's end spot (estimates, GDD deviations)
export const CPU_LCANCEL = [0, 0, 0, 0, 0, 0, 0.5, 0.75, 0.95, 0.99];   // M1-CPU-04a: L-cancel chance per aerial by level (ROADMAP M1-CPU-04)
export const COMBO_DI_KB = 100;   // M1-CPU-05: level >= 8 CPUs combo-DI hits weaker than this KB (estimate)
export const CPU_EDGEAIR = [0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9], EDGEAIR_T = 24, EDGEAIR_X = 140;   // M1-CPU-06b: offstage-aerial dice by level, longest chase in updates, farthest out from the corner (estimates, GDD deviations)
export const LEDGE_COVER_X = 90;   // M1-CPU-09a: an actionable grounded opponent this close to the ledge corner (stage side) covers the getup (estimate)
export const CPU_LPUNISH = [0, 0, 0, 0, 0, 0, 0.5, 0.65, 0.8, 0.95], LEDGE_PUNISH_X = 62;   // M1-CPU-06c: getup-punish dice per hang by level; where to wait, units in from the ledge corner (estimates, GDD deviations)
export const STUCK = ['asleep', 'stunned', 'buried', 'frozen', 'shieldbreak', 'landing'];   // actions a body cannot leave: a free hit
