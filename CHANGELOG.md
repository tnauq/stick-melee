## 2026-12-06T18:30-06:00 [IMPLEMENT] M2-ENG-01 pure path next ~10% (pure-50pct)
- Enhanced applyHit to set hitstop = hitlagFrames(dmg).
- Added tests/pure-50pct.mjs: 47/47 PASS (applyHit hitstop, isCpu true/false edges, setFighter key/s/weight, chooseAttack up/down/none, FIGHTERS slideFriction/head/look/airAccel, STAGES names, platforms properties/soft count, hitlag exact 6/9/12/electric/cc, meleeKB dmg/kbg/bkb edges, startAttack chargeMult, onLand idempotent, checkBlast stocks/hp).
- Explicitly re-exported isCpu + setFighter from helpers.js.
- Combined pure runners: previous ~145-150 + 47 ≈ 190-200 green checks (~32-34% of ~591 suite).
- Dual path kept. No index.html changes.
- Remaining: fuller real bodies (simStep, applyHit DI/vectors, controlPlayer, cpuThink, deeper match/actions); continue porting dual sections.

## 2026-12-06T18:20-06:00 [IMPLEMENT] M2-ENG-01 pure path next ~10% (pure-40pct)
- Added tests/pure-40pct.mjs: 51/51 PASS (onLand side-effects, ledgeOptions, startMatch hp/stocks/positions/state, respawn invincible/vel/pos, showOver, full attack angles/dmgs/jab2, STAGES blast, more FIGHTERS airJumps/short/power/airMax/line, applyFriction air vs ground, deriveState out, hitlag exact edges).
- Explicitly re-exported onLand + ledgeOptions from movement.js.
- Combined pure runners: previous ~95-100 + 51 ≈ 145-150 green checks (~25% of ~591 suite).
- Dual path kept. No index.html changes.
- Remaining: fuller real bodies (simStep, applyHit DI/hitstop/vectors, controlPlayer, cpuThink, full onLand/match); continue porting dual sections.
