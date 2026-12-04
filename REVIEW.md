# Stick Melee Review
Reviewed commit: cfbf5e4   Review time: 2026-12-04T15:52-06:00
Health: OK (`tools/check.sh` OK, 2176 lines; random play 2 stages x 3 CPU levels x 9 matchups x 8000 frames at 844x390 + render: 0 throws, 0 NaN, longest attack 80 frames, longest action 86, 0 grounded-helpless frames; real Chromium at 844x390 (touch): 0 page errors, title + match render)
Tests: 319/319 (node tests/sim.js); TODO 1/18 at cfbf5e4, 18/18 with the three new patches applied (2225 lines).
DEV_RULES violations since last review: none. 3 commits (`8a5886a` 2165 lines, `3edb8fd` 2166, `cfbf5e4` 2176), one item each, local git (implementer@stick-melee.local), index.html never shrank, messages match the diffs, no reviewer-owned file touched. index.html at HEAD is byte-identical to `526436b` + the three reviewer patches. CHANGELOG entries at line 1, one per commit.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. Fsmash KO vs recovering CPU 115% -> 100% | VERIFIED (`8a5886a`) | `koPercent`: bf 100%, fd 100%; charged 65, usmash 145, jab never, Zip/Stick/Brick 85/100/125. Promoted to `check()` (19). |
| 2. Slow ledge attack: kick on the hit frames | VERIFIED (`3edb8fd`) | 50%: hit 23 in swing 21-28; 120%: hit 43 in swing 41-48 (was 22-29). Promoted (39). |
| 3. Unique moves for Brick and Zip | VERIFIED (`cfbf5e4`) | Stick 12/16/14/10 unchanged; Brick side-B 17 dmg frame 11 (Stick 7), fsmash 21 frame 11 (8), down-B 15; Zip neutral-B 5 frame 6 (9), usmash 10 frame 5 (7), up-B rise 324 (Stick 192). 9-matchup fuzz clean. Promoted (40). New lock-in test: Brick fsmash KOs Stick at 75%, Zip usmash at 185% (GDD targets 65-90 / 165-205). |
| Play-test: Pillar 3 on the new moves | FINDING -> item 1 | Brick side-B and Stick side-B have the same pose: body tilt 6 on every active frame for both, max hand reach 31 for both (`bodyPose` table `T`, `armTarget` -> `ATTACK_ARMS`). Brick down-B shock r 70 = Stick's. Zip up-B tilt fixed at -10 like Stick's. Only the stats differ. |
| Backlog 5 (stale `attackType` in hitstun) | still present | 490 frames in 2 x 5000 random frames (hitstun > 0, `attackFrame` 0, `attackType` set); a victim hit during a heavy 1.3x fsmash startup keeps `fsmash/true/1.3`. With item 1, `bodyPose` calls `atkData`, so stale fields would now feed rendering. -> item 3. |
| Backlog 2 (wall techs) | re-scoped | Both stages' main platform is 18 units thick (`getPlatforms`): there is no wall to tech on. Needs a stage body first; moved down. |

## Changes for the next implementation pass (do in order)
Each item has a reviewer-made patch in `tools/patches/`, generated against `cfbf5e4` and verified on a scratch copy (applied in order: 319/319 after each, TODO 5/18 -> 16/18 -> 18/18; random play 9 matchups x 2 stages x 3 levels x 8000 frames clean; KO% unchanged; 2225 lines). Apply with `git apply --check tools/patches/<file> && git apply tools/patches/<file>`, run `bash tools/check.sh`, commit. If `--check` fails, make the same edits by hand.

