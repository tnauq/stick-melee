ITEM: M1-HIT-04a
CHANGELOG:
- Added asleep action with %-based duration and mash wake
- Sleep effect in applyHit for grounded non-tumble hits
- Asleep pose and input mash
- TODO: M1-HIT-04a sleepFrames 91/190, asleep updates, mash, no re-sleep, wake on hit, pose
- Deviation: none
<<<<<<< SEARCH
  respawn:     { dur: 300 },
=======
  respawn:     { dur: 300 },
  asleep:      { dur: 90 },                // M1-HIT-04a: sleep; startAction passes dur = sleepFrames(victim %) (estimate, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'spotdodge': case 'tech': case 'getup': case 'release': case 'knockdown': p.vx *= 0.5; break;
=======
    case 'spotdodge': case 'tech': case 'getup': case 'release': case 'knockdown': case 'asleep': p.vx *= 0.5; break;
>>>>>>> REPLACE
<<<<<<< SEARCH
function pushStale(p, move) {
=======
const SLEEP_BASE = 90, SLEEP_PER_PCT = 1.0, SLEEP_MASH = 3;   // M1-HIT-04a: sleep length and mash (estimate, GDD deviations)
function sleepFrames(pct) { return Math.round(SLEEP_BASE + SLEEP_PER_PCT * pct); }
function pushStale(p, move) {
>>>>>>> REPLACE
<<<<<<< SEARCH
  // Crouch cancel: crouching takes 2/3 knockback; weak hits can't lift you off the ground.
=======
  if (opts.effect === 'sleep' && victim.onGround && kb <= 80) {   // M1-HIT-04a: a grounded, non-tumble sleep hit: no launch
    if (!(victim.action && victim.action.type === 'asleep')) startAction(victim, 'asleep', { dur: sleepFrames(victim.hp) });   // never re-slept
    victim.vx = 0; victim.vy = 0; victim.kbVx = 0; victim.kbVy = 0; victim.hitstun = 0; victim.tumble = false; victim.lastKB = kb;
    victim.hitstop = hitlagFrames(dmg); attacker.hitstop = Math.max(attacker.hitstop, hitlagFrames(dmg));
    emit('particles', victim.x, victim.y - 30, 6, 0);
    return;
  }
  // Crouch cancel: crouching takes 2/3 knockback; weak hits can't lift you off the ground.
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (a.type === 'knockdown' && a.t >= 10) {
=======
  } else if (a.type === 'asleep') {   // M1-HIT-04a: mashing wakes sooner (the same inputs as a grab struggle)
    if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge) a.t += SLEEP_MASH;
  } else if (a.type === 'knockdown' && a.t >= 10) {
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'shieldbreak': {
=======
    case 'asleep': return { arms: A(-15, 5, -25, 10), stance: { near: 8, far: -8 }, drop: 10, tilt: 14 * p.facing + Math.sin(t * 0.05) * 3 };   // M1-HIT-04a: slumped, slow breathing sway
    case 'shieldbreak': {
>>>>>>> REPLACE
