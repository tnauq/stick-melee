ITEM: M1-ART-01b
CHANGELOG:
- Added turn and moonwalk poses to ARM_POSES and GROUND_STANCE; armTarget and legTarget now use them for tilt turn (turnT) and moonwalk (moonT)
- Moonwalk stance preserved during fast backward slide (no run cycle override)
- TODO: M1-ART-01b: turn and moonwalk each >= 8 units from every sampled state on some joint and different from each other
- Deviation: none
<<<<<<< SEARCH
  teeter:  { near: [150, 40],                far: [-130, 40] },
=======
  teeter:  { near: [150, 40],                far: [-130, 40] },
  turn:    { near: [100, 70],                far: [-70, 50] },   // M1-ART-01b: tilt turn, arms swinging across the body
  moonwalk: { near: [60, 90],                far: [-30, 60] },   // M1-ART-01b: moonwalk, near fist low in front, far arm back
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (p.teeter && p.onGround) return pose(ARM_POSES.teeter);
=======
  if (p.teeter && p.onGround) return pose(ARM_POSES.teeter);
  if (p.onGround && p.moonT > 0) return pose(ARM_POSES.moonwalk);   // M1-ART-01b
  if (p.onGround && p.turnT > 0) return pose(ARM_POSES.turn);
>>>>>>> REPLACE
<<<<<<< SEARCH
  jumpsquat: { near: 12, far: -10, drop: 9 },
=======
  jumpsquat: { near: 12, far: -10, drop: 9 },
  turn:    { near: 3, far: -5, drop: 2 },     // M1-ART-01b: feet together mid-turn
  moonwalk: { near: -8, far: 16, drop: 3 },   // M1-ART-01b: near foot sliding back, far foot ahead
>>>>>>> REPLACE
<<<<<<< SEARCH
  else if (p.jumpsquat > 0) { st = GROUND_STANCE.jumpsquat; drop = st.drop; }
=======
  else if (p.jumpsquat > 0) { st = GROUND_STANCE.jumpsquat; drop = st.drop; }
  else if (p.moonT > 0) { st = GROUND_STANCE.moonwalk; drop = st.drop; }   // M1-ART-01b
  else if (p.turnT > 0) { st = GROUND_STANCE.turn; drop = st.drop; }
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (!p.attackFrame && Math.abs(p.vx) > 1.5 && p.jumpsquat === 0) {
=======
  if (!p.attackFrame && Math.abs(p.vx) > 1.5 && p.jumpsquat === 0 && !(p.moonT > 0)) {   // M1-ART-01b: the moonwalk keeps its stance (it slides backward faster than 1.5)
>>>>>>> REPLACE
