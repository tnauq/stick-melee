ITEM: M1-HIT-04d
CHANGELOG:
- Added bury hit effect: stuck in floor, mashable, hit frees (estimate buryFrames = 40 + 0.8*% )
- TODO: section 208 M1-HIT-04d: buryFrames 40/120; 41 and 120 buried updates without moving even with vx/kbVx set; mashing <0.6x; normal or second bury hit frees; own pose; guard airborne/tumble = normal hit
- Deviation: none
<<<<<<< SEARCH
  respawn:     { dur: 300 },
=======
  respawn:     { dur: 300 },
  buried:      { dur: 40 },                // M1-HIT-04d: stuck in the floor; startAction passes dur = buryFrames(victim %) (estimate, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'respawn': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; p.invincible = RESPAWN_INVINCIBLE; skipPhysics = true; break;   // M1-HIT-08: frozen on the platform; a CPU leaves after 20 frames (estimate)
=======
    case 'buried': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; skipPhysics = true; break;   // M1-HIT-04d: no movement at all
    case 'respawn': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; p.invincible = RESPAWN_INVINCIBLE; skipPhysics = true; break;   // M1-HIT-08: frozen on the platform; a CPU leaves after 20 frames (estimate)
>>>>>>> REPLACE
<<<<<<< SEARCH
function sleepFrames(pct) { return Math.round(SLEEP_BASE + SLEEP_PER_PCT * pct); }
=======
function sleepFrames(pct) { return Math.round(SLEEP_BASE + SLEEP_PER_PCT * pct); }
const BURY_BASE = 40, BURY_PER_PCT = 0.8;   // M1-HIT-04d (estimate, GDD deviations); mashing uses SLEEP_MASH
function buryFrames(pct) { return Math.round(BURY_BASE + BURY_PER_PCT * pct); }
>>>>>>> REPLACE
<<<<<<< SEARCH
  // Crouch cancel: crouching takes 2/3 knockback; weak hits can't lift you off the ground.
=======
  if (opts.effect === 'bury' && victim.onGround && kb <= 80 && !(victim.action && (victim.action.type === 'buried' || victim.action.type === 'grabbed'))) {   // M1-HIT-04d: a buried victim is freed instead (normal hit)
    startAction(victim, 'buried', { dur: buryFrames(victim.hp) });
    victim.vx = 0; victim.vy = 0; victim.kbVx = 0; victim.kbVy = 0; victim.hitstun = 0; victim.tumble = false; victim.lastKB = kb;
    victim.hitstop = hitlagFrames(dmg); attacker.hitstop = Math.max(attacker.hitstop, hitlagFrames(dmg));
    emit('particles', victim.x, victim.y + 30, 8, 0);
    return;
  }
  // Crouch cancel: crouching takes 2/3 knockback; weak hits can't lift you off the ground.
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (a.type === 'knockdown' && a.t >= 10) {
=======
  } else if (a.type === 'buried') {   // M1-HIT-04d: mashing digs out sooner
    if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge) a.t += SLEEP_MASH;
  } else if (a.type === 'knockdown' && a.t >= 10) {
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'shieldbreak': {
=======
    case 'buried': return { arms: A(150, 30, 130, 40), stance: { near: 4, far: -4 }, drop: 28, tilt: Math.sin(t * 0.5) * 5 };   // M1-HIT-04d: sunk to the waist, arms up, wriggling
    case 'shieldbreak': {
>>>>>>> REPLACE
