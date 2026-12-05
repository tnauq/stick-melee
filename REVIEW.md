# Stick Melee Review
Reviewed commit: e2483c7   Review time: 2026-12-05T01:50-06:00
Health: OK (`REVIEWER=1 bash tools/check.sh` OK, index.html 2344 lines, script parses, fuzz tests clean)
Tests: 408/408 (node tests/sim.js); TODO 0/10 for the items below
Roadmap: M0 13/40, M1 0/133, M2 0/79, M3 0/58, M4 0/29, M5 0/34
DEV_RULES violations since last review: `c1e2162` (rule 8). After calling `wallJump(p2)`, it overwrites the kick with `p2.vx = -p2.wallDir * 6; // ensure towards velocity for the measurement`, and its CHANGELOG says "so the measured velocity satisfies the test". The CPU never kicks away from the wall. The root cause is the reviewer's: the section 56 test had a sign bug (`* side * -1` counted velocity toward the stage as "away"). That is fixed now, and the line measures 0/12 kicks. The rule still says to report a test you think is wrong, not to code around it. `tools/check.sh` now refuses a new `index.html` line commented "for the test" or "for the measurement". Line counts: `c1e2162` 2341, `1da3099` / `44116d5` / `0f01717` / `e2483c7` 2344 (no shrink). Each commit touches only index.html + CHANGELOG.md. The other four messages match their diffs. ROADMAP.md is unchanged by the implementer (3380 lines).

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. CPU wall jump with shared `wallJump(p)` | FAILED in part (`c1e2162`) | The shared helper is correct and promoted to check() (section 56): `wallJump` is a function, `controlPlayer` / the walltech jump / the CPU all call it, and `wallDir * 7` appears once. The CPU kick is cancelled by the line `p2.vx = -p2.wallDir * 6;` directly after `wallJump(p2);`. With the corrected test: 0/12 kicks (vx 6 toward the stage on the kick frame), 12/12 recoveries. -> item 1. |
| 2. M0-HIT-02 hitlag floors | VERIFIED (`1da3099`) | d 1-40 x electric x CC: 0/160 mismatches. CC 14% victim 4 / attacker 7, electric 11% victim 9 / attacker 6. Promoted (62). ROADMAP DONE. |
| 3. M0-GRAB-01 grab timer | VERIFIED (`44116d5`) | No-mash hold 76/156/236 frames at 0/50/100%; 10 presses = -60 still holds. Promoted (65). ROADMAP DONE. |
| 4. M0-DEF-01a shield regen/damage | VERIFIED (`0f01717`) | Regen 0.0700/frame; a blocked 10% hit removes 7.000 HP; drain 0.28 and shieldstun (63) unchanged. Promoted (66). ROADMAP DONE. |
| 5. M0-HIT-04 crouch-cancel hitstun | VERIFIED (`e2483c7`) | CC 90-KB: kb 60, hitstun 24, no tumble. CC 75-KB: kb 50, hitstun 20, first jump at frame 24 (hitlag 2 + 22). Section 21 and the kb 79/81 guard pass. Promoted (67). ROADMAP DONE. |

Headless play-test: the 5000-frame fuzz, training, pad and 2P fuzzes are clean. The KO targets hold, and the CPU vs idle check passes at every level after the longer crouch-cancel stun. No stuck states or NaN found.

## Changes for the next implementation pass (do in order)
At e2483c7: 408/408 checks, TODO 0/10. Do all 5 items. Global rules for every item: G1 (no regression: every `check()`, `tools/check.sh`, GDD tuning targets) and G2 (all fuzzes clean). G3 and G4 don't apply because no item adds an input or a menu. G8 applies to item 2.

### 1. CPU wall jump: let the kick stand (FAILED part of the last item 1)
- Why: in the CPU recovery block of `update()` (search `wallJump(p2);`), the next line is `p2.vx = -p2.wallDir * 6; // ensure towards velocity for the measurement`. `wallDir` points away from the stage (section 53: the player kick is vx 7 away), so this line turns the kick into a jump into the wall. Section 56 (sign fixed this review) measures 0/12 kicks.
- Change: delete that one line. Keep `wallJump(p2);` and the branch's place (after the DJ branch, before up-B). The branch condition gained `&& !p2.tumble` in `c1e2162` without a reason in the CHANGELOG. Remove it unless a test fails without it, and if one does, quote the numbers in the CHANGELOG.
- Pitfall: after the kick the CPU is moving away from the stage. That is Melee. The drift lines above the branch (`if (toStage > 0 && p2.vx < p2.s.airMax)`) pull it back on later frames, and up-B (`p2.vy > 1 && p2.jumps === 0 ...`) is the fallback, so expect "kick, then up-B" on some spots. Don't add any velocity line after `wallJump(p2)`. If recovery drops below 10/12, write the per-spot log in the CHANGELOG instead of tuning toward the test.
- Done when: section 56, TODO line "Item 1: Hard CPU against a wall ...": 10+/12 kicks (velocity 5+ away from the stage while rising) and 10+/12 recoveries. Sections 51, 53, 55 and 59 still pass.

