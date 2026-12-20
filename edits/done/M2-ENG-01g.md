ITEM: M2-ENG-01g
CHANGELOG:
- Move ARM_POSES and ATTACK_ARMS tables into src/data/arms.js (export) and import them
- TODO: M2-ENG-01g: module bundled with both exports, import line present, neither table in index.html, POSE_VIEW_LIST remains, data hash 720ae921443f980a
- Deviation: none
FILE: src/data/arms.js
<<<<<<< SEARCH
=======
export const ARM_POSES = {
  //            near arm [S, E]            far arm [S, E]
  idle:    { near: [45, 125],                far: [30, 140] },   // fighting guard: both fists up by the chin
  jump:    { near: [140, 20],                far: [120, 30] },
  fall:    { near: [100, 40],                far: [70, 40] },
  helpless: { near: [170, 10],               far: [160, 15] },
  fastfall: { near: [150, 40],               far: [130, 40] },
  shield:  { near: [70, 120],                far: [60, 120] },
  hitstun: { near: [-40, 20],                far: [-60, 30] },
  ledge:   { near: [130, 15],                far: [120, 20] },
  teeter:  { near: [150, 40],                far: [-130, 40] },
  turn:    { near: [100, 70],                far: [-70, 50] },   // M1-ART-01b: tilt turn, arms swinging across the body
  moonwalk: { near: [60, 90],                far: [-30, 60] },   // M1-ART-01b: moonwalk, near fist low in front, far arm back
};
// Attacks: wind-up held through startup, strike on active frames, then ease back.
export const ATTACK_ARMS = {
  jab:     { wind: [50, 120],  strike: [95, 0],   far: [30, 140] },   // straight lead-hand punch from guard; rear hand stays up
  jab2:    { wind: [40, 125],  strike: [100, 10], far: [30, 140], farStrike: [95, -5] },   // M1-ATK-02a: second punch: the rear hand drives out too
  jab3:    { wind: [65, 105],  strike: [115, -5], far: [-20, 120], farStrike: [110, 0] },   // M1-ATK-02b: both fists drive out together (finisher)
  rapidjab:{ wind: [80, 60],   strike: [80, 40],  far: [70, 50],  farStrike: [110, 0] },   // M1-ATK-02c: flurry of alternating fists
  ftilt:   { wind: [55, 115],  strike: [95, 0],   far: [35, 135] },  // stepping cross: lunges in from guard, rear hand stays up
  fsmash:  { wind: [210, 100], strike: [135, 0],  far: [30, 140] },   // haymaker: cocked up behind the head, wide overhand arc to head height
  utilt:   { wind: [15, 125],  strike: [128, 45], far: [35, 135] },  // uppercut: fist cocked low at the hip, drives up to finish in front of the chin; rear hand guards
  usmash:  { wind: [30, 120],  strike: [135, 15], far: [30, 120], farStrike: [125, 20] },
  dtilt:   { wind: [15, 20],   strike: [10, 0],   far: [-15, 10] },   // leg sweep: hands posted near the floor
  dashatk: { wind: [50, 90],   strike: [90, 0],   far: [-50, 30] },
  nair:    { wind: [90, 0],    strike: [90, 0],   far: [-90, 0] },
  fair:    { wind: [160, 30],  strike: [60, 10],  far: [-30, 40] },
  bair:    { wind: [-100, 0],  strike: [-100, 0], far: [40, 60] },
  dair:    { wind: [160, 20],  strike: [20, 0],   far: [160, 20], farStrike: [20, 0] },
  uair:    { wind: [60, 60],   strike: [135, 10], far: [-20, 40] },
  dsmash:  { wind: [20, 120],  strike: [40, 0],   far: [-40, 120], farStrike: [-40, 0] },
  nspecial:{ wind: [-30, 120], strike: [90, 0],   far: [-60, 30] },
  sspecial:{ wind: [30, 90],   strike: [90, 0],   far: [-45, 20] },
  uspecial:{ wind: [40, 120],  strike: [135, 0],  far: [-30, 40] },
  dspecial:{ wind: [130, 30],  strike: [20, 0],   far: [130, 30], farStrike: [-20, 0] },
};
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { ARM_POSES, ATTACK_ARMS } from './src/data/arms.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const ARM_POSES = {
  //            near arm [S, E]            far arm [S, E]
  idle:    { near: [45, 125],                far: [30, 140] },   // fighting guard: both fists up by the chin
  jump:    { near: [140, 20],                far: [120, 30] },
  fall:    { near: [100, 40],                far: [70, 40] },
  helpless: { near: [170, 10],               far: [160, 15] },
  fastfall: { near: [150, 40],               far: [130, 40] },
  shield:  { near: [70, 120],                far: [60, 120] },
  hitstun: { near: [-40, 20],                far: [-60, 30] },
  ledge:   { near: [130, 15],                far: [120, 20] },
  teeter:  { near: [150, 40],                far: [-130, 40] },
  turn:    { near: [100, 70],                far: [-70, 50] },   // M1-ART-01b: tilt turn, arms swinging across the body
  moonwalk: { near: [60, 90],                far: [-30, 60] },   // M1-ART-01b: moonwalk, near fist low in front, far arm back
};
// Attacks: wind-up held through startup, strike on active frames, then ease back.
const ATTACK_ARMS = {
  jab:     { wind: [50, 120],  strike: [95, 0],   far: [30, 140] },   // straight lead-hand punch from guard; rear hand stays up
  jab2:    { wind: [40, 125],  strike: [100, 10], far: [30, 140], farStrike: [95, -5] },   // M1-ATK-02a: second punch: the rear hand drives out too
  jab3:    { wind: [65, 105],  strike: [115, -5], far: [-20, 120], farStrike: [110, 0] },   // M1-ATK-02b: both fists drive out together (finisher)
  rapidjab:{ wind: [80, 60],   strike: [80, 40],  far: [70, 50],  farStrike: [110, 0] },   // M1-ATK-02c: flurry of alternating fists
  ftilt:   { wind: [55, 115],  strike: [95, 0],   far: [35, 135] },  // stepping cross: lunges in from guard, rear hand stays up
  fsmash:  { wind: [210, 100], strike: [135, 0],  far: [30, 140] },   // haymaker: cocked up behind the head, wide overhand arc to head height
  utilt:   { wind: [15, 125],  strike: [128, 45], far: [35, 135] },  // uppercut: fist cocked low at the hip, drives up to finish in front of the chin; rear hand guards
  usmash:  { wind: [30, 120],  strike: [135, 15], far: [30, 120], farStrike: [125, 20] },
  dtilt:   { wind: [15, 20],   strike: [10, 0],   far: [-15, 10] },   // leg sweep: hands posted near the floor
  dashatk: { wind: [50, 90],   strike: [90, 0],   far: [-50, 30] },
  nair:    { wind: [90, 0],    strike: [90, 0],   far: [-90, 0] },
  fair:    { wind: [160, 30],  strike: [60, 10],  far: [-30, 40] },
  bair:    { wind: [-100, 0],  strike: [-100, 0], far: [40, 60] },
  dair:    { wind: [160, 20],  strike: [20, 0],   far: [160, 20], farStrike: [20, 0] },
  uair:    { wind: [60, 60],   strike: [135, 10], far: [-20, 40] },
  dsmash:  { wind: [20, 120],  strike: [40, 0],   far: [-40, 120], farStrike: [-40, 0] },
  nspecial:{ wind: [-30, 120], strike: [90, 0],   far: [-60, 30] },
  sspecial:{ wind: [30, 90],   strike: [90, 0],   far: [-45, 20] },
  uspecial:{ wind: [40, 120],  strike: [135, 0],  far: [-30, 40] },
  dspecial:{ wind: [130, 30],  strike: [20, 0],   far: [130, 30], farStrike: [-20, 0] },
};
=======
// M2-ENG-01g: the arm pose data (ARM_POSES, ATTACK_ARMS) lives in src/data/arms.js
>>>>>>> REPLACE
