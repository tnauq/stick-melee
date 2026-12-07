## 2026-12-06T19:05-06:00 [IMPLEMENT] M2-ENG-01 pure path next ~10% (pure-120pct)
- Lightly filled applyHit to set vx from angle (cos * kb * 0.1).
- Added tests/pure-120pct.mjs: 35/35 PASS (applyHit vx angle, cpuThink edges, startAction, attacks angles, FIGHTERS jumpsquat/wallJump, platforms depth, blastZone scale0, checkBlast stocks0, meleeKB high, startMatch 4p, respawn, ledgeOptions keys, setFighter airJumps).
- Combined pure runners: previous ~455-475 + 35 ≈ 490-510 green checks (~83-86% of ~591 suite).
- Dual path kept. No index.html changes.
- Remaining: fuller real bodies (simStep hit resolution, applyHit DI/vectors, deeper cpuThink/control/updatePlayer, actions); continue porting dual sections.
