# Stick Melee Review
Reviewed commit: 77256fd   Review time: 2026-12-04T17:49-06:00
Health: OK (`tools/check.sh` OK, 2239 lines; random play 2 stages x 3 CPU levels x 9 matchups x 8000 frames at 844x390 + render: 0 throws, 0 NaN, longest single attack 39 frames, longest single action 71 (being grabbed, mash-out), 0 stuck; 547 KOs, median 81%; `node tools/browser-check.js` OK except the new no-pad highlight check -> item 1)
Tests: 348/348 (node tests/sim.js); TODO 0/9 at 77256fd, 9/9 with the two new patches applied (2288 lines).
DEV_RULES violations since last review: none. 3 commits (`fab7e3a` 2225 lines, `541174e` 2228, `77256fd` 2239), one item each, local git (implementer@stick-melee.local), index.html never shrank, only index.html + CHANGELOG.md touched, commit messages match the diffs. index.html at HEAD is byte-identical to `ca00040` + the three reviewer patches. CHANGELOG inaccuracy: the `541174e` entry lists Zip neutral-B arms `wind [-10,70] ...` and usmash `wind [150,165] ...`; the committed values are the patch's `wind [-50,130] / strike [90,0]` and `wind [20,120] / strike [170,0]`. Log what the diff contains.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. Hidden menu buttons not shown in a browser | VERIFIED (`fab7e3a`) | Chromium 844x390 / 667x375 / 1280x720 versus pause: visible `.hidden` = [] (was [p-cpumode,p-reset]). Harness: all 7 `show()` ids matched by a display:none rule. Promoted (45). |
| 2. Looks for Brick fsmash, Zip neutral-B, Zip usmash | VERIFIED (`541174e`) | Brick fsmash wind-up far arm 185 (Stick 30), active arm gap 5 (Stick 105); Zip nspecial far 85, tilt 14 (Stick -60 / 8); Zip usmash arms 165, tilt -35 (Stick 125 / -18); reach 82/78/44 (was 82/76/44). KO lock-ins pass. Promoted (46). |
| 3. Gamepad layout presets + title fits 375 px | VERIFIED (`77256fd`) | gc: b1 rise 92, b2 nspecial; modern: b1 nspecial rise 0, b2 rise 92, b0 jab; m-pad gc -> "A/B swap" -> gc; modern B resumes with no attack; 3000-frame modern fuzz clean. Chromium Training bottom 354 at 844x390 and 667x375. Promoted (47; order check relaxed to "after m-sound, right before m-start" for item 2's row). |
| Backlog 1 (play-test, Chromium) | FINDING -> item 1 | New browser check: title `.sel` with no pad = [m-p1] at all 3 sizes. Cause: `pollPadButtons` runs whenever `navigator.getGamepads` exists (Chromium returns 4 nulls), `menuItems()` non-empty -> `markMenuSel()` adds `sel`. |

## Changes for the next implementation pass (do in order)
Each item has a reviewer-made patch in `tools/patches/`, generated against `77256fd` and verified on a scratch copy (applied in order: 348/348 after each; TODO 3/9 after item 1, 9/9 after item 2; random play 9 matchups x 2 stages x 3 levels x 8000 frames clean; `node tools/browser-check.js` OK; 2288 lines). Apply with `git apply --check tools/patches/<file> && git apply tools/patches/<file>`, run `bash tools/check.sh` and `node tools/browser-check.js`, commit. If `--check` fails, make the same edits by hand.

### 1. Pad highlight only while a pad is connected
- Why: Chromium, no pad: `m-p1` has class `sel` (yellow ring) on the title for every mouse/touch player; the pause and game-over screens get `p-resume` / `o-rematch` the same way (harness section 48: title [m-p1] pause [p-resume] over [o-rematch]).
- Change: `tools/patches/item1-highlight-needs-pad.patch`. In `pollPadButtons`: `const anyPad = !!pads && Array.prototype.some.call(pads, gp => gp && gp.connected !== false);` `const items = anyPad ? menuItems() : [];` and the else branch calls `markMenuSel(!anyPad)`. `markMenuSel(off)`: `const items = off ? [] : menuItems();` (clears every `sel`).
- Done when (section 48 TODO "Item 1"): with `getGamepads` returning 4 nulls, no `sel` after 30 polls on title, pause and game over; plugging a pad in -> `m-p1`, stick down -> `m-players`, unplug -> none, replug -> `m-p1`; a pad with `connected: false` counts as none; section 42 unchanged; browser-check `title .sel with no pad: []`.

### 2. Background music per stage, separate volume (Backlog 2)
- Why: GDD presentation has SFX only; Backlog 2 since `ca00040`.
- Change: `tools/patches/item2-music.patch`. `settings.music: 1`; `MUSIC_VOLS = [0, 0.3, 0.6]`, `MUSIC_NAMES = ['Off', 'Low', 'High']`; `SONGS.battlefield` (132 bpm) and `SONGS.fd` (104 bpm), 16 steps of MIDI bass (triangle) + lead (square); `MUSIC` IIFE before `SFX` with its own AudioContext and an `out` gain (`MUSIC_VOLS[settings.music] * 0.25`) -> destination, `start(stage)` and `tick()` (schedules 16ths up to 0.2 s ahead, jumps to `currentTime + 0.05` if behind). `MUSIC.tick()` right after `if (matchState !== "playing") return;` in `update()`; `MUSIC.start(currentStage)` in `startMatch`; `<button id="m-music">` on the Sound row (no new row, so the title still fits 375 px); `'m-music'` after `'m-sound'` in `MENU_ITEMS.menu`; label `Music: Low`; `bindTap('m-music', ...)` cycles 1 -> 2 -> 0.
- Done when (section 49 TODO "Item 2", fake AudioContext via `boot(..., { window: { AudioContext } })`): 10 s battlefield at Low: 60+ notes, 5+ pitches, in order, <= 0.25 s ahead (patch: 123 / 14 / 0.07); fd's first 12 pitches differ; High gain > Low > 0 (0.150 / 0.075), Off = 0 notes, Sound off still 60+ notes; paused 5 s = 0 new notes, resume adds notes none before the resume time, title = 0; m-music cycles Low -> High -> Off -> Low on the m-sound row, right after m-sound in the pad menu; 3000 CPU frames with music High: no throw, all finite, <= 2 AudioContexts, 300+ notes (435). Browser: Training bottom <= 375 at 667x375, all title buttons inside the width.

## Backlog (not this pass, in priority order)
1. Stage body under the main platform (walls), then wall techs and wall jumps.
2. Full per-button remapping ("press a button" capture) if the presets aren't enough.
3. Music for menus (title loop) and a KO sting; ducking music under the KO flash.
4. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle.

## Rules for the implementer
- Read DEV_RULES.md first. Targeted edits only, never rewrite whole files. Run `bash tools/check.sh` before every commit; if it fails, commit nothing.
- One commit per item, only when complete; the message must describe the actual diff.
- Don't edit tests/, tools/, REVIEW.md, GDD.md or DEV_RULES.md. Prepend to CHANGELOG.md, never rewrite it.
- CHANGELOG bullets must quote the values in the diff (the `541174e` entry did not).
