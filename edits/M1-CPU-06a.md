ITEM: M1-CPU-06a
CHANGELOG:
- Added CPU_HOG dice by level and HOG_DRIFT for ledge hogging against low recoveries
- In cpuThink: detect tLow recovery, one dice per recovery, dash off edge to catch ledge, drift back, hold ledge while target recovering
- TODO: M1-CPU-06a: level 9 >=20/40, level 10 >=28/40 hogs; no stock lost in 240 updates; level 5 never hogs
- Deviation: none
<<<<<<< SEARCH
const CPU_LEVELS10 = [];
=======
const CPU_LEVELS10 = [];
const CPU_HOG = [0, 0, 0, 0, 0, 0.3, 0.45, 0.6, 0.75, 0.9], HOG_DRIFT = 12;   // M1-CPU-06a: hog dice per opponent recovery by level; updates of drift back after running off (estimates, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;   // keep holding shield through shieldstun
=======
  if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;   // keep holding shield through shieldstun
  const tLow = t.stocks > 0 && !t.onGround && !t.ledge && t.y > stage.y && (t.x < stage.x || t.x > stage.x + stage.w);   // M1-CPU-06a: the target is recovering below the stage top, beside the stage
  if (!tLow) M.hogGo = null; else if (M.hogGo == null) M.hogGo = !dummy && cpuEnabled && cpuLevelNum() >= 6 && Math.random() < CPU_HOG[cpuLevelNum() - 1];   // one hog dice per recovery
  if (c.ledge || c.onGround) M.hogT = 0;
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (!c.helpless && c.attackFrame === 0 && !c.pending) {
=======
    if (M.hogT > 0) { M.hogT--; cpuStick(inp, toStage, 0); }   // M1-CPU-06a: just ran off the edge to hog the ledge: drift back onto it (no jump, no up-B); recovers normally once HOG_DRIFT runs out
    else if (!c.helpless && c.attackFrame === 0 && !c.pending) {
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (M.ledgeWait < 0) M.ledgeWait = 10 + Math.floor(Math.random() * 30);
=======
    if (M.ledgeWait < 0) M.ledgeWait = 10 + Math.floor(Math.random() * 30);
    if (M.hogGo && tLow) M.ledgeWait = Math.max(M.ledgeWait, c.ledgeT + 1);   // M1-CPU-06a: hold the ledge while the target is still recovering below
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {
=======
  } else if (cpuEnabled && M.hogGo && tLow && c.onGround && actionable(c) && !c.shielding && c.stocks > 0) {   // M1-CPU-06a: ledge hog: dash off the near edge (a walk teeters); the recovery branch drifts it back onto the ledge
    cpuStick(inp, t.x < stage.x ? -1 : 1, 0);
    M.hogT = HOG_DRIFT;
  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {
>>>>>>> REPLACE
