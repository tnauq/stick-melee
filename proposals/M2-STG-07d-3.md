PROPOSAL: M2-STG-07d
Lane: Lucas | After: none
Why: ROADMAP M2-STG-07 "every 25 s the cars change order". Side cars move by stepPlatforms (x0 + ax * sin(2*pi*mf/period + phase)), platforms[0] fixed. Previous phase-flip only reversed drift, never swapped order. Need pure function of matchFrames that swaps slots.
Change: Add swap: 1500 to the motion of the two side cars in STAGES.traintop (src/data/stages.js). Add pure function swapX(q, mf) next to stepPlatforms: if !q.motion.swap return q.x0; else P = q.motion.swap, c = mf % P, m = platforms[0]; k = Math.floor(mf / P) + (c >= P - 60 ? 1 : 0); onLeft = (q.x0 < m.x) === (k % 2 === 0); slot = onLeft ? m.x - 60 - q.w : m.x + m.w + 60; off = c >= P - 120 && c < P - 60 ? (c - (P - 120)) / 60 : c >= P - 60 ? (P - c) / 60 : 0; return slot + (onLeft ? -1 : 1) * 1500 * off. In stepPlatforms motion line change nx = q.x0 + q.motion.ax * s to nx = swapX(q, matchFrames) + q.motion.ax * s. Add telegraph q.warn = c >= P - 180 && c < P - 120 ? P - 120 - c : 0 in the loop for swap bodies.
Data: estimate, period 1500 = 25s at 60fps. Expected x (drift included): mf 0: left 230, right 1070; 1380: 210.73 / 1089.27; 1439: -1255.11 / 2555.11; 1440: 2560.05 / -1320.05; 1500: 1070 / 170; 2999: 204.83 / 1095.17. platforms[0] never moves.
Pitfall: 60-unit gap uses the car's OWN width for the left slot (360 car at 170 not 230); restore() mid-slide must give same x (pure in matchFrames, no stored state but q.warn). Do not drop hangers early.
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

# CI CHECK 2026-12-23T06:29:19-06:00 OK (2 anchors unique, M2-STG-07d is TODO)
