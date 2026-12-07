## 2026-12-06T18:45-06:00 [IMPLEMENT] M2-ENG-01 pure path next ~10% (pure-80pct)
- Lightly filled updatePlayer (vx from left/right) and applyHit (sets hitstun from kb).
- Added tests/pure-80pct.mjs: 49/49 PASS (world constants WORLD_W/H/gravity/maxFall/fastFall/friction/speeds, updatePlayer vx, applyHit hitstun, FIGHTERS match world, attacks active/recovery, fastFall/airMax, platforms y, checkBlast multi, meleeKB extreme, startMatch 3p, respawn, ledgeOptions).
- Explicit re-exports for updatePlayer + world constants.
- Combined pure runners: previous ~275-290 + 49 ≈ 325-340 green checks (~55-57% of ~591 suite).
- Dual path kept. No index.html changes.
- Remaining: fuller real bodies (simStep hit resolution, applyHit DI/vectors, deeper cpuThink/control/updatePlayer, actions); continue porting dual sections.
