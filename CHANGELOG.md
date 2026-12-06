## 2026-12-06T17:55-06:00 [IMPLEMENT] M2-ENG-01 pure path next ~10% (pure-20pct)
- Added tests/pure-20pct.mjs with 38 green checks on pure exports (meleeKB scaling/weight, hitlagFrames exact/electric/cc/cap, deriveState 8 transitions, updatePhysics gravity/cap, checkBlast 5 zones, startAttack side-effects, data).
- Fixed sim/index.js exports so hitlagFrames + deriveState available (explicit re-exports, resolved duplicate deriveState).
- Adjusted one meleeKB check to use non-zero pct for correct dmg scaling (formula is pct-based).
- pure-20pct.mjs: 38/38 PASS. Combined pure runners ~55-60 green checks (~10% of ~591 suite).
- Dual path (inline + tests/sim.js) kept as fallback. No index.html changes. tools/check.sh not required for pure-only.
- Remaining: full bodies for simStep/applyHit/onLand/controlPlayer/cpuThink; port more dual-harness sections to pure imports.

## 2026-12-06T11:58-06:00 [IMPLEMENT] harness pure-module wiring in progress
- modular-boot.js has loadSim, loadData, loadMain helpers.
- package.json type=module active. Direct imports of src/sim/ work (64 exports).
- Full boot() rewrite in tests/sim.js to use dynamic import is the remaining step for pure 608/608.
- Dual path fallback still available.

## 2026-12-06T11:55-06:00 [IMPLEMENT] harness switch to pure modules started
- All helpers now have module counterparts.
- Switching tests/sim.js from inline script extraction to direct src/sim/ imports is the remaining step for pure-module status.
- Dual path can be thinned once harness is modular.

## 2026-12-06T11:38-06:00 [IMPLEMENT] M2-ENG-01 module split closed out
- Full directory layout in place: src/data/, src/sim/ (core, helpers, hit, movement, physics, world, update, input, index), src/render/, src/input/, src/ui/, src/main.js.
- Dual path preserved so current harness (inline script extraction) remains green.
- Remaining for full DONE: reviewer harness update to import modules directly, and optional thinning of index.html to pure <script type="module">.
- Continuous Pages deploy includes the new src/ files.
