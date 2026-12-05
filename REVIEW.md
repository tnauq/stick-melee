# Stick Melee Review
Reviewed commit: 7db01c3 (game code b64d95c)   Review time: 2026-12-05T00:47-06:00
Health: OK (`REVIEWER=1 bash tools/check.sh` OK, index.html 2338 lines, script parses, fuzz tests clean)
Tests: 397/397 (node tests/sim.js); TODO 0/10 for the items below
Roadmap: M0 7/40, M1 0/127, M2 0/66, M3 0/63, M4 0/34, M5 0/17
DEV_RULES violations since last review: none. Line counts: `c59eb9e` 2328, `5a361d8` 2332, `b164e49` 2333, `c3c204f` 2338, `b64d95c` 2338 (no shrink), each commit changes only index.html + CHANGELOG.md, and each message matches its diff. ROADMAP.md 3366 -> 3380 lines, edited only by owner/reviewer commits. Process note: item 1 (CPU wall jump) was skipped. It has no commit and no CHANGELOG line, while later backlog items were done. DEV_RULES "How a pass works" says to do the items in order and to log anything you couldn't finish.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. CPU wall jump that really kicks | NOT ATTEMPTED | Section 56 still has 0/12 kicks and `wallJump` is undefined. The code under `p2.input.jumpPressed = true;` / `p2.wallJumped = true; p2.wallT = 0;` is unchanged. Carried over as item 1. |
| 2. Title music on page load | VERIFIED (`c59eb9e`) | Page-load title screen, no `openMenu`: 94 notes in 10 s, 0 off-tune. FIGHT! then switches to 440 Hz. Promoted (57). |
| 3. Wall bounce | VERIFIED (`5a361d8`) | Both walls and both stages: kbVx ratio -0.49, away from the stage, hitstun 37 after contact, 60 from the wall 12 frames later. Non-tumble and teched players stay at the wall. `WALL_BOUNCE` 0.5. Promoted (58). |
| B1. Wall-tech jump | VERIFIED (`b164e49`), with a duplicate | All 4 cases: rise 147, dx ±121, action cleared, jumps 1. Promoted (59). The kick is pasted inline in `actionInput` as a second copy of the wall-jump body (there is no `wallJump()` yet). Item 1 folds it into the shared function. |
| B2. M0-HIT-02 hitlag | FAILED in part (`c3c204f`) | Plain hits are correct: 30% 13/13, 9% 6/6, 60% 20/20, shielded 9% 6/6, electric and CC at 9% correct. Promoted (62). The bug: `hitlagFrames` is `floor((d/3 + 3) * e * c)`, which floors only once, but the spec says `floor(floor(floor(d/3 + 3) * e) * c)`. Across d 1-40 x e x c, 40 of 160 values are 1 frame high. Measured: crouch-cancelled 14% freezes the victim 5 frames (Melee 4), electric 11% freezes it 10 (Melee 9). -> item 2. |
| B3. M0-DEF-02a shieldstun | VERIFIED (`b64d95c`) | Lockout (hitlag + shieldstun) 5% -> 8, 12% -> 14, 20% -> 19, all equal to the target. Promoted (63). ROADMAP DONE. |
| B4. M0-GRAB-01 grab timer | NOT ATTEMPTED | Holds still 90/125/160 frames. -> item 3. |
| B5. M0-DEF-01a shield regen/damage | NOT ATTEMPTED | Regen still 0.12, a blocked 10% hit removes 10. -> item 4. |

Headless play-test: the 5000-frame fuzz, training, pad and 2P fuzzes are clean, the KO targets hold (fsmash 100, charged 65, usmash 145) and the CPU vs idle check passes at every level. No stuck states or NaN found.

## Changes for the next implementation pass (do in order)
At 7db01c3: 397/397 checks, TODO 0/10. Do all 5 items. Global rules for every item: G1 (no regression: every `check()`, `tools/check.sh`, GDD tuning targets) and G2 (all fuzzes clean). G3 and G4 don't apply because no item adds an input or menu.

### 1. CPU wall jump that really kicks, with one shared `wallJump(p)` (carried over from e80a01b item 1)
- Why: section 56 measures 0/12 kicks. In 1-player mode the CPU never goes through `controlPlayer()` (search `controlPlayer(p0, p0.input);`; P2 is only controlled there under `if (isTwoP())`), so writing `p2.input.jumpPressed` in the recovery block does nothing. The kick body now exists twice: in `controlPlayer` (search `p.wallT > 0 && !p.wallJumped && !p.helpless`) and inline in `actionInput` (search `if (a.type === 'walltech' && inp.jumpPressed && !p.wallJumped)`).
- Change:
  - Add a new function directly above `function controlPlayer(p, inp) {`:
    ```js
    function wallJump(p) {
      SFX.jump(); p.vy = p.s.dj; p.vx = p.wallDir * 7; p.kbVx = 0; p.facing = p.wallDir;
      p.wallJumped = true; p.wallT = 0; p.fastFalling = false;
    }
    ```
  - In `controlPlayer`, keep the condition of the wall-jump branch and make its body just `wallJump(p);`.
  - In `actionInput`, keep the walltech line's condition and its `p.wallDir = ...; p.action = null; p.intangible = 0;`, then replace the rest with `wallJump(p); return;`.
  - In the CPU recovery (search `p2.input.jumpPressed = true;` followed by `p2.wallJumped = true; p2.wallT = 0;`), replace those two lines with `wallJump(p2);`. Keep the branch's condition and its place (after the DJ branch, before the up-B branch).
