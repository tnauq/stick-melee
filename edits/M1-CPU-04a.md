ITEM: M1-CPU-04a
CHANGELOG:
- CPU L-cancel chance by level (CPU_LCANCEL array, 50/75/95/99% at 7-10)
- In cpuThink, one dice per aerial, shield press when feet will hit platform within ~4 updates
- TODO: M1-CPU-04a: 100 dairs level 5 0, 7 35-65, 8 60-90, 9 >=85, 10 >=95; no airdodge
- Deviation: none
<<<<<<< SEARCH
function cpuLv() { return CPU_LEVELS10[cpuLevelNum() - 1]; }
=======
function cpuLv() { return CPU_LEVELS10[cpuLevelNum() - 1]; }
const CPU_LCANCEL = [0, 0, 0, 0, 0, 0, 0.5, 0.75, 0.95, 0.99];   // M1-CPU-04a: L-cancel chance per aerial by level (ROADMAP M1-CPU-04)
>>>>>>> REPLACE
<<<<<<< SEARCH
  inp.shieldPressed = inp.shieldPressed || (inp.shield && !M.prevShield); M.prevShield = inp.shield;
=======
  if (cpuEnabled && !dummy && c.attackFrame > 0 && c.attackAir && !c.onGround) {   // M1-CPU-04a: one L-cancel dice per aerial; one shield press when the feet will reach a platform top within about 4 updates
    if (M.lcFor !== c.attackType) { M.lcFor = c.attackType; M.lcGo = cpuLevelNum() >= 7 && Math.random() < CPU_LCANCEL[cpuLevelNum() - 1]; }
    const fall = c.vy + c.kbVy, feet = c.y + 40;
    if (M.lcGo && fall > 0 && platforms.some(pl => c.x > pl.x - 4 && c.x < pl.x + pl.w + 4 && pl.y >= feet && pl.y - feet <= fall * 4)) { inp.shield = true; M.lcGo = false; }
  } else M.lcFor = null;
  inp.shieldPressed = inp.shieldPressed || (inp.shield && !M.prevShield); M.prevShield = inp.shield;
>>>>>>> REPLACE
