ITEM: M2-ENG-03f
CHANGELOG:
- Added projectileClashes(): active melee hitboxes cancel enemy projectiles within CLANK_RANGE (attacker unaffected)
- Called projectileClashes() in simStep after projectileClanks and before projectileHits
- TODO: M2-ENG-03f: dmg 7 and 18 vs ftilt 9 destroyed on first active update with clank effect, P1 0%, no rebound; dmg 19 survives; own and clanks:false survive; nair air clashes
- Deviation: none
<<<<<<< SEARCH
function projHitter(q) {   // M2-ENG-03b (exact name): stand-in attacker of a projectile hit (owner's id / stats; the projectile's place and direction); hitlag and pushback land on it, not on the owner
=======
function projectileClashes() {   // M2-ENG-03f (exact name): an active melee hitbox cancels another player's projectile within CLANK_RANGE; the attacker is not affected
  projectiles = projectiles.filter(q => {
    if (!q.clanks) return true;
    for (const op of players) {
      if (op.id === q.owner || op.stocks <= 0 || op.hitstop > 0 || !op.attackType) continue;
      const boxes = activeHitboxes(op), defs = attacks[op.attackType].hitboxes || [];
      for (let k = 0; k < boxes.length; k++) {
        const data = atkData(op, defs[k]); if (data.grab) continue;
        if (Math.hypot(q.x - boxes[k].x, q.y - boxes[k].y) < q.r + boxes[k].r && q.dmg <= (data.dmg || 0) + CLANK_RANGE) { emit('fx', 'clank', q.x, q.y); emit('sfx', 'block'); return false; }
      }
    }
    return true;
  });
}
function projHitter(q) {   // M2-ENG-03b (exact name): stand-in attacker of a projectile hit (owner's id / stats; the projectile's place and direction); hitlag and pushback land on it, not on the owner
>>>>>>> REPLACE
<<<<<<< SEARCH
  projectileHits();   // M2-ENG-03b: after the players' hits are queued, before they are applied
=======
  projectileClashes();   // M2-ENG-03f: projectile vs melee hitboxes, after projectile vs projectile
  projectileHits();   // M2-ENG-03b: after the players' hits are queued, before they are applied
>>>>>>> REPLACE
