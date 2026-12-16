ITEM: M2-ENG-03b
CHANGELOG:
- Added projHitter and projectileHits so projectiles queue hits via stand-in attacker (no hitlag/push on owner)
- Called projectileHits before applying hitEvents
- TODO: M2-ENG-03b: projectile hits queued, blocked by shields, no owner hitlag
- Deviation: none
<<<<<<< SEARCH
  projectiles = projectiles.filter(q => { q.vy += q.g; q.x += q.vx; q.y += q.vy; q.life--; return q.life > 0 && q.x > bz.left && q.x < bz.right && q.y > bz.top && q.y < bz.bottom; });
}
=======
  projectiles = projectiles.filter(q => { q.vy += q.g; q.x += q.vx; q.y += q.vy; q.life--; return q.life > 0 && q.x > bz.left && q.x < bz.right && q.y > bz.top && q.y < bz.bottom; });
}
function projHitter(q) {   // M2-ENG-03b (exact name): stand-in attacker of a projectile hit (owner's id / stats; the projectile's place and direction); hitlag and pushback land on it, not on the owner
  const o = players[q.owner];
  return { id: q.owner, x: q.x, y: q.y, facing: Math.sign(q.vx) || (o ? o.facing : 1), hitstop: 0, onGround: false, attackType: null, attackFrame: 0, action: null, stats: o ? o.stats : null, staleQueue: [], fighter: o ? o.fighter : null, color: o ? o.color : '#fff' };
}
function projectileHits() {   // M2-ENG-03b (exact name): each projectile hits the first other player its circle touches, then is destroyed
  projectiles = projectiles.filter(q => {
    for (const op of players) {
      if (op.id === q.owner || op.stocks <= 0 || isIntangible(op) || (op.action && op.action.type === 'grabbed')) continue;
      if (!circleHitsCapsule(q.x, q.y, q.r, hurtCapsule(op))) continue;
      queueHit(projHitter(q), op, q.dmg, q.bkb, q.angle, q.kbg);
      return false;
    }
    return true;
  });
}
>>>>>>> REPLACE
<<<<<<< SEARCH
  for (const e of hitEvents.splice(0)) applyHit(e.attacker, e.victim, ...e.rest);   // M1-ATK-10: every hit of this update lands, whatever the slot order
=======
  projectileHits();   // M2-ENG-03b: after the players' hits are queued, before they are applied
  for (const e of hitEvents.splice(0)) applyHit(e.attacker, e.victim, ...e.rest);   // M1-ATK-10: every hit of this update lands, whatever the slot order
>>>>>>> REPLACE
