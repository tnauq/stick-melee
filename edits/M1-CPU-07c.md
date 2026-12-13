ITEM: M1-CPU-07c
CHANGELOG:
- Added DTC_RANGE table per thrower/victim for down-throw follow-up percent limits
- Updated cpuThink hold dice to use DTC_RANGE[c.fighter][t.fighter] || DTC_HI
- TODO: M1-CPU-07c: level 10: Brick CPU combos a Stick at 25-50 % >= 8 / 12; Stick CPU combos a Brick at 51-55 % and a Zip at 55-75 % >= 8 / 12 each; a Brick CPU down-throws a Zip at 44-50 % <= 6 / 12; DTC_RANGE as specified
- Deviation: none
<<<<<<< SEARCH
const CPU_DTCOMBO = [0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.9], DTC_LO = 25, DTC_HI = 50;   // M1-CPU-07b: down-throw follow-up dice per grab by level; target percent range (estimates, GDD deviations)
=======
const CPU_DTCOMBO = [0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.9], DTC_LO = 25, DTC_HI = 50, DTC_RANGE = { stick: { stick: 50, brick: 55, zip: 75 }, brick: { stick: 50, brick: 55, zip: 40 }, zip: { stick: 50, brick: 55, zip: 75 } };   // M1-CPU-07b: down-throw follow-up dice per grab by level; target percent range (estimates, GDD deviations) M1-CPU-07c: DTC_RANGE[thrower][victim] = highest percent
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (a.type === 'hold' && M.dtGo == null) M.dtGo = !dummy && cpuLevelNum() >= 9 && t.hp >= DTC_LO && t.hp <= DTC_HI && Math.random() < CPU_DTCOMBO[cpuLevelNum() - 1];   // M1-CPU-07b
=======
    if (a.type === 'hold' && M.dtGo == null) M.dtGo = !dummy && cpuLevelNum() >= 9 && t.hp >= DTC_LO && t.hp <= ((DTC_RANGE[c.fighter] || {})[t.fighter] || DTC_HI) && Math.random() < CPU_DTCOMBO[cpuLevelNum() - 1];   // M1-CPU-07b M1-CPU-07c: per-fighter range
>>>>>>> REPLACE
