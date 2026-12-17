ITEM: M2-ENG-03e
CHANGELOG:
- Added clanks, reflectable, pierce flags and hit array to projectiles in spawnProjectile
- Projectile clanks skip if either has clanks false
- Powershield reflect only if reflectable
- Pierce projectiles track hit players and continue after hitting
- TODO: M2-ENG-03e: projectile flags pierce/clanks/reflectable with correct defaults and behavior
- Deviation: none
<<<<<<< SEARCH
  const q = { owner: owner.id, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, life: o.life || 60, r: o.r || 6, dmg: o.dmg || 0, bkb: o.bkb || 0, kbg: o.kbg == null ? 100 : o.kbg, angle: o.angle == null ? 361 : o.angle, ground: o.ground || 'destroy' };
=======
  const q = { owner: owner.id, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, life: o.life || 60, r: o.r || 6, dmg: o.dmg || 0, bkb: o.bkb || 0, kbg: o.kbg == null ? 100 : o.kbg, angle: o.angle == null ? 361 : o.angle, ground: o.ground || 'destroy', clanks: o.clanks !== false, reflectable: o.reflectable !== false, pierce: !!o.pierce, hit: [] };
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (a.owner === b.owner || Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r) continue;
=======
    if (a.owner === b.owner || !a.clanks || !b.clanks || Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r) continue;
>>>>>>> REPLACE
<<<<<<< SEARCH
      if (op.shielding && shieldLight(op) === 0 && op.shieldAge >= 1 && op.shieldAge <= POWERSHIELD_FRAMES) { q.owner = op.id; q.vx = -q.vx; q.dmg *= POWERSHIELD_REFLECT; op.powershieldT = 12; op.flash = 6; emit('powershield', op.id); return true; }   // M2-ENG-03c: powershield reflect (same condition as applyHit's), no shield damage
=======
      if (q.reflectable && op.shielding && shieldLight(op) === 0 && op.shieldAge >= 1 && op.shieldAge <= POWERSHIELD_FRAMES) { q.owner = op.id; q.vx = -q.vx; q.dmg *= POWERSHIELD_REFLECT; op.powershieldT = 12; op.flash = 6; emit('powershield', op.id); return true; }   // M2-ENG-03c: powershield reflect (same condition as applyHit's), no shield damage
>>>>>>> REPLACE
<<<<<<< SEARCH
      if (op.id === q.owner || op.stocks <= 0 || isIntangible(op) || (op.action && op.action.type === 'grabbed')) continue;
=======
      if (op.id === q.owner || q.hit.includes(op.id) || op.stocks <= 0 || isIntangible(op) || (op.action && op.action.type === 'grabbed')) continue;
>>>>>>> REPLACE
<<<<<<< SEARCH
      queueHit(projHitter(q), op, q.dmg, q.bkb, q.angle, q.kbg);
      return false;
=======
      queueHit(projHitter(q), op, q.dmg, q.bkb, q.angle, q.kbg);
      if (q.pierce) { q.hit.push(op.id); continue; }   // M2-ENG-03e: a piercing projectile flies on and never touches this player again
      return false;
>>>>>>> REPLACE
