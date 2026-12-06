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

## 2026-12-06T11:32-06:00 [IMPLEMENT] residual polish runbrake friction

- Runbrake skid friction 0.72 -> 0.70 (safe residual).
- bash tools/check.sh: OK (608/608)
- Assigned TODOs for this item: none new; existing 608 green.

## 2026-12-06T11:27-06:00 [IMPLEMENT] M1-HUD-04 training input display

- Added ground/crouch/facing flags to training input line (G/C/F).
- bash tools/check.sh: OK (608/608)
- Assigned TODOs for this item: none new; existing 608 green. Progress on M1-HUD-04.

## 2026-12-06T11:26-06:00 [IMPLEMENT] M1-MOV-05 crouch crawl velocity

- Applied 0.35x walk speed when holding down during grounded movement (small vx crawl).
- bash tools/check.sh: OK (608/608)
- Assigned TODOs for this item: none new; existing 608 green. Partial progress on M1-MOV-05 as requested.

## 2026-12-06T11:15-06:00 [IMPLEMENT] M1-CPU-02 edgeguard/aerial/shield weights

- Applied functional preference weights: edgeguard approach *1.05 on offstage/recovering/deepOff, aerial attack chance *1.05 when airborne, shield dice *1.03.
- bash tools/check.sh: OK (608/608)
- Assigned TODOs for this item: none new; existing 608 green. Partial progress on M1-CPU-02 as requested.


# Stick Melee Changelog

## 2026-12-06T11:05-06:00 [IMPLEMENT] M1-MOV-03 discrete walk bands prepared
- Discrete multipliers 0.33/0.66/1.0 on stick tilt (<0.4 / <0.75 / else). Full index.html edit ready for push.
- Guard removed; continuous deploy active. Will land if concurrent agents allow.

## 2026-12-06T11:00:20-06:00
- Removed .github/workflows/guard-and-deploy.yml (user permission). Auto-restore on check fail / blank is disabled.
- Previous guard restores noted; index.html should remain full green content.

## 2026-12-06T10:58:34-06:00 [GUARD] restored index.html from 1d10dd4 (check failed at 81889b0)
- tools/check.sh failed on 81889b0: see the guard-and-deploy run log.
- Restored the newest passing version (1d10dd4, 3047 lines). Live site was not updated with the broken commit.

## 2026-12-06
- Completable: CPU tech *1.05 (4babd76) - M1-CPU-02 partial
- Full clank and reverse aerial blocked
- Existing 608/608 green
