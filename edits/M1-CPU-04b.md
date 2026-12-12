ITEM: M1-CPU-04b
CHANGELOG:
- Added CPU dash-dance at the edge of range for level >= 7: dice for window of 40-89 updates then DD_COOL cooldown
- TODO: M1-CPU-04b: 20 trials from 185 away: level 10 >= 25%, level 7 >= 10% of first 120 updates in initial dash 80-220 away; every trial within 90 within 200 updates; level 5 < 5%
- Deviation: none
<<<<<<< SEARCH
const CPU_ANCHORS = [
=======
const CPU_DD = [0, 0, 0, 0, 0, 0, 0.4, 0.55, 0.7, 0.85], DD_MIN = 40, DD_COOL = 60;   // M1-CPU-04b: dash-dance dice by level, shortest window, cooldown in updates (estimates, GDD deviations)
const CPU_ANCHORS = [
>>>>>>> REPLACE
<<<<<<< SEARCH
    // M1-CPU-01b2b: target below while standing on a soft platform: flick the stick down to drop through (no jump, no attack this update)
=======
    if (M.ddT > 0 && (ad < 80 || !c.onGround)) { M.ddT = 0; M.ddCool = DD_COOL; }   // M1-CPU-04b: the opponent came close or the CPU left the ground: end the dash-dance
    if (M.ddT > 0) { if (--M.ddT === 0) M.ddCool = DD_COOL; cpuStick(inp, Math.floor(M.ddT / 8) % 2 ? -dir : dir, 0); inp.jump = inp.jumpPressed = false; M.jumpHold = 0; }   // full stick toward the opponent 8 updates, away 8; no jumps
    else if (M.ddCool > 0) M.ddCool--;   // cooldown: the CPU approaches as before
    else if (cpuLevelNum() >= 7 && c.onGround && t.onGround && ad > 90 && ad < 200) { M.ddCool = DD_COOL; if (Math.random() < CPU_DD[cpuLevelNum() - 1]) M.ddT = DD_MIN + Math.floor(Math.random() * 50); }   // one dice, then DD_COOL updates before the next
    // M1-CPU-01b2b: target below while standing on a soft platform: flick the stick down to drop through (no jump, no attack this update)
>>>>>>> REPLACE
