ITEM: M2-ENG-01w
CHANGELOG:
- moved SLEEP_BASE SLEEP_PER_PCT SLEEP_MASH BURY_BASE BURY_PER_PCT FREEZE_BASE FREEZE_PER_PCT STUN_BASE STUN_PER_PCT into src/data/const.js
- added import { SLEEP_BASE, ... } from './src/data/const.js' right after <script type="module">
- replaced the four const lines in index.html with M2-ENG-01w comments
- TODO: M2-ENG-01w: the status-length constants join src/data/const.js (golden c641e20b64050c1d)
- Deviation: none
FILE: src/data/const.js
<<<<<<< SEARCH
export const LAND_CANCEL_SPEED = 2.63;   // M1-ENG-02e (exact): Melee launch speed 0.5 x 5.26 (SmashWiki "Hitstun")
=======
export const LAND_CANCEL_SPEED = 2.63;   // M1-ENG-02e (exact): Melee launch speed 0.5 x 5.26 (SmashWiki "Hitstun")
export const SLEEP_BASE = 90, SLEEP_PER_PCT = 1.0, SLEEP_MASH = 3;   // M1-HIT-04a: sleep length and mash (estimate, GDD deviations)
export const BURY_BASE = 40, BURY_PER_PCT = 0.8;   // M1-HIT-04d (estimate, GDD deviations); mashing uses SLEEP_MASH
export const FREEZE_BASE = 60, FREEZE_PER_PCT = 0.5;   // M1-HIT-04c: freeze length (estimate, GDD deviations); mashing uses SLEEP_MASH
export const STUN_BASE = 40, STUN_PER_PCT = 0.6;   // M1-HIT-04b (estimate, GDD deviations)
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { SLEEP_BASE, SLEEP_PER_PCT, SLEEP_MASH, BURY_BASE, BURY_PER_PCT, FREEZE_BASE, FREEZE_PER_PCT, STUN_BASE, STUN_PER_PCT } from './src/data/const.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const SLEEP_BASE = 90, SLEEP_PER_PCT = 1.0, SLEEP_MASH = 3;   // M1-HIT-04a: sleep length and mash (estimate, GDD deviations)
=======
// M2-ENG-01w: SLEEP_BASE, SLEEP_PER_PCT and SLEEP_MASH live in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const BURY_BASE = 40, BURY_PER_PCT = 0.8;   // M1-HIT-04d (estimate, GDD deviations); mashing uses SLEEP_MASH
=======
// M2-ENG-01w: BURY_BASE and BURY_PER_PCT live in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const FREEZE_BASE = 60, FREEZE_PER_PCT = 0.5;   // M1-HIT-04c: freeze length (estimate, GDD deviations); mashing uses SLEEP_MASH
=======
// M2-ENG-01w: FREEZE_BASE and FREEZE_PER_PCT live in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const STUN_BASE = 40, STUN_PER_PCT = 0.6;   // M1-HIT-04b (estimate, GDD deviations)
=======
// M2-ENG-01w: STUN_BASE and STUN_PER_PCT live in src/data/const.js
>>>>>>> REPLACE
