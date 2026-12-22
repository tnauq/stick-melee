PROPOSAL: M2-STG-07d
Lane: Benjamin | After: M2-STG-07c
Why: After 07c the side cars drift with motion { ax:40, period:1500 } but never reorder. ROADMAP M2-STG-07 requires the back car to move forward every 25 s (1500 frames). platforms[0] (middle) must stay fixed for spawns/blast/CPU. Currently bodies[0] and bodies[1] stay on their sides.
Change: In getPlatforms (or a new helper stepCarOrder), compute side-car x as a pure function of matchFrames. For the last 120 frames of every 1500: left car (bodies[0]) slides left by its w, right car slides right by its w; then they reappear on the opposite side. Telegraph: flash for 60 frames before the slide (set a flash flag on the platform object). Riders: keep relative offset while on car; release ledge if car leaves screen (p.ledgeBody = null if abs(p.x - car.x) > car.w/2 + 50). Middle car unchanged.
Data: period 1500 frames = 25 s at 60 fps (estimate from ROADMAP). Slide duration 120 frames (estimate, long enough to clear width ~300-360). Telegraph 60 frames from M3-ART-07.
Pitfall: Moving platforms[0] breaks spawns and blast zones. Do not alter the main platform x. Keep motion on the side bodies only.
Done when: At matchFrames = 1380 the left car x is base-300, right is base+300; at 1500 both have swapped (left now on right side); a rider's x - car.x is constant during the slide; a ledge-hanger is released when the car's x leaves the screen. platforms[0].x constant.
Edit sites: getPlatforms in index.html (view/index-02.txt) and possibly stepPlatforms (index-11). Does not overlap open items (07b/07c already applied, 05d is rock).
<<<<<<< ANCHOR view/src-data-stages-01.txt
STAGES.traintop = { name: 'Train Top', blast: [-224, 224, 200, -108.8], main: { w: 420 }, spawns: [-120, 120, -60, 60], bodies: [{ dx: -360, dy: 0, w: 300, motion: { ax: 40, ay: 0, period: 1500, phase: 0 } }, { dx: 480, dy: 0, w: 360, motion: { ax: 40, ay: 0, period: 1500, phase: Math.PI } }, { dx: -1600, dy: -230, w: 3600, ledges: [false, false], track: 20 }], camera: { x: 150, y: 230, w: 1300, h: 731.25 } };
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-02.txt
function getPlatforms() {
  const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main.w;   // M2-STG-00a: geometry from the stage data, no stage-name branches
  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;
  const form = S.cycle ? arenaForm(matchFrames) : 'base'; stageForm = form;   // M2-STG-05c: only the current form's platforms
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }].concat((S.bodies || []).map(b => ({ x: mainX + b.dx, y: mainY - b.dy, w: b.w, h: 18, main: true, soft: false, depth: b.depth || STAGE_DEPTH, ledges: b.ledges || [true, true], track: b.track || 0, motion: b.motion || null, x0: mainX + b.dx, y0: mainY - b.dy })))   // M2-STG-08c: S.bodies [{ dx, dy, w, depth, ledges }] = more solid bodies, offsets like plats
>>>>>>> ANCHOR

# CI CHECK 2026-12-22T11:24:35-06:00 OK (2 anchors unique, M2-STG-07d is TODO)
