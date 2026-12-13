PROPOSAL: M1-ART-01a
Lane: Harper | After: none
Why: section 76 samples every ACTIONS key (75 states, 0 shared poses) but does not sample non-action movement timers: turn (p.turnT > 0), pivot (p.pivotT > 0), moonwalk (p.moonT > 0), initial dash vs run (dashT > 0 && !running), waveland landing slide. Those may share idle/run poses.
Change: first measure which of those reach distinct 11-joint poses; for any within 3 units of another state's pose, add a dedicated ARM_POSES / GROUND_STANCE entry (estimate lean angles) and select it in armTarget/legTarget by the timer field. Keep section 76 green.
Data: estimate, from existing ARM_POSES.idle/run and Stick Arena lean styles (no Melee pose sheet found).
Pitfall: do not alter existing ACTIONS poses; only add for the unsampled timers after confirming they share a pose.
Done when: a test reaches each unsampled state (set turnT/pivotT/moonT or dashT) and reports unique joint angles (or lists the shared ones that received a new pose); section 76 still 0 shared.
Edit sites: armTarget, legTarget, ARM_POSES, GROUND_STANCE (view/index-02.txt, index-03.txt); no overlap with open CPU/pad items.
<<<<<<< ANCHOR view/index-02.txt
  teeter:  { near: [150, 40],                far: [-130, 40] },
};
// Attacks: wind-up held through startup, strike on active frames, then ease back.
const ATTACK_ARMS = {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-02.txt
  if (p.teeter && p.onGround) return pose(ARM_POSES.teeter);
  if (!p.onGround) {
    if (p.helpless) return pose(ARM_POSES.helpless);
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-03.txt
function legTarget(p) {
  if (p.action && p.action.type === 'slide') return pose(GROUND_STANCE.slide);
  if (p.teeter && p.onGround) return pose(GROUND_STANCE.teeter);
>>>>>>> ANCHOR
