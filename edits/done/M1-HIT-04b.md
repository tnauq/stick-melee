ITEM: M1-HIT-04b
CHANGELOG:
- Added 'stunned' action (dur 40 base), stunFrames(round(40 + 0.6*%)), applyHit stun block (works airborne, zeros vx/kbVx/kbVy but not vy so falls, no re-stun, shared mash with sleep, particles + return)
- stepAction halves vx for stunned like asleep; actionInput shares mash branch; actionPose adds arms-up twitch pose distinct from asleep
- TODO: section 204's two M1-HIT-04b: TODO lines (stunFrames 40/100; 41 and 100 stunned updates; airborne lands by end; own pose)
- Deviation: none
<<<<<<< SEARCH
  asleep:      { dur: 90 },                // M1-HIT-04a: sleep; startAction passes dur = sleepFrames(victim %) (estimate, GDD deviations)              // M1-HIT-08: respawn platform, max 300 frames (estimate); invincible, not intangible
=======
  asleep:      { dur: 90 },                // M1-HIT-04a: sleep; startAction passes dur = sleepFrames(victim %) (estimate, GDD deviations)              // M1-HIT-08: respawn platform, max 300 frames (estimate); invincible, not intangible
  stunned:     { dur: 40 },                // M1-HIT-04b: paralysis; startAction passes dur = stunFrames(victim %) (estimate, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'spotdodge': case 'tech': case 'getup': case 'release': case 'knockdown': case 'asleep': p.vx *= 0.5; break;
=======
    case 'spotdodge': case 'tech': case 'getup': case 'release': case 'knockdown': case 'asleep': case 'stunned': p.vx *= 0.5; break;
>>>>>>> REPLACE
<<<<<<< SEARCH
function sleepFrames(pct) { return Math.round(SLEEP_BASE + SLEEP_PER_PCT * pct); }
function pushStale(p, move) {
=======
function sleepFrames(pct) { return Math.round(SLEEP_BASE + SLEEP_PER_PCT * pct); }
const STUN_BASE = 40, STUN_PER_PCT = 0.6;   // M1-HIT-04b (estimate, GDD deviations)
function stunFrames(pct) { return Math.round(STUN_BASE + STUN_PER_PCT * pct); }
function pushStale(p, move) {
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (opts.effect === 'sleep' && victim.onGround && kb <= 80) {   // M1-HIT-04a: a grounded, non-tumble sleep hit: no launch
=======
  if (opts.effect === 'stun' && kb <= 80) {   // M1-HIT-04b: paralysis works airborne (no vy=0 so falls); never re-stunned
    if (!(victim.action && victim.action.type === 'stunned')) startAction(victim, 'stunned', { dur: stunFrames(victim.hp) });
    victim.vx = 0; victim.kbVx = 0; victim.kbVy = 0; victim.hitstun = 0; victim.tumble = false; victim.lastKB = kb;
    victim.hitstop = hitlagFrames(dmg); attacker.hitstop = Math.max(attacker.hitstop, hitlagFrames(dmg));
    emit('particles', victim.x, victim.y - 30, 6, 0);
    return;
  }
  if (opts.effect === 'sleep' && victim.onGround && kb <= 80) {   // M1-HIT-04a: a grounded, non-tumble sleep hit: no launch
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (a.type === 'asleep') {   // M1-HIT-04a: mashing wakes sooner (the same inputs as a grab struggle)
=======
  } else if (a.type === 'asleep' || a.type === 'stunned') {   // M1-HIT-04a/b: mashing wakes sooner (the same inputs as a grab struggle)
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'asleep': return { arms: A(-15, 5, -25, 10), stance: { near: 8, far: -8 }, drop: 10, tilt: 14 * p.facing + Math.sin(t * 0.05) * 3 };   // M1-HIT-04a: slumped, slow breathing sway
=======
    case 'stunned': return { arms: A(160, 20, 150, 25), stance: { near: 10, far: -10 }, drop: 2, tilt: Math.sin(t * 0.9) * 4 };   // M1-HIT-04b: arms up, fast twitch
    case 'asleep': return { arms: A(-15, 5, -25, 10), stance: { near: 8, far: -8 }, drop: 10, tilt: 14 * p.facing + Math.sin(t * 0.05) * 3 };   // M1-HIT-04a: slumped, slow breathing sway
>>>>>>> REPLACE
