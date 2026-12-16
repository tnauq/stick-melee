ITEM: M2-STG-00c
CHANGELOG:
- moving platforms via stepPlatforms pure function of matchFrames, carry onPlat players
- TODO: M2-STG-00c: horizontal and vertical platform at x0 / y0 + a * sin(2 PI matchFrames / period); a player standing on it keeps its offset and stays on the ground 240 updates; restartMatch resets it; 3 x 2000 random updates finite
- Deviation: none
<<<<<<< SEARCH
    .concat((S.plats || []).map(q => ({ x: mainX + q.dx, y: mainY - q.dy, w: q.w, h: 12, soft: true })));
=======
    .concat((S.plats || []).map(q => ({ x: mainX + q.dx, y: mainY - q.dy, w: q.w, h: 12, soft: true, motion: q.motion || null, x0: mainX + q.dx, y0: mainY - q.dy })));   // M2-STG-00c: motion { ax, ay, period } around (x0, y0)
>>>>>>> REPLACE
<<<<<<< SEARCH
function simStep() {
=======
function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
  platforms.forEach((q, i) => {
    if (!q.motion) return;
    const s = Math.sin(2 * Math.PI * matchFrames / q.motion.period), nx = q.x0 + q.motion.ax * s, ny = q.y0 + q.motion.ay * s, dx = nx - q.x, dy = ny - q.y;
    q.x = nx; q.y = ny;
    players.forEach(p => { if (p.onGround && p.onPlat === i) { p.x += dx; p.y += dy; } });
  });
}
function simStep() {
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (impactT > 0) impactT--;
=======
  if (impactT > 0) impactT--;
  stepPlatforms();   // M2-STG-00c: once per sim update, before the players step
>>>>>>> REPLACE
<<<<<<< SEARCH
        p.onSoft = !!plat.soft;
=======
        p.onSoft = !!plat.soft; p.onPlat = platforms.indexOf(plat);   // M2-STG-00c: the platform this player stands on (an index: plain data for M4)
>>>>>>> REPLACE