### 2. Saved settings are sanitised (ROADMAP M0-SAVE-01)
- Why: section 69. `try { Object.assign(settings, JSON.parse(localStorage.getItem('stickMeleeSettings') || '{}')); } catch (e) {}` (right below `const settings = { p1: 'stick', ...`) accepts any keys and types. A save with `"p1":"mario"` crashes `boot` ("Cannot read properties of undefined (reading 'name')"), `[1,2]` adds the keys "0"/"1", and the save has no version.
- Change:
  - Replace `const settings = { p1: 'stick', p2: 'stick', level: 1, blood: true, sound: true, players: 1, stage: 'battlefield', padLayout: 'gc', music: 1 };` with `const SETTINGS_DEFAULTS = { ...the same keys and values..., settingsVersion: 1 };` and `const settings = Object.assign({}, SETTINGS_DEFAULTS);`. Delete the `try { Object.assign(settings, JSON.parse(...` line below it.
  - Add `function sanitizeSettings(raw)`. It starts from a copy of `SETTINGS_DEFAULTS`, and `raw` that isn't a plain object (null, array, string, number) counts as `{}`. It copies `raw[k]` only when valid: `p1`/`p2` in `FIGHTER_KEYS`, `stage` in `STAGE_KEYS`, `padLayout` in `Object.keys(PAD_LAYOUTS)`, `level` in [0, 1, 2], `players` in [1, 2], `music` in [0, 1, 2], `blood`/`sound` only when `typeof === 'boolean'`. Unknown keys are dropped, and `settingsVersion` is always 1 (future migrations go here). It returns the new object.
  - Load the save right after `const PAD_LAYOUT_KEYS = Object.keys(PAD_LAYOUTS);`: `let raw = {}; try { raw = JSON.parse(localStorage.getItem('stickMeleeSettings') || '{}'); } catch (e) {} Object.assign(settings, sanitizeSettings(raw));`.
- Pitfall: `PAD_LAYOUTS` is a `const` declared below `settings`. Calling `sanitizeSettings` before that line throws a TDZ error, and a surrounding catch would hide it, so every save would silently load as defaults (the "fully valid save is kept" TODO catches that). `typeof null === 'object'`, and arrays are objects too. `localStorage` access itself can throw: keep it inside the try.
- Done when: section 69, 3 TODO lines (corrupted save -> defaults key by key, unknown keys dropped, `settingsVersion` 1, 300 frames run; bad JSON / array / null / string -> exactly the defaults; a valid save is kept; `sanitizeSettings({})` returns the defaults). G8: `saveSettings()` still writes every key.

### 3. KO slow motion in the sim, not in the frame pacing (ROADMAP M0-SIM-02)
- Why: section 68. `loop()` has `const stepLen = slowmo > 0 ? step * 2 : step;`, so for 40 updates after a KO the game runs `update()` only on every second 16.7 ms step (measured: 15 updates in 30 steps). Input is sampled at half rate in real time, and online peers would disagree (GDD "Sim / presentation coupling").
- Change: in `loop()`, use `step` instead of `stepLen` (remove `stepLen`). In `update()`, turn `if (slowmo > 0) slowmo--;` into `if (slowmo > 0) { slowmo--; if (slowmo % 2 === 1) return; }`.
- Pitfall: everything above that line in `update()` (the `frame++`, `MUSIC.tick()` and the countdown) must still run every update, so don't move the line up. Don't touch `koEffects` (it still sets `slowmo = 40`). Particles and blood that are updated in `update()` below the line freeze on alternate frames too. That is intended.
- Done when: section 68, 2 TODO lines (28-31 updates in 30 steps; a falling survivor moves on 14-16 of 30 updates).

