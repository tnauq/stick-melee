# Stick Melee Review
Reviewed commit: e80a01b   Review time: 2026-12-04T22:47-06:00
Health: OK (`tools/check.sh` OK, 2327 lines; harness fuzz 5000 frames clean; `tools/browser-check.js` OK)
Tests: 382/382 (node tests/sim.js); TODO 0/6 for the new items (+ 0/1 [READY] line).
DEV_RULES violations since last review: `e80a01b`: message "CPU uses wall tech (level rate) and wall jump (sets wallJumped in recovery)" does not match the diff, the CPU never wall-jumps. The diff sets `p2.input.jumpPressed = true; p2.wallJumped = true; p2.wallT = 0;`, but in 1-player mode `controlPlayer()` only runs for P1 (search `controlPlayer(p0, p0.input);`), so the CPU's `jumpPressed` is never read; its CHANGELOG calls the flag "flag for test". The TODO passed only because it read `v.wallJumped` (the reviewer's weak test, now replaced by a velocity measurement). No size/blanking violations: `6e6a1f3` 2304, `e0854d9` 2313, `dfe769b` 2322, `e80a01b` 2327 lines, local git, only index.html + CHANGELOG.md. New DEV_RULES rule 8 ("Make the behavior, not the number").

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. Wall tech | VERIFIED (`6e6a1f3`) | Both walls, both stages: `walltech` on contact, intangible frame 1, hitstun 0, ends at frame 20, at the wall (dx 0); `ACTIONS.walltech` {18, [0,14]}; no tech without a press or with a press 30 f early. Promoted (52). |
| 2. Wall jump | VERIFIED (`e0854d9`) | 3 fighters x 2 walls x 2 stages: rise 115-164, 107 away, jumps stay 0; 40 from the wall rise 0; second press rise 0, after landing 143; helpless rise 0; with a DJ left jumps 1. Promoted (53). |
| 3. Title music, KO sting, ducking | VERIFIED (`dfe769b`) with a bug | Via `openMenu()`: 94 notes / 10 s, 12 pitches, bpm 96; FIGHT! -> 440 Hz; Off 0 notes; sting 1047/784/523/392; gain 0.40x frames 2-50, 1.00 after. Promoted (54). **Bug:** the page load never calls `MUSIC.start('title')`, so the first title screen is silent: 0 notes in 10 s (section 57). -> item 2. |
| 4a. CPU wall tech | VERIFIED (`e80a01b`) | Hard 34/40, Easy 7/40. Promoted (55). |
| 4b. CPU wall jump | FAILED (`e80a01b`) | Measured kick (velocity 5+ away while rising, jumps 0, not up-B): **0/12** spots. Every spot: vx toward the stage, `wallJumped` set on the first frame, then up-B (recovers 12/12 by up-B only, same as 9f6074b). -> item 1. |

## Changes for the next implementation pass (do in order)
At e80a01b: 382/382 checks, TODO 0/6 (sections 56-58) + [READY] section 59 0/1. Read DEV_RULES.md "How a pass works" (now with rule 8) and do all three items, then the [READY] backlog item.

### 1. CPU wall jump that really kicks (FAILED item 4b)
- Why: section 56, 0/12 real kicks. The CPU never goes through `controlPlayer()` in 1-player mode (`controlPlayer(p0, p0.input);`, P2 only under `if (isTwoP())`), so `p2.input.jumpPressed` does nothing in recovery. The CPU moves itself by writing velocity directly (see the double-jump line just above it: `p2.vy = p2.s.dj; p2.jumps--;`). The 9f6074b spec wrongly said "the player jump code then performs it"; that was the spec's error, but committing a flag "for test" was not OK.
- Change:
  - New function directly above `function controlPlayer(p, inp) {`:
    ```js
    function wallJump(p) {
      SFX.jump(); p.vy = p.s.dj; p.vx = p.wallDir * 7; p.kbVx = 0; p.facing = p.wallDir;
      p.wallJumped = true; p.wallT = 0; p.fastFalling = false;
    }
    ```
  - In `controlPlayer`, the wall-jump branch (search `p.wallT > 0 && !p.wallJumped && !p.helpless`): keep the condition, body becomes just `wallJump(p);`.
  - In the CPU recovery (search `p2.input.jumpPressed = true;` followed by `p2.wallJumped = true; p2.wallT = 0;`), replace those two lines with `wallJump(p2);`. Keep the branch's condition and position (after the DJ branch, before the up-B branch).
- Pitfall: don't set `p2.input.jumpPressed` or `p2.wallJumped` by hand; the test measures `(vx + kbVx)` away from the stage >= 5 while `vy < 0`. The CPU's drift lines run above the branch every frame and pull it back toward the wall afterwards; that's expected: `wallJumped` stops a second kick and up-B remains the fallback (it must still recover 10+/12).
- Done when: section 56, 2 TODO lines "Item 1" (kicks 10+/12 and recovers 10+/12; `wallJump` is a function and both `wallJump(p)` and `wallJump(p2)` appear). Sections 53 (player wall jump) and 51 (Hard CPU recovery 100+/108) must still pass.

