ITEM: M1-HIT-04c
CHANGELOG:
- Added frozen action, freezeFrames formula, applyHit freeze path (launches then freezes), mashing in actionInput, frozen pose.
- TODO: section 205's four M1-HIT-04c: TODO lines pass (freezeFrames 60 / 110; 61 and 110 frozen updates, hitstun 0, airborne victims frozen and landed at the end; slides > 10 in 20 updates with bkb 40 at angle 0; mashing < 0.6x; a normal or a second freeze hit breaks it; tumble freeze = normal; own pose); sections 202 and 204 keep passing.
- Deviation: none
<<<<<<< SEARCH
  respawn:     { dur: 300 },
=======
  respawn:     { dur: 300 },
  frozen:      { dur: 60 },                // M1-HIT-04c: ice block; startAction passes dur = freezeFrames(victim %) (estimate, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
function sleepFrames(pct) { return Math.round(SLEEP_BASE + SLEEP_PER_PCT * pct); }
=======
function sleepFrames(pct) { return Math.round(SLEEP_BASE + SLEEP_PER_PCT * pct); }
const FREEZE_BASE = 60, FREEZE_PER_PCT = 0.5;   // M1-HIT-04c: freeze length (estimate, GDD deviations); mashing uses SLEEP_MASH
function freezeFrames(pct) { return Math.round(FREEZE_BASE + FREEZE_PER_PCT * pct); }
>>>>>>> REPLACE
<<<<<<< SEARCH
  // Crouch cancel: crouching takes 2/3 knockback; weak hits can't lift you off the ground.
=======
  const freezeIt = opts.effect === 'freeze' && kb <= 80 && !(victim.action && (victim.action.type === 'frozen' || victim.action.type === 'grabbed'));   // M1-HIT-04c: a frozen victim is broken out (normal hit), never re-frozen
  // Crouch cancel: crouching takes 2/3 knockback; weak hits can't lift you off the ground.
>>>>>>> REPLACE
<<<<<<< SEARCH
  victim.fastFalling = false;
=======
  victim.fastFalling = false;
  if (freezeIt) { startAction(victim, 'frozen', { dur: freezeFrames(victim.hp) }); victim.hitstun = 0; victim.tumble = false; victim.diPending = false; victim.asdiPending = false; }   // M1-HIT-04c: launched as usual, the block keeps kbVx / kbVy and slides
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (a.type === 'knockdown' && a.t >= 10) {
=======
  } else if (a.type === 'frozen') {   // M1-HIT-04c: mashing breaks the ice sooner (the same inputs as a grab struggle)
    if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge) a.t += SLEEP_MASH;
  } else if (a.type === 'knockdown' && a.t >= 10) {
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'shieldbreak': {
=======
    case 'frozen': return { arms: A(40, 10, -40, 10), stance: { near: 7, far: -7 }, drop: 0, tilt: 0 };   // M1-HIT-04c: stiff, no sway (inside the ice)
    case 'shieldbreak': {
>>>>>>> REPLACE
