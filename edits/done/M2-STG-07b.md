ITEM: M2-STG-07b
CHANGELOG:
- Added track body to Train Top stage (dx -1600, dy -230, w 3600, track 20) and camera view
- getPlatforms maps track speed from body data
- stepPlatforms carries grounded players on track left by track speed
- TODO: M2-STG-07b: platforms[3] = [-1010, 842, 3600, main, not soft, ledges [false, false], track 20]; camera {150, 230, 1300, 731.25}; landed on the track (onPlat 3); 100 left in 5 grounded updates; a stock lost within 90 updates of a drop at x 800; car and airborne guards; 1200-update level 9 CPU match finite
- Deviation: none
FILE: src/data/stages.js
<<<<<<< SEARCH
STAGES.traintop = { name: 'Train Top', blast: [-224, 224, 200, -108.8], main: { w: 420 }, spawns: [-120, 120, -60, 60], bodies: [{ dx: -360, dy: 0, w: 300 }, { dx: 480, dy: 0, w: 360 }] };   // M2-STG-07a: original hazard stage (Big Blue-like): the middle car is the main body (spawns, respawn, blast zones, CPU), two more cars as solid bodies, 60-unit gaps (estimate, GDD deviations); the track is part b
=======
STAGES.traintop = { name: 'Train Top', blast: [-224, 224, 200, -108.8], main: { w: 420 }, spawns: [-120, 120, -60, 60], bodies: [{ dx: -360, dy: 0, w: 300 }, { dx: 480, dy: 0, w: 360 }, { dx: -1600, dy: -230, w: 3600, ledges: [false, false], track: 20 }], camera: { x: 150, y: 230, w: 1300, h: 731.25 } };   // M2-STG-07a: original hazard stage (Big Blue-like): the middle car is the main body (spawns, respawn, blast zones, CPU), two more cars as solid bodies, 60-unit gaps (estimate, GDD deviations); the track is part b M2-STG-07b: the track body (x -1010..2590, top 842) moves every player standing on it 20 left per update; the camera shows it
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
    .concat((S.plats || []).filter(q => !q.form || q.form === form).map(q => ({ x: mainX + q.dx, y: mainY - q.dy, w: q.w, h: 12, soft: true, slope: q.slope || 0, motion: q.motion || null, x0: mainX + q.dx, y0: mainY - q.dy })));   // M2-STG-00c: motion { ax, ay, period } around (x0, y0)
}
let platforms = getPlatforms();
=======
    .concat((S.plats || []).filter(q => !q.form || q.form === form).map(q => ({ x: mainX + q.dx, y: mainY - q.dy, w: q.w, h: 12, soft: true, slope: q.slope || 0, motion: q.motion || null, x0: mainX + q.dx, y0: mainY - q.dy })));   // M2-STG-00c: motion { ax, ay, period } around (x0, y0)
}
let platforms = getPlatforms();
>>>>>>> REPLACE
<<<<<<< SEARCH
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }].concat((S.bodies || []).map(b => ({ x: mainX + b.dx, y: mainY - b.dy, w: b.w, h: 18, main: true, soft: false, depth: b.depth || STAGE_DEPTH, ledges: b.ledges || [true, true] })))   // M2-STG-08c: S.bodies [{ dx, dy, w, depth, ledges }] = more solid bodies, offsets like plats
=======
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }].concat((S.bodies || []).map(b => ({ x: mainX + b.dx, y: mainY - b.dy, w: b.w, h: 18, main: true, soft: false, depth: b.depth || STAGE_DEPTH, ledges: b.ledges || [true, true], track: b.track || 0 })))   // M2-STG-08c: S.bodies [{ dx, dy, w, depth, ledges }] = more solid bodies, offsets like plats
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (!q.motion) return;
    const s = Math.sin(2 * Math.PI * matchFrames / q.motion.period + (q.motion.phase || 0)), nx = q.x0 + q.motion.ax * s, ny = q.y0 + q.motion.ay * s, dx = nx - q.x, dy = ny - q.y;
=======
    if (q.track) players.forEach(p => { if (p.onGround && p.onPlat === i && p.stocks > 0) p.x -= q.track; });   // M2-STG-07b (exact key): a track body carries the players standing on it to the left
    if (!q.motion) return;
    const s = Math.sin(2 * Math.PI * matchFrames / q.motion.period + (q.motion.phase || 0)), nx = q.x0 + q.motion.ax * s, ny = q.y0 + q.motion.ay * s, dx = nx - q.x, dy = ny - q.y;
>>>>>>> REPLACE
