ITEM: M2-ENG-01x
CHANGELOG:
- moved SHIELD_MAX..PUMMEL_DMG, SHIELD_LIGHT_PRESS, SHIELD_TILT, AIR_RELEASE_VX/VY, LCANCEL_WINDOW, TECH_WINDOW, CHARGE_MAX/HOLD/BONUS, ROLL_DIST into src/data/const.js (exported)
- added import in index.html under <script type="module">
- replaced the const declarations in index.html with comments
- TODO: M2-ENG-01x: TODO line passes (golden eee2b4c384aa9b10)
- Deviation: none
FILE: src/data/const.js
<<<<<<< SEARCH
export const STUN_BASE = 40, STUN_PER_PCT = 0.6;   // M1-HIT-04b (estimate, GDD deviations)
=======
export const STUN_BASE = 40, STUN_PER_PCT = 0.6;   // M1-HIT-04b (estimate, GDD deviations)
export const SHIELD_MAX = 60, SHIELD_DRAIN = 0.28, SHIELD_REGEN = 0.07, SHIELD_DMG_MULT = 0.7, POWERSHIELD_FRAMES = 4, RELEASE_PUSH = 6, WAVELAND_SIDE = 0.3, RESPAWN_INVINCIBLE = 120, PUMMEL_DMG = 3;
export const SHIELD_LIGHT_PRESS = 0.3;   // M1-DEF-01: lightest analog shield press (Melee 0.3 .. 1.0)
export const SHIELD_TILT = 0.4;   // M1-DEF-02b: full tilt moves the bubble 0.4 x (42 - current radius); 42 = full hard shield (estimate)
export const AIR_RELEASE_VX = 3, AIR_RELEASE_VY = -8;   // M1-GRAB-01b: air release velocity (estimate; SmashWiki "Grab release" gives no numbers)
export const LCANCEL_WINDOW = 7, TECH_WINDOW = 20;
export const CHARGE_MAX = 60, CHARGE_HOLD = 0, CHARGE_BONUS = 0.367; // Melee: full charge = 1.367x damage, up to 60 frames
export const ROLL_DIST = 74;
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { SHIELD_MAX, SHIELD_DRAIN, SHIELD_REGEN, SHIELD_DMG_MULT, POWERSHIELD_FRAMES, RELEASE_PUSH, WAVELAND_SIDE, RESPAWN_INVINCIBLE, PUMMEL_DMG, SHIELD_LIGHT_PRESS, SHIELD_TILT, AIR_RELEASE_VX, AIR_RELEASE_VY, LCANCEL_WINDOW, TECH_WINDOW, CHARGE_MAX, CHARGE_HOLD, CHARGE_BONUS, ROLL_DIST } from './src/data/const.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const SHIELD_MAX = 60, SHIELD_DRAIN = 0.28, SHIELD_REGEN = 0.07, SHIELD_DMG_MULT = 0.7, POWERSHIELD_FRAMES = 4, RELEASE_PUSH = 6, WAVELAND_SIDE = 0.3, RESPAWN_INVINCIBLE = 120, PUMMEL_DMG = 3;
const SHIELD_LIGHT_PRESS = 0.3;   // M1-DEF-01: lightest analog shield press (Melee 0.3 .. 1.0)
=======
// M2-ENG-01x: SHIELD_MAX .. PUMMEL_DMG and SHIELD_LIGHT_PRESS live in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const SHIELD_TILT = 0.4;   // M1-DEF-02b: full tilt moves the bubble 0.4 x (42 - current radius); 42 = full hard shield (estimate)
=======
// M2-ENG-01x: SHIELD_TILT lives in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const AIR_RELEASE_VX = 3, AIR_RELEASE_VY = -8;   // M1-GRAB-01b: air release velocity (estimate; SmashWiki "Grab release" gives no numbers)
const LCANCEL_WINDOW = 7, TECH_WINDOW = 20;
const CHARGE_MAX = 60, CHARGE_HOLD = 0, CHARGE_BONUS = 0.367; // Melee: full charge = 1.367x damage, up to 60 frames
=======
// M2-ENG-01x: AIR_RELEASE_VX / VY, LCANCEL_WINDOW, TECH_WINDOW and CHARGE_MAX / HOLD / BONUS live in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const ROLL_DIST = 74;
=======
// M2-ENG-01x: ROLL_DIST lives in src/data/const.js
>>>>>>> REPLACE
