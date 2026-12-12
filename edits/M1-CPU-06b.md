ITEM: M1-CPU-06b
CHANGELOG:
- Added CPU_EDGEAIR dice, EDGEAIR_T/X constants and tHigh/egGo/egT tracking for high offstage targets.
- Inserted airborne edgeguard branch before recovery and ground short-hop branch before neutral in cpuThink.
- TODO: M1-CPU-06b: level 10 >= 14/20, level 8 4-16/20 hits within 90 updates, no stock lost in 300; CPU_EDGEAIR
- Deviation: none
<<<<<<< SEARCH
const COMBO_DI_KB = 100;   // M1-CPU-05: level >= 8 CPUs combo-DI hits weaker than this KB (estimate)
=======
const COMBO_DI_KB = 100;   // M1-CPU-05: level >= 8 CPUs combo-DI hits weaker than this KB (estimate)
const CPU_EDGEAIR = [0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9], EDGEAIR_T = 24, EDGEAIR_X = 140;   // M1-CPU-06b: offstage-aerial dice by level, longest chase in updates, farthest out from the corner (estimates, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
  const cpuOffstage = !c.onGround && !c.ledge && (c.x < stage.x + 10 || c.x > stage.x + stage.w - 10);
=======
  const cpuOffstage = !c.onGround && !c.ledge && (c.x < stage.x + 10 || c.x > stage.x + stage.w - 10);
  const tHigh = t.stocks > 0 && !t.onGround && !t.ledge && t.y + 40 < stage.y && (t.x < stage.x || t.x > stage.x + stage.w);   // M1-CPU-06b: the target is offstage beside the stage, feet above the stage top
  if (!tHigh || !cpuEnabled) M.egGo = null; else if (M.egGo == null) M.egGo = !dummy && cpuLevelNum() >= 8 && Math.random() < CPU_EDGEAIR[cpuLevelNum() - 1];   // one dice per time the target is out there
  if (c.onGround || c.ledge || c.hitstun > 0) M.egT = 0;
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {
=======
  } else if (cpuEnabled && M.egT > 0 && !c.onGround && !c.ledge && c.hitstop === 0 && c.hitstun === 0 && c.y + 40 < stage.y && c.x > stage.x - EDGEAIR_X && c.x < stage.x + stage.w + EDGEAIR_X) {   // M1-CPU-06b: airborne edgeguard; below the stage top or too far out the recovery branch takes over (double jump kept)
    M.egT--;
    const ex = t.x - c.x, ed = Math.sign(ex) || c.facing;
    cpuStick(inp, Math.abs(ex) > 20 ? ed : 0, 0);
    if (c.attackFrame === 0 && Math.abs(ex) < 45 && Math.abs(t.y - c.y) < 50) { cpuStick(inp, ed * 0.5, 0); inp.attackPressed = true; M.egT = 0; }   // stick toward the target: fair when facing it, bair when not
  } else if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {
=======
  } else if (cpuEnabled && M.egGo && tHigh && c.onGround && (actionable(c) || c.jumpsquat > 0) && c.stocks > 0) {   // M1-CPU-06b: run to the near edge, short hop out at the target
    const toT = t.x < stage.x ? -1 : 1, edge = toT < 0 ? stage.x : stage.x + stage.w;
    cpuStick(inp, toT, 0);
    if (c.jumpsquat > 0) M.egT = EDGEAIR_T; else if ((edge - c.x) * toT < 50) { inp.jump = inp.jumpPressed = true; M.egT = EDGEAIR_T; }   // jump released at once = short hop
  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {
>>>>>>> REPLACE
