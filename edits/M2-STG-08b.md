ITEM: M2-STG-08b
CHANGELOG:
- Added surfaceY(s, x) helper so projectiles and items land on sloped surfaces at the correct height
- TODO: M2-STG-08b: projectiles and items rest at surfaceY on slopes
- Deviation: none
<<<<<<< SEARCH
const SLOPE_SNAP = 8;   // M2-STG-08a (exact): a grounded player follows a sloped platform down by up to 8 units per update
=======
function surfaceY(s, x) { return s.slope ? s.y + Math.max(0, Math.min(s.w, x - s.x)) * s.slope : s.y; }   // M2-STG-08b (exact name): a surface's height at x (flat: s.y)
const SLOPE_SNAP = 8;   // M2-STG-08a (exact): a grounded player follows a sloped platform down by up to 8 units per update
>>>>>>> REPLACE
<<<<<<< SEARCH
  const top = plat.slope ? plat.y + Math.max(0, Math.min(plat.w, p.x - plat.x)) * plat.slope : plat.y, top0 = plat.slope ? plat.y + Math.max(0, Math.min(plat.w, p.prevX - plat.x)) * plat.slope : plat.y;   // M2-STG-08a: the surface under the player after / before the move (flat: plat.y)
=======
  const top = surfaceY(plat, p.x), top0 = surfaceY(plat, p.prevX);
>>>>>>> REPLACE
<<<<<<< SEARCH
    const above = py + q.r <= s.y && q.y + q.r > s.y;   // crossed the top surface this update
=======
    const sy = surfaceY(s, q.x), above = py + q.r <= sy && q.y + q.r > sy;   // crossed the top surface this update (M2-STG-08b: at x)
>>>>>>> REPLACE
<<<<<<< SEARCH
    q.y = s.y - q.r; if (q.ground === 'stop') { q.vx = 0; q.vy = 0; q.rest = true; } else q.vy = -q.vy * PROJ_BOUNCE;
=======
    q.y = sy - q.r; if (q.ground === 'stop') { q.vx = 0; q.vy = 0; q.rest = true; } else q.vy = -q.vy * PROJ_BOUNCE;
>>>>>>> REPLACE
<<<<<<< SEARCH
    for (const s of platforms) if (it.x > s.x && it.x < s.x + s.w && py + r <= s.y + 0.01 && it.y + r >= s.y) { it.y = s.y - r; it.vx = 0; it.vy = 0; it.state = 'ground'; break; }
=======
    for (const s of platforms) if (it.x > s.x && it.x < s.x + s.w && py + r <= surfaceY(s, it.x) + 0.01 && it.y + r >= surfaceY(s, it.x)) { it.y = surfaceY(s, it.x) - r; it.vx = 0; it.vy = 0; it.state = 'ground'; break; }
>>>>>>> REPLACE
