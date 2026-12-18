ITEM: M4-DET-01c
CHANGELOG:
- Replaced the 13 Math.random calls in cpuThink's ledge option, down-throw combo, throw choice, grab mash, knockdown option, jump, dash-dance and drop-through pieces with cpuRand(c) (M4-DET-01c).
- TODO: M4-DET-01c: the 8 pieces of cpuThink from the ledge option line to the drop-through line use cpuRand(c) (0 Math.random left in them).
- Deviation: none
<<<<<<< SEARCH
['roll', 'jump'][Math.floor(Math.random() * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];
=======
['roll', 'jump'][Math.floor(cpuRand(c) * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(cpuRand(c) * 4)];
>>>>>>> REPLACE
<<<<<<< SEARCH
t.hp <= ((DTC_RANGE[c.fighter] || {})[t.fighter] || DTC_HI) && Math.random() < CPU_DTCOMBO[
=======
t.hp <= ((DTC_RANGE[c.fighter] || {})[t.fighter] || DTC_HI) && cpuRand(c) < CPU_DTCOMBO[
>>>>>>> REPLACE
<<<<<<< SEARCH
a.t > 15 + Math.floor(Math.random() * 25)) { const k = Math.floor(Math.random() * 4);
=======
a.t > 15 + Math.floor(cpuRand(c) * 25)) { const k = Math.floor(cpuRand(c) * 4);
>>>>>>> REPLACE
<<<<<<< SEARCH
if (a.type === 'grabbed' && Math.random() < 0.25)
=======
if (a.type === 'grabbed' && cpuRand(c) < 0.25)
>>>>>>> REPLACE
<<<<<<< SEARCH
a.t >= 10 && Math.random() < 0.06) {   // M1-DEF-06c: lie a little, then getup / roll toward / roll away / getup attack
              const k = Math.floor(Math.random() * 4);
=======
a.t >= 10 && cpuRand(c) < 0.06) {   // M1-DEF-06c: lie a little, then getup / roll toward / roll away / getup attack
              const k = Math.floor(cpuRand(c) * 4);
>>>>>>> REPLACE
<<<<<<< SEARCH
if (Math.random() < 0.018 && c.onGround && ad > 70 && ad < 220) {
      const full = Math.random() >= 0.55;
=======
if (cpuRand(c) < 0.018 && c.onGround && ad > 70 && ad < 220) {
      const full = cpuRand(c) >= 0.55;
>>>>>>> REPLACE
<<<<<<< SEARCH
if (Math.random() < CPU_DD[cpuLevelNum() - 1]) M.ddT = DD_MIN + Math.floor(Math.random() * 50);
=======
if (cpuRand(c) < CPU_DD[cpuLevelNum() - 1]) M.ddT = DD_MIN + Math.floor(cpuRand(c) * 50);
>>>>>>> REPLACE
<<<<<<< SEARCH
!inp.jumpPressed && Math.random() < 0.1)
=======
!inp.jumpPressed && cpuRand(c) < 0.1)
>>>>>>> REPLACE
