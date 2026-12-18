PROPOSAL: M2-STG-08c
Lane: Harper | After: M2-STG-08a (slopes on soft platforms)
Why: section 314 and current code assume platforms[0] is the only solid body (const main = platforms[0]; ledge loop uses main.x / main.y / main.ledges; wreckingBall uses platforms[0]; camera / stageView may too). Train Top (M2-STG-07) needs solid cars with their own ledges/walls/ceiling. No data format yet for multiple solid bodies.
Change: add optional S.bodies array in stage data, e.g. [{ dx, dy, w, depth, ledges: [true, true] }], built into platforms after the main stage in getPlatforms (each with main: true). Update ledge grab loop to scan all platforms where plat.main, not only [0]. Walls/ceiling already general in the forEach (if (plat.main && !crossedTop)). Test: stage with two solid bodies; player walks into second wall and stops; can grab its ledge.
Data: estimate from existing main stage geometry (WORLD_W, mainW etc.). No Melee reference found for multi-body stages beyond hazards.
Pitfall: do not break existing stages (battlefield, FD etc. have only one main); ledgeSide and snap must use the correct body's edge; wreckingBall hardcodes platforms[0] -- leave or update carefully.
Done when: a test stage with two solid bodies lets a player stand, hit walls of both, grab either ledge, and a 1000-update fuzz stays finite. Existing sections 19, 242, 251, 252, 271, 290-292, 302, 307 keep passing.
Edit sites: getPlatforms (index-01), simStep ledge loop and wall code (index-10), possibly wreckingBall (index-10). No overlap with open items 103-107.
<<<<<<< ANCHOR view/index-10.txt
    const main = platforms[0];
    const snapRangeX = 28;
    const snapRangeY = 36;
    for (const side of [-1, 1]) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-10.txt
      if (plat.main && !crossedTop) {
        const bot = plat.y + (plat.depth || plat.h), L = plat.x - BODY_HALF_W, R = plat.x + plat.w + BODY_HALF_W;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main || 900;
  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;
>>>>>>> ANCHOR
