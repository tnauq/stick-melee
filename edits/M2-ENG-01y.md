ITEM: M2-ENG-01y
CHANGELOG:
- moved PROJ_MAX PROJ_BOUNCE POWERSHIELD_REFLECT DASH_ATK_SPEED LEDGE_HANG_MAX LEDGE_SLOW_EXTRA LEDGE_INV LEDGE_REGRAB_LOCK CLANK_RANGE to src/data/const.js with export
- added import under script module
- replaced each declaration with // M2-ENG-01y comment
- TODO: M2-ENG-01y: TODO line passes (golden febf6db6af5b61db)
- Deviation: none
FILE: src/data/const.js
<<<<<<< SEARCH
export const ROLL_DIST = 74;
=======
export const ROLL_DIST = 74;
export const PROJ_MAX = 32;   // M2-ENG-03a (exact): cap on live projectiles (ROADMAP M2-ENG-03)
export const PROJ_BOUNCE = 0.7;   // M2-ENG-03d (exact): a 'bounce' projectile keeps 70 % of its fall speed (estimate, GDD deviations)
export const POWERSHIELD_REFLECT = 0.5;   // M2-ENG-03c (exact): a powershield-reflected projectile keeps half its damage (SmashWiki "Power shield")
export const DASH_ATK_SPEED = 6.5;
export const LEDGE_HANG_MAX = 300, LEDGE_SLOW_EXTRA = 20, LEDGE_INV = 37, LEDGE_REGRAB_LOCK = 29;
export const CLANK_RANGE = 9;   // M1-ATK-09: Melee priority range (damage difference)
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { PROJ_MAX, PROJ_BOUNCE, POWERSHIELD_REFLECT, DASH_ATK_SPEED, LEDGE_HANG_MAX, LEDGE_SLOW_EXTRA, LEDGE_INV, LEDGE_REGRAB_LOCK, CLANK_RANGE } from './src/data/const.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const PROJ_MAX = 32;   // M2-ENG-03a (exact): cap on live projectiles (ROADMAP M2-ENG-03)
=======
// M2-ENG-01y: PROJ_MAX lives in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const PROJ_BOUNCE = 0.7;   // M2-ENG-03d (exact): a 'bounce' projectile keeps 70 % of its fall speed (estimate, GDD deviations)
=======
// M2-ENG-01y: PROJ_BOUNCE lives in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const POWERSHIELD_REFLECT = 0.5;   // M2-ENG-03c (exact): a powershield-reflected projectile keeps half its damage (SmashWiki "Power shield")
=======
// M2-ENG-01y: POWERSHIELD_REFLECT lives in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const DASH_ATK_SPEED = 6.5;
=======
// M2-ENG-01y: DASH_ATK_SPEED lives in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const LEDGE_HANG_MAX = 300, LEDGE_SLOW_EXTRA = 20, LEDGE_INV = 37, LEDGE_REGRAB_LOCK = 29;
=======
// M2-ENG-01y: LEDGE_HANG_MAX LEDGE_SLOW_EXTRA LEDGE_INV LEDGE_REGRAB_LOCK live in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const CLANK_RANGE = 9;   // M1-ATK-09: Melee priority range (damage difference)
=======
// M2-ENG-01y: CLANK_RANGE lives in src/data/const.js
>>>>>>> REPLACE
