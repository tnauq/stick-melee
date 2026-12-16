ITEM: M2-ENG-03a
CHANGELOG:
- added projectiles array, spawnProjectile, stepProjectiles (M2-ENG-03a container)
- stepProjectiles called in simStep after players, before hit pass
- cleared on restartMatch
- temporary square render in owner's color
- TODO: M2-ENG-03a: projectile container exists
- Deviation: none
<<<<<<< SEARCH
function queueHit(attacker, victim, ...rest) { hitEvents.push({ attacker, victim, rest }); }
=======
function queueHit(attacker, victim, ...rest) { hitEvents.push({ attacker, victim, rest }); }
let projectiles = [];   // M2-ENG-03a (exact name): live projectiles (sim state)
const PROJ_MAX = 32;   // M2-ENG-03a (exact): cap on live projectiles (ROADMAP M2-ENG-03)
function spawnProjectile(owner, o) {   // M2-ENG-03a (exact name): o = { x, y, vx, vy, g, life, r, dmg, bkb, kbg, angle }; null when PROJ_MAX are live
  if (projectiles.length >= PROJ_MAX) return null;
  const q = { owner: owner.id, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, life: o.life || 60, r: o.r || 6, dmg: o.dmg || 0, bkb: o.bkb || 0, kbg: o.kbg == null ? 100 : o.kbg, angle: o.angle == null ? 361 : o.angle };
  projectiles.push(q); return q;
}
function stepProjectiles() {   // M2-ENG-03a (exact name): gravity, move, age; removed at life 0 or past a blast line
  const bz = blastZone();
  projectiles = projectiles.filter(q => { q.vy += q.g; q.x += q.vx; q.y += q.vy; q.life--; return q.life > 0 && q.x > bz.left && q.x < bz.right && q.y > bz.top && q.y < bz.bottom; });
}
>>>>>>> REPLACE
<<<<<<< SEARCH
  players.forEach(p => {   // M1-EDGE-12: one hit pass after every player has stepped (owner decision 32a)
=======
  stepProjectiles();   // M2-ENG-03a: after every player has stepped, before the hit pass
  players.forEach(p => {   // M1-EDGE-12: one hit pass after every player has stepped (owner decision 32a)
>>>>>>> REPLACE
<<<<<<< SEARCH
  matchFrames = 0;
=======
  matchFrames = 0; projectiles = [];   // M2-ENG-03a
>>>>>>> REPLACE
<<<<<<< SEARCH
  drawEffects();
=======
  drawEffects();
  projectiles.forEach(q => { const o = players[q.owner]; ctx.fillStyle = o ? o.color : '#fff'; ctx.fillRect(q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); });   // M2-ENG-03a: temporary art (a square of the owner's colour)
>>>>>>> REPLACE
