# Stick Melee: Game Design Document (v3)

Source of truth for both automation agents. The **reviewer** (hourly at :30) writes `REVIEW.md`; the **implementer** (hourly at :00) implements what `REVIEW.md` assigns. This file describes what the game *is* and the targets it must hit; `REVIEW.md` says what to do *next*.

Last updated: 2026-12-04, build `580416f` (BROKEN: index.html is a 2-line stub; last good build `4c03816`), tests 197/197 on the last good build (+ TODO tests for assigned items, see `tests/sim.js` `todo()`).

## Pillars
1. **Melee feel.** Controls, physics and techniques follow Super Smash Bros. Melee unless this doc says otherwise.
2. **Low time-to-kill.** Stocks end fast. Tuning targets are below.
3. **Readable stick figures.** Every state has a distinct pose. A moves and B moves look different at a glance.
4. **Plays on a phone.** Every feature must work with the on-screen stick + A/B/S, at 844x390.

## Architecture (single file: `index.html`)
- Fixed 60 Hz sim (`update()`), rendering separate (`render()`), world 1600x900 scaled to the screen by `getCamera()`.
- Per-player input sampled once per frame (`sampleP1Input` -> `p.input`). The CPU writes `p2.input`. The sim never reads `keys` directly.
- Attacks: `attacks` table (startup/active/recovery, dmg, bkb, kbg, angle). `atkData(p)` applies heavy / charge / fighter power.
- Non-attack states run as timed **actions** (`ACTIONS`, `startAction`, `stepAction`) with optional intangibility windows.
- Knockback: Melee formula `meleeKB()`, separate decaying launch vector (`kbVx/kbVy`).
- Fighters: per-player stats `p.s` from `FIGHTERS`.
- Tests: `node tests/sim.js` loads the real script headless and measures behavior. `check()` tests must pass; `todo()` tests are the "Done when" criteria of currently assigned items and don't fail the run until the reviewer promotes them. **Only the reviewer edits `tests/`.**

## Controls (Melee layout)
| | Keyboard | Phone | Gamepad (standard mapping) |
|---|---|---|---|
| Move | A/D, arrows (double-tap = dash) | Stick (>60% = dash) | Left stick (deadzone 0.15, analog) |
| Jump | W / up (tap = short hop, hold = full hop) | Flick stick up | Button 1 / 3, or left stick up past 0.6 |
| A | J | A | Button 0 |
| B | K / X | B | Button 2 |
| Shield (L) | L / Shift | S | Trigger 6 / 7 (value > 0.3) |
| Grab (Z) | Z | S + A | Button 5 |
| Smash / aerial (C-stick) | - | - | Right stick past 0.7: one attack per flick; re-arms only after the stick returns inside 0.7 |
| Pause / start | Esc / Enter | II button | Button 9 (Start): pauses/resumes, starts a match from the title or game-over screen |

Gamepad input ORs with keyboard and touch. The touch UI is hidden while a pad is connected and comes back as soon as it is unplugged (touch devices only).

Tap = light, hold 8 frames = heavy. Ground heavies charge (max 40 frames, 1.367x damage, twinkle at full, auto-fire 30 frames later). Air heavies fire at the threshold.

## Systems (implemented)
- Movement: dash, walk, air drift with no air turnaround, fast-fall, jumpsquat, short/full hop, tap-jump cancels (A/B in jumpsquat; A/B within 3 frames of an air jump refunds it).
- Attacks: jab, 3 tilts, dash attack, 3 smashes, 5 aerials (each with a heavy), 4 specials (up-B recovery leaves you helpless).
- Defense: shield HP (60, drain 0.28/frame, break = 180-frame dizzy), roll, spot dodge, air dodge (wavedash), shield drop.
- Grabs: Z / shield + A, pummel, 4 throws, mash-out.
- Landing lag + L-cancel (7-frame window, halves lag), techs (20-frame window), tech roll, knockdown, getup, jab reset.
- Hit physics: Melee KB, DI (victim-only, up to 18 degrees), SDI (6 units per flick), crouch cancel (2/3 KB), hitstop, tumble.
- Ledge: intangible on the first grab per airtime, one player per ledge, get up / roll / attack / jump / drop.
- Fighters: Stick (balanced), Brick (heavy), Zip (light).
- Input: keyboard, touch, and gamepad (GameCube layout, C-stick smashes/aerials, Start polled every rAF so it works on menus).
- CPU: Easy / Normal / Hard; recovers, techs, grabs, throws, dodges.
- Presentation: articulated arms + knees, per-state poses, white trails (A) vs pink energy (B), charge orb + twinkle, Smash HUD, KO blast + flash + slow motion, synthesized SFX, blood that splats onto platforms (cleared on reset, toggleable), title / pause / game-over menus.

## Tuning targets (tests enforce these; don't change them without updating the test in the same review)
| Target | Value |
|---|---|
| Fsmash from center KO (Stick vs Stick) | 80-110% (now 90%) |
| Full-charge fsmash KO | 65-90% (now 75%) |
| Usmash vertical KO | 120-160% (now 145%) |
| Jab | never KOs |
| Attack reach (max pinned hit distance, `REACH = 1.2`) | jab >= 64, ftilt/fsmash >= 80, dsmash >= 70, nspecial >= 72, utilt >= 50, dtilt >= 38 (now 66/84/84/74/76/52/40) |
| Knockback order | Brick < Stick < Zip |
| Hard CPU tech rate | at least 40 points above Easy |
| Fuzz: 5000 random frames vs CPU with rendering | no crash, no NaN |
| Gamepad fuzz: 3000 random pad frames vs CPU with rendering | no crash, no NaN |

## Process rules (both agents)
**The implementer must read `DEV_RULES.md` (how to edit without blanking files) and run `bash tools/check.sh` before every commit.**

1. Never delete, empty or placeholder a file. Change `index.html` only with local `git commit`, never through a GitHub file API (DEV_RULES.md rule zero). If a pass can't finish, commit nothing.
2. Before committing: run `node --check` on the extracted script and `node tests/sim.js`. Don't commit if the script doesn't parse or tests fail.
3. One commit per item. The commit message must describe the actual diff.
4. Prepend to `CHANGELOG.md` with `[REVIEW]` or `[IMPLEMENT]` and the commit sha. Never rewrite old entries.
5. Implementer: don't edit `tests/`, `tools/`, `REVIEW.md`, `GDD.md` or `DEV_RULES.md`. Reviewer: don't edit `index.html`.
6. No vague changelog words ("snappier", "polish"). Write what changed and the measured result.
