ITEM: M1-CPU-07b
CHANGELOG:
- Added CPU_DTCOMBO table and DTC_LO/DTC_HI constants for down-throw combo dice
- CPU at level >=9 dices once per grab to force down-throw then short-hop nair while target in hitstun (25-50%)
- Follow-up branch inserted before ledge-hog branch
- TODO: M1-CPU-07b: level 10 >=15/24, level 9 8-22/24 combos; guard level 8 <=8/24
- Deviation: none
<<<<<<< SEARCH
const CPU_HOG = [0, 0, 0, 0, 0, 0.3, 0.45, 0.6, 0.75, 0.9], HOG_DRIFT = 12;   // M1-CPU-06a: hog dice per opponent recovery by level; updates of drift back after running off (estimates, GDD deviations)
=======
const CPU_HOG = [0, 0, 0, 0, 0, 0.3, 0.45, 0.6, 0.75, 0.9], HOG_DRIFT = 12;   // M1-CPU-06a: hog dice per opponent recovery by level; updates of drift back after running off (estimates, GDD deviations)
const CPU_DTCOMBO = [0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.9], DTC_LO = 25, DTC_HI = 50;   // M1-CPU-07b: down-throw follow-up dice per grab by level; target percent range (estimates, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (c.ledge || c.onGround) M.hogT = 0;
=======
  if (c.ledge || c.onGround) M.hogT = 0;
  if (!(c.action && c.action.type === 'hold')) M.dtGo = null; if (!c.action && t.hitstun === 0) M.dtF = 0;   // M1-CPU-07b: one dice per grab; the follow-up ends when the target leaves hitstun
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (a.type === 'hold' && a.t > 15 + Math.floor(Math.random() * 25)) {
=======
    if (a.type === 'hold' && M.dtGo == null) M.dtGo = !dummy && cpuLevelNum() >= 9 && t.hp >= DTC_LO && t.hp <= DTC_HI && Math.random() < CPU_DTCOMBO[cpuLevelNum() - 1];   // M1-CPU-07b
    if (a.type === 'hold' && M.dtGo) { if (a.t >= 6) { cpuStick(inp, 0, 1); M.dtF = 1; } }   // down-throw (stick down); dtF: follow up once free
    else if (a.type === 'hold' && a.t > 15 + Math.floor(Math.random() * 25)) {
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (cpuEnabled && M.hogGo && tLow && c.onGround && actionable(c) && !c.shielding && c.stocks > 0) {   // M1-CPU-06a: ledge hog: dash off the near edge (a walk teeters); the recovery branch drifts it back onto the ledge
=======
  } else if (cpuEnabled && M.dtF && !c.action && c.hitstop === 0 && c.hitstun === 0 && t.hitstun > 0) {   // M1-CPU-07b: after the down-throw: short hop toward the target, nair on the first airborne update
    cpuStick(inp, Math.sign(t.x - c.x) || c.facing, 0);
    if (c.onGround && actionable(c)) inp.jump = inp.jumpPressed = true;   // pressed for one update = short hop
    else if (!c.onGround && c.attackFrame === 0) { cpuStick(inp, 0, 0); inp.attackPressed = true; M.dtF = 0; }   // neutral stick + A = nair
  } else if (cpuEnabled && M.hogGo && tLow && c.onGround && actionable(c) && !c.shielding && c.stocks > 0) {   // M1-CPU-06a: ledge hog: dash off the near edge (a walk teeters); the recovery branch drifts it back onto the ledge
>>>>>>> REPLACE
