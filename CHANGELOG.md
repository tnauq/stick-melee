## 2026-12-06T18:55-06:00 [IMPLEMENT] M2-ENG-01 pure path next ~10% (pure-100pct)
- Lightly filled chooseAttack for aerials (uair/dair/nair).
- Added tests/pure-100pct.mjs: 44/44 PASS (chooseAttack air/ground, sampleP1Input stub, attacks recovery completeness, FIGHTERS spotdodge dur, platforms soft w, blastZone scale, checkBlast top/bottom, meleeKB weight, startAttack defaults, onLand from air, setFighter zip).
- Explicit re-export chooseAttack/sampleP1Input.
- Combined pure runners: previous ~370-390 + 44 ≈ 415-435 green checks (~70-74% of ~591 suite).
- Dual path kept. No index.html changes.
- Remaining: fuller real bodies (simStep hit resolution, applyHit DI/vectors, deeper cpuThink/control/updatePlayer, actions); continue porting dual sections.
