ITEM: M1-CPU-05
CHANGELOG:
- CPU_LEVELS10 di is now a chance 0 at levels 1-3 to 1 at 10; COMBO_DI_KB = 100 added
- cpuThink rolls M.diMode once per hit and applies survival or combo DI stick based on level and KB
- TODO: M1-CPU-05: level 10 ... survival DI every time (58 deg); level 6 ... survival DI in 25-65%; level 10 ... at 20% (KB 93 < 100): combo DI (28.4 deg); fsmash ... KOs a level-10 CPU that DIs at >= 10 points more than the no-DI KO %
- Deviation: none
<<<<<<< SEARCH
    recoverFail: lerp(aLo.recoverFail, aHi.recoverFail), di: n >= 7, reactFrames
=======
    recoverFail: lerp(aLo.recoverFail, aHi.recoverFail), di: Math.round(Math.max(0, (n - 3) / 7) * 1000) / 1000, reactFrames   // M1-CPU-05: di = DI chance per hit (0 at 1-3, 1 at 10)
>>>>>>> REPLACE
<<<<<<< SEARCH
function cpuLv() { return CPU_LEVELS10[cpuLevelNum() - 1]; }
=======
function cpuLv() { return CPU_LEVELS10[cpuLevelNum() - 1]; }
const COMBO_DI_KB = 100;   // M1-CPU-05: level >= 8 CPUs combo-DI hits weaker than this KB (estimate)
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (!dummy && cpuEnabled && cpuLv().di && c.hitstun > 0) {
    const away = (view && view.x) ? (c.x < view.x ? -1 : 1) : (c.x < stage.x + stage.w / 2 ? 1 : -1);
    cpuStick(inp, away, -0.7);
  }
=======
  if (!c.diPending) M.diMode = null; else if (!dummy && cpuEnabled && M.diMode == null) M.diMode = Math.random() < cpuLv().di ? (cpuLevelNum() >= 8 && c.lastKB < COMBO_DI_KB ? 'combo' : 'survival') : 'none';   // M1-CPU-05: one decision per hit
  if (!dummy && cpuEnabled && (M.diMode === 'survival' || M.diMode === 'combo')) {
    const sp = Math.hypot(c.kbVx, c.kbVy) || 1, ux = c.kbVx / sp, uy = c.kbVy / sp;
    if (M.diMode === 'combo') cpuStick(inp, Math.sign(c.kbVx) || 1, 0);
    else {
      const toC = stage.x + stage.w / 2 > c.x ? 1 : -1;
      let px = -uy, py = ux;
      if (Math.sign(px) !== toC) { px = uy; py = -ux; }
      cpuStick(inp, px, py);
    }
  }
>>>>>>> REPLACE
