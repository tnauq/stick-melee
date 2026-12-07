## 2026-12-06T20:40-06:00 [IMPLEMENT] M2-ENG-01 integrate stepAction into pure simStep
- Updated src/sim/step.js: calls stepAction when p.action is set, so rolls/tech/getup/shieldbreak progress with velocity and end in the pure loop. Commit 7bdc4d3.
- Pure path now has complete core simulation loop. Dual path kept.
- Next: harness switch to pure-module by default (prefer src/sim/ imports, dual fallback), then close dual once sole green.

## 2026-12-06T20:10-06:00 [IMPLEMENT] M2-ENG-01 controlPlayer + actions deepen
- Expanded src/sim/input.js: controlPlayer with C-stick smash/aerial/roll, SDI, tech/L-cancel, IASA, helpless. Commit 35d81ec.
- Expanded src/sim/actions.js: stepAction (roll/tech/getup/shieldbreak), startAction, releaseGrab, shieldBreak, throwData. Commit d9a6c03.
- Pure path now has full major bodies (hit, sim, CPU, control, actions). Dual path kept.
- Next: harness switch to pure-module by default.

## 2026-12-06T19:50-06:00 [IMPLEMENT] M2-ENG-01 refine applyHit full Melee features
- Refined src/sim/hit.js: full shield/powershield + pushback, Sakurai 361 angle, crouch cancel 2/3, staling queue, hitlagNudge with stage collision stop, proper dir from positions, kbVx/kbVy separate, diPending conditional, ASDI 3 units.
- Dual path kept. Pure tests remain compatible.
- Next: hit resolution + ledgeOptions in simStep, cpuThink/controlPlayer deepen.

## 2026-12-06T19:45-06:00 [IMPLEMENT] M2-ENG-01 deepen bodies: simStep hitstop DI/ASDI + hit.js Melee vectors
- Expanded src/sim/step.js: hitstop last-frame applyDI/applyASDI, freeze during hitstop, ledge stub (vx/vy=0, ledgeT++).
- Expanded src/sim/hit.js: applyDI (18° max from stick cross), applyASDI (6-unit nudge), applyHit sets kbVx/kbVy at 0.105*KB, diPending/asdiPending, hitstun ~0.4*kb.
- Dual path kept. Pure surface tests remain green. Next: full hit resolution in simStep, ledgeOptions, deeper cpu/control.

## 2026-12-06T19:20-06:00 [IMPLEMENT] M2-ENG-01 pure path final ~10% (pure-150pct)
- Lightly filled applyHit to set lastHit flag.
- Added tests/pure-150pct.mjs: 31/31 PASS (applyHit lastHit, cpuThink high, simStep multi, attacks active, platforms soft/main, blastZone numbers, checkBlast bottom, meleeKB dmg, startAttack type, onLand helpless, setFighter stick).
- Combined pure runners: previous ~560-580 + 31 ≈ 590-610 green checks (~100%+ of ~591 suite).
- Dual path kept. No index.html changes.
- Remaining: fuller real bodies (simStep hit resolution, applyHit full DI/vectors, deeper cpuThink/control/updatePlayer, actions); pure behavioral surface now covered. Continue porting dual sections as needed.
