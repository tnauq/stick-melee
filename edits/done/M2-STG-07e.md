ITEM: M2-STG-07e
CHANGELOG:
- Added cpuBody helper so CPU selects nearest non-track main platform; jumps off track bodies toward stage.
- TODO: M2-STG-07e: the CPU on Train Top plays on the body nearest to it and jumps off the track (section 411)
- Deviation: none
FILE: index.html
<<<<<<< SEARCH
function cpuThink(c, t) {
=======
function cpuBody(c) {   // M2-STG-07e (exact name): the solid body the CPU plays on: the nearest main, non-track platform by horizontal distance; platforms[0] on a one-body stage (ties keep the first)
  let best = platforms[0], bd = Infinity;
  platforms.forEach(q => { if (!q.main || q.track) return; const d = c.x < q.x ? q.x - c.x : c.x > q.x + q.w ? c.x - q.x - q.w : 0; if (d < bd) { bd = d; best = q; } });
  return best;
}

function cpuThink(c, t) {
>>>>>>> REPLACE
<<<<<<< SEARCH
  const stage = platforms[0], WALL = !!(c.s.cpu && c.s.cpu.wall) && cpuLevelNum() >= 8;
=======
  const stage = cpuBody(c), WALL = !!(c.s.cpu && c.s.cpu.wall) && cpuLevelNum() >= 8;
>>>>>>> REPLACE
<<<<<<< SEARCH
  const cpuOffstage = !c.onGround && !c.ledge && (c.x < stage.x + 10 || c.x > stage.x + stage.w - 10);
=======
  const cpuOffstage = !c.onGround && !c.ledge && (c.x < stage.x + 10 || c.x > stage.x + stage.w - 10 || c.y - 30 > stage.y + (stage.depth || stage.h));   // M2-STG-07e: also airborne with the head below the body's bottom (the recovery branch's under logic drifts it out and up)
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {
=======
  } else if (cpuEnabled && c.onGround && (platforms[c.onPlat] || {}).track && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {   // M2-STG-07e: standing on a track body: full hop off it
    cpuStick(inp, c.x > stage.x && c.x < stage.x + stage.w ? (c.x < stage.x + stage.w / 2 ? -1 : 1) : (c.x < stage.x ? 1 : -1), 0);   // under the body: out to the nearer side; beside it: toward it
    inp.jump = true; if (actionable(c)) inp.jumpPressed = true;   // held through jumpsquat = full hop; the recovery branch takes over in the air
  } else if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {
>>>>>>> REPLACE
