ITEM: M1-CPU-06c
CHANGELOG:
- M1-CPU-06c: level >= 7 CPU waits LEDGE_PUNISH_X in from ledge and down-smashes getup/roll as intangibility ends
- TODO: M1-CPU-06c: level 10 >= 15/20, level 7 6-17/20 punishes within 8 updates of intangibility end; level 5 <= 4/20
- Deviation: none
<<<<<<< SEARCH
const LEDGE_COVER_X = 90;   // M1-CPU-09a: an actionable grounded opponent this close to the ledge corner (stage side) covers the getup (estimate)
=======
const LEDGE_COVER_X = 90;   // M1-CPU-09a: an actionable grounded opponent this close to the ledge corner (stage side) covers the getup (estimate)
const CPU_LPUNISH = [0, 0, 0, 0, 0, 0, 0.5, 0.65, 0.8, 0.95], LEDGE_PUNISH_X = 62;   // M1-CPU-06c: getup-punish dice per hang by level; where to wait, units in from the ledge corner (estimates, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
  M.delay.push({ x: t.x, y: t.y, attackFrame: t.attackFrame, attackType: t.attackType, onGround: t.onGround, vy: t.vy, shielding: t.shielding });
=======
  M.delay.push({ x: t.x, y: t.y, attackFrame: t.attackFrame, attackType: t.attackType, onGround: t.onGround, vy: t.vy, shielding: t.shielding, act: t.action ? t.action.type : null });   // M1-CPU-06c: act = the target's action type, seen reactFrames late through `view`
  const tLedgeOpt = t.ledge || !!(t.action && (t.action.type === 'ledgegetup' || t.action.type === 'ledgeroll'));   // M1-CPU-06c: hanging, or getting up / rolling in from the ledge
  if (!tLedgeOpt || !cpuEnabled) M.lpGo = null; else if (M.lpGo == null) M.lpGo = !dummy && cpuLevelNum() >= 7 && Math.random() < CPU_LPUNISH[cpuLevelNum() - 1];   // one dice per hang
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {
=======
  } else if (cpuEnabled && M.lpGo && tLedgeOpt && c.onGround && actionable(c) && c.stocks > 0 && t.stocks > 0) {   // M1-CPU-06c: wait LEDGE_PUNISH_X in from the target's ledge; down-smash as its getup / roll intangibility runs out
    const side = ledgeSide(t), spot = (side < 0 ? stage.x : stage.x + stage.w) - side * LEDGE_PUNISH_X, off = spot - c.x;
    if (Math.abs(off) > 10) cpuStick(inp, Math.sign(off) * (Math.abs(off) > 40 ? 1 : 0.5), 0);
    const a = t.action;
    if (view && (view.act === 'ledgegetup' || view.act === 'ledgeroll') && a && a.inv && a.t >= a.inv[1] - 8 && !c.shielding) { cpuStick(inp, 0, 0); inp.cstick = { x: 0, y: 1 }; }   // C-stick down = down-smash; its circles at +-40 cover the getup (34 in) and the roll (90 in) end spots
  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {
>>>>>>> REPLACE
