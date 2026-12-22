PROPOSAL: M2-STG-07c
Lane: Benjamin | After: M2-STG-07b
Why: After M2-STG-07a/b, Train Top cars are static. ROADMAP M2-STG-07: cars change order every 25s (1500 updates). Solid bodies lack motion key, stepPlatforms only carries on soft motion, ledgeBody becomes stale on reorder.
Change: Add motion: { reorder: 1500 } to car bodies. In stepPlatforms, for solid bodies with reorder, cycle their dx based on matchFrames / 1500, carry grounded players on them, and if p.ledgeBody points to a reordered body, update p.x or release ledge.
Data: 1500 updates estimate (25s at 60fps).
Pitfall: Do not move the main body (platforms[0]). Release ledge if body index changes so p.ledgeBody stays valid. Keep track body (if present) fixed.
Done when: Cars swap order every 1500 matchFrames. Player standing on a car is carried. Player on ledge of moving car either follows or is released cleanly. 2000 random updates stay finite. Stage sections pass.
Edit sites: src/data/stages.js (traintop line), stepPlatforms in index.html (view/index-11.txt).
<<<<<<< ANCHOR view/src-data-stages-01.txt
STAGES.traintop = { name: 'Train Top', blast: [-224, 224, 200, -108.8], main: { w: 420 }, spawns: [-120, 120, -60, 60], bodies: [{ dx: -360, dy: 0, w: 300 }, { dx: 480, dy: 0, w: 360 }] };   // M2-STG-07a: original hazard stage (Big Blue-like): the middle car is the main body (spawns, respawn, blast zones, CPU), two more cars as solid bodies, 60-unit gaps (estimate, GDD deviations); the track is part b
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-11.txt
function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
  if ((STAGES[currentStage] || {}).cycle && arenaForm(matchFrames) !== stageForm) { platforms = getPlatforms(); players.forEach(p => { p.onPlat = -1; }); }   // M2-STG-05c: a form change rebuilds the platform list; the ground check then drops anyone whose platform is gone
>>>>>>> ANCHOR

# CI CHECK 2026-12-22T08:29:20-06:00 OK (2 anchors unique, M2-STG-07c is TODO)
# REVIEWED 2026-12-22T08:55-06:00 -> item 234 (Benjamin, After M2-STG-07b) (rewritten: blocks and numbers added; part c = the side cars drift with motion { ax 40, period 1500 } and ledge-hangers ride along; the order change itself is part d, since platforms[0] must not move)
