PROPOSAL: M2-STG-00b
Lane: Harper | After: M2-STG-00a
Why: resetPositions hard-codes spawns at main.w * 0.3 / 0.7 from main.x; respawn uses global RESPAWN_POINTS [-70, 70, -25, 25] from stage centre. Stages need per-stage spawns and respawns so future stages can differ (e.g. different widths or layouts).
Change: Add to each STAGES entry (battlefield, fd at least): spawns: [dx0, dx1] (offsets from main stage centre, defaulting to current 0.3/0.7 * w), and respawns: array of 4 offsets replacing RESPAWN_POINTS. In resetPositions, use (stage.spawns || [main.w*0.3, main.w*0.7])[id] + main.x. In respawn, use (currentStage.respawns || RESPAWN_POINTS). Battlefield/fd values unchanged from today.
Data: estimate; current hard-coded values kept exactly for bf/fd so existing tests pass. Melee stages have unique spawn points (SmashWiki stage pages).
Pitfall: Do not change the actual numbers for existing stages; keep the global RESPAWN_POINTS as fallback. Do not touch other stages yet.
Done when: resetPositions places players at the stage's spawns (or current if absent); respawn uses stage.respawns or the global; fuzz with a dummy stage that has different points places correctly; existing stage tests unchanged.
Edit sites: resetPositions (index-02), respawn (index-09). No overlap with open items 51/59-62.
<<<<<<< ANCHOR view/index-02.txt
function resetPositions() {
  platforms = getPlatforms();
  const main = platforms[0];
  players[0].x = main.x + main.w * 0.3;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
const RESPAWN_POINTS = [-70, 70, -25, 25];   // M1-EDGE-18: respawn x offsets from the main-stage centre (estimate; Melee stages have 4)
function respawn(p) {
  const main = platforms[0], cx = main.x + main.w / 2, n = RESPAWN_POINTS.length, i0 = p.id % n;
>>>>>>> ANCHOR

# CI CHECK 2026-12-15T23:47:14-06:00 OK (2 anchors unique, M2-STG-00b is TODO)
