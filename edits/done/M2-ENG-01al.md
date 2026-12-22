ITEM: M2-ENG-01al
CHANGELOG:
- Moved SNAP_RING, MAX_STEPS_PER_FRAME to src/data/const.js and SAVESTATE_KEYS to src/data/training.js; updated imports and replaced declarations with comments
- TODO: M2-ENG-01al: SNAP_RING and MAX_STEPS_PER_FRAME join src/data/const.js, SAVESTATE_KEYS joins src/data/training.js (goldens 229fd8fcdf114dd5 / 5940debe70f2ab46)
- Deviation: none
FILE: src/data/const.js
<<<<<<< SEARCH
export const CLANK_RANGE = 9;   // M1-ATK-09: Melee priority range (damage difference)
=======
export const CLANK_RANGE = 9;   // M1-ATK-09: Melee priority range (damage difference)
export const SNAP_RING = 16;   // M4-DET-03b (exact): rollback snapshots kept
export const MAX_STEPS_PER_FRAME = 4;
>>>>>>> REPLACE
FILE: src/data/training.js
<<<<<<< SEARCH
export const TRAINING_TECH = ['cpu', 'none', 'place', 'left', 'right'];   // M1-CPU-10a: the training CPU's tech on tumble landings ('cpu' = its level's roll)
=======
export const TRAINING_TECH = ['cpu', 'none', 'place', 'left', 'right'];   // M1-CPU-10a: the training CPU's tech on tumble landings ('cpu' = its level's roll)
export const SAVESTATE_KEYS = { KeyT: ['save', 0], KeyY: ['load', 0], KeyB: ['save', 1], KeyN: ['load', 1] };   // M3-REP-05a (exact name)
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { SNAP_RING, MAX_STEPS_PER_FRAME } from './src/data/const.js';
import { SAVESTATE_KEYS } from './src/data/training.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const SNAP_RING = 16;   // M4-DET-03b (exact): rollback snapshots kept
=======
// M2-ENG-01al: SNAP_RING lives in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const MAX_STEPS_PER_FRAME = 4;
=======
// M2-ENG-01al: MAX_STEPS_PER_FRAME lives in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const SAVESTATE_KEYS = { KeyT: ['save', 0], KeyY: ['load', 0], KeyB: ['save', 1], KeyN: ['load', 1] };   // M3-REP-05a (exact name)
=======
// M2-ENG-01al: SAVESTATE_KEYS lives in src/data/training.js
>>>>>>> REPLACE
