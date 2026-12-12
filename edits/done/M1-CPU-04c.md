ITEM: M1-CPU-04c
CHANGELOG:
- M1-CPU-04c: level >= 8 CPU wavedashes out of shield after a blocked hit (CPU_WDOOS dice, jump then airdodge away on first airborne)
- TODO: M1-CPU-04c: level 10 >= 24/40, level 8 6-26/40 wavedashes; level 5 never
- Deviation: none
<<<<<<< SEARCH
function cpuLevelNum() {
=======
const CPU_WDOOS = [0, 0, 0, 0, 0, 0, 0, 0.4, 0.6, 0.8];   // M1-CPU-04c: chance to wavedash out of shield after a blocked hit, by level (estimate, GDD deviations)
function cpuLevelNum() {
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;   // keep holding shield through shieldstun
=======
  if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;   // keep holding shield through shieldstun
  if (c.shieldStun > 0 && c.onGround && c.shielding) M.wdArm = true; else if (M.wdArm && c.shieldStun === 0) { M.wdArm = false; if (!dummy && cpuEnabled && c.onGround && cpuLevelNum() >= 8 && Math.random() < CPU_WDOOS[cpuLevelNum() - 1]) { M.wdo = Math.sign(t.x - c.x) || -c.facing; M.wdJ = false; M.wdT = 0; } }   // M1-CPU-04c: one dice per blocked hit, on the first update after the shieldstun
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {
=======
  } else if (cpuEnabled && M.wdo && !c.ledge && c.hitstop === 0 && c.hitstun === 0) {   // M1-CPU-04c: wavedash out of shield: jump at once, then air-dodge down and away on the first airborne update
    if (++M.wdT > 15) M.wdo = 0;
    else if (c.onGround && c.jumpsquat === 0 && !M.wdJ) { inp.jump = inp.jumpPressed = true; M.wdJ = true; }
    else if (!c.onGround) { cpuStick(inp, -M.wdo * 0.9, 0.45); inp.shield = true; M.wdo = 0; }
  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {
>>>>>>> REPLACE
