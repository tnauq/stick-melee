ITEM: M2-ENG-01af
CHANGELOG:
- Moved REACH, STEP_IN, JAB_END, SLIDE_HIT, KO_CREDIT_FRAMES and KO_CREDIT_GROUND to src/data/moves.js with export
- Added import below Math import in index.html
- Replaced declarations in index.html with comments
- TODO: section 370's M2-ENG-01af: TODO line passes (golden 4eb135d5bb54d818)
- Deviation: none

FILE: src/data/moves.js
<<<<<<< SEARCH
  dthrow: { dmg: 6,  bkb: 70, kbg: 20, angle: 70, release: 8 },   // combo throw: low growth
};
=======
  dthrow: { dmg: 6,  bkb: 70, kbg: 20, angle: 70, release: 8 },   // combo throw: low growth
};
export const REACH = 1.2;
export const STEP_IN = 4.5;   // holding left/right while attacking lunges forward this fast (px/frame) for extra reach
export const JAB_END = { brick: 'jab3', stick: 'rapidjab', zip: 'rapidjab' };   // M1-ATK-02b: the move a neutral A during jab 2 chains into, per fighter key (M1-ATK-02c adds rapidjab)
export const SLIDE_HIT = { dmg: 7, bkb: 50, kbg: 55, angle: 85 };   // slide pops the opponent up for a follow-up
export const KO_CREDIT_FRAMES = 480, KO_CREDIT_GROUND = 60;   // M3-STAT-01a (exact): credit lasts 8 s, or until 60 updates grounded and actionable (ROADMAP M3-RULE-08)
>>>>>>> REPLACE

FILE: index.html
<<<<<<< SEARCH
import { Math } from './src/sim/exact.js';
=======
import { Math } from './src/sim/exact.js';
import { REACH, STEP_IN, JAB_END, SLIDE_HIT, KO_CREDIT_FRAMES, KO_CREDIT_GROUND } from './src/data/moves.js';
>>>>>>> REPLACE

<<<<<<< SEARCH
const JAB_END = { brick: 'jab3', stick: 'rapidjab', zip: 'rapidjab' };   // M1-ATK-02b: the move a neutral A during jab 2 chains into, per fighter key (M1-ATK-02c adds rapidjab)
=======
// M2-ENG-01af: JAB_END lives in src/data/moves.js
>>>>>>> REPLACE

<<<<<<< SEARCH
const REACH = 1.2;
const STEP_IN = 4.5;   // holding left/right while attacking lunges forward this fast (px/frame) for extra reach
=======
// M2-ENG-01af: REACH and STEP_IN live in src/data/moves.js
>>>>>>> REPLACE

<<<<<<< SEARCH
const KO_CREDIT_FRAMES = 480, KO_CREDIT_GROUND = 60;   // M3-STAT-01a (exact): credit lasts 8 s, or until 60 updates grounded and actionable (ROADMAP M3-RULE-08)
=======
// M2-ENG-01af: KO_CREDIT_FRAMES and KO_CREDIT_GROUND live in src/data/moves.js
>>>>>>> REPLACE

<<<<<<< SEARCH
const SLIDE_HIT = { dmg: 7, bkb: 50, kbg: 55, angle: 85 };   // slide pops the opponent up for a follow-up
=======
// M2-ENG-01af: SLIDE_HIT lives in src/data/moves.js
>>>>>>> REPLACE
