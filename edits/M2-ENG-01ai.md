ITEM: M2-ENG-01ai
CHANGELOG:
- moved IMPACT_KB and MAX_DECALS into src/data/fx.js
- TODO: M2-ENG-01ai: golden passes; IMPACT_KB 120, MAX_DECALS 700 remain available
- Deviation: none
FILE: src/data/fx.js
<<<<<<< SEARCH
export const BLOOD_COLORS = ['#8a0303', '#a40a0a', '#6d0202', '#b3120f'];
=======
export const BLOOD_COLORS = ['#8a0303', '#a40a0a', '#6d0202', '#b3120f'];
export const IMPACT_KB = 120;
export const MAX_DECALS = 700;
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
import { Math } from './src/sim/exact.js';
=======
import { Math } from './src/sim/exact.js';
import { IMPACT_KB, MAX_DECALS } from './src/data/fx.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const MAX_DECALS = 700;
=======
// M2-ENG-01ai: MAX_DECALS lives in src/data/fx.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const IMPACT_KB = 120;
=======
// M2-ENG-01ai: IMPACT_KB lives in src/data/fx.js
>>>>>>> REPLACE
