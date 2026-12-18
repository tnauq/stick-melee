ITEM: M2-ENG-03g
CHANGELOG:
- resting 'stop' projectiles on a moving platform are carried with it in stepPlatforms (M2-ENG-03g)
- TODO: M2-ENG-03g: section 306 passes (offset error fixed, no drop through)
- Deviation: none
<<<<<<< SEARCH
    players.forEach(p => { if (p.onGround && p.onPlat === i) { p.x += dx; p.y += dy; } });
=======
    players.forEach(p => { if (p.onGround && p.onPlat === i) { p.x += dx; p.y += dy; } });
    projectiles.forEach(o => { if (o.ground === 'stop' && o.vx === 0 && Math.abs(o.y + o.r - (q.y - dy)) < 1e-6 && o.x + o.r > q.x - dx && o.x - o.r < q.x - dx + q.w) { o.x += dx; o.y += dy; } });   // M2-ENG-03g: a resting 'stop' projectile rides it
>>>>>>> REPLACE