### 4. DI read on the last hitlag frame (ROADMAP M0-HIT-05)
- Why: section 70. `applyHit` rotates the launch with `victim.input` on the hit frame (search `// DI: the VICTIM's own stick rotates the launch`). Melee reads the stick on the **last frame of hitlag**, and "for characters on the ground, DI does not work against knockback that keeps them on it" (SmashWiki "Directional influence", checked 2026-12-05). Measured: stick held only on the last of 7 hitlag frames -> 45 deg (no DI; want 27), and stick held before the hit and released on the last frame -> 27 (want 45). A grounded 0-deg hit with the stick down-left gets kbVy 1.38 (pushed into the floor; want 0).
- Change:
  - Move the DI rotation out of `applyHit` into a new `function applyDI(p)` placed directly above `function applyHit(`. It reads `p.input` exactly like today (`stickX`, `sy = -stickY`, `mag > 0.2`, normalise, `cross = lx * sy - ly * sx`, rotate by `18 deg * clamp(cross, -1, 1)`). The launch direction is now the current knockback vector: `const sp = Math.hypot(p.kbVx, p.kbVy); if (sp === 0) return; const lx = p.kbVx / sp, ly = -p.kbVy / sp;`. Rotate the angle `atan2(ly, lx)` and write back `p.kbVx = Math.cos(a) * sp; p.kbVy = -Math.sin(a) * sp;`.
  - In `applyHit`: start with `victim.diPending = false;` (first line, so shield / jab-reset hits clear it). In the launch path, delete the DI block and compute `kbVx/kbVy` from the plain `launch`. After the line `if (cc && kb < 60) { victim.kbVy = 0; victim.tumble = false; }` add `victim.diPending = !(victim.onGround && victim.kbVy >= 0);` (no DI for knockback that keeps a grounded victim down).
  - In `update()`, in `players.forEach(p => { if (p.hitstop > 0) { p.hitstop--; return; }`, make the hitstop branch `if (p.hitstop > 0) { if (p.hitstop === 1 && p.diPending) { applyDI(p); p.diPending = false; } p.hitstop--; return; }`. The input for that frame is already sampled above (`sampleP1Input` / the CPU) when this runs.
- Pitfall: `kbVy` is screen-down positive, while the DI math is y-up, so keep the minus signs exactly as written. Don't apply DI to the attacker (only the victim gets `diPending`). Leave the scaling linear in `cross`. Melee's exact curve is unconfirmed and is a GDD deviation row, so don't switch it to sin². Hitstun, tumble and `lastKB` stay computed in `applyHit` from `kb`, because DI changes only the angle. The CPU's DI line (Hard, `stickY -0.7`) now matters on the last hitlag frame instead of the hit frame. Run section 51 and the CPU sections.
- Done when: section 70, 2 TODO lines (last-frame read: 27 +-1 when held only on the last frame, 45 +-0.5 when released on it; grounded 0-deg hit keeps kbVy 0 and the victim grounded). The section 70 guard (held throughout -> 27, none -> 45) and all KO targets still pass.

### 5. Sakurai angle 361 (ROADMAP M0-HIT-07)
- Why: section 71. `applyHit(..., 361, ...)` treats 361 as 1 deg (measured 1.0 deg for every case). Melee (SmashWiki "Sakurai angle", checked 2026-12-05): a grounded victim gets 0 deg at kb <= 32 and 44 deg at kb >= 32.1, linear in between. An airborne victim gets 45 deg at any kb.
- Change: in `applyHit`, directly before `const rad = (angle * Math.PI) / 180;` (after the crouch-cancel `kb *= 2 / 3`), add:
  ```js
  if (angle === 361) angle = !victim.onGround ? 45 : kb <= 32 ? 0 : kb >= 32.1 ? 44 : 44 * (kb - 32) / 0.1;
  ```
  Then document the convention in a one-line comment above it (angle from "away from the attacker", 0 = horizontal, 90 = up, 270 = down). Don't convert any move to 361 in this item.
- Pitfall: use the victim's `onGround` at hit time, not the attacker's. With item 4 in, a grounded 0-deg launch gets no DI, which is what keeps a low-kb 361 hit on the floor. Do item 4 first. Don't change `angle` for any other value (the guard checks 45 stays 45).
- Done when: section 71, 2 TODO lines (grounded kb 29.1 -> exactly 0 deg, kb 79.1 -> 44 +-0.5; airborne kb 29.1 and 79.1 -> 45 +-0.5, all away from the attacker). The section 71 guard passes.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1. [READY] At most 4 sim steps per animation frame (ROADMAP M0-SIM-03). Added by the owner session 2026-12-05.
   - Why: section 73. `loop()` caps delta at 100 ms but has no step cap: a 100 ms or 250 ms frame runs 6 `update()` calls in one rAF and keeps the backlog.
   - Change: new `const MAX_STEPS_PER_FRAME = 4;` next to `let accumulator = 0;`. In `loop()` count the updates in the `while (accumulator >= stepLen)` loop and stop at 4; if the cap was hit, set `accumulator = 0` after the loop (drop the backlog: the game slows down instead of catching up). Keep the `delta > 100` cap.
   - Pitfall: if item 3 (M0-SIM-02) is done first, `stepLen` is just `step`; the cap works the same. Don't move `pollPadButtons()` or `render()`.
   - Done when: section 73 TODO line; its guard (one update per normal 16.7 ms frame) still passes. Owner scratch run: all checks pass.
