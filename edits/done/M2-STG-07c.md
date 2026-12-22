ITEM: M2-STG-07c
CHANGELOG:
- Added motion to Train Top side car bodies and carried ledge-hangers with moving solid bodies
- TODO: M2-STG-07c: Train Top's side cars drift; solid bodies can move (section 407)
- Deviation: none
FILE: src/data/stages.js
<<<<<<< SEARCH
STAGES.traintop = { name: 'Train Top', blast: [-224, 224, 200, -108.8], main: { w: 420 }, spawns: [-120, 120, -60, 60], bodies: [{ dx: -360, dy: 0, w: 300 }, { dx: 480, dy: 0, w: 360 }, { dx: -1600, dy: -230, w: 3600, ledges: [false, false], track: 20 }], camera: { x: 150, y: 230, w: 1300, h: 731.25 } };   // M2-STG-07a: original hazard stage (Big Blue-like): the middle car is the main body (spawns, respawn, blast zones, CPU), two more cars as solid bodies, 60-unit gaps (estimate, GDD deviations); the track is part b M2-STG-07b: the track body (x -1010..2590, top 842) moves every player standing on it 20 left per update; the camera shows it
=======
STAGES.traintop = { name: 'Train Top', blast: [-224, 224, 200, -108.8], main: { w: 420 }, spawns: [-120, 120, -60, 60], bodies: [{ dx: -360, dy: 0, w: 300, motion: { ax: 40, ay: 0, period: 1500, phase: 0 } }, { dx: 480, dy: 0, w: 360, motion: { ax: 40, ay: 0, period: 1500, phase: Math.PI } }, { dx: -1600, dy: -230, w: 3600, ledges: [false, false], track: 20 }], camera: { x: 150, y: 230, w: 1300, h: 731.25 } };   // M2-STG-07a: original hazard stage (Big Blue-like): the middle car is the main body (spawns, respawn, blast zones, CPU), two more cars as solid bodies, 60-unit gaps (estimate, GDD deviations); the track is part b M2-STG-07b: the track body (x -1010..2590, top 842) moves every player standing on it 20 left per update; the camera shows it
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }].concat((S.bodies || []).map(b => ({ x: mainX + b.dx, y: mainY - b.dy, w: b.w, h: 18, main: true, soft: false, depth: b.depth || STAGE_DEPTH, ledges: b.ledges || [true, true], track: b.track || 0 })))   // M2-STG-08c: S.bodies [{ dx, dy, w, depth, ledges }] = more solid bodies, offsets like plats
=======
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }].concat((S.bodies || []).map(b => ({ x: mainX + b.dx, y: mainY - b.dy, w: b.w, h: 18, main: true, soft: false, depth: b.depth || STAGE_DEPTH, ledges: b.ledges || [true, true], track: b.track || 0, motion: b.motion || null, x0: mainX + b.dx, y0: mainY - b.dy })))   // M2-STG-08c: S.bodies [{ dx, dy, w, depth, ledges }] = more solid bodies, offsets like plats
>>>>>>> REPLACE
<<<<<<< SEARCH
    players.forEach(p => { if (p.onGround && p.onPlat === i) { p.x += dx; p.y += dy; } });
=======
    players.forEach(p => { if (p.onGround && p.onPlat === i) { p.x += dx; p.y += dy; } });
    players.forEach(p => { if (p.ledge && q.main && (p.ledgeBody || 0) === i) { p.x += dx; p.y += dy; } });   // M2-STG-07c: a player hanging on a moving solid body's ledge moves with it
>>>>>>> REPLACE
