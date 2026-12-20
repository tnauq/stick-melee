ITEM: M2-STG-08d
CHANGELOG:
- stepPlatforms carries resting stop projectiles and ground items using pre-move surfaceY(q, o.x + dx) - dy so they follow slopes
- projGround adds 0.01 landing tolerance for stop projectiles on slopes
- TODO: M2-STG-08d: both ride the moving slope 240 updates, surface error < 0.01, offset along it < 0.01
- Deviation: none
<<<<<<< SEARCH
    projectiles.forEach(o => { if (o.ground === 'stop' && o.vx === 0 && Math.abs(o.y + o.r - (q.y - dy)) < 1e-6 && o.x + o.r > q.x - dx && o.x - o.r < q.x - dx + q.w) { o.x += dx; o.y += dy; } });   // M2-ENG-03g: a resting 'stop' projectile rides it
=======
    projectiles.forEach(o => { if (o.ground === 'stop' && o.vx === 0 && Math.abs(o.y + o.r - (surfaceY(q, o.x + dx) - dy)) < 1e-6 && o.x + o.r > q.x - dx && o.x - o.r < q.x - dx + q.w) { o.x += dx; o.y += dy; } });   // M2-STG-08d: a resting 'stop' projectile rides a moving sloped platform
>>>>>>> REPLACE
<<<<<<< SEARCH
    items.forEach(o => { const r = ITEM_TYPES[o.type].r; if (o.holder < 0 && o.state === 'ground' && Math.abs(o.y + r - (q.y - dy)) < 1e-6 && o.x > q.x - dx && o.x < q.x - dx + q.w) { o.x += dx; o.y += dy; } });   // M2-ITM-00g: a resting item rides it
=======
    items.forEach(o => { const r = ITEM_TYPES[o.type].r; if (o.holder < 0 && o.state === 'ground' && Math.abs(o.y + r - (surfaceY(q, o.x + dx) - dy)) < 1e-6 && o.x > q.x - dx && o.x < q.x - dx + q.w) { o.x += dx; o.y += dy; } });   // M2-STG-08d: a resting item rides a moving sloped platform
>>>>>>> REPLACE
<<<<<<< SEARCH
    const sy = surfaceY(s, q.x), above = py + q.r <= sy && q.y + q.r > sy;   // crossed the top surface this update (M2-STG-08b: at x)
=======
    const sy = surfaceY(s, q.x), above = py + q.r <= sy + 0.01 && q.y + q.r > sy;   // crossed the top surface this update (M2-STG-08d: +0.01 tolerance for slope carry)
>>>>>>> REPLACE
