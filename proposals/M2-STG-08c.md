PROPOSAL: M2-STG-08c
Lane: Harper | After: none
Why: getPlatforms and simStep assume platforms[0] is the only solid body (const main = platforms[0]; main.ledges, walls, ceiling). A second solid body cannot exist with its own ledges/walls.
Change: Extend STAGES to allow bodies: [{ dx, dy, w, depth, ledges: [bool, bool] }] after the main. In getPlatforms, build extra solid platforms with main: true from S.bodies. In simStep ledge loop and wall/ceiling checks, iterate all main: true platforms instead of only [0]. Camera / stageView unchanged for now.
Data: estimate (original design; Melee stages have one main body).
Pitfall: do not break existing stages that have only platforms[0] as main; ledge grab must still work on the first body; walls of second body must stop players.
Done when: a test stage with two solid bodies: player walks into second wall and stops; can grab its ledge; existing stages and tests (slopes, items, projectiles) pass.
Edit sites: getPlatforms (index-01), simStep ground/ledge/wall checks (index-11 or 10), no overlap with current REVIEW items (items, DET, SAVE).
<<<<<<< ANCHOR view/index-01.txt
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, out = [], form = currentStage === 'arena' ? arenaForm(matchFrames) : null;
  const main = { x: (WORLD_W - (S.main.w || 720)) / 2, y: 520, w: S.main.w || 720, h: 30, main: true, ledges: S.main.ledges || [true, true] };
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-11.txt
  const main = platforms[0];
  // ledge hang detection
  for (const p of players) {
>>>>>>> ANCHOR