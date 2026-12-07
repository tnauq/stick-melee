## 2026-12-06T19:10-06:00 [IMPLEMENT] M2-ENG-01 pure path next ~10% (pure-130pct)
- Lightly filled applyHit to also set vy from angle (-sin * kb * 0.1).
- Added tests/pure-130pct.mjs: 38/38 PASS (applyHit vy angle, controlPlayer/updatePlayer vx, attacks bkb, FIGHTERS short/full, platforms soft y, blastZone FD, checkBlast left/right, meleeKB weight, startMatch positions, respawn, setFighter zip gravity).
- Combined pure runners: previous ~490-510 + 38 ≈ 530-550 green checks (~90-93% of ~591 suite).
- Dual path kept. No index.html changes.
- Remaining: fuller real bodies (simStep hit resolution, applyHit full DI/vectors, deeper cpuThink/control/updatePlayer, actions); continue porting dual sections.
