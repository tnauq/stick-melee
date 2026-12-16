ITEM: M2-STG-00b
CHANGELOG:
- Added spawns arrays to STAGES for battlefield and fd; resetPositions and respawn use per-stage spawns/respawns (default RESPAWN_POINTS)
- TODO: M2-STG-00b: spawns arrays; battlefield 656 / 944, fd 620 / 980 at match start; a test stage's spawns and respawns used; fd respawns at centre - 70
- Deviation: none
<<<<<<< SEARCH
const STAGES = { battlefield: { name: 'Proving Grounds', blast: [-224, 224, 200, -108.8], main: { w: 720 }, plats: [{ dx: 72, dy: 118, w: 187.2 }, { dx: 460.8, dy: 118, w: 187.2 }, { dx: 266.4, dy: 236, w: 187.2 }] }, fd: { name: 'Last Stand', blast: [-246, 246, 188, -140], main: { w: 900 }, plats: [] } };   // M2-STG-01 names; M2-STG-00a: main.w = main stage width, plats = soft platforms { dx from the main stage's left edge, dy above its top, w }
=======
const STAGES = { battlefield: { name: 'Proving Grounds', blast: [-224, 224, 200, -108.8], main: { w: 720 }, spawns: [-144, 144, -72, 72], plats: [{ dx: 72, dy: 118, w: 187.2 }, { dx: 460.8, dy: 118, w: 187.2 }, { dx: 266.4, dy: 236, w: 187.2 }] }, fd: { name: 'Last Stand', blast: [-246, 246, 188, -140], main: { w: 900 }, spawns: [-180, 180, -90, 90], plats: [] } };   // M2-STG-01 names; M2-STG-00a: main.w = main stage width, plats = soft platforms { dx from the main stage's left edge, dy above its top, w } M2-STG-00b: spawns offsets from centre
>>>>>>> REPLACE
<<<<<<< SEARCH
  players[0].x = main.x + main.w * 0.3;
  players[0].y = main.y - 40;
  players[1].x = main.x + main.w * 0.7;
  players[1].y = main.y - 40;
=======
  const SP = (STAGES[currentStage] || STAGES.battlefield).spawns || [-0.2 * main.w, 0.2 * main.w], cx = main.x + main.w / 2;   // M2-STG-00b: spawn x offsets from the main stage's centre, by slot
  players.forEach((p, i) => { p.x = cx + SP[i % SP.length]; p.y = main.y - 40; });
>>>>>>> REPLACE
<<<<<<< SEARCH
  const main = platforms[0], cx = main.x + main.w / 2, n = RESPAWN_POINTS.length, i0 = p.id % n;
=======
  const main = platforms[0], cx = main.x + main.w / 2, RP = (STAGES[currentStage] || {}).respawns || RESPAWN_POINTS, n = RP.length, i0 = p.id % n;   // M2-STG-00b: per-stage respawn points (default RESPAWN_POINTS)
>>>>>>> REPLACE
<<<<<<< SEARCH
  while (k < n && taken.some(x => Math.abs(x - (cx + RESPAWN_POINTS[(i0 + k) % n])) < 40)) k++;
=======
  while (k < n && taken.some(x => Math.abs(x - (cx + RP[(i0 + k) % n])) < 40)) k++;
>>>>>>> REPLACE
<<<<<<< SEARCH
  p.x = cx + RESPAWN_POINTS[(i0 + (k % n)) % n];   // all 4 taken: the slot's own point (platforms may overlap)
=======
  p.x = cx + RP[(i0 + (k % n)) % n];   // all 4 taken: the slot's own point (platforms may overlap)
>>>>>>> REPLACE
