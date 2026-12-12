PROPOSAL: M1-ART-01a
Lane: Harper | After: none
Why: section 76 pose-distinctness samples every ACTIONS key, but non-action states (runbrake, runturn, moonwalk, waveland/slide, teeter has arms but legs may share) still share the idle/run pose or have none; bodyPose and legTarget fall through to idle for those.
Change: add dedicated ARM_POSES and GROUND_STANCE (or AIR) entries for runbrake (lean back, arms back), runturn (twist, arms opposite), moonwalk (backward lean, arms forward), slide (low, arms out). One pose per state, joint angles estimate from Stick Arena lean styles. Update armTarget and legTarget to select them by state or action.type.
Data: estimate, derived from existing ARM_POSES.idle/teeter and Stick Arena stick-figure leans (no exact Melee pose data found).
Pitfall: do not change existing action poses or the poseViewer list without updating POSE_VIEW_LIST; keep section 76 passing for ACTIONS.
Done when: every ACTIONS key and the listed non-action states have a unique arm+leg pose (section 76 extended or new check: no shared pose strings); visual distinctness on screen.
Edit sites: armTarget, legTarget, ARM_POSES, GROUND_STANCE in view/index-02.txt and index-03.txt; does not overlap CPU items in REVIEW.md.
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

# CI CHECK 2026-12-12T16:16:58-06:00 OK (2 anchors unique, M1-ART-01a is TODO)
# REJECTED 2026-12-12T16:34-06:00 by reviewer
Wrong at its core: runbrake, runturn and slide are ACTIONS keys, and section 76 (M0-TEST-02 / M0-ART-01) already samples them with 75 states and 0 shared poses at 048518d, so the "missing" poses exist. Teeter has its own pose too (section M1-MOV-06). A redraft must start from measurement: list the states section 76 does NOT sample (turn `p.turnT`, pivot `p.pivotT`, moonwalk `p.moonT`, initial dash vs run, waveland landing slide), say how the test reaches each one (keys / fields), and only then give poses (joint angles) to the ones whose 11 joints are within 3 units of another state's.