- Pitfall: after this the text `wallDir * 7` must appear exactly once in index.html (the test counts it). Don't set `p2.wallJumped` or `p2.input.jumpPressed` by hand (DEV_RULES rule 8). The CPU drift lines above the branch pull it back toward the stage on later frames. That is expected, and up-B stays the fallback (it must still recover 10+/12).
- Done when: section 56, 3 TODO lines "Item 1": 10+/12 kicks and 10+/12 recoveries; `wallJump` is a function called as `wallJump(p)` and `wallJump(p2)`; exactly one `wallDir * 7`. Sections 53 (player wall jump), 59 (wall-tech jump) and 51 (Hard CPU recovery 100+/108) must still pass.

### 2. Hitlag: floor after each multiplier (ROADMAP M0-HIT-02, FAILED part)
- Why: `function hitlagFrames(d, electric = false, cc = false)` returns `Math.min(20, Math.floor((d / 3 + 3) * (electric ? 1.5 : 1) * (cc ? 0.666667 : 1)))`, which floors only once. Melee floors the base first, then after each multiplier. 40/160 values are wrong, e.g. CC 14% -> 5 (want 4) and electric 11% -> 10 (want 9).
- Change: replace the body with `return Math.min(20, Math.floor(Math.floor(Math.floor(d / 3 + 3) * (electric ? 1.5 : 1)) * (cc ? 0.666667 : 1)));`. Nothing else.
- Pitfall: keep the cap of 20 outside the floors, and keep 0.666667, not `2 / 3`: `floor(6 * 2/3)` is 4 either way, but `floor(3 * 0.666667)` = 2 matches Melee where float `2/3` can drift. The attacker's hitlag stays `hitlagFrames(dmg)` with no multipliers.
- Done when: section 62, 2 TODO lines "M0-HIT-02 fix" (whole table d 1-40 matches; CC 14% victim 4 / attacker 7, electric 11% victim 9 / attacker 6). The 4 promoted M0-HIT-02 checks still pass.

### 3. Melee grab escape timer (ROADMAP M0-GRAB-01)
- Why: section 65. The hold timer is `Math.round(90 + op.hp * 0.7)` (search `timer: Math.round(90 + op.hp * 0.7)` in `stepAction` case `'grab'`). Measured holds: 90/125/160 frames at 0/50/100%. Melee is 76 + 1.6 x percent.
- Change: make that expression `Math.round(76 + op.hp * 1.6)`. Keep the -6 per mash input. Leave the CPU's mash line alone (it belongs to M1-CPU).
- Pitfall: the timer counts down in hold and pummel alike, so don't reset it when a pummel starts.
- Done when: the section 65 TODO line passes (76/156/236 within 1) and its guard (10 presses = -60) still passes.

### 4. Melee shield regen and shield damage (ROADMAP M0-DEF-01a)
- Why: section 66 measures regen at 0.12 HP/frame, and a blocked 10% hit removes 10 HP. Melee: regen 0.07, and a blocked hit removes 0.7 x damage.
- Change: in `const SHIELD_MAX = 60, SHIELD_DRAIN = 0.28, SHIELD_REGEN = 0.12;` set regen to 0.07, and add `const SHIELD_DMG_MULT = 0.7;` next to it. In `applyHit`, replace `victim.shieldHP -= dmg;` with `victim.shieldHP -= dmg * SHIELD_DMG_MULT;`.
- Pitfall: only shield HP uses the multiplier. Shieldstun and hitlag still use the full `dmg`, and section 63 (shieldstun) must stay green.
- Done when: section 66, 2 TODO lines pass, and the drain guard (0.28) still passes.

