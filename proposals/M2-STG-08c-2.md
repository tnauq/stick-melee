PROPOSAL: M2-STG-08c
Lane: Harper | After: none
Why: stages currently assume a single main solid body via platforms[0] or plat.main. Multiple solid bodies (e.g. Train Top walls, Arena Shift rock) cannot be added without breaking ledge, wall, and camera code. Missing: support for S.bodies array of solid bodies each with own ledges/walls/ceiling.
Change: Extend getPlatforms / stage data to accept bodies: [{dx, dy, w, depth, ledges}]. Update simStep ledge loop, wall checks, and stageView to iterate all main:true bodies. Keep platforms[0] as primary for compatibility.
Data: estimate from existing STAGE_DEPTH=130, ledges [true,true]. Source: current stage definitions in index-01.
Pitfall: breaking existing single-body stages; ensure all main bodies get proper blast and collision. Do not assume platforms[0] is always the only solid.
Done when: a test stage with two solid bodies allows walking into the second wall (stops), grabbing its ledge, and camera includes both.
Edit sites: getPlatforms (index-01), simStep ledge/wall (index-11), render platforms (index-12). No overlap with open items.
<<<<<<< ANCHOR view/index-01.txt
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, out = [], m = S.main || { w: 720 };
  out.push({ x: (WORLD_W - m.w) / 2, y: 520, w: m.w, h: 30, depth: STAGE_DEPTH, main: true, ledges: m.ledges || [false, false], slope: m.slope || 0 });
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-11.txt
    if (p.y > bz.bottom || p.y < bz.top || p.x < bz.left || p.x > bz.right) {
      koEffects(p);
>>>>>>> ANCHOR
