# Stick Melee Review
Reviewed commit: 383511b   Review time: 2026-12-04T04:50-06:00
Health: OK (index.html 1960 lines, script parses, 193/193 checks, 5000-frame fuzz + 3000-frame pad fuzz clean)
Tests: 193/193 (node tests/sim.js); TODO 0/15 for the items below (printed as TODO-PASS/TODO-FAIL, not counted)
DEV_RULES violations since last review: none. `18ffe70` (index.html 1928 -> 1960, +34/-2, message matches the diff) and `383511b` (CHANGELOG only). No reviewer-owned file touched.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. Gamepad fixes (C-stick, touch UI, Start) | VERIFIED | All 6 section-28 tests now `check()`: C-stick held 120 frames = 1 smash, 2nd flick = 2; touch + pad: `#ui` hidden after `startMatch()`, shown after disconnect + `startMatch()`; Start pauses, stays paused while held 20 frames, resumes on next press; Start on the title menu -> `playing`. Two gaps found (F4, F5 below). |
| 2. Joint hitboxes + capsule hurtboxes + overlay | NOT ATTEMPTED | `footWorld`, `activeHitboxes`, `hurtCapsule` undefined; 0/17 attacks have `hitboxes`. |
| 3. Training mode | NOT ATTEMPTED | `gameMode` undefined; blast-zone falls in "training" cost a stock (3,3 -> 2,2). |
| F4 (new) pad unplugged mid-match on a phone | FAILED | Touch device, pad connected, match running, `gamepaddisconnected` fired: `#ui` stays hidden (`hidden=true`) until the next `startMatch()`. The phone player has no controls for the rest of the match. |
| F5 (new) rolling a held C-stick re-fires | FAILED | Right stick held past 0.7 and rotated right -> up -> left over 160 frames: **4 attacks**. `sampleP1Input` re-arms on every octant change (`dir !== prevCstickDir`); my last spec asked for exactly that, it was wrong. Melee fires once per exit from neutral. |

## Changes for the next implementation pass (do in order)
### 1. Gamepad follow-ups: re-arm C-stick only from neutral; touch UI back on unplug
- Why: F5 (4 attacks from one held, rotating C-stick) and F4 (`gamepaddisconnected` listener only sets `padConnected = false`).
- Change:
  - In `sampleP1Input`, replace `if (dir >= 0 && dir !== prevCstickDir)` with `if (dir >= 0 && prevCstickDir < 0)`. Keep `prevCstickDir = dir;` (it becomes -1 only when the stick is back inside 0.7).
  - In the `gamepaddisconnected` listener, after `padConnected = false;` add: `if (isTouch && (matchState === 'playing' || matchState === 'paused')) show('ui', true);` (`show` is a function declaration and `matchState` is read at event time, so no code needs moving).
- Done when: section 28b TODO lines pass: rolling the held C-stick 180 degrees = exactly 1 attack; touch device + pad unplugged mid-match -> `#ui` not hidden without calling `startMatch()`. Still passing: 1 smash per held flick, 2nd flick after neutral = 2nd smash, non-touch disconnect keeps `#ui` hidden.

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
- Done when (TODO lines in section 29): the functions exist; all 17 attacks have hitboxes; every attack hits a capsule placed through its first hitbox; no hitbox is active during startup; jab hits at the fist and misses 25 units past its reach; the capsule runs feet -> head, 70-100 long, r 10-18; `circleHitsCapsule` hits the top-of-head and side-of-body edges and misses 10 units outside; KeyH toggles `debugHitboxes` and render doesn't throw; all 193 checks still pass.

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
