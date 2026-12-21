ITEM: M2-ENG-01v
CHANGELOG:
- Moved MELEE_SCALE and knockback constants into src/data/const.js.
- TODO: M2-ENG-01v: golden 1189a0562e16589d
- Deviation: none
FILE: src/data/const.js
<<<<<<< SEARCH
=======
export const MELEE_SCALE = 5.26;   // world units per Melee unit
export const KB_SPEED = 0.03 * MELEE_SCALE, KB_DECAY = 0.051 * MELEE_SCALE, WEIGHT = 100, SDI_DIST = 6 * MELEE_SCALE, ASDI_DIST = 3 * MELEE_SCALE;
export const AMSAH_MAX_ANGLE = 45;   // M1-TECH-06: amsah tech works below this launch angle (deg, estimate)
export const LAND_CANCEL_SPEED = 2.63;   // M1-ENG-02e (exact): Melee launch speed 0.5 x 5.26 (SmashWiki "Hitstun")
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { MELEE_SCALE, KB_SPEED, KB_DECAY, WEIGHT, SDI_DIST, ASDI_DIST, AMSAH_MAX_ANGLE, LAND_CANCEL_SPEED } from './src/data/const.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const MELEE_SCALE = 5.26;   // world units per Melee unit
=======
// M2-ENG-01v: MELEE_SCALE lives in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const KB_SPEED = 0.03 * MELEE_SCALE, KB_DECAY = 0.051 * MELEE_SCALE, WEIGHT = 100, SDI_DIST = 6 * MELEE_SCALE, ASDI_DIST = 3 * MELEE_SCALE;
=======
// M2-ENG-01v: KB_SPEED, KB_DECAY, WEIGHT, SDI_DIST and ASDI_DIST live in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const AMSAH_MAX_ANGLE = 45;   // M1-TECH-06: amsah tech works below this launch angle (deg, estimate)
=======
// M2-ENG-01v: AMSAH_MAX_ANGLE lives in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const LAND_CANCEL_SPEED = 2.63;   // M1-ENG-02e (exact): Melee launch speed 0.5 x 5.26 (SmashWiki "Hitstun")
=======
// M2-ENG-01v: LAND_CANCEL_SPEED lives in src/data/const.js
>>>>>>> REPLACE
