PROPOSAL: M2-STG-07d-3
Lane: Lucas | After: none
Why: ROADMAP M2-STG-07 every 25s the cars change order. Previous phase-add only reversed drift, cars never swapped slots. Need pure function of matchFrames that slides them offscreen, swaps sides, slides in.
Change: Add swap: 1500 to the motion of the two side car bodies in STAGES.traintop (src/data/stages.js). New pure function swapX(q, mf) next to stepPlatforms: if !q.motion.swap return q.x0; else P = q.motion.swap, c = mf % P, m = platforms[0], k = Math.floor(mf / P) + (c >= P - 60 ? 1 : 0); onLeft = (q.x0 < m.x) === (k % 2 === 0); slot = onLeft ? m.x - 60 - q.w : m.x + m.w + 60; off = c >= P - 120 && c < P - 60 ? (c - (P - 120)) / 60 : c >= P - 60 ? (P - c) / 60 : 0; return slot + (onLeft ? -1 : 1) * 1500 * off. In stepPlatforms motion line change nx = q.x0 + q.motion.ax * s to nx = swapX(q, matchFrames) + q.motion.ax * s. Add q.warn = c >= P - 180 && c < P - 120 ? P - 120 - c : 0 for telegraph (60..1 during 1320..1379).
Data: estimate, Big Blue-like; measured at 31b0448 (main x 590 w 420; left x0 230 w 300 phase 0; right x0 1070 w 360 phase PI). Expected x (with drift): mf0 left 230 right 1070; 1380: 210.73/1089.27; 1439: -1255.11/2555.11; 1440: 2560.05/-1320.05; 1500: 1070/170; 2999: 204.83/1095.17. platforms[0] fixed.
Pitfall: 60-unit gap uses own width for left slot (360 car at 170 not 230); restore() mid-slide same x (pure, no stored state except q.warn); riders carried by existing lines even past blast (hazard).
Done when: side car x at 0/1380/1440/1500/2999 match; telegraph >0 >=60f; no NaN; riders stay.
Edit sites: src/data/stages.js STAGES.traintop, stepPlatforms in view/index-12.txt. No overlap with open items.
<<<<<<< ANCHOR view/src-data-stages-01.txt
STAGES.traintop = { name: 'Train Top', blast: [-224, 224, 200, -108.8], main: { w: 420 }, spawns: [-120, 120, -60, 60], bodies: [{ dx: -360, dy: 0, w: 300, motion: { ax: 40, ay: 0, period: 1500, phase: 0 } }, { dx: 480, dy: 0, w: 360, motion: { ax: 40, ay: 0, period: 1500, phase: Math.PI } }, { dx: -1600, dy: -230, w: 3600, ledges: [false, false], track: 20 }], camera: { x: 150, y: 230, w: 1300, h: 731.25 } };   // M2-STG-07a: original hazard stage (Big Blue-like): the middle car is the main body (spawns, respawn, blast zones, CPU), two more cars as solid bodies, 60-unit gaps (estimate, GDD deviations); the track is part b M2-STG-07b: the track body (x -1010..2590, top 842) moves every player standing on it 20 left per update; the camera shows it
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-12.txt
function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
  if ((STAGES[currentStage] || {}).cycle && arenaForm(matchFrames) !== stageForm) { platforms = getPlatforms(); players.forEach(p => { p.onPlat = -1; }); }   // M2-STG-05c: a form change rebuilds the platform list; the ground check then drops anyone whose platform is gone
  platforms.forEach((q, i) => {
>>>>>>> ANCHOR
