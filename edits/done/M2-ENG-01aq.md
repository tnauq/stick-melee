ITEM: M2-ENG-01aq
CHANGELOG:
- Moved SPECIAL_COLOR and WIRE_COL into src/data/fx.js, imported below exact.js, declarations replaced by comments
- TODO: M2-ENG-01aq: golden 9bbfc7434c5eb01b; SPECIAL_COLOR still '#ff4fd8' in the game
- Deviation: none
FILE: src/data/fx.js
<<<<<<< SEARCH
export const FX_KINDS = {
=======
export const SPECIAL_COLOR = '#ff4fd8';
export const WIRE_COL = '#ff7bd5';
export const FX_KINDS = {
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
import { Math } from './src/sim/exact.js';
=======
import { Math } from './src/sim/exact.js';
import { SPECIAL_COLOR, WIRE_COL } from './src/data/fx.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const SPECIAL_COLOR = '#ff4fd8';
=======
// M2-ENG-01aq: SPECIAL_COLOR lives in src/data/fx.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const WIRE_COL = '#ff7bd5';
=======
// M2-ENG-01aq: WIRE_COL lives in src/data/fx.js
>>>>>>> REPLACE
