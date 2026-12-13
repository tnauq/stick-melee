ITEM: M1-CPU-08c
CHANGELOG:
- Added CPU_OOS dice and cpuOosGrab for level >=5 OoS grab after blocking unsafe move (left frames >=8, in range, facing)
- In cpuThink, on first update after shieldstun, prefer oosGo grab over wavedash if conditions met
- On oosGo, press shield + grab once
- TODO: M1-CPU-08c: level 10 >=36/40 grabs, level 8 >=26, level 5 10-30, level 4 0; CPU_OOS exact
- Deviation: none
<<<<<<< SEARCH
const CPU_WDOOS = [0, 0, 0, 0, 0, 0, 0, 0.4, 0.6, 0.8];   // M1-CPU-04c: chance to wavedash out of shield after a blocked hit, by level (estimate, GDD deviations)
=======
const CPU_OOS = [0, 0, 0, 0, 0.5, 0.6, 0.7, 0.8, 0.9, 1], OOS_GRAB_LEFT = 8, OOS_GRAB_X = 50;   // M1-CPU-08c: out-of-shield grab dice by level (exact name; estimate, GDD deviations)
function cpuOosGrab(c, t) {
  let left = 0;
  if (t.attackType) {
    const d = atkData(t);
    left = (d.startup || 0) + (d.active || 0) + (d.recovery || 0) - (t.attackFrame || 0);
  } else if (t.action && t.action.type === 'landing') {
    left = t.action.dur - t.action.t;
  }
  return left >= OOS_GRAB_LEFT && Math.abs(t.x - c.x) < OOS_GRAB_X && Math.abs(t.y - c.y) < 30 && c.facing === Math.sign(t.x - c.x) && Math.random() < CPU_OOS[cpuLevelNum() - 1];
}
const CPU_WDOOS = [0, 0, 0, 0, 0, 0, 0, 0.4, 0.6, 0.8];   // M1-CPU-04c: chance to wavedash out of shield after a blocked hit, by level (estimate, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
if (c.shieldStun > 0 && c.onGround && c.shielding) M.wdArm = true; else if (M.wdArm && c.shieldStun === 0) { M.wdArm = false; if (!dummy && cpuEnabled && c.onGround && cpuLevelNum() >= 8 && Math.random() < CPU_WDOOS[cpuLevelNum() - 1]) { M.wdo = Math.sign(t.x - c.x) || -c.facing; M.wdJ = false; M.wdT = 0; } }   // M1-CPU-04c: one dice per blocked hit, on the first update after the shieldstun
=======
if (c.shieldStun > 0 && c.onGround && c.shielding) M.wdArm = true; else if (M.wdArm && c.shieldStun === 0) { M.wdArm = false; if (!dummy && cpuEnabled && c.onGround && cpuOosGrab(c, t)) M.oosGo = true; else if (!dummy && cpuEnabled && c.onGround && cpuLevelNum() >= 8 && Math.random() < CPU_WDOOS[cpuLevelNum() - 1]) { M.wdo = Math.sign(t.x - c.x) || -c.facing; M.wdJ = false; M.wdT = 0; } }   // M1-CPU-04c + M1-CPU-08c: oos grab takes priority on first update after shieldstun
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (cpuEnabled && M.wdo && !c.ledge && c.hitstop === 0 && c.hitstun === 0) {
=======
  } else if (cpuEnabled && M.oosGo) {   // M1-CPU-08c: grab out of shield (shield held + Z), once
    M.oosGo = false; if (c.onGround) { inp.shield = true; inp.grabPressed = true; }
  } else if (cpuEnabled && M.wdo && !c.ledge && c.hitstop === 0 && c.hitstun === 0) {
>>>>>>> REPLACE
