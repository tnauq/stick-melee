# Stick Melee Review
Reviewed commit: ca00040   Review time: 2026-12-04T16:50-06:00
Health: OK (`tools/check.sh` OK, 2225 lines; random play 2 stages x 3 CPU levels x 9 matchups x 8000 frames at 844x390 + render: 0 throws, 0 NaN, longest attack 60 frames, longest action 87, 0 grounded-helpless, 0 stuck frames; Chromium 844x390 with a fake pad: 0 page errors, pad reaches FIGHT! and starts the match)
Tests: 338/338 (node tests/sim.js); TODO 4/10 at ca00040, 10/10 with the three new patches applied (2239 lines).
DEV_RULES violations since last review: none. 3 commits (`e8bccb3` 2180 lines, `c93fdb8` 2225, `ca00040` 2225), one item each, local git (implementer@stick-melee.local), index.html never shrank, messages match the diffs, only index.html + CHANGELOG.md touched. index.html at HEAD is byte-identical to `cfbf5e4` + the three reviewer patches. CHANGELOG entries at line 1, one per commit.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. Unique-move look (Brick lean/fists, shock r 115, Zip spin) | VERIFIED (`e8bccb3`) | Brick side-B tilt min 30 (Stick 6), hand reach 19 vs 31; Zip up-B spin 730 deg, Stick -10; shock r 115/115 vs 70/70; 24 Brick/Zip move runs + render clean. Promoted to `check()` (41). |
| 1b. Side effect of item 1 (found this run) | ACCEPTED, locked | Hand hitboxes follow the drawn arm (`activeHitboxes` -> `handWorld`), so the look changed reach: Brick side-B max pinned reach 68 -> 56, Zip up-B 46 -> 74. My patch caused it and my tests missed it. Kept as design (the shoulder charge travels 8/frame; spinning hand), written into GDD, locked by new `check()` (44): Brick 50-62, Zip 66-80. Item 2 has a reach-unchanged criterion so this can't recur silently. |
| 2. Gamepad menu navigation | VERIFIED (`c93fdb8`) in the harness; real-browser bug found (-> item 1) | Harness: all 11 criteria pass, promoted (42). Chromium 844x390, versus pause: "CPU: cpu" and "Reset positions" are **visible** (the only `display:none` rule is `.overlay.hidden, #pausebtn.hidden, #ui.hidden`, so buttons with class `hidden` still show). `menuItems()` skips them, so the pad highlight jumps from Restart to Quit over two visible buttons. Pre-existing since training mode (`8a70aba`), exposed by pad nav. |
| 3. A hit clears the victim's move state | VERIFIED (`ca00040`) | Victim hit in heavy 1.3x fsmash startup: `fsmash/true/1.3` -> `null/false/1`; stale hitstun frames 490 -> 0 in 2 x 5000. Promoted (43). |
| Play-test: title fits a phone | FINDING -> item 3 | Chromium 667x375: Training button bottom 381 > 375 (cut off); 844x390: 381 of 390. Adding a title row (item 3) would push FIGHT! off an 844x390 screen, so item 3 tightens the short-screen CSS. New `tools/browser-check.js` measures this. |

## Changes for the next implementation pass (do in order)
Each item has a reviewer-made patch in `tools/patches/`, generated against `ca00040` and verified on a scratch copy (applied in order: 338/338 after each, TODO 4/10 -> 10/10; random play 9 matchups x 2 stages x 3 levels x 8000 frames clean; KO% unchanged; `node tools/browser-check.js` OK; 2239 lines). Apply with `git apply --check tools/patches/<file> && git apply tools/patches/<file>`, run `bash tools/check.sh`, commit. If `--check` fails, make the same edits by hand. If Playwright is available, also run `node tools/browser-check.js` (it prints SKIP otherwise).

### 1. Hidden menu buttons must not show in a browser
- Why: Chromium, versus pause: `p-cpumode` and `p-reset` have class `hidden` but are drawn (`node tools/browser-check.js` -> `visible .hidden: [p-cpumode,p-reset]`). Tapping them does nothing outside training, and the pad highlight skips them.
- Change: `tools/patches/item1-hidden-buttons-css.patch`: add `.overlay button.hidden` to the `display: none` rule: `.overlay.hidden, #pausebtn.hidden, #ui.hidden, .overlay button.hidden { display: none; }`.
- Done when (section 45 TODO "Item 1"): every id passed to `show(...)` (ui, p-cpumode, p-reset, menu, pause, over, pausebtn) is matched by a `display:none` selector; `node tools/browser-check.js` reports no visible `.hidden` element in a versus pause.

