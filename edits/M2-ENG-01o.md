ITEM: M2-ENG-01o
CHANGELOG:
- moved CPU_OOS, CPU_WDOOS, CPU_TECHCHASE, CPU_LCANCEL, COMBO_DI_KB, CPU_EDGEAIR, LEDGE_COVER_X, CPU_LPUNISH and related constants to src/data/cpu-dice.js with export
- added import in index.html module script
- replaced the lines in index.html with comment stubs
- TODO: M2-ENG-01o: golden d12e60c1756cea69; mulberry32 / cpuOosGrab / cpuLevelNum still in index.html
- Deviation: none
FILE: src/data/cpu-dice.js
<<<<<<< SEARCH
=======
export const CPU_OOS = [0, 0, 0, 0, 0.5, 0.6, 0.7, 0.8, 0.9, 1], OOS_GRAB_LEFT = 8, OOS_GRAB_X = 50;   // M1-CPU-08c: out-of-shield grab dice by level (exact name; estimate, GDD deviations)
export const CPU_WDOOS = [0, 0, 0, 0, 0, 0, 0, 0.4, 0.6, 0.8];   // M1-CPU-04c: chance to wavedash out of shield after a blocked hit, by level (estimate, GDD deviations)
export const CPU_TECHCHASE = [0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9], TC_GAP = 30;   // M1-CPU-07a: tech-chase dice by level; grab spacing from the tech's end spot (estimates, GDD deviations)
export const CPU_LCANCEL = [0, 0, 0, 0, 0, 0, 0.5, 0.75, 0.95, 0.99];   // M1-CPU-04a: L-cancel chance per aerial by level (ROADMAP M1-CPU-04)
export const COMBO_DI_KB = 100;   // M1-CPU-05: level >= 8 CPUs combo-DI hits weaker than this KB (estimate)
export const CPU_EDGEAIR = [0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9], EDGEAIR_T = 24, EDGEAIR_X = 140;   // M1-CPU-06b: offstage-aerial dice by level, longest chase in updates, farthest out from the corner (estimates, GDD deviations)
export const LEDGE_COVER_X = 90;   // M1-CPU-09a: an actionable grounded opponent this close to the ledge corner (stage side) covers the getup (estimate)
export const CPU_LPUNISH = [0, 0, 0, 0, 0, 0, 0.5, 0.65, 0.8, 0.95], LEDGE_PUNISH_X = 62;   // M1-CPU-06c: getup-punish dice per hang by level; where to wait, units in from the ledge corner (estimates, GDD deviations)
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { CPU_OOS, OOS_GRAB_LEFT, OOS_GRAB_X, CPU_WDOOS, CPU_TECHCHASE, TC_GAP, CPU_LCANCEL, COMBO_DI_KB, CPU_EDGEAIR, EDGEAIR_T, EDGEAIR_X, LEDGE_COVER_X, CPU_LPUNISH, LEDGE_PUNISH_X } from './src/data/cpu-dice.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const CPU_OOS = [0, 0, 0, 0, 0.5, 0.6, 0.7, 0.8, 0.9, 1], OOS_GRAB_LEFT = 8, OOS_GRAB_X = 50;   // M1-CPU-08c: out-of-shield grab dice by level (exact name; estimate, GDD deviations)
=======
// M2-ENG-01o: CPU_OOS, OOS_GRAB_LEFT, OOS_GRAB_X live in src/data/cpu-dice.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const CPU_WDOOS = [0, 0, 0, 0, 0, 0, 0, 0.4, 0.6, 0.8];   // M1-CPU-04c: chance to wavedash out of shield after a blocked hit, by level (estimate, GDD deviations)
=======
// M2-ENG-01o: CPU_WDOOS lives in src/data/cpu-dice.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const CPU_TECHCHASE = [0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9], TC_GAP = 30;   // M1-CPU-07a: tech-chase dice by level; grab spacing from the tech's end spot (estimates, GDD deviations)
const CPU_LCANCEL = [0, 0, 0, 0, 0, 0, 0.5, 0.75, 0.95, 0.99];   // M1-CPU-04a: L-cancel chance per aerial by level (ROADMAP M1-CPU-04)
const COMBO_DI_KB = 100;   // M1-CPU-05: level >= 8 CPUs combo-DI hits weaker than this KB (estimate)
const CPU_EDGEAIR = [0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9], EDGEAIR_T = 24, EDGEAIR_X = 140;   // M1-CPU-06b: offstage-aerial dice by level, longest chase in updates, farthest out from the corner (estimates, GDD deviations)
const LEDGE_COVER_X = 90;   // M1-CPU-09a: an actionable grounded opponent this close to the ledge corner (stage side) covers the getup (estimate)
const CPU_LPUNISH = [0, 0, 0, 0, 0, 0, 0.5, 0.65, 0.8, 0.95], LEDGE_PUNISH_X = 62;   // M1-CPU-06c: getup-punish dice per hang by level; where to wait, units in from the ledge corner (estimates, GDD deviations)
=======
// M2-ENG-01o: CPU_TECHCHASE .. LEDGE_PUNISH_X live in src/data/cpu-dice.js
>>>>>>> REPLACE
