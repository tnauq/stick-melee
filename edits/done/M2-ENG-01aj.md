ITEM: M2-ENG-01aj
CHANGELOG:
- Moved STATES and SPECIAL_MOVES to src/data/actions.js and imported them
- TODO: M2-ENG-01aj: TODO-PASS
- Deviation: none
FILE: src/data/actions.js
<<<<<<< SEARCH
export const PIVOT_FRAMES = 10;   // M1-MOV-04: pivotT after a pivot (marks pivot attacks; estimate, GDD deviations)
=======
export const PIVOT_FRAMES = 10;   // M1-MOV-04: pivotT after a pivot (marks pivot attacks; estimate, GDD deviations)
export const STATES = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'squat', 'crouch', 'crawl', 'run', 'dash', 'walk', 'standup', 'idle'];
export const SPECIAL_MOVES = new Set(['nspecial', 'sspecial', 'uspecial', 'dspecial']);
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
import { Math } from './src/sim/exact.js';
=======
import { Math } from './src/sim/exact.js';
import { STATES, SPECIAL_MOVES } from './src/data/actions.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const STATES = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'squat', 'crouch', 'crawl', 'run', 'dash', 'walk', 'standup', 'idle'];
=======
// M2-ENG-01aj: STATES lives in src/data/actions.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const SPECIAL_MOVES = new Set(['nspecial', 'sspecial', 'uspecial', 'dspecial']);
=======
// M2-ENG-01aj: SPECIAL_MOVES lives in src/data/actions.js
>>>>>>> REPLACE