### 2. Distinct looks for Brick fsmash, Zip neutral-B, Zip usmash
- Why: Pillar 3. Measured with `armTarget` / `bodyPose` at ca00040: all three use Stick's pose: Brick fsmash far arm 30 on wind-up, arms 105 deg apart on hit; Zip neutral-B far arm -60, tilt 8; Zip usmash arms 125, tilt -18.
- Change: `tools/patches/item2-more-unique-looks.patch`, data only (the `lean` / `arms` fields from last pass): Brick `fsmash.arms = { wind: [195, 40], strike: [135, 0], far: [185, 40], farStrike: [130, 5] }` (two-handed hammer; no lean, so reach stays 82); Zip `nspecial`: `lean: 14, arms: { wind: [-50, 130], strike: [90, 0], far: [-50, 130], farStrike: [85, 5] }` (two-palm push); Zip `usmash`: `lean: -35, arms: { wind: [20, 120], strike: [170, 0], far: [20, 120], farStrike: [165, 5] }` (arms straight up, arched back).
- Done when (section 46 TODO "Item 2"): Brick fsmash far arm >= 150 on every wind-up frame and arms within 20 deg on active frames (patch: 185 / 5; Stick 30 / 105); Zip neutral-B far arm >= 60 and tilt >= 12 on active frames (85 / 14; Stick -60 / 8); Zip usmash both arms >= 150 and tilt <= -30 (165 / -35; Stick 125 / -18); max pinned reach within 4 of 82 / 76 / 44 (patch 82 / 78 / 44). Kept: KO lock-ins (Brick fsmash 75%, Zip usmash 185%).

### 3. Gamepad layout presets + title fits 375 px
- Why: Backlog 1 (remapping), scoped to presets so it stays pad-navigable and testable. Buttons are hard-coded in `sampleP1Input` (`b(0)` attack, `b(2)` special, `b(1) || b(3)` jump, `b(5)` grab): on a pad where B is the right face button, pressing "B" jumps. Title at 667x375 already cuts Training off (bottom 381).
- Change: `tools/patches/item3-pad-layouts.patch`: `settings.padLayout = 'gc'`; `PAD_LAYOUTS = { gc: { name: 'GameCube', attack: [0], special: [2], jump: [1, 3], grab: [5] }, modern: { name: 'A/B swap', attack: [0], special: [1], jump: [2, 3], grab: [5] } }` and `padLayout()`; `sampleP1Input` reads `lay.attack / special / jump / grab` (still inside the `padMenuLock` guard); title row `<button id="m-pad">` after Sound; `MENU_ITEMS.menu` gets `'m-pad'` between `m-sound` and `m-start`; `refreshMenu` shows the name; `bindTap('m-pad', ...)` cycles. Menus keep A = 0, B = 1. Short-screen CSS (`@media (max-height: 520px)`): overlay gap 3, padding-top 6, h1 28px, buttons padding 3px 12px.
- Done when (section 47 TODO "Item 3"): gc: button 1 jumps (rise 92), button 2 = nspecial; modern: button 1 = nspecial with no jump, button 2 jumps, button 0 jabs; `m-pad` cycles gc -> modern -> gc, label contains "swap", sits between `m-sound` and `m-start`; modern: B resumes from pause and the held B starts no attack; 3000-frame modern pad fuzz clean. Browser: `node tools/browser-check.js` OK (Training bottom 354 at 844x390 and 667x375).

## Backlog (not this pass, in priority order)
1. Menu highlight only after pad input: Chromium shows the yellow `.sel` ring on `m-p1` for mouse/touch users with no pad connected (`markMenuSel` runs whenever `navigator.getGamepads` exists).
2. Music: a short synthesized loop per stage, separate volume from SFX.
3. Stage body under the main platform (walls), then wall techs and wall jumps.
4. Full per-button remapping ("press a button" capture) if the presets aren't enough.
5. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle.

## Rules for the implementer
- Read DEV_RULES.md first. Targeted edits only, never rewrite whole files. Run `bash tools/check.sh` before every commit; if it fails, commit nothing.
- One commit per item, only when complete; the message must describe the actual diff.
- Don't edit tests/, tools/, REVIEW.md, GDD.md or DEV_RULES.md. Prepend to CHANGELOG.md, never rewrite it.
