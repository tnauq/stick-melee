PROPOSAL: M2-STG-07d
Lane: Lucas | After: none
Why: ROADMAP M2-STG-07 "every 25 s the cars change order". Side cars already move by stepPlatforms motion (x0 + ax * sin(2*pi*mf/period + phase)), platforms[0] fixed. Need pure function of matchFrames that swaps their positions every 1500 updates, combining with existing motion.
Change: Add motion.swap: true to the two side car bodies in STAGES.traintop. In stepPlatforms, for q.motion.swap, compute cycle = Math.floor(matchFrames / 1500), swapPhase = (cycle % 2) * Math.PI, effectivePhase = (q.motion.phase || 0) + swapPhase; then s = Math.sin(2 * Math.PI * matchFrames / q.motion.period + effectivePhase). Keep existing rider/ledge/projectile carry. Add telegraph: q.warn = (matchFrames % 1500) > 1440 ? (1500 - (matchFrames % 1500)) : 0; renderer can read q.warn >=60 for flash (M3-ART-07).
Data: estimate, period 1500 = 25s at 60fps. x at mf=0: left ~ x0-0 (phase0), right x0+0 (phase PI); at 1380 still near start of cycle; at 1440 approaching swap; at 1500 swapped phases; at 2999 same as 1499. Riders carried by existing dx line; ledge hangers by existing if on main (side cars not main? adjust if needed).
Pitfall: do not break existing motion formula; swap must be pure in the same line; do not drop hangers early; telegraph field on the platform object.
Done when: side car x at mf 0/1380/1440/1500/2999 match the swapped pure function; riders stay on during motion and across swap if still on; telegraph >0 for >=60f before swap; no NaN.
Edit sites: STAGES in src/data/stages.js, stepPlatforms in index.html (view/index-12.txt). No overlap with open items.
<<<<<<< ANCHOR view/src-data-stages-01.txt
STAGES.traintop = { name: 'Train Top', blast: [-224, 224, 200, -108.8], main: { w: 420 }, spawns: [-120, 120, -60, 60], bodies: [{ dx: -360, dy: 0, w: 300, motion: { ax: 40, ay: 0, period: 1500, phase: 0 } }, { dx: 480, dy: 0, w: 360, motion: { ax: 40, ay: 0, period: 1500, phase: Math.PI } }, { dx: -1600, dy: -230, w: 3600, ledges: [false, false], track: 20 }], camera: { x: 150, y: 230, w: 1300, h: 731.25 } };   // M2-STG-07a: original hazard stage (Big Blue-like): the middle car is the main body (spawns, respawn, blast zones, CPU), two more cars as solid bodies, 60-unit gaps (estimate, GDD deviations); the track is part b M2-STG-07b: the track body (x -1010..2590, top 842) moves every player standing on it 20 left per update; the camera shows it
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-12.txt
function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
  if ((STAGES[currentStage] || {}).cycle && arenaForm(matchFrames) !== stageForm) { platforms = getPlatforms(); players.forEach(p => { p.onPlat = -1; }); }   // M2-STG-05c: a form change rebuilds the platform list; the ground check then drops anyone whose platform is gone
  platforms.forEach((q, i) => {
>>>>>>> ANCHOR

# CI CHECK 2026-12-23T01:24:05-06:00 OK (2 anchors unique, M2-STG-07d is TODO)
