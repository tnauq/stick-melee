PROPOSAL: M2-STG-08c
Lane: Harper | After: none
Why: getPlatforms always returns exactly one solid body (platforms[0] with main: true from S.main); blastZone, ledge grab, wall/ceiling collision, spawn and respawn all hard-code platforms[0] or const main = platforms[0]. Stages cannot have several solid bodies with their own ledges, walls and ceilings (needed for Train Top cars, Big Blue style).
Change: Extend STAGES so main can be S.bodies: array of { dx, dy, w, depth, ledges }. getPlatforms builds one solid body per entry (main: true, soft: false). Update blastZone to use the first or a marked primary body. Loop ledge grab / wall checks over all platforms.filter(q => q.main). Keep single-body stages working by treating S.main as bodies: [S.main].
Data: estimate; existing battlefield/fd keep one body so current tests and spawns unchanged. Melee stages have unique geometry (SmashWiki stage pages).
Pitfall: do not break the existing single-body path or soft platforms; ledges only on solid bodies that list them; do not invent function names.
Done when: a stage with two solid bodies (one with ledges [true,false]) lets a player grab only the listed side, walls stop on both bodies, blastZone stays finite, and battlefield still has one main body. Section for multi-body platforms passes.
Edit sites: getPlatforms / blastZone (index-01), ledge / wall code (index-09). No overlap with open M2-ENG-01w (status constants) or M2-ENG-01r (item constants).
<<<<<<< ANCHOR view/index-01.txt
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main.w;   // M2-STG-00a: geometry from the stage data, no stage-name branches
  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;
  const form = S.cycle ? arenaForm(matchFrames) : 'base'; stageForm = form;   // M2-STG-05c: only the current form's platforms
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
function blastZone() {
  const m = platforms[0];
  const cx = m.x + m.w / 2;
  const b = STAGES[currentStage].blast;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
    const main = platforms[0];
    const snapRangeX = 28;
    const snapRangeY = 36;
    for (const side of [-1, 1]) {
>>>>>>> ANCHOR

# CI CHECK 2026-12-21T10:33:08-06:00 OK (3 anchors unique, M2-STG-08c is TODO)
# REVIEWED 2026-12-21T14:34-06:00 -> Backlog 216 [READY] (rewritten: 7 blocks, bodies appended after platforms[0], p.ledgeBody, ledgeSide / ledge jump / getup / edge-hog per body, which the draft missed; roll stop + wall-tech jump split off as Backlog 217 M2-STG-08e; tests sections 366 / 367)
