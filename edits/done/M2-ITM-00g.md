ITEM: M2-ITM-00g
CHANGELOG:
- resting free items in state 'ground' ride moving platforms like resting stop projectiles
- TODO: M2-ITM-00g: section 327 TODO line passes (Fountain Steps 700 updates and Crane Yard 500: on the top within 0.01 at constant offset from landing)
- Deviation: none
<<<<<<< SEARCH
    projectiles.forEach(o => { if (o.ground === 'stop' && o.vx === 0 && Math.abs(o.y + o.r - (q.y - dy)) < 1e-6 && o.x + o.r > q.x - dx && o.x - o.r < q.x - dx + q.w) { o.x += dx; o.y += dy; } });   // M2-ENG-03g: a resting 'stop' projectile rides it
=======
    projectiles.forEach(o => { if (o.ground === 'stop' && o.vx === 0 && Math.abs(o.y + o.r - (q.y - dy)) < 1e-6 && o.x + o.r > q.x - dx && o.x - o.r < q.x - dx + q.w) { o.x += dx; o.y += dy; } });   // M2-ENG-03g: a resting 'stop' projectile rides it
    items.forEach(o => { const r = ITEM_TYPES[o.type].r; if (o.holder < 0 && o.state === 'ground' && Math.abs(o.y + r - (q.y - dy)) < 1e-6 && o.x > q.x - dx && o.x < q.x - dx + q.w) { o.x += dx; o.y += dy; } });   // M2-ITM-00g: a resting item rides it
>>>>>>> REPLACE