### 1. Unique-move look: Brick shoulder charge, Brick shockwave, Zip up-B spin
- Why: Pillar 3 ("every state has a distinct pose"). Measured at cfbf5e4: Brick and Stick side-B both tilt 6, hand reach 31; Brick down-B shock r 70 like Stick; Zip up-B body tilt fixed -10 like Stick.
- Change: `tools/patches/item1-unique-move-visuals.patch`: `FIGHTERS.brick.moves.sspecial` gets `lean: 30, arms: { wind: [-25, 135], strike: [15, 140], far: [-5, 135] }`, `dspecial` gets `shockR: 115`, `FIGHTERS.zip.moves.uspecial` gets `spin: 2`. `bodyPose`: after the `T` table lean, `atkData(p).lean` replaces the tilt and `spin` turns the body `360 * spin` over `active + 6` frames after startup. `armTarget`: `A = atk.arms || ATTACK_ARMS[p.attackType]`. Both shock effects use `atk.shockR || 70`; in `onLand` read it into `shockR` **before** `startAction` (it clears `attackType`; reading it after throws `Cannot read properties of undefined (reading 'shockR')`, which the training and 2P fuzz tests caught on the first draft).
- Done when (section 41 TODO "Item 1"): Brick side-B tilt >= 25 on all active frames, Stick's <= 10 (patch: 30 / 6); Brick side-B hand reach 12+ below Stick's (19 vs 31); Zip up-B total spin >= 600 deg, Stick up-B stays -10 (730); Brick down-B shock r >= 110 on the ground and on landing, Stick 70 (115/115); all Brick/Zip specials and smashes, light and heavy, 60 frames + render, no throw. Kept: section 40 damage/frame/rise checks.

### 2. Gamepad menu navigation (title, pause, game over)
- Why: a pad player can only press Start (`pollPadButtons` reads button 9 only); stage, fighters, CPU level, training, Restart and Quit need a mouse or touch.
- Change: `tools/patches/item2-pad-menu-nav.patch`: in `pollPadButtons`, after the Start handling, OR all pads into `nav = { up: axes[1] < -0.6 || btn 12, down: axes[1] > 0.6 || btn 13, a: btn 0, b: btn 1 }`; `MENU_ITEMS` per screen (`menu`, `paused`, `gameOver`); `menuItems()` skips buttons with class `hidden`; `markMenuSel()` keeps exactly one `.sel`. Edges move `menuSel` (wraps), A calls the button's tap handler (`TAP[id]`, filled by `bindTap`), B in pause calls `togglePause()`. Entering a screen resets the highlight to the first item and treats buttons already held as old. A/B that acted on a menu set `padMenuLock`; `sampleP1Input` ignores pad buttons 0-3 while it is set, and it clears once A and B are both released. CSS `.overlay button.sel { border-color: #ffd23f; box-shadow: 0 0 0 3px #ffd23f; }`.
- Done when (section 42 TODO "Item 2"): highlight starts on `m-p1`; stick down x2 -> `m-p2`, D-pad down -> `m-lvl`, up -> `m-p2`; holding down 30 polls = one step; up from the top wraps to `m-training`; A on Stage cycles battlefield -> fd and stays on the title; A on FIGHT! starts, no `.sel` while playing; Start -> `p-resume`, down -> `p-restart` -> `p-menu` in versus, -> `p-cpumode` in training; A on Resume held 12 frames starts no attack (without the lock: fsmash); B resumes without jumping (without the lock: rise 186); game over -> `o-rematch`, A rematches; an A held when a menu opens presses nothing until re-pressed; 4000-poll pad fuzz: no throw, exactly one `.sel` on menus, none in play.

### 3. A hit clears the victim's move state
- Why: `applyHit` sets `victim.attackFrame = 0` but leaves `attackType`, `heavy`, `chargeMult`. Measured: 490 stale frames in 2 x 5000 random frames; a victim hit in a heavy 1.3x fsmash startup keeps `fsmash/true/1.3`. Item 1 makes `bodyPose` call `atkData`, so this state must be clean.
- Change: `tools/patches/item3-applyhit-clear-move.patch`: `victim.attackFrame = 0; victim.attackType = null; victim.heavy = false; victim.chargeMult = 1;` in `applyHit`.
- Done when (section 43 TODO "Item 3"): that victim ends with `null/false/1`; 0 stale frames in the 2 x 5000 random frames.

## Backlog (not this pass, in priority order)
1. Gamepad button remapping (title-screen "Controls" page, stored in `settings`), now that menus are pad-navigable.
2. Music: a short synthesized loop per stage, separate volume from SFX.
3. Distinct looks for the other unique moves (Brick fsmash wind-up, Zip neutral-B / usmash), same `lean` / `arms` fields.
4. Stage body under the main platform (walls), then wall techs and wall jumps.
5. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle.

## Rules for the implementer
- Read DEV_RULES.md first. Targeted edits only, never rewrite whole files. Run `bash tools/check.sh` before every commit; if it fails, commit nothing.
- One commit per item, only when complete; the message must describe the actual diff.
- Don't edit tests/, tools/, REVIEW.md, GDD.md or DEV_RULES.md. Prepend to CHANGELOG.md, never rewrite it.
