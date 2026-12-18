PROPOSAL: M2-STG-08c
Lane: Harper | After: M2-STG-08a
Why: simStep's ledge loop, respawn, wrecking ball and several other places hardcode platforms[0] as the only solid main body (const main = platforms[0]; edgeX from main.x / main.w; main.ledges). A second main:true body (e.g. Train Top cars) would be ignored for ledges, respawns and hazards.
Change: Introduce a list of main bodies (platforms.filter(q => q.main)). Update the ledge grab loop to iterate over every main body, using its own ledges array. Respawn points relative to the primary main (platforms[0] still preferred for single-body stages). Camera / stageView already uses stage bounds; no change needed there. Document the remaining platforms[0] assumptions for later parts.
Data: estimate; Melee stages like Yoshi's Story have multiple solid bodies with independent ledges.
Pitfall: breaking the single-body stages (BF, FD) by not keeping platforms[0] as the fallback primary; ledge grab must still use the correct side and not double-grab.
Done when: a test stage with two main:true platforms allows ledge hangs on both left and right edges of each; existing single-body stages keep their ledge behaviour; sections 19, 242, 251, 252, 271 still pass.
Edit sites: simStep ledge loop (index-10), respawn (index-09), wreckingBall (index-10). No overlap with open items 104-107.
<<<<<<< ANCHOR view/index-10.txt
    const main = platforms[0];
    const snapRangeX = 28;
    const snapRangeY = 36;
    for (const side of [-1, 1]) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
  const main = platforms[0], cx = main.x + main.w / 2, RP = (STAGES[currentStage] || {}).respawns || RESPAWN_POINTS, n = RP.length, i0 = p.id % n;   // M2-STG-00b: per-stage respawn points (default RESPAWN_POINTS)
>>>>>>> ANCHOR
