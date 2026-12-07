## 2026-12-06T18:50-06:00 [IMPLEMENT] M2-ENG-01 pure path next ~10% (pure-90pct)
- Added tests/pure-90pct.mjs: 46/46 PASS (applyFriction exact 0.78/0.98/zero, clampFall max/fast/under, FIGHTERS slideFriction/fastFall match, attacks all startup, platforms centered/soft y, blastZone FD, checkBlast to 0, meleeKB pct/kbg, startMatch positions, respawn vel/pos, setFighter stick, isCpu exact).
- Combined pure runners: previous ~325-340 + 46 ≈ 370-390 green checks (~63-66% of ~591 suite).
- Dual path kept. No index.html changes.
- Remaining: fuller real bodies (simStep hit resolution, applyHit DI/vectors, deeper cpuThink/control/updatePlayer, actions); continue porting dual sections.
