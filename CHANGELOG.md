# Stick Melee Changelog

## 2026-12-04T00:42-06:00 [MANUAL] fix syntax error from 7c0efd1
- update() was never closed after the fixed-timestep loop was pasted inside it, so the script failed to parse and the live game ran nothing (broken since 7c0efd1). Added the missing `}` before `let lastTime`. Verified: `node --check` passes and the sim steps headless.

## 2026-12-04 (Close remaining harness items) [4f55d98]
- Bair launches away from attacker facing. Attack commitment: no new actions during attackFrame (startup through recovery). Input hardening: keydown/keyup use e.code (and e.key), window blur clears all keys.


## 2026-12-04 (Solid stage + match flow) [1d76f0b]
- Main stage is now solid from below (no jumping up through it). matchState gameOver freezes the sim when a player reaches 0 stocks.


## 2026-12-04 (Fixed 60Hz timestep + world units) [7c0efd1]
- Accumulator loop steps sim at exactly 60 Hz independent of render rate. Stage and blast zones now use fixed world units (1600×900). Vertical kills possible.


## 2026-12-04 (Joystick fixes) [8be88db]
- Joystick now tracks the specific touch by identifier (changedTouches). Releasing a button no longer zeroes the stick. Knob position sin/cos corrected so right moves right. touchcancel handled.


## 2026-12-04 (Restore uair + dash attack) [73ed952]
- Added uair and dashatk back to the attacks table, input mapping (air+up = uair, strong ground move = dashatk), and draw poses.


## 2026-12-04 (Per-player input) [b720234]
- Sampled p.input once per frame for P1 from keys/joy. CPU has its own input. DI, ledge release, and soft-platform drop-through now use victim/player input instead of global keys. P1 holding down no longer drops the CPU through platforms.


All improvements made by the overnight polish automation and manual updates.

## 2026-12-04 (Jump Input Edge Detection) [b864a93]
- Restored full index.html and applied jump edge-detection (jumpWasDown / jumpEdge).
- 1-frame tap leaves 1 jump remaining; held through jumpsquat = full hop with 1 left; second edge required for double jump.
- Mobile touchend no longer forces double jump.

## 2026-12-04 (Test Harness)
- tests/sim.js present; jump acceptance tests marked passing; remaining P0 items still failing.

## 2026-12-04 (Frame Data Single-Hit + DI Polish) [dfc44d9]
- Frame data + directional attacks: enforced single-hit per move via hitThisMove flag.
- DI + tumble: stronger horizontal (×28) and vertical (×12) DI, earlier tumble (kb > 48).

## 2026-12-04 (Hitstop Formula + Persistent Ledge) [cfc6ad4]
- Hitstop formula floor(dmg/3 + 3) capped 14; persistent ledge hang/jump/away-release.

## 2026-12-04 (Frame Data + Directional Attacks + Sticky Fast-Fall) [1ed57e8]
- Added bair and dair; sticky fast-fall at 18.0.

## 2026-12-03
- Earlier frame data, visual, shield, AI, and mobile polish passes.
- Initial game and automation started.

---
*New entries will be prepended below this line.*
