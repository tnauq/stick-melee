ITEM: M1-CPU-07a
CHANGELOG:
- Added CPU_TECHCHASE dice and TC_GAP for tech-chase grab on techs (M1-CPU-07a)
- In cpuThink: detect teching target, dice once per tech, approach predicted end spot, grab when reactFrames elapsed and 3 inv frames left
- TODO: M1-CPU-07a: level 10 >=13/20, level 8 6-17/20 grabs within 8 updates of tech inv end; level 5 <=5/20
- Deviation: none
<<<<<<< SEARCH
function cpuLv() { return CPU_LEVELS10[cpuLevelNum() - 1]; }
=======
function cpuLv() { return CPU_LEVELS10[cpuLevelNum() - 1]; }
const CPU_TECHCHASE = [0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9], TC_GAP = 30;   // M1-CPU-07a: tech-chase dice by level; grab spacing from the tech's end spot (estimates, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (c.onGround) M.giveUp = false;
=======
  if (c.onGround) M.giveUp = false;
  const tTech = !!(t.action && (t.action.type === 'tech' || t.action.type === 'techroll'));   // M1-CPU-07a: the target is teching (in place or rolling)
  if (!tTech || !cpuEnabled) { M.tcGo = null; M.tcT = 0; } else { M.tcT = (M.tcT || 0) + 1; if (M.tcGo == null) M.tcGo = !dummy && cpuLevelNum() >= 8 && Math.random() < CPU_TECHCHASE[cpuLevelNum() - 1]; }   // one dice per tech; tcT = updates the CPU has watched it
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {
=======
  } else if (cpuEnabled && M.tcGo && tTech && c.onGround && actionable(c) && c.stocks > 0 && t.stocks > 0) {   // M1-CPU-07a: tech chase: close in, read the tech after reactFrames, grab as its intangibility ends
    const a = t.action, inv = (a.inv || actionData(t, a.type).inv || [0, 0])[1];
    const goal = M.tcT >= rf && a.type === 'techroll' ? t.x + a.dir * 3.2 * Math.max(0, a.dur - 4 - Math.max(a.t, 3)) : t.x;   // before the read: where it is; after: where the tech roll ends (3.2 per moving frame, frames 3 .. dur-4)
    const side = Math.sign(goal - c.x) || c.facing, off = goal - side * TC_GAP - c.x;
    if (Math.abs(off) > 8) cpuStick(inp, Math.sign(off) * (Math.abs(off) > 40 ? 1 : 0.5), 0);
    else if (c.facing !== side) cpuStick(inp, side * 0.5, 0);   // in place: turn to face the spot
    if (M.tcT >= rf && a.t >= inv - 3 && c.facing === side && Math.abs(goal - c.x) < 50) inp.grabPressed = true;
  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {
>>>>>>> REPLACE
