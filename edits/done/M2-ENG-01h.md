ITEM: M2-ENG-01h
CHANGELOG:
- Moved GROUND_STANCE and AIR_LEGS pure data tables to new src/data/legs.js (exported), imported in index.html, removed the declarations from index.html (comment left).
- TODO: M2-ENG-01h: data hash b642d4f2d7e25f7d, both exported, imported, neither declared in index.html, CPU match finite
- Deviation: none
FILE: src/data/legs.js
<<<<<<< SEARCH
=======
// Ground stances: foot positions (forward-positive x, hip-relative) + how far the hips drop.
export const GROUND_STANCE = {
  idle:    { near: 11, far: -11, drop: 0 },
  crouch:  { near: 15, far: -15, drop: 20 },   // low enough to duck the head-height haymaker
  shield:  { near: 13, far: -12, drop: 4 },
  hitstun: { near: 6,  far: -16, drop: 4 },
  jumpsquat: { near: 12, far: -10, drop: 9 },
  turn:    { near: 3, far: -5, drop: 2 },     // M1-ART-01b: feet together mid-turn
  moonwalk: { near: -8, far: 16, drop: 3 },   // M1-ART-01b: near foot sliding back, far foot ahead
  land:    { near: 13, far: -13, drop: 8 },
  jab:     { near: 13, far: -11, drop: 2 },
  ftilt:   { near: 24, far: -18, drop: 5 },                       // long lunge stance
  utilt:   { near: 14, far: -12, drop: 0, windDrop: 14 },          // uppercut: sink low, then rise through the punch
  dtilt:   { near: 36, far: -6, drop: 22, sweep: [-10, 36] },   // leg sweep: near foot sweeps along the floor
  fsmash:  { near: 20, far: -19, drop: 2 },
  usmash:  { near: 12, far: -12, drop: 0, windDrop: 10 },
  dashatk: { near: 21, far: -17, drop: 6 },
  dsmash:  { near: 18, far: -18, drop: 10 },
  nspecial:{ near: 16, far: -14, drop: 4 },
  sspecial:{ near: 19, far: -15, drop: 4 },
  uspecial:{ near: 10, far: -10, drop: 8 },
  dspecial:{ near: 15, far: -15, drop: 12 },
};
// Air poses (FK): near [H, K], far [H, K]. Attacks may define wind/strike.
export const AIR_LEGS = {
  jump:    { near: [70, 100], far: [20, 50] },
  fall:    { near: [25, 35],  far: [-10, 25] },
  helpless: { near: [8, 10], far: [-8, 10] },
  fastfall: { near: [70, 120], far: [45, 100] },
  hitstun: { near: [35, 60],  far: [-25, 20] },
  ledge:   { near: [10, 30],  far: [-5, 40] },
  nair:    { near: [80, 110], far: [-30, 20] },
  fair:    { near: [50, 70],  far: [-15, 30] },
  bair:    { near: [-10, 20], far: [-40, 10] },
  dair:    { near: [60, 110], far: [50, 100], strikeNear: [5, 0], strikeFar: [-5, 0] },
  uair:    { near: [40, 80],  far: [0, 40] },
  nspecial:{ near: [30, 60],  far: [-20, 30] },
  sspecial:{ near: [20, 40],  far: [-20, 30] },
  uspecial:{ near: [60, 110], far: [10, 40] },
  dspecial:{ near: [60, 110], far: [50, 100], strikeNear: [5, 0], strikeFar: [-5, 0] },
};
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { GROUND_STANCE, AIR_LEGS } from './src/data/legs.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
// Ground stances: foot positions (forward-positive x, hip-relative) + how far the hips drop.
const GROUND_STANCE = {
  idle:    { near: 11, far: -11, drop: 0 },
  crouch:  { near: 15, far: -15, drop: 20 },   // low enough to duck the head-height haymaker
  shield:  { near: 13, far: -12, drop: 4 },
  hitstun: { near: 6,  far: -16, drop: 4 },
  jumpsquat: { near: 12, far: -10, drop: 9 },
  turn:    { near: 3, far: -5, drop: 2 },     // M1-ART-01b: feet together mid-turn
  moonwalk: { near: -8, far: 16, drop: 3 },   // M1-ART-01b: near foot sliding back, far foot ahead
  land:    { near: 13, far: -13, drop: 8 },
  jab:     { near: 13, far: -11, drop: 2 },
  ftilt:   { near: 24, far: -18, drop: 5 },                       // long lunge stance
  utilt:   { near: 14, far: -12, drop: 0, windDrop: 14 },          // uppercut: sink low, then rise through the punch
  dtilt:   { near: 36, far: -6, drop: 22, sweep: [-10, 36] },   // leg sweep: near foot sweeps along the floor
  fsmash:  { near: 20, far: -19, drop: 2 },
  usmash:  { near: 12, far: -12, drop: 0, windDrop: 10 },
  dashatk: { near: 21, far: -17, drop: 6 },
  dsmash:  { near: 18, far: -18, drop: 10 },
  nspecial:{ near: 16, far: -14, drop: 4 },
  sspecial:{ near: 19, far: -15, drop: 4 },
  uspecial:{ near: 10, far: -10, drop: 8 },
  dspecial:{ near: 15, far: -15, drop: 12 },
};
// Air poses (FK): near [H, K], far [H, K]. Attacks may define wind/strike.
const AIR_LEGS = {
  jump:    { near: [70, 100], far: [20, 50] },
  fall:    { near: [25, 35],  far: [-10, 25] },
  helpless: { near: [8, 10], far: [-8, 10] },
  fastfall: { near: [70, 120], far: [45, 100] },
  hitstun: { near: [35, 60],  far: [-25, 20] },
  ledge:   { near: [10, 30],  far: [-5, 40] },
  nair:    { near: [80, 110], far: [-30, 20] },
  fair:    { near: [50, 70],  far: [-15, 30] },
  bair:    { near: [-10, 20], far: [-40, 10] },
  dair:    { near: [60, 110], far: [50, 100], strikeNear: [5, 0], strikeFar: [-5, 0] },
  uair:    { near: [40, 80],  far: [0, 40] },
  nspecial:{ near: [30, 60],  far: [-20, 30] },
  sspecial:{ near: [20, 40],  far: [-20, 30] },
  uspecial:{ near: [60, 110], far: [10, 40] },
  dspecial:{ near: [60, 110], far: [50, 100], strikeNear: [5, 0], strikeFar: [-5, 0] },
};
=======
// M2-ENG-01h: the leg pose data (GROUND_STANCE, AIR_LEGS) lives in src/data/legs.js
>>>>>>> REPLACE
