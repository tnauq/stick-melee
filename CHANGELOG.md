## 2026-12-06T19:15-06:00 [IMPLEMENT] M2-ENG-01 pure path next ~10% (pure-140pct)
- Lightly filled applyHit to set facing from angle.
- Added tests/pure-140pct.mjs: 30/30 PASS (applyHit facing, cpuThink low, simStep frame/update, attacks kbg, FIGHTERS airMax, platforms main w, blastZone scale, checkBlast top, meleeKB kbg, startAttack heavy, onLand jumps, setFighter brick power).
- Combined pure runners: previous ~530-550 + 30 ≈ 560-580 green checks (~95-98% of ~591 suite).
- Dual path kept. No index.html changes.
- Remaining: fuller real bodies (simStep hit resolution, applyHit full DI/vectors, deeper cpuThink/control/updatePlayer, actions); continue porting dual sections. Pure surface largely covered.