### 5. Crouch cancel: hitstun follows the reduced KB, no extra halving (ROADMAP M0-HIT-04)
- Why: section 67. In `applyHit`, `if (cc && kb < 60) { victim.kbVy = 0; victim.hitstun = Math.floor(victim.hitstun / 2); victim.tumble = false; }` halves hitstun a second time. A crouch-cancelled 75-KB hit gives kb 50 but hitstun 10 (Melee floor(50 x 0.4) = 20), and the victim can jump 14 frames after the hit (want >= hitlag + 20 = 22). The tumble threshold (kb > 80) and `hitstun = floor(kb * 0.4)` already match Melee (guard: kb 79 -> 31 no tumble, kb 81 -> 32 tumble).
- Change: in that line, delete only `victim.hitstun = Math.floor(victim.hitstun / 2);`. The line becomes `if (cc && kb < 60) { victim.kbVy = 0; victim.tumble = false; }`.
- Pitfall: keep `victim.kbVy = 0`. It stands in for ASDI down until M0-HIT-06, and section 21 ("Crouch cancel: weak hits keep you on the ground") checks it. Don't touch the `if (cc) kb *= 2 / 3;` line. Re-run the KO-target and CPU sections: longer stun after a crouch-cancelled hit must not break them. If one fails, write the numbers in the CHANGELOG instead of retuning.
- Done when: section 67, 2 TODO lines pass (CC 90-KB: kb 60, hitstun 24; CC 75-KB: kb 50, hitstun 20; jump no earlier than hitlag + 20 and no later than hitlag + 30). The section 67 guard and section 21 still pass.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1. [READY] Saved settings are sanitised (ROADMAP M0-SAVE-01). Added by the owner session 2026-12-05.
   - Why: section 67. `try { Object.assign(settings, JSON.parse(localStorage.getItem('stickMeleeSettings') || '{}')); } catch (e) {}` accepts any keys and types: a save with `"p1":"mario"` crashes `boot` (setFighter gets an unknown key), `[1,2]` adds keys "0"/"1", and there is no version.
   - Change:
     - Replace `const settings = { p1: 'stick', ... music: 1 };` with `const SETTINGS_DEFAULTS = { ...the same keys..., settingsVersion: 1 };` and `const settings = Object.assign({}, SETTINGS_DEFAULTS);`. Delete the `try { Object.assign(settings, JSON.parse(...` line there.
     - New `function sanitizeSettings(raw)` next to it: starts from a copy of `SETTINGS_DEFAULTS`; `raw` that isn't a plain object (null, array, string) counts as `{}`; then keeps `raw[k]` only when valid: `p1`/`p2` in `FIGHTER_KEYS`, `stage` in `STAGE_KEYS`, `padLayout` in `Object.keys(PAD_LAYOUTS)`, `level` in [0, 1, 2], `players` in [1, 2], `music` in [0, 1, 2], `blood`/`sound` booleans. Unknown keys are dropped. `settingsVersion` is always 1 (future migrations go here).
     - Load the save right after `const PAD_LAYOUT_KEYS = Object.keys(PAD_LAYOUTS);` (PAD_LAYOUTS is defined after `settings`): parse inside try/catch (bad JSON -> `{}`), then `Object.assign(settings, sanitizeSettings(parsed))`.
   - Pitfall: `PAD_LAYOUTS` is a `const` declared ~10 lines below `settings`; calling `sanitizeSettings` before that line throws (TDZ) and the catch hides it, so every save would load as defaults. `typeof null === 'object'` and arrays are objects too.
   - Done when: section 67, 3 TODO lines. The owner session ran this spec in a scratch copy: all checks pass.
2. [READY] KO slow motion in the sim, not in the frame pacing (ROADMAP M0-SIM-02). Added by the owner session 2026-12-05.
   - Why: section 68. `loop()` uses `const stepLen = slowmo > 0 ? step * 2 : step;`, so for 40 updates after a KO the game runs `update()` only every second 16.7 ms step (measured 15 updates in 30 steps): the sim itself is unchanged but input is sampled at half rate in real time, which online peers would disagree on (GDD "Sim / presentation coupling").
   - Change: in `loop()` use `step` always. In `update()`, turn `if (slowmo > 0) slowmo--;` into `if (slowmo > 0) { slowmo--; if (slowmo % 2 === 1) return; }` so the slow motion is a sim freeze on alternate frames, counted in sim frames.
   - Pitfall: keep `frame++`, `MUSIC.tick()` and the countdown above that line (they already are). Don't touch `koEffects` (it still sets `slowmo = 40`).
   - Done when: section 68, 2 TODO lines (30 updates in 30 steps; a falling survivor moves on 15 of 30 updates). Scratch run by the owner session: all checks pass.
3. M0-DEF-01b Shield break stun: `(400 - percent) + 90` frames, shortened by mashing. Before it can be [READY], the frames removed per mash input must be confirmed against a source (a search this run found the SmashWiki "Stun" page but no number yet). Depends on M0-DEF-01a.
4. M0-DEF-02b Shield pushback, growing with damage, with attacker pushback [verify]. Depends on M0-DEF-02a (DONE).
5. M0-HIT-05 DI read on the last hitlag frame, and whether Melee DI applies to all knockback [verify].
6. M0-HIT-07 Sakurai angle 361 (ground KB < 32 -> 0 degrees [verify], air 44 degrees).
7. M0-TEST-01 / M0-TEST-02 frame-data golden file and pose distinctness test (reviewer-side harness work).
8. Full per-button remapping ("press a button" capture), covered by M1/M3 input items.
9. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).

## Rules for the implementer
- Read DEV_RULES.md first ("How a pass works"). Do every item in this pass, in order, then [READY] backlog items. If you skip or can't finish an item, say so in the CHANGELOG with the TODO output. Targeted edits only, never rewrite whole files. Run `bash tools/check.sh` before every commit; if it fails, commit nothing.
- One commit per item, only when complete; the message must describe the actual diff.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md or ROADMAP.md. Prepend to CHANGELOG.md, never rewrite it.
- Never set a field only so a test reads it: the reviewer re-measures the behavior (rule 8).
