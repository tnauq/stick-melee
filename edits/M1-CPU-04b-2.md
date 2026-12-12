ITEM: M1-CPU-04b
CHANGELOG:
- Add CPU_DD dice, DD_MIN=40, DD_COOL=90 constants for level >=7 dash-dance at edge of range
- Insert dash-dance window logic in cpuThink neutral branch (end on close/air, stick flip every 8, cooldown, dice)
- TODO: M1-CPU-04b: level 10 >=25%, level 7 >=10% initial dash 80-220 away in first 120 updates from 185; every trial within 90 in 200; level 5 <5%
- Deviation: none

<<<<<<< SEARCH
const CPU_ANCHORS = [
=======
const CPU_DD = [0, 0, 0, 0, 0, 0, 0.4, 0.55, 0.7, 0.85], DD_MIN = 40, DD_COOL = 90;   // M1-CPU-04b: dash-dance dice by level, shortest window, cooldown in updates (estimates, GDD deviations)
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
