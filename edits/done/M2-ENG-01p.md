ITEM: M2-ENG-01p
CHANGELOG:
- moved STICK and SHIELD_DROP_Y into src/data/thresholds.js (exported)
- added import under the module script
- replaced the two lines in index.html with a comment
- TODO: M2-ENG-01p: golden 018270fb0c077720
- Deviation: none
FILE: src/data/thresholds.js
<<<<<<< SEARCH
=======
export const STICK = { activeTouch: 0.12, deadzone: 0.15, move: 0.12, tilt: 0.35, smash: 0.6, cstick: 0.7, trigger: 0.3, button: 0.5, kbHalf: 0.5 };
export const SHIELD_DROP_Y = [0.65, 0.75];   // M1-MOV-07b: analog shield-drop band (stickY, down = +); a flick past it = spot dodge (estimate, GDD deviations)
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
import { FIRE_PAL, DARK_PAL, BLOOD_COLORS, FX_KINDS } from './src/data/fx.js';
=======
<script type="module">
import { STICK, SHIELD_DROP_Y } from './src/data/thresholds.js';
import { FIRE_PAL, DARK_PAL, BLOOD_COLORS, FX_KINDS } from './src/data/fx.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const STICK = { activeTouch: 0.12, deadzone: 0.15, move: 0.12, tilt: 0.35, smash: 0.6, cstick: 0.7, trigger: 0.3, button: 0.5, kbHalf: 0.5 };
const SHIELD_DROP_Y = [0.65, 0.75];   // M1-MOV-07b: analog shield-drop band (stickY, down = +); a flick past it = spot dodge (estimate, GDD deviations)
function sampleP1Input(p, slot = 0) {
=======
// M2-ENG-01p: STICK and SHIELD_DROP_Y live in src/data/thresholds.js
function sampleP1Input(p, slot = 0) {
>>>>>>> REPLACE
