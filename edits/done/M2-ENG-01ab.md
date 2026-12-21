ITEM: M2-ENG-01ab
CHANGELOG:
- Moved MOONWALK_ACCEL/CAP/MAX, STAGE_DEPTH, BODY_HALF_W, WALL_BOUNCE, SLOPE_SNAP, SQUAT_FRAMES, STANDUP_FRAMES, HEAVY_HOLD, DJ_CANCEL into src/data/const.js with export, added import, replaced declarations with comments.
- TODO: M2-ENG-01ab: the movement, stage-body and input-timing constants join src/data/const.js
- Deviation: none

FILE: src/data/const.js
<<<<<<< SEARCH
export const MELEE_SCALE = 5.26;   // world units per Melee unit
=======
export const MELEE_SCALE = 5.26;   // world units per Melee unit
export const MOONWALK_ACCEL = 1.5, MOONWALK_CAP = 0.5, MOONWALK_MAX = 20;   // M1-MOV-09: backward accel per update, top speed x dash, longest moonwalk in updates (estimate, GDD deviations "Moonwalk")
export const STAGE_DEPTH = 130, BODY_HALF_W = 10;
export const WALL_BOUNCE = 0.5;
export const SLOPE_SNAP = 8;   // M2-STG-08a (exact): a grounded player follows a sloped platform down by up to 8 units per update
export const SQUAT_FRAMES = 3, STANDUP_FRAMES = 6;   // M1-MOV-05a: crouch entry / stand-up frames (estimate, GDD deviations)
export const HEAVY_HOLD = 8; // frames (~133 ms)
export const DJ_CANCEL = 3;  // frames after an up-jump in the air where A/B cancels it (tap-jump up-air)
>>>>>>> REPLACE

FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { MOONWALK_ACCEL, MOONWALK_CAP, MOONWALK_MAX, STAGE_DEPTH, BODY_HALF_W, WALL_BOUNCE, SLOPE_SNAP, SQUAT_FRAMES, STANDUP_FRAMES, HEAVY_HOLD, DJ_CANCEL } from './src/data/const.js';
>>>>>>> REPLACE

<<<<<<< SEARCH
const MOONWALK_ACCEL = 1.5, MOONWALK_CAP = 0.5, MOONWALK_MAX = 20;   // M1-MOV-09: backward accel per update, top speed x dash, longest moonwalk in updates (estimate, GDD deviations "Moonwalk")
=======
// M2-ENG-01ab: MOONWALK_ACCEL, MOONWALK_CAP and MOONWALK_MAX live in src/data/const.js
>>>>>>> REPLACE

<<<<<<< SEARCH
const STAGE_DEPTH = 130, BODY_HALF_W = 10;
const WALL_BOUNCE = 0.5;
=======
// M2-ENG-01ab: STAGE_DEPTH, BODY_HALF_W and WALL_BOUNCE live in src/data/const.js
>>>>>>> REPLACE

<<<<<<< SEARCH
const SLOPE_SNAP = 8;   // M2-STG-08a (exact): a grounded player follows a sloped platform down by up to 8 units per update
=======
// M2-ENG-01ab: SLOPE_SNAP lives in src/data/const.js
>>>>>>> REPLACE

<<<<<<< SEARCH
const SQUAT_FRAMES = 3, STANDUP_FRAMES = 6;   // M1-MOV-05a: crouch entry / stand-up frames (estimate, GDD deviations)
=======
// M2-ENG-01ab: SQUAT_FRAMES and STANDUP_FRAMES live in src/data/const.js
>>>>>>> REPLACE

<<<<<<< SEARCH
const HEAVY_HOLD = 8; // frames (~133 ms)
const DJ_CANCEL = 3;  // frames after an up-jump in the air where A/B cancels it (tap-jump up-air)
=======
// M2-ENG-01ab: HEAVY_HOLD and DJ_CANCEL live in src/data/const.js
>>>>>>> REPLACE
