# Stick Melee Review
Reviewed commit: 1cddbbe   Review time: 2026-12-04T06:45-06:00
Health: OK (index.html 1964 lines, script parses, `tools/check.sh` passes, 5000-frame fuzz + 3000-frame pad fuzz clean, 6x20000-frame random-input play-test vs CPU: no NaN, no non-idle state held > 400 frames)
Tests: 202/202 (node tests/sim.js); TODO 1/18 (hitboxes 0/4 + training 0/10 + C-stick-out-of-shield 1/5 checked)
DEV_RULES violations since last review: none. `ae867f3` (implementer, local git, +2/-1 in index.html, message matches the diff), `10c00e8` (CHANGELOG only). `b5a4532`/`ef7a598`/`0aa4be8`/`1cddbbe` are owner-requested reviewer/manual commits (restore to 1960 lines, guard workflow, `REACH = 1.2`). No commit shrank index.html (1960 -> 1961 -> 1964). guard-and-deploy passed on every push since `0aa4be8`. The legacy "pages build and deployment" still ran on `10c00e8`; whether Pages now deploys only via the guard can't be read from here (Pages API 403).

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. Restore index.html | VERIFIED | Done by the reviewer at `b5a4532` on the owner's request; byte-identical to `4c03816`, 1960 lines. |
| 2. Gamepad follow-ups (C-stick re-arm from neutral, touch UI on unplug) | VERIFIED | `ae867f3`: `prevCstickDir < 0` in `sampleP1Input`; `show('ui', true)` in the `gamepaddisconnected` listener. F4 `before=true after=false`, F5 `1 attacks`, F1 (held 120 frames = 1 smash) and non-touch disconnect still pass. F4/F5 promoted to `check()`. |
| 3. Joint hitboxes + capsule hurtboxes + overlay | NOT ATTEMPTED | No commit. `footWorld/activeHitboxes/hurtCapsule` undefined, 17/17 attacks lack `hitboxes`. Third pass in a row. |
| Owner change: attack reach +20% (`1cddbbe`) | VERIFIED | Measured max pinned hit distance jab 66, ftilt/fsmash 84, dsmash 74, nspecial 76, utilt 52, dtilt 40; nothing hits from 110+; KO targets unchanged (fsmash 90%, charged 75%, usmash 145%). |

## Changes for the next implementation pass (do in order)
### 1. Joint hitboxes + capsule hurtboxes + debug overlay
- Why: `function hitTest` checks distance from the hip with per-move hacks (`dist > 70 * R`, `Math.abs(dy) < 40`...). The animated arms and legs don't decide what hits.
- Change (use these exact names; the tests call them):
  - `attacks[t].hitboxes = [{ joint: 'hand'|'foot'|'body', r, dx, dy }]` for all 17 attacks (`dx` mirrored by `p.facing`). Nair and dsmash need a circle on each side (`joint: 'body'`).
  - `footWorld(p)` like `handWorld(p)` (near foot, from `legJoints`).
  - `activeHitboxes(p)` -> `[{ x, y, r }]` world circles, `[]` unless `startup < attackFrame <= startup + active`.
  - `hurtCapsule(p)` -> `{ x1, y1, x2, y2, r: 14 }` from the feet midpoint (y1) to the head center (y2).
  - **Owner design change 2026-12-04 (fighting moves, already in index.html):** the head center for the capsule must come from `bodyPose(p).headY` + `p.leg.drop` (crouch and slide are low). Keep the haymaker rule: `fsmash` never hits a target where `isLowProfile(b)` is true (crouch or slide); jab and the dtilt leg sweep still do. Section 31 of the tests checks this; all of it must still pass after the hitbox rewrite.
  - `circleHitsCapsule(cx, cy, cr, cap)`: point-to-segment distance <= cr + cap.r.
  - `hitTest(a, b, type)` = any `activeHitboxes(a)` circle hits `hurtCapsule(b)`. Keep damage/KB data and launch directions (bair still sends away).
  - `let debugHitboxes = false;` KeyH toggles it in the keydown handler; `render()` draws hitboxes red, hurtboxes yellow, intangible ones blue.
  - Scale hitbox `dx`/`r` by `REACH` and tune until every existing check passes, including both attack-reach checks (jab >= 64, ftilt/fsmash >= 80, dsmash >= 70, nspecial >= 72, utilt >= 50, dtilt >= 38; nothing from 110+), "jab does not hit behind", "nair hits behind", and the KO % targets.
  - If this is too big for one pass, commit nothing for it and do items 2 and 3; don't commit a half-converted `hitTest`.
- Done when (section 29 TODO lines): the functions exist; all 17 attacks have hitboxes; every attack hits a capsule placed through its first hitbox; no hitbox active during startup; jab hits at the fist and misses 25 units past its reach; capsule runs feet -> head, 70-100 long, r 10-18; `circleHitsCapsule` hits the head-top and body-side edges, misses 10 units outside; KeyH toggles `debugHitboxes` and `render()` doesn't throw; 202/202 still pass.