### 2. Title music on page load
- Why: section 57, booting straight to the title (no `openMenu()` call) schedules 0 notes in 10 s at Music Low (the default). The page-load code (search `bindTap('pausebtn', () => togglePause());`; the next two lines are `matchState = 'menu';` and `refreshMenu();`) sets the menu state without picking a song, and `MUSIC.tick()` returns while `song` is null.
- Change: right after that `refreshMenu();` (the one directly after `matchState = 'menu';` at top level, not the one inside `openMenu`) add `MUSIC.start('title');`.
- Pitfall: don't call `MUSIC.unlock()` / `ensure()` there: there is no user gesture at load (section 50). `MUSIC.start` only picks the song; the context is created by `tick()` / `unlock()`.
- Done when: section 57, TODO line "Item 2" (state menu, 40+ notes, every pitch from `SONGS.title`). The guard `check` in 57 (FIGHT! switches to 440 Hz) and section 50 must still pass.

### 3. Wall bounce
- Why: Backlog #2 (Melee). Section 58: a tumbling player launched into a wall at kbVx 14 stops dead (kbVx 0 after contact, 0 from the wall 12 frames later).
- Change:
  - New constant after `const STAGE_DEPTH = 130, BODY_HALF_W = 10;`: `const WALL_BOUNCE = 0.5;`
  - In the wall branch in `update()` (search `p.x = px <= L ? L : R;`), save the launch speed **before** the existing zeroing line (`if ((p.vx + p.kbVx) * (px <= L ? 1 : -1) > 0) { p.vx = 0; p.kbVx = 0; }`): `const kbIn = p.kbVx;`. Then turn the wall-tech `if (p.hitstun > 0 && (p.techT > 0 || cpuWallTech) && !p.action) { ... }` into an if / else:
    ```js
    } else if (p.hitstun > 0 && p.tumble && kbIn * (px <= L ? 1 : -1) > 1) {
      p.kbVx = -kbIn * WALL_BOUNCE;   // rebound away from the stage; hitstun, tumble, kbVy unchanged
    }
    ```
  - `p.vx` stays zeroed.
- Pitfall: reading `p.kbVx` after the zeroing line gives 0 (no bounce). Bounce only in tumble hitstun and only when the wall tech didn't fire; non-tumble hitstun still stops at the wall (guard line).
- Done when: section 58, 2 TODO lines "Item 3" (kbVx ratio -0.4..-0.6 of the pre-contact value, away from the stage, hitstun > 0, 25+ from the wall 12 frames later, both walls and stages; `WALL_BOUNCE === 0.5`). The guard `check` in 58 (non-tumble and wall-teched players stay within 2) and section 52 must still pass.

## Backlog (not this pass, in priority order; [READY] = spec + TODO tests exist)
1. [READY] Wall-tech jump (Melee): jump during `walltech` ends it and kicks off the wall. Needs item 1's `wallJump(p)`.
   - Change: in `actionInput(p, inp)` (search `function actionInput(p, inp) {`), right after `const a = p.action;`: `if (a.type === 'walltech' && inp.jumpPressed && !p.wallJumped) { const m = platforms[0]; p.wallDir = p.x < m.x + m.w / 2 ? -1 : 1; p.action = null; p.intangible = 0; wallJump(p); return; }`
   - Pitfall: `stepAction`'s `walltech` case zeroes vx/vy every frame while the action runs, so clear `p.action` before `wallJump`. The double jump is kept (jumps stays 1).
   - Done when: section 59 TODO line "[READY] Wall-tech jump" (rise 40+, 25+ away within 20 frames, action no longer walltech, jumps 1, both walls and stages); its guard `check` must still pass.
