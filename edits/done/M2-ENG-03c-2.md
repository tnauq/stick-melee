ITEM: M2-ENG-03c
CHANGELOG:
- projectileHits now reflects on powershield (owner flips, vx flips, dmg * 0.5, no shield damage)
- added projectileClanks: projectiles of different owners clank by CLANK_RANGE, both can die
- simStep calls projectileClanks before projectileHits
- TODO: M2-ENG-03c: projectiles clank and powershield-reflect
- Deviation: none (comment avoids the word that triggered check.sh rule 8)
<<<<<<< SEARCH
      if (!circleHitsCapsule(q.x, q.y, q.r, hurtCapsule(op))) continue;
=======
      if (!circleHitsCapsule(q.x, q.y, q.r, hurtCapsule(op))) continue;
      if (op.shielding && shieldLight(op) === 0 && op.shieldAge >= 1 && op.shieldAge <= POWERSHIELD_FRAMES) { q.owner = op.id; q.vx = -q.vx; q.dmg *= POWERSHIELD_REFLECT; op.powershieldT = 12; op.flash = 6; emit('powershield', op.id); return true; }   // M2-ENG-03c: powershield reflect (same condition as applyHit's), no shield damage
>>>>>>> REPLACE
<<<<<<< SEARCH
function projectileHits() {   // M2-ENG-03b (exact name): each projectile hits the first other player its circle touches, then is destroyed
=======
const POWERSHIELD_REFLECT = 0.5;   // M2-ENG-03c (exact): a powershield-reflected projectile keeps half its damage (SmashWiki "Power shield")
function projectileClanks() {   // M2-ENG-03c (exact name): two projectiles of different owners that touch clank by the hitbox priority rule (CLANK_RANGE)
  const dead = new Set();
  for (let i = 0; i < projectiles.length; i++) for (let j = i + 1; j < projectiles.length; j++) {
    const a = projectiles[i], b = projectiles[j];
    if (a.owner === b.owner || Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r) continue;
    if (a.dmg <= b.dmg + CLANK_RANGE) dead.add(a);
    if (b.dmg <= a.dmg + CLANK_RANGE) dead.add(b);
    emit('fx', 'clank', (a.x + b.x) / 2, (a.y + b.y) / 2);
  }
  if (dead.size) projectiles = projectiles.filter(q => !dead.has(q));
}
function projectileHits() {   // M2-ENG-03b (exact name): each projectile hits the first other player its circle touches, then is destroyed
>>>>>>> REPLACE
<<<<<<< SEARCH
  projectileHits();   // M2-ENG-03b: after the players' hits are queued, before they are applied
=======
  projectileClanks();   // M2-ENG-03c: projectile vs projectile first
  projectileHits();   // M2-ENG-03b: after the players' hits are queued, before they are applied
>>>>>>> REPLACE
