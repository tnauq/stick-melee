PROPOSAL: M2-STG-08a
Lane: Harper | After: none
Why: platforms are flat; simStep ground check (crossedTop, feet vs plat.y) never gains height on an incline. Missing slopes for M2-STG-08 (slopes / several solid bodies).
Change: stage data gains optional slopes: e.g. main.slopes = [{x0, x1, dy0, dy1}] or polyline. getPlatforms emits slope segments. In simStep platforms.forEach, if plat.slope, compute surface y = plat.y + (plat.slope.dy0 + (plat.slope.dy1 - plat.slope.dy0) * ((p.x - plat.x) / plat.w)); land if feet cross that y. Walking up 20deg slope snaps y up each update.
Data: 20 degree = estimate (rise/run = tan(20°)≈0.364); height gain ≈ walkSpeed * 0.364 per update. Source: Melee Yoshi's Story has slopes (SmashWiki stage geometry), numbers estimate from visual.
Pitfall: keep flat logic for non-slope plats; do not change soft platforms or main solid body; avoid floating point stuck on slope edges.
Done when: test with one 20deg slope: player walking right has y decrease (gain height) by expected ~0.36*spd; existing KO table section 19, fuzz 242/251/252/271, stage sections 290-292/302 keep passing.
Edit sites: getPlatforms (index-01), simStep ground forEach (index-10). No overlap with open items.
<<<<<<< ANCHOR view/index-10.txt
      const crossedTop = tvy >= 0 && p.prevY + 40 <= plat.y + 0.01 && feet > plat.y && p.x > plat.x - 4 && p.x < plat.x + plat.w + 4;
      // Main stage is solid on all sides
      if (plat.main && !crossedTop) {
=======
<<<<<<< ANCHOR view/index-01.txt
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main.w;   // M2-STG-00a: geometry from the stage data, no stage-name branches
  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;
=======
