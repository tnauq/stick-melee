ITEM: M2-MECH-02a
CHANGELOG:
- reflector hitbox in projectileClashes reflects reflectable projectiles (factor from defs[k].reflect)
- TODO: M2-MECH-02a: a reflector circle sends a reflectable projectile back as the reflector's
- Deviation: none
<<<<<<< SEARCH
    if (!q.clanks) return true;
=======
    if (!q.clanks && !q.reflectable) return true;   // M2-MECH-02a: a reflectable projectile meets reflectors too
>>>>>>> REPLACE
<<<<<<< SEARCH
        const data = atkData(op, defs[k]); if (data.grab) continue;
=======
        const data = atkData(op, defs[k]); if (data.grab) continue;
        const touch = Math.hypot(q.x - boxes[k].x, q.y - boxes[k].y) < q.r + boxes[k].r, rf = defs[k].reflect;   // M2-MECH-02a
        if (touch && rf > 0 && q.reflectable) { q.owner = op.id; q.vx = -q.vx; q.dmg *= rf; q.hit = []; emit('fx', 'ripple', q.x, q.y); emit('sfx', 'block'); return true; }   // M2-MECH-02a: a reflector circle sends it back as the reflector's
>>>>>>> REPLACE
<<<<<<< SEARCH
        if (Math.hypot(q.x - boxes[k].x, q.y - boxes[k].y) < q.r + boxes[k].r && q.dmg <= (data.dmg || 0) + CLANK_RANGE) { emit('fx', 'clank', q.x, q.y); emit('sfx', 'block'); return false; }
=======
        if (q.clanks && touch && q.dmg <= (data.dmg || 0) + CLANK_RANGE) { emit('fx', 'clank', q.x, q.y); emit('sfx', 'block'); return false; }
>>>>>>> REPLACE
