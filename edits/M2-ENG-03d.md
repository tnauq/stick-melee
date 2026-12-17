ITEM: M2-ENG-03d
CHANGELOG:
- projectiles gain ground property (default 'destroy')
- added PROJ_BOUNCE constant and projGround function for stage contact handling
- stepProjectiles filter now calls projGround after move
- TODO: M2-ENG-03d: TODO line passes (default gone by update 40, never alive below y 606; 'stop' rests at 606 with vx = vy = 0; 'bounce' turns at 606 with vy = -0.7 x incoming; the side hit alive on update 6, gone on 7; y 800 passes under; soft platform: 'stop' rests at 488, default falls through)
- Deviation: none
<<<<<<< SEARCH
function spawnProjectile(owner, o) {   // M2-ENG-03a (exact name): o = { x, y, vx, vy, g, life, r, dmg, bkb, kbg, angle }; null when PROJ_MAX are live
  if (projectiles.length >= PROJ_MAX) return null;
  const q = { owner: owner.id, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, life: o.life || 60, r: o.r || 6, dmg: o.dmg || 0, bkb: o.bkb || 0, kbg: o.kbg == null ? 100 : o.kbg, angle: o.angle == null ? 361 : o.angle };
  projectiles.push(q); return q;
=======
function spawnProjectile(owner, o) {   // M2-ENG-03a (exact name): o = { x, y, vx, vy, g, life, r, dmg, bkb, kbg, angle }; null when PROJ_MAX are live
  if (projectiles.length >= PROJ_MAX) return null;
  const q = { owner: owner.id, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, life: o.life || 60, r: o.r || 6, dmg: o.dmg || 0, bkb: o.bkb || 0, kbg: o.kbg == null ? 100 : o.kbg, angle: o.angle == null ? 361 : o.angle, ground: o.ground || 'destroy' };
  projectiles.push(q); return q;
>>>>>>> REPLACE
<<<<<<< SEARCH
function stepProjectiles() {   // M2-ENG-03a (exact name): gravity, move, age; removed at life 0 or past a blast line
=======
const PROJ_BOUNCE = 0.7;   // M2-ENG-03d (exact): a 'bounce' projectile keeps 70 % of its fall speed (estimate, GDD deviations)
function projGround(q, py) {   // M2-ENG-03d (exact name): stage contact after the move (py = y before it); false = destroyed
  for (const s of platforms) {
    if (q.x + q.r <= s.x || q.x - q.r >= s.x + s.w) continue;
    const above = py + q.r <= s.y && q.y + q.r > s.y;   // crossed the top surface this update
    if (s.soft) { if (!above || q.ground === 'destroy') continue; }   // soft platforms catch only 'stop' / 'bounce', from above
    else if (!above) { if (q.y + q.r > s.y && q.y - q.r < s.y + s.depth) return false; continue; }   // the main body's side or underside
    if (q.ground === 'destroy') return false;
    q.y = s.y - q.r; if (q.ground === 'stop') { q.vx = 0; q.vy = 0; } else q.vy = -q.vy * PROJ_BOUNCE;
  }
  return true;
}
function stepProjectiles() {   // M2-ENG-03a (exact name): gravity, move, age; removed at life 0 or past a blast line
>>>>>>> REPLACE
<<<<<<< SEARCH
  const bz = blastZone();
  projectiles = projectiles.filter(q => { q.vy += q.g; q.x += q.vx; q.y += q.vy; q.life--; return q.life > 0 && q.x > bz.left && q.x < bz.right && q.y > bz.top && q.y < bz.bottom; });
=======
  const bz = blastZone();
  projectiles = projectiles.filter(q => { const py = q.y; q.vy += q.g; q.x += q.vx; q.y += q.vy; q.life--; return q.life > 0 && q.x > bz.left && q.x < bz.right && q.y > bz.top && q.y < bz.bottom && projGround(q, py); });
>>>>>>> REPLACE
