# Stick Melee Review
Reviewed commit: 41ba1ca   Review time: 2026-12-04T03:42-06:00
Health: OK (index.html 1928 lines, script parses, 186/186 checks, 5000-frame fuzz + 3000-frame pad fuzz clean)
Tests: 186/186 (node tests/sim.js); TODO 1/19 for the items below (printed as TODO-PASS/TODO-FAIL, not counted)
DEV_RULES violations since last review: `02f132b` ("Add Melee GameCube gamepad support") changed index.html 1882 -> 1 line (`PLACEHOLDER_WILL_FAIL`); `4cb150b` ("Restore full index.html") was still 1 line (a note pointing to a local file). `e2e7e68` restored it at 1928 lines. Live file broken 03:15:10 -> 03:15:31 CST (21 s). Both commit messages describe changes their diffs don't contain. This happened before DEV_RULES.md existed; no implementer commit since.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. Gamepad support | VERIFIED (with bugs F1/F2) | 16 new checks in section 27 of `tests/sim.js`: left stick moves 264 units in 30 frames; a 0.1 tilt inside the deadzone moves 0.00; stickX 0.4 is analog; button 0 tap = jab, hold 12 = fsmash; button 2 = nspecial; right stick right = fsmash facing right, up = usmash, back in air = bair; trigger 7 = shield, 0.2 releases; buttons 1 and 3 jump; Z grabs; keyboard still moves 156 units with a pad connected; 3000-frame random-pad fuzz clean. |
| 2. Real hitboxes/hurtboxes + overlay | NOT ATTEMPTED | `function hitTest` is still distance + per-move direction checks; no `footWorld`, no `hitboxes` on any of 17 attacks. |
| 3. Training mode | NOT ATTEMPTED | No `gameMode`/`training`; in a "training" startMatch, a blast-zone fall costs a stock (3 -> 2). |
| F1 C-stick auto-repeat | FAILED | Right stick held 120 frames = **5 smashes**; release + 2nd flick = 8 total (target 1 and 2). |
| F2 touch UI returns at match start | FAILED | Touch device, `gamepadconnected` fired, then `startMatch()`: `#ui` not hidden. |
| F3 index.html blanked | OPEN (process) | See violations line. `tools/check.sh` now also fails when index.html is under 90% of the longest version in the last 30 commits (so a blank HEAD can't be "restored" by a rewrite) and when reviewer-owned files are changed. Verified: it blocks an 11-line file committed after a blank commit. |

## Changes for the next implementation pass (do in order)
### 1. Gamepad fixes: one smash per C-stick flick, touch UI, Start button
- Why: F1 (5 smashes from one held flick: `controlPlayer` re-fires `inp.cstick` on every frame the player is free) and F2 (`startMatch()` calls `show('ui', isTouch)`). Also a pad-only player can't pause or start a match: button 9 isn't read anywhere.
- Change:
  - In `sampleP1Input`, keep `let prevCstickDir = -1;` (8-way index of the right stick past 0.7, -1 when below). Emit `cstick` only when the direction is >= 0 and differs from `prevCstickDir`.
  - `let padConnected = false;` set true on `gamepadconnected`, false on `gamepaddisconnected` (add that listener). In `startMatch()` use `show('ui', isTouch && !padConnected)`.
  - Add `pollPadButtons()` called at the top of `loop(now)` (before the update while-loop, every rAF, so it works on menus). Edge-triggered on button 9: `'menu'` or `'gameOver'` -> `startMatch()`; `'playing'`/`'paused'` -> `togglePause()`. Keep its own `prevStart` flag.
- Done when (TODO lines in section 28): holding the C-stick 120 frames fires exactly 1 smash and a 2nd flick fires a 2nd; with a pad connected on a touch device `#ui` stays hidden after `startMatch()` and shows again after disconnect; Start pauses, stays paused while held 20 frames, resumes on the next press; Start on the title menu starts a match.

### 2. Joint hitboxes + capsule hurtboxes + debug overlay
- Why: `function hitTest` checks distance from the hip with per-move hacks (`dist > 70`, `Math.abs(dy) < 40`...). The animated arms and legs don't decide what hits.
- Change (use these exact names; the tests call them):
  - `attacks[t].hitboxes = [{ joint: 'hand'|'foot'|'body', r, dx, dy }]` for all 17 attacks (`dx` mirrored by `p.facing`). Nair and dsmash need a circle on each side (`joint: 'body'`).
  - `footWorld(p)` like `handWorld(p)` (near foot, from `legJoints`).
  - `activeHitboxes(p)` -> `[{ x, y, r }]` world circles, `[]` unless `startup < attackFrame <= startup + active`.
  - `hurtCapsule(p)` -> `{ x1, y1, x2, y2, r: 14 }` from the feet midpoint (lower end, y1) to the head center (y2), so low moves still hit standing players.
  - `circleHitsCapsule(cx, cy, cr, cap)`: point-to-segment distance <= cr + cap.r.
  - `hitTest(a, b, type)` = any `activeHitboxes(a)` circle hits `hurtCapsule(b)`. Keep the damage/KB data and launch directions (bair still sends away).
  - `let debugHitboxes = false;` KeyH toggles it in the keydown handler; `render()` draws hitboxes red, hurtboxes yellow, intangible ones blue.
  - Tune radii until every existing check still passes (KO % targets, "jab does not hit behind", "nair hits behind", utilt/usmash hit adjacent).
- Done when (TODO lines in section 29): the functions exist; all 17 attacks have hitboxes; every attack hits a capsule placed through its first hitbox; no hitbox is active during startup; jab hits at the fist and misses 25 units past its reach; the capsule runs feet -> head, 70-100 long, r 10-18; `circleHitsCapsule` hits the top-of-head and side-of-body edges and misses 10 units outside; KeyH toggles `debugHitboxes` and render doesn't throw; all 186 checks still pass.

### 3. Training mode
- Why: no way to practice L-cancels, techs or combos, or to read frame data.
- Change (exact names; the tests call them):
  - `let gameMode = 'versus';` `startMatch(opts)` sets `gameMode = opts.mode || 'versus'`. A title-screen "Training" button calls `startMatch({ mode: 'training' })`.
  - `const training = { cpuMode: 'cpu', combo: 0, lastMove: null, lc: { ok: 0, total: 0 } };` `cpuMode` is `'stand'|'shield'|'jump'|'attack'|'cpu'`, picked on the pause menu in training. `'stand'`: P2 gets an all-false input and no CPU logic. `'shield'`: holds shield. `'jump'`: jumps whenever grounded. `'attack'`: jabs every 40 frames. `'cpu'`: normal CPU.
  - In training, a blast-zone KO respawns without decrementing `stocks` and never reaches `gameOver`.
  - Combo: in `applyHit`, if the victim had `hitstun > 0` before the hit, `training.combo++`, else `training.combo = 1`.
  - `training.lastMove = { type, startup, active, recovery, dmg, kb, hitstun }` on every hit P1 lands. Count L-cancel attempts/successes in `lc`.
  - KeyR in training: both `hp = 0`, spawn positions, velocities 0.
  - A frame-data panel (top-left, menu overlay styles) shows lastMove, combo and L-cancel %.
- Done when (TODO lines in section 30): `gameMode` is `'training'`, and `'versus'` again after a normal start; the Stand CPU moves < 1 unit and never attacks/shields/jumps in 300 frames; the Shield CPU shields; blast-zone falls keep 3 stocks and `'playing'`; a 2nd utilt during hitstun -> combo 2, a hit after hitstun -> 1; lastMove records utilt startup/dmg/hitstun; R resets both to 0% and spawn x within 2 units.

## Backlog (not this pass, in priority order)
1. C-stick while shielding should roll (side) / spot dodge (down), like Melee. Now it does nothing (measured: no attack, no action).
2. Local 2-player: second human on keyboard (arrows + numpad) or a second gamepad; the CPU becomes optional.
3. Second stage: Final Destination-style (no platforms) with a stage pick on the title screen. Blast zones and camera per stage.
4. Unique movesets: at least 2 different specials and 1 different smash per fighter.
5. Ledge rules from Melee: hang limit, slower getup options above 100%, ledge-hog test.
6. Wall/ceiling techs and wall jumps on the main stage sides.
7. Music: a short synthesized loop per stage, separate volume from SFX.
8. Gamepad menu navigation (stick/D-pad + A on the title-screen options) and key/button remapping.
9. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle.

## Rules for the implementer
- Read DEV_RULES.md first. Targeted edits only, never rewrite whole files. Run `bash tools/check.sh` before every commit; if it fails, commit nothing.
- One commit per item, only when complete; the message must describe the actual diff.
- An item is complete when its TODO lines in `node tests/sim.js | grep TODO` say TODO-PASS. Quote that output in your CHANGELOG entry.
- Don't edit tests/, tools/, REVIEW.md, GDD.md or DEV_RULES.md. Prepend to CHANGELOG.md, never rewrite it.
