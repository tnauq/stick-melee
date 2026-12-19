PROPOSAL: M2-STG-08c
Lane: Harper | After: none
Why: stages currently assume a single main solid body via platforms[0]; multi-body stages (Train Top, Arena Shift rock) cannot have independent walls, ledges, ceilings.
Change: add support for S.bodies array of {dx, dy, w, depth, ledges} that become additional main:true platforms with their own ledges/walls/ceiling. Update getPlatforms, simStep ledge loop, stageView/camera to handle multiple mains. Keep platforms[0] as primary for back-compat.
Data: estimate from existing single-body logic; ledges as arrays of {x, y} relative.
Pitfall: do not break existing stages that use platforms[0]; test both single and multi.
Done when: a test stage with two solid bodies: player walking into second wall stops; can grab its ledge; camera accounts for both.
Edit sites: getPlatforms (index-01), simStep ledge (index-11), stageView (index-01). No overlap with open items.
<<<<<<< ANCHOR view/index-01.txt
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield;
  const form = stageForm();
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-11.txt
  for (const plat of platforms) if (plat.main) {
    for (const L of (plat.ledges || [])) {
>>>>>>> ANCHOR
