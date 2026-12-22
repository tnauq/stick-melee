PROPOSAL: M2-STG-05d
Lane: Benjamin | After: none
Why: Arena Shift rock form needs a solid rock body (ROADMAP M2-STG-05). getPlatforms filters by form, but no solid body for rock; a player holding a form-gated ledge is not released when the form ends (stepPlatforms rebuilds platforms, p.ledgeBody points at another).
Change: Add a solid body gated by form: 'rock' to STAGES.arena.bodies (or equivalent). In stepPlatforms, after rebuild on form change, if a player has p.ledge and the old ledgeBody no longer matches a grabbable edge of the new platforms, clear p.ledge / p.ledgeBody. Solid bodies already stop like main walls (from prior 08c).
Data: estimate from Melee Pokemon Stadium rock form walls (SmashWiki stage geometry, scaled ~5.26 like other Arena forms); body w ~200, dx from main left.
Pitfall: Do not release ledge on every form change if the body index is stable; only when the specific edge disappears. Do not make the rock body the main.
Done when: rock form has a solid body that walls players; a player hanging on the rock body's ledge is released within 2 frames of the form ending; other forms unaffected; existing stage tests pass.
Edit sites: src/data/stages.js (add body), stepPlatforms in index.html (ledge release on rebuild). No overlap with open items.
<<<<<<< ANCHOR view/src-data-stages-01.txt
STAGES.arena.cycle = { base: 3600, form: 1800, warn: 180, forms: ['fire', 'grass', 'rock', 'water'] };   // M2-STG-05b: transformation clock (estimate, GDD deviations)
STAGES.traintop = { name: 'Train Top', blast: [-224, 224, 200, -108.8], main: { w: 420 }, spawns: [-120, 120, -60, 60], bodies: [{ dx: -360, dy: 0, w: 300 }, { dx: 480, dy: 0, w: 360 }] };   // M2-STG-07a: original hazard stage (Big Blue-like): the middle car is the main body (spawns, respawn, blast zones, CPU), two more cars as solid bodies, 60-unit gaps (estimate, GDD deviations); the track is part b
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-11.txt
function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
  if ((STAGES[currentStage] || {}).cycle && arenaForm(matchFrames) !== stageForm) { platforms = getPlatforms(); players.forEach(p => { p.onPlat = -1; }); }   // M2-STG-05c: a form change rebuilds the platform list; the ground check then drops anyone whose platform is gone
>>>>>>> ANCHOR

# CI CHECK 2026-12-22T08:29:20-06:00 OK (2 anchors unique, M2-STG-05d is TODO)
# REVIEWED 2026-12-22T08:55-06:00 -> Backlog 235 [READY] (rewritten: blocks and numbers added; rock { dx 120, dy 90, w 140, depth 90, ledges [false, false], form 'rock' }, getPlatforms filters bodies by form; ledge release dropped: the rock has no ledges)
