PROPOSAL: M1-HIT-04c
Lane: Harper | After: M1-HIT-04a
Why: applyHit with effect 'freeze' leaves no state today. Twins need ice-block frozen action that slides with KB, breaks on hit, timer from % + mash.
Change: add frozen action to ACTIONS, freezeFrames function, applyHit branch for effect freeze (grounded, kb<=80), mash in actionInput, pose in actionPose, slide in stepAction. Constants estimate: BASE 120, PER_PCT 0.8, MASH 2.
Data: estimate, GDD deviations, based on SmashWiki Sleep/Freeze.
Pitfall: no re-freeze, airborne is normal, reuse mash inputs.
Done when: freezeFrames tests, slide, mash, wake on hit, pose.
Edit sites: index-07 ACTIONS/stepAction, index-05 applyHit, index-08 actionInput, index-04 actionPose. After 04a.
<<<<<<< ANCHOR view/index-07.txt
  respawn:     { dur: 300 },
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-05.txt
function pushStale(p, move) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-04.txt
    case 'shieldbreak': {
>>>>>>> ANCHOR

# CI CHECK 2026-12-11T17:16:34-06:00 OK (3 anchors unique, M1-HIT-04c is TODO)
# REVIEWED 2026-12-11T17:50:00-06:00 -> item 5 (rewritten: 6 SEARCH/REPLACE blocks; freeze applied after the normal launch so the block slides with kbVx / kbVy, no hitstun / DI / ASDI; any hit breaks it; timer 60 + 0.5 x % instead of 120 + 0.8 x %; mash SLEEP_MASH; TODO tests section 205)
