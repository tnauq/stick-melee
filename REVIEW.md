# Stick Melee Review
Reviewed commit: 891b0f8   Review time: 2026-12-04T18:51-06:00
Health: OK (`tools/check.sh` OK, 2288 lines; random play 2 stages x 3 CPU levels x 9 matchups x 8000 frames at 844x390 + render, music Low: 0 throws, 0 NaN, longest single attack 46 frames (Brick heavy air down-B), longest action 87, 0 stuck; 532 KOs, median 81% (p10 39, p90 129); 74844 music notes; `node tools/browser-check.js` OK)
Tests: 357/357 (node tests/sim.js); TODO 0/8 at 891b0f8, 8/8 with the two new patches applied (2298 lines).
DEV_RULES violations since last review: none. 2 commits (`f89d095` 2240 lines, `891b0f8` 2288), one item each, local git (implementer@stick-melee.local), index.html never shrank, only index.html + CHANGELOG.md touched, messages match the diffs. index.html at `f89d095` = `77256fd` + item1 patch, at `891b0f8` = + item2 patch, byte-identical. CHANGELOG entries quote the measured TODO values correctly.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. Pad highlight only while a pad is connected | VERIFIED (`f89d095`) | Harness, 4 null pads: title [] pause [] over []; plug m-p1 -> stick m-players -> unplug [] -> replug m-p1; `connected:false` = []. Chromium 844x390 / 667x375 / 1280x720: title `.sel` []. Promoted (48). |
| 2. Background music per stage, separate volume | VERIFIED (`891b0f8`) | 10 s bf Low: 123 notes, 14 pitches, in order, 0.07 s ahead; fd differs (73,294,...); gain Low 0.075 / High 0.150, Off 0 notes, SFX off still 123; paused +0, resume +25 with 0 past-due, title +0; m-music 1->2->0->1 on the m-sound row; 3000-frame fuzz 435 notes, 2 contexts. Chromium: both contexts `running` after a click and after Enter. Promoted (49). |
| Play-test (headless, 432k frames) | FINDINGS -> items 1, 2 | Music context is never created in a gesture (only `SFX.unlock()` is called from handlers). The main stage is an 18-unit slab: Hard CPU recovers from only 80/108 spots below the lip; a player rising past the lip from x edge-12 is teleported to +58 under the slab ("hit from below" check in `update()`, `p.y < plat.y + plat.h + 40`) and dies. |

## Changes for the next implementation pass (do in order)
Each item has a reviewer-made patch in `tools/patches/`, generated against `891b0f8` (item 2 on top of item 1) and verified on a scratch copy: 357/357 after each; TODO 4/8 after item 1, 8/8 after item 2; random play clean (543 KOs, median 82%); browser-check OK; 2298 lines. Apply with `git apply --check tools/patches/<file> && git apply tools/patches/<file>`, run `bash tools/check.sh` and `node tools/browser-check.js`, commit. If `--check` fails, make the same edits by hand.

### 1. Start the music AudioContext inside a user gesture
- Why: `MUSIC`'s context is first made by `MUSIC.tick()` from `update()` (rAF). `bindTap` / keydown / canvas touchstart call only `SFX.unlock()`. Chromium allows it (sticky activation, measured `running`), WebKit (iOS Safari, the 844x390 target) only starts a context created or resumed inside the handler. Harness 50: tap FIGHT! starts 1 of 2 contexts in the gesture.
- Change: `tools/patches/item1-music-unlock.patch`. In the `MUSIC` IIFE return: `unlock() { ensure(); },`. `bindTap`'s `go`: `... fn(); MUSIC.unlock(); refreshMenu(); ...` (after `fn()`, so Off -> Low creates it in that tap). Canvas `touchstart`: `{ SFX.unlock(); MUSIC.unlock(); }`. keydown: `SFX.unlock(); MUSIC.unlock();`.
- Done when (section 50 TODO "Item 1"): FIGHT! tap with Music Low -> 2 contexts started in the tap, still 2 after 10 s, 60+ notes; Enter with High -> 2 in the keydown; m-music Off -> Low creates the context in that tap; canvas touchstart -> 2.

### 2. Stage body: walls and underside
- Why: Backlog 1. The main platform is drawn and collided as an 18-unit slab (`getPlatforms`, `h: 18`). Measured: a player launched sideways 70 below the top flies under the stage (x reaches edge+206); one rising from below stops at +28; one rising past the lip from x edge-12 (vy -11, holding in) is pushed under to +58 and falls to a KO; Hard CPU recovery grid 80/108.
- Change: `tools/patches/item2-stage-body.patch`. `const STAGE_DEPTH = 130, BODY_HALF_W = 10;` after `let currentStage`; `depth: STAGE_DEPTH` on both main platforms. In `update()` replace the "hit from below" block under `if (plat.main)` with: `bot = plat.y + depth`, `L/R = edge -/+ 10`, `px = p.x - (p.vx + p.kbVx)`; wall: `feet > plat.y + plat.h + 14 && p.y - 30 < bot && L < p.x < R && (px <= L || px >= R)` -> `p.x = L or R`, zero vx/kbVx into the wall; else underside: `L < p.x < R && p.y - 30 < bot && p.y - tvy - 30 >= bot - 0.01 && tvy < 0` -> `p.y = bot + 30`, zero vy/kbVy. `render()`: `if (plat.depth)` fill `#26262f` from `plat.y + plat.h`, height `depth - h`, before the top.
- Done when (section 51 TODO "Item 2"): both stages depth 130; launched into either wall 70 below the top -> x stops 10 outside the edge; rising from below -> top stops 130 below the surface; rising past the lip from x edge-12 lands on top within 40 frames; Hard CPU recovers from 100+ of 108 spots (patch 104); render draws a stage-wide fillRect 100+ tall. All KO tuning targets (sections 19+) still pass.

## Backlog (not this pass, in priority order)
1. Wall tech (shield within 20 frames of hitting a wall in tumble -> stop, intangible) and wall jump (jump while touching the wall in the air), on top of item 2.
2. Full per-button remapping ("press a button" capture) if the presets aren't enough.
3. Music for menus (title loop) and a KO sting; duck music under the KO flash.
4. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle.

## Rules for the implementer
- Read DEV_RULES.md first. Targeted edits only, never rewrite whole files. Run `bash tools/check.sh` before every commit; if it fails, commit nothing.
- One commit per item, only when complete; the message must describe the actual diff.
- Don't edit tests/, tools/, REVIEW.md, GDD.md or DEV_RULES.md. Prepend to CHANGELOG.md, never rewrite it.
- CHANGELOG bullets must quote the values in the diff and the TODO lines.