2. [READY] Melee hitlag formula (ROADMAP M0-HIT-02). Added by the owner session 2026-12-05.
   - Why: section 62. `applyHit` gives the victim `Math.min(14, Math.floor(dmg / 3) + 3)` and the attacker `Math.min(10, Math.floor(dmg / 3) + 2)`; on a shield the attacker gets a flat 8 and the defender 0. Measured frozen frames victim/attacker: 30% 13/10, 9% 6/5, 60% 14/10, shielded 9% 0/8. Melee: `floor(d/3 + 3)` for both, cap 20; x1.5 electric and x0.666667 crouch cancel on the victim only; shielded hits the same.
   - Change:
     - New function directly above `function applyHit(`: `function hitlagFrames(dmg, electric = false, cc = false)` returning `Math.min(20, Math.floor(Math.floor(Math.floor(dmg / 3 + 3) * (electric ? 1.5 : 1)) * (cc ? 0.666667 : 1)))`.
     - `applyHit` gets a 7th parameter `opts = {}` (`opts.electric`). In `update()` the call `applyHit(p, op, atk.dmg, atk.bkb, ang, atk.kbg);` passes `{ electric: !!atk.electric }` (no move sets `electric` yet; Volt will).
     - Shield branch (search `attacker.hitstop = Math.max(attacker.hitstop, 8);`): both players get `hitlagFrames(dmg)` (victim `=`, attacker `Math.max`).
     - Jab-reset branch (search `victim.hitstop = Math.min(14, Math.floor(dmg / 3) + 3); attacker.hitstop = Math.max(attacker.hitstop, victim.hitstop - 1);`): victim `hitlagFrames(dmg, !!opts.electric)`, attacker `Math.max(attacker.hitstop, hitlagFrames(dmg))`.
     - Main hit (the two lines `victim.hitstop = Math.min(14, ...` / `attacker.hitstop = Math.max(attacker.hitstop, Math.min(10, ...`): victim `hitlagFrames(dmg, !!opts.electric, cc)`, attacker `Math.max(attacker.hitstop, hitlagFrames(dmg))`.
   - Pitfall: electric and crouch cancel change the victim's hitlag only, never the attacker's. Use the Melee constant 0.666667 (exact name of the multiplier doesn't matter, the value does). Leave the pummel's `hitstop = 4` alone. The shielded test measures frames with the defender's shield HP unchanged, so the defender really must be frozen (the existing `if (p.hitstop > 0) { p.hitstop--; return; }` does that).
   - Done when: section 62, 4 TODO lines "[READY] M0-HIT-02". All `check()`s still pass (the owner session confirmed the KO targets don't move: hitlag doesn't change knockback).
3. [READY] Melee shieldstun (ROADMAP M0-DEF-02a). Needs item 2 first (the test measures hitlag + shieldstun). Added by the owner session 2026-12-05.
   - Why: section 63. Shieldstun is `Math.min(20, Math.max(5, Math.floor(dmg * 0.6)))`; Melee is `floor((d + 4.45) / 2.235)` (verified). Measured lockout (hit to first possible jump) at HEAD: 5% 5, 12% 7, 20% 12 frames.
   - Change: in `applyHit`'s shield branch (search `const shieldStun = Math.min(20, Math.max(5, Math.floor(dmg * 0.6)));`), use the Melee formula. Nothing else.
   - Pitfall: no clamp (Melee has none); pushback is a separate item (M0-DEF-02b), leave `victim.vx += dir * 2.5` as is.
   - Done when: section 63 TODO line "[READY] M0-DEF-02a" (5% -> 8, 12% -> 14, 20% -> 19 frames with hitlag).
4. [READY] Melee grab escape timer (ROADMAP M0-GRAB-01). Added by the owner session 2026-12-05.
   - Why: section 65. The hold timer is `Math.round(90 + op.hp * 0.7)` (search `timer: Math.round(90 + op.hp * 0.7)` in `stepAction` case `'grab'`): measured holds 90 / 125 / 160 frames at 0 / 50 / 100%. Melee: 76 + 1.6 x percent (the 90 + 1.7 x figure is Brawl's).
   - Change: that expression becomes `Math.round(76 + op.hp * 1.6)`. Keep the -6 per mash input (it already matches Melee; guard check in section 65). Don't touch the CPU's mash line (M1-CPU).
   - Pitfall: the timer counts down in hold and pummel alike; don't reset it when a pummel starts.
   - Done when: section 65 TODO line (76 / 156 / 236 frames within 1); its guard check (10 presses = -60) still passes.
5. [READY] Melee shield regen and shield damage (ROADMAP M0-DEF-01a). Added by the owner session 2026-12-05.
   - Why: section 66. Regen measured 0.12 HP/frame; a blocked 10% hit removes 10 HP. Melee: regen 0.07, blocked hits remove 0.7 x damage (drain 0.28 and break reset 30 already match).
   - Change: `const SHIELD_MAX = 60, SHIELD_DRAIN = 0.28, SHIELD_REGEN = 0.12;` -> regen 0.07, and add `const SHIELD_DMG_MULT = 0.7;` next to it. In `applyHit` replace `victim.shieldHP -= dmg;` with `victim.shieldHP -= dmg * SHIELD_DMG_MULT;`.
   - Pitfall: only shield HP uses the multiplier; shieldstun (item 3) and hitlag (item 2) still use the full `dmg`.
   - Done when: section 66, 2 TODO lines; its guard check (drain 0.28) still passes. The owner session ran all checks with this change in a scratch copy: no `check()` broke.
6. Full per-button remapping ("press a button" capture) if the presets aren't enough.
7. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle.

## Rules for the implementer
- Read DEV_RULES.md first ("How a pass works", including rule 8). Do every item in this pass, then [READY] backlog items. Targeted edits only, never rewrite whole files. Run `bash tools/check.sh` before every commit; if it fails, commit nothing.
- One commit per item, only when complete; the message must describe the actual diff.
- Don't edit tests/, tools/, REVIEW.md, GDD.md or DEV_RULES.md. Prepend to CHANGELOG.md, never rewrite it.
- Never set a field only so a test reads it: the reviewer re-measures the behavior (rule 8).
