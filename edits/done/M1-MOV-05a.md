ITEM: M1-MOV-05a
CHANGELOG:
- Added squat and standup states for crouch entry (3 frames) and stand-up (6 frames); timers crouchT/standT; stance ramps over those frames
- TODO: M1-MOV-05a: squat on updates 1-3 then crouch, standup 6 +-1 then idle
- Deviation: none
<<<<<<< SEARCH
const STATES = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'crouch', 'run', 'dash', 'walk', 'idle'];
=======
const STATES = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'squat', 'crouch', 'run', 'dash', 'walk', 'standup', 'idle'];
const SQUAT_FRAMES = 3, STANDUP_FRAMES = 6;   // M1-MOV-05a: crouch entry / stand-up frames (estimate, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (p.crouching) return 'crouch';
=======
  if (p.crouching) return p.crouchT <= SQUAT_FRAMES ? 'squat' : 'crouch';   // M1-MOV-05a
>>>>>>> REPLACE
<<<<<<< SEARCH
  return Math.abs(p.vx) > 0.5 ? 'walk' : 'idle';
=======
  return Math.abs(p.vx) > 0.5 ? 'walk' : (p.standT > 0 ? 'standup' : 'idle');   // M1-MOV-05a
>>>>>>> REPLACE
<<<<<<< SEARCH
  p.crouching = false;
  p.teeter = false;
=======
  if (!p.crouching) p.crouchT = 0;   // M1-MOV-05a: p.crouching still holds last update's value here
  p.standT = Math.max(0, (p.standT || 0) - 1);
  p.crouching = false;
  p.teeter = false;
>>>>>>> REPLACE
<<<<<<< SEARCH
  p.crouching = p.onGround && inp.down && !attacking && !p.pending && !p.shielding && Math.abs(p.vx) < 1.5;
=======
  p.crouching = p.onGround && inp.down && !attacking && !p.pending && !p.shielding && Math.abs(p.vx) < 1.5;
  if (p.crouchT > 0 && !p.crouching) p.standT = STANDUP_FRAMES;   // M1-MOV-05a: released this update
  p.crouchT = p.crouching ? (p.crouchT || 0) + 1 : 0;
>>>>>>> REPLACE
<<<<<<< SEARCH
  else if (isCrouched(p)) { st = GROUND_STANCE.crouch; drop = st.drop; }
=======
  else if (isCrouched(p)) { st = GROUND_STANCE.crouch; drop = st.drop * Math.min(1, (p.crouchT || SQUAT_FRAMES) / SQUAT_FRAMES); }   // M1-MOV-05a: squat lowers over 3 frames
  else if (p.standT > 0 && Math.abs(p.vx) <= 0.5) { st = GROUND_STANCE.crouch; drop = st.drop * p.standT / (STANDUP_FRAMES + 1); }   // M1-MOV-05a: stand-up rises over 6 frames
>>>>>>> REPLACE
