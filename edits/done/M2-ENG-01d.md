ITEM: M2-ENG-01d
CHANGELOG:
- Moved attacks table into src/data/attacks.js as export const attacks
- Added import under module script in index.html
- Replaced inline declaration with comment
- TODO: M2-ENG-01d: hash 8e709ebd3f6bfc25; sections 19 / 75 unchanged
- Deviation: none
FILE: src/data/attacks.js
<<<<<<< SEARCH
=======
export const attacks = {
  jab: { startup: 2, active: 2, recovery: 4, dmg: 5, bkb: 10, kbg: 50, angle: 361 },  // tighter
  jab2: { startup: 3, active: 2, recovery: 6, dmg: 6, bkb: 12, kbg: 60, angle: 361 },
  jab3: { startup: 6, active: 3, recovery: 25, dmg: 8, bkb: 20, kbg: 80, angle: 40 },   // M1-ATK-02b: Brick's jab 3 finisher (Appendix F2: 9 dmg = 8 x power 1.12)
  rapidjab: { startup: 3, active: 1, recovery: 6, dmg: 1, bkb: 5, kbg: 30, angle: 361, cycle: 3 },   // M1-ATK-02c: loops while A is held (Appendix F1)
  ftilt: { startup: 4, active: 3, recovery: 8, dmg: 9, bkb: 6, kbg: 100, angle: 361 },
  utilt: { startup: 4, active: 3, recovery: 9, dmg: 8, bkb: 26, kbg: 122, angle: 85 },   // uppercut
  dtilt: { startup: 3, active: 2, recovery: 7, dmg: 8, bkb: 20, kbg: 70, angle: 20 },
  nair: { startup: 3, active: 3, recovery: 10, dmg: 12, bkb: 20, kbg: 100, angle: 361, autocancel: 8 },
  fair: { autocancel: 10, startup: 5, active: 4, recovery: 12, dmg: 12, bkb: 10, kbg: 100, angle: 35 },
  bair: { autocancel: 12, startup: 4, active: 3, recovery: 10, dmg: 11, bkb: 10, kbg: 100, angle: 35 },  // angles are relative to "away from attacker"
  dair: { autocancel: 12, startup: 6, active: 3, recovery: 12, dmg: 10, bkb: 15, kbg: 90, angle: 270 },
  dsmash: { startup: 6, active: 4, recovery: 16, dmg: 14, bkb: 30, kbg: 95, angle: 20, chargeFrame: 4 },
  // B specials (Melee-style): neutral, side, up (recovery), down
  nspecial: { startup: 8, active: 3, recovery: 16, dmg: 10, bkb: 20, kbg: 80, angle: 40 },
  sspecial: { startup: 6, active: 4, recovery: 14, dmg: 12, bkb: 25, kbg: 80, angle: 30, selfVel: 11 },
  uspecial: { startup: 4, active: 6, recovery: 14, dmg: 8, bkb: 40, kbg: 60, angle: 80, rise: 17 },
  dspecial: { startup: 5, active: 8, recovery: 16, dmg: 9, bkb: 15, kbg: 70, angle: 270, groundAngle: 35, stomp: 16 },
  fsmash: { startup: 7, active: 4, recovery: 16, dmg: 18, bkb: 25, kbg: 95, angle: 40, chargeFrame: 4 },   // M1-ATK-07: chargeFrame = the frame a charged smash continues from (estimate, GDD deviations)
  usmash: { startup: 6, active: 4, recovery: 14, dmg: 15, bkb: 32, kbg: 97, angle: 85, chargeFrame: 4 },
  uair: { autocancel: 10, startup: 4, active: 3, recovery: 10, dmg: 11, bkb: 0, kbg: 100, angle: 85 },
  dashatk: { startup: 5, active: 3, recovery: 12, dmg: 9, bkb: 30, kbg: 60, angle: 45 }
};
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { attacks } from './src/data/attacks.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const attacks = {
  jab: { startup: 2, active: 2, recovery: 4, dmg: 5, bkb: 10, kbg: 50, angle: 361 },  // tighter
  jab2: { startup: 3, active: 2, recovery: 6, dmg: 6, bkb: 12, kbg: 60, angle: 361 },
  jab3: { startup: 6, active: 3, recovery: 25, dmg: 8, bkb: 20, kbg: 80, angle: 40 },   // M1-ATK-02b: Brick's jab 3 finisher (Appendix F2: 9 dmg = 8 x power 1.12)
  rapidjab: { startup: 3, active: 1, recovery: 6, dmg: 1, bkb: 5, kbg: 30, angle: 361, cycle: 3 },   // M1-ATK-02c: loops while A is held (Appendix F1)
  ftilt: { startup: 4, active: 3, recovery: 8, dmg: 9, bkb: 6, kbg: 100, angle: 361 },
  utilt: { startup: 4, active: 3, recovery: 9, dmg: 8, bkb: 26, kbg: 122, angle: 85 },   // uppercut
  dtilt: { startup: 3, active: 2, recovery: 7, dmg: 8, bkb: 20, kbg: 70, angle: 20 },
  nair: { startup: 3, active: 3, recovery: 10, dmg: 12, bkb: 20, kbg: 100, angle: 361, autocancel: 8 },
  fair: { autocancel: 10, startup: 5, active: 4, recovery: 12, dmg: 12, bkb: 10, kbg: 100, angle: 35 },
  bair: { autocancel: 12, startup: 4, active: 3, recovery: 10, dmg: 11, bkb: 10, kbg: 100, angle: 35 },  // angles are relative to "away from attacker"
  dair: { autocancel: 12, startup: 6, active: 3, recovery: 12, dmg: 10, bkb: 15, kbg: 90, angle: 270 },
  dsmash: { startup: 6, active: 4, recovery: 16, dmg: 14, bkb: 30, kbg: 95, angle: 20, chargeFrame: 4 },
  // B specials (Melee-style): neutral, side, up (recovery), down
  nspecial: { startup: 8, active: 3, recovery: 16, dmg: 10, bkb: 20, kbg: 80, angle: 40 },
  sspecial: { startup: 6, active: 4, recovery: 14, dmg: 12, bkb: 25, kbg: 80, angle: 30, selfVel: 11 },
  uspecial: { startup: 4, active: 6, recovery: 14, dmg: 8, bkb: 40, kbg: 60, angle: 80, rise: 17 },
  dspecial: { startup: 5, active: 8, recovery: 16, dmg: 9, bkb: 15, kbg: 70, angle: 270, groundAngle: 35, stomp: 16 },
  fsmash: { startup: 7, active: 4, recovery: 16, dmg: 18, bkb: 25, kbg: 95, angle: 40, chargeFrame: 4 },   // M1-ATK-07: chargeFrame = the frame a charged smash continues from (estimate, GDD deviations)
  usmash: { startup: 6, active: 4, recovery: 14, dmg: 15, bkb: 32, kbg: 97, angle: 85, chargeFrame: 4 },
  uair: { autocancel: 10, startup: 4, active: 3, recovery: 10, dmg: 11, bkb: 0, kbg: 100, angle: 85 },
  dashatk: { startup: 5, active: 3, recovery: 12, dmg: 9, bkb: 30, kbg: 60, angle: 45 }
};
=======
// M2-ENG-01d: the attack data (attacks) lives in src/data/attacks.js
>>>>>>> REPLACE