### 2. Training mode
- Why: no way to practice L-cancels, techs or combos, or to read frame data. `gameMode` is undefined at HEAD.
- Change (exact names; the tests call them):
  - `let gameMode = 'versus';` `startMatch(opts)` sets `gameMode = opts.mode || 'versus'`. A title-screen "Training" button calls `startMatch({ mode: 'training' })`.
  - `const training = { cpuMode: 'cpu', combo: 0, lastMove: null, lc: { ok: 0, total: 0 } };` `cpuMode` is `'stand'|'shield'|'jump'|'attack'|'cpu'`, picked on the pause menu in training. `'stand'`: P2 gets an all-false input and no CPU logic. `'shield'`: holds shield. `'jump'`: jumps whenever grounded. `'attack'`: jabs every 40 frames. `'cpu'`: normal CPU.
  - In training, a blast-zone KO respawns without decrementing `stocks` and never reaches `gameOver`.
  - Combo: in `applyHit`, if the victim had `hitstun > 0` before the hit, `training.combo++`, else `training.combo = 1`.
  - `training.lastMove = { type, startup, active, recovery, dmg, kb, hitstun }` on every hit P1 lands. Count L-cancel attempts/successes in `lc`.
  - KeyR in training: both `hp = 0`, spawn positions, velocities 0.
  - A frame-data panel (top-left, menu overlay styles) shows lastMove, combo and L-cancel %.
- Done when (section 30 TODO lines): `gameMode` is `'training'`, and `'versus'` again after a normal start; Stand CPU moves < 1 unit and never attacks/shields/jumps in 300 frames; Shield CPU shields; blast-zone falls keep 3 stocks and `'playing'`; 2nd utilt during hitstun -> combo 2, a hit after hitstun -> 1; lastMove records utilt startup/dmg/hitstun; R resets both to 0% and spawn x within 2 units.

### 3. C-stick out of shield: roll / spot dodge
- Why: shield held + C-stick right/left/down does nothing (measured: `act=null atk=null`). In `controlPlayer` the C-stick branch calls `startAttack`, which returns early on `p.shielding`, so the flick is swallowed. Melee rolls / spot dodges.
- Change (one targeted edit in `function controlPlayer`, right after `const ax = Math.abs(cs.x), ay = Math.abs(cs.y);` in the C-stick branch; verified on a scratch copy: 5/5 TODO pass, 202/202 still pass):
  ```js
      // Melee: C-stick out of shield = roll (side) / spot dodge (down); up does nothing.
      if (p.shielding && p.onGround) {
        if (ax >= ay) startAction(p, 'roll', { dir: Math.sign(cs.x) });
        else if (cs.y > 0) startAction(p, 'spotdodge');
        return;
      }
  ```
- Done when (section 31 TODO lines): C-stick right/left while shielding = `roll` with `dir` +1/-1 and no attack; down = `spotdodge`; up = no action, no attack; held shield + held C-stick 90 frames = exactly 1 roll; C-stick without shield still starts fsmash; `git diff 1cddbbe -- index.html` for this item is +6 lines.

## Backlog (not this pass, in priority order)
1. Local 2-player: second human on keyboard (arrows + numpad) or a second gamepad; the CPU becomes optional.
2. Second stage: Final Destination-style (no platforms) with a stage pick on the title screen. Blast zones and camera per stage.
3. Unique movesets: at least 2 different specials and 1 different smash per fighter.
4. Ledge rules from Melee: hang limit, slower getup options above 100%, ledge-hog test.
5. Wall/ceiling techs and wall jumps on the main stage sides.
6. Music: a short synthesized loop per stage, separate volume from SFX.
7. Gamepad menu navigation (stick/D-pad + A on the title-screen options) and key/button remapping.
8. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle.

## Rules for the implementer
- Read DEV_RULES.md first, especially rule zero: change index.html only with local `git commit` + `git push`, never a GitHub file API. Targeted edits only, never rewrite whole files.
- Run `bash tools/check.sh` before every commit and `bash tools/check.sh --after-push` after every push; if either fails, fix or restore before doing anything else.
- One commit per item, only when complete; the message must describe the actual diff. No test commits on main.
- An item is complete when its TODO lines in `node tests/sim.js | grep TODO` say TODO-PASS. Quote that output in your CHANGELOG entry.
- Don't edit tests/, tools/, REVIEW.md, GDD.md or DEV_RULES.md. Prepend to CHANGELOG.md, never rewrite it; put your entry directly under the `# Stick Melee Changelog` title line, starting with `## <ISO time> [IMPLEMENT] <sha> <title>`.
