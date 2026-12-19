PROPOSAL: M2-STG-08c
Lane: Harper | After: none
Why: simStep's ledge snap and getPlatforms hard-code platforms[0] / main as the single solid body. Stages with multiple solid bodies (Train Top, Arena Shift rock) cannot have independent ledges/walls/ceilings. platforms[0] is always treated as the only grabbable main.
Change: Extend stage data with optional S.bodies: [{dx, dy, w, depth, ledges: [bool, bool]}]. In getPlatforms, after the main platform, push additional main:true platforms from S.bodies. In simStep ledge loop, iterate all platforms with main:true instead of only platforms[0]; use each body's own x/w/ledges for snap. Camera/stageView stay on the primary main. No change to soft platforms or existing single-body stages.
Data: estimate (GDD stages multi-body); Melee multi-platform stages have independent ledges (SmashWiki Battlefield etc.).
Pitfall: breaking existing single-main stages by requiring bodies; forgetting to update only the ledge loop while leaving platforms[0] elsewhere; overlapping SEARCH texts with open items.
Done when: a test stage with two solid bodies (second has ledges); player walking into second wall stops; can grab its ledge; primary main still works; sections for existing stages pass.
Edit sites: getPlatforms (index-01.txt), simStep ledge block (index-11.txt). No overlap with open Benjamin/Lucas items (item constants, mulberry32, stages.js module).
<<<<<<< ANCHOR view/index-11.txt
    const main = platforms[0];
    const snapRangeX = 28;
    const snapRangeY = 36;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-11.txt
      if (main.ledges && !main.ledges[side < 0 ? 0 : 1]) continue;   // M2-STG-00d: no ledge on this side
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }]   // M2-STG-00d: [left, right] grabbable
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
  const m = platforms[0];
>>>>>>> ANCHOR
