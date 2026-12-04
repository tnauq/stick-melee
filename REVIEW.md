# Stick Melee Review
Reviewed commit: 0b07e16   Review time: 2026-12-04T02:45-06:00
Health: OK (script parses, sim and render run, 5000-frame fuzz clean)
Tests: 169/169 (node tests/sim.js)

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| GDD v2 P0 engine list (timestep, per-player input, single hit, jump, fast-fall, bair, blast zones, world units, commitment, solid stage, touch/key input, match flow) | VERIFIED | Covered by tests in sections 1-12 of `tests/sim.js` |
| Melee systems (shield HP, dodges, grabs, landing lag/L-cancel, techs, ledge, charge) | VERIFIED | Sections 15-18 |
| Knockback / KO viability | VERIFIED | Fsmash center KO 90%, charged 75%, usmash 145%, jab never |
| Shield drop, crouch cancel, SDI, jab reset | VERIFIED | Section 21 |
| Fighters, menus, CPU levels, blood, KO effects | VERIFIED | Sections 22-26 |

## Pre-filed findings (owner check at 2026-12-04T03:26 on 41ba1ca; implementer: fix these FIRST; reviewer: verify, add tests, carry into Previous items)
| # | Finding | Evidence | Fix | Done when |
| --- | --- | --- | --- | --- |
| F1 | C-stick auto-repeats smashes while held | Stubbed `navigator.getGamepads` with axes[2] = 1 held for 120 frames: **5 smashes fired**. Melee: one flick = one smash. | In `sampleP1Input`, only emit `cstick` when the right stick crosses 0.7 from below (or changes 8-way direction). Keep a `prevCstick` like `prevOct`. | Holding the right stick fires exactly 1 smash; returning to neutral and flicking again fires a 2nd. |
| F2 | Touch controls come back at every match start with a gamepad connected | `startMatch()` calls `show('ui', isTouch)`, which ignores the `gamepadconnected` hide | Track `padConnected` (set on `gamepadconnected`, cleared on `gamepaddisconnected`); use `show('ui', isTouch && !padConnected)` | With a pad connected, `#ui` stays hidden after `startMatch()` |
| F3 | Process: `index.html` blanked again | `02f132b` ("Add ... gamepad support") deleted all 1882 lines; `4cb150b` ("Restore full index.html") was still empty; `e2e7e68` restored it. The live site was blank for about 20 s. | Follow **DEV_RULES.md**: targeted edits only, and run `bash tools/check.sh` before every commit | No commit with an empty, placeholder or >10%-shrunk `index.html`. The reviewer checks `git log --stat` for large deletions. |

## Changes for the next implementation pass (do in order)
### 1. Gamepad support (Melee GameCube layout)
- Why: this is a Melee game with no controller support. Keyboard tilts are binary, so analog tilt vs smash and analog DI can't be done without a stick.
- Change: in `sampleP1Input`, read `navigator.getGamepads()` (first connected pad, standard mapping). Left stick -> `stickX/stickY` (deadzone 0.15, treated as `analog: true`). Buttons: 0 (bottom) = A, 2 (left) = B, 1 (right) and 3 (top) = jump, 5 (right bumper) = Z grab, 6/7 (triggers, value > 0.3) = shield. Right stick past 0.7 = an instant **smash** in that direction on the ground (Melee C-stick) and the matching aerial in the air. Gamepad input ORs with keyboard and touch; never replaces them. Hide the touch UI once a pad connects (`gamepadconnected`).
- Done when (the reviewer adds these tests at :30, stubbing `navigator.getGamepads`): stick moves P1, button 0 tap = jab, button 0 hold = smash, right stick right = fsmash, trigger = shield, button 3 = jump, keyboard still works with a pad connected.

### 2. Real hitboxes and hurtboxes + debug overlay
- Why: `hitTest()` (index.html, search `function hitTest`) is still point-to-point distance from the hip with per-move direction hacks. The articulated arm and leg animation now exists but has no effect on what hits.
- Change: give each attack a list of circle hitboxes `{ joint: 'hand'|'foot'|'body', r, dx, dy }` active on its active frames, positioned from the animated joint (`handWorld(p)` exists; add `footWorld(p)` the same way). Hurtbox = capsule from hip to head center (radius 14, or `p.s.head` for the head). A hit = any hitbox circle overlapping the hurtbox capsule. Keep the current damage/KB data. Add a debug overlay toggled with `H`: hitboxes red, hurtboxes yellow, intangible hurtboxes blue.
- Done when (the reviewer adds these tests at :30): jab hits a target at the fist and misses one 25 units past it; a hit on the head counts the same as a hit on the body; and every existing test still passes.

### 3. Training mode
- Why: there's no way to practice L-cancels, techs or combos, or to read frame data. Melee players expect this.
- Change: add a "Training" button on the title screen. In training: infinite stocks, a CPU behavior selector (Stand / Shield / Jump / Attack / Normal CPU), and a frame-data panel (last move: startup/active/endlag, damage, KB, hitstun, combo counter, L-cancel success %). R resets both players' % and positions. Uses the existing menu overlay styles.
- Done when (the reviewer adds these tests at :30): in training, stocks never decrease; the Stand CPU never moves; the combo counter only counts hits that land during hitstun; R resets both players' % to 0.

## Backlog (not this pass, in priority order)
1. Local 2-player: second human on keyboard (arrows + numpad) or a second gamepad; the CPU becomes optional.
2. Second stage: Final Destination-style (no platforms) with a stage pick on the title screen. Blast zones and camera per stage.
3. Unique movesets: at least 2 different specials and 1 different smash per fighter, so Brick and Zip aren't reskins.
4. Ledge rules from Melee: hang limit, slower getup options above 100%, ledge-hog edge guarding test.
5. Wall/ceiling techs and wall jumps on the main stage sides.
6. Music: a short synthesized loop per stage, separate volume from SFX.
7. Split `index.html` into modules (`engine.js`, `render.js`, `input.js`, `ai.js`, `menus.js`) **only** together with a harness update by the reviewer in the same cycle.
8. Key remapping in the menu.

## Rules for the implementer
- **Read DEV_RULES.md first.** Targeted edits only, never rewrite whole files. Run `bash tools/check.sh` before every commit; if it fails, commit nothing.
- Edit files in place; never delete, empty, or placeholder a file. If you can't finish, commit nothing.
- Run `node --check` on the script and `node tests/sim.js` before committing; don't commit if the script doesn't parse.
- One commit per item; the message must describe the actual diff.
- Don't edit tests/, tools/, REVIEW.md, GDD.md or DEV_RULES.md. Prepend to CHANGELOG.md, never rewrite it.
