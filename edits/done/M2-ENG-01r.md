ITEM: M2-ENG-01r
CHANGELOG:
- Move ITEM_CATCH_R, ITEM_PICK_R, ITEM_THROW, ITEM_LIFE, ITEM_BLINK, ITEM_MAX, ITEM_GRAV, ITEM_FALL into src/data/items.js after ITEM_TYPES
- TODO: M2-ENG-01r: section 353 TODO line passes (golden 505b2aa425ccfaa0); sections 313-320 / 328 / 335 / 337 keep passing
- Deviation: none

FILE: src/data/items.js
<<<<<<< SEARCH
export const ITEM_TYPES = { capsule: { r: 9, dmg: 6, bkb: 20, kbg: 60 } };   // M2-ITM-00a (exact name): the first item type (thrown hit; estimate); M2-ITM-02..17 add the rest
=======
export const ITEM_TYPES = { capsule: { r: 9, dmg: 6, bkb: 20, kbg: 60 } };   // M2-ITM-00a (exact name): the first item type (thrown hit; estimate); M2-ITM-02..17 add the rest
export const ITEM_CATCH_R = 40;   // M2-ITM-00d (exact): catch reach around (x, y - 10) (estimate)
export const ITEM_PICK_R = 36;   // M2-ITM-00b (exact): pickup reach from the feet (estimate)
export const ITEM_THROW = { fwd: [[5, -2], [10, -1.5]], up: [[0, -8], [0, -13]], down: [[0, 6], [0, 10]] };   // M2-ITM-00c (exact): [vx, vy] of a soft / hard throw, vx x facing (estimate, GDD deviations)
export const ITEM_LIFE = 1200, ITEM_BLINK = 180; // M2-ITM-00e (exact): a free item lasts 20 s and blinks for its last 3 s (ROADMAP M2-ITM-00)
export const ITEM_MAX = 4, ITEM_GRAV = 0.35, ITEM_FALL = 7;   // M2-ITM-00a (exact): items out at once; gravity and fall speed of a free item (estimate)
>>>>>>> REPLACE

FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { ITEM_CATCH_R, ITEM_PICK_R, ITEM_THROW, ITEM_LIFE, ITEM_BLINK, ITEM_MAX, ITEM_GRAV, ITEM_FALL } from './src/data/items.js';
>>>>>>> REPLACE

<<<<<<< SEARCH
const ITEM_CATCH_R = 40;   // M2-ITM-00d (exact): catch reach around (x, y - 10) (estimate)
const ITEM_PICK_R = 36;   // M2-ITM-00b (exact): pickup reach from the feet (estimate)
const ITEM_THROW = { fwd: [[5, -2], [10, -1.5]], up: [[0, -8], [0, -13]], down: [[0, 6], [0, 10]] };   // M2-ITM-00c (exact): [vx, vy] of a soft / hard throw, vx x facing (estimate, GDD deviations)
=======
// M2-ENG-01r: ITEM_CATCH_R, ITEM_PICK_R and ITEM_THROW live in src/data/items.js
>>>>>>> REPLACE

<<<<<<< SEARCH
const ITEM_LIFE = 1200, ITEM_BLINK = 180; // M2-ITM-00e (exact): a free item lasts 20 s and blinks for its last 3 s (ROADMAP M2-ITM-00)
const ITEM_MAX = 4, ITEM_GRAV = 0.35, ITEM_FALL = 7;   // M2-ITM-00a (exact): items out at once; gravity and fall speed of a free item (estimate)
=======
// M2-ENG-01r: ITEM_LIFE, ITEM_BLINK, ITEM_MAX, ITEM_GRAV and ITEM_FALL live in src/data/items.js
>>>>>>> REPLACE
