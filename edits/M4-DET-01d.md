ITEM: M4-DET-01d
CHANGELOG:
- cpuThink's last 13 Math.random calls (grab through L-cancel) replaced with cpuRand(c)
- TODO: section 299's M4-DET-01d: TODO line passes
- Deviation: none
<<<<<<< SEARCH
if (c.onGround && ad < 75 && ((view && view.shielding) || (view && view.attackType && view.attackType.includes('special'))) && Math.random() < cpuLv().grab * 1.7) { inp.grabPressed = true; }
=======
if (c.onGround && ad < 75 && ((view && view.shielding) || (view && view.attackType && view.attackType.includes('special'))) && cpuRand(c) < cpuLv().grab * 1.7) { inp.grabPressed = true; }
>>>>>>> REPLACE
<<<<<<< SEARCH
else if (c.shielding && Math.random() < 0.03) { inp.shield = true; if (Math.random() < 0.5) { cpuStick(inp, 0, 1); inp.downEdge = true; } else { const d = Math.random() < 0.5 ? -1 : 1; cpuStick(inp, d, 0); inp.sideEdge = d; } }
=======
else if (c.shielding && cpuRand(c) < 0.03) { inp.shield = true; if (cpuRand(c) < 0.5) { cpuStick(inp, 0, 1); inp.downEdge = true; } else { const d = cpuRand(c) < 0.5 ? -1 : 1; cpuStick(inp, d, 0); inp.sideEdge = d; } }
>>>>>>> REPLACE
<<<<<<< SEARCH
else if (c.onGround && ad < 75 && !c.shielding && Math.random() < 0.006) { const k = Math.floor(Math.random() * 3); inp.cstick = k === 0 ? { x: dir, y: 0 } : k === 1 ? { x: 0, y: -1 } : { x: 0, y: 1 }; }
=======
else if (c.onGround && ad < 75 && !c.shielding && cpuRand(c) < 0.006) { const k = Math.floor(cpuRand(c) * 3); inp.cstick = k === 0 ? { x: dir, y: 0 } : k === 1 ? { x: 0, y: -1 } : { x: 0, y: 1 }; }
>>>>>>> REPLACE
<<<<<<< SEARCH
else if ((ad < 90 || (view && (view.attackFrame > 0 || view.attackType))) && !c.shielding && Math.random() < 0.058 * cpuLv().aggro * (c.onGround ? 1 : 1.05)) { // M1-CPU-02 aerial *1.05
=======
else if ((ad < 90 || (view && (view.attackFrame > 0 || view.attackType))) && !c.shielding && cpuRand(c) < 0.058 * cpuLv().aggro * (c.onGround ? 1 : 1.05)) { // M1-CPU-02 aerial *1.05
>>>>>>> REPLACE
<<<<<<< SEARCH
const atk = c.onGround ? (Math.random() < 0.55 ? 'ftilt' : 'jab') : (high ? (Math.random() < 0.65 ? 'uair' : 'nair') : (Math.random() < 0.45 ? 'fair' : 'nair'));
=======
const atk = c.onGround ? (cpuRand(c) < 0.55 ? 'ftilt' : 'jab') : (high ? (cpuRand(c) < 0.65 ? 'uair' : 'nair') : (cpuRand(c) < 0.45 ? 'fair' : 'nair'));
>>>>>>> REPLACE
<<<<<<< SEARCH
if ((ad < 110 || threat) && Math.random() < 0.018 * cpuLv().shield * 1.03 && !c.action && c.onGround && c.attackFrame === 0) M.shield = true; // M1-CPU-02 shield *1.03
=======
if ((ad < 110 || threat) && cpuRand(c) < 0.018 * cpuLv().shield * 1.03 && !c.action && c.onGround && c.attackFrame === 0) M.shield = true; // M1-CPU-02 shield *1.03
>>>>>>> REPLACE
<<<<<<< SEARCH
else if (Math.random() < 0.3) M.shield = false;
=======
else if (cpuRand(c) < 0.3) M.shield = false;
>>>>>>> REPLACE
<<<<<<< SEARCH
if (M.lcFor !== c.attackType) { M.lcFor = c.attackType; M.lcGo = cpuLevelNum() >= 7 && Math.random() < CPU_LCANCEL[cpuLevelNum() - 1]; }
=======
if (M.lcFor !== c.attackType) { M.lcFor = c.attackType; M.lcGo = cpuLevelNum() >= 7 && cpuRand(c) < CPU_LCANCEL[cpuLevelNum() - 1]; }
>>>>>>> REPLACE