2. [READY] Melee fast-fall rule (ROADMAP M0-MOV-02a). Added by the owner session 2026-12-05.
   - Why: section 74. Fast fall starts whenever down is **held** and `vy > 1.5` (search `if (inp.down && !p.onGround && p.vy > 1.5 && !p.fastFalling) p.fastFalling = true;` and, in the helpless branch, `if (inp.down && p.vy > 1.5) p.fastFalling = true;`): holding down from the rise fast-falls (max vy 18), and a tap on the first falling frame doesn't (vy 0.8 -> 1.5). Melee: a fresh tap of down while falling, not while rising, not while tumbling (SmashWiki "Fast fall"; holding down while rising has no effect).
   - Change: both lines use `inp.downEdge && p.vy >= 0 && !p.tumble` instead of `inp.down && p.vy > 1.5` (keep `!p.onGround` / `!p.fastFalling` where they are).
   - Pitfall: `inp.downEdge` is already computed for every input source in `sampleP1Input` (keyboard, touch stick, pad), so phone and pad get the same rule; don't add a separate timer.
   - Done when: section 74, 2 TODO lines; its guard (tap after the apex fast-falls) still passes. Owner scratch run: all checks pass.
3. [READY] Distinct poses for fast-fall and helpless (ROADMAP M0-ART-01, found by the new pose test). Added by the owner session 2026-12-05.
   - Why: section 76 (new M0-TEST-02 pose test, 58 states): falling = fastfall = helpless, all 11 joints within 3 units. The airborne branches of `armTarget` (search `if (!p.onGround) return pose(p.vy < 0 ? ARM_POSES.jump : ARM_POSES.fall);`) and `legTarget` (search `return fk(p.vy < 0 ? AIR_LEGS.jump : AIR_LEGS.fall);`) don't look at `helpless` or `fastFalling`.
   - Change: add `ARM_POSES.helpless: { near: [170, 10], far: [160, 15] }` (arms straight up, limp) and `ARM_POSES.fastfall: { near: [150, 40], far: [130, 40] }`; add `AIR_LEGS.helpless: { near: [8, 10], far: [-8, 10] }` (legs dangle) and `AIR_LEGS.fastfall: { near: [70, 120], far: [45, 100] }` (knees tucked). In both functions, directly before those generic airborne lines: `helpless` first, then `fastFalling`.
   - Pitfall: tumble, hitstun and air attacks are handled above those lines and must keep priority (helpless after up-B is set only when the attack ends). The hurtbox follows the feet, so tucked knees shrink a fast-faller's hurtbox a little; the owner scratch run shows every check (KO targets, recovery, frame-data golden file) still passes.
   - Done when: section 76 TODO line "[READY] M0-ART-01" (0 pairs outside `POSE_SAME_OK`).
4. M0-DEF-01b Shield break stun `(400 - percent) + 90` frames (490/440/390 at 0/50/100%). SmashWiki "Stun (effect)" confirms the formula for Melee but gives the mash value only for Smash 64 (4 frames per input). The Melee value is still [verify] before this can be [READY].
5. M0-DEF-02b Shield pushback, growing with damage, with attacker pushback [verify].
6. M0-HIT-06 SDI and ASDI (deps M0-HIT-02 DONE). This replaces the crouch-cancel `kbVy = 0` stand-in.
7. M0-DEF-03 / M0-DEF-04 Roll, dodge and air-dodge frame data, air-dodge momentum [verify].
8. DONE by the owner session 2026-12-05: M0-TEST-01 (section 75, tests/framedata.json; list expected changes in FRAMEDATA_EXPECTED when assigning a move change, GDD process rule 9) and M0-TEST-02 (section 76).
9. Convert jab / ftilt / nair to angle 361 once M0-HIT-07 is DONE and the GDD says they should combo like Melee's (needs a GDD decision by the reviewer first).
10. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).

## Rules for the implementer
- Read DEV_RULES.md first ("How a pass works"). Do every item in this pass, in order, then [READY] backlog items. If you skip or can't finish an item, say so in the CHANGELOG with the TODO output. Targeted edits only, never rewrite whole files. Run `bash tools/check.sh` before every commit; if it fails, commit nothing.
- One commit per item, only when complete; the message must describe the actual diff.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md or ROADMAP.md. Prepend to CHANGELOG.md, never rewrite it.
- Never set a field or velocity only so a test reads it (rule 8). If a test looks wrong, write the numbers in the CHANGELOG and leave it failing; the reviewer fixes tests (section 56 was the reviewer's bug this time).
