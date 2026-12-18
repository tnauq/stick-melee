ITEM: M2-MECH-02b
CHANGELOG:
- Added absorbable flag to projectiles and absorber logic in projectileClashes that heals the owner and removes the projectile
- TODO: M2-MECH-02b: absorber hitbox heals by absorb * dmg and removes projectile
- Deviation: none
<<<<<<< SEARCH
  const q = { owner: owner.id, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, life: o.life || 60, r: o.r || 6, dmg: o.dmg || 0, bkb: o.bkb || 0, kbg: o.kbg == null ? 100 : o.kbg, angle: o.angle == null ? 361 : o.angle, ground: o.ground || 'destroy', clanks: o.clanks !== false, reflectable: o.reflectable !== false, pierce: !!o.pierce, hit: [] };
  projectiles.push(q); return q;
}
=======
  const q = { owner: owner.id, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, life: o.life || 60, r: o.r || 6, dmg: o.dmg || 0, bkb: o.bkb || 0, kbg: o.kbg == null ? 100 : o.kbg, angle: o.angle == null ? 361 : o.angle, ground: o.ground || 'destroy', clanks: o.clanks !== false, reflectable: o.reflectable !== false, absorbable: o.absorbable !== false, pierce: !!o.pierce, hit: [] };
  projectiles.push(q); return q;
}
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (!q.clanks && !q.reflectable) return true;   // M2-MECH-02a: a reflectable projectile meets reflectors too
    for (const op of players) {
=======
    if (!q.clanks && !q.reflectable && !q.absorbable) return true;   // M2-MECH-02a M2-MECH-02b: reflectors and absorbers check it too
    for (const op of players) {
>>>>>>> REPLACE
<<<<<<< SEARCH
        const touch = Math.hypot(q.x - boxes[k].x, q.y - boxes[k].y) < q.r + boxes[k].r, rf = defs[k].reflect;   // M2-MECH-02a
        if (touch && rf > 0 && q.reflectable) { q.owner = op.id; q.vx = -q.vx; q.dmg *= rf; q.hit = []; emit('fx', 'ripple', q.x, q.y); emit('sfx', 'block'); return true; }   // M2-MECH-02a: a reflector circle sends it back as the reflector's
=======
        const touch = Math.hypot(q.x - boxes[k].x, q.y - boxes[k].y) < q.r + boxes[k].r, rf = defs[k].reflect;   // M2-MECH-02a
        if (touch && defs[k].absorb > 0 && q.absorbable) { op.hp = Math.max(0, op.hp - q.dmg * defs[k].absorb); emit('fx', 'star', q.x, q.y); emit('sfx', 'block'); return false; }   // M2-MECH-02b: an absorber circle eats it and heals its owner
        if (touch && rf > 0 && q.reflectable) { q.owner = op.id; q.vx = -q.vx; q.dmg *= rf; q.hit = []; emit('fx', 'ripple', q.x, q.y); emit('sfx', 'block'); return true; }   // M2-MECH-02a: a reflector circle sends it back as the reflector's
>>>>>>> REPLACE
