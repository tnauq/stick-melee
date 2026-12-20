ITEM: M2-ENG-01q
CHANGELOG:
- moved RUNTURN_FRAMES, TURN_FRAMES, PIVOT_FRAMES and ACTIONS to src/data/actions.js
- TODO: M2-ENG-01q: the action data (RUNTURN_FRAMES etc) lives in src/data/actions.js
- Deviation: none
FILE: src/data/actions.js
<<<<<<< SEARCH
=======
export const RUNTURN_FRAMES = 20; // unverified for our cast; GDD deviation
export const TURN_FRAMES = 11;
export const PIVOT_FRAMES = 10;   // M1-MOV-04: pivotT after a pivot (marks pivot attacks; estimate, GDD deviations)
export const ACTIONS = {
  roll:        { dur: 31, inv: [4, 19] },
  spotdodge:   { dur: 22, inv: [2, 15] },
  slide:       { dur: 26 },                // down while running at full speed: low slide (ducks high attacks)
  airdodge:    { dur: 49, inv: [4, 29] },
  landing:     { dur: 4 },
  shieldbreak: { dur: 180 },
  grab:        { dur: 30 },
  dashgrab:    { dur: 40 },
  hold:        { dur: 100000 },
  pummel:      { dur: 24 },
  throw:       { dur: 24 },
  grabbed:     { dur: 100000 },
  release:     { dur: 29 },
  airrelease:  { dur: 29 },              // M1-GRAB-01b: forced air release, 29 frames like the ground release
  tech:        { dur: 26, inv: [0, 20] },
  techroll:    { dur: 30, inv: [0, 22] },
  walltech:    { dur: 18, inv: [0, 14] },
  knockdown:   { dur: 180 },   // M1-DEF-06c: lie until an input, auto getup after 180 (estimate, GDD deviations)
  rebound:     { dur: 12 },                // M1-ATK-09: clank recoil; startAction passes dur = ceil(0.559 x (own damage + 10)) (SmashWiki "Rebound")
  shieldrelease: { dur: 15 },
  getup:       { dur: 22, inv: [1, 20] },
  getupattack: { dur: 49, inv: [1, 23], hitWin: [18, 25] },   // M1-DEF-06b: A / B from knockdown, hits both sides (estimate, GDD deviations)
  jabreset:    { dur: 26 },               // forced getup with NO intangibility
  ledgegetup:  { dur: 34, inv: [1, 30], slow: { dur: 59, inv: [1, 55] } },      // Melee (Fox) below 100% / slow = 100%+
  ledgeroll:   { dur: 49, inv: [1, 34], slow: { dur: 79, inv: [1, 62] } },
  ledgeattack: { dur: 54, inv: [1, 21], hitWin: [25, 34], slow: { dur: 69, inv: [1, 53], hitWin: [57, 59] } },
  runturn:     { dur: RUNTURN_FRAMES },
  runbrake:    { dur: 18 },                // run brake (skid), actionable with jump/shield early
  ceiltech:    { dur: 18, inv: [0, 14] },
  ledgejump:   { dur: 15, inv: [1, 19] },             // ledge jump climb (Melee: intangible 1-14, airborne frame 15; 100%+: dur 20)
  respawn:     { dur: 300 },
  buried:      { dur: 40 },                // M1-HIT-04d: stuck in the floor; startAction passes dur = buryFrames(victim %) (estimate, GDD deviations)
  frozen:      { dur: 60 },                // M1-HIT-04c: ice block; startAction passes dur = freezeFrames(victim %) (estimate, GDD deviations)
  asleep:      { dur: 90 },                // M1-HIT-04a: sleep; startAction passes dur = sleepFrames(victim %) (estimate, GDD deviations)              // M1-HIT-08: respawn platform, max 300 frames (estimate); invincible, not intangible
  stunned:     { dur: 40 },                // M1-HIT-04b: paralysis; startAction passes dur = stunFrames(victim %) (estimate, GDD deviations)
};
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { RUNTURN_FRAMES, TURN_FRAMES, PIVOT_FRAMES, ACTIONS } from './src/data/actions.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
// M2-ENG-01j: AIR_LANDING_LAG, AC_EARLY and THROWS live in src/data/moves.js
const RUNTURN_FRAMES = 20; // unverified for our cast; GDD deviation
const TURN_FRAMES = 11;
const PIVOT_FRAMES = 10;   // M1-MOV-04: pivotT after a pivot (marks pivot attacks; estimate, GDD deviations)
const ACTIONS = {
  roll:        { dur: 31, inv: [4, 19] },
  spotdodge:   { dur: 22, inv: [2, 15] },
  slide:       { dur: 26 },                // down while running at full speed: low slide (ducks high attacks)
  airdodge:    { dur: 49, inv: [4, 29] },
  landing:     { dur: 4 },
  shieldbreak: { dur: 180 },
  grab:        { dur: 30 },
  dashgrab:    { dur: 40 },
  hold:        { dur: 100000 },
  pummel:      { dur: 24 },
  throw:       { dur: 24 },
  grabbed:     { dur: 100000 },
  release:     { dur: 29 },
  airrelease:  { dur: 29 },              // M1-GRAB-01b: forced air release, 29 frames like the ground release
  tech:        { dur: 26, inv: [0, 20] },
  techroll:    { dur: 30, inv: [0, 22] },
  walltech:    { dur: 18, inv: [0, 14] },
  knockdown:   { dur: 180 },   // M1-DEF-06c: lie until an input, auto getup after 180 (estimate, GDD deviations)
  rebound:     { dur: 12 },                // M1-ATK-09: clank recoil; startAction passes dur = ceil(0.559 x (own damage + 10)) (SmashWiki "Rebound")
  shieldrelease: { dur: 15 },
  getup:       { dur: 22, inv: [1, 20] },
  getupattack: { dur: 49, inv: [1, 23], hitWin: [18, 25] },   // M1-DEF-06b: A / B from knockdown, hits both sides (estimate, GDD deviations)
  jabreset:    { dur: 26 },               // forced getup with NO intangibility
  ledgegetup:  { dur: 34, inv: [1, 30], slow: { dur: 59, inv: [1, 55] } },      // Melee (Fox) below 100% / slow = 100%+
  ledgeroll:   { dur: 49, inv: [1, 34], slow: { dur: 79, inv: [1, 62] } },
  ledgeattack: { dur: 54, inv: [1, 21], hitWin: [25, 34], slow: { dur: 69, inv: [1, 53], hitWin: [57, 59] } },
  runturn:     { dur: RUNTURN_FRAMES },
  runbrake:    { dur: 18 },                // run brake (skid), actionable with jump/shield early
  ceiltech:    { dur: 18, inv: [0, 14] },
  ledgejump:   { dur: 15, inv: [1, 19] },             // ledge jump climb (Melee: intangible 1-14, airborne frame 15; 100%+: dur 20)
  respawn:     { dur: 300 },
  buried:      { dur: 40 },                // M1-HIT-04d: stuck in the floor; startAction passes dur = buryFrames(victim %) (estimate, GDD deviations)
  frozen:      { dur: 60 },                // M1-HIT-04c: ice block; startAction passes dur = freezeFrames(victim %) (estimate, GDD deviations)
  asleep:      { dur: 90 },                // M1-HIT-04a: sleep; startAction passes dur = sleepFrames(victim %) (estimate, GDD deviations)              // M1-HIT-08: respawn platform, max 300 frames (estimate); invincible, not intangible
  stunned:     { dur: 40 },                // M1-HIT-04b: paralysis; startAction passes dur = stunFrames(victim %) (estimate, GDD deviations)
};
=======
// M2-ENG-01j: AIR_LANDING_LAG, AC_EARLY and THROWS live in src/data/moves.js
// M2-ENG-01q: RUNTURN_FRAMES, TURN_FRAMES, PIVOT_FRAMES and ACTIONS live in src/data/actions.js
>>>>>>> REPLACE
