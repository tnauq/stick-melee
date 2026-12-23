ITEM: M2-ENG-01ap
CHANGELOG:
- TRAVEL object moved to src/data/menus.js (exported after VOL_STEPS)
- Second import line for TRAVEL in index.html (below exact.js)
- TRAVEL declaration replaced by comment in index.html
- TODO: M2-ENG-01ap: TRAVEL lives in src/data/menus.js; golden c5908270b7ccd93d; n-size reads Stick travel: Normal then Long
- Deviation: none
FILE: src/data/menus.js
<<<<<<< SEARCH
export const VOL_STEPS = [100, 75, 50, 25, 0];   // M3-AUD-04b (exact)
=======
export const VOL_STEPS = [100, 75, 50, 25, 0];   // M3-AUD-04b (exact)
export const TRAVEL = { 36: 'Short', 48: 'Normal', 60: 'Long', 72: 'Very long' };   // px from the middle of the touch stick to full speed
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
import { Math } from './src/sim/exact.js';
=======
import { Math } from './src/sim/exact.js';
import { TRAVEL } from './src/data/menus.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const TRAVEL = { 36: 'Short', 48: 'Normal', 60: 'Long', 72: 'Very long' };   // px from the middle of the touch stick to full speed
=======
// M2-ENG-01ap: TRAVEL lives in src/data/menus.js
>>>>>>> REPLACE
