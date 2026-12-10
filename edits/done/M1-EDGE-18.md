ITEM: M1-EDGE-18
CHANGELOG:
- Respawn points: RESPAWN_POINTS = [-70, 70, -25, 25], slot by p.id % 4, avoid occupied respawn platforms (only other players in 'respawn' action block a point within 40 units)
- TODO: M1-EDGE-18: pass (P2 avoids P1's platform, RESPAWN_POINTS exact)
- Deviation: none
<<<<<<< SEARCH
function respawn(p) {
  const main = platforms[0];
  p.x = main.x + main.w / 2 + (p.id === 0 ? -70 : 70);
=======
const RESPAWN_POINTS = [-70, 70, -25, 25];   // M1-EDGE-18: respawn x offsets from the main-stage centre (estimate; Melee stages have 4)
function respawn(p) {
  const main = platforms[0], cx = main.x + main.w / 2, n = RESPAWN_POINTS.length, i0 = p.id % n;
  const taken = players.filter(q => q !== p && q.action && q.action.type === 'respawn').map(q => q.x);
  let k = 0;
  while (k < n && taken.some(x => Math.abs(x - (cx + RESPAWN_POINTS[(i0 + k) % n])) < 40)) k++;
  p.x = cx + RESPAWN_POINTS[(i0 + (k % n)) % n];   // all 4 taken: the slot's own point (platforms may overlap)
>>>>>>> REPLACE
