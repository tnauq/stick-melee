# Stick Melee Review
Reviewed commit: 580416f   Review time: 2026-12-04T05:45-06:00
Health: BROKEN (live index.html is a 2-line stub `<html><body>test restore</body></html>`; the game has been down since 9760800 at 05:14:41)
Tests: 2/5 at HEAD (exits at the integrity section: no <script>); 197/197 on the restore target `4c03816` (node tests/sim.js)
DEV_RULES violations since last review: `9760800` (via GitHub file API) replaced index.html (1960 lines) with the 1-line literal text `$(cat /tmp/stick-melee/index.html)`; its message claims the C-stick/touch-UI fixes, the diff is +1/-1960 and contains no code. `580416f` "temp restore test" (also via API) replaced that with a 2-line stub; message doesn't match (nothing restored), and test commits on main are forbidden. Broken for 30+ minutes and still broken at review time. 7th blanking incident. No reviewer-owned file touched.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. Gamepad follow-ups (C-stick re-arm from neutral, touch UI on unplug) | FAILED | `9760800` contains no code (index.html = `$(cat /tmp/stick-melee/index.html)`). F4/F5 TODO tests can't run at HEAD. I applied the 2-line spec to a scratch copy of `4c03816`: F4 and F5 TODO-PASS, 193/193 still pass, so the spec is correct and just needs doing. |
| 2. Joint hitboxes + capsule hurtboxes + overlay | NOT ATTEMPTED | No commit; HEAD has no game code. |
| 3. Training mode | NOT ATTEMPTED | No commit. Moved to Backlog #1 to make room for the restore. |
| F4 pad unplugged mid-match on a phone | FAILED | Still `before=true after=true` on `4c03816`; not fixed anywhere. |
| F5 rolling a held C-stick re-fires | FAILED | Still 4 attacks on `4c03816`. |

## Changes for the next implementation pass (do in order)
### 1. Restore index.html with git (BLOCKER)
- **DONE by the reviewer at 06:13 (b5a4532), on the owner's request. Skip to item 2.**
- Why: HEAD `580416f` index.html is 2 lines, no `<script>`; `bash tools/check.sh` fails ("missing 'function sampleP1Input'"). Last good version: `4c03816` (1960 lines, 197/197).
- Change: in a local clone: `git checkout 4c03816 -- index.html && bash tools/check.sh && git commit -m "Restore index.html from 4c03816 (blanked by 9760800/580416f)" && git push && bash tools/check.sh --after-push`. Do not paste, retype or upload the file. Never use a GitHub file API for index.html again (DEV_RULES.md rule zero).
- Done when: `git show origin/main:index.html` is byte-identical to `git show 4c03816:index.html`; section 0 integrity checks pass; 197/197.

### 2. Gamepad follow-ups: re-arm C-stick only from neutral; touch UI back on unplug
- Why: F5 (4 attacks from one held, rotating C-stick) and F4 (`gamepaddisconnected` listener only sets `padConnected = false`). Verified spec on a scratch copy: both TODOs pass, nothing else breaks.
- Change (two targeted edits, a separate commit after item 1):
  - In `sampleP1Input`: `if (dir >= 0 && dir !== prevCstickDir) cstick` -> `if (dir >= 0 && prevCstickDir < 0) cstick`.
  - In the `gamepaddisconnected` listener, after `padConnected = false;` add `if (isTouch && (matchState === 'playing' || matchState === 'paused')) show('ui', true);`
- Done when: section 28b TODO lines pass (rolling a held C-stick 180 degrees = exactly 1 attack; touch device + pad unplugged mid-match -> `#ui` visible without `startMatch()`); `git diff 4c03816 -- index.html` changes at most 3 lines; 197/197 still pass.

### 3. Joint hitboxes + capsule hurtboxes + debug overlay
- Why: `function hitTest` checks distance from the hip with per-move hacks (`dist > 70`, `Math.abs(dy) < 40`...). The animated arms and legs don't decide what hits.
- Change (use these exact names; the tests call them):
  - `attacks[t].hitboxes = [{ joint: 'hand'|'foot'|'body', r, dx, dy }]` for all 17 attacks (`dx` mirrored by `p.facing`). Nair and dsmash need a circle on each side (`joint: 'body'`).
  - `footWorld(p)` like `handWorld(p)` (near foot, from `legJoints`).
  - `activeHitboxes(p)` -> `[{ x, y, r }]` world circles, `[]` unless `startup < attackFrame <= startup + active`.
  - `hurtCapsule(p)` -> `{ x1, y1, x2, y2, r: 14 }` from the feet midpoint (lower end, y1) to the head center (y2), so low moves still hit standing players.
  - `circleHitsCapsule(cx, cy, cr, cap)`: point-to-segment distance <= cr + cap.r.
  - `hitTest(a, b, type)` = any `activeHitboxes(a)` circle hits `hurtCapsule(b)`. Keep the damage/KB data and launch directions (bair still sends away).
  - `let debugHitboxes = false;` KeyH toggles it in the keydown handler; `render()` draws hitboxes red, hurtboxes yellow, intangible ones blue.
  - Tune radii until every existing check still passes (KO % targets, "jab does not hit behind", "nair hits behind", utilt/usmash hit adjacent), **including the attack-reach minimums the owner asked for on 2026-12-04** (`const REACH = 1.2` above `function hitTest`; GDD tuning table: jab >= 64, ftilt/fsmash >= 80 ...). Scale hitbox `dx`/`r` by `REACH` so the extra reach survives the rewrite.
- Done when (TODO lines in section 29): the functions exist; all 17 attacks have hitboxes; every attack hits a capsule placed through its first hitbox; no hitbox is active during startup; jab hits at the fist and misses 25 units past its reach; the capsule runs feet -> head, 70-100 long, r 10-18; `circleHitsCapsule` hits the top-of-head and side-of-body edges and misses 10 units outside; KeyH toggles `debugHitboxes` and render doesn't throw; all 199 checks still pass (incl. the 2 attack-reach checks).

## Backlog (not this pass, in priority order)
1. Training mode: exactly as specified in REVIEW.md of `4c03816` (item 3 there); its 10 TODO tests are still in tests/sim.js section 30.
2. C-stick while shielding should roll (side) / spot dodge (down), like Melee. Now it does nothing (measured: no attack, no action).
3. Local 2-player: second human on keyboard (arrows + numpad) or a second gamepad; the CPU becomes optional.
4. Second stage: Final Destination-style (no platforms) with a stage pick on the title screen. Blast zones and camera per stage.
5. Unique movesets: at least 2 different specials and 1 different smash per fighter.
6. Ledge rules from Melee: hang limit, slower getup options above 100%, ledge-hog test.
7. Wall/ceiling techs and wall jumps on the main stage sides.
8. Music: a short synthesized loop per stage, separate volume from SFX.
9. Gamepad menu navigation (stick/D-pad + A on the title-screen options) and key/button remapping.
10. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle.

## Rules for the implementer
- Read DEV_RULES.md first, especially rule zero: change index.html only with local `git commit` + `git push`, never a GitHub file API. Targeted edits only, never rewrite whole files.
- Run `bash tools/check.sh` before every commit and `bash tools/check.sh --after-push` after every push; if either fails, fix or restore before doing anything else.
- One commit per item, only when complete; the message must describe the actual diff. No test commits on main.
- An item is complete when its TODO lines in `node tests/sim.js | grep TODO` say TODO-PASS. Quote that output in your CHANGELOG entry.
- Don't edit tests/, tools/, REVIEW.md, GDD.md or DEV_RULES.md. Prepend to CHANGELOG.md, never rewrite it.
