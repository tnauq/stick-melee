ITEM: M2-ENG-01an
CHANGELOG:
- Moved STUCK constant to src/data/cpu-dice.js as exported data
- Added second import line for STUCK from cpu-dice.js (after the existing one)
- Replaced inline STUCK declaration with comment
- TODO: M2-ENG-01an: STUCK joins src/data/cpu-dice.js (golden 7c2c2307db5bfd7e)
- Deviation: none (import placed after existing cpu-dice import to keep exact.js first)
FILE: src/data/cpu-dice.js
<<<<<<< SEARCH
export const CPU_LPUNISH = [0, 0, 0, 0, 0, 0, 0.5, 0.65, 0.8, 0.95], LEDGE_PUNISH_X = 62;   // M1-CPU-06c: getup-punish dice per hang by level; where to wait, units in from the ledge corner (estimates, GDD deviations)
=======
export const CPU_LPUNISH = [0, 0, 0, 0, 0, 0, 0.5, 0.65, 0.8, 0.95], LEDGE_PUNISH_X = 62;   // M1-CPU-06c: getup-punish dice per hang by level; where to wait, units in from the ledge corner (estimates, GDD deviations)
export const STUCK = ['asleep', 'stunned', 'buried', 'frozen', 'shieldbreak', 'landing'];   // actions a body cannot leave: a free hit
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
import { CPU_OOS, OOS_GRAB_LEFT, OOS_GRAB_X, CPU_WDOOS, CPU_TECHCHASE, TC_GAP, CPU_LCANCEL, COMBO_DI_KB, CPU_EDGEAIR, EDGEAIR_T, EDGEAIR_X, LEDGE_COVER_X, CPU_LPUNISH, LEDGE_PUNISH_X } from './src/data/cpu-dice.js';
=======
import { CPU_OOS, OOS_GRAB_LEFT, OOS_GRAB_X, CPU_WDOOS, CPU_TECHCHASE, TC_GAP, CPU_LCANCEL, COMBO_DI_KB, CPU_EDGEAIR, EDGEAIR_T, EDGEAIR_X, LEDGE_COVER_X, CPU_LPUNISH, LEDGE_PUNISH_X } from './src/data/cpu-dice.js';
import { STUCK } from './src/data/cpu-dice.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const STUCK = ['asleep', 'stunned', 'buried', 'frozen', 'shieldbreak', 'landing'];   // actions a body cannot leave: a free hit
=======
// M2-ENG-01an: STUCK lives in src/data/cpu-dice.js
>>>>>>> REPLACE
