ITEM: M4-DET-01b
CHANGELOG:
- cpuThink's first 8 dice (ledge punish to ledge wait) now use cpuRand(c) instead of Math.random()
- TODO: M4-DET-01b: all 8 pieces in cpuThink with cpuRand(c)
- Deviation: none
<<<<<<< SEARCH
if (!tLedgeOpt || !cpuEnabled) M.lpGo = null; else if (M.lpGo == null) M.lpGo = !dummy && cpuLevelNum() >= 7 && Math.random() < CPU_LPUNISH[cpuLevelNum() - 1];   // one dice per hang
=======
if (!tLedgeOpt || !cpuEnabled) M.lpGo = null; else if (M.lpGo == null) M.lpGo = !dummy && cpuLevelNum() >= 7 && cpuRand(c) < CPU_LPUNISH[cpuLevelNum() - 1];   // one dice per hang
>>>>>>> REPLACE
<<<<<<< SEARCH
if (!c.diPending) M.diMode = null; else if (!dummy && cpuEnabled && M.diMode == null) M.diMode = Math.random() < cpuLv().di ? (cpuLevelNum() >= 8 && c.lastKB < COMBO_DI_KB ? 'combo' : 'survival') : 'none';   // M1-CPU-05: one decision per hit
=======
if (!c.diPending) M.diMode = null; else if (!dummy && cpuEnabled && M.diMode == null) M.diMode = cpuRand(c) < cpuLv().di ? (cpuLevelNum() >= 8 && c.lastKB < COMBO_DI_KB ? 'combo' : 'survival') : 'none';   // M1-CPU-05: one decision per hit
>>>>>>> REPLACE
<<<<<<< SEARCH
if (!tTech || !cpuEnabled) { M.tcGo = null; M.tcT = 0; } else { M.tcT = (M.tcT || 0) + 1; if (M.tcGo == null) M.tcGo = !dummy && cpuLevelNum() >= 8 && Math.random() < CPU_TECHCHASE[cpuLevelNum() - 1]; }   // one dice per tech; tcT = updates the CPU has watched it
=======
if (!tTech || !cpuEnabled) { M.tcGo = null; M.tcT = 0; } else { M.tcT = (M.tcT || 0) + 1; if (M.tcGo == null) M.tcGo = !dummy && cpuLevelNum() >= 8 && cpuRand(c) < CPU_TECHCHASE[cpuLevelNum() - 1]; }   // one dice per tech; tcT = updates the CPU has watched it
>>>>>>> REPLACE
<<<<<<< SEARCH
if (!tHigh || !cpuEnabled) M.egGo = null; else if (M.egGo == null) M.egGo = !dummy && cpuLevelNum() >= 8 && Math.random() < CPU_EDGEAIR[cpuLevelNum() - 1];   // one dice per time the target is out there
=======
if (!tHigh || !cpuEnabled) M.egGo = null; else if (M.egGo == null) M.egGo = !dummy && cpuLevelNum() >= 8 && cpuRand(c) < CPU_EDGEAIR[cpuLevelNum() - 1];   // one dice per time the target is out there
>>>>>>> REPLACE
<<<<<<< SEARCH
else if (M.wdArm && c.shieldStun === 0) { M.wdArm = false; if (!dummy && cpuEnabled && c.onGround && cpuOosGrab(c, t)) M.oosGo = true; else if (!dummy && cpuEnabled && c.onGround && cpuLevelNum() >= 8 && Math.random() < CPU_WDOOS[cpuLevelNum() - 1]) { M.wdo = Math.sign(t.x - c.x) || -c.facing; M.wdJ = false; M.wdT = 0; } }   // M1-CPU-04c + M1-CPU-08c: oos grab takes priority on first update after shieldstun
=======
else if (M.wdArm && c.shieldStun === 0) { M.wdArm = false; if (!dummy && cpuEnabled && c.onGround && cpuOosGrab(c, t)) M.oosGo = true; else if (!dummy && cpuEnabled && c.onGround && cpuLevelNum() >= 8 && cpuRand(c) < CPU_WDOOS[cpuLevelNum() - 1]) { M.wdo = Math.sign(t.x - c.x) || -c.facing; M.wdJ = false; M.wdT = 0; } }   // M1-CPU-04c + M1-CPU-08c: oos grab takes priority on first update after shieldstun
>>>>>>> REPLACE
<<<<<<< SEARCH
if (!tLow) M.hogGo = null; else if (M.hogGo == null) M.hogGo = !dummy && cpuEnabled && cpuLevelNum() >= 6 && Math.random() < CPU_HOG[cpuLevelNum() - 1];   // one hog dice per recovery
=======
if (!tLow) M.hogGo = null; else if (M.hogGo == null) M.hogGo = !dummy && cpuEnabled && cpuLevelNum() >= 6 && cpuRand(c) < CPU_HOG[cpuLevelNum() - 1];   // one hog dice per recovery
>>>>>>> REPLACE
<<<<<<< SEARCH
if (rh === 'none' && Math.random() < cpuLv().recoverFail) M.giveUp = true;
=======
if (rh === 'none' && cpuRand(c) < cpuLv().recoverFail) M.giveUp = true;
>>>>>>> REPLACE
<<<<<<< SEARCH
if (M.ledgeWait < 0) M.ledgeWait = 10 + Math.floor(Math.random() * 30);
=======
if (M.ledgeWait < 0) M.ledgeWait = 10 + Math.floor(cpuRand(c) * 30);
>>>>>>> REPLACE
