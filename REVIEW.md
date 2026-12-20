# Stick Melee Review
Reviewed commit: e9e702a   Review time: 2026-12-20T12:45:00-06:00   Run: verify
Last spec run: 0124956
Health: OK (REVIEWER=1 bash tools/check.sh OK: index.html + src/ 3842 lines; a4c9e51 moved only the 01q action table to src/data/actions.js; no violations)
Tests: 922/922 (node tests/sim.js; M2-ENG-01m promoted; TODO 0/13 on the remaining assigned / [READY] lines)
Roadmap (STATE.md): M0 50/50, M1 129/129, M2 7/71, M3 5/64, M4 2/34, M5 1/18, P 0/10 (M2-ENG-01 parts count as one item until the split is done)
DEV_RULES violations since 81e1eb4: none. Commits: implementer 6bf9cbe (edits/M2-ENG-01i.md), 444c7e1 (edits/M2-MECH-01a.md + proposals/M2-MECH-04a-3.md, new files only); apply-edits e14fdd3 / b7b031f (M2-ENG-01i applied), e1e07cd (M2-MECH-01a rejected); state / view commits. No "Other commits", nothing under .github/, tests/, tools/ or ROADMAP.md touched by the implementer.
Rejected edit files: edits/rejected/20261220-142744-M2-MECH-01a.md: CI "second section must be 'CHANGELOG:' followed by '- ' bullet lines" (the file used `* `). Its 2 blocks match the spec exactly: resubmit unchanged with a `- ` bullet (first rejection for this reason; no spec change). Drafts: proposals/M2-MECH-04a-3.md rejected by CI twice (anchor 1 written from memory with `...`; anchor 2 in the wrong chunk): third failed draft of this item, so the reviewer wrote it (Backlog 199).
Seam check (03011ce..0124956 -- index.html = M2-ENG-01h, M2-STG-08d, M2-ENG-01i): nothing reassigns GROUND_STANCE, AIR_LEGS, KEYMAP_1P, KEYMAPS_2P or PAD_LAYOUTS (grep: no `NAME =`); 08d's carry lines use surfaceY on the moved platform as specified. Headless: KO table (section 19), every fuzz and the 600-update CPU matches pass. No new finding. A second import line from an existing module (items.js, stages.js) is supported by tools/game-source.js (each module loads once): items 203 / 206 use it.
Lanes (spec run 0124956): see "Changes" below. Backlog: 9 [READY] (191 / M2-ENG-01k moved to Benjamin). Needs spec run: M2-MECH-01a (wavedash vs crouch-in-place).

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 193 M2-ENG-01m (Benjamin) | VERIFIED: DONE 281d2dd | diff = CPU_LEVELS .. DTC_RANGE + CPU_LEVELS10 loop moved to src/data/cpu.js (exported), 1 import line + comment in index.html; index.html 3592 lines; golden b510f3da52b5f3e1 matches; 10 levels Lv 1:40 .. Lv 10:10; no test-only code; section 343 promoted to check. First edit file rejected by CI (blocks copied as a different table, no match); resubmitted correctly |
| 191 M2-ENG-01k (Benjamin) | MOVED from Backlog, open | section 341 TODO-FAIL; SEARCH `<script type="module">` and the 5 TRAINING_ lines occur once at e9e702a (index.html 143-147); chunk index-01 |
| 197 M2-MECH-01a (Lucas) | SKIPPED by implementer, NEEDS SPEC RUN | wavedash regression (see above); 198 M2-MECH-01b waits on it; not pulled |
| 202 M2-ENG-01q (Benjamin) | VERIFIED: DONE a4c9e51 | diff = 4 tables removed from index.html, 1 import line + comment; src/data/actions.js 40 lines; golden 4216432242e755aa matches; no test-only code; section 352 promoted to check |
| 189 M2-ENG-01i (Benjamin) | VERIFIED: DONE e14fdd3 | diff = the 3 blocks: src/data/input.js = KEYMAP_1P / KEYMAPS_2P / PAD_LAYOUTS lines with `export ` on each declaration, one import line, 2 comment lines in index.html; hash ee4e72e75d06b706 = golden; no test-only code; section 339 promoted |
| 190 M2-ENG-01j (Benjamin) | VERIFIED: DONE 8008166 | diff = 3 table moves to src/data/moves.js (exported) + 1 import line + comment; data hash a77b2abac3a71ec2 = golden; no test-only code; section 340 promoted to check(), removed from pass-order.txt |
| 197 M2-MECH-01a (Lucas) | REJECTED by CI (2nd time): NEEDS SPEC RUN | edits/rejected/20261220-152257-M2-MECH-01a-2.md: blocks applied as specced, but M1-TECH-01 wavedash fails (>= 60 units): stick 77->65, zip 91->78, brick 61->51 (all stand/shield; run 100->87, 114->101, 83->73). The crouch-in-place branch (`!(inp.down && !p.s.crawl)`) removes the slide that the wavedash gets from down + side after landing. Fix needs a design choice (keep the wavedash slide while an air dodge landing is active, or lower the guard); not a one-line fix |
| Draft M2-MECH-04a-3 | REJECTED by CI | proposals/rejected/20261220-122137-M2-MECH-04a-3.md and -142823-: anchor `if (P.instant && !P.charging) { // M0-INPUT-03a/b...` found 0 times; spec written by the reviewer instead (Backlog 199, section 349) |
| Backlog 190 / 193 | MOVED -> Benjamin (190 After: none; 193 After: M2-ENG-01q) | sections 340 / 343 TODO-FAIL; SEARCH texts once at 0124956; chunk names fixed (index-06 / index-08) |
| New 202 M2-ENG-01q | -> Benjamin, After: M2-ENG-01j | section 352 TODO-FAIL (golden 4216432242e755aa) |
| Backlog 195 / 198 | MOVED -> Lucas (195 After: none; 198 After: M2-MECH-01a) | sections 345 / 348 TODO-FAIL; restartMatch is in index-11 now |
| New [READY] 199-206 (not 202) | M2-MECH-04a, M2-ENG-01o / p / r / s / t / u | sections 349-356 TODO-FAIL, goldens measured at 0124956 |
| 188 M2-ENG-01h, 196 M2-STG-08d | DONE (verify run 81e1eb4) | sections 338 / 346 promoted |

## Changes for the next implementation pass (do in order)
Lanes (spec run 0124956): Benjamin = 190 (M2-ENG-01j, After: none) -> 202 (M2-ENG-01q, After: M2-ENG-01j) -> 193 (M2-ENG-01m, After: M2-ENG-01q); Lucas = 197 (M2-MECH-01a, open, After: none) -> 198 (M2-MECH-01b, After: M2-MECH-01a), and 195 (M4-DET-03a, After: none: its only edit site is above `function restartMatch() {`, view/index-11.txt, which no other item of the pass touches; checked with grep); Harper = drafting (Next for Harper below). Benjamin's 3 items each remove their own lines (index-06: 190 = AIR_LANDING_LAG .. THROWS, 202 = RUNTURN_FRAMES .. ACTIONS directly under them; index-08: 193 = CPU_LEVELS .. the CPU_LEVELS10 loop) and add an import under `<script type="module">`, which stays unique; Lucas's 197 / 198 edit controlPlayer's walk branch (index-05) and STATES / deriveState (index-01): no line shared with Benjamin. Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time. Every item's spec text is its Backlog entry below (same number). Chunk names in the specs are as of 0124956: when an item lands, the lines below it move and a declaration can move to the next or previous chunk; find it with view/MAP.md (it lists every top-level name and its chunk) and copy the SEARCH text from the chunk it is in now.
Base: 0124956 (every SEARCH text of items 190 / 193 / 195 / 197 / 198 / 202 and of [READY] 191-206 was checked with `grep -cF` at 0124956: each occurs once, or it quotes the item it comes after and says so; chunk names checked against view/MAP.md).
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html and occurs there once. Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. To insert a line, SEARCH the anchor line and REPLACE with the anchor line plus the new line(s).
### 1. M1-EDGE-12: DONE 7e7797a (verified at verify run 130f1f9; do not resubmit) - hits tested after every player has stepped
### 2. M1-HIT-04a: DONE 4cf90ce (verified at a3481a8; do not resubmit) - sleep hits (ROADMAP M1-HIT-04, part a)
- Lane: Lucas | DONE. Its code (`asleep` in ACTIONS, `sleepFrames`, the applyHit sleep block, the actionInput mash branch, the `asleep` pose) is what items 4 and 5 build next to.

### 3. M1-ART-03: DONE a84e799 (verified at verify run 130f1f9; do not resubmit) - light shield drawn paler
### 4. M1-HIT-04b: DONE 6b96b78 (verified at spec run 8c9e894; do not resubmit) - stun hits

### 5. M1-HIT-04c: DONE c9d5dd4 (verified at 1014e4b; do not resubmit) - freeze hits

### 6. M1-MOV-13: DONE 0af98af (verified at dc66499; do not resubmit) - air jumps with falling heights

### 7. M1-HIT-04e: DONE 6478b03 (verified at spec run 8c9e894; do not resubmit) - fire and darkness hit sparks

### 8. M1-HUD-04d: DONE 7c751e5 (verified at 1014e4b; do not resubmit) - training input display

### 9. M1-CPU-10a: DONE 45c959c (verified at verify run bb636ac; do not resubmit) - training Tech option
### 10. M1-ART-02a: DONE 4881f34 (verified at spec run e17af88; do not resubmit) - status effect visuals
### 11. M1-ART-02b: DONE 90c0da7 (verified at verify run dcdab20; do not resubmit) - electric skeleton flicker
### 12. M1-CPU-10b: DONE f4edc2d (verified at verify run 8dc2514; do not resubmit) - training DI option

### 13. M1-MOV-09: DONE 1c02335 (verified at verify run 377f606; do not resubmit) - moonwalk
### 14. M1-CPU-09a: DONE c9478a3 (verified at verify run dff0eeb; do not resubmit) - covered ledge getup avoidance
### 15. M1-CPU-10c: DONE d292777 (verified at verify run 40f88d5; do not resubmit) - training OoS option
### 16. M1-CPU-10e: DONE dd8c6db (verified at spec run 7bcc32a; do not resubmit) - training Recover option
### 17. M1-CPU-04a: DONE 3624950 (verified at verify run 377f606; do not resubmit) - CPU L-cancel rate by level
### 18. M1-CPU-08b: DONE 286a549 (verified at verify run dff0eeb; do not resubmit) - CPU shield drop
### 19. M1-CPU-10d: DONE a80ef9a (verified at verify run 3766ab6; do not resubmit) - training CPU "dashdance"
### 20. M1-HIT-04d: DONE debb53a (verified at verify run 3766ab6; do not resubmit) - bury hits
### 21. M1-CPU-10f: DONE 7ba7e2d (verified at verify run eb255f1; do not resubmit) - training CPU mode "runaway"
### 22. M1-CPU-04b: DONE 0d15853 (verified at verify run e5a1eb8; do not resubmit) - a level >= 7 CPU dash-dances at the edge of range (ROADMAP M1-CPU-04, part b; spec run 7bcc32a; section 227; moved from Backlog 107 at verify run 3766ab6)
### 23. M1-CPU-06a: DONE b416ba3 (verified at verify run 5d42274; do not resubmit) - a level >= 6 CPU hogs the ledge against a low recovery
### 24. M1-CPU-09b: DONE 6af14c5 (verified at spec run 9a7e996; do not resubmit) - a level 10 CPU ledge-dashes when the getup is covered
### 25. M1-EDGE-06: DONE e44fc76 (verified at spec run 9a7e996; do not resubmit) - a hidden tab pauses a local match
### 26. M1-CPU-06b: DONE c71d5f4 (verified at verify run df7710a; do not resubmit) - offstage fair / bair
### 27. M1-CPU-06c: DONE a196380 (verified at verify run 0df3eb2; do not resubmit) - a level >= 7 CPU waits in from the ledge and punishes the getup / roll
### 28. M1-CPU-07a: DONE 9a66903 (verified at verify run 20bc071; do not resubmit) - a level >= 8 CPU tech-chases with a grab
### 29. M1-CPU-04c: DONE 52a6cfd (verified at spec run 048518d; do not resubmit) - a level >= 8 CPU wavedashes out of shield after a blocked hit
### 30. M1-CPU-07b: DONE 9d17443 (verified at verify run 4be40be; do not resubmit) - a level >= 9 CPU follows its down-throw with a short-hop nair
### 31. M1-CPU-07c: DONE 8c5bfe6 (verified at spec run 0ee7808; do not resubmit) - per thrower / victim down-throw follow-up ranges
### 32. M1-INP-02c: DONE d181910 (verified at verify run 0df3eb2; do not resubmit) - pad button bindings in `settings.bindings.pad`
### 33. M1-INP-02d: DONE f67a829 (verified at verify run 9cb8e40; do not resubmit) - analog pad triggers give a light shield
- Lane: Lucas | DONE.
### 34. M1-INP-02e: DONE 4e333e4 (verified at spec run 0ee7808; do not resubmit) - the Controls screen's Pad set captures pad buttons

### 35. M3-A11Y-02a: DONE 2bdb868 (verified; do not resubmit) - reduced flashing and a screen-shake setting (ROADMAP M3-A11Y-02, part a: settings and behaviour; Backlog 115 of spec run 048518d, anchors re-checked at 0ee7808; section 240)
- Lane: Benjamin | After: none (edit sites, all once at 0ee7808: see "Change"; no other open item touches them)
- Why: section 240 at 048518d: the only switch is `settings.reduceFlash` (boolean, no menu): 6 KO flashes in 60 updates start 6 full-screen flashes, the KO flash peaks at alpha 0.55, and the KO shake moves the world 45.6 px whatever the player wants. ROADMAP M3-A11Y-02 / owner decision 14: flashes normal / reduced / off (reduced: at most 3 per second at 30 % brightness) and shake 0-100 %.
- Change (7 blocks):
  1. `view/index-08.txt`. SEARCH `tapJump: true, inputDisplay: true };` (the end of the SETTINGS_DEFAULTS line) -> REPLACE with `tapJump: true, inputDisplay: true, flashes: 'normal', shake: 100 };`
  2. Same chunk. SEARCH `function padLayout() { return PAD_LAYOUTS[settings.padLayout] || PAD_LAYOUTS.gc; }` -> REPLACE with that line followed by `function flashMode() { return settings.reduceFlash ? 'off' : (settings.flashes || 'normal'); }   // M3-A11Y-02: 'normal' | 'reduced' | 'off'; the old reduceFlash flag (M1-ART-04) = off`
  3. Same chunk, sanitizeSettings (2 spaces). SEARCH `  if (typeof raw.reduceFlash === 'boolean') out.reduceFlash = raw.reduceFlash;` -> REPLACE with that line followed by these 2 lines:
     ```
       out.flashes = ['normal', 'reduced', 'off'].includes(raw.flashes) ? raw.flashes : raw.reduceFlash === true ? 'off' : 'normal';   // M3-A11Y-02a
       if (Number.isFinite(raw.shake)) out.shake = Math.max(0, Math.min(100, Math.round(raw.shake)));   // percent
     ```
  4. `view/index-05.txt`, applyHit (2 spaces). SEARCH `  if (kb > IMPACT_KB && !settings.reduceFlash) impactT = 2;` -> REPLACE with `  if (kb > IMPACT_KB && flashMode() !== 'off' && !(flashMode() === 'reduced' && frame - lastFlashF < 20)) { impactT = 2; lastFlashF = frame; }   // M3-A11Y-02a: reduced = one full-screen flash per 20 updates at most`
  5. `view/index-09.txt`. SEARCH `let screenFlash = 0, impactT = 0, slowmo = 0, countdown = 0;` -> REPLACE with `let screenFlash = 0, impactT = 0, slowmo = 0, countdown = 0, lastFlashF = -999;   // lastFlashF: the frame of the last full-screen flash (M3-A11Y-02a)`
  6. Same chunk, koEffects (2 spaces). SEARCH `  screenFlash = settings.reduceFlash ? 0 : 12; shake = 24; slowmo = 40;` -> REPLACE with `  const fm = flashMode(); screenFlash = fm === 'off' || (fm === 'reduced' && frame - lastFlashF < 20) ? 0 : 12; if (screenFlash) lastFlashF = frame; shake = 24; slowmo = 40;   // M3-A11Y-02a`
  7. `view/index-11.txt`, render. (a) SEARCH `  if (shake > 0) { sxh = (fxRandom() - 0.5) * shake * 2; syh = (fxRandom() - 0.5) * shake * 2; }` -> REPLACE with `  const shk = shake * (settings.shake == null ? 100 : settings.shake) / 100;   // M3-A11Y-02a: settings.shake (%)` followed by `  if (shk > 0) { sxh = (fxRandom() - 0.5) * shk * 2; syh = (fxRandom() - 0.5) * shk * 2; }`. (b) In the line that starts `  if (screenFlash > 0) { ctx.fillStyle = ` SEARCH ``ctx.fillStyle = `rgba(255,255,255,${(screenFlash / 12) * 0.55})`;`` -> REPLACE with ``ctx.fillStyle = `rgba(255,255,255,${(screenFlash / 12) * 0.55 * (flashMode() === 'reduced' ? 0.3 : 1)})`;`` (that is 2 SEARCH / REPLACE blocks in this chunk).
- Pitfall: (a) `frame` is the sim's update counter (`let frame = 0;`, only ever counts up), so `frame - lastFlashF` needs no reset; (b) keep `settings.reduceFlash` working (flashMode() reads it first): section 134 sets it directly; (c) the shake scale is presentation only: do not change the sim's `shake` values or how `shake` counts down; (d) section 69 (M0-SAVE-01) checks the full default key set: the 2 new keys are already expected there.
- Done when: section 240's `M3-A11Y-02a:` TODO line passes (defaults normal / 100 and the sanitize cases; 6 / <= 3 / 0 flash starts for normal / reduced / off; reduced peak alpha <= 0.17, normal 0.55; off: no impact frame; shake 0: zero camera offset, 100: non-zero). Sections 69 and 134 keep passing. G1, G2, G8.
### 36. M3-A11Y-02b: DONE 9341b1e (verified; do not resubmit) - title buttons for flashes and shake; the L-cancel flash as a ring when flashes are off (ROADMAP M3-A11Y-02, part b; Backlog 116 of spec run 048518d, anchors re-checked at 0ee7808; section 241)
- Lane: Benjamin | After: M3-A11Y-02a (uses flashMode(), settings.flashes, settings.shake)
- Why: section 241 at 048518d: there is no button for either setting (m-flash / m-shake do not exist), and with flashes off a flashing player (`p.flash` > 0 after an L-cancel or powershield) is still drawn all white (3 white strokes, 0 in its own colour). ROADMAP M3-A11Y-02: "off disables ... the white L-cancel flash (replaced by an outline)". Layout probe (tools/browser-check.js on a copy): one more title row pushes m-training to 385 px at 667x375 (fails); with FIGHT! and Training on one row it ends at 354 (passes); 3 buttons in one row overflow 667 px.
- Change (6 blocks):
  1. `view/index-01.txt` (the title HTML). SEARCH `  <div class="row"><span class="lbl">Sound</span><button id="m-sound"></button><button id="m-music"></button></div>` -> REPLACE with that line followed by `  <div class="row"><span class="lbl">Screen</span><button id="m-flash"></button><button id="m-shake"></button></div>`
  2. Same chunk. SEARCH the 2 lines `  <button id="m-start" class="big">FIGHT!</button>` and `  <button id="m-training">Training</button>` (one after the other) -> REPLACE with the single line `  <div class="row"><button id="m-start" class="big">FIGHT!</button><button id="m-training">Training</button></div>`
  3. `view/index-12.txt`, refreshMenu (2 spaces). SEARCH `  $('m-pad').textContent = padLayout().name;` -> REPLACE with these 2 lines followed by the original line:
     ```
       $('m-flash').textContent = 'Flashes: ' + ({ normal: 'Normal', reduced: 'Reduced', off: 'Off' })[flashMode()];   // M3-A11Y-02b
       $('m-shake').textContent = 'Shake: ' + (settings.shake == null ? 100 : settings.shake) + '%';
     ```
  4. Same chunk. SEARCH `bindTap('m-music', () => { settings.music = ((settings.music | 0) + 1) % MUSIC_VOLS.length; });` -> REPLACE with that line followed by these 2 lines:
     ```
     bindTap('m-flash', () => { settings.flashes = cycle(['normal', 'reduced', 'off'], flashMode()); settings.reduceFlash = false; });   // M3-A11Y-02b: the old flag is replaced by the choice
     bindTap('m-shake', () => { settings.shake = cycle([100, 50, 0], settings.shake == null ? 100 : settings.shake); });
     ```
  5. Same chunk, MENU_ITEMS. In the `  menu: [...]` line SEARCH `'m-sound', 'm-music', 'm-pad',` -> REPLACE with `'m-sound', 'm-music', 'm-flash', 'm-shake', 'm-pad',`
  6. `view/index-04.txt`, drawStick (2 spaces). (a) SEARCH `  const col = p.flash > 0 ? '#ffffff' : p.color;` -> REPLACE with `  const col = p.flash > 0 && flashMode() !== 'off' ? '#ffffff' : p.color;   // M3-A11Y-02b: no white body with flashes off`. (b) SEARCH `  ctx.translate(p.x + shakeX, p.y + leg.drop);` -> REPLACE with that line followed by `  if (p.flash > 0 && flashMode() === 'off') { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -20, 36, 0, Math.PI * 2); ctx.stroke(); }   // the flash as a ring around the body`
- Pitfall: (a) the title must still fit 667x375 (G3): the new Screen row is paid for by putting FIGHT! and Training in one row (block 2); never 3 buttons in one row; (b) the MENU_ITEMS.menu order follows the screen order (Sound row, then Screen row, then Pad row); (c) the m-flash cycle starts from flashMode(), so a saved old reduceFlash flag (shown "Off") goes to Normal on the first tap and clears the flag; (d) `cycle` already exists (`function cycle(arr, cur)`).
- Done when: section 241's `M3-A11Y-02b:` TODO line passes (m-flash Off -> Normal (clears reduceFlash) -> Reduced -> Off, labels; m-shake 100 -> 50 -> 0 -> 100, "Shake: 50%"; MENU_ITEMS.menu m-music, m-flash, m-shake, m-pad in a row; flashes off: own-colour strokes and 1 white ring, fewer white strokes than normal). The title tests (sections 49, item 3 m-pad order, music button) keep passing. G1, G3 (tools/browser-check.js: title fits 844x390 and 667x375), G4 (pad menu: MENU_ITEMS), G8.
### 37. M1-ENG-02b: DONE c6af681 (verified; do not resubmit) - the grounded movement flags end on any airborne update (ROADMAP M1-ENG-02 part 2, movement family; Harper's draft proposals/done/M1-ENG-02b.md, rewritten at spec run 0ee7808; section 242)
- Lane: Lucas | After: none (edits one line at the end of simStep; no other open item touches it)
- Why: section 242 at 0ee7808: Stick running off the right edge of FD with a full stick still has `p.running` true on the first airborne update (p.state "air"); in a 4-stage random fuzz vs a level 9 CPU, `p.turnT` / `p.dashT` / `p.running` stay set in the air on 114 / 10 / 7 player-updates (a launch from a turn or dash keeps them for the whole hitstun because controlPlayer returns early in hitstun and only clears them at `if (!p.onGround) { p.dashT = 0; p.running = false; p.turnT = 0; p.jumpsquat = 0; }`). ROADMAP M1-ENG-02: one state family at a time, no impossible flag combinations.
- Change (1 block): `view/index-10.txt`, the last line of simStep that sets every player's state (2 spaces). SEARCH `  for (const q of players) q.state = deriveState(q);` -> REPLACE with `  for (const q of players) { if (!q.onGround) { q.dashT = 0; q.running = false; q.turnT = 0; } q.state = deriveState(q); }   // M1-ENG-02b: the movement family's exit: no dash / run / turn timer survives an airborne update`
- Pitfall: (a) do not touch `p.jumpsquat` here (jumpsquat counts while still on the ground; the existing edge-leave and controlPlayer lines handle it); (b) do not move the existing clear in controlPlayer: keep it; (c) the clear must sit on this line (after physics, before deriveState), not inside the per-player physics loop, which some players skip (hitlag, grabbed, respawn).
- Done when: section 242's `M1-ENG-02b:` TODO line passes (edge run-off: running false, dashT 0, turnT 0, state "air" on the first airborne update; the fuzz shows 0 player-updates with running / dashT / turnT in the air). Section 242's guard and section 148 (M1-ENG-02 part 1) keep passing. G1, G2.
### 38. M1-ART-01b: DONE 603d480 (verified; do not resubmit) - poses for the standing turn and the moonwalk (ROADMAP M1-ART-01; audit at spec run 0ee7808; section 76)
- Lane: Lucas | After: none (edits ARM_POSES, armTarget, GROUND_STANCE and legTarget; no other open item touches them; item 36 edits drawStick, a different function)
- Why: section 76 at 0ee7808 now samples the timer states too (80 states, 0 shared). Two are still drawn as another state: the standing tilt turn (`p.turnT > 0`, TURN_FRAMES 11) is drawn exactly as idle (max joint difference 0.9 units) and the moonwalk (`p.moonT > 0`) exactly as the squat (0.9 units). ROADMAP M1-ART-01 lists both ("turn", "moonwalk (feet sliding backward)"); G5.
- Change (5 blocks; numbers are estimates, GDD "Deviations from Melee"):
  1. `view/index-02.txt`, ARM_POSES (2 spaces). SEARCH `  teeter:  { near: [150, 40],                far: [-130, 40] },` -> REPLACE with that line followed by these 2 lines:
     ```
       turn:    { near: [100, 70],                far: [-70, 50] },   // M1-ART-01b: tilt turn, arms swinging across the body
       moonwalk: { near: [60, 90],                far: [-30, 60] },   // M1-ART-01b: moonwalk, near fist low in front, far arm back
     ```
  2. Same chunk, armTarget (2 spaces). SEARCH `  if (p.teeter && p.onGround) return pose(ARM_POSES.teeter);` -> REPLACE with that line followed by `  if (p.onGround && p.moonT > 0) return pose(ARM_POSES.moonwalk);   // M1-ART-01b` and `  if (p.onGround && p.turnT > 0) return pose(ARM_POSES.turn);`
  3. Same chunk, GROUND_STANCE (2 spaces). SEARCH `  jumpsquat: { near: 12, far: -10, drop: 9 },` -> REPLACE with that line followed by `  turn:    { near: 3, far: -5, drop: 2 },     // M1-ART-01b: feet together mid-turn` and `  moonwalk: { near: -8, far: 16, drop: 3 },   // M1-ART-01b: near foot sliding back, far foot ahead`
  4. `view/index-03.txt`, legTarget (2 spaces). SEARCH `  else if (p.jumpsquat > 0) { st = GROUND_STANCE.jumpsquat; drop = st.drop; }` -> REPLACE with that line followed by `  else if (p.moonT > 0) { st = GROUND_STANCE.moonwalk; drop = st.drop; }   // M1-ART-01b` and `  else if (p.turnT > 0) { st = GROUND_STANCE.turn; drop = st.drop; }`
  5. Same chunk, legTarget's run cycle (2 spaces). SEARCH `  if (!p.attackFrame && Math.abs(p.vx) > 1.5 && p.jumpsquat === 0) {` -> REPLACE with `  if (!p.attackFrame && Math.abs(p.vx) > 1.5 && p.jumpsquat === 0 && !(p.moonT > 0)) {   // M1-ART-01b: the moonwalk keeps its stance (it slides backward faster than 1.5)`
- Pitfall: (a) in armTarget the two new lines go right after the teeter line, i.e. after the attack / tumble / hitstun / shield checks and before `if (!p.onGround)`, so attacks still win; (b) in legTarget the moonwalk branch must come before the crouch branch (the moonwalk holds the stick down, so `isCrouched` would win otherwise): inserting right after the jumpsquat branch does that; (c) presentation only: do not change TURN_FRAMES, moonT or any sim value; (d) keep the ARM_POSES / GROUND_STANCE key names exactly `turn` and `moonwalk`.
- Done when: section 76's `M1-ART-01b:` TODO line passes (turn and moonwalk each >= 8 units from every sampled state on some joint and different from each other); section 76's M0-ART-01 check stays at 0 shared pairs. G1, G2, G5.
### 39. M3-A11Y-04a: shield toggle (ROADMAP M3-A11Y-04, part a; Backlog 118 of spec run 0ee7808, anchors re-checked at 40ad58b; section 247)
- Lane: Benjamin | After: none (both SEARCH texts occur once at 40ad58b; section 247's TODO line still fails; no overlap with item 38)
- Why: section 247 at 0ee7808: one 1-update tap of the shield key shields 0 of the next 120 updates; `sanitizeSettings` drops `shieldToggle`. ROADMAP M3-A11Y-04 done-when: "with toggle shield, one tap holds the shield for 120 frames".
- Change (2 blocks):
  1. `view/index-08.txt`, sanitizeSettings (2 spaces). SEARCH `  if (typeof raw.inputDisplay === 'boolean') out.inputDisplay = raw.inputDisplay;   // M1-HUD-04d` -> REPLACE with that line followed by `  if (typeof raw.shieldToggle === 'boolean') out.shieldToggle = raw.shieldToggle;   // M3-A11Y-04a (default absent = off)`
  2. `view/index-06.txt`, sampleP1Input, right after the `p.input = { ... };` object (2 spaces). SEARCH `  const shield = p.input.shield;` -> REPLACE with these lines followed by the original line:
     ```
       if (settings.shieldToggle) {   // M3-A11Y-04a: a press toggles a latch; the latch ends when the shield ends any other way (OoS jump, hit, break, air)
         const raw = p.input.shield;
         if (raw && !S.prevRawShield) S.shieldOn = !S.shieldOn;
         else if (S.shieldOn && S.shieldLatchT > 1 && !p.shielding) S.shieldOn = false;
         S.shieldLatchT = S.shieldOn ? (S.shieldLatchT || 0) + 1 : 0;
         S.prevRawShield = raw; p.input.shield = !!S.shieldOn;
       }
     ```
- Pitfall: (a) `S` is sampleP1Input's per-slot state (`const S = inState[slot]`), so P1 and P2 latch separately; (b) the block must sit before `const shield = p.input.shield;` so shieldPressed, the roll / spot-dodge edges and L-cancel / tech presses see the latched value; (c) leave `shieldPress` alone (a latched shield with no key held falls through to its final `: 1`, a full shield); (d) the CPU never goes through sampleP1Input: nothing to do for it.
- Done when: section 247's `M3-A11Y-04a:` TODO line passes (120 / 120 updates held after a tap, second tap drops it, an OoS jump ends it, 0 updates held without the toggle, sanitize keeps a boolean). G1, G2, G8.
### 40. M4-REL-05a: DONE ab83ce5 (do not resubmit) - VERSION shown on the title (ROADMAP M4-REL-05, part a; Backlog 117 of spec run 0ee7808, anchors re-checked at cc13fc6; section 246)
- Lane: Lucas | After: none (edit sites once at cc13fc6, TODO-FAIL at cc13fc6; item 39 does not touch them)
- Why: section 246 at 0ee7808: no `VERSION` exists and the title shows no version (`m-ver` missing). ROADMAP M4-REL-05: "Semantic version in a constant (`VERSION`), shown on the title."
- Change (3 blocks):
  1. `view/index-01.txt`, the title HTML (2 spaces). SEARCH `  <h1>STICK MELEE</h1>` -> REPLACE with `  <h1>STICK MELEE <small id="m-ver" style="font-size: 12px; letter-spacing: 0; text-shadow: none;"></small></h1>`
  2. Same chunk. SEARCH `const START_STOCKS = 4;` -> REPLACE with that line followed by `const VERSION = '0.1.0';   // M4-REL-05a: semantic version shown on the title (exact name; the reviewer bumps it per milestone)`
  3. `view/index-12.txt`, refreshMenu (2 spaces). SEARCH `  $('m-lvl').textContent = cpuLv().name;` -> REPLACE with that line followed by `  $('m-ver').textContent = 'v' + VERSION;   // M4-REL-05a`
- Pitfall: (a) the `<small>` goes inside the h1, right after "STICK MELEE " (one space), so no new title row is needed and the title still fits 667x375 (G3); (b) the value is the string '0.1.0' (quotes); (c) nothing else: PATCHNOTES.md and the release tag are not part of this item.
- Done when: section 246's `M4-REL-05a:` TODO line passes. The title tests (sections 49, 241 once item 36 lands) keep passing. G1, G3.
### 41. M3-A11Y-04b: auto L-cancel, humans only (ROADMAP M3-A11Y-04, part b; Backlog 119 of spec run 0ee7808, anchors re-checked at f7e20e0; section 248)
- Lane: Benjamin | After: none (both SEARCH texts occur once at f7e20e0; section 248's TODO line still fails; no overlap with item 40)
- Why: section 248 at 0ee7808: a Stick fair landing 5 units above FD without a shield press lasts 22 updates whatever the settings; `settings.autoLCancel` does not exist.
- Change (2 blocks):
  1. `view/index-08.txt`, sanitizeSettings (2 spaces). SEARCH `  if (typeof raw.inputDisplay === 'boolean') out.inputDisplay = raw.inputDisplay;   // M1-HUD-04d` -> REPLACE with that line followed by `  if (typeof raw.autoLCancel === 'boolean') out.autoLCancel = raw.autoLCancel;   // M3-A11Y-04b (default absent = off)`
  2. `view/index-07.txt`, the aerial landing in onLand (4 spaces). SEARCH the whole line `    if (p.lcancelT > 0) { lag = Math.ceil(lag / 2); p.flash = 6; p.lcancels = (p.lcancels || 0) + 1; if (gameMode === 'training' && !isCpu(p)) training.lc.ok++; emit('sfx', 'lcancel'); }` -> REPLACE with that line followed by `    else if (settings.autoLCancel && !isCpu(p)) lag = Math.ceil(lag / 2);   // M3-A11Y-04b: assisted, no flash / sound / count; Competitive turns it off (M3-RULE-01)`
- Pitfall: (a) `else if` on the next line belongs to the L-cancel `if` above it: a real L-cancel press still flashes and counts; (b) humans only (`!isCpu(p)`): the CPU keeps its own L-cancel dice (CPU_LCANCEL); (c) the training L-cancel stats (training.lc) must not count an auto one.
- Done when: section 248's `M3-A11Y-04b:` TODO line passes (human 22 -> 11 updates, no flash, lcancels 0; CPU 22). Sections 17 (landing lag, L-cancel) and 218 (CPU L-cancel) keep passing. G1, G2, G8.
### 42. M1-ENG-02c: the attack family's exit function endAttack(p) (ROADMAP M1-ENG-02 part 2, attack family; Backlog 121 of spec run 0ee7808, anchors re-checked at 1887e79; section 251)
- Lane: Lucas | After: none (all 10 SEARCH texts occur once at 1887e79; section 251's TODO line still fails; no line shared with item 41)
- Why: section 251 at 0ee7808: with no attack and no pending press, `p.attackAir` is still true on 8498 player-updates and `p.chargeMult` != 1 on 44 (fuzz, 2 stages x 4 seeds x 3000 updates), because the 10 places that end an attack each clear a different subset of attackFrame / attackType / heavy / chargeMult / attackAir.
- Change (10 blocks; each SEARCH is a piece of one line (or 2 whole lines where stated), quoted exactly; all are small swaps):
  1. `view/index-06.txt`. SEARCH `const DASH_ATK_SPEED = 6.5;` -> REPLACE with `function endAttack(p) { p.attackFrame = 0; p.attackType = null; p.attackAir = false; p.heavy = false; p.chargeMult = 1; }   // M1-ENG-02c: the attack family's exit (exact name)` followed by `const DASH_ATK_SPEED = 6.5;`
  2. `view/index-04.txt`, commandGrab (2 lines, 2 spaces each). SEARCH the 2 whole lines `  p.attackFrame = 0; p.attackType = null;` and `  startAction(p, 'hold'); startAction(op, 'grabbed', { by: p.id }); op.facing = -p.facing;` -> REPLACE with `  endAttack(p);` and the second line unchanged
  3. `view/index-05.txt`, applyHit. SEARCH `victim.attackFrame = 0; victim.attackType = null; victim.heavy = false; victim.chargeMult = 1;` -> REPLACE with `endAttack(victim);`
  4. `view/index-06.txt`, IASA. SEARCH `inp.shieldPressed)) { p.attackFrame = 0; p.attackType = null; p.heavy = false; } }` -> REPLACE with `inp.shieldPressed)) endAttack(p); }`
  5. `view/index-06.txt`. SEARCH `p.attackFrame = 0; p.attackType = null; p.heavy = false; p.jumpsquat = 1;` -> REPLACE with `endAttack(p); p.jumpsquat = 1;`
  6. `view/index-07.txt`, startAction. SEARCH `p.attackFrame = 0; p.jumpsquat = 0; p.attackType = null; p.heavy = false; p.chargeMult = 1;` -> REPLACE with `endAttack(p); p.jumpsquat = 0;`
  7. `view/index-09.txt`, respawn. SEARCH `p.helpless = false; p.attackFrame = 0; p.attackType = null; p.jumps = 1 + p.s.airJumps;` -> REPLACE with `p.helpless = false; endAttack(p); p.jumps = 1 + p.s.airJumps;`
  8. `view/index-10.txt`, simStep's attack end (2 lines, 8 spaces each). SEARCH `        if (p.attackType === 'uspecial' && !p.onGround) p.helpless = true;` + newline + `        p.attackFrame = 0; p.attackType = null; p.heavy = false;` -> REPLACE with the first line unchanged + newline + `        endAttack(p);`
  9. `view/index-10.txt`, the ledge grab. SEARCH `p.tumble = false; p.helpless = false; p.attackFrame = 0; p.attackType = null;` -> REPLACE with `p.tumble = false; p.helpless = false; endAttack(p);`
  10. `view/index-02.txt`, resetPositions (used by restartMatch and the training reset). SEARCH `p.hp = 0; p.attackFrame = 0; p.jumps = 1 + p.s.airJumps;` -> REPLACE with `p.hp = 0; endAttack(p); p.jumps = 1 + p.s.airJumps;`
- Pitfall: (a) blocks 2 and 8 are 2-line SEARCH texts: the attack lines alone also occur inside longer lines elsewhere; (b) do not change the jab chain (`startAttack(p, next)` right after its clear) or updateLegs' autocancel line: they start or end an attack in place and set attackAir themselves; (c) applyHit keeps `victim.jumpsquat = 0;` after the call; (d) endAttack never touches `pending`, `jumpsquat`, `action` or `shielding`; (e) endAttack is a function declaration, so resetPositions (which also runs once at load, above it in the file) can call it.
- Done when: section 251's `M1-ENG-02c:` TODO line passes (endAttack is a function; 0 player-updates with attackFrame / heavy / chargeMult != 1 / attackAir and no attack, no pending press). Sections 242, 148 and the golden frame data (section 75) keep passing. G1, G2.
### 43. M3-A11Y-04c: DONE c19f178 (verified at verify run c9c7c36; do not resubmit) - charge toggle
- Lane: Lucas | After: none (SEARCH texts re-checked at 5200829: each occurs once; the TODO line still fails)
- Why: section 249 at 0ee7808: a smash charged by holding J fires on the update J is let go (state "attack" 10 updates later); `settings.chargeToggle` does not exist. ROADMAP M3-A11Y-04: "charge-hold replaced by a toggle".
- Change (2 blocks):
  1. `view/index-08.txt`, sanitizeSettings (2 spaces). SEARCH `  if (typeof raw.inputDisplay === 'boolean') out.inputDisplay = raw.inputDisplay;   // M1-HUD-04d` -> REPLACE with that line followed by `  if (typeof raw.chargeToggle === 'boolean') out.chargeToggle = raw.chargeToggle;   // M3-A11Y-04c (default absent = off)`
  2. `view/index-06.txt`, controlPlayer's charge branch (6 spaces). SEARCH `      if (!held || P.c >= CHARGE_MAX + CHARGE_HOLD || !p.onGround) {` -> REPLACE with these 2 lines:
     ```
           const release = settings.chargeToggle && !isCpu(p) ? (P.kind === 'A' ? inp.attackPressed : inp.specialPressed) : !held;   // M3-A11Y-04c: with the toggle, letting go keeps charging; the next press fires
           if (release || P.c >= CHARGE_MAX + CHARGE_HOLD || !p.onGround) {
     ```
- Pitfall: (a) only the release test changes: the HEAVY_HOLD hold that starts a charge, the full-charge twinkle and the auto-release at CHARGE_MAX + CHARGE_HOLD stay; (b) `inp.attackPressed` is the press edge, so the held button that started the charge does not fire it; (c) the pending press blocks a new attack, so the firing press starts nothing else.
- Done when: section 249's `M3-A11Y-04c:` TODO line passes (still "charge" 10 updates after letting go, the next press fires with chargeMult > 1, auto-release within 70 updates, unchanged without the toggle). Sections 18, 98 and 187 (charged heavies, 60-frame charge, charge frame) keep passing. G1, G2, G8.
### 44. M3-SAVE-01a: DONE 09f3375 (verified at verify run c9c7c36; do not resubmit) - versioned save keys
- Lane: Benjamin | After: none (SEARCH texts re-checked at 5200829: each occurs once; the TODO line still fails)
- Why: section 250 at 0ee7808: settings live under the single key `stickMeleeSettings`; `SAVE_KEYS` does not exist; an `sm.settings` key is never read. ROADMAP M3-SAVE-01: keys `sm.settings`, `sm.save`, `sm.profiles`, versioned with migrations, a corrupted key recovered without losing other keys.
- Change (3 blocks, all in `view/index-08.txt`):
  1. SEARCH `const SETTINGS_DEFAULTS = { p1: 'stick', p2: 'stick', level: 1,` (the start of that line) -> REPLACE with `const SAVE_KEYS = { settings: 'sm.settings', save: 'sm.save', profiles: 'sm.profiles' };   // M3-SAVE-01a (exact); sm.save / sm.profiles are filled by later parts` + newline + `const SETTINGS_DEFAULTS = { p1: 'stick', p2: 'stick', level: 1,`
  2. The load (2 spaces). SEARCH `  const parsed = JSON.parse(localStorage.getItem('stickMeleeSettings') || '{}');` -> REPLACE with `  const parsed = JSON.parse(localStorage.getItem(SAVE_KEYS.settings) || localStorage.getItem('stickMeleeSettings') || '{}');   // M3-SAVE-01a: the old key is read when the new one is missing; the next save migrates it`
  3. SEARCH `function saveSettings() { try { localStorage.setItem('stickMeleeSettings', JSON.stringify(settings)); } catch (e) {} }` -> REPLACE with `function saveSettings() { try { localStorage.setItem(SAVE_KEYS.settings, JSON.stringify(settings)); if (localStorage.removeItem) localStorage.removeItem('stickMeleeSettings'); } catch (e) {} }   // M3-SAVE-01a`
- Pitfall: (a) SAVE_KEYS must be defined above the load (block 1 puts it before SETTINGS_DEFAULTS); defining it next to saveSettings would leave it undefined when the load runs and every save would silently fall back to defaults; (b) never touch the `sm.save` / `sm.profiles` keys here; (c) keep the try / catch around every localStorage call (Safari private mode throws).
- Done when: section 250's `M3-SAVE-01a:` TODO line passes. Sections 69 (settings sanitize) and 238 (bindings survive a reload) keep passing. G1, G8.

### 46. M1-CPU-08c: DONE 6a56274 (verified at verify run 650f8d9; do not resubmit) - a level >= 5 CPU grabs out of shield after blocking an unsafe move (ROADMAP M1-CPU-08, part c; Harper's draft proposals/done/M1-CPU-08c.md, rewritten at spec run 6cf8881; section 253)
- Lane: Benjamin | After: none (M1-ENG-02d DONE 391345c)
- Why: section 253 at 6cf8881: after blocking a move that leaves the attacker 25 frames of recovery 12 units away (stand-in: Stick's ftilt with recovery 30, set by the test), a level 4 / 5 / 8 / 10 CPU grabs it within 15 updates in 0 / 40 trials each. cpuThink's first update after a shieldstun only rolls the wavedash dice (M1-CPU-04c). ROADMAP M1-CPU-08: "if the opponent's move has more remaining frames than the CPU's fastest OoS option, punish with it (level >= 5)". The fastest option here is the shield grab: it connects on the 7th update after the shieldstun (section 257). Reviewer decision (owner decision 33, GDD deviations): the punish is a grab only, from live frame data the CPU knows (the blocked move), not from `view`.
- Change (3 blocks):
  1. `view/index-08.txt`. SEARCH `const CPU_WDOOS = [0, 0, 0, 0, 0, 0, 0, 0.4, 0.6, 0.8];` -> REPLACE with `const CPU_OOS = [0, 0, 0, 0, 0.5, 0.6, 0.7, 0.8, 0.9, 1], OOS_GRAB_LEFT = 8, OOS_GRAB_X = 50;   // M1-CPU-08c: out-of-shield grab dice by level (exact name; estimate, GDD deviations)` + newline + a function `cpuOosGrab(c, t)` that returns true only when ALL hold: `left >= OOS_GRAB_LEFT`, `Math.abs(t.x - c.x) < OOS_GRAB_X`, `Math.abs(t.y - c.y) < 30`, `c.facing === Math.sign(t.x - c.x)`, and (last, so no dice is drawn otherwise) `Math.random() < CPU_OOS[cpuLevelNum() - 1]`; where `left` = for an attacking target (`t.attackType`): `d.startup + d.active + d.recovery - t.attackFrame` with `d = atkData(t)`; else for a target in landing lag (`t.action && t.action.type === 'landing'`): `t.action.dur - t.action.t`; else 0 + newline + the original `const CPU_WDOOS ...` line unchanged.
  2. `view/index-09.txt`, cpuThink (a piece of one long line). SEARCH `M.wdArm = false; if (!dummy && cpuEnabled && c.onGround && cpuLevelNum() >= 8 && Math.random() < CPU_WDOOS[cpuLevelNum() - 1]) {` -> REPLACE with `M.wdArm = false; if (!dummy && cpuEnabled && c.onGround && cpuOosGrab(c, t)) M.oosGo = true; else if (!dummy && cpuEnabled && c.onGround && cpuLevelNum() >= 8 && Math.random() < CPU_WDOOS[cpuLevelNum() - 1]) {` (the rest of that line stays)
  3. `view/index-09.txt` (2 spaces). SEARCH `  } else if (cpuEnabled && M.wdo && !c.ledge && c.hitstop === 0 && c.hitstun === 0) {` -> REPLACE with these 2 lines:
     ```
       } else if (cpuEnabled && M.oosGo) {   // M1-CPU-08c: grab out of shield (shield held + Z), once
         M.oosGo = false; if (c.onGround) { inp.shield = true; inp.grabPressed = true; }
       } else if (cpuEnabled && M.wdo && !c.ledge && c.hitstop === 0 && c.hitstun === 0) {
     ```
- Pitfall: (a) the order inside cpuOosGrab matters: `Math.random()` must be the last test, so a safe blocked move (the jab of section 225 leaves 0 frames) draws no extra random number and the wavedash rates of section 225 do not move; (b) the grab press is `inp.grabPressed` with `inp.shield` held (the training dummy's 'grab' OoS option does the same); (c) `left` uses the target's live `attackType` / `attackFrame` on the first update after the shieldstun, not the delayed `view`; (d) the punish takes priority over the wavedash only when it fires (`else if`); (e) block 2 sets `M.oosGo` and block 3 presses the grab in the same update (the branch sits after the dummy / recovery / edgeguard / tech-chase branches, which do not run for a grounded shielding CPU).
- Done when: section 253's `M1-CPU-08c:` TODO line passes (level 10 >= 36 / 40 grabs, level 8 >= 26, level 5 10-30, level 4 0; CPU_OOS exact). Sections 225 (wavedash OoS), 217 (shield drop), 243 (either slot) and 200 (CPU damage by level) keep passing. G1, G2.
### 47. M3-A11Y-04d: DONE 8bda2e4 (verified at verify run 1802bd2; do not resubmit) - KEYS screen toggle buttons
- Lane: Lucas | After: none (edit sites: the #controls HTML, refreshControls' c-warn line, MENU_ITEMS.controls, the c-reset bindTap; no line shared with items 45, 46, 48)
- Why: section 254 at 6cf8881: `settings.shieldToggle`, `chargeToggle` and `autoLCancel` work (parts a-c) but no button sets them. The draft put a new row on the title; measured with Chromium (tools/browser-check.js): the title's FIGHT! button already ends at 354 px of 375 at 667x375, so a row of ~31 px pushes it off screen (G3). The KEYS screen (button "Keys") has room when Reset and Back share one row: its Back button ends at 356 px at 667x375 today.
- Change (4 blocks):
  1. `view/index-01.txt`, the #controls HTML (2 whole lines, 2 spaces each). SEARCH `  <button id="c-reset">Reset</button>` + newline + `  <button id="c-back">Back</button>` -> REPLACE with these 2 lines:
     ```
       <div class="row"><button id="c-shieldT"></button><button id="c-chargeT"></button><button id="c-autoLC"></button></div>
       <div class="row"><button id="c-reset">Reset</button><button id="c-back">Back</button></div>
     ```
  2. `view/index-06.txt`, refreshControls (2 spaces). SEARCH `  $('c-warn').textContent = bindingConflicts(bindSet).length ? 'Conflict: ' + bindingConflicts(bindSet).join(', ') : '';` -> REPLACE with that line followed by `  $('c-shieldT').textContent = 'Shield: ' + (settings.shieldToggle ? 'Toggle' : 'Hold'); $('c-chargeT').textContent = 'Charge: ' + (settings.chargeToggle ? 'Toggle' : 'Hold'); $('c-autoLC').textContent = 'Auto L-cancel: ' + (settings.autoLCancel ? 'On' : 'Off');   // M3-A11Y-04d`
  3. `view/index-12.txt`, MENU_ITEMS. SEARCH `'c-grab', 'c-reset', 'c-back'],` -> REPLACE with `'c-grab', 'c-shieldT', 'c-chargeT', 'c-autoLC', 'c-reset', 'c-back'],`
  4. `view/index-12.txt`. SEARCH `bindTap('c-reset', () => { if (settings.bindings) delete settings.bindings[bindSet]; bindCapture = null; refreshControls(); });` -> REPLACE with that line followed by 3 lines, one per button: `bindTap('c-shieldT', () => { settings.shieldToggle = !settings.shieldToggle; refreshControls(); });   // M3-A11Y-04d` and the same for `c-chargeT` / `settings.chargeToggle` and `c-autoLC` / `settings.autoLCancel`
- Pitfall: (a) bindTap's wrapper calls refreshMenu() and saveSettings() but not refreshControls(), so each handler calls refreshControls() itself (else the label stays stale); (b) exact labels: "Shield: Hold" / "Shield: Toggle", "Charge: Hold" / "Charge: Toggle", "Auto L-cancel: Off" / "Auto L-cancel: On"; (c) leave the settings' defaults absent (= off) and sanitizeSettings unchanged; (d) do not touch the title HTML.
- Done when: section 254's `M3-A11Y-04d:` TODO line passes; `node tools/browser-check.js` (reviewer) shows "keys screen buttons outside: []" at 844x390 and 667x375. Sections 238 (pad capture on the KEYS screen), 247-249 keep passing. G1, G3, G4 (pad: the 3 ids are in MENU_ITEMS.controls), G8.
### 49. M3-AUD-04a: DONE 7739219 (verified at verify run 51ca586; do not resubmit) - one AudioContext with gain buses

### 50. M3-SAVE-01b: DONE 7d57b97 (verified at verify run 51ca586; do not resubmit) - saveData in sm.save

### 51. M1-ENG-02e: DONE d2225c8 (verified at spec run c188536; do not resubmit) - the hit family's exit endHitstun(p); landing ends a non-tumble hitstun above LAND_CANCEL_SPEED 2.63; 3 DTC_RANGE entries -1

### 52. M3-SAVE-02b: DONE e838022 (verified at verify run d756ae7; do not resubmit) - "Save file" / "Load file" on the KEYS screen

### 53. M3-AUD-04b: DONE b3e0e66 (verified at verify run d429d94; do not resubmit) - title sound button sets the SFX bus volume

### 54. M3-STAT-01a: DONE c701103 (verified at verify run 2adb559; do not resubmit) - per-player match stats and KO credit in the sim
- Lane: Benjamin | DONE. Its `p.stats`, `creditHit`, `lastHitBy` are what items 55 and 56 build on.

### 55. M3-STAT-01b: DONE f8bad15 (verified at verify run 8268c8e; do not resubmit) - lifetime KOs / falls / SDs / damage per fighter in saveData

### 56. M3-STAT-01c: DONE b6dd103 (verified at verify run d429d94; do not resubmit) - play time and L-cancel rate per fighter

### 57. M3-ART-02a: DONE 42a87c5 (verified at the 22:00 verify run; do not resubmit) - clank spark, shield ripple and strong-hit rays

### 58. M3-ART-02b: DONE e3317ac (verified at the 22:00 verify run; do not resubmit) - the normal hit spark, a white star

### 59. M0-INPUT-03a: DONE d086816 (do not resubmit) - keyboard / pad ground A starts on the press update; held A charges a smash that has started (ROADMAP M0-INPUT-03, part a; owner decision 36; Harper's draft proposals/done/M0-INPUT-03a-2.md, rewritten at spec run 14baf7e; section 268)
- Lane: Benjamin | After: none (edit sites: sampleP1Input's `attackHeld, specialHeld,` line, the `p.pending = {...}` line's end, the pending block's `const held` line, the `rapidjab` line, endAttack; no other item of this pass touches them)
- Why: section 268 at 14baf7e: a keyboard J tap starts the jab on update 2 (on the release); J held never starts a move until HEAVY_HOLD 8, then charges an fsmash; neutral pad A held = fsmash. Owner decision 36: on keyboard and pad the move starts on the press update, tilt vs smash is picked at that moment (flick or C-stick), and holding A only charges a smash that has already started. Melee (SmashWiki "Smash attack", M1-ATK-07): the smash plays its startup to the hold frame, freezes there while A is held (up to 60 frames, x1.367), then plays the rest. The touch buttons and the CPU keep today's tap / hold rule (GDD "Deviations from Melee", rows "Attack button ...").
- Change (5 blocks; all in `view/index-06.txt`):
  1. sampleP1Input (4 spaces). SEARCH `    attackHeld, specialHeld,` -> REPLACE with that line plus:
     `    instantA: any(KM.attack) || gpAttack, instantB: any(KM.special) || gpSpecial,   // M0-INPUT-03a: A / B held on a key or a pad button (not the touch buttons; CPUs never set them)`
  2. controlPlayer's press block (a piece of one line). SEARCH `jcUp: p.onGround && p.jumpsquat > 0 && !!inp.up && !!inp.attackPressed && !inp.kbTapJump };` -> REPLACE `jcUp: p.onGround && p.jumpsquat > 0 && !!inp.up && !!inp.attackPressed && !inp.kbTapJump, instant: inp.specialPressed && !inp.attackPressed ? !!inp.instantB : !!inp.instantA };   // M0-INPUT-03a: instant = pressed on a key / pad`
  3. controlPlayer's pending block (4 spaces). SEARCH `    const held = P.kind === 'A' ? inp.attackHeld : inp.specialHeld;` -> REPLACE with these lines, then the SEARCH line unchanged:
     ```
         if (P.instant && !P.charging && P.kind === 'A' && p.onGround) {   // M0-INPUT-03a: keyboard / pad ground A starts on the press update (Melee)
           const [type, heavy] = atkRoute(p, inp, P.kind, false);
           p.pending = null; startAttack(p, type, heavy);
           p.smashHold = p.attackType === type && /smash$/.test(type) && !!atkData(p).chargeFrame;   // A still held at the chargeFrame charges it (block 4)
           return;
         }
     ```
  4. controlPlayer, the attacking checks (4 spaces). SEARCH `    if (p.attackType === 'rapidjab' && inp.attackHeld && p.onGround) {` -> REPLACE with these lines, then the SEARCH text unchanged (it is the start of a longer line: keep the rest of that line as it is):
     ```
         if (p.smashHold && p.attackFrame > 0) {   // M0-INPUT-03a: Melee smash charge: A held when the smash reaches its chargeFrame freezes it there (M1-ATK-07)
           if ((!inp.attackHeld && !settings.chargeToggle) || !p.onGround) p.smashHold = false;
           else if (p.attackFrame >= atkData(p).chargeFrame) { const type = p.attackType; endAttack(p); p.pending = { kind: 'A', t: HEAVY_HOLD, lock: { up: false, down: false, move: 0 }, charging: true, type, heavy: false, c: 0 }; }
         }
     ```
     The existing charge code then counts `P.c`, fires on the release (or with the M3-A11Y-04c toggle on the next press, or at CHARGE_MAX) with the charge multiplier, and continues the smash from its chargeFrame: nothing to change there.
  5. endAttack (a piece of one line). SEARCH `p.heavy = false; p.chargeMult = 1; }   // M1-ENG-02c` -> REPLACE `p.heavy = false; p.chargeMult = 1; p.smashHold = false; }   // M1-ENG-02c`
- Pitfall: (a) block 3 must call atkRoute while `p.pending` is still set (chooseAttack reads `pending.flick`, `pending.dash`, `pending.jcUp`), and must sit after the B-reverse line and before `const held`; (b) it is the last code of controlPlayer, so its `return` skips nothing; (c) block 4's `endAttack(p)` clears `p.smashHold` (block 5) and the attack, so the new pending charge is drawn by actionPose and derived as state 'charge'; do not set `p.attackFrame` there; (d) do not change chooseAttack, HEAVY_HOLD, the touch path or cpuThink (CPU inputs have no `instantA` and keep the hold rule: its tuning tests depend on it); (e) the tests before section 268 drive A / B through the touch buttons (harness, spec run 14baf7e), so they keep passing unchanged.
- Done when: section 268's `M0-INPUT-03a:` TODO line passes (J = jab on update 1, held 12 never charges; direction 2 updates first = ftilt / dtilt on update 1; right + J on the same update = fsmash on update 1, tapped chargeMult 1; held 30: pending.charging fsmash from update 3-5, released fsmash with 1.1 < chargeMult <= 1.367 and attackFrame <= 5; up + J held = usmash charged; pad button 0 = jab on the press poll, stick to full + button 0 = fsmash). The two `M0-INPUT-03 (guard)` checks (touch hold = heavy) keep passing. G1 (incl. the frame-data golden file, section 75, which must not change), G2, G4 (pad path tested).

### 60. M0-INPUT-03b: DONE c3947e2 (do not resubmit) - keyboard / pad aerials and specials start on the press update, never heavy (ROADMAP M0-INPUT-03, part b; owner decision 36; Harper's draft proposals/done/M0-INPUT-03b.md, rewritten at spec run 14baf7e; section 269)
- Lane: Benjamin | After: M0-INPUT-03a (blocks 1 and 3 quote item 59's new lines)
- Why: section 269 at 14baf7e: in the air a keyboard J tap starts the aerial on the release (update 2), held 8 updates it becomes the heavy aerial; K the same for specials (heavy nspecial when held). Melee: aerials and specials start on the press; heavy aerials / specials are a touch-only addition (GDD deviations). M1-ATK-12's B-reverse (back on the stick in the 2 updates after the B press turns the special) works today through the pending wait and must keep working.
- Change (3 blocks; all in `view/index-06.txt`; they quote item 59's lines):
  1. SEARCH `    if (P.instant && !P.charging && P.kind === 'A' && p.onGround) {   // M0-INPUT-03a: keyboard / pad ground A starts on the press update (Melee)` -> REPLACE `    if (P.instant && !P.charging) {   // M0-INPUT-03a/b: keyboard / pad A and B start on the press update (Melee); never heavy`
  2. SEARCH `      p.smashHold = p.attackType === type && /smash$/.test(type) && !!atkData(p).chargeFrame;   // A still held at the chargeFrame charges it (block 4)` -> REPLACE with that line unchanged plus:
     `      if (P.kind === 'B' && p.attackType === type) p.bRevT = 2;   // M0-INPUT-03b: the B-reverse window = the 2 updates after the press (M1-ATK-12)`
  3. SEARCH `    if (p.smashHold && p.attackFrame > 0) {   // M0-INPUT-03a: Melee smash charge: A held when the smash reaches its chargeFrame freezes it there (M1-ATK-07)` -> REPLACE with these lines, then the SEARCH line unchanged:
     ```
         if (p.bRevT > 0) {   // M0-INPUT-03b: B-reverse of a special that started on the press: back past 0.35 in the next 2 updates turns it (turn only, as M1-ATK-12)
           p.bRevT--;
           if (p.attackFrame > 0 && inp.stickX && Math.sign(inp.stickX) === -p.facing && Math.abs(inp.stickX) > 0.35) { p.facing = -p.facing; p.bRevT = 0; }
         }
     ```
- Pitfall: (a) atkRoute is called with `false` (never heavy) and with `P.kind`, so up + K still routes to uspecial via the press-update `lock`; (b) the tap-jump up-air refund (`p.djCancel`) and jumpsquat cancel stay in the press block: do not move them; (c) the B-reverse turns only (vx unchanged), like the pending path; (d) no twinkle / heavy for instant presses.
- Done when: section 269's `M0-INPUT-03b:` TODO line passes (nair / fair / dair on update 1, not heavy when held 12; nspecial / sspecial on update 1, not heavy; up + K in the air = uspecial, not heavy; K then left on the next updates turns the nspecial, facing -1); section 268 and the touch guards keep passing; the B-reverse checks (section with `bRev`) keep passing. G1, G2, G4.

### 61. M1-ENG-02f: DONE 2331301 (verified at verify run 41fb640; do not resubmit) - the ledge family's exit endLedge(p) (ROADMAP M1-ENG-02 part 2, ledge family; Harper's draft proposals/done/M1-ENG-02f.md, rewritten at spec run 14baf7e; section 267)
- Rejected 2026-12-16 01:21: copied wrongly. Block 3's SEARCH must be only the piece quoted below (`p.noLedgeT = p.ledgeT >= LEDGE_HANG_MAX ? 30 : LEDGE_REGRAB_LOCK; }`); the file's line starts `  else if (opt === 'drop')`, not `    if (opt === 'drop')`. Resubmit all 8 blocks.
- Lane: Lucas | After: none (edit sites: LEDGE_HANG_MAX line, ledgeOptions, applyHit's `victim.ledge` line, startAttack's last lines, respawn, resetPositions, restartMatch; no line shared with items 51, 59, 60, 62)
- Why: section 267 at 14baf7e: `p.ledge` is cleared in 6 places and `p.ledgeT` is never reset when the hang ends (only on the next grab): over 2 stages x 3 seeds x 3000 random updates, 12732 player-updates off the ledge with ledgeT > 0; a drop after 20 updates leaves ledgeT 21, the 300-update auto-drop leaves 300. Every other ledge invariant (no action / hitstun / pending / shield / helpless on the ledge) already holds. Pattern of items 37 / 42 / 45 / 51: one exit function per state family.
- Change (8 blocks):
  1. `view/index-08.txt`. SEARCH `const LEDGE_HANG_MAX = 300, LEDGE_SLOW_EXTRA = 20, LEDGE_INV = 37, LEDGE_REGRAB_LOCK = 29;` -> REPLACE with that line unchanged plus:
     `function endLedge(p) { p.ledge = false; p.ledgeT = 0; }   // M1-ENG-02f: the ledge family's exit (exact name); keeps the ledge intangibility and ledgeGrabs`
  2. `view/index-08.txt`, ledgeOptions (2 spaces). SEARCH `  p.ledge = false; p.fastFalling = false;` -> REPLACE `  const hang = p.ledgeT; endLedge(p); p.fastFalling = false;   // M1-ENG-02f`
  3. `view/index-08.txt`, ledgeOptions. SEARCH `p.noLedgeT = p.ledgeT >= LEDGE_HANG_MAX ? 30 : LEDGE_REGRAB_LOCK; }` -> REPLACE `p.noLedgeT = hang >= LEDGE_HANG_MAX ? 30 : LEDGE_REGRAB_LOCK; }`
  4. `view/index-05.txt`, applyHit (2 spaces). SEARCH `  victim.ledge = false;` -> REPLACE `  endLedge(victim);`
  5. `view/index-05.txt`, startAttack (2 lines, 2 spaces each). SEARCH `  p.hitLog = {};` + newline + `  p.ledge = false;` -> REPLACE `  p.hitLog = {};` + newline + `  endLedge(p);`
  6. `view/index-09.txt`, respawn (a piece of one line). SEARCH `p.action = null; p.ledge = false; p.intangible = 0; p.invincible = RESPAWN_INVINCIBLE;` -> REPLACE `p.action = null; endLedge(p); p.intangible = 0; p.invincible = RESPAWN_INVINCIBLE;`
  7. `view/index-02.txt`, resetPositions (a piece of one line). SEARCH `p.tumble = false; p.ledge = false; p.shieldStun = 0;` -> REPLACE `p.tumble = false; endLedge(p); p.shieldStun = 0;`
  8. `view/index-11.txt`, restartMatch (a piece of one line). SEARCH `players.forEach(p => { p.action = null; p.ledge = false; p.grabInfo = null;` -> REPLACE `players.forEach(p => { p.action = null; endLedge(p); p.grabInfo = null;`
- Pitfall: (a) block 3 must read the saved `hang`, not `p.ledgeT` (endLedge zeroes it first; else every drop gets the 29 lock and the auto-drop loses its 30); (b) endLedge must not clear `p.intangible` (Melee: the ledge-grab invincibility runs on after letting go) or `p.ledgeGrabs`; (c) the grab site in simStep (`p.ledge = true; ...`, `p.ledgeT = 0;`) is the entry and stays as it is; (d) the `if (p.ledge) { ... p.ledgeT++; ledgeOptions(p); ...` block in simStep stays.
- Done when: section 267's `M1-ENG-02f:` TODO line passes (endLedge is a function; drop after 20 updates: ledgeT 0, noLedgeT 29; auto-drop: ledgeT 0, noLedgeT 30; fuzz 0 for all 6 invariants). Sections 242 / 251 / 252 / 271 (family invariants), the ledge option, edge-hog and CPU ledge sections keep passing. G1, G2.

### 62. M0-INPUT-03c: DONE 354b3bc (verified at verify run 41fb640; do not resubmit) - the touch light / heavy wait is drawn as a wind-up from its first update (ROADMAP M0-INPUT-03, part c; owner decision 36, reviewer's choice for touch; spec run 14baf7e; section 270)
- Lane: Lucas | After: none (edit site: actionPose's first `if`, view/index-04.txt; no other item touches it)
- Why: section 270 at 14baf7e: holding the touch A button, P1's joints stay within 0.3 units of idle for the 7 updates of the HEAVY_HOLD wait, then jump 18.8 units into the smash wind-up when the charge starts. Owner decision 36: on touch keep tap = light / hold = heavy and draw a wind-up pose from the first update of the wait (GDD deviation row "Attack button on touch and for CPUs").
- Change (1 block): `view/index-04.txt`, actionPose (2 lines). SEARCH `  if (p.pending && p.pending.charging) {` + newline + `    const W = ATTACK_ARMS[p.pending.type] || ATTACK_ARMS.fsmash;` -> REPLACE `  if (p.pending && (p.pending.charging || p.onGround)) {   // M0-INPUT-03c: the grounded light / heavy wait draws the smash wind-up from its first update` + newline + `    const W = ATTACK_ARMS[p.pending.type] || ATTACK_ARMS.fsmash;`
- Pitfall: (a) the 2-line SEARCH is needed: `  if (p.pending && p.pending.charging) {` alone occurs twice (drawHandFx in view/index-11.txt has it too: do not change that one, it draws the charge glow); (b) presentation only: no sim field, no frame-data change; a tap still gives the jab.
- Done when: section 270's `M0-INPUT-03c:` TODO line passes (joint distance from idle >= 2 on update 1 and >= 5 by update 3 while pending; released on update 4 it jabs). Section 76 (pose distinctness) keeps passing. G1, G3 (no layout change), G5.

### 63. M2-STG-01: DONE f1b4dfc (verified; do not resubmit) - original stage names "Proving Grounds" and "Last Stand" (ROADMAP M2-STG-01; owner decision 4; spec run deca1ce; section 273) (moved from Backlog 128 at verify run d2dc634; anchors re-checked)
- Lane: Benjamin | After: none (edit site: the `const STAGES` line only)
- Why: section 273 at deca1ce: `STAGES.battlefield.name` = 'Battlefield' and `STAGES.fd.name` = 'Final Dest.', shown on the title's Stage button (refreshMenu reads `.name`). Owner decision 4: no Nintendo stage names in anything players see. Ids stay `battlefield` / `fd` (settings.stage, SONGS, tests use them).
- Change (1 block): `view/index-01.txt`. SEARCH `const STAGES = { battlefield: { name: 'Battlefield', blast: [-224, 224, 200, -108.8] }, fd: { name: 'Final Dest.', blast: [-246, 246, 188, -140] } };` -> REPLACE `const STAGES = { battlefield: { name: 'Proving Grounds', blast: [-224, 224, 200, -108.8] }, fd: { name: 'Last Stand', blast: [-246, 246, 188, -140] } };   // M2-STG-01: original names (owner decision 4); ids unchanged so a saved settings.stage loads`
- Pitfall: (a) change only the two `name` strings: the keys `battlefield` / `fd`, SETTINGS_DEFAULTS' `stage: 'battlefield'` and `SONGS` stay; (b) the comment line above (`// Stages: 'battlefield' = ...`) names ids, leave it; (c) README's feature line is M4-LEGAL-01's job, not this item's.
- Done when: section 273's `M2-STG-01:` TODO line passes (names, the Stage button text when cycling, saved "fd" still loads). G1, G3 ("Proving Grounds" fits the 190 px button at 667x375: measured in browser-check terms, 15 characters at 15 px monospace).

### 64. M2-STG-00a: DONE 7917709 (verified at verify run 063a3a3; do not resubmit) - stage geometry read from STAGES data (ROADMAP M2-STG-00, part a; spec run deca1ce; section 274) (moved from Backlog 129 at verify run d2dc634; anchors re-checked)
- Lane: Benjamin | After: M2-STG-01 (block 1 quotes item 63's new line; edit sites: the `const STAGES` line and getPlatforms' body)
- Why: section 274 at deca1ce: getPlatforms() branches on `currentStage === 'fd'` and hard-codes battlefield; a new STAGES entry gets the battlefield layout (main 720 wide + 3 platforms). M2-STG-00 (stage file format) starts by moving the geometry into the stage data, so new stages (M2-STG-02..10) are data only. Battlefield and FD must come out identical (section 274's golden values; every older test uses them).
- Change (2 blocks; both `view/index-01.txt`):
  1. SEARCH `const STAGES = { battlefield: { name: 'Proving Grounds', blast: [-224, 224, 200, -108.8] }, fd: { name: 'Last Stand', blast: [-246, 246, 188, -140] } };   // M2-STG-01: original names (owner decision 4); ids unchanged so a saved settings.stage loads` -> REPLACE (one line) `const STAGES = { battlefield: { name: 'Proving Grounds', blast: [-224, 224, 200, -108.8], main: { w: 720 }, plats: [{ dx: 72, dy: 118, w: 187.2 }, { dx: 460.8, dy: 118, w: 187.2 }, { dx: 266.4, dy: 236, w: 187.2 }] }, fd: { name: 'Last Stand', blast: [-246, 246, 188, -140], main: { w: 900 }, plats: [] } };   // M2-STG-01 names; M2-STG-00a: main.w = main stage width, plats = soft platforms { dx from the main stage's left edge, dy above its top, w }`
  2. getPlatforms' body: SEARCH the 12 lines from `  const w = WORLD_W;` down to and including `  ];` (the line before the function's closing `}`; copy them from view/index-01.txt exactly: they start `  const w = WORLD_W;`, `  const h = WORLD_H;`, `  if (currentStage === 'fd') { const fdW = 900; ...`, `  const mainW = 720;`, ... `    { x: mainX + mainW * 0.37, y: mainY - 236, w: mainW * 0.26, h: 12, soft: true }`, `  ];`) -> REPLACE with these 4 lines:
     ```
       const S = STAGES[currentStage] || STAGES.battlefield, mainW = S.main.w;   // M2-STG-00a: geometry from the stage data, no stage-name branches
       const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;
       return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH }]
         .concat((S.plats || []).map(q => ({ x: mainX + q.dx, y: mainY - q.dy, w: q.w, h: 12, soft: true })));
     ```
- Pitfall: (a) `STAGE_DEPTH` is declared two lines after `STAGES` (a `const`), so it must not be written into STAGES (a load-time ReferenceError): getPlatforms keeps reading it; (b) the platform list order stays main first, then the platforms in the order of `plats` (tests index `platforms()[1..3]`); (c) keep `h: 18` / `h: 12` and `main` / `soft` exactly; (d) the `window.addEventListener('resize', ...)` line after the function stays.
- Done when: section 274's `M2-STG-00a:` TODO line passes (battlefield / fd golden lists within 1e-6; a test stage built from data; 300 updates finite). Every stage test (blast zones, ledges, platforms, respawn) keeps passing. G1, G2.

### 65. M2-STG-00b: DONE 65c9671 (verified at spec run c188536; do not resubmit) - per-stage spawn and respawn points in STAGES

### 66. M2-STG-00c: DONE 7abf61f (verified at verify run 41fb640; do not resubmit) - a moving soft platform, a pure function of matchFrames (ROADMAP M2-STG-00, part c; spec run 30ee13b; section 277)
- Lane: Benjamin | After: M2-STG-00b (block 1 quotes item 64's getPlatforms line; edit sites: that line, the landing line `p.onSoft = !!plat.soft;`, simStep's `impactT` line, a new function before simStep; no other open item touches them)
- Why: section 277 at 30ee13b: platforms never move and a player standing on one is not tied to it (no field names the platform it stands on). ROADMAP M2-STG-00 done-when: "a dummy stage with a moving platform runs in the fuzz"; spec: motion is a deterministic function of the frame number only (M4 rollback). Needed by M2-STG-05..10 (moving platforms on the hazard / Melee layouts).
- Change (4 blocks):
  1. `view/index-01.txt`, getPlatforms (item 64's last line). SEARCH `    .concat((S.plats || []).map(q => ({ x: mainX + q.dx, y: mainY - q.dy, w: q.w, h: 12, soft: true })));` -> REPLACE `    .concat((S.plats || []).map(q => ({ x: mainX + q.dx, y: mainY - q.dy, w: q.w, h: 12, soft: true, motion: q.motion || null, x0: mainX + q.dx, y0: mainY - q.dy })));   // M2-STG-00c: motion { ax, ay, period } around (x0, y0)`
  2. `view/index-10.txt`. SEARCH `function simStep() {` -> REPLACE with:
     ```
     function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them
       platforms.forEach((q, i) => {
         if (!q.motion) return;
         const s = Math.sin(2 * Math.PI * matchFrames / q.motion.period), nx = q.x0 + q.motion.ax * s, ny = q.y0 + q.motion.ay * s, dx = nx - q.x, dy = ny - q.y;
         q.x = nx; q.y = ny;
         players.forEach(p => { if (p.onGround && p.onPlat === i) { p.x += dx; p.y += dy; } });
       });
     }
     function simStep() {
     ```
  3. `view/index-10.txt`, simStep (2 spaces). SEARCH `  if (impactT > 0) impactT--;` -> REPLACE `  if (impactT > 0) impactT--;` + newline + `  stepPlatforms();   // M2-STG-00c: once per sim update, before the players step`
  4. `view/index-10.txt`, simStep's landing (8 spaces). SEARCH `        p.onSoft = !!plat.soft;` -> REPLACE `        p.onSoft = !!plat.soft; p.onPlat = platforms.indexOf(plat);   // M2-STG-00c: the platform this player stands on (an index: plain data for M4)`
- Pitfall: (a) read `matchFrames` (reset to 0 by restartMatch), never `frame` (it also counts menu updates) or performance.now(); (b) move the platform object in place (q.x / q.y): tests and the CPU keep the `platforms` array, so never rebuild it in stepPlatforms; (c) p.onPlat is an index, not the platform object; (d) carry only players with `p.onGround` (a jumping player leaves it).
- Done when: section 277's `M2-STG-00c:` TODO line passes (horizontal and vertical platform at x0 / y0 + a * sin(2 PI matchFrames / period); a player standing on it keeps its offset and stays on the ground 240 updates; restartMatch resets it; 3 x 2000 random updates finite). Sections 274 / 276 keep passing. G1, G2, G6 (no Math.random / performance.now in the sim path).

### 67. M0-INPUT-03e: endAttack ends the B-reverse window (ROADMAP M0-INPUT-03, part e; seam finding, spec run 30ee13b; section 278) (moved from Backlog 131 at spec run c188536; SEARCH texts re-checked with `grep -cF` at c188536)
- Lane: Lucas | After: none (edit site: the endAttack line, view/index-06.txt; no other open item touches it)
- Why: section 278 at 30ee13b: item 60 (M0-INPUT-03b) sets `p.bRevT = 2` when a keyboard / pad special starts and counts it down only while the player is free; `endAttack` (a hit taken, IASA, landing, a ledge grab) leaves it. A special cut off on its first update keeps bRevT 2, and the next move started with the stick back is turned around one update later: K in the air, the special ended, then left + J = bair, and facing flips to -1 on the next update (the bair becomes a forward hit). Melee: the B-reverse window belongs to the special only.
- Change (1 block): `view/index-06.txt`, endAttack (a piece of its line). SEARCH `p.chargeMult = 1; p.smashHold = false; }` -> REPLACE `p.chargeMult = 1; p.smashHold = false; p.bRevT = 0; }`
- Pitfall: change only that piece; the comment after the `}` stays. Do not touch the `if (p.bRevT > 0) {` block in controlPlayer.
- Done when: section 278's `M0-INPUT-03e:` TODO line passes (bair keeps facing +1); section 269 (M0-INPUT-03b B-reverse, facing -1) keeps passing. G1, G2.

### 68. M2-STG-00d: which main-stage ledges can be grabbed, per stage (ROADMAP M2-STG-00, part d; spec run 30ee13b; section 282) (moved from Backlog 136 at spec run c188536; SEARCH texts re-checked with `grep -cF` at c188536)
- Lane: Benjamin | After: M2-STG-00c (blocks 1-3 quote items 64 / 65's lines as they are now; edit sites: the STAGES line, getPlatforms' `return [{ ... main: true ...` line, simStep's ledge-grab loop; item 66 changes getPlatforms' `.concat(` line below, not this one)
- Why: section 282 at 30ee13b: simStep's ledge grab tries both top corners of the main stage on every stage; ROADMAP M2-STG-00 asks for "ledge definitions (which edges are grabbable)" (several Melee-style layouts have a wall without a ledge on one side).
- Change (4 blocks):
  1. `view/index-01.txt`, the STAGES line (a piece). SEARCH `main: { w: 720 }` -> REPLACE `main: { w: 720, ledges: [true, true] }`
  2. `view/index-01.txt`, the STAGES line (a piece). SEARCH `main: { w: 900 }` -> REPLACE `main: { w: 900, ledges: [true, true] }`
  3. `view/index-01.txt`, getPlatforms (item 64's line, a piece). SEARCH `main: true, soft: false, depth: STAGE_DEPTH }]` -> REPLACE `main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }]   // M2-STG-00d: [left, right] grabbable`
  4. `view/index-10.txt`, simStep's ledge loop (6 spaces). SEARCH `      const occupied = players.some(o => o !== p && o.ledge && ledgeSide(o) === side);` -> REPLACE that line unchanged + newline + `      if (main.ledges && !main.ledges[side < 0 ? 0 : 1]) continue;   // M2-STG-00d: no ledge on this side`
- Pitfall: (a) block 3's SEARCH ends with `}]` and nothing after it on that line is changed (the `.concat(` line below stays as items 64 / 66 left it); (b) `continue` (not `return`): the loop is a `for (const side of [-1, 1])`; (c) the CPU's recovery still aims at the stage edge; a stage without a ledge gets its CPU tuning with that stage (M2-STG-02..10).
- Done when: section 282's `M2-STG-00d:` TODO line passes; sections 274 / 276 / 277 and every ledge section keep passing. G1, G2.

### 69. M2-STG-00e: per-stage camera bounds (ROADMAP M2-STG-00, part e; spec run 30ee13b; section 284) (moved from Backlog 137 at spec run c188536; SEARCH texts re-checked with `grep -cF` at c188536)
- Lane: Benjamin | After: M2-STG-00d (chained for the lane only: its sites (the VIEW line, getCamera's 3 lines, koEffects' 3 lines) are touched by no other open item)
- Why: section 284 at 30ee13b: getCamera() and koEffects() read the global VIEW { x: 200, y: 120, w: 1200, h: 675 } on every stage; ROADMAP M2-STG-00 asks for camera bounds per stage (the Melee layouts M2-STG-02..10 differ in size; the dynamic camera is M3-ENG-02).
- Change (3 blocks):
  1. `view/index-01.txt`. SEARCH `const VIEW = { x: 200, y: 120, w: 1200, h: 675 };` -> REPLACE with that line unchanged plus `function stageView() { return (STAGES[currentStage] && STAGES[currentStage].camera) || VIEW; }   // M2-STG-00e (exact name): the stage's camera bounds, default VIEW`
  2. `view/index-01.txt`, getCamera (3 lines, 2 spaces each). SEARCH
     ```
       const s = Math.min(cssW / VIEW.w, cssH / VIEW.h);
       const ox = (cssW - VIEW.w * s) / 2 - VIEW.x * s;
       const oy = (cssH - VIEW.h * s) / 2 - VIEW.y * s;
     ```
     -> REPLACE
     ```
       const V = stageView(), s = Math.min(cssW / V.w, cssH / V.h);   // M2-STG-00e
       const ox = (cssW - V.w * s) / 2 - V.x * s;
       const oy = (cssH - V.h * s) / 2 - V.y * s;
     ```
  3. `view/index-09.txt`, koEffects (3 lines, 2 spaces each). SEARCH
     ```
       const x = Math.max(VIEW.x + 30, Math.min(VIEW.x + VIEW.w - 30, p.x));
       const y = Math.max(VIEW.y + 30, Math.min(VIEW.y + VIEW.h - 30, p.y));
       const ang = Math.atan2((VIEW.y + VIEW.h / 2) - y, (VIEW.x + VIEW.w / 2) - x);
     ```
     -> REPLACE
     ```
       const V = stageView(), x = Math.max(V.x + 30, Math.min(V.x + V.w - 30, p.x));   // M2-STG-00e
       const y = Math.max(V.y + 30, Math.min(V.y + V.h - 30, p.y));
       const ang = Math.atan2((V.y + V.h / 2) - y, (V.x + V.w / 2) - x);
     ```
- Pitfall: (a) `STAGES` and `currentStage` are declared below VIEW, but stageView() only runs later (inside functions), so the order is fine; do not move VIEW; (b) battlefield / fd get no `camera` (they use VIEW): no change to the STAGES line.
- Done when: section 284's `M2-STG-00e:` TODO line passes; section 12 (camera fits the stage on every screen) keeps passing. G1, G3 (`node tools/browser-check.js`).

### 70. M4-LEGAL-01a: no Nintendo mark in player-facing text; page title without "Low TTK" (ROADMAP M4-LEGAL-01, part a; spec run 30ee13b; section 279) (moved from Backlog 132 at verify run 5b77197; both SEARCH texts re-checked with `grep -cF`: once each)
- Lane: Lucas | After: none (edit sites: the `<title>` line, view/index-01.txt; the `gc:` line of PAD_LAYOUTS, view/index-08.txt; item 69 touches neither)
- Why: section 279 at 30ee13b: the title screen's pad-layout button shows "GameCube" (PAD_LAYOUTS.gc.name), a Nintendo mark; the page `<title>` says "Stick Melee - Low TTK Platform Fighter" although owner decision 16 replaced the low time-to-kill pillar. Every other player-facing name is clean (stages renamed by M2-STG-01). The game's own name is the owner's call (REVIEW "Needs owner" 3), so "Stick Melee" stays.
- Change (2 blocks):
  1. `view/index-01.txt`. SEARCH `<title>Stick Melee - Low TTK Platform Fighter</title>` -> REPLACE `<title>Stick Melee - Platform Fighter</title>`
  2. `view/index-08.txt`, PAD_LAYOUTS (2 spaces, 5 spaces after `gc:`). SEARCH `  gc:     { name: 'GameCube', attack: [0], special: [2], jump: [1, 3], grab: [5] },` -> REPLACE `  gc:     { name: 'Classic', attack: [0], special: [2], jump: [1, 3], grab: [5] },` (the comment after it stays)
- Pitfall: (a) keep the key `gc` (saved settings use `padLayout: 'gc'`; only the shown name changes); (b) README is yours to update in the same commit: say "Classic" where it describes the pad layout button, and keep its "not affiliated with Nintendo" wording.
- Done when: section 279's `M4-LEGAL-01a:` TODO line passes. Section 27 (gamepad) and section 236 (pad bindings) keep passing. G1.

### 71. M2-ENG-03a: DONE 2dd3705 (verified at spec run 3800224; do not resubmit) - projectile core: projectiles, spawnProjectile, stepProjectiles, PROJ_MAX 32
### 72. M3-STAT-01d: DONE 3c9ec10 (verified at spec run 3800224; do not resubmit) - tech rate per fighter (techTry / techOk)

### 73. M2-ENG-03b: projectile hits: queued in the hit pass, blocked by shields, no hitlag or pushback for the owner (ROADMAP M2-ENG-03, part b; spec run 30ee13b; section 283). (moved from Backlog 135 at spec run 3800224; every SEARCH text re-checked with `grep -cF` at 3800224: once each, or it quotes the item it comes after; TODO line still TODO-FAIL)
- Lane: Benjamin | After: none (M2-ENG-03a is DONE: block 1 quotes its stepProjectiles, now in index.html; edit sites: after stepProjectiles, view/index-05.txt; before the `hitEvents.splice(0)` line, view/index-10.txt; no other open item touches them)
- Why: section 283 at 30ee13b: projectiles (item 134) cannot hit. ROADMAP M2-ENG-03: a dummy projectile travels, hits and gets blocked. Melee: the thrower gets no hitlag and no shield pushback from its projectile (it may be far away); a shielded projectile is destroyed. applyHit puts hitlag and shield pushback on its `attacker` and reads its x / facing for the direction, so a projectile hit passes a stand-in attacker that carries the owner's id and stats (KO credit, damage dealt) and the projectile's place and direction.
- Change (2 blocks):
  1. `view/index-05.txt`, after item 134's stepProjectiles. SEARCH (2 lines, item 134's text) `  projectiles = projectiles.filter(q => { q.vy += q.g; q.x += q.vx; q.y += q.vy; q.life--; return q.life > 0 && q.x > bz.left && q.x < bz.right && q.y > bz.top && q.y < bz.bottom; });` + newline + `}` -> REPLACE with those 2 lines unchanged plus:
     ```
     function projHitter(q) {   // M2-ENG-03b (exact name): stand-in attacker of a projectile hit (owner's id / stats; the projectile's place and direction); hitlag and pushback land on it, not on the owner
       const o = players[q.owner];
       return { id: q.owner, x: q.x, y: q.y, facing: Math.sign(q.vx) || (o ? o.facing : 1), hitstop: 0, onGround: false, attackType: null, attackFrame: 0, action: null, stats: o ? o.stats : null, staleQueue: [], fighter: o ? o.fighter : null, color: o ? o.color : '#fff' };
     }
     function projectileHits() {   // M2-ENG-03b (exact name): each projectile hits the first other player its circle touches, then is destroyed
       projectiles = projectiles.filter(q => {
         for (const op of players) {
           if (op.id === q.owner || op.stocks <= 0 || isIntangible(op) || (op.action && op.action.type === 'grabbed')) continue;
           if (!circleHitsCapsule(q.x, q.y, q.r, hurtCapsule(op))) continue;
           queueHit(projHitter(q), op, q.dmg, q.bkb, q.angle, q.kbg);
           return false;
         }
         return true;
       });
     }
     ```
  2. `view/index-10.txt`, simStep (2 spaces). SEARCH `  for (const e of hitEvents.splice(0)) applyHit(e.attacker, e.victim, ...e.rest);` (the start of that line: keep its comment) -> REPLACE `  projectileHits();   // M2-ENG-03b: after the players' hits are queued, before they are applied` + newline + the SEARCH text unchanged.
- Pitfall: (a) never pass the owner player itself to queueHit (it would freeze the owner in hitlag and push it back on a shield); (b) no `move` option: projectile damage is not staled until the fighter kits (section 283 expects exactly +7 %); (c) intangible and grabbed players are skipped, the owner always; (d) the 2-line SEARCH of block 1 ends with the `}` that closes stepProjectiles: keep it.
- Done when: section 283's `M2-ENG-03b:` TODO line passes; section 281 keeps passing. G1, G2 (the fuzzes), G6.

### 74. M2-ENG-03c: DONE 277a88a (verified at spec run 80a6eb8; do not resubmit) - projectile vs projectile clank; a powershield reflects a projectile
### 75. M3-STAT-01e: move use counts per fighter, the data for "most-used move" (ROADMAP M3-STAT-01, part e; spec run 30ee13b; section 285). (moved from Backlog 138 at spec run 3800224; every SEARCH text re-checked with `grep -cF` at 3800224: once each, or it quotes the item it comes after; TODO line still TODO-FAIL)
- Lane: Lucas | After: none (M3-STAT-01d is DONE: blocks 2 and 4 quote its text, now in index.html; edit sites: startAttack's `p.attackType = type;` line, restartMatch's stats line, sanitizeSave's `const out` line, a piece of the match-end line)
- Why: section 285 at 30ee13b: no count of which moves a player uses; ROADMAP M3-STAT-01 lists "most-used move" per fighter. The Records screen (after M3-UI-02) shows the top one; this part stores the counts.
- Change (4 blocks):
  1. `view/index-05.txt`, startAttack (2 spaces). SEARCH `  p.attackType = type;` -> REPLACE `  p.attackType = type;` + newline + `  if (p.stats && p.stats.moves) p.stats.moves[type] = (p.stats.moves[type] || 0) + 1;   // M3-STAT-01e: move use counts`
  2. `view/index-11.txt`, restartMatch (a piece of item 133's line). SEARCH `techTry: 0, techOk: 0 }; p.lastHitBy = -1;` -> REPLACE `techTry: 0, techOk: 0, moves: {} }; p.lastHitBy = -1;`
  3. `view/index-08.txt`, sanitizeSave (2 spaces). SEARCH `  const out = { v: 1 }; for (const k of SAVE_STATS) out[k] = clean(raw && typeof raw === 'object' ? raw[k] : null);   // M3-STAT-01b` -> REPLACE with that line unchanged plus:
     ```
       out.moves = {};   // M3-STAT-01e: per fighter { move name in attacks: whole count >= 1 }
       for (const f of FIGHTER_KEYS) { out.moves[f] = {}; const src = raw && raw.moves && raw.moves[f]; if (src && typeof src === 'object') for (const k of Object.keys(src)) { const v = src[k]; if (k in attacks && typeof v === 'number' && Number.isFinite(v) && v >= 1) out.moves[f][k] = Math.floor(v); } }
     ```
  4. `view/index-12.txt`, the match-end line (a piece of item 133's text). SEARCH `'techTry', 'techOk']) saveData[k][q.fighter] += Math.round(q.stats[k]);` -> REPLACE `'techTry', 'techOk']) saveData[k][q.fighter] += Math.round(q.stats[k]); for (const k in q.stats.moves || {}) saveData.moves[q.fighter][k] = (saveData.moves[q.fighter][k] || 0) + q.stats.moves[k];`
- Pitfall: (a) `moves` is not in SAVE_STATS (it is an object per fighter, not a number): sanitizeSave builds it separately (block 3); (b) block 1 goes after the guard `if (p.attackFrame > 0 || ...) return;`, so a refused start is not counted; (c) the jab -> jab2 chain calls startAttack for jab2: counted as jab2 (intended).
- Done when: section 285's `M3-STAT-01e:` TODO line passes; sections 258 / 262-265 / 280 keep passing. G1, G8.

### 76. M3-STAT-03a: DONE 66961b0 (verified at spec run 80a6eb8; do not resubmit) - versus records and matches per stage in saveData
### 77. M2-STG-03a: DONE 16e0c9b (verified at verify run 1d54e08; do not resubmit) - "Dream Fields" stage data

### 78. M2-ENG-03d: projectiles vs the stage: ground 'destroy' / 'stop' / 'bounce' (ROADMAP M2-ENG-03, part d; spec run 3800224; section 294) (moved from Backlog 144 at spec run 0f7e491; SEARCH texts unchanged in index.html since the grep -cF check at 3800224: once each, or item 73 / 144 text as noted)
- Lane: Benjamin | After: M2-ENG-03c (block 3's filter line is item 71's text; edit sites: spawnProjectile's `const q` line, stepProjectiles, view/index-05.txt; no overlap with items 76 / 77)
- Why: section 294 at 3800224: projectiles fly through the stage (a default one falling from y 400 is still alive below the stage top, gone only at life 56; one flying into the stage's side lives 60 updates). ROADMAP M2-ENG-03 flags: `ground: 'stop'|'bounce'|'destroy'`.
- Change (3 blocks):
  1. `view/index-05.txt`, spawnProjectile (a piece of one line). SEARCH `angle: o.angle == null ? 361 : o.angle };` -> REPLACE `angle: o.angle == null ? 361 : o.angle, ground: o.ground || 'destroy' };`
  2. `view/index-05.txt`. SEARCH `function stepProjectiles() {   // M2-ENG-03a (exact name): gravity, move, age; removed at life 0 or past a blast line` -> REPLACE with these lines, then the SEARCH line unchanged:
     ```
     const PROJ_BOUNCE = 0.7;   // M2-ENG-03d (exact): a 'bounce' projectile keeps 70 % of its fall speed (estimate, GDD deviations)
     function projGround(q, py) {   // M2-ENG-03d (exact name): stage contact after the move (py = y before it); false = destroyed
       for (const s of platforms) {
         if (q.x + q.r <= s.x || q.x - q.r >= s.x + s.w) continue;
         const above = py + q.r <= s.y && q.y + q.r > s.y;   // crossed the top surface this update
         if (s.soft) { if (!above || q.ground === 'destroy') continue; }   // soft platforms catch only 'stop' / 'bounce', from above
         else if (!above) { if (q.y + q.r > s.y && q.y - q.r < s.y + s.depth) return false; continue; }   // the main body's side or underside
         if (q.ground === 'destroy') return false;
         q.y = s.y - q.r; if (q.ground === 'stop') { q.vx = 0; q.vy = 0; } else q.vy = -q.vy * PROJ_BOUNCE;
       }
       return true;
     }
     ```
  3. `view/index-05.txt`, stepProjectiles (2 spaces; the whole filter line). SEARCH `  projectiles = projectiles.filter(q => { q.vy += q.g; q.x += q.vx; q.y += q.vy; q.life--; return q.life > 0 && q.x > bz.left && q.x < bz.right && q.y > bz.top && q.y < bz.bottom; });` -> REPLACE `  projectiles = projectiles.filter(q => { const py = q.y; q.vy += q.g; q.x += q.vx; q.y += q.vy; q.life--; return q.life > 0 && q.x > bz.left && q.x < bz.right && q.y > bz.top && q.y < bz.bottom && projGround(q, py); });`
- Pitfall: (a) `py` is read BEFORE vy and y change; (b) 'destroy' passes through soft platforms (Melee lasers do) but dies on the main stage; (c) a resting 'stop' projectile is re-caught every update (gravity pulls it 0.5 in, `above` holds because py + r equals the top): keep `<=` in `above`; (d) the main platform has `depth`, soft ones do not: only read s.depth in the main branch.
- Done when: section 294's `M2-ENG-03d:` TODO line passes (default gone by update 40, never alive below y 606; 'stop' rests at 606 with vx = vy = 0; 'bounce' turns at 606 with vy = -0.7 x incoming; the side hit alive on update 6, gone on 7; y 800 passes under; soft platform: 'stop' rests at 488, default falls through); sections 281 / 283 / 289 keep passing. G1, G2, G6.

### 79. M2-ENG-03e: DONE 45ed384 (verified at verify run 1d54e08; do not resubmit) - projectile flags pierce / clanks / reflectable

### 80. M2-ENG-03f: projectile vs a melee hitbox (ROADMAP M2-ENG-03, part f; spec run 0f7e491; section 297) (moved from Backlog 149 at spec run 80a6eb8; SEARCH texts re-checked with `grep -cF` at 80a6eb8: once each, or the text of the item it comes after)
- Lane: Benjamin | After: M2-ENG-03e (reads item 145's `q.clanks`; block 2's SEARCH line is also item 74's; edit sites: a new function above projHitter in view/index-05.txt, simStep's projectileHits line in view/index-10.txt)
- Why: section 297 at 0f7e491: a still projectile of P2 inside P1's active ftilt circle is untouched for the whole ftilt (no code compares projectiles with attack circles). ROADMAP M2-ENG-03: "Projectiles clank ... with hitboxes by Melee rules". Melee (SmashWiki "Priority"): a melee hitbox cancels a projectile within the priority range (projectile damage <= hitbox damage + 9, our CLANK_RANGE); the attacker never rebounds off a projectile and its attack goes on; aerials clash with projectiles too. Exact numbers logged as `estimate` (GDD deviations, "Projectile interactions").
- Change (2 blocks):
  1. `view/index-05.txt`. SEARCH `function projHitter(q) {   // M2-ENG-03b (exact name): stand-in attacker of a projectile hit (owner's id / stats; the projectile's place and direction); hitlag and pushback land on it, not on the owner` -> REPLACE with these lines, then the SEARCH line unchanged:
     ```
     function projectileClashes() {   // M2-ENG-03f (exact name): an active melee hitbox cancels another player's projectile within CLANK_RANGE; the attacker is not affected
       projectiles = projectiles.filter(q => {
         if (!q.clanks) return true;
         for (const op of players) {
           if (op.id === q.owner || op.stocks <= 0 || op.hitstop > 0 || !op.attackType) continue;
           const boxes = activeHitboxes(op), defs = attacks[op.attackType].hitboxes || [];
           for (let k = 0; k < boxes.length; k++) {
             const data = atkData(op, defs[k]); if (data.grab) continue;
             if (Math.hypot(q.x - boxes[k].x, q.y - boxes[k].y) < q.r + boxes[k].r && q.dmg <= (data.dmg || 0) + CLANK_RANGE) { emit('fx', 'clank', q.x, q.y); emit('sfx', 'block'); return false; }
           }
         }
         return true;
       });
     }
     ```
  2. `view/index-10.txt`, simStep (2 spaces). SEARCH `  projectileHits();   // M2-ENG-03b: after the players' hits are queued, before they are applied` -> REPLACE `  projectileClashes();   // M2-ENG-03f: projectile vs melee hitboxes, after projectile vs projectile` + newline + the SEARCH line unchanged (item 74's `projectileClanks();` line stays above both).
- Pitfall: (a) nothing changes on the attacker: no rebound, no hitstop, no vx change (that is clankCheck's player-vs-player rule, not this one); (b) no ground / air test: aerials clash too; (c) skip the projectile's own owner (after a reflect, item 74, the owner is the reflector); (d) `<=` (equal = cancelled: 18 vs 9 + 9); (e) CLANK_RANGE is declared lower in the file (view/index-10.txt) but is read only when the function runs, which is fine.
- Done when: section 297's `M2-ENG-03f:` TODO line passes (dmg 7 and 18 vs ftilt 9: destroyed on the first active update with a "clank" effect, P1 0 %, no "rebound"; dmg 19 survives; P1's own and a clanks false projectile survive; nair in the air clashes); sections 281 / 283 / 289 / 294 / 295 keep passing. G1, G2, G6.

### 81. M3-ART-04a: DONE d684ce8 (verified at verify run 0a50a3c; do not resubmit) - settings.quality, low-quality mode
- Lane: Lucas | DONE.
### 82. M2-STG-02a: DONE 08f4747 (verified verify run 3e8b061; do not resubmit) "Story Heights", Melee's Yoshi's Story layout as flat stage data (ROADMAP M2-STG-02, part a; spec run 3800224; section 290) (moved from Backlog 142 at spec run 80a6eb8; SEARCH texts re-checked with `grep -cF` at 80a6eb8: once each, or the text of the item it comes after)
- Lane: Lucas | After: none (edit site: a new line above `const STAGE_KEYS = Object.keys(STAGES);`, view/index-01.txt; items 77 / 140 / 143 insert above the same line and keep it: any order works)
- Why: section 290 at 3800224: no such stage. Melee data (SmashWiki "Yoshi's Story", stage-data spreadsheets, ROADMAP Appendix B): main edges +-56 (112 x 5.26 = 589.12), blast [-175.7, 173.6, 168, -91] (Melee units, asymmetric as in Melee), side platforms 23.45 high at x -59.5..-28 and 28..59.5 (they overhang the edges by 3.5), top platform 42 high at x -15.75..15.75. Heights x 4.338 (battlefield's factor): side dy 101.7, top dy 182.2; widths x 5.26: 165.7; side dx -18.42 / 441.84 (dx is measured from the main stage's left edge, so the left one is negative), top dx 211.71; spawns +-0.4 / +-0.2 of the half width. Sloped ends wait for slopes (M2-STG-08), Randall for part b (GDD deviations). Measured on a harness-injected copy: usmash KO 140 % on battlefield -> 130 %, fsmash 100 -> 95; with items 77 / 140 / 142 / 143 all injected every check() still passes.
- Change (1 block): `view/index-01.txt`. SEARCH `const STAGE_KEYS = Object.keys(STAGES);` -> REPLACE with these 2 lines:
  ```
  STAGES.storyheights = { name: 'Story Heights', blast: [-175.7, 173.6, 168, -91], main: { w: 589.12 }, spawns: [-118, 118, -59, 59], plats: [{ dx: -18.42, dy: 101.7, w: 165.7 }, { dx: 441.84, dy: 101.7, w: 165.7 }, { dx: 211.71, dy: 182.2, w: 165.7 }] };   // M2-STG-02a: Melee Yoshi's Story layout, flat (SmashWiki; heights x 4.338, widths x 5.26)
  const STAGE_KEYS = Object.keys(STAGES);
  ```
- Pitfall: (a) its own line above STAGE_KEYS, never inside the long STAGES line; (b) key `storyheights`, name "Story Heights": never the Melee name (M4-LEGAL-01); (c) keep dx -18.42 negative (the side platforms overhang the ledges as in Melee).
- Done when: section 290's `M2-STG-02a:` TODO line passes; sections 19 / 37 / 273 / 274 / 276 and the 100-match fuzz keep passing. G1, G2, G3.

### 83. M4-DET-01a: DONE e2014e9 (verified at verify run 0a50a3c; do not resubmit) - per-slot seeded CPU streams
- Lane: Benjamin | DONE.
### 84. M4-DET-01b: DONE 64ff56b (verified verify run 3e8b061; do not resubmit) cpuThink's first 8 dice (ledge punish to ledge wait) use cpuRand(c) (ROADMAP M4-DET-01, part b; spec run 80a6eb8; section 299). (moved from Backlog 151 at spec run 54f7f28; SEARCH texts re-checked with `grep -cF` at 54f7f28: once each)
- Lane: Benjamin | After: M4-DET-01a (needs cpuRand; edit sites: 8 pieces of cpuThink lines `M.lpGo` .. `M.ledgeWait`, view/index-09.txt; no other item touches them)
- Why: section 299 at 80a6eb8: cpuThink draws its dice from Math.random 34 times in its source (3486 calls in a 3000-update level-9 match). Part b moves the first 8 places (ledge punish, DI mode, tech chase, edge-guard aerial, wavedash out of shield, ledge hog, recovery give-up, ledge wait).
- Change (8 blocks), all `view/index-09.txt`, cpuThink, each a piece of one line: replace every `Math.random()` in the piece with `cpuRand(c)` and nothing else.
  1. SEARCH `M.lpGo = !dummy && cpuLevelNum() >= 7 && Math.random() < CPU_LPUNISH[` -> REPLACE `M.lpGo = !dummy && cpuLevelNum() >= 7 && cpuRand(c) < CPU_LPUNISH[`
  2. SEARCH `M.diMode = Math.random() < cpuLv().di ?` -> REPLACE `M.diMode = cpuRand(c) < cpuLv().di ?`
  3. SEARCH `M.tcGo = !dummy && cpuLevelNum() >= 8 && Math.random() < CPU_TECHCHASE[` -> REPLACE `M.tcGo = !dummy && cpuLevelNum() >= 8 && cpuRand(c) < CPU_TECHCHASE[`
  4. SEARCH `M.egGo = !dummy && cpuLevelNum() >= 8 && Math.random() < CPU_EDGEAIR[` -> REPLACE `M.egGo = !dummy && cpuLevelNum() >= 8 && cpuRand(c) < CPU_EDGEAIR[`
  5. SEARCH `cpuLevelNum() >= 8 && Math.random() < CPU_WDOOS[` -> REPLACE `cpuLevelNum() >= 8 && cpuRand(c) < CPU_WDOOS[`
  6. SEARCH `M.hogGo = !dummy && cpuEnabled && cpuLevelNum() >= 6 && Math.random() < CPU_HOG[` -> REPLACE `M.hogGo = !dummy && cpuEnabled && cpuLevelNum() >= 6 && cpuRand(c) < CPU_HOG[`
  7. SEARCH `if (rh === 'none' && Math.random() < cpuLv().recoverFail)` -> REPLACE `if (rh === 'none' && cpuRand(c) < cpuLv().recoverFail)`
  8. SEARCH `M.ledgeWait = 10 + Math.floor(Math.random() * 30);` -> REPLACE `M.ledgeWait = 10 + Math.floor(cpuRand(c) * 30);`
- Pitfall: (a) copy each SEARCH piece exactly from view/index-09.txt (the pieces are parts of longer lines; leave the rest of the line as it is); (b) only `Math.random()` changes: `Math.floor`, `Math.sign` stay; (c) `c` is cpuThink's own CPU player (its first parameter), never `t`; (d) CPU statistical checks: as item 150's Pitfall (d).
- Done when: section 299's `M4-DET-01b:` TODO line passes (all 8 pieces in cpuThink with cpuRand(c)). G1, G2, G6.
### 85. M4-DET-01c: DONE 4f2a4c7 (verified at spec run 0520478; do not resubmit) - cpuThink's ledge option to platform drop pieces draw cpuRand(c)

### 86. M2-STG-06a: DONE 27ca1a6 (verified verify run 73c47dc; do not resubmit) "Crane Yard", the first original hazard stage: its layout and a girder that crosses it (ROADMAP M2-STG-06, part a; spec run 54f7f28; section 302). (moved from Backlog 156 at verify run 3e8b061; SEARCH text re-checked with `grep -cF`: once)
- Lane: Lucas | After: none (edit site: a new line above `const STAGE_KEYS = Object.keys(STAGES);`, view/index-01.txt)
- Why: section 302 at 54f7f28: no such stage. Owner decision 4: 4 original hazard stages; ROADMAP M2-STG-06: a soft girder carried across the stage on a loop (moves with hazards on or off) and a wrecking ball (part b). Original design, no Melee data: main 800 wide, battlefield's blast zones, the girder 200 wide, 150 above the stage, centred, sweeping +-250 on a 900-update (15 s) sine with item 66's `motion` (so dx 50..750: always over the stage). Measured on a harness-injected copy: every check() passes, a player on the girder rides it 1080 updates.
- Change (1 block): `view/index-01.txt`. SEARCH `const STAGE_KEYS = Object.keys(STAGES);` -> REPLACE with these 2 lines:
  ```
  STAGES.craneyard = { name: 'Crane Yard', blast: [-224, 224, 200, -108.8], main: { w: 800 }, spawns: [-160, 160, -80, 80], plats: [{ dx: 300, dy: 150, w: 200, motion: { ax: 250, ay: 0, period: 900 } }] };   // M2-STG-06a: original hazard stage; girder sweeps +-250 (wrecking ball = part b)
  const STAGE_KEYS = Object.keys(STAGES);
  ```
- Pitfall: (a) its own line above STAGE_KEYS, never inside another STAGES line; (b) write motion's keys in the order ax, ay, period (the test compares JSON); (c) no wrecking ball, no hazards check in this part.
- Done when: section 302's `M2-STG-06a:` TODO line passes; sections 19 / 37 / 273 / 274 / 276 / 277 and the 100-match fuzz keep passing. G1, G2, G3.

### 87. M2-STG-05a: DONE bca9ba8 (verified at verify run cda6643; do not resubmit) - "Arena Shift" base form as STAGES.arena

### 88. M2-STG-05b: DONE edbe90b (verified; do not resubmit) - Arena Shift's transformation clock and the warning tremor (ROADMAP M2-STG-05, part b; spec run 54f7f28; section 301; Harper's draft rejected, see proposals/rejected/M2-STG-05b.md). (moved from Backlog 155 at verify run d6af291) Lane: Lucas | After: none, 05a is DONE bca9ba8 (block 1 reads `STAGES.arena`; edit sites: below `let currentStage = 'battlefield';`, view/index-01.txt; below simStep's `stepPlatforms();` line, view/index-10.txt; no open item touches them).
- Lane: Lucas | After: none
- Why: section 301 at 54f7f28: no cycle. Melee's Pokemon Stadium sits in its base form, turns into fire / grass / rock / water and back, and the screen shakes before each change. Timing is an estimate (GDD deviations): base 3600 updates, form 1800, 180 updates of tremor before every change. This part is the clock only; the forms' geometry is parts c-d.
- Change (2 blocks):
  1. `view/index-01.txt`. SEARCH `let currentStage = 'battlefield';` -> REPLACE that line unchanged + these 3 lines:
     ```
     STAGES.arena.cycle = { base: 3600, form: 1800, warn: 180, forms: ['fire', 'grass', 'rock', 'water'] };   // M2-STG-05b: transformation clock (estimate, GDD deviations)
     function arenaForm(mf) { const C = STAGES.arena.cycle, per = C.base + C.form, t = mf % per; return t < C.base ? 'base' : C.forms[Math.floor(mf / per) % C.forms.length]; }   // M2-STG-05b (exact name): the active form, a pure function of matchFrames
     function arenaWarn(mf) { const C = STAGES.arena.cycle, per = C.base + C.form, t = mf % per; return (t >= C.base - C.warn && t < C.base) || t >= per - C.warn; }   // M2-STG-05b (exact name): true in the warn updates before each change
     ```
  2. `view/index-10.txt`, simStep (2 spaces). SEARCH `  stepPlatforms();   // M2-STG-00c: once per sim update, before the players step` -> REPLACE that line unchanged + newline + `  if (currentStage === 'arena' && arenaWarn(matchFrames)) shake = Math.max(shake, 2);   // M2-STG-05b: the tremor before a transformation (geometry = parts c-d)`
- Pitfall: (a) block 1 needs item 143's `STAGES.arena` line above it (it is above STAGE_KEYS, which is above currentStage): do this item only after 143 landed; (b) Math.max, never `shake = 2` (a KO's shake 24 must not be cut short); (c) no Math.random, no player state in arenaForm / arenaWarn.
- Done when: section 301's `M2-STG-05b:` TODO line passes; section 291 keeps passing. G1, G2, G6.

### 89. M4-DET-01d: DONE 8fd964b (verified; do not resubmit) - cpuThink's last 8 pieces (grab to L-cancel) use cpuRand(c); CPU decisions no longer depend on Math.random (ROADMAP M4-DET-01, part d; spec run 80a6eb8; section 299). (moved from Backlog 153 at spec run 0520478; all 8 SEARCH texts re-checked with `grep -cF` at 0520478: once each)
- Lane: Lucas | After: none (01c is DONE 4f2a4c7; independent: edit sites are 8 pieces of cpuThink from the grab line to the L-cancel line, view/index-09.txt; items 88, 90, 91 touch only view/index-01.txt and view/index-10.txt)
- Why: section 299 at 0520478: these 8 pieces hold the last 13 Math.random calls of cpuThink (grab, shield option, C-stick, attack, attack choice, shield up / down, L-cancel). Measured: two level-9 matches from the same seed and keys, one with 3 extra Math.random draws before every update (what particles and blood do), end in different states (`same: false`); cpuThink makes 2763 Math.random calls in a 3000-update level-9 match.
- Change (8 blocks), all `view/index-09.txt`, cpuThink: replace every `Math.random()` in each piece with `cpuRand(c)` and nothing else. Each SEARCH is a piece of one line: copy it exactly.
  1. SEARCH `&& Math.random() < cpuLv().grab * 1.7)` -> REPLACE `&& cpuRand(c) < cpuLv().grab * 1.7)`
  2. SEARCH `else if (c.shielding && Math.random() < 0.03) { inp.shield = true; if (Math.random() < 0.5) { cpuStick(inp, 0, 1); inp.downEdge = true; } else { const d = Math.random() < 0.5 ? -1 : 1;` -> REPLACE `else if (c.shielding && cpuRand(c) < 0.03) { inp.shield = true; if (cpuRand(c) < 0.5) { cpuStick(inp, 0, 1); inp.downEdge = true; } else { const d = cpuRand(c) < 0.5 ? -1 : 1;`
  3. SEARCH `!c.shielding && Math.random() < 0.006) { const k = Math.floor(Math.random() * 3);` -> REPLACE `!c.shielding && cpuRand(c) < 0.006) { const k = Math.floor(cpuRand(c) * 3);`
  4. SEARCH `!c.shielding && Math.random() < 0.058 * cpuLv().aggro` -> REPLACE `!c.shielding && cpuRand(c) < 0.058 * cpuLv().aggro`
  5. SEARCH `const atk = c.onGround ? (Math.random() < 0.55 ? 'ftilt' : 'jab') : (high ? (Math.random() < 0.65 ? 'uair' : 'nair') : (Math.random() < 0.45 ? 'fair' : 'nair'));` -> REPLACE `const atk = c.onGround ? (cpuRand(c) < 0.55 ? 'ftilt' : 'jab') : (high ? (cpuRand(c) < 0.65 ? 'uair' : 'nair') : (cpuRand(c) < 0.45 ? 'fair' : 'nair'));`
  6. SEARCH `&& Math.random() < 0.018 * cpuLv().shield * 1.03` -> REPLACE `&& cpuRand(c) < 0.018 * cpuLv().shield * 1.03`
  7. SEARCH `else if (Math.random() < 0.3) M.shield = false;` -> REPLACE `else if (cpuRand(c) < 0.3) M.shield = false;`
  8. SEARCH `M.lcGo = cpuLevelNum() >= 7 && Math.random() < CPU_LCANCEL[` -> REPLACE `M.lcGo = cpuLevelNum() >= 7 && cpuRand(c) < CPU_LCANCEL[`
- Pitfall: (a) the argument is the CPU player `c` (cpuThink's first parameter), never `t` or a slot number; (b) blocks 2 and 5 each hold 3 calls: change all three; (c) change nothing else in those lines (no reordering, no new comments inside the SEARCH text); (d) do not touch restartMatch's `Math.random` (the match seed) or any presentation code (particles, blood, fxRandom).
- Done when: section 299's `M4-DET-01d:` TODO line passes (the 8 pieces with cpuRand(c); only restartMatch calls Math.random in a 3000-update level-9 match; the two 1800-update runs end in the same state); the `M4-DET-01b:` / `M4-DET-01c:` checks keep passing. G1, G2, G6.

### 90. M2-STG-04a: DONE f48ada1 (verified; do not resubmit) - "Fountain Steps", Melee's Fountain of Dreams layout as stage data, side platforms still (ROADMAP M2-STG-04, part a; spec run c188536; section 287). (moved from Backlog 140 at spec run 0520478; SEARCH text re-checked with `grep -cF` at 0520478: once)
- Lane: Benjamin | After: none (edit site: a new line above `const STAGE_KEYS = Object.keys(STAGES);`, view/index-01.txt; item 88 inserts below `let currentStage = 'battlefield';`, two lines further down: a different SEARCH text, either order works)
- Why: section 287 at 0520478: no such stage (`missing: true`). Melee data (SmashWiki "Fountain of Dreams", stage-data spreadsheets): main edges +-63.35 (126.7 x 5.26 = 666.4), blast [-198.75, 198.75, 202.5, -146.25], top platform 42.75 high, x +-14.25 (w 150, dy 185.5 with the battlefield height factor 4.338), side platforms x 28 .. 49.5 (w 113.1, 13.85 in from each edge: dx 72.9 / 480.4). In Melee the side platforms rise and sink; here they stand still at height 20 (dy 86.8, estimate) until item 91 gives them `motion`.
- Change (1 block): `view/index-01.txt`. SEARCH `const STAGE_KEYS = Object.keys(STAGES);` -> REPLACE with these 2 lines:
  ```
  STAGES.fountain = { name: 'Fountain Steps', blast: [-198.75, 198.75, 202.5, -146.25], main: { w: 666.4 }, spawns: [-133, 133, -67, 67], plats: [{ dx: 72.9, dy: 86.8, w: 113.1 }, { dx: 480.4, dy: 86.8, w: 113.1 }, { dx: 258.2, dy: 185.5, w: 150 }] };   // M2-STG-04a: Melee Fountain of Dreams layout (SmashWiki); side platforms still (motion = part b)
  const STAGE_KEYS = Object.keys(STAGES);
  ```
- Pitfall: (a) the new line goes ABOVE the STAGE_KEYS line, which stays unchanged (STAGE_KEYS must see the new key); (b) key `fountain`, name "Fountain Steps" (never the Melee name, owner decision 4); (c) plats in this order: left, right, top.
- Done when: section 287's `M2-STG-04a:` TODO line passes; sections 37 / 273 / 274 / 276 / 302, section 19 and the 100-match fuzz keep passing. G1, G2, G3.

### 91. M2-STG-04b: DONE 3a121c3 (verified; do not resubmit) - Fountain Steps' side platforms rise and sink, half a cycle apart (ROADMAP M2-STG-04, part b; spec run 3800224; section 292). (moved from Backlog 148 at spec run 0520478; block 1 re-checked with `grep -cF` at 0520478: once; block 2 is a piece of item 90's new line)
- Lane: Benjamin | After: M2-STG-04a (block 2 edits item 90's line; edit sites: stepPlatforms' `const s = ...` line, view/index-10.txt; item 90's fountain line, view/index-01.txt. Item 88 inserts after simStep's `stepPlatforms();` call, another line)
- Why: section 292 at 0520478: the side platforms do not exist yet / stand still, and a `motion` has no phase, so two platforms always move together. Melee: Fountain of Dreams' side platforms rise and sink on their own timers, about 0..25 high. Here a fixed loop (estimate, GDD deviations): each at dy 86.8 +- 43.4 on a 600-update sine, phases 0 and PI, never down to the stage.
- Change (2 blocks):
  1. `view/index-10.txt`, stepPlatforms (a piece of one line). SEARCH `const s = Math.sin(2 * Math.PI * matchFrames / q.motion.period), ` -> REPLACE `const s = Math.sin(2 * Math.PI * matchFrames / q.motion.period + (q.motion.phase || 0)), ` (keep the rest of the line).
  2. `view/index-01.txt`, item 90's line (a piece of it). SEARCH `plats: [{ dx: 72.9, dy: 86.8, w: 113.1 }, { dx: 480.4, dy: 86.8, w: 113.1 }, { dx: 258.2, dy: 185.5, w: 150 }] };` -> REPLACE `plats: [{ dx: 72.9, dy: 86.8, w: 113.1, motion: { ax: 0, ay: 43.4, period: 600, phase: 0 } }, { dx: 480.4, dy: 86.8, w: 113.1, motion: { ax: 0, ay: 43.4, period: 600, phase: Math.PI } }, { dx: 258.2, dy: 185.5, w: 150 }] };`
- Pitfall: (a) the phase goes inside the sine, added to the angle, defaulting to 0 so Crane Yard's girder (no phase) keeps its path; (b) write the keys in the order ax, ay, period, phase (the test compares JSON); (c) the top platform gets no motion; (d) only after item 90 landed (block 2 quotes its line).
- Done when: section 292's `M2-STG-04b:` TODO line passes; sections 277 / 287 / 302 keep passing. G1, G2, G6.


### 92. M2-MECH-02a: DONE 6b313db (verified at spec run b2f9833; do not resubmit) - a reflector hitbox
### 93. M2-ENG-03g: DONE 4535ebb (verified at spec run b2f9833; do not resubmit) - a 'stop' projectile rides its moving platform
### 94. M2-STG-03b: Dream Fields wind, only with settings.hazards (ROADMAP M2-STG-03, part b; spec text = Backlog 146 below; section 293)
- Lane: Benjamin | After: none (M2-STG-03a is DONE 16e0c9b; edit sites listed in the Base line)
- Change / Pitfall / Done when: as Backlog 146 below (4 blocks).
### 95. M2-STG-03c: DONE 83a2916 (verified; do not resubmit) - a "Hazards" button on the title (ROADMAP M2-STG-03, part c; spec text = Backlog 147 below; section 296)
- Lane: Benjamin | After: M2-STG-03b (it toggles item 94's setting)
- Change / Pitfall / Done when: as Backlog 147 below.
### 96. M2-STG-06b: Crane Yard's wrecking ball (ROADMAP M2-STG-06, part b; spec text = Backlog 159 below; section 305)
- Lane: Benjamin | After: M2-STG-03c (reads `settings.hazards` from item 94; chained after 95 to keep one dependent chain)
- Change / Pitfall / Done when: as Backlog 159 below (4 blocks). Its block 2 and item 94's block 3 both insert new functions above `function simStep() {`: SEARCH that line and REPLACE with your new lines followed by `function simStep() {` (item 94's stepWind then stays above yours or below, either works).
### 97. M2-MECH-02b: an absorber hitbox (ROADMAP M2-MECH-02, part b; spec text = Backlog 158 below; section 304)
- Lane: Lucas | After: none (item 92, whose lines blocks 2 and 3 quote, is DONE 6b313db; edit sites spawnProjectile / projectileClashes, view/index-05.txt: no other open item touches them)
- Change / Pitfall / Done when: as Backlog 158 below (3 blocks).
### 98. M2-STG-02b: DONE 2b2b0ab (verified; do not resubmit) - Randall, the moving cloud beside Story Heights' right edge (ROADMAP M2-STG-02, part b; spec text = Backlog 154 below; section 300)
- Lane: Lucas | After: none (M2-STG-02a is DONE 08f4747; edit site: the storyheights line only, view/index-01.txt: no other open item touches it)
- Change / Pitfall / Done when: as Backlog 154 below (1 block).
### 99. M3-ART-04b: DONE 3b40c02 (verified; do not resubmit) - the KEYS-screen quality button and "auto" quality (ROADMAP M3-ART-04, part b; spec text = Backlog 130 below; section 275)
- Lane: Lucas | After: none (M3-ART-04a is DONE d684ce8; its SEARCH texts differ from item 95's: MENU_ITEMS.controls vs MENU_ITEMS.menu, the c-autoLC vs the m-shake bindTap)
- Change / Pitfall / Done when: as Backlog 130 below (7 blocks).
### 100. M4-DET-02a: DONE 8c10f53 (verified; do not resubmit) - screen shake is presentation (ROADMAP M4-DET-02, part a; spec text = Backlog 162 below; section 308)
- Lane: Benjamin | After: none (edit sites applyHit, onLand, koEffects, presentEvents, simStep tremor line; no other open item touches them)
- Change / Pitfall / Done when: as Backlog 162 below (7 blocks).
### 101. M2-STG-05c: DONE 76e7af3 (verified at spec run 4022b72; do not resubmit) - Arena Shift's four forms as soft-platform sets
### 102. M4-DET-02b: DONE 75b22b5 (verified at spec run 4022b72; do not resubmit) - the sim's ring / shock / KO-blast effects go through emit('fx')
### 103. M4-DET-02c: the specials' ring / streak / shock / vstreak effects go through emit('fx') (ROADMAP M4-DET-02, part c; spec text = Backlog 164 below; section 310)
- Lane: Benjamin | After: none (M4-DET-02b is DONE 75b22b5; all 4 SEARCH texts re-checked with `grep -cF` at 4022b72: once each; edit site: simStep's B-move effect block, view/index-10.txt; no other open item touches it)
### 104. M4-DET-02d: presentation ages its own particles, effects and shake (ROADMAP M4-DET-02, part d; spec run 4022b72; section 311)
- Lane: Benjamin | After: M4-DET-02c (same family; edit sites: simStep's tail, view/index-10.txt, and presentEvents, view/index-09.txt; no Lucas item touches them)
- Why: section 311 at 4022b72: with presentation off (`PRESENT.on = false`) an effect still ages (t 0 -> 5 in 5 updates), a particle still moves and `shake` still counts down (9 -> 4): simStep's tail steps the presentation lists. M4-DET-02: the sim must neither read nor write presentation state. The sim now only says "one full update ran" with an event; presentEvents does the aging, before it handles that update's new events, so with presentation on every number stays as today (a new effect starts at t 0, a new shake n stays n after its update).
- Change (2 blocks):
  1. `view/index-10.txt`, the end of simStep (8 lines, 2 / 4 / 4 / 4 / 4 / 2 / 2 / 2 leading spaces; SEARCH all 8 together):
     SEARCH
     ```
       particles = particles.filter(pt => {
         pt.x += pt.vx;
         pt.y += pt.vy;
         pt.life--;
         return pt.life > 0;
       });
       effects = effects.filter(e => ++e.t < e.dur);
       if (shake > 0) shake--;
     ```
     REPLACE with the single line (2 spaces) `  emit('age');   // M4-DET-02d: one full sim update ran; presentEvents ages particles, effects and shake`
  2. `view/index-09.txt`, presentEvents (2 spaces). SEARCH `  if (!PRESENT.on) return;` -> REPLACE with that line unchanged plus (2 spaces) `  if (ev.some(e => e[0] === 'age')) { particles = particles.filter(pt => { pt.x += pt.vx; pt.y += pt.vy; return --pt.life > 0; }); effects = effects.filter(e => ++e.t < e.dur); if (shake > 0) shake--; }   // M4-DET-02d: presentation ages its own lists once per full sim update, before this update's new events`
- Pitfall: (a) the aging line goes BEFORE the `for (const [type, args] of ev)` loop, not inside it: otherwise a hit's new shake n would read n - 1 (section 308) and new effects t 1; (b) the 'age' event needs no branch in the loop; (c) keep `emit('age')` at the very end of simStep's tail where the filters were (after the game-over check, before the training advantage lines), so paused, countdown and the skipped KO slow-motion updates emit none (they return earlier), as today.
- Done when: section 311's `M4-DET-02d:` TODO line passes (off: t 0, x 0, shake 9 after 5 updates; on: t 5, x 5, shake 4; paused: nothing ages; 10 slow-motion updates age 5 times; simStep no longer assigns particles / effects or counts shake down); sections 308 / 309 / 310 keep passing. G1, G2, G6.
### 105. M4-DET-02e: full-screen flashes (the KO flash and the impact frame) are presentation (ROADMAP M4-DET-02, part e; spec run 4022b72; section 312)
- Lane: Benjamin | After: M4-DET-02d (block 5 quotes item 104's new line; edit sites: applyHit, view/index-05.txt; koEffects and presentEvents, view/index-09.txt; simStep's 2 countdown lines, view/index-10.txt)
- Why: section 312 at 4022b72: with presentation off a KO still sets `screenFlash` 12 and `lastFlashF`, and a strong hit (knockback > IMPACT_KB 120) still sets `impactT` 2: koEffects and applyHit write presentation state and simStep counts both down. The flash rules of M3-A11Y-02a (flashes "off", "reduced" = one full-screen flash per 20 updates, read from `frame` and `lastFlashF`) move with them into presentEvents, unchanged.
- Change (5 blocks):
  1. `view/index-05.txt`, applyHit (2 spaces; the whole line). SEARCH `  if (kb > IMPACT_KB && flashMode() !== 'off' && !(flashMode() === 'reduced' && frame - lastFlashF < 20)) { impactT = 2; lastFlashF = frame; }   // M3-A11Y-02a: reduced = one full-screen flash per 20 updates at most` -> REPLACE `  if (kb > IMPACT_KB) emit('flash', 'impact');   // M4-DET-02e: the impact frame is presentation (presentEvents applies the flash setting)`
  2. `view/index-09.txt`, koEffects (a piece of one line). SEARCH `const fm = flashMode(); screenFlash = fm === 'off' || (fm === 'reduced' && frame - lastFlashF < 20) ? 0 : 12; if (screenFlash) lastFlashF = frame; emit('shake', 24);` -> REPLACE `emit('flash', 'screen'); emit('shake', 24);` (keep the rest of the line: ` slowmo = 40;   // M3-A11Y-02a`).
  3. `view/index-10.txt`, simStep (2 lines, 2 spaces each; SEARCH both together):
     SEARCH
     ```
       if (screenFlash > 0) screenFlash--;
       if (impactT > 0) impactT--;
     ```
     REPLACE with the single line (2 spaces) `  // M4-DET-02e: the screenFlash / impactT countdowns are in presentEvents' aging`
  4. `view/index-09.txt`, presentEvents (4 spaces). SEARCH `    else if (type === 'shake') shake = Math.max(shake, args[0]);   // M4-DET-02a` -> REPLACE with that line unchanged plus (4 spaces) `    else if (type === 'flash') { const fm = flashMode(), ok = fm !== 'off' && !(fm === 'reduced' && frame - lastFlashF < 20); if (args[0] === 'screen') screenFlash = ok ? 12 : 0; else if (ok) impactT = 2; if (ok) lastFlashF = frame; }   // M4-DET-02e: full-screen flashes are presentation (M3-A11Y-02a rules)`
  5. `view/index-09.txt`, item 104's aging line in presentEvents (a piece of it). SEARCH `effects = effects.filter(e => ++e.t < e.dur); if (shake > 0) shake--; }` -> REPLACE `effects = effects.filter(e => ++e.t < e.dur); if (shake > 0) shake--; if (screenFlash > 0) screenFlash--; if (impactT > 0) impactT--; }` (keep the comment after it).
- Pitfall: (a) block 4: a suppressed KO flash sets screenFlash to 0 (as koEffects did), a suppressed impact leaves impactT alone; lastFlashF changes only when a flash is shown; (b) `slowmo = 40` stays in koEffects (it decides how many sim updates run: sim state); (c) restartMatch's `screenFlash = 0; slowmo = 0;` stays; (d) block 1 replaces the whole line, comment included.
- Done when: section 312's `M4-DET-02e:` TODO line passes (off: no screenFlash, lastFlashF unset, impactT 0; on: screenFlash 12 after the KO update and 11 after the next, impactT 2 after a strong hit; flashes "off": none; simStep / koEffects / applyHit write none of the three); sections 25, 240 (KO flash, reduced flashes, impact frame), 308-311 keep passing. G1, G2, G6.
### 106. M2-ITM-00a: items as sim entities: the spawn schedule, falling and landing (ROADMAP M2-ITM-00, part a; spec run 4022b72; section 313)
- Lane: Lucas | After: none (edit sites: above `const KO_CREDIT_FRAMES`, view/index-05.txt; sanitizeSettings' hazards line, view/index-08.txt; simStep's `stepProjectiles();` line, view/index-10.txt; restartMatch's first line and render's `drawEffects();` line, view/index-11.txt; no Benjamin item touches these lines; item 107 edits other simStep lines)
- Why: section 313 at 4022b72: no items exist. ROADMAP M2-ITM-00 (deps M2-ENG-03 and M1-ATK-08, both DONE): items are sim entities `{ type, x, y, vx, vy, holder, state, timer }` spawned on a frame-pure schedule from the item frequency with the seeded RNG; items off = none ever. This part: the entity list, one item type (`capsule`, a plain throwable until M2-ITM-03 gives it its contents), the schedule, gravity and landing, temporary art. Pickup / throw / catch / despawn / the title button are Backlog 168-172. Numbers are estimates (GDD deviations, "Items: system").
- Change (5 blocks):
  1. `view/index-05.txt`. SEARCH `const KO_CREDIT_FRAMES = 480, KO_CREDIT_GROUND = 60;` (the start of its line) -> REPLACE with these lines, then the SEARCH text unchanged (keep the rest of its line):
     ```
     const ITEM_FREQ = { off: 0, verylow: 2400, low: 1500, medium: 900, high: 600, veryhigh: 300 };   // M2-ITM-00a (exact): updates between item spawns per settings.items (estimate, GDD deviations)
     const ITEM_TYPES = { capsule: { r: 9, dmg: 6, bkb: 20, kbg: 60 } };   // M2-ITM-00a (exact name): the first item type (thrown hit; estimate); M2-ITM-02..17 add the rest
     const ITEM_MAX = 4, ITEM_GRAV = 0.35, ITEM_FALL = 7;   // M2-ITM-00a (exact): items out at once; gravity and fall speed of a free item (estimate)
     let items = [], itemRng = mulberry32(3);   // M2-ITM-00a (exact names): live items (sim state); their own seeded stream, reset by restartMatch
     function spawnItem(type, x, y) {   // M2-ITM-00a (exact name): a new free item at (x, y); null when ITEM_MAX are out or the type is unknown
       if (items.length >= ITEM_MAX || !ITEM_TYPES[type]) return null;
       const it = { type, x, y, vx: 0, vy: 0, holder: -1, state: 'air', timer: 0 }; items.push(it); return it;
     }
     function stepItems() {   // M2-ITM-00a (exact name): the spawn schedule (a pure function of matchFrames and itemRng), then gravity and landing for every free item
       const every = ITEM_FREQ[settings.items] || 0;
       if (every && matchFrames % every === 0 && items.length < ITEM_MAX) { const s = platforms[Math.floor(itemRng() * platforms.length)], keys = Object.keys(ITEM_TYPES); spawnItem(keys[Math.floor(itemRng() * keys.length)], s.x + 20 + itemRng() * (s.w - 40), s.y - 150); }
       const bz = blastZone();
       items = items.filter(it => {
         if (it.holder >= 0) return true;   // a held item (M2-ITM-00b)
         it.timer++; const py = it.y, r = ITEM_TYPES[it.type].r; it.vy = Math.min(ITEM_FALL, it.vy + ITEM_GRAV); it.x += it.vx; it.y += it.vy; it.state = 'air';
         for (const s of platforms) if (it.x > s.x && it.x < s.x + s.w && py + r <= s.y + 0.01 && it.y + r >= s.y) { it.y = s.y - r; it.vx = 0; it.vy = 0; it.state = 'ground'; break; }
         return it.y < bz.bottom;
       });
     }
     ```
  2. `view/index-08.txt`, sanitizeSettings (2 spaces). SEARCH `  if (typeof raw.hazards === 'boolean') out.hazards = raw.hazards;   // M2-STG-03b (default absent = off)` -> REPLACE with that line unchanged plus (2 spaces) `  if (Object.prototype.hasOwnProperty.call(ITEM_FREQ, raw.items)) out.items = raw.items;   // M2-ITM-00a (default absent = off)`
  3. `view/index-10.txt`, simStep (2 spaces). SEARCH `  stepProjectiles();   // M2-ENG-03a: after every player has stepped, before the hit pass` -> REPLACE with that line unchanged plus (2 spaces) `  stepItems();   // M2-ITM-00a: after the projectiles, before the hit pass`
  4. `view/index-11.txt`, restartMatch (2 spaces; the whole line). SEARCH `  matchFrames = 0; projectiles = [];   // M2-ENG-03a` -> REPLACE `  matchFrames = 0; projectiles = []; items = []; itemRng = mulberry32(3);   // M2-ENG-03a M2-ITM-00a: the same item stream every match until M4-DET-03 makes the seed a match input`
  5. `view/index-11.txt`, render (2 spaces). SEARCH `  drawEffects();` -> REPLACE with that line unchanged plus (2 spaces) `  items.forEach(it => { ctx.fillStyle = '#e8c84a'; ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(it.x, it.y, ITEM_TYPES[it.type].r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });   // M2-ITM-00a: temporary art (a yellow ball)`
- Pitfall: (a) itemRng is drawn exactly 3 times per spawn, in the order platform, type, x (section 313 compares two matches); never Math.random (G6); (b) `settings.items` absent = off: no new key in SETTINGS_DEFAULTS; (c) block 2 uses hasOwnProperty, not `in` (`'toString' in ITEM_FREQ` is true); (d) the `items` arrays inside menuItems / markMenuSel are local `const items` and stay as they are; (e) `mulberry32` is a function declaration further down the file, so block 1 can call it at load.
- Done when: section 313's `M2-ITM-00a:` TODO line passes (the constants exact; sanitizeSettings; off = none in 3000 updates; veryhigh: first capsule on update 300, lands on a platform top, at most 4 out and 4 reached; two matches identical; restartMatch empties; a 3000-update CPU fuzz on Arena Shift at veryhigh, rendered every 50 updates, stays finite). G1, G2, G6.
### 107. M2-STG-08a: a soft platform can slope (ROADMAP M2-STG-08, part a; spec run 4022b72; section 314)
- Lane: Lucas | After: none (edit sites: `const WALL_BOUNCE = 0.5;` and getPlatforms' last line, view/index-01.txt; simStep's ground check (the `const tvy` line, the crossedTop line, the landing condition), view/index-10.txt; render's platform fillRect, view/index-11.txt; no other open item touches these lines; item 106 edits other simStep / render lines)
- Why: section 314 at 4022b72: platforms are flat; a `slope` in the stage data is ignored (P1 dropped on a 20-degree platform lands 21.8 off its surface and walks level). ROADMAP M2-STG-08 done-when: "walking up a 20 degree slope gains height". Melee's sloped stages (Story Heights' ends, Arena Shift's forms, the hazard stages) need sloped surfaces; this first part allows a sloped SOFT platform: its top at x is `plat.y + clamp(x - plat.x, 0, plat.w) x plat.slope` (screen y; negative slope rises to the right; plat.y = the left end). Solid sloped bodies and walls are later parts. No stage uses a slope yet; the test adds one.
- Change (7 blocks):
  1. `view/index-01.txt`. SEARCH `const WALL_BOUNCE = 0.5;` -> REPLACE with that line unchanged plus `const SLOPE_SNAP = 8;   // M2-STG-08a (exact): a grounded player follows a sloped platform down by up to 8 units per update`
  2. `view/index-01.txt`, getPlatforms' last line (a piece of it). SEARCH `h: 12, soft: true, motion: q.motion || null,` -> REPLACE `h: 12, soft: true, slope: q.slope || 0, motion: q.motion || null,` (keep the rest of the line).
  3. `view/index-10.txt`, simStep's ground check (6 spaces). SEARCH `      const tvy = p.vy + p.kbVy;` -> REPLACE with that line unchanged plus these 2 lines (6 spaces each):
     ```
           const top = plat.slope ? plat.y + Math.max(0, Math.min(plat.w, p.x - plat.x)) * plat.slope : plat.y, top0 = plat.slope ? plat.y + Math.max(0, Math.min(plat.w, p.prevX - plat.x)) * plat.slope : plat.y;   // M2-STG-08a: the surface under the player after / before the move (flat: plat.y)
           const snap = plat.slope && was.ground && p.onPlat === platforms.indexOf(plat) ? SLOPE_SNAP : 0;   // M2-STG-08a: a grounded player stays on a slope going down
     ```
  4. `view/index-10.txt`, the crossedTop line (a piece of it). SEARCH `p.prevY + 40 <= plat.y + 0.01 && feet > plat.y &&` -> REPLACE `p.prevY + 40 <= top0 + 0.01 && feet > top &&` (keep the rest of the line).
  5. `view/index-10.txt`, the landing condition (a piece of its 2nd line). SEARCH `feet > plat.y && feet < plat.y + plat.h + Math.max(14, tvy + 2) && tvy >= 0) || crossedTop) {` -> REPLACE `feet > top - snap && feet < top + plat.h + Math.max(14, tvy + 2) && tvy >= 0) || crossedTop) {`
  6. `view/index-10.txt`, the next line (8 spaces). SEARCH `        p.y = plat.y - 40;` -> REPLACE `        p.y = top - 40;   // M2-STG-08a`
  7. `view/index-11.txt`, render (4 spaces). SEARCH `    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);` -> REPLACE `    if (plat.slope) { ctx.beginPath(); ctx.moveTo(plat.x, plat.y); ctx.lineTo(plat.x + plat.w, plat.y + plat.w * plat.slope); ctx.lineTo(plat.x + plat.w, plat.y + plat.w * plat.slope + plat.h); ctx.lineTo(plat.x, plat.y + plat.h); ctx.closePath(); ctx.fill(); } else ctx.fillRect(plat.x, plat.y, plat.w, plat.h);   // M2-STG-08a: a slope is drawn slanted`
- Pitfall: (a) the main-stage block between blocks 4 and 5 keeps `plat.y` (the main body is never sloped in this part); (b) for a flat platform top = top0 = plat.y and snap = 0, so every existing number stays the same (KO table section 19, sections 242 / 251 / 252 / 271 / 290-292 / 302 / 307); (c) `was` and `p.onPlat` are the values from before this update's ground check (`was` is built above the forEach; onPlat is set only on landing); (d) blocks 1, 2 and 7 are one-liners.
- Done when: section 314's `M2-STG-08a:` TODO line passes (slope kept by getPlatforms; a drop lands on the surface; walking up 30 updates grounded with dy = dx x -0.364 +-1.5 and <= -20; walking down grounded within 0.5 of the surface; a jump leaves it; no flat fillRect for it). G1, G2, G6.

### 175. M2-ENG-01a: index.html's script becomes one inline `<script type="module">` (ROADMAP M2-ENG-01, part a; spec run c7e0e2c; section 326)
- Lane: Lucas | After: none (edit site: the `<script>` line, view/index-01.txt; no other open item touches it)
- Why: section 326 at c7e0e2c: the game is a classic script (`<script>`), so it cannot import the src/ modules the split needs (owner decisions 2 and 37: native ES modules, no build step). Step 1 (reviewer) landed in this review: the harness and tools/check.sh read a module page and run it in strict mode, as the browser does. A `type="module"` copy of c7e0e2c passed all 893 checks and tools/browser-check.js (title, KEYS, match, pause, touch layouts) with no page error, so this one-line change is safe. It changes nothing in play; the next parts move code into src/ modules once the deploy workflow ships src/ ("Needs owner" 4).
- Change (1 block): `view/index-01.txt`. SEARCH `<script>` (the whole line; it occurs once) -> REPLACE `<script type="module">`
- Pitfall: (a) change nothing else: no import line yet, no src/ file (tools/check.sh refuses a src/ file that the script does not import); (b) a module runs in strict mode: if this pass also adds code, never assign to an undeclared name; (c) the closing `</script>` stays as it is.
- Done when: section 326's `M2-ENG-01a:` TODO line passes (one inline `<script type="module">`, tools/game-source.js reports a module with no error, the harness runs it in strict mode, a 600-update CPU match stays finite); every other check passes in strict mode. G1, G2. The reviewer runs tools/browser-check.js on it (G3: no page error at 844x390 / 667x375).

### 169. M2-ITM-00c: DONE c7013ea (verified at verify run abe8352; do not resubmit) - throw the held item with A
### 170. M2-ITM-00d: DONE 08563ff (verified at spec run cd67605; do not resubmit) - catch another player's thrown item with A
### 171. DONE 0915702 (verified c802c77; do not resubmit) M2-ITM-00e: a free item despawns after 20 s, blinking for its last 3 s (ROADMAP M2-ITM-00, part e; spec text = Backlog 171 below; section 319)
- Lane: Benjamin | After: none (M2-ITM-00d is DONE 08563ff; same item code; its SEARCH texts are not changed by 169 / 170)
### 177. M2-ITM-00h: the item schedule survives skipped sim updates (ROADMAP M2-ITM-00, part h; spec text = Backlog 177 below; section 328)
- Lane: Benjamin | After: M2-ITM-00e (same item code: 177 edits the `let items` line, stepItems' spawn line and restartMatch's first line; 171 edits the ITEM_MAX line, stepItems' return line and render: no shared line, but one item chain)
### 186. M2-ITM-00i: a thrown item counts toward ITEM_MAX (ROADMAP M2-ITM-00, part i; seam finding, spec run cd67605; section 337)
- Lane: Benjamin | After: M2-ITM-00h (its SEARCH text is the spawn line as item 177 leaves it)
- Why: section 337 at cd67605: stepItems' spawn schedule tests `items.length < ITEM_MAX` (4), but a thrown item is in `projectiles` (with `q.item`) until it rests or is caught, and is not in `items`. With 4 capsules out (one held), P1 throws the held one, the schedule spawns a 4th item at update 300, and when the thrown capsule rests `spawnItem` returns null (4 items out): the thrown item vanishes (measured: items + item projectiles reach 5, 4 items at the end, the thrown one gone). Melee never drops a thrown item for the cap; the spawner waits.
- Change (1 block): `view/index-05.txt`, stepItems (2 spaces; the start of the spawn line as item 177 leaves it). SEARCH `  if (due && items.length < ITEM_MAX) {` -> REPLACE `  if (due && items.length + projectiles.filter(q => q.item).length < ITEM_MAX) {` (keep the rest of that line unchanged: the spawn code after `{`).
- Pitfall: (a) no comment inside this line: the spawn code follows `{` on the same line, and a `//` would comment it out; (b) leave spawnItem's own guard (`items.length >= ITEM_MAX`) as it is: a resting or caught item already counts in the total, so it always fits once the schedule respects the cap; (c) itemLastF still moves on a due update when the cap is full (item 177's rule).
- Done when: section 337's `M2-ITM-00i:` TODO line passes (one thrown capsule, items + item projectiles never above 4, 4 ground items at the end); sections 313 / 316-319 / 328 keep passing. G1, G2, G6.
### 167. M2-MECH-03a: DONE b8a8439 (verified at verify run abe8352; do not resubmit) - an aerial's landing hitbox, `landingHit`
### 178. DONE ae5e89f (verified c802c77; do not resubmit) M4-DET-02g: a seeded stream's whole state is one readable number, `r.s` (ROADMAP M4-DET-02, part g; spec text = Backlog 178 below; section 329)
- Lane: Lucas | After: none
### 180. M2-ENG-01b: the stage data moves into src/data/stages.js, the game's first module (ROADMAP M2-ENG-01, part b; spec run f740146; section 331)
- Lane: Lucas | After: none (edit sites: the `<script type="module">` line and the STAGES lines, view/index-01.txt; no other open item touches them. Backlog 181-184 also put an import under the `<script type="module">` line, which stays unique, so they need no order)
- Why: section 331 at f740146: every table is still in index.html (tools/game-source.js bundles no module: files []). ROADMAP M2-ENG-01 split plan step 2: the implementer moves the pure data tables into `src/data/`, one module per item. The live page ships `src/` since the owner's [MANUAL] commit 00f9cec (deploy and restore copy `src/`), and the tests and tools/check.sh bundle the modules (step 1, section 325). STAGES reads nothing but `Math.PI`, and the game only assigns properties of it (never `STAGES = `), so it can be an imported `const`.
- Change (4 blocks). The edit file has a line `FILE: src/data/stages.js` before block 1 and a line `FILE: index.html` before block 2 (edits/README.md, "Files other than index.html"):
  1. (FILE: src/data/stages.js, a new file) empty SEARCH (nothing between `<<<<<<< SEARCH` and `=======`). REPLACE = the 7 whole lines of view/index-01.txt from the line starting `const STAGES = { battlefield: { name: 'Proving Grounds',` down to the line starting `STAGES.craneyard.ball = { pivot: 220,` (lines 209-215), copied character for character, with `export ` added in front of the first line only (`export const STAGES = { battlefield: ...`); then, as line 8, the whole line starting `STAGES.arena.cycle = { base: 3600,` copied exactly. Nothing else in the file.
  2. (FILE: index.html) view/index-01.txt. SEARCH `<script type="module">` (the whole line; once) -> REPLACE that line unchanged, then a new line `import { STAGES } from './src/data/stages.js';`
  3. view/index-01.txt. SEARCH the same 7 whole lines as in block 1 (as they are in index.html, without `export `) -> REPLACE the single line `// M2-ENG-01b: the stage data (STAGES) lives in src/data/stages.js`
  4. view/index-01.txt (2 whole lines). SEARCH `let currentStage = 'battlefield';` together with the whole line under it, which starts `STAGES.arena.cycle = { base: 3600,` -> REPLACE `let currentStage = 'battlefield';`
- Pitfall: (a) copy the moved lines exactly: the test compares a hash of the whole STAGES data, so one changed digit or a dropped field fails it; (b) `const STAGE_KEYS = Object.keys(STAGES);`, `arenaForm`, `arenaWarn` and every other line stay in index.html; (c) `export ` goes only in front of `const STAGES`: the other 7 lines assign properties of it; (d) nothing after the import line (no comment: tools/game-source.js accepts only `import { a } from './x.js';` on that line); (e) no other file under src/.
- Done when: section 331's `M2-ENG-01b:` TODO line passes (src/data/stages.js is bundled and has `export const STAGES = `; index.html has the import line, no `const STAGES` and no `STAGES.<id> = ` line; the STAGES data hash is 081e70b89c6cbc54 as at f740146; a 600-update CPU match on Fountain Steps stays finite); every other check passes. G1, G2. The reviewer runs tools/browser-check.js on the module page (G3: no page error at 844x390 / 667x375).

### 179. M3-UI-08b: a pad stick deadzone setting, `settings.padDeadzone`, and its KEYS button (ROADMAP M3-UI-08, part b; spec text = Backlog 179 below; section 330)
- Lane: Lucas | After: none (edit sites listed on the Lanes line; no other open item touches them)

### 182. M2-ENG-01d: DONE c59f47b (verified at spec run 03011ce; do not resubmit) - the attack table in src/data/attacks.js
### 183. M2-ENG-01e: the hitbox table moves into src/data/hitboxes.js (ROADMAP M2-ENG-01, part e; spec text = Backlog 183 below; section 334)
- Lane: Benjamin | After: none (M2-ENG-01d is DONE c59f47b: its comment line `// M2-ENG-01d: ...` sits right above the HITBOXES comment lines; the SEARCH text is unchanged)
### 184. M2-ENG-01f: the item tables move into src/data/items.js (ROADMAP M2-ENG-01, part f; spec text = Backlog 184 below; section 335)
- Lane: Benjamin | After: M2-ENG-01e (one chain of data moves; M2-ITM-00e, its old After, is DONE 0915702)
### 181. M2-ENG-01c: the fighter data moves into src/data/fighters.js (ROADMAP M2-ENG-01, part c; spec text = Backlog 181 below; section 332)
- Lane: Lucas | After: none (open since verify run a16d0fb)
### 185. M3-UI-08c: a keyboard tester line on the KEYS screen (ROADMAP M3-UI-08, part c; spec text = Backlog 185 below; section 336)
- Lane: Lucas | After: none
### 187. M2-ENG-01g: the arm pose tables move into src/data/arms.js (ROADMAP M2-ENG-01, part g; spec text = Backlog 187 below; section 338)
- Lane: Benjamin | After: M2-ENG-01f (one chain of data moves; the edit sites are disjoint, the order only keeps Benjamin's lane a chain)
### 196. M2-STG-08d: a resting item / 'stop' projectile rides a moving sloped platform (ROADMAP M2-STG-08, part d; spec text = Backlog 196 below; section 346)
- Lane: Lucas | After: none (edit sites on the Lanes line; no other open item touches them)
### 197. M2-MECH-01a: crawl as fighter data; without it, down + a side crouches in place (ROADMAP M2-MECH-01, part a; spec text = Backlog 197 below; section 347)
- Lane: Lucas | After: none (open: the first edit file was rejected only for its CHANGELOG bullets: write `- ` bullets, not `* `)
### 198. M2-MECH-01b: a 'crawl' state (ROADMAP M2-MECH-01, part b; spec text = Backlog 198 below; section 348)
- Lane: Lucas | After: M2-MECH-01a
### 195. M4-DET-03a: `snapshot()` / `restore(snap)` of the whole sim state (ROADMAP M4-DET-03, part a; spec text = Backlog 195 below; section 345)
- Lane: Lucas | After: none (its SEARCH line `function restartMatch() {` is in view/index-11.txt now)
### 190. M2-ENG-01j: the landing-lag and throw tables move into src/data/moves.js (ROADMAP M2-ENG-01, part j; spec text = Backlog 190 below; section 340)
- Lane: Benjamin | After: none
### 191. M2-ENG-01k: the training option lists move into src/data/training.js (ROADMAP M2-ENG-01, part k; spec text = Backlog 191 below; section 341)
- Lane: Benjamin | After: none
### 202. M2-ENG-01q: the action table moves into src/data/actions.js (ROADMAP M2-ENG-01, part q; spec text = Backlog 202 below; section 352)
- Lane: Benjamin | After: M2-ENG-01j
### 193. M2-ENG-01m: the CPU level tables move into src/data/cpu.js (ROADMAP M2-ENG-01, part m; spec text = Backlog 193 below; section 343)
- Lane: Benjamin | After: M2-ENG-01q (one chain of data moves; the edit sites are disjoint)
Global rules for this pass: G1, G2 (every check and tools/check.sh pass; fuzzes clean) for all; 197 / 198 also G3 / G4 (down + a side on the touch stick and the pad stick goes through the same inp.down / inp.move) and G5 (198: 'crawl' is a new state; its pose comes with M2-MECH-01c); 195 also G6 (no Math.random, no Date). The frame-data golden file (section 75) must not change.

## Needs owner
1. M2-ENG-01: ANSWERED and DONE on the pipeline side 2026-12-15 (owner decision 37): edit files may target src/*.js (`FILE:` lines, edits/README.md); the harness / check.sh module rules come with the M2-ENG-01 spec.
2. M4-LEGAL-02: ANSWERED 2026-12-15 (owner decision 38: MIT, LICENSE added; a ~$5 supporter cosmetic on the Steam version only, new item M5-REL-01b).
3. M4-LEGAL-01: ANSWERED 2026-12-16 (owner decision 39): the game keeps the name "Stick Melee" ("Melee" is an ordinary word). The other marks are handled by Backlog 132 ("GameCube" -> "Classic").

4. M2-ENG-01 (deploy): ANSWERED and DONE 2026-12-18 (owner approved; [MANUAL] commit after 59f86b2: guard-and-deploy.yml copies src/ to _site and restores index.html + src/ together). M2-ENG-01 part b can be specified at the next spec run. Original note (spec run c7e0e2c): `.github/workflows/guard-and-deploy.yml` publishes only `index.html` (`cp index.html _site/`) and its restore step brings back only `index.html`. The first item that moves code into `src/` would break the live page (the module 404s). Needed as a [MANUAL] owner commit before any src/ module is assigned: (a) the deploy step also copies `src/` (`[ -d src ] && cp -r src _site/`); (b) the restore loop walks `git rev-list -n 40 HEAD~1 -- index.html src` and restores both together (`git checkout "$c" -- index.html src` after `git rm -r -q --cached src` / `rm -rf src` for commits without one), and commits `index.html src CHANGELOG.md`. tools/check.sh already checks src/ (this review). Until then M2-ENG-01 stops after item 175 (part a); the roster beyond the 3 fighters (M2-ENG-02, every M2-FTR item) and M3-ENG-01 wait on it.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist; up to 10, owner decision 31)
Hand-out order (owner decision 31b, freshness; spec run 0124956): 191 (TRAINING_ lines, index-01), 192 (MUSIC / SONGS, index-08), 194 (FIRE_PAL / BLOOD_COLORS / FX_KINDS), 201 (STICK lines, index-05), 203 (item constants, index-04 + items.js), 204 (save lines, index-07), 205 (MENU_ITEMS / VOL_STEPS, index-12), 206 (RESPAWN_POINTS, index-08 + stages.js): none of their lines is touched by an open item; then 199 (M2-MECH-04a: controlPlayer, index-05, the same function as Lucas's open 197, other lines) and last 200 (After: M2-ENG-01m, Benjamin's open item, next to its lines). Every data move adds an import under `<script type="module">`, which stays unique. Every [READY] item but 200 is `After: none`; any lane may take any of them (200 goes to the lane that has 193, after it). The verify run re-checks each item's SEARCH texts with `grep -cF` before handing it out (owner decision 31c). Chunk names checked against view/MAP.md at 0124956 (192-195 / 197 rewritten for chunk drift this run).
1.-70. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
71. M1-CPU-01b3: DONE 7bdaa5f (verified spec run 6a14c3b).
72. M1-ATK-03: DONE 14aeda8 (verified spec run 3f4c89c).
73. M1-HIT-05 (draft rejected at spec run d7a0cbf, see ROADMAP status) note for the drafter: `applyHit` already sends every hit away from the attacker's centre (`dir = Math.sign(victim.x - attacker.x) || attacker.facing`), so "dsmash back circle sends backward" already holds; the open part is Melee's default (send along the attacker's facing, e.g. a cross-up fair) with a per-circle `flip`, which changes many hits: the draft must list which moves keep 'away'.
74. Next (not yet specified): M1-MOV-11b (per-row table: crouch-to-jump, turnaround rows after M1-MOV-02 / 04), M1-CPU-01 part 2c (CPU tech / wall tech by input, 4-player target choice), M1-CPU-02 reaction time (draft rejected at spec run 523e338: redraft with lines). M1-MOV-02: item 4 of this pass.
75. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
76. Analog dash threshold: a touch / pad stick ramped slowly past 0.6 starts a run (section 161 probe at e1474ae). In Melee a dash needs a fast flick; a slow tilt to full is a walk. Candidate finding for M0-INPUT-02; not yet specified.
77. M0-INPUT-01: DONE (reviewer audit at f24cd33, `node tools/latency-check.js`). Follow-up M0-INPUT-03: owner decision 36 (2026-12-13) settles the approach; the next spec run specs it.
78. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
79. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).
80. M1-HIT-08 CPU leave rule: item 1 of this pass (M1-CPU-01b4).
82. M1-DEF-04 part b (reviewer, after item 5): the out-of-shield table as tests. Measured at af870ac: A in shield = grab (Melee), B in shield = nothing, Z = grab, side = roll, down = spot dodge, C-stick up = nothing, jump = jumpsquat, release = 15-frame `shieldrelease`; up-B OoS via jumpsquat works; up-smash OoS needs item 3.
83. (superseded by item 3, spec run df5712c) M1-CPU-02 measurement (spec run af870ac): with both players parked 120 apart for 60 frames and the human starting an fsmash, the CPU's first shield / roll / spot dodge / attack comes 4-58 frames later at every level (L1 reactFrames 40: 5, 8, 9, 10, 14 ...; L9: 4, 7, 13 ...), so non-reactive dice (shield dice, attack dice on `view.attackFrame`) answer before `reactFrames`. The draft must say which decisions read `view` only.
**[READY] count: 10** (spec run 0124956: 189 DONE e14fdd3; 190 / 193 -> Benjamin, 195 / 198 -> Lucas (197 already Lucas); new 199 (M2-MECH-04a, written by the reviewer), 200-206 (M2-ENG-01o..u; 202 = 01q -> Benjamin at once). [READY] now: 191, 192, 194, 199, 200, 201, 203, 204, 205, 206.) Earlier: 10** (spec run 0adb5f6: 182, 183, 184 -> Benjamin, 185 -> Lucas, 173 DONE; new 189-194 (M2-ENG-01i..n), 195 (M4-DET-03a, Harper's draft rewritten), 196 (M2-STG-08d, seam finding). [READY] now: 187, 188, 189, 190, 191, 192, 193, 194, 195, 196.) Earlier: 10 (spec run cd67605: 177 -> Benjamin, 179 -> Lucas; new 187 (M2-ENG-01g), 188 (M2-ENG-01h); 186 (M2-ITM-00i, seam finding) went straight to Benjamin. [READY] now: 172, 173, 176, 181, 182, 183, 184, 185, 187, 188.) Earlier: 10 (spec run c7e0e2c: 168 -> Benjamin; new 176 (M2-ITM-00g), 177 (M2-ITM-00h), 178 (M4-DET-02g), 179 (M3-UI-08b). Order for freshness: 167 (M2-MECH-03a, onLand), 172 (M2-ITM-00f, title row), 176 (stepPlatforms), 177 (item spawn line / restartMatch), 178 (mulberry32), 179 (KEYS row / sampleP1Input): no open item touches their lines, any lane, all `After: none`; then 169 -> 170 (after 168, Benjamin chain), 171 (shares item 168's constants anchor: insert-above on both sides works), 173 (after 107 / 106, done; edits item 106's landing line). Earlier: 7 (verify run 11bb796: 174 -> Benjamin, 166 -> Lucas; left 167, 168-171, 172, 173) Earlier: 10 (spec run 4022b72: 164 moved into the pass as item 103; new 165-174. Order for freshness: 165 (M3-SAVE-01c), 166 (M3-UI-08a), 167 (M2-MECH-03a): no open item touches their lines, any lane; then 172 (M2-ITM-00f, title row: after 106), 168 -> 169 -> 170 (M2-ITM-00b -> c -> d, one chain after 106), 171 (M2-ITM-00e, after 106), 173 (M2-STG-08b, after 107 and 106), 174 (M4-DET-02f, Benjamin after 105). Earlier: 1 (verify run 63dcef5: 161, 163 moved into the pass as items 101, 102; only 164 left) Earlier: 4 (spec run b2f9833: 146, 147, 159 moved into the pass as items 94 -> 95 -> 96 (Benjamin), 158, 154, 130 as items 97, 98, 99 (Lucas); new 161 (Harper's M2-STG-05c, rewritten), 162, 163, 164 (M4-DET-02a-c, seam finding). Order for freshness: 161 (getPlatforms / stepPlatforms' first line: no open item), 162 (its block 6 is the arena tremor line, the line after item 94's insertion point: insert-after on both sides works), 163, 164 (after 162, 163)) Earlier: 8 (spec run 0520478: 153, 140, 148 moved into the pass as items 89 (Lucas), 90 -> 91 (Benjamin); new 157 (Harper's M2-MECH-02a, rewritten), 158 (M2-MECH-02b), 159 (Harper's M2-STG-06b, rewritten), 160 (M2-ENG-03g, seam finding). Order for freshness: 157, 158 (projectileClashes / spawnProjectile: no open item), 130 (KEYS screen), 154 (Story Heights line), 146, 147, 159 (146 shares simStep's stepPlatforms() anchor with item 88, insert-after on both sides), 160 (stepPlatforms, another line than item 91)) Earlier: (verify run 73c47dc: 143 moved into the pass as item 87 for Lucas) Earlier: 9 (verify run 3e8b061: 156 moved into the pass as item 86 for Lucas) Earlier: 10 (spec run 54f7f28: 151, 152 moved into the pass as items 84, 85 for Benjamin; new 154 (Harper's M2-STG-02b, rewritten), 155 (M2-STG-05b, written by the reviewer after the draft's rejection), 156 (M2-STG-06a). Order for freshness: 156 (stage line above STAGE_KEYS, any order), 155 (after 143), 153 (after 85), 143, 140, then 130, 148, 146, 147, 154 (they quote an item not landed yet: 81, 140, 77, 146, 82)) Earlier: 9 (verify run a21f3d1: 150 moved into the pass as item 83 for Benjamin; 151-153 go to Benjamin in order after it) Earlier: 10 (spec run 80a6eb8: 145, 149 moved into the pass as items 79, 80 for Benjamin; 127, 142 as items 81, 82 for Lucas; new 150-153 (M4-DET-01a-d, Harper's stuck draft taken over). Order for freshness: 150-153 (no open item touches cpuThink, onLand or the tech lines), 143, 140 (insert above STAGE_KEYS, as open items 77 / 82 do: any order works), then 130, 148, 146, 147 (they quote an item not landed yet)) Earlier: 10 (spec run 0f7e491: 144 moved into the pass as item 78 for Benjamin; new 149 [READY]) Earlier: 10 (spec run 3800224, not recorded on this line) Earlier: 7 (verify run aa352e1: 134 / 133 moved into the pass as items 71 / 72; 135 goes to Benjamin after 71, 138 to Lucas after 72) Earlier: 9 (verify run 5b77197: 132 moved into the pass as item 70) Earlier: **10** (spec run c188536: 131 / 136 / 137 moved into the pass as items 67-69; new 139-141). Order for freshness: 132, 133, 134, 127, 139, 140, 141 (no open item touches their lines), then 130, then 135, 138 (they quote an item not landed yet).
161. [MOVED -> item 101, Lucas] M2-STG-05c: Arena Shift's four forms as soft-platform sets, switched by arenaForm (ROADMAP M2-STG-05, part c; spec run b2f9833; section 307; Harper's draft proposals/done/M2-STG-05c.md, rewritten). Lane when assigned: Lucas or Benjamin | After: none (M2-STG-05b is DONE edbe90b; edit sites: the STAGES.arena line and getPlatforms, view/index-01.txt; stepPlatforms' first line, view/index-10.txt; no open item touches them).
- Why: section 307 at b2f9833: arenaForm(matchFrames) says 'fire' from 3600 but the platform list never changes (the 2 base platforms stay; a player on one stays put). Melee Pokemon Stadium: the base platforms vanish during a transformation and each form brings its own structures. Walls / slopes wait for M2-STG-08 (part d), so here every form is soft platforms at estimated places (GDD deviations row "Arena Shift forms' geometry").
- Change (5 blocks):
  1. `view/index-01.txt`, the STAGES.arena line (a piece of it). SEARCH `plats: [{ dx: 172.27, dy: 108.45, w: 157.8 }, { dx: 593.07, dy: 108.45, w: 157.8 }] };` -> REPLACE `plats: [{ dx: 172.27, dy: 108.45, w: 157.8, form: 'base' }, { dx: 593.07, dy: 108.45, w: 157.8, form: 'base' }, { dx: 120, dy: 170, w: 130, form: 'fire' }, { dx: 640, dy: 100, w: 180, form: 'fire' }, { dx: 110, dy: 140, w: 170, form: 'grass' }, { dx: 520, dy: 90, w: 120, form: 'grass' }, { dx: 660, dy: 180, w: 120, form: 'grass' }, { dx: 100, dy: 210, w: 120, form: 'rock' }, { dx: 680, dy: 120, w: 150, form: 'rock' }, { dx: 130, dy: 110, w: 140, form: 'water' }, { dx: 630, dy: 150, w: 170, form: 'water' }] };` (keep the rest of the line, the comment included).
  2. `view/index-01.txt`. SEARCH `function getPlatforms() {` -> REPLACE with these 2 lines:
     `let stageForm = 'base';   // M2-STG-05c (exact name): the form the current platform list was built for`
     `function getPlatforms() {`
  3. `view/index-01.txt`, getPlatforms (2 spaces). SEARCH `  const mainX = (WORLD_W - mainW) / 2, mainY = WORLD_H * 0.68;` -> REPLACE with that line unchanged plus (2 spaces) `  const form = S.cycle ? arenaForm(matchFrames) : 'base'; stageForm = form;   // M2-STG-05c: only the current form's platforms`
  4. `view/index-01.txt`, getPlatforms (a piece of its last line). SEARCH `    .concat((S.plats || []).map(q => ({` -> REPLACE `    .concat((S.plats || []).filter(q => !q.form || q.form === form).map(q => ({` (keep the rest of the line).
  5. `view/index-10.txt`. SEARCH `function stepPlatforms() {   // M2-STG-00c (exact name): moving platforms, a pure function of matchFrames; carries the players standing on them` -> REPLACE with that line unchanged plus (2 spaces) `  if ((STAGES[currentStage] || {}).cycle && arenaForm(matchFrames) !== stageForm) { platforms = getPlatforms(); players.forEach(p => { p.onPlat = -1; }); }   // M2-STG-05c: a form change rebuilds the platform list; the ground check then drops anyone whose platform is gone`
- Pitfall: (a) keep `S.cycle ?` first in block 3: getPlatforms also runs while the page loads, before `matchFrames` is declared; battlefield has no cycle, so arenaForm is not called then; (b) no `currentStage === 'arena'` test: the cycle data decides; (c) do not move or drop players yourself: the ground check in simStep finds no platform under them and they fall; (d) in block 1 `form` is the last key of each entry and the base platforms keep their numbers (section 291 compares the base geometry exactly).
- Done when: section 307's `M2-STG-05c:` TODO line passes (data exact; geometry = the current form's at matchFrames 1 / 3600 / 5400 / 9000 / 14400 / 19800 and stageForm names it; battlefield unchanged; a player on a vanishing platform is airborne within 1 update and falls > 50; a 2400-update CPU fuzz across two changes stays finite); sections 277 / 291 / 301 / 306 keep passing. G1, G2, G6.
162. [DONE 8c10f53 as item 100] M4-DET-02a: screen shake is presentation: the sim emits 'shake' events (ROADMAP M4-DET-02, part a; spec run b2f9833; section 308; seam finding). Lane when assigned: Lucas or Benjamin | After: none (edit sites: applyHit's 2 shake lines, view/index-05.txt; onLand's 2 knockdown shake writes, view/index-08.txt; koEffects and presentEvents, view/index-09.txt; simStep's arena tremor line, view/index-10.txt (item 94 inserts after the line above it)).
- Why: section 308 at b2f9833: with presentation off (`PRESENT.on = false`) an fsmash hit still sets shake 6, a shield hit 4, a KO 24, the Arena Shift tremor 1: the sim writes the presentation variable `shake` in 6 places. M4-DET-02: "presentation reads `world`, never writes it", and the sim must not write presentation either (snapshots, M4-DET-03). With the events, the shake after the update of a hit is n (today n - 1, because simStep counts shake down after the hit and before presentation).
- Change (7 blocks):
  1. `view/index-05.txt`, applyHit's shield branch (4 spaces). SEARCH `    shake = Math.min(6, 2 + Math.floor(dmg / 5));` -> REPLACE `    emit('shake', Math.min(6, 2 + Math.floor(dmg / 5)));   // M4-DET-02a: screen shake is presentation`
  2. `view/index-05.txt`, the end of applyHit (2 spaces). SEARCH `  shake = Math.min(8, 3 + Math.floor(dmg / 4));` -> REPLACE `  emit('shake', Math.min(8, 3 + Math.floor(dmg / 4)));   // M4-DET-02a`
  3. `view/index-08.txt`, onLand (a piece of one line). SEARCH `startAction(p, 'knockdown'); shake = Math.max(shake, 3); return; }` -> REPLACE `startAction(p, 'knockdown'); emit('shake', 3); return; }`
  4. `view/index-08.txt`, onLand (6 spaces). SEARCH `      shake = Math.max(shake, 3);` -> REPLACE `      emit('shake', 3);   // M4-DET-02a`
  5. `view/index-09.txt`, koEffects (a piece of one line). SEARCH `shake = 24; slowmo = 40;` -> REPLACE `emit('shake', 24); slowmo = 40;`
  6. `view/index-10.txt`, simStep (a piece of one line). SEARCH `shake = Math.max(shake, 2);   // M2-STG-05b` -> REPLACE `emit('shake', 2);   // M2-STG-05b`
  7. `view/index-09.txt`, presentEvents (4 spaces). SEARCH `    else if (type === 'blood') spawnBlood(...args);` -> REPLACE with that line unchanged plus (4 spaces) `    else if (type === 'shake') shake = Math.max(shake, args[0]);   // M4-DET-02a`
- Pitfall: (a) presentEvents takes the bigger value (Math.max), so two hits in one update keep the stronger shake; (b) leave `if (shake > 0) shake--;` in simStep and restartMatch's `shake = 0;` as they are (part d moves the countdown); (c) block 4 has exactly 6 leading spaces; the other `shake = Math.max(shake, 3)` is inside block 3's line; (d) `slowmo` stays in the sim (it changes how many updates run).
- Done when: section 308's `M4-DET-02a:` TODO line passes; sections 19 / 301 / 109 keep passing. G1, G2, G6.
163. [MOVED -> item 102, Benjamin] M4-DET-02b: the sim's ring / shock / KO-blast effects go through emit('fx') (ROADMAP M4-DET-02, part b; spec run b2f9833; section 309). Lane when assigned: the lane that did item 162 | After: M4-DET-02a (same family; edit sites: applyASDI, view/index-05.txt; shieldBreak, view/index-07.txt; onLand's tech and stomp lines, view/index-08.txt; koEffects, view/index-09.txt (162's block 5 is another piece of the next line)).
- Why: section 309 at b2f9833: with presentation off, shieldBreak, koEffects and a tech landing still add their ring / koblast to `effects`: 6 places in the sim push straight into the presentation list. presentEvents already turns emit('fx', kind, x, y, extra) into `{ kind, x, y, t: 0, ...FX_KINDS[kind], ...extra }` (FX_KINDS has no ring / shock / koblast entry, so the object is the same as today's).
- Change (6 blocks):
  1. `view/index-05.txt`, applyASDI's tech (2 lines, 4 spaces each; SEARCH both lines together):
     SEARCH
     `    emit('sfx', 'tech');`
     `    effects.push({ kind: 'ring', x: p.x, y: p.y + 30, t: 0, dur: 10, color: '#fff', r: 12 });`
     REPLACE
     `    emit('sfx', 'tech');`
     `    emit('fx', 'ring', p.x, p.y + 30, { dur: 10, color: '#fff', r: 12 });   // M4-DET-02b: effects come from presentation`
  2. `view/index-07.txt`, shieldBreak (2 spaces). SEARCH `  effects.push({ kind: 'ring', x: p.x, y: p.y - 20, t: 0, dur: 18, color: '#0ff', r: 20 });` -> REPLACE `  emit('fx', 'ring', p.x, p.y - 20, { dur: 18, color: '#0ff', r: 20 });   // M4-DET-02b`
  3. `view/index-08.txt`, onLand (a piece of one line). SEARCH `emit('sfx', 'tech'); effects.push({ kind: 'ring', x: p.x, y: p.y + 30, t: 0, dur: 10, color: '#fff', r: 12 });` -> REPLACE `emit('sfx', 'tech'); emit('fx', 'ring', p.x, p.y + 30, { dur: 10, color: '#fff', r: 12 });`
  4. `view/index-08.txt`, onLand (6 spaces). SEARCH `      effects.push({ kind: 'ring', x: p.x, y: p.y + 30, t: 0, dur: 10, color: '#fff', r: 12 });` -> REPLACE `      emit('fx', 'ring', p.x, p.y + 30, { dur: 10, color: '#fff', r: 12 });   // M4-DET-02b`
  5. `view/index-08.txt`, onLand (a piece of one line). SEARCH `if (stomp) effects.push({ kind: 'shock', x: p.x, y: p.y + 40, t: 0, dur: 16, color: SPECIAL_COLOR, r: shockR });` -> REPLACE `if (stomp) emit('fx', 'shock', p.x, p.y + 40, { dur: 16, color: SPECIAL_COLOR, r: shockR });`
  6. `view/index-09.txt`, koEffects (2 spaces). SEARCH `  effects.push({ kind: 'koblast', x, y, t: 0, dur: 40, color: p.color, ang });` -> REPLACE `  emit('fx', 'koblast', x, y, { dur: 40, color: p.color, ang });   // M4-DET-02b`
- Pitfall: (a) the 4th argument holds only the extra fields (no kind, x, y or t: presentEvents adds them); (b) block 1 must quote both lines: the second line alone also occurs, with 6 spaces, in onLand (block 4); (c) do not touch the 4 effects.push lines in simStep's B-move block (item 164).
- Done when: section 309's `M4-DET-02b:` TODO line passes; sections 308 / 19 keep passing. G1, G2, G6.
164. [MOVED -> item 103, Benjamin] M4-DET-02c: the specials' ring / streak / shock / vstreak effects go through emit('fx') (ROADMAP M4-DET-02, part c; spec run b2f9833; section 310). Lane when assigned: the lane that did item 163 | After: M4-DET-02b (section 310's aerial dspecial also lands with item 163's stomp shock; edit site: simStep's B-move effect block, view/index-10.txt).
- Why: section 310 at b2f9833: with presentation off, nspecial still adds a ring, sspecial a streak, dspecial a shock (grounded) or vstreak (aerial): 4 effects.push calls in simStep.
- Change (4 blocks), all `view/index-10.txt`, simStep's "B-move effects" lines (each SEARCH is a piece of one line; keep the rest of the line):
  1. SEARCH `effects.push({ kind: 'ring', x: p.hand.x, y: p.hand.y, t: 0, dur: 14, color: SPECIAL_COLOR, r: p.heavy ? 55 : 40 });` -> REPLACE `emit('fx', 'ring', p.hand.x, p.hand.y, { dur: 14, color: SPECIAL_COLOR, r: p.heavy ? 55 : 40 });`
  2. SEARCH `effects.push({ kind: 'streak', x: p.x, y: p.y - 25, t: 0, dur: 8, color: SPECIAL_COLOR, dir: p.facing });` -> REPLACE `emit('fx', 'streak', p.x, p.y - 25, { dur: 8, color: SPECIAL_COLOR, dir: p.facing });`
  3. SEARCH `effects.push({ kind: 'shock', x: p.x, y: p.y + 40, t: 0, dur: 16, color: SPECIAL_COLOR, r: atk.shockR || 70 });` -> REPLACE `emit('fx', 'shock', p.x, p.y + 40, { dur: 16, color: SPECIAL_COLOR, r: atk.shockR || 70 });`
  4. SEARCH `effects.push({ kind: 'vstreak', x: p.x, y: p.y - 40, t: 0, dur: 6, color: SPECIAL_COLOR });` -> REPLACE `emit('fx', 'vstreak', p.x, p.y - 40, { dur: 6, color: SPECIAL_COLOR });`
- Pitfall: (a) the conditions in front of each call (`if (p.attackType === ...)`) stay as they are; (b) the 4th argument holds only the extra fields; (c) block 3's SEARCH ends in `r: atk.shockR || 70 });` (onLand's stomp line, item 163, ends in `r: shockR });`).
- Done when: section 310's `M4-DET-02c:` TODO line passes; sections 308 / 309 keep passing. G1, G2, G6.
165. M3-SAVE-01c (ASSIGNED Lucas, verify run bee53f1): player profiles in sm.profiles, the data layer (ROADMAP M3-SAVE-01, part c; spec run 4022b72; section 321). Lane when assigned: Lucas or Benjamin | After: none (edit sites: below writeSave, view/index-08.txt; importSave's end, view/index-08.txt; no open item touches them).
- Why: section 321 at 4022b72: `SAVE_KEYS.profiles` ('sm.profiles') exists, but nothing reads, checks or writes it except export / import. ROADMAP M3-SAVE-01: "sm.profiles (named tags: up to 10, each with bindings, touch layout, preferred fighter)"; done-when "recover from a corrupted key without losing other keys". Applying a profile on the character select screen waits for M3-UI-01; name tags in the HUD are M3-UI-10. Names: 1-8 characters A-Z, 0-9 and space, upper case (Melee name entry is upper-case letters; estimate, GDD deviations).
- Change (2 blocks):
  1. `view/index-08.txt`. SEARCH `function writeSave() { try { localStorage.setItem(SAVE_KEYS.save, JSON.stringify(saveData)); storageFull = false; } catch (e) { storageFull = true; } }` -> REPLACE with that line unchanged plus these lines:
     ```
     const PROFILE_MAX = 10;   // M3-SAVE-01c (exact): named player profiles kept in sm.profiles
     function sanitizeProfiles(raw) {   // M3-SAVE-01c (exact name): [{ name, fighter, bindings }], at most PROFILE_MAX, names unique
       const out = []; if (!Array.isArray(raw)) return out;
       for (const r of raw) {
         if (out.length >= PROFILE_MAX) break;
         const name = r && typeof r.name === 'string' ? r.name.trim().toUpperCase() : '';
         if (!/^[A-Z0-9 ]{1,8}$/.test(name) || out.some(o => o.name === name)) continue;
         out.push({ name, fighter: FIGHTER_KEYS.includes(r.fighter) ? r.fighter : 'stick', bindings: sanitizeSettings({ bindings: r.bindings }).bindings || {} });
       }
       return out;
     }
     let profiles = [];   // M3-SAVE-01c (exact name)
     try { profiles = sanitizeProfiles(JSON.parse(localStorage.getItem(SAVE_KEYS.profiles) || 'null')); } catch (e) {}
     function writeProfiles() { try { localStorage.setItem(SAVE_KEYS.profiles, JSON.stringify(profiles)); storageFull = false; } catch (e) { storageFull = true; } }   // M3-SAVE-01c (exact name)
     ```
  2. `view/index-08.txt`, the end of importSave (3 lines, 2 / 2 / 0 leading spaces; SEARCH all 3 together): SEARCH `  refreshMenu();` / `  return true;` / `}` -> REPLACE with these 4 lines: `  profiles = sanitizeProfiles(obj.profiles);   // M3-SAVE-01c`, `  refreshMenu();`, `  return true;`, `}`
- Pitfall: (a) the keys of each profile in the order name, fighter, bindings (section 321 compares JSON); (b) a name is trimmed and upper-cased BEFORE the length / character test, and a duplicate is checked after upper-casing ("ok" then "OK" keeps one); (c) the top-level `try` also catches a missing localStorage; (d) exportSave's local `profiles` variable stays as it is (it shadows the new one inside that function only).
- Done when: section 321's `M3-SAVE-01c:` TODO line passes; sections 250 / 255 / 258 / 260 (save keys, export / import, saveData) keep passing. G1, G2, G8.
166. M3-UI-08a (ASSIGNED Lucas, verify run 11bb796): a live pad tester on the KEYS screen (ROADMAP M3-UI-08, part a; spec run 4022b72; section 323). Lane when assigned: Lucas or Benjamin | After: none (edit sites: the KEYS markup, view/index-01.txt; above pollPadButtons and its `let start` line, view/index-11.txt; no open item touches them).
- Why: section 323 at 4022b72: nothing shows a pad's live state. ROADMAP M3-UI-08 (deps M1-INP-06, DONE): "every connected pad's buttons and axes live, with the current mapping applied (which game action each one does), the stick's raw ... positions". Part a = the read-out on the KEYS screen; deadzone / calibration controls and the keyboard tester are part b.
- Change (3 blocks):
  1. `view/index-01.txt`, the KEYS screen markup (2 spaces). SEARCH `  <div class="desc" id="c-warn"></div>` -> REPLACE with that line unchanged plus (2 spaces) `  <div class="desc" id="c-padtest"></div>`
  2. `view/index-12.txt`. SEARCH `function pollPadButtons() {` -> REPLACE with these lines, then the SEARCH line unchanged:
     ```
     function padTestText() {   // M3-UI-08a (exact name): per connected pad, the game action of each pressed button, the stick and the C-stick
       const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? Array.from(navigator.getGamepads() || []) : [], M = activePadMap(), out = [];
       pads.forEach((gp, i) => { if (!gp) return;
         const acts = [], ax = gp.axes || [], f = v => (+(v || 0)).toFixed(2);
         (gp.buttons || []).forEach((b, j) => { const v = b ? Math.max(b.value || 0, b.pressed ? 1 : 0) : 0; if (j === 6 || j === 7) { if (v > 0.3) acts.push('shield'); return; } if (v < 0.5) return; acts.push(PAD_BIND_ACTIONS.find(a => (M[a] || []).includes(j)) || 'b' + j); });
         out.push('Pad ' + (i + 1) + ': ' + (acts.length ? [...new Set(acts)].join(' ') : '-') + ' | stick ' + f(ax[0]) + ' ' + f(ax[1]) + ' | C ' + f(ax[2]) + ' ' + f(ax[3])); });
       return out.length ? out.join(' / ') : 'No pad';
     }
     ```
  3. `view/index-12.txt`, pollPadButtons (2 spaces). SEARCH `  let start = false;` -> REPLACE with that line unchanged plus (2 spaces) `  if (controlsOpen) { const el = document.getElementById('c-padtest'); if (el) el.textContent = padTestText(); }   // M3-UI-08a: the live pad tester while the KEYS screen is open`
- Pitfall: (a) buttons 6 / 7 (the analog triggers) count as "shield" past 0.3, every other button as pressed at 0.5; (b) the action names come from activePadMap() so a rebind (settings.bindings.pad) shows; (c) `.toFixed(2)` of the raw axis (no deadzone here: the raw value is the point of a tester); (d) the G3 check: c-padtest is a one-line `desc` under c-warn, so the KEYS screen still fits 667x375.
- Done when: section 323's `M3-UI-08a:` TODO line passes ("Pad 1: attack special shield | stick 0.50 -0.25 | C 0.00 0.00"; "No pad"; written to c-padtest by pollPadButtons with the KEYS screen open; markup order); the M1-INP-02e / M3-A11Y-04d KEYS-screen sections keep passing. G1, G2, G3, G4.
167. [ASSIGNED Lucas, spec run f740146] M2-MECH-03a: an aerial's landing hitbox, `landingHit` (ROADMAP M2-MECH-03, part a; spec run 4022b72; section 322). Lane when assigned: Lucas or Benjamin | After: none (edit sites: onLand's aerial lag branch, view/index-08.txt: the `const stomp` line and the stomp fx line; no open item touches them).
- Why: section 322 at 4022b72: no move can hit on landing. ROADMAP M1-ATK-14 -> M2-MECH-03 (Melee: Peach's dair, Ice Climbers' dair; Puff and Mimic need it): "per aerial `landingHit: { dmg, bkb, kbg, angle, r }` active on the first landing-lag frame"; done-when "landing during the aerial triggers the hitbox once". Data-driven like M2-MECH-02 (reflect / absorb): no move gets one yet; the test adds it to dair. The hit happens only when the landing has landing lag (not an autocancelled landing: Melee plays the landing hit as part of the landing-lag animation; estimate, GDD deviations).
- Change (2 blocks), both `view/index-08.txt`, onLand's aerial lag branch (4 spaces):
  1. SEARCH `    const stomp = p.attackType === 'dspecial', shockR = stomp ? (atkData(p).shockR || 70) : 70;   // read before startAction clears attackType` -> REPLACE with that line unchanged plus `    const LH = attacks[p.attackType] && attacks[p.attackType].landingHit;   // M2-MECH-03a (exact field name): the aerial's landing hitbox, read before startAction clears attackType`
  2. SEARCH `    if (stomp) emit('fx', 'shock', p.x, p.y + 40, { dur: 16, color: SPECIAL_COLOR, r: shockR });` -> REPLACE with that line unchanged plus `    if (LH) players.forEach(op => { if (op !== p && op.stocks > 0 && !isIntangible(op) && !(op.action && op.action.type === 'grabbed') && circleHitsCapsule(p.x, p.y + 30, LH.r, hurtCapsule(op))) queueHit(p, op, LH.dmg, LH.bkb, LH.angle, LH.kbg); });   // M2-MECH-03a: one hit on landing, applied in this update's hit pass`
- Pitfall: (a) read LH before `startAction(p, 'landing', ...)` (it clears attackType), use it after; (b) queueHit, never applyHit directly (owner decision 32a: every hit of an update lands in the hit pass); (c) the circle is centred 30 below the body centre (the feet are at y + 40); (d) nothing in `attacks` gets a landingHit in this item.
- Done when: section 322's `M2-MECH-03a:` TODO line passes (with dair.landingHit: exactly 1 hit of about 7 % on P2 45 away, landing lag 26; without: no hit). G1, G2, G6.
168. M2-ITM-00b (ASSIGNED Benjamin, spec run c7e0e2c; anchors once at c7e0e2c): pick up a ground item with A; a held item follows its holder; a KO loses it (ROADMAP M2-ITM-00, part b; spec run 4022b72; section 316). Lane when assigned: the lane that did item 106 | After: M2-ITM-00a (blocks 1-2 quote item 106's new lines; edit sites: item 106's code, view/index-05.txt; controlPlayer's attack-press comment, view/index-06.txt; simStep's `koEffects(p);` line, view/index-10.txt).
- Why: section 316 at 4022b72: items cannot be picked up. ROADMAP M2-ITM-00: "Pickup: A near an item while grounded ... Holding: the item is drawn in the hand." Melee picks up instead of attacking when A is pressed beside an item. Estimates (GDD deviations "Items: system"): reach 36 from the feet, no pickup animation yet (the item art items give poses), a hit keeps the item, a KO loses it.
- Change (4 blocks):
  1. `view/index-05.txt`, item 106's constants. SEARCH `const ITEM_MAX = 4, ITEM_GRAV = 0.35, ITEM_FALL = 7;` (the start of its line) -> REPLACE with these 2 lines, then the SEARCH text unchanged (keep the rest of its line):
     `const ITEM_PICK_R = 36;   // M2-ITM-00b (exact): pickup reach from the feet (estimate)`
     `function heldItem(p) { return items.find(it => it.holder === p.id) || null; }   // M2-ITM-00b (exact name): the item p holds, else null`
  2. `view/index-05.txt`, item 106's stepItems (4 spaces; the whole line). SEARCH `    if (it.holder >= 0) return true;   // a held item (M2-ITM-00b)` -> REPLACE `    if (it.holder >= 0) { const h = players[it.holder]; it.x = h.x + h.facing * 14; it.y = h.y - 4; return true; }   // M2-ITM-00b: a held item sits in front of its holder`
  3. `view/index-06.txt`, controlPlayer (2 spaces). SEARCH `  // Attack / special press: start deciding light vs heavy. Cancels jumpsquat (up-tilt/up-smash/up-B` -> REPLACE with this new line, then the SEARCH line unchanged:
     `  if (inp.attackPressed && p.onGround && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && !heldItem(p)) { const it = items.find(o => o.holder < 0 && o.state === 'ground' && Math.abs(o.x - p.x) < ITEM_PICK_R && Math.abs(o.y - (p.y + 40)) < 30); if (it) { it.holder = p.id; it.state = 'held'; it.timer = 0; it.vx = 0; it.vy = 0; return; } }   // M2-ITM-00b: A beside a ground item picks it up instead of attacking`
  4. `view/index-11.txt`, simStep's blast-zone check (6 spaces; the whole line). SEARCH `      koEffects(p);` -> REPLACE `      koEffects(p); items = items.filter(it => it.holder !== p.id);   // M2-ITM-00b: a KO loses the held item`
- Pitfall: (a) `return` right after taking the item, so the same A press starts no attack; (b) only items in state 'ground' (a falling one is caught by part d's rule only when thrown); (c) block 3 goes above the comment line, below the slide block; (d) the item's place is set in stepItems (after the players step), never in render.
- Done when: section 316's `M2-ITM-00b:` TODO line passes; section 313 keeps passing. G1, G2, G6. Phone (G3): the touch A button gives attackPressed, so pickup works on touch with no new control.
169. [ASSIGNED Benjamin, verify run e3212a1] M2-ITM-00c: throw the held item with A (4 directions; smash = hard); it flies as a projectile and lands back as an item (ROADMAP M2-ITM-00, part c; spec run 4022b72; section 317). Lane when assigned: the lane that did item 168 | After: M2-ITM-00b (quotes items 106 / 168's lines; edit sites: projGround and item 106 / 168's code, view/index-05.txt; controlPlayer's attack-press comment, view/index-06.txt).
- Why: section 317 at 4022b72: no throw. ROADMAP M2-ITM-00: "Throwing: Z or a smash input throws it in 4 directions (soft or hard by the smash vs tilt input). A thrown item is a projectile (M2-ENG-03)". Melee throws a held item with A plus a direction (a smash input = hard). Z keeps its grab / Z-air meaning for now (it is handled earlier in controlPlayer). Speeds are estimates (GDD deviations "Items: system"). A thrown item is a projectile so the M2-ENG-03 rules (shields, clank, reflect, absorb, powershield) apply with no new code; a miss that comes to rest becomes an item again.
- Change (4 blocks):
  1. `view/index-05.txt`, projGround (a piece of one line). SEARCH `if (q.ground === 'stop') { q.vx = 0; q.vy = 0; }` -> REPLACE `if (q.ground === 'stop') { q.vx = 0; q.vy = 0; q.rest = true; }`
  2. `view/index-05.txt`, item 168's line. SEARCH `function heldItem(p) { return items.find(it => it.holder === p.id) || null; }` (the start of its line) -> REPLACE with these lines, then the SEARCH text unchanged (keep the rest of its line):
     ```
     const ITEM_THROW = { fwd: [[5, -2], [10, -1.5]], up: [[0, -8], [0, -13]], down: [[0, 6], [0, 10]] };   // M2-ITM-00c (exact): [vx, vy] of a soft / hard throw, vx x facing (estimate, GDD deviations)
     function throwItem(p, inp) {   // M2-ITM-00c (exact name): the held item leaves as a projectile; smash input = hard; back = turn, then throw forward
       const it = heldItem(p); if (!it) return; const T = ITEM_TYPES[it.type];
       if (!inp.up && !inp.down && inp.move && Math.sign(inp.move) === -p.facing) p.facing = -p.facing;
       const v = ITEM_THROW[inp.up ? 'up' : inp.down ? 'down' : 'fwd'][inp.smashFlick ? 1 : 0];
       items = items.filter(o => o !== it);
       const q = spawnProjectile(p, { x: it.x, y: it.y, vx: v[0] * p.facing, vy: v[1], g: ITEM_GRAV, life: 600, r: T.r, dmg: T.dmg, bkb: T.bkb, kbg: T.kbg, angle: 361, ground: 'stop' }); if (q) q.item = it.type;
     }
     ```
  3. `view/index-05.txt`, item 106's stepItems (2 spaces). SEARCH `  const every = ITEM_FREQ[settings.items] || 0;` -> REPLACE with this new line, then the SEARCH line unchanged:
     `  projectiles = projectiles.filter(q => { if (!q.item || !q.rest) return true; const it = spawnItem(q.item, q.x, q.y); if (it) it.state = 'ground'; return false; });   // M2-ITM-00c: a thrown item that came to rest is an item again (same update, before the hit pass)`
  4. `view/index-06.txt`, controlPlayer (2 spaces). SEARCH `  // Attack / special press: start deciding light vs heavy. Cancels jumpsquat (up-tilt/up-smash/up-B` -> REPLACE with this new line, then the SEARCH line unchanged:
     `  if (inp.attackPressed && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && heldItem(p)) { throwItem(p, inp); return; }   // M2-ITM-00c: A while holding an item throws it (ground or air)`
- Pitfall: (a) block 4's line goes directly above the comment, i.e. below item 168's pickup line (the pickup needs empty hands, the throw needs an item: they never both fire); (b) `q.item` is the item TYPE name (a string), set after spawnProjectile returns (null when PROJ_MAX are live: the item is then lost); (c) back throw: turn first, then the forward numbers; (d) the 'stop' projectile keeps riding a moving platform (M2-ENG-03g) until stepItems converts it, which happens in the update it stops.
- Done when: section 317's `M2-ITM-00c:` TODO line passes; sections 297 / 303 / 304 / 306 (projectiles) and 313 / 316 keep passing. G1, G2, G6.
170. [DONE 08563ff, verified spec run cd67605] M2-ITM-00d: catch another player's thrown item with A (ROADMAP M2-ITM-00, part d; spec run 4022b72; section 318). Lane when assigned: the lane that did item 169 | After: M2-ITM-00c (catches the item projectiles of item 169; edit sites: item 168's ITEM_PICK_R line, view/index-05.txt; controlPlayer's attack-press comment, view/index-06.txt).
- Why: section 318 at 4022b72: a thrown item always hits. ROADMAP M2-ITM-00: "Item catching: A or Z at the right time catches a thrown item." Here A (Z stays grab, see item 169), with a 40-unit reach around the upper body (estimate, GDD deviations "Items: system").
- Change (2 blocks):
  1. `view/index-05.txt`, item 168's line. SEARCH `const ITEM_PICK_R = 36;` (the start of its line) -> REPLACE with this line, then the SEARCH text unchanged (keep the rest of its line): `const ITEM_CATCH_R = 40;   // M2-ITM-00d (exact): catch reach around (x, y - 10) (estimate)`
  2. `view/index-06.txt`, controlPlayer (2 spaces). SEARCH `  // Attack / special press: start deciding light vs heavy. Cancels jumpsquat (up-tilt/up-smash/up-B` -> REPLACE with this new line, then the SEARCH line unchanged:
     `  if (inp.attackPressed && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && !heldItem(p)) { const q = projectiles.find(o => o.item && o.owner !== p.id && Math.hypot(o.x - p.x, o.y - (p.y - 10)) < ITEM_CATCH_R); if (q) { projectiles = projectiles.filter(o => o !== q); const it = spawnItem(q.item, p.x, p.y); if (it) { it.holder = p.id; it.state = 'held'; } return; } }   // M2-ITM-00d: A catches another player's thrown item`
- Pitfall: (a) only projectiles with `q.item` and another owner; (b) `return` after a catch so A starts no attack; (c) block 2 goes directly above the comment (below items 168 / 169's lines).
- Done when: section 318's `M2-ITM-00d:` TODO line passes; sections 313 / 316 / 317 keep passing. G1, G2, G6.
171. [ASSIGNED Benjamin, spec run f740146, After: M2-ITM-00d] M2-ITM-00e: a free item despawns after 20 s, blinking for its last 3 s (ROADMAP M2-ITM-00, part e; spec run 4022b72; section 319). Lane when assigned: any lane, after item 106 | After: M2-ITM-00a (quotes item 106's lines; edit sites: item 106's stepItems return line and render line, view/index-05.txt / view/index-11.txt).
- Why: section 319 at 4022b72: items never go away. ROADMAP M2-ITM-00: "Items despawn after 20 s on the ground (blinking for the last 3 s)." The timer counts while the item is free (item 106 counts `timer` for free items only; a pickup resets it).
- Change (3 blocks):
  1. `view/index-05.txt`, item 106's constants. SEARCH `const ITEM_MAX = 4, ITEM_GRAV = 0.35, ITEM_FALL = 7;` (the start of its line) -> REPLACE with this line, then the SEARCH text unchanged (keep the rest of its line): `const ITEM_LIFE = 1200, ITEM_BLINK = 180;   // M2-ITM-00e (exact): a free item lasts 20 s and blinks for its last 3 s (ROADMAP M2-ITM-00)`
  2. `view/index-05.txt`, item 106's stepItems (4 spaces; the whole line). SEARCH `    return it.y < bz.bottom;` -> REPLACE `    return it.y < bz.bottom && it.timer < ITEM_LIFE;   // M2-ITM-00e: despawn`
  3. `view/index-12.txt`, item 106's render line (a piece of it). SEARCH `  items.forEach(it => { ctx.fillStyle = '#e8c84a';` -> REPLACE `  items.forEach(it => { if (it.holder < 0 && it.timer > ITEM_LIFE - ITEM_BLINK && Math.floor(it.timer / 4) % 2) return; ctx.fillStyle = '#e8c84a';` (keep the rest of the line).
- Pitfall: (a) if item 168 has landed, block 1's SEARCH line is the third of the item constants (items 168 / 170 insert their lines above it): SEARCH stays the same text; (b) blinking is drawing only: never skip the item in the sim.
- Done when: section 319's `M2-ITM-00e:` TODO line passes; section 313 keeps passing. G1, G2.
172. [DONE 5bdd0df, verified verify run 6ee4f9e] M2-ITM-00f: an "Items" button on the title (ROADMAP M2-ITM-00, part f; spec run 4022b72; section 320). Lane when assigned: any lane, after item 106 | After: M2-ITM-00a (reads ITEM_FREQ; edit sites: the title Stage row, view/index-01.txt; refreshMenu, MENU_ITEMS.menu and the m-hazards bindTap, view/index-12.txt; no open item touches them).
- Why: section 320 at 4022b72: settings.items cannot be set in the game. Owner decision 10: items toggleable with a frequency setting (the per-item grid is M2-ITM-01, after M3-UI-01). The button follows m-hazards (item 95).
- Change (4 blocks):
  1. `view/index-01.txt` (a piece of the Stage row). SEARCH `<button id="m-stage"></button><button id="m-hazards"></button></div>` -> REPLACE `<button id="m-stage"></button><button id="m-hazards"></button><button id="m-items"></button></div>`
  2. `view/index-13.txt`, refreshMenu (2 spaces). SEARCH `  $('m-hazards').textContent = 'Hazards: ' + (settings.hazards ? 'On' : 'Off');   // M2-STG-03c` -> REPLACE with that line unchanged plus (2 spaces) `  $('m-items').textContent = 'Items: ' + ({ off: 'Off', verylow: 'Very low', low: 'Low', medium: 'Medium', high: 'High', veryhigh: 'Very high' }[settings.items] || 'Off');   // M2-ITM-00f`
  3. `view/index-13.txt`, MENU_ITEMS (a piece of the `menu:` line). SEARCH `'m-stage', 'm-hazards', 'm-blood'` -> REPLACE `'m-stage', 'm-hazards', 'm-items', 'm-blood'`
  4. `view/index-13.txt`. SEARCH `bindTap('m-hazards', () => { settings.hazards = !settings.hazards; });   // M2-STG-03c (bindTap refreshes the menu and saves)` -> REPLACE with that line unchanged plus `bindTap('m-items', () => { settings.items = cycle(Object.keys(ITEM_FREQ), settings.items || 'off'); });   // M2-ITM-00f`
- Pitfall: (a) absent settings.items counts as 'off', so the first tap gives 'verylow'; (b) the Stage row now holds 3 buttons: if it no longer fits 667 wide, the row may wrap (`flex-wrap: wrap` on that row only), never a smaller font (G3).
- Done when: section 320's `M2-ITM-00f:` TODO line passes; section 296 (m-hazards) keeps passing. G1, G3, G4, G8.
173. [DONE 1e91ce7, verified spec run 0adb5f6] M2-STG-08b: surfaceY(s, x) for everything that lands on a surface (ROADMAP M2-STG-08, part b; spec run 4022b72; section 324). Lane when assigned: the lane that did item 107 | After: M2-STG-08a, M2-ITM-00a (block 2 quotes item 107's line, block 4 item 106's line; edit sites: below item 107's SLOPE_SNAP line, view/index-01.txt; projGround, view/index-05.txt; item 106's stepItems landing line, view/index-05.txt; item 107's `const top` line, view/index-10.txt).
- Why: section 324 at 4022b72: after item 107 only players follow a slope; a 'stop' projectile and an item rest at the platform's left-end height (plat.y), above or inside the slope. One helper keeps every lander on the same surface.
- Change (4 blocks):
  1. `view/index-01.txt`. SEARCH item 107's line `const SLOPE_SNAP = 8;` (the start of its line) -> REPLACE with this line, then the SEARCH text unchanged (keep the rest of its line): `function surfaceY(s, x) { return s.slope ? s.y + Math.max(0, Math.min(s.w, x - s.x)) * s.slope : s.y; }   // M2-STG-08b (exact name): a surface's height at x (flat: s.y)`
  2. `view/index-11.txt`, item 107's line (a piece of it). SEARCH `const top = plat.slope ? plat.y + Math.max(0, Math.min(plat.w, p.x - plat.x)) * plat.slope : plat.y, top0 = plat.slope ? plat.y + Math.max(0, Math.min(plat.w, p.prevX - plat.x)) * plat.slope : plat.y;` -> REPLACE `const top = surfaceY(plat, p.x), top0 = surfaceY(plat, p.prevX);` (keep the comment).
  3. `view/index-05.txt`, projGround (4 spaces; 2 lines, SEARCH each separately):
     (a) SEARCH `    const above = py + q.r <= s.y && q.y + q.r > s.y;   // crossed the top surface this update` -> REPLACE `    const sy = surfaceY(s, q.x), above = py + q.r <= sy && q.y + q.r > sy;   // crossed the top surface this update (M2-STG-08b: at x)`
     (b) SEARCH `    q.y = s.y - q.r; if (q.ground === 'stop')` -> REPLACE `    q.y = sy - q.r; if (q.ground === 'stop')` (keep the rest of the line).
  4. `view/index-05.txt`, item 106's stepItems landing line (a piece of it). SEARCH `py + r <= s.y + 0.01 && it.y + r >= s.y) { it.y = s.y - r;` -> REPLACE `py + r <= surfaceY(s, it.x) + 0.01 && it.y + r >= surfaceY(s, it.x)) { it.y = surfaceY(s, it.x) - r;`
- Pitfall: (a) projGround's main-body side / underside line (`q.y + q.r > s.y && q.y - q.r < s.y + s.depth`) keeps s.y: the main body is flat; (b) surfaceY is a function declaration, so getPlatforms may run before it at load without harm; (c) block 3's two SEARCH texts are separate blocks.
- Done when: section 324's `M2-STG-08b:` TODO line passes; sections 297-306 (projectiles), 313 (items) and 314 (slopes) keep passing. G1, G2, G6.
174. M4-DET-02f (ASSIGNED Benjamin, verify run 11bb796): the HUD percent roll-up, the HUD shake and the blood are presentation (ROADMAP M4-DET-02, part f; spec run 4022b72; section 315). Lane when assigned: Benjamin | After: M4-DET-02e (block 5 quotes item 105's aging line; edit sites: simStep's roll-up line and the updateBlood / hudShake lines, view/index-10.txt; applyHit's hudShake line, view/index-05.txt; the pummel line, view/index-07.txt; presentEvents, view/index-09.txt).
- Why: section 315 at 4022b72: with presentation off an fsmash hit still sets the victim's `hudShake` 10 and rolls `hpShown` up, and a blood drop still falls: simStep rolls hpShown, counts hudShake down and calls updateBlood(); applyHit and the pummel write hudShake. After this part simStep touches no presentation state (M4-DET-02 "Presentation reads world, never writes it"; the snapshot part g can then copy sim state only). Guard in the same test: a 3000-update CPU fuzz ends in the same state with presentation on and off (true today; it must stay true).
- Change (6 blocks):
  1. `view/index-11.txt`, simStep (2 spaces; the whole line). SEARCH `  players.forEach(q => { const s0 = q.hpShown || 0; if (q.hp <= s0) { q.hpShown = q.hp; q.hpTarget = q.hp; } else { if (q.hpTarget !== q.hp) { q.hpRoll = (q.hp - s0) / 6; q.hpTarget = q.hp; } q.hpShown = Math.min(q.hp, s0 + q.hpRoll); } });` -> REPLACE `  emit('hud');   // M4-DET-02f: presentEvents rolls the HUD percent up`
  2. `view/index-11.txt`, simStep (2 lines, 2 spaces each; SEARCH both together): SEARCH `  updateBlood();` / `  players.forEach(q => { if (q.hudShake > 0) q.hudShake--; });` -> REPLACE with the single line `  // M4-DET-02f: blood and the HUD shake are stepped in presentEvents' aging`
  3. `view/index-05.txt`, applyHit (2 spaces). SEARCH `  victim.hudShake = 10;` -> REPLACE `  emit('hudshake', victim.id, 10);   // M4-DET-02f`
  4. `view/index-07.txt`, stepAction's pummel line (a piece of it). SEARCH `v.hudShake = 6;` -> REPLACE `emit('hudshake', v.id, 6);`
  5. `view/index-10.txt`, presentEvents, item 105's aging line (a piece of it). SEARCH `if (screenFlash > 0) screenFlash--; if (impactT > 0) impactT--; }` -> REPLACE `if (screenFlash > 0) screenFlash--; if (impactT > 0) impactT--; updateBlood(); players.forEach(q => { if (q.hudShake > 0) q.hudShake--; }); }`
  6. `view/index-10.txt`, presentEvents (4 spaces). SEARCH `    else if (type === 'shake') shake = Math.max(shake, args[0]);   // M4-DET-02a` -> REPLACE with that line unchanged plus these 2 lines (4 spaces each):
     `    else if (type === 'hudshake') players[args[0]].hudShake = args[1];   // M4-DET-02f`
     `    else if (type === 'hud') players.forEach(q => { const s0 = q.hpShown || 0; if (q.hp <= s0) { q.hpShown = q.hp; q.hpTarget = q.hp; } else { if (q.hpTarget !== q.hp) { q.hpRoll = (q.hp - s0) / 6; q.hpTarget = q.hp; } q.hpShown = Math.min(q.hp, s0 + q.hpRoll); } });   // M4-DET-02f: the HUD percent roll-up`
- Pitfall: (a) the roll-up body moves unchanged (block 1 and block 6's 2nd line); emit('hud') stays where the line was, so the roll-up runs on the same updates as today (also during slow motion's skipped updates); (b) the pummel line also sets hitstop / hp: change only the `v.hudShake = 6;` piece; (c) `updateBlood()` itself stays where it is (it is a presentation function already).
- Done when: section 315's `M4-DET-02f:` TODO line passes (off: no hudShake, no hpShown, the drop stays; on: hudShake 10, hpShown rolls to the percent, the drop falls; the three functions clean; fuzz on = off); sections 25 / 240 / 308-312 keep passing. G1, G2, G6.
176. [ASSIGNED Benjamin, verify run 6ee4f9e, After: none] M2-ITM-00g: a resting item rides a moving platform (ROADMAP M2-ITM-00, part g; spec run c7e0e2c; section 327; seam finding). Lane when assigned: any lane | After: none (edit site: stepPlatforms' M2-ENG-03g line, view/index-10.txt; no open item touches it).
- Why: section 327 at c7e0e2c: stepPlatforms moves grounded players and resting 'stop' projectiles (M2-ENG-03g) with their platform but not items. A capsule on Fountain Steps' left platform falls through it when the platform rises (it ends up to 130 below the platform top) and one on Crane Yard's girder is left behind (its offset along the girder drifts by 230). Melee items ride moving platforms (Randall, Pokémon Stadium's moving parts).
- Change (1 block): `view/index-10.txt`, stepPlatforms (4 spaces; the whole line). SEARCH `    projectiles.forEach(o => { if (o.ground === 'stop' && o.vx === 0 && Math.abs(o.y + o.r - (q.y - dy)) < 1e-6 && o.x + o.r > q.x - dx && o.x - o.r < q.x - dx + q.w) { o.x += dx; o.y += dy; } });   // M2-ENG-03g: a resting 'stop' projectile rides it` -> REPLACE with that line unchanged plus (4 spaces):
  `    items.forEach(o => { const r = ITEM_TYPES[o.type].r; if (o.holder < 0 && o.state === 'ground' && Math.abs(o.y + r - (q.y - dy)) < 1e-6 && o.x > q.x - dx && o.x < q.x - dx + q.w) { o.x += dx; o.y += dy; } });   // M2-ITM-00g: a resting item rides it`
- Pitfall: (a) `q.y - dy` / `q.x - dx` are the platform's place BEFORE this update's move (q was already moved two lines up), exactly as the projectile line does; (b) only free items in state 'ground' (a held item follows its holder, item 168); (c) the item's centre x is tested (stepItems lands an item by its centre: `it.x > s.x && it.x < s.x + s.w`), not x +- r; (d) change nothing in stepItems: after the carry it lands the item on the moved top by itself.
- Done when: section 327's `M2-ITM-00g:` TODO line passes (Fountain Steps 700 updates and Crane Yard 500 updates: on the top within 0.01 at a constant offset from the landing update); sections 277 (moving platforms), 292 (Fountain Steps), 300 (Randall), 302 (Crane Yard), 306 (M2-ENG-03g) and 313 keep passing. G1, G2, G6.
177. [ASSIGNED Benjamin, spec run cd67605, After: M2-ITM-00e] M2-ITM-00h: the item schedule survives skipped sim updates (ROADMAP M2-ITM-00, part h; spec run c7e0e2c; section 328; seam finding). Lane when assigned: any lane | After: none (edit sites: the `let items` line and stepItems' spawn line, view/index-05.txt; restartMatch's first line, view/index-12.txt; item 169 inserts a line ABOVE `const every`, a different line).
- Why: section 328 at c7e0e2c: simStep counts `matchFrames++` and then returns early on alternate updates of the KO slow motion (and in training slow speed), so stepItems does not run on those values of matchFrames; it spawns only when `matchFrames % every === 0`, so a spawn due on a skipped value is lost: with Items "veryhigh" (every 300) a KO at update 297 or 299 gives no capsule until 600. Melee's item timer keeps counting through the KO slow-down.
- Change (3 blocks):
  1. `view/index-05.txt` (a piece of the line). SEARCH `let items = [], itemRng = mulberry32(3);` -> REPLACE `let items = [], itemRng = mulberry32(3), itemLastF = 0;` (keep the rest of the line, the comment included).
  2. `view/index-05.txt`, stepItems (2 spaces; the start of the spawn line). SEARCH `  if (every && matchFrames % every === 0 && items.length < ITEM_MAX) {` -> REPLACE with these 2 pieces, the second continuing with the rest of the original line unchanged:
     `  const due = every > 0 && matchFrames - itemLastF >= every; if (due) itemLastF = matchFrames;   // M2-ITM-00h (exact name itemLastF): a spawn due on a skipped update comes on the next one`
     `  if (due && items.length < ITEM_MAX) {`
  3. `view/index-12.txt`, restartMatch (a piece of its first line). SEARCH `items = []; itemRng = mulberry32(3);` -> REPLACE `items = []; itemRng = mulberry32(3); itemLastF = 0;` (keep the rest of the line).
- Pitfall: (a) `itemLastF` moves on every due update, also when ITEM_MAX items are out (as today: that spawn is skipped, the next is `every` later); (b) the first spawn stays at update 300 at veryhigh (section 313 checks it); (c) keep itemRng's 3 draws per spawn in the same order (platform, type, x).
- Done when: section 328's `M2-ITM-00h:` TODO line passes (first capsule at 300 without a KO, by 330 with a KO at 297 / 298 / 299); section 313 keeps passing. G1, G2, G6.
178. [ASSIGNED Lucas, spec run f740146] M4-DET-02g: a seeded stream's whole state is one readable number, `r.s` (ROADMAP M4-DET-02, part g; spec run c7e0e2c; section 329). Lane when assigned: any lane | After: none (edit site: the mulberry32 line, view/index-09.txt; no open item touches it).
- Why: section 329 at c7e0e2c: `mulberry32` keeps its state in a closure variable, so nothing can save or restore `cpuRng` / `itemRng`; the snapshot of M4-DET-03 (rollback, replays, training savestates) needs every sim stream as plain data. Harper's draft (rejected by CI: invented anchors) proposed the same idea.
- Change (1 block): `view/index-09.txt` (the whole line). SEARCH `function mulberry32(a) { return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }   // M4-DET-01a (exact name): small seeded PRNG, values in [0, 1)` -> REPLACE
  `function mulberry32(a) { const r = () => { r.s = (r.s + 0x6D2B79F5) >>> 0; let t = r.s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r.s = a >>> 0; return r; }   // M4-DET-01a (exact name): small seeded PRNG, values in [0, 1); M4-DET-02g (exact field): the stream's whole state is r.s, a uint32 a snapshot can save and set back`
- Pitfall: (a) the arithmetic is unchanged, only the variable moves from the closure to `r.s`: the draws must stay bit-identical (section 329's golden values; sections 313 and the CPU tests compare runs); (b) every caller keeps calling `cpuRng[i]()` / `itemRng()`: change no call site.
- Done when: section 329's `M4-DET-02g:` TODO line passes (golden draws, r.s replays, itemRng.s 3 and numeric cpuRng s after restartMatch). G1, G2, G6.
179. [ASSIGNED Lucas, spec run cd67605] M3-UI-08b: a pad stick deadzone setting, `settings.padDeadzone`, and its KEYS button (ROADMAP M3-UI-08, part b; spec run c7e0e2c; section 330). Lane when assigned: any lane | After: none (edit sites: sanitizeSettings' touchDeadzone line, view/index-08.txt; sampleP1Input's `const dz` line and refreshControls' c-quality line, view/index-06.txt; the KEYS c-autoLC row, view/index-01.txt; bindTap('c-quality') and MENU_ITEMS.controls, view/index-13.txt; item 166 inserts its line after c-warn and above pollPadButtons: other lines).
- Why: section 330 at c7e0e2c: the pad stick deadzone is the constant `STICK.deadzone` 0.15; a worn stick that rests at 0.18 walks by itself and there is no way to change it. ROADMAP M3-UI-08: "deadzone and calibration controls". Values 10-30 % in 5 % steps (estimate, GDD deviations; Melee itself reads stick values under 0.2875 as 0).
- Change (6 blocks):
  1. `view/index-08.txt`, sanitizeSettings (2 spaces). SEARCH `  if (typeof raw.touchDeadzone === 'number' && raw.touchDeadzone >= 0 && raw.touchDeadzone <= 0.4) out.touchDeadzone = raw.touchDeadzone;` -> REPLACE with that line unchanged plus (2 spaces) `  if (typeof raw.padDeadzone === 'number' && raw.padDeadzone >= 0.05 && raw.padDeadzone <= 0.4) out.padDeadzone = Math.round(raw.padDeadzone * 100) / 100;   // M3-UI-08b (exact name; absent = STICK.deadzone)`
  2. `view/index-06.txt`, sampleP1Input (6 spaces). SEARCH `      const dz = STICK.deadzone;` -> REPLACE `      const dz = settings.padDeadzone ?? STICK.deadzone;   // M3-UI-08b`
  3. `view/index-01.txt` (a piece of the KEYS row). SEARCH `<button id="c-autoLC"></button></div>` -> REPLACE `<button id="c-autoLC"></button><button id="c-paddz" style="min-width:0"></button></div>`
  4. `view/index-06.txt`, refreshControls (2 spaces). SEARCH `  $('c-quality').textContent = 'Quality: ' + ` (the start of its line) -> REPLACE with this new line, then the SEARCH text unchanged (keep the rest of its line): `  $('c-paddz').textContent = 'Deadzone: ' + Math.round((settings.padDeadzone ?? STICK.deadzone) * 100) + '%';   // M3-UI-08b`
  5. `view/index-13.txt`. SEARCH `bindTap('c-quality', () => { settings.quality = cycle(['high', 'low', 'auto'], settings.quality); resize(); refreshControls(); });   // M3-ART-04b` -> REPLACE with that line unchanged plus `bindTap('c-paddz', () => { settings.padDeadzone = cycle([0.1, 0.15, 0.2, 0.25, 0.3], settings.padDeadzone ?? STICK.deadzone); refreshControls(); });   // M3-UI-08b`
  6. `view/index-13.txt`, MENU_ITEMS (a piece of the `controls:` line). SEARCH `'c-autoLC', 'c-save'` -> REPLACE `'c-autoLC', 'c-paddz', 'c-save'`
- Pitfall: (a) `??`, not `||` (no 0 is allowed, but keep the same form everywhere); (b) only the pad stick uses it: touch keeps `settings.touchDeadzone`; (c) the button joins the c-shieldT / c-chargeT / c-autoLC row with `min-width:0` so the KEYS screen still fits 667x375 (G3); (d) bindTap already saves the settings and refreshes the menu; the handler calls refreshControls() like c-quality.
- Done when: section 330's `M3-UI-08b:` TODO line passes (0.18 stick: 0.18 at the default, 0 at 0.2; sanitize 0.2 / 0.33 kept, 0.5 / "x" / 0.01 dropped; labels 15, 20, 25, 30, 10, 15 %; MENU_ITEMS and markup order). G1, G3 (tools/browser-check.js: KEYS buttons inside 844x390 and 667x375), G4 (MENU_ITEMS), G8.
181. [ASSIGNED Lucas, verify run a16d0fb, After: none; line numbers re-checked at 0adb5f6] M2-ENG-01c: the fighter data moves into src/data/fighters.js (ROADMAP M2-ENG-01, part c; spec run f740146; section 332). Lane when assigned: any lane | After: none (edit sites: the `<script type="module">` line and the FIGHTERS lines, view/index-01.txt; it only adds an import under the script line, as 180 / 182-184 do).
- Why: section 332 at f740146: FIGHTERS is in index.html. Split plan step 2 as item 180. FIGHTERS is pure data (no names from the game) and is never reassigned.
- Change (3 blocks; `FILE: src/data/fighters.js` before block 1, `FILE: index.html` before block 2):
  1. (new file src/data/fighters.js) empty SEARCH. REPLACE = the 21 whole lines of view/index-01.txt from `// Fighters: per-player physics + look. Stick is the original tuning.` down to the `};` line directly above `const FIGHTER_KEYS = Object.keys(FIGHTERS);` (lines 173-193 at 0adb5f6), copied exactly, with `export ` added in front of `const FIGHTERS = {` only.
  2. view/index-01.txt. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { FIGHTERS } from './src/data/fighters.js';` (if item 180's import is already there it stays, now one line lower).
  3. view/index-01.txt. SEARCH the same 21 whole lines (without `export `) -> REPLACE `// M2-ENG-01c: the fighter data (FIGHTERS) lives in src/data/fighters.js`
- Pitfall: (a) copy all 21 lines exactly, the comment lines inside the table too (the hash covers the data); (b) `FIGHTER_KEYS` and `setFighter` stay in index.html; (c) no comment after the import.
- Done when: section 332's `M2-ENG-01c:` TODO line passes (bundled, `export const FIGHTERS = `, imported, not declared in index.html, hash a06807bbfbd4e4ef, 600-update CPU match finite); the golden frame data (section 75) and the KO table (section 19) unchanged. G1, G2; reviewer browser check (G3).
182. [DONE c59f47b, verified spec run 03011ce] M2-ENG-01d: the attack table moves into src/data/attacks.js (ROADMAP M2-ENG-01, part d; spec run f740146; section 333). Lane when assigned: any lane | After: none (edit sites: the `<script type="module">` line and the attacks lines, view/index-02.txt).
- Why: section 333 at f740146: `attacks` is in index.html. Pure data; the game only assigns properties of it (`attacks[t].hitboxes = HITBOXES[t]` at load, tests add fields), never `attacks = `.
- Change (3 blocks; `FILE: src/data/attacks.js` before block 1, `FILE: index.html` before block 2):
  1. (new file src/data/attacks.js) empty SEARCH. REPLACE = the 23 whole lines of view/index-02.txt from `const attacks = {` down to the `};` line directly above `// Hitboxes: circles anchored to a joint ('hand' = lead hand, 'foot' = near foot, 'body' = p.x, p.y).` (lines 274-296 at 0adb5f6), copied exactly, with `export ` added in front of the first line only.
  2. view/index-01.txt. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { attacks } from './src/data/attacks.js';`
  3. view/index-02.txt. SEARCH the same 23 whole lines -> REPLACE `// M2-ENG-01d: the attack data (attacks) lives in src/data/attacks.js`
- Pitfall: (a) the hash is taken after boot, so it includes the hitboxes the loop `for (const t in HITBOXES) attacks[t].hitboxes = HITBOXES[t];` attaches: that loop stays in index.html, unchanged; (b) the line `const attacks = {` also opens `jab:` on the next line: start the SEARCH at `const attacks = {` and end it at the `};` above the Hitboxes comment; (c) no comment after the import.
- Done when: section 333's `M2-ENG-01d:` TODO line passes (hash 8e709ebd3f6bfc25); sections 19 / 75 unchanged. G1, G2; reviewer browser check (G3).
183. [MOVED -> Benjamin, spec run 0adb5f6, After: M2-ENG-01d] M2-ENG-01e: the hitbox table moves into src/data/hitboxes.js (ROADMAP M2-ENG-01, part e; spec run f740146; section 334). Lane when assigned: any lane | After: none (edit sites: the `<script type="module">` line and the HITBOXES lines, view/index-02.txt; if item 182 lands first its comment line sits right above these lines: SEARCH text unchanged).
- Why: section 334 at f740146: HITBOXES is in index.html. Pure data, never reassigned.
- Change (3 blocks; `FILE: src/data/hitboxes.js` before block 1, `FILE: index.html` before block 2):
  1. (new file src/data/hitboxes.js) empty SEARCH. REPLACE = the 24 whole lines of view/index-02.txt from `// Hitboxes: circles anchored to a joint ('hand' = lead hand, 'foot' = near foot, 'body' = p.x, p.y).` down to the `};` line directly above `for (const t in HITBOXES) attacks[t].hitboxes = HITBOXES[t];` (lines 297-320 at 0adb5f6: 2 comment lines, then `const HITBOXES = {` ... `};`), copied exactly, with `export ` added in front of `const HITBOXES = {` only.
  2. view/index-01.txt. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { HITBOXES } from './src/data/hitboxes.js';`
  3. view/index-02.txt. SEARCH the same 24 whole lines -> REPLACE `// M2-ENG-01e: the hitbox data (HITBOXES) lives in src/data/hitboxes.js`
- Pitfall: (a) keep `for (const t in HITBOXES) attacks[t].hitboxes = HITBOXES[t];` in index.html exactly as it is (the test checks it); (b) no comment after the import.
- Done when: section 334's `M2-ENG-01e:` TODO line passes (hash ad52b215ee95cead, the attach loop still there); sections 19 / 75 unchanged. G1, G2; reviewer browser check (G3).
184. [MOVED -> Benjamin, spec run 0adb5f6, After: M2-ENG-01e] M2-ENG-01f: the item tables move into src/data/items.js (ROADMAP M2-ENG-01, part f; spec run f740146; section 335). Lane when assigned: the lane that did item 171 (Benjamin's item chain), or any lane once 169-171 are DONE | After: M2-ITM-00e (Benjamin's chain edits the lines around these two; edit sites: the `<script type="module">` line and the ITEM_FREQ / ITEM_TYPES lines, view/index-05.txt).
- Why: section 335 at f740146: ITEM_FREQ and ITEM_TYPES are in index.html; M2-ITM-02..17 add 16 item types to ITEM_TYPES, which then go into the module. Pure data, never reassigned.
- Change (3 blocks; `FILE: src/data/items.js` before block 1, `FILE: index.html` before block 2):
  1. (new file src/data/items.js) empty SEARCH. REPLACE = the 2 whole lines of view/index-05.txt starting `const ITEM_FREQ = { off: 0, verylow: 2400,` and `const ITEM_TYPES = { capsule: { r: 9,`, copied exactly, each with `export ` added in front (`export const ITEM_FREQ = ...`, `export const ITEM_TYPES = ...`).
  2. view/index-01.txt. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { ITEM_FREQ, ITEM_TYPES } from './src/data/items.js';`
  3. view/index-05.txt. SEARCH the same 2 whole lines -> REPLACE `// M2-ENG-01f: ITEM_FREQ and ITEM_TYPES live in src/data/items.js`
- Pitfall: (a) both names on one import line, in that order; (b) ITEM_PICK_R, heldItem, ITEM_MAX and the rest stay in index.html (items 168-171 put their lines next to them).
- Done when: section 335's `M2-ENG-01f:` TODO line passes (hash 32fb843ecfcd235a); sections 313 / 316-320 keep passing. G1, G2; reviewer browser check (G3).
185. [MOVED -> Lucas, spec run 0adb5f6, After: none] M3-UI-08c: a keyboard tester line on the KEYS screen (ROADMAP M3-UI-08, part c; spec run f740146; section 336). Lane when assigned: any lane | After: none (edit sites: the c-padtest markup line, view/index-01.txt; refreshControls' c-warn line, view/index-06.txt; above pollPadButtons, view/index-12.txt; the keydown controls branch and the keyup line, view/index-14.txt. Backlog 179 edits other lines of refreshControls / the KEYS markup).
- Why: section 336 at f740146: the KEYS screen shows pad input (item 166) but nothing for keys, and its keydown branch returns before `keys[e.code] = true`, so a held key is invisible there. ROADMAP M3-UI-08: "a controller test screen showing every input live". The line names the bound action of each held key in the set being edited (the Pad set shows the 1P keys).
- Change (5 blocks):
  1. view/index-01.txt. SEARCH `  <div class="desc" id="c-padtest"></div>` (the whole line) -> REPLACE that line unchanged plus (2 spaces) `  <div class="desc" id="c-keytest"></div>`
  2. view/index-06.txt, refreshControls (2 spaces; the start of a line). SEARCH `  $('c-warn').textContent = ` -> REPLACE `  showKeyTest();   // M3-UI-08c` + a line break + `  $('c-warn').textContent = ` (keep the rest of that line as it is).
  3. view/index-12.txt. SEARCH `function pollPadButtons() {` -> REPLACE with these 5 lines, then the SEARCH line unchanged:
     ```
     function keyTestText() {   // M3-UI-08c (exact name): the bound action of every key held now, in the set the KEYS screen edits (Pad set: the 1P keys)
       const km = activeKeymap(bindSet === 'pad' ? '1p' : bindSet), acts = BIND_ACTIONS.filter(a => (km[a] || []).some(k => keys[k]));
       return 'Keys: ' + (acts.length ? acts.join(' ') : '-');
     }
     function showKeyTest() { const el = document.getElementById('c-keytest'); if (el) el.textContent = keyTestText(); }   // M3-UI-08c
     ```
  4. view/index-14.txt, the keydown handler's controls branch (4 spaces). SEARCH `    if (bindCapture && bindSet === 'pad') { if (e.code === 'Escape') { bindCapture = null; refreshControls(); } }   // M1-INP-02e: a pad row waits for a pad button; only Escape cancels` -> REPLACE with this new line, then the SEARCH line unchanged: `    if (!bindCapture && e.code !== 'Escape') { keys[e.code] = true; showKeyTest(); }   // M3-UI-08c: the keyboard tester sees held keys (not a key being captured, never Escape)`
  5. view/index-14.txt (the whole line). SEARCH `document.addEventListener('keyup', e => { keys[e.code] = false; });` -> REPLACE `document.addEventListener('keyup', e => { keys[e.code] = false; if (controlsOpen) showKeyTest(); });   // M3-UI-08c`
- Pitfall: (a) block 4's line goes first in the branch, before the capture lines, so a key pressed to capture a binding is never marked held; (b) `if (controlsOpen) {` occurs twice in index.html: anchor on the M1-INP-02e line as given; (c) BIND_ACTIONS order decides the text order ("right attack", not "attack right").
- Done when: section 336's `M3-UI-08c:` TODO line passes ("Keys: -", "Keys: attack", "Keys: right attack", "Keys: right", "Keys: -"; P2 (2P) set "Keys: left attack"; capture binds KeyQ and leaves it unheld; markup order); the KEYS-screen sections (M1-INP-02e, M3-A11Y-04d, M3-UI-08a) keep passing. G1, G2, G3.
157. M2-MECH-02a: DONE 6b313db (item 92, verified at spec run b2f9833).
158 = ITEM 97 (spec run b2f9833, Lucas). M2-MECH-02b: an absorber hitbox (ROADMAP M2-MECH-02, part b; spec run 0520478; section 304). Lane when assigned: the lane that did item 157 | After: M2-MECH-02a (blocks 2 and 3 quote item 157's new lines; edit sites: spawnProjectile and projectileClashes, view/index-05.txt).
- Why: section 304 at 0520478: projectiles have no `absorbable` flag and no hitbox absorbs. Melee PSI Magnet absorbs energy projectiles and heals by the absorbed damage (factor 1.0, estimate; GDD deviations when a move gets it). Data-only, like item 157; the test sets `attacks.ftilt.hitboxes[0].absorb = 1`.
- Change (3 blocks), all `view/index-05.txt`:
  1. spawnProjectile (a piece of its long `const q = ...` line). SEARCH `reflectable: o.reflectable !== false, pierce: !!o.pierce, hit: [] };` -> REPLACE `reflectable: o.reflectable !== false, absorbable: o.absorbable !== false, pierce: !!o.pierce, hit: [] };`
  2. projectileClashes, item 157's line. SEARCH `    if (!q.clanks && !q.reflectable) return true;   // M2-MECH-02a: a reflectable projectile meets reflectors too` -> REPLACE `    if (!q.clanks && !q.reflectable && !q.absorbable) return true;   // M2-MECH-02a M2-MECH-02b: reflectors and absorbers check it too`
  3. projectileClashes, item 157's touch line. SEARCH `        const touch = Math.hypot(q.x - boxes[k].x, q.y - boxes[k].y) < q.r + boxes[k].r, rf = defs[k].reflect;   // M2-MECH-02a` -> REPLACE with that line unchanged plus (8 spaces) `        if (touch && defs[k].absorb > 0 && q.absorbable) { op.hp = Math.max(0, op.hp - q.dmg * defs[k].absorb); emit('fx', 'star', q.x, q.y); emit('sfx', 'block'); return false; }   // M2-MECH-02b: an absorber circle eats it and heals its owner`
- Pitfall: (a) the absorb line goes BEFORE item 157's reflect line, so a circle with both absorbs; (b) `return false` removes the projectile; (c) heal never below 0 % (Math.max); (d) the field name is exactly `absorbable`.
- Done when: section 304's `M2-MECH-02b:` TODO line passes; sections 295 / 297 / 303 keep passing. G1, G2, G6.
159 = ITEM 96 (spec run b2f9833, Benjamin, After 95). M2-STG-06b: Crane Yard's wrecking ball (ROADMAP M2-STG-06, part b; spec run 0520478; section 305; Harper's draft proposals/done/M2-STG-06b.md, rewritten). Lane when assigned: the lane that did item 146 | After: M2-STG-03b (reads `settings.hazards`, which item 146 adds; edit sites: a new line above `const STAGE_KEYS = Object.keys(STAGES);`, view/index-01.txt; 2 new functions above `function simStep() {` and a call after projectileHits(), view/index-10.txt; render's projectiles line, view/index-11.txt).
- Why: section 305 at 0520478: no wrecking ball. ROADMAP: "a wrecking ball swings through the middle every 30 s (hazard, 18 damage and strong KB)", off with hazards off. The draft's continuous 8 s pendulum contradicted "every 30 s". Original design (reviewer's values, estimate): one 240-update swing in the last 240 updates of every 1800, from one side to the other (alternating), on a cable 190 long hung 220 above the stage centre, swinging +-1 rad; at the bottom the ball (r 28) passes 2 above the stage top, so it hits anyone standing in the middle.
- Change (4 blocks):
  1. `view/index-01.txt`. SEARCH `const STAGE_KEYS = Object.keys(STAGES);` -> REPLACE with these 2 lines:
     `STAGES.craneyard.ball = { pivot: 220, len: 190, amp: 1, every: 1800, dur: 240, r: 28, dmg: 18, bkb: 60, angle: 45, kbg: 100 };   // M2-STG-06b: wrecking ball, one swing in the last 240 updates of every 1800 (original design, estimate)`
     `const STAGE_KEYS = Object.keys(STAGES);`
  2. `view/index-10.txt`. SEARCH `function simStep() {` -> REPLACE with these lines, then the SEARCH line unchanged:
     ```
     function wreckingBall(mf) {   // M2-STG-06b (exact name): the ball's centre and radius, a pure function of matchFrames; null when it is not out
       const B = currentStage === 'craneyard' && settings.hazards === true && STAGES.craneyard.ball; if (!B) return null;
       const t = mf % B.every - (B.every - B.dur); if (t < 0) return null;
       const m = platforms[0], dir = Math.floor(mf / B.every) % 2 === 0 ? 1 : -1, th = -dir * B.amp * Math.cos(Math.PI * t / B.dur);
       return { x: m.x + m.w / 2 + B.len * Math.sin(th), y: m.y - B.pivot + B.len * Math.cos(th), r: B.r };
     }
     function hazardHits() {   // M2-STG-06b (exact name): the wrecking ball hits every player it touches; no KO credit (owner -1)
       const b = wreckingBall(matchFrames), B = STAGES.craneyard.ball; if (!b) return;
       players.forEach(op => { if (op.stocks <= 0 || op.hitstop > 0 || op.hitstun > 0 || isIntangible(op) || (op.action && op.action.type === 'grabbed') || !circleHitsCapsule(b.x, b.y, b.r, hurtCapsule(op))) return;
         queueHit(projHitter({ owner: -1, x: b.x, y: b.y, vx: op.x - b.x }), op, B.dmg, B.bkb, B.angle, B.kbg); });
     }
     ```
  3. `view/index-10.txt`, simStep (2 spaces). SEARCH `  projectileHits();   // M2-ENG-03b: after the players' hits are queued, before they are applied` -> REPLACE with that line unchanged plus `  hazardHits();   // M2-STG-06b: stage hazards, queued with the other hits`
  4. `view/index-11.txt`, render (2 spaces; a piece at the start of a line). SEARCH `  projectiles.forEach(q => { const o = players[q.owner]; ctx.fillStyle` -> REPLACE with this new line, then the SEARCH text unchanged on the next line:
     `  const wb = wreckingBall(matchFrames); if (wb) { const m0 = platforms[0], B = STAGES.craneyard.ball; ctx.strokeStyle = '#888'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(m0.x + m0.w / 2, m0.y - B.pivot); ctx.lineTo(wb.x, wb.y); ctx.stroke(); ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(wb.x, wb.y, wb.r, 0, Math.PI * 2); ctx.fill(); }   // M2-STG-06b: cable and ball`
- Pitfall: (a) queueHit's arguments after the victim are (dmg, bkb, angle, kbg) in that order; (b) the stand-in attacker is `projHitter({ owner: -1, ... })` so no player gets KO credit and applyHit sends the victim away from the ball; (c) the hitstop / hitstun skip is the only re-hit guard (one hit per pass through a player); (d) no Math.random, no state kept between updates: everything follows from matchFrames (G6); (e) the swing window is the LAST 240 updates of each 1800 (matchFrames % 1800 >= 1560).
- Done when: section 305's `M2-STG-06b:` TODO line passes; sections 293 / 302 and the fuzz sections keep passing. G1, G2, G6.
160. M2-ENG-03g: DONE 4535ebb (item 93, verified at spec run b2f9833).
156. M2-STG-06a: moved to the pass as item 86 (verify run 3e8b061).
155. M2-STG-05b: moved to the pass as item 88 (verify run d6af291).
150. M4-DET-01a: moved to the pass as item 83 (verify run a21f3d1).
151. M4-DET-01b: moved to the pass as item 84 (spec run 54f7f28).
152. M4-DET-01c: moved to the pass as item 85 (spec run 54f7f28).
153. M4-DET-01d: moved to the pass as item 89 (spec run 0520478).
132. M4-LEGAL-01a: moved to the pass as item 70 (verify run 5b77197).
133. M3-STAT-01d: moved to the pass as item 72 (verify run aa352e1).
134. M2-ENG-03a: moved to the pass as item 71 (verify run aa352e1).
127. M3-ART-04a: moved to the pass as item 81 (spec run 80a6eb8).
130 = ITEM 99 (spec run b2f9833, Lucas). M3-ART-04b: the KEYS-screen quality button and "auto" quality (ROADMAP M3-ART-04, part b; spec run deca1ce; section 275). Lane when assigned: Lucas | After: M3-ART-04a (block 5 quotes item 127's lowQuality line; edit sites: the KEYS markup row, refreshControls' toggle line, the c-autoLC bindTap, MENU_ITEMS.controls, lowQuality, loop; no open item touches them).
- Why: section 275 at deca1ce: no way to pick the quality in the game, and "auto" (stored by part a) does nothing. ROADMAP M3-ART-04 / owner decision 13: a low-quality mode for slow phones, switched on automatically when frames run long. Frame time = the work of one rendered frame (performance.now() around update + render in loop()), never measured in the sim (G6). Layout measured at deca1ce with Playwright: a 5th button "Quality: Auto" (min-width 0) in the Save / Load / Reset / Back row fits at 667x375 (right edge 658) and 844x390.
- Change (7 blocks):
  1. `view/index-01.txt` (markup, a piece of one line). SEARCH `<button id="c-load" style="min-width:0">Load file</button>` -> REPLACE `<button id="c-load" style="min-width:0">Load file</button><button id="c-quality" style="min-width:0"></button>`
  2. `view/index-06.txt`, refreshControls (2 spaces). SEARCH `  $('c-shieldT').textContent = 'Shield: ' + (settings.shieldToggle ? 'Toggle' : 'Hold');` (the start of a longer line: keep the rest of that line unchanged) -> REPLACE `  $('c-quality').textContent = 'Quality: ' + ({ high: 'High', low: 'Low', auto: 'Auto' }[settings.quality] || 'High');   // M3-ART-04b` + newline + the SEARCH text unchanged.
  3. `view/index-12.txt`. SEARCH `bindTap('c-autoLC', () => { settings.autoLCancel = !settings.autoLCancel; refreshControls(); });` -> REPLACE with that line unchanged plus:
     `bindTap('c-quality', () => { settings.quality = cycle(['high', 'low', 'auto'], settings.quality); resize(); refreshControls(); });   // M3-ART-04b`
  4. `view/index-12.txt`, MENU_ITEMS (a piece of one line). SEARCH `'c-autoLC', 'c-save', 'c-load', 'c-reset', 'c-back'],` -> REPLACE `'c-autoLC', 'c-save', 'c-load', 'c-quality', 'c-reset', 'c-back'],`
  5. `view/index-08.txt`. SEARCH item 127's line `function lowQuality() { try { return settings.quality === 'low'; } catch (e) { return false; } }   // M3-ART-04a (exact name); try: resize() runs before settings exists; part b adds 'auto'` -> REPLACE with:
     ```
     const autoQ = { buf: [], low: false, calm: 0 };   // M3-ART-04b: frame work times (ms) of the last 120 rendered frames, the auto state, updates in a row < 10 ms
     function lowQuality() { try { return settings.quality === 'low' || (settings.quality === 'auto' && autoQ.low); } catch (e) { return false; } }   // M3-ART-04a/b (exact name); try: resize() runs before settings / autoQ exist
     function qualityTick(ms) {   // M3-ART-04b (exact name): called by loop() once per rendered frame with its work time
       const q = autoQ, was = q.low; q.buf.push(ms); if (q.buf.length > 120) q.buf.shift();
       q.calm = ms < 10 ? q.calm + 1 : 0;
       if (!q.low && q.buf.length === 120 && q.buf.slice().sort((a, b) => a - b)[114] > 15) q.low = true;   // 95th percentile of 120 > 15 ms
       else if (q.low && q.calm >= 600) { q.low = false; q.buf.length = 0; }   // 600 frames in a row < 10 ms
       if (q.low !== was && settings.quality === 'auto') resize();
     }
     ```
  6. `view/index-12.txt`, loop (2 lines). SEARCH `function loop(now) {` + newline + `  pollPadButtons();` -> REPLACE `function loop(now) {` + newline + `  const t0 = performance.now();   // M3-ART-04b: work time of this frame` + newline + `  pollPadButtons();`
  7. `view/index-12.txt`, loop (2 lines). SEARCH `  render();` + newline + `  requestAnimationFrame(loop);` -> REPLACE `  render();` + newline + `  qualityTick(performance.now() - t0);   // M3-ART-04b` + newline + `  requestAnimationFrame(loop);`
- Pitfall: (a) measure the work time (performance.now() at the start of loop and after render), not the rAF interval `now - lastTime`: at 60 Hz that is always ~16.7 ms and would force low quality; (b) copy block 7's 2-line SEARCH exactly (keep `render();` before the new line); (c) autoQ is presentation state: never read it in simStep / cpuThink; (d) keep lowQuality's try / catch (resize() runs at load before `settings` and `autoQ` exist); (e) the button only cycles and resizes; settings are saved where the other KEYS toggles are saved (nothing new to add).
- Done when: section 275's `M3-ART-04b:` TODO line passes (cycle high -> low -> auto -> high with labels and canvas width; in MENU_ITEMS.controls; auto low on the 120th slow tick, high on the 600th fast tick; "high" never auto-switches; loop() feeds qualityTick). Section 272 (part a) keeps passing. G1, G2, G3 (`node tools/browser-check.js`: every #controls button inside the viewport), G4 (pad navigation through MENU_ITEMS), G8 (setting persisted with the others).
142. M2-STG-02a: moved to the pass as item 82 (spec run 80a6eb8).
143. M2-STG-05a: moved to the pass as item 87 (verify run 73c47dc).
140. M2-STG-04a: moved to the pass as item 90 (spec run 0520478).
148. M2-STG-04b: moved to the pass as item 91 (spec run 0520478).
146 = ITEM 94 (spec run b2f9833, Benjamin). M2-STG-03b: Dream Fields wind, only with settings.hazards (ROADMAP M2-STG-03, part b; spec run 3800224; section 293). Lane when assigned: the lane that did item 77 | After: M2-STG-03a (block 1 quotes item 77's new line; other edit sites: sanitizeSettings' shieldToggle line, view/index-08.txt; a new stepWind before simStep and a call after stepPlatforms(), view/index-10.txt; Backlog 127 / 130 change other settings lines).
- Why: section 293 at 3800224: no hazard setting, no wind. ROADMAP M2-STG-03: an optional wind (stage hazards toggle, default off as in competitive play): every 20 s a 4 s wind pushes everyone 1.2 units per update. Measured: with item 77's data injected an idle P1 on Dream Fields never moves (0 of 480 wind updates move it).
- Change (4 blocks):
  1. `view/index-01.txt`, item 77's line (a piece of it). SEARCH `plats: [{ dx: 84, dy: 131, w: 160 }, { dx: 568.8, dy: 131, w: 160 }, { dx: 306.4, dy: 223, w: 200 }] };` -> REPLACE `plats: [{ dx: 84, dy: 131, w: 160 }, { dx: 568.8, dy: 131, w: 160 }, { dx: 306.4, dy: 223, w: 200 }], wind: { every: 1200, dur: 240, push: 1.2 } };`
  2. `view/index-08.txt`, sanitizeSettings (2 spaces). SEARCH `  if (typeof raw.shieldToggle === 'boolean') out.shieldToggle = raw.shieldToggle;   // M3-A11Y-04a (default absent = off)` -> REPLACE with that line unchanged plus `  if (typeof raw.hazards === 'boolean') out.hazards = raw.hazards;   // M2-STG-03b (default absent = off)`
  3. `view/index-10.txt`. SEARCH `function simStep() {` -> REPLACE with these lines, then the SEARCH line unchanged:
     ```
     function stepWind() {   // M2-STG-03b (exact name): a stage's wind blows only with settings.hazards; a pure function of matchFrames
       const W = settings.hazards === true && STAGES[currentStage] && STAGES[currentStage].wind; if (!W) return;
       if (matchFrames % W.every < W.every - W.dur) return;
       const dir = Math.floor(matchFrames / W.every) % 2 === 0 ? 1 : -1;
       players.forEach(p => { if (p.stocks > 0 && !p.ledge && !(p.action && p.action.type === 'grabbed')) p.x += dir * W.push; });
     }
     ```
  4. `view/index-10.txt`, simStep (2 spaces). SEARCH `  stepPlatforms();   // M2-STG-00c: once per sim update, before the players step` -> REPLACE with that line unchanged plus `  stepWind();   // M2-STG-03b: after the platforms, before the players step`
- Pitfall: (a) no SETTINGS_DEFAULTS change (absent = off, like shieldToggle; Backlog 127 edits that line); (b) move p.x only (no velocity), once per update, after stepPlatforms; (c) the wind window is the LAST `dur` updates of each `every` (matchFrames % 1200 >= 960); (d) no Math.random (G6).
- Done when: section 293's `M2-STG-03b:` TODO line passes (data; hazards off by default, boolean only; off: no movement; on: exactly +1.2 / -1.2 on the 480 wind updates of 2500, 0 otherwise; battlefield unaffected); section 286 keeps passing. G1, G2, G6.
147 = ITEM 95 (spec run b2f9833, Benjamin, After 94). M2-STG-03c: a "Hazards" button on the title (ROADMAP M2-STG-03, part c; spec run 3800224; section 296). Lane when assigned: the lane that did item 146 | After: M2-STG-03b (it toggles item 146's setting; edit sites: the title's Stage row markup, view/index-01.txt; refreshMenu's m-stage line, MENU_ITEMS.menu, the m-shake bindTap line, view/index-12.txt).
- Why: section 296 at 3800224: settings.hazards (item 146) cannot be turned on in the game.
- Change (4 blocks):
  1. `view/index-01.txt` (markup, a piece of one line). SEARCH `<span class="lbl">Stage</span><button id="m-stage"></button>` -> REPLACE `<span class="lbl">Stage</span><button id="m-stage"></button><button id="m-hazards"></button>`
  2. `view/index-12.txt`, refreshMenu (2 spaces). SEARCH `  $('m-stage').textContent = (STAGES[settings.stage] || STAGES.battlefield).name;` -> REPLACE with that line unchanged plus `  $('m-hazards').textContent = 'Hazards: ' + (settings.hazards ? 'On' : 'Off');   // M2-STG-03c`
  3. `view/index-12.txt`. SEARCH `bindTap('m-shake', () => { settings.shake = cycle([100, 50, 0], settings.shake == null ? 100 : settings.shake); });` -> REPLACE with that line unchanged plus `bindTap('m-hazards', () => { settings.hazards = !settings.hazards; });   // M2-STG-03c (bindTap refreshes the menu and saves)`
  4. `view/index-12.txt`, MENU_ITEMS (a piece of one line). SEARCH `'m-stage', 'm-blood',` -> REPLACE `'m-stage', 'm-hazards', 'm-blood',`
- Pitfall: (a) `!settings.hazards` turns an absent value into true on the first tap (intended); (b) the label says "Off" when the setting is absent.
- Done when: section 296's `M2-STG-03c:` TODO line passes; section 37 (title buttons) keeps passing. G1, G3 (the title still fits on a phone).
144. M2-ENG-03d: moved to the pass as item 78 (spec run 0f7e491).
145. M2-ENG-03e: moved to the pass as item 79 (spec run 80a6eb8).
149. M2-ENG-03f: moved to the pass as item 80 (spec run 80a6eb8).
135. M2-ENG-03b: moved to the pass as item 73 (spec run 3800224).
138. M3-STAT-01e: moved to the pass as item 75 (spec run 3800224).
141. M3-STAT-03a: moved to the pass as item 76 (spec run 3800224).
139. M2-STG-03a: moved to the pass as item 77 (spec run 3800224).
131. M0-INPUT-03e: moved to the pass as item 67 (spec run c188536).
136. M2-STG-00d: moved to the pass as item 68 (spec run c188536).
137. M2-STG-00e: moved to the pass as item 69 (spec run c188536).
125. M3-ART-02a: moved to the pass as item 57 (verify run at d429d94).
126. M3-ART-02b: moved to the pass as item 58 (verify run at d429d94).
123. M3-AUD-04a: moved to the pass as item 49 (verify run at 1b01fbb).
124. M3-SAVE-01b: moved to the pass as item 50 (verify run at 650f8d9).
117. M4-REL-05a: moved to the pass as item 40 (verify run at cc13fc6).
118. M3-A11Y-04a: moved to the pass as item 39 (verify run at 40ad58b).
119. M3-A11Y-04b: moved to the pass as item 41 (verify run at f7e20e0).
120. M3-A11Y-04c: moved to the pass as item 43 (verify run at 5200829).
121. M1-ENG-02c: moved to the pass as item 42 (verify run at 1887e79).
122. M3-SAVE-01a: moved to the pass as item 44 (verify run at 5200829).
115. M3-A11Y-02a: moved to the pass as item 35 (spec run 0ee7808).
116. M3-A11Y-02b: moved to the pass as item 36 (spec run 0ee7808).
112. M1-CPU-07b: moved to the pass as item 30 (spec run 048518d).
113. M1-INP-02c: moved to the pass as item 32 (spec run 048518d).
114. M1-INP-02d: moved to the pass as item 33 (spec run 048518d).



110. M1-EDGE-06: moved to the pass as item 25 (verify run 5d42274).
111. M1-CPU-07a: moved to the pass as item 28 (spec run 9a7e996).
109. M1-CPU-06c: moved to the pass as item 27 (spec run 9a7e996).
108. M1-CPU-06b: moved to the pass as item 26 (spec run 9a7e996).
90. M1-HIT-04d: moved to the pass as item 20 (verify run dff0eeb).
99. M1-CPU-08b: moved to the pass as item 18 (spec run 7bcc32a).
100. M1-CPU-04a: moved to the pass as item 17 (spec run 7bcc32a).
102. M1-CPU-10d: moved to the pass as item 19 (spec run 7bcc32a).
96. M1-MOV-09: moved to the pass as item 13 (spec run e17af88).
97. M1-CPU-10b: moved to the pass as item 12 (verify run bb636ac).
98. M1-CPU-09a: moved to the pass as item 14 (spec run e17af88).
91. M1-HUD-04d: moved to the pass as item 8 (spec run 8c9e894).
92. M1-HIT-04e: item 7 of this pass (verify run dc66499).
93. M1-ART-02a: moved to the pass as item 10 (spec run 8c9e894).
94. M1-ART-02b: moved to the pass as item 11 (spec run 8c9e894).
95. M1-CPU-10a: moved to the pass as item 9 (spec run 8c9e894).
101. M1-CPU-09b: moved to the pass as item 24 (spec run 74448ec).
103. M1-CPU-10e: moved to the pass as item 16 (verify run 40f88d5).
107. M1-CPU-04b: moved to the pass as item 22 (verify run 3766ab6).
104. M1-CPU-06a: moved to the pass as item 23 (spec run 74448ec).
105. M1-CPU-04c: moved to the pass as item 29 (spec run 9a7e996).
106. M1-CPU-10f: moved to the pass as item 21 (verify run 3766ab6).
88. M1-EDGE-05: DONE a1d5b66 (emerged; section 196 check()).
87. M1-DEF-01c: item 2 of this pass (spec run a1d5b66).
85. M1-ATK-02: DONE 71c262d (parts a-c; rapid-jab finisher left for M2 fighter kits).
86. M1-DEF-06 part c: item 2 of this pass (spec run ec8cd9a). Was: Melee lying time (lie until an input; auto getup after a maximum) together with a CPU knockdown choice in cpuThink's action branch (today the CPU gives no input in knockdown, so a longer lying time would leave it down: both must land in one item).
84. CPU platform play (after item 1): the CPU never jumps UP to a platform target either (its jump dice need `ad > 70` and aim at nothing); candidate for M1-CPU-07 / the reaction-time draft.
81. Golden frame data (section 75): regenerated at spec run 523e338, FRAMEDATA_EXPECTED emptied.
154 = ITEM 98 (spec run b2f9833, Lucas). M2-STG-02b: Randall, the moving cloud beside Story Heights' right edge (ROADMAP M2-STG-02, part b; spec run 54f7f28; section 300; Harper's draft proposals/done/M2-STG-02b.md, rewritten). Lane when assigned: the lane that did item 82 | After: M2-STG-02a (its SEARCH is a piece of item 82's new line; edit site: that line only).
- Why: section 300 at 54f7f28: no moving platform on Story Heights. Melee's Randall the cloud passes the right side of Yoshi's Story on a fixed loop, a soft platform beside the ledge. The draft's waypoint path is replaced by item 66's sine `motion` (a deterministic loop, no new code): Randall = a 4th soft platform w 70, 10 right of the main stage's right edge (dx 599.12), centred 40 below the stage top (dy -40), moving +-120 vertically on a 1080-update sine (80 above the top down to 160 below it). Estimate, GDD deviations. Measured on a harness-injected copy with item 82: every check() passes, usmash / fsmash KO % unchanged, the right ledge is still grabbed (section 290), a rider stays on it 1080 updates.
- Change (1 block): `view/index-01.txt`, item 82's STAGES.storyheights line (a piece of it). SEARCH `{ dx: 211.71, dy: 182.2, w: 165.7 }] };` -> REPLACE `{ dx: 211.71, dy: 182.2, w: 165.7 }, { dx: 599.12, dy: -40, w: 70, motion: { ax: 0, ay: 120, period: 1080 } }] };` (keep the rest of the line, the comment included).
- Pitfall: (a) dy is -40 (negative: below the stage top); (b) motion keys in the order ax, ay, period; (c) Randall is the 4th entry, after the top platform.
- Done when: section 300's `M2-STG-02b:` TODO line passes; section 290 keeps passing. G1, G2, G6.

187. [MOVED -> Benjamin, spec run 03011ce, After: M2-ENG-01f] M2-ENG-01g: the arm pose tables move into src/data/arms.js (ROADMAP M2-ENG-01, part g; spec run cd67605; section 338). Lane when assigned: any lane | After: none (edit sites: the `<script type="module">` line, view/index-01.txt; the ARM_POSES / ATTACK_ARMS lines, view/index-02.txt; no open item touches them; 180-184 / 188 also add an import under the `<script type="module">` line, which stays unique, so no order is needed).
- Why: section 338 at cd67605: ARM_POSES and ATTACK_ARMS are pure data in index.html (no reference to any other name, never reassigned or written; only read by POSE_VIEW_LIST, armTarget and the renderer). ROADMAP M2-ENG-01 split plan step 2 (data tables into src/data/); the pose data grows with every fighter (M2-ENG-02).
- Change (3 blocks; `FILE: src/data/arms.js` before block 1, `FILE: index.html` before block 2):
  1. (new file src/data/arms.js) empty SEARCH. REPLACE = the 37 whole lines of view/index-02.txt from `const ARM_POSES = {` down to the `};` line directly above `const clampE = e => Math.max(0, Math.min(150, e));` (ARM_POSES: 14 lines ending `};`; then the comment line `// Attacks: wind-up held through startup, strike on active frames, then ease back.`; then ATTACK_ARMS: 22 lines from `const ATTACK_ARMS = {` to `};`), copied exactly, with `export ` added in front of `const ARM_POSES = {` and of `const ATTACK_ARMS = {` only.
  2. view/index-01.txt. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { ARM_POSES, ATTACK_ARMS } from './src/data/arms.js';`
  3. view/index-02.txt. SEARCH the same 37 whole lines (without `export `) -> REPLACE `// M2-ENG-01g: the arm pose data (ARM_POSES, ATTACK_ARMS) lives in src/data/arms.js`
- Pitfall: (a) the tables line their columns up with runs of spaces (`idle:    { near: [45, 125],                far: [30, 140] },`): copy the lines from the chunk, never retype them, or the SEARCH does not match; (b) `const UPPER_ARM = 15, FOREARM = 14;` above and `const clampE`, `let poseViewer`, `const POSE_VIEW_LIST` below stay in index.html (the test checks POSE_VIEW_LIST); (c) no comment after the import line; (d) the import names are in this order: `ARM_POSES, ATTACK_ARMS`.
- Done when: section 338's `M2-ENG-01g:` TODO line passes (module bundled with both exports, the import line, neither table declared in index.html, POSE_VIEW_LIST still there, data hash 720ae921443f980a, 600-update CPU match finite); sections 75 / 76 (frame data, poses) unchanged. G1, G2; reviewer browser check (G3).
188. [DONE 0cd33f4, verified verify run 81e1eb4] M2-ENG-01h: the leg pose tables move into src/data/legs.js (ROADMAP M2-ENG-01, part h; spec run cd67605, rewritten at spec run 03011ce: chunk drift; section 338). Lane when assigned: any lane | After: none (edit sites: the `<script type="module">` line, view/index-01.txt; the 41 GROUND_STANCE / AIR_LEGS lines, view/index-02.txt at 03011ce (index.html lines 488-528); no open item touches them).
- Why: section 338 at cd67605: GROUND_STANCE and AIR_LEGS are pure data (numbers only, never written). Same split step as item 187.
- Change (3 blocks; `FILE: src/data/legs.js` before block 1, `FILE: index.html` before block 2):
  1. (new file src/data/legs.js) empty SEARCH. REPLACE = 41 whole lines copied exactly from view/index-02.txt: from the comment line `// Ground stances: foot positions (forward-positive x, hip-relative) + how far the hips drop.` down to AIR_LEGS' closing `};` (the line above the empty line before `// Body tilt (degrees) and head height; shared by the sim (for foot planting) and the renderer.`). In order: that comment line; GROUND_STANCE (22 lines, `const GROUND_STANCE = {` to `};`); the comment line `// Air poses (FK): near [H, K], far [H, K]. Attacks may define wind/strike.`; AIR_LEGS (17 lines, `const AIR_LEGS = {` to `};`). Add `export ` in front of `const GROUND_STANCE = {` and of `const AIR_LEGS = {` only.
  2. view/index-01.txt. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { GROUND_STANCE, AIR_LEGS } from './src/data/legs.js';`
  3. view/index-02.txt. SEARCH the same 41 whole lines (without `export `), as ONE block -> REPLACE `// M2-ENG-01h: the leg pose data (GROUND_STANCE, AIR_LEGS) lives in src/data/legs.js`
- Pitfall: (a) `const clampK = k => Math.max(0, Math.min(150, k));` (the line above `// Ground stances`), `const THIGH = 21, SHIN = 21;` and the empty line plus `// Body tilt ...` below AIR_LEGS stay in index.html; (b) copy, never retype: the rows align with runs of spaces (`idle:    { near: 11,`) and `nspecial:{` has no space; (c) if another item has landed first and view/MAP.md puts AIR_LEGS in another chunk than GROUND_STANCE, copy the lines from both chunks in order: block 3 is still one SEARCH of 41 lines (index.html has them together); (d) no comment after the import line; names in the order `GROUND_STANCE, AIR_LEGS`.
- Done when: section 338's `M2-ENG-01h:` TODO line passes (data hash b642d4f2d7e25f7d, both exported, imported, neither declared in index.html, CPU match finite); sections 75 / 76 unchanged. G1, G2; reviewer browser check (G3).

189. [DONE e14fdd3, verified spec run 0124956] M2-ENG-01i: the keyboard maps and pad layouts move into src/data/input.js (ROADMAP M2-ENG-01, part i; spec run 0adb5f6; section 339). Lane when assigned: any lane | After: none (edit sites: the `<script type="module">` line, view/index-01.txt; the KEYMAP_1P / KEYMAPS_2P lines, view/index-06.txt; the PAD_LAYOUTS lines, view/index-08.txt; no open item touches them: 185 edits other lines of index-06).
- Why: section 339 at 0adb5f6: KEYMAP_1P, KEYMAPS_2P and PAD_LAYOUTS are pure data in index.html (key / button names only; never reassigned or written: activeKeymap copies them). Split plan step 2 (ROADMAP M2-ENG-01): data tables into src/data/; the input code moves in step 3.
- Change (blocks; `FILE: src/data/input.js` before block 1, `FILE: index.html` before block 2). Copy every moved line from its view/ chunk character for character (never retype: several lines align columns with runs of spaces), and add `export ` only where it says.
  1. (new file src/data/input.js) empty SEARCH. REPLACE = the 8 whole lines of view/index-06.txt from the line starting `const KEYMAP_1P = { left: ['KeyA', 'ArrowLeft'],` down to the `];` line directly above `function isTwoP() {` (KEYMAP_1P: 3 lines; KEYMAPS_2P: 5 lines, its first line `const KEYMAPS_2P = [ // P1 has jump`), then the 4 whole lines of view/index-08.txt from `const PAD_LAYOUTS = {` down to its `};` (the line above `const PAD_LAYOUT_KEYS = Object.keys(PAD_LAYOUTS);`), with `export ` in front of `const KEYMAP_1P = {`, `const KEYMAPS_2P = [` and `const PAD_LAYOUTS = {` only.
  2. view/index-01.txt. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { KEYMAP_1P, KEYMAPS_2P, PAD_LAYOUTS } from './src/data/input.js';`
  3. view/index-06.txt. SEARCH the same 8 whole lines (without `export `) -> REPLACE `// M2-ENG-01i: the keyboard maps (KEYMAP_1P, KEYMAPS_2P) live in src/data/input.js`
  4. view/index-08.txt. SEARCH the same 4 PAD_LAYOUTS lines -> REPLACE `// M2-ENG-01i: PAD_LAYOUTS lives in src/data/input.js`
- Pitfall: (a) the comment lines above each table (`// Keyboard maps. 1P: ...` and `// Gamepad button layouts ...`) stay in index.html; so do `function isTwoP()`, `const BIND_ACTIONS`, `const PAD_LAYOUT_KEYS = Object.keys(PAD_LAYOUTS);` and PAD_BIND_ACTIONS; (b) keep the `// P1 has jump` comment and the two `// Melee: ...` / `// most modern pads: ...` comments inside the moved lines; (c) no comment after the import line; names in the order `KEYMAP_1P, KEYMAPS_2P, PAD_LAYOUTS`.
- Done when: section 339's `M2-ENG-01i:` TODO line passes (bundled, every name `export const`, the import line, none declared in index.html, data hash ee4e72e75d06b706, 600-update CPU match finite); the 2P key checks and the M1-INP-02c / 02e pad-binding sections keep passing. G1, G2, G4; reviewer browser check (G3).
190. [MOVED -> Benjamin, spec run 0124956, After: none] M2-ENG-01j: the landing-lag and throw tables move into src/data/moves.js (ROADMAP M2-ENG-01, part j; spec run 0adb5f6; section 340). Lane when assigned: any lane | After: none (edit sites: the `<script type="module">` line, view/index-01.txt; 8 lines of view/index-06.txt; no open item touches them).
- Why: section 340 at 0adb5f6: AIR_LANDING_LAG, AC_EARLY and THROWS are pure numbers, never written; M2-ENG-02's per-fighter move files will replace them, so they leave index.html first.
- Change (blocks; `FILE: src/data/moves.js` before block 1, `FILE: index.html` before block 2). Copy every moved line from its view/ chunk character for character (never retype: several lines align columns with runs of spaces), and add `export ` only where it says.
  1. (new file src/data/moves.js) empty SEARCH. REPLACE = the 8 whole lines of view/index-06.txt from the line starting `const AIR_LANDING_LAG = { nair: 14,` down to THROWS' `};` (the line directly above `const RUNTURN_FRAMES = 20;`), with `export ` in front of `const AIR_LANDING_LAG = {`, `const AC_EARLY = {` and `const THROWS = {` only.
  2. view/index-01.txt. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { AIR_LANDING_LAG, AC_EARLY, THROWS } from './src/data/moves.js';`
  3. view/index-06.txt. SEARCH the same 8 whole lines -> REPLACE `// M2-ENG-01j: AIR_LANDING_LAG, AC_EARLY and THROWS live in src/data/moves.js`
- Pitfall: (a) the line above (`const CHARGE_MAX = 60, CHARGE_HOLD = 0, CHARGE_BONUS = 0.367; ...`) and `const RUNTURN_FRAMES = 20;` below stay; (b) the throw rows align with double spaces (`dmg: 8,  bkb: 45`): copy them; (c) AC_EARLY's line and the dthrow row end in comments: keep them.
- Done when: section 340's `M2-ENG-01j:` TODO line passes (data hash a77b2abac3a71ec2); the golden frame data (section 75), throws and L-cancel sections keep passing. G1, G2; reviewer browser check (G3).
191. [MOVED -> Benjamin, verify run e9e702a, After: none] M2-ENG-01k: the training option lists move into src/data/training.js (ROADMAP M2-ENG-01, part k; spec run 0adb5f6; section 341). Lane when assigned: any lane | After: none (edit sites: the `<script type="module">` line and the 5 TRAINING_ lines, view/index-01.txt; no open item touches them).
- Why: section 341 at 0adb5f6: the six TRAINING_ lists are pure data; `training` (lower case, the line above them) is sim state and stays.
- Change (blocks; `FILE: src/data/training.js` before block 1, `FILE: index.html` before block 2). Copy every moved line from its view/ chunk character for character (never retype: several lines align columns with runs of spaces), and add `export ` only where it says.
  1. (new file src/data/training.js) empty SEARCH. REPLACE = the 5 whole lines of view/index-01.txt from `const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];` down to the line starting `const TRAINING_TECH = [` (the line directly above `let frame = 0;`), with `export ` in front of each of the 5 lines (the first line declares 2 names: one `export ` covers both).
  2. view/index-01.txt. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { TRAINING_PCTS, TRAINING_SPEEDS, TRAINING_RECOVER, TRAINING_OOS, TRAINING_DI, TRAINING_TECH } from './src/data/training.js';`
  3. view/index-01.txt. SEARCH the same 5 whole lines -> REPLACE `// M2-ENG-01k: the TRAINING_ option lists live in src/data/training.js`
- Pitfall: (a) `const training = { cpuMode: 'cpu', ...` above and `let frame = 0;` below stay exactly; (b) the 6 names in the import in this order; (c) keep each line's trailing comment.
- Done when: section 341's `M2-ENG-01k:` TODO line passes (data hash a107191c1492151b, training mode boots with cpuMode 'stand'); the training sections keep passing. G1, G2; reviewer browser check (G3).
192. [READY] M2-ENG-01l: the music tables move into src/data/songs.js (ROADMAP M2-ENG-01, part l; spec run 0adb5f6; section 342). Lane when assigned: any lane | After: none (edit sites: the `<script type="module">` line, view/index-01.txt; 6 lines of view/index-08.txt; no open item touches them).
- Why: section 342 at 0adb5f6: MUSIC_VOLS, MUSIC_NAMES and SONGS are pure data; M3-AUD-02 (music for every stage) adds songs, which then go into the module.
- Change (blocks; `FILE: src/data/songs.js` before block 1, `FILE: index.html` before block 2). Copy every moved line from its view/ chunk character for character (never retype: several lines align columns with runs of spaces), and add `export ` only where it says.
  1. (new file src/data/songs.js) empty SEARCH. REPLACE = the 6 whole lines of view/index-08.txt from `const MUSIC_VOLS = [0, 0.3, 0.6], MUSIC_NAMES = ['Off', 'Low', 'High'];` down to SONGS' `};` (the line directly above `const AUDIO = (() => {`), with `export ` in front of the MUSIC_VOLS line and of `const SONGS = {` only.
  2. view/index-01.txt. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { MUSIC_VOLS, MUSIC_NAMES, SONGS } from './src/data/songs.js';`
  3. view/index-08.txt. SEARCH the same 6 whole lines -> REPLACE `// M2-ENG-01l: MUSIC_VOLS, MUSIC_NAMES and SONGS live in src/data/songs.js`
- Pitfall: (a) the 2 comment lines above MUSIC_VOLS (`// (0 Off / 1 Low / 2 High) ...`, `// advances while a match is playing ...`) and `const AUDIO = (() => {` stay; (b) the song rows align with spaces (`fd:          {`): copy them; (c) SONGS' first line ends in a comment: keep it.
- Done when: section 342's `M2-ENG-01l:` TODO line passes (data hash a6e1a145b39213a2, AUDIO still in index.html); the music sections keep passing. G1, G2; reviewer browser check (G3).
193. [MOVED -> Benjamin, spec run 0124956, After: M2-ENG-01q] M2-ENG-01m: the CPU level tables move into src/data/cpu.js (ROADMAP M2-ENG-01, part m; spec run 0adb5f6; section 343). Lane when assigned: any lane | After: none (edit sites: the `<script type="module">` line, view/index-01.txt; 35 lines of view/index-08.txt; no open item touches them).
- Why: section 343 at 0adb5f6: CPU_LEVELS .. DTC_RANGE (12 names on 6 declaration lines) and the loop that fills CPU_LEVELS10 from CPU_ANCHORS use nothing but each other and Math; nothing writes them after load. M2-CPU-* (per-fighter CPU tables) extend this data.
- Change (blocks; `FILE: src/data/cpu.js` before block 1, `FILE: index.html` before block 2). Copy every moved line from its view/ chunk character for character (never retype: several lines align columns with runs of spaces), and add `export ` only where it says.
  1. (new file src/data/cpu.js) empty SEARCH. REPLACE = the 35 whole lines of view/index-08.txt from `const CPU_LEVELS = [` down to the `}` line that closes `for (let n = 1; n <= 10; n++) {` (the line directly above the line starting `const CPU_OOS = [`), with `export ` in front of the 6 lines that start with `const ` at the left margin only: `const CPU_LEVELS = [`, `const CPU_DD = `, `const CPU_ANCHORS = [`, `const CPU_LEVELS10 = [];`, `const CPU_HOG = `, `const CPU_DTCOMBO = `.
  2. view/index-01.txt. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { CPU_LEVELS, CPU_DD, DD_MIN, DD_COOL, CPU_ANCHORS, CPU_LEVELS10, CPU_HOG, HOG_DRIFT, CPU_DTCOMBO, DTC_LO, DTC_HI, DTC_RANGE } from './src/data/cpu.js';`
  3. view/index-08.txt. SEARCH the same 35 whole lines -> REPLACE `// M2-ENG-01m: the CPU level tables (CPU_LEVELS .. DTC_RANGE, CPU_LEVELS10 and the loop that builds it) live in src/data/cpu.js`
- Pitfall: (a) the indented lines inside the loop (`  const anchors = ...`, `  const t = ...`, `  const lerp`, `  const name`, `  const reactFrames`) get NO `export`; (b) the CPU_DTCOMBO line is one very long line ending in DTC_RANGE's `}`: move it whole; (c) `// CPU levels` above and `const CPU_OOS = [...]` / `function mulberry32` below stay; (d) the 12 import names in this order.
- Done when: section 343's `M2-ENG-01m:` TODO line passes (data hash b510f3da52b5f3e1; CPU_LEVELS10 still 10 levels from "Lv 1" with reactFrames 40; a level 9 CPU match finite); the CPU sections (M1-CPU-*) keep passing. G1, G2; reviewer browser check (G3).
194. [READY] M2-ENG-01n: the effect colour tables move into src/data/fx.js (ROADMAP M2-ENG-01, part n; spec run 0adb5f6; section 344). Lane when assigned: any lane | After: none (edit sites: the `<script type="module">` line, view/index-01.txt; one line each in view/index-04.txt (FIRE_PAL), index-08.txt and index-09.txt; no open item touches them).
- Why: section 344 at 0adb5f6: FIRE_PAL, DARK_PAL, BLOOD_COLORS and FX_KINDS are presentation data (colours and sizes), never written; the renderer moves in split step 4 and reads them from the module.
- Change (blocks; `FILE: src/data/fx.js` before block 1, `FILE: index.html` before block 2). Copy every moved line from its view/ chunk character for character (never retype: several lines align columns with runs of spaces), and add `export ` only where it says.
  1. (new file src/data/fx.js) empty SEARCH. REPLACE = these 3 whole lines, in this order, each with `export ` in front: the view/index-04.txt line starting `const FIRE_PAL = ['#ff7a1a',` (it also declares DARK_PAL and ends in a comment), the view/index-08.txt line `const BLOOD_COLORS = ['#8a0303', '#a40a0a', '#6d0202', '#b3120f'];`, the view/index-09.txt line starting `const FX_KINDS = { clank:`.
  2. view/index-01.txt. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { FIRE_PAL, DARK_PAL, BLOOD_COLORS, FX_KINDS } from './src/data/fx.js';`
  3. view/index-04.txt. SEARCH the whole FIRE_PAL line -> REPLACE `// M2-ENG-01n: FIRE_PAL and DARK_PAL live in src/data/fx.js`
  4. view/index-08.txt. SEARCH `const BLOOD_COLORS = ['#8a0303', '#a40a0a', '#6d0202', '#b3120f'];` -> REPLACE `// M2-ENG-01n: BLOOD_COLORS lives in src/data/fx.js`
  5. view/index-09.txt. SEARCH the whole FX_KINDS line -> REPLACE `// M2-ENG-01n: FX_KINDS lives in src/data/fx.js`
- Pitfall: (a) `let blood = [], decals = [];` above BLOOD_COLORS and `const MAX_DECALS = 700;` below it stay; (b) `function emit(...)` above FX_KINDS and `function presentEvents()` below it stay; (c) 3 removal blocks, each a whole line.
- Done when: section 344's `M2-ENG-01n:` TODO line passes (data hash 1be7f0cf1386ad40); the hit-spark / blood / effect sections keep passing. G1, G2; reviewer browser check (G3).
195. [MOVED -> Lucas, spec run 0124956, After: none] M4-DET-03a: `snapshot()` / `restore(snap)` of the whole sim state (ROADMAP M4-DET-03, part a; also M4-DET-02's done-when "snapshot / restore round-trip to an identical hash"; Harper's draft proposals/done/M4-DET-03a.md, rewritten at spec run 0adb5f6; section 345). Lane when assigned: any lane | After: none (M4-DET-02g DONE ae5e89f gives `r.s`; edit site: above `function restartMatch() {`, view/index-11.txt; no open item touches it).
- Why: section 345 at 0adb5f6: no snapshot / restore exists; rollback (M4-NET) and training savestates need one. The sim state is spread over the players, 3 arrays (projectiles, items, platforms), 11 globals, the 3 seeded streams (`r.s`, item 178), `training`, the keyboard edge state `inState` and the two touch queue counters that simStep counts down. A plain JSON copy is enough for part a; part b (M4-DET-03 proper) makes it fast (preallocated, a ring of 16, < 0.2 ms).
- Change (1 block): view/index-11.txt. SEARCH `function restartMatch() {` -> REPLACE with two new functions, then the SEARCH line unchanged:
  - `function snapshot() {   // M4-DET-03a (exact name): the sim state as plain data (no presentation)` returning `JSON.parse(JSON.stringify(O))` where O has exactly these keys: `players` (each player without its `s` field: `players.map(p => { const { s, ...o } = p; return o; })`), `projectiles`, `items`, `platforms`, `stageForm`, `matchFrames`, `frame`, `slowmo`, `countdown`, `matchState`, `suddenDeathOn`, `suddenDeathMsgT`, `cpuRng` (= `cpuRng.map(r => r.s)`), `itemRng` (= `itemRng.s`), `itemLastF`, `training`, `inState`, `touchQ` (= `[touch.attackQueued, touch.specialQueued]`).
  - `function restore(snap) {   // M4-DET-03a (exact name): sets the sim back to a snapshot` that first makes its own copy `const S = JSON.parse(JSON.stringify(snap));`, then: every player as restartMatch does it, keeping the object: `players.forEach((p, i) => { for (const k of Object.keys(p)) delete p[k]; Object.assign(p, S.players[i]); setFighter(p, p.fighter); });`; `projectiles = S.projectiles; items = S.items; platforms = S.platforms; stageForm = S.stageForm;`; the 8 globals matchFrames, frame, slowmo, countdown, matchState, suddenDeathOn, suddenDeathMsgT, itemLastF from S; the streams: `S.cpuRng.forEach((v, i) => { cpuRng[i].s = v; }); itemRng.s = S.itemRng;`; `Object.assign(training, S.training); S.inState.forEach((o, i) => Object.assign(inState[i], o)); touch.attackQueued = S.touchQ[0]; touch.specialQueued = S.touchQ[1];`; and last `simEvents = []; hitEvents.length = 0;`.
- Pitfall: (a) never `players = ...`, `cpuRng = ...`, `itemRng = ...` in restore: other code and the tests hold those objects; set fields in place as above; (b) `setFighter(p, p.fighter)` after the assign: `p.s` is a reference into FIGHTERS, not data, so the snapshot leaves it out; (c) restore copies snap first: the test restores one snap twice, and the live state must never share an object with it; (d) leave presentation out of both (particles, effects, blood, decals, shake, screenFlash, impactT, goFlash, lastFlashF): restore does not touch them; (e) no Math.random, no Date; nothing calls the two functions yet.
- Done when: section 345's `M4-DET-03a:` TODO line passes (Crane Yard, hazards, items "veryhigh", level 9 CPU, scripted P1 on real keys: snapshot at update 600; the next 300 updates hash the same after restore(snap), again after a second restore(snap), and after restore(JSON copy); other inputs give another hash; matchFrames back to 600's value; players[0] is the same object). G1, G2, G6.
196. [MOVED -> Lucas, spec run 03011ce, After: none] M2-STG-08d: a resting item / 'stop' projectile rides a moving sloped platform (ROADMAP M2-STG-08, part d; seam finding, spec run 0adb5f6; section 346). Lane when assigned: any lane | After: none (M2-STG-08b DONE 1e91ce7; edit sites: stepPlatforms' projectile and item carry lines, view/index-11.txt; projGround's `const sy` line, view/index-05.txt; no open item touches them).
- Why: section 346 at 0adb5f6: M2-STG-08b lands items and 'stop' projectiles at `surfaceY(s, x)`, but stepPlatforms carries them only when their bottom is at `q.y - dy` (the platform's left-end height before the move), so on a moving 20-degree platform (ax 40, ay 30, period 240) a resting capsule and a resting projectile are left behind (maxDy 213.8, maxDx 57.2). The surface under an object before the move is `surfaceY(q, o.x + dx) - dy` (the platform moved by dx, dy; its slope is the same). projGround has no landing tolerance (stepItems has + 0.01), so after a carry a rounding error could let a resting projectile miss its surface: it gets the same 0.01.
- Change (3 blocks):
  1. view/index-11.txt, stepPlatforms (a piece of the projectile carry line). SEARCH `projectiles.forEach(o => { if (o.ground === 'stop' && o.vx === 0 && Math.abs(o.y + o.r - (q.y - dy)) < 1e-6` -> REPLACE `projectiles.forEach(o => { if (o.ground === 'stop' && o.vx === 0 && Math.abs(o.y + o.r - (surfaceY(q, o.x + dx) - dy)) < 1e-6` (keep the rest of the line).
  2. view/index-11.txt, stepPlatforms (a piece of the item carry line). SEARCH `if (o.holder < 0 && o.state === 'ground' && Math.abs(o.y + r - (q.y - dy)) < 1e-6` -> REPLACE `if (o.holder < 0 && o.state === 'ground' && Math.abs(o.y + r - (surfaceY(q, o.x + dx) - dy)) < 1e-6` (keep the rest of the line).
  3. view/index-05.txt, projGround (a piece of one line). SEARCH `const sy = surfaceY(s, q.x), above = py + q.r <= sy && q.y + q.r > sy;` -> REPLACE `const sy = surfaceY(s, q.x), above = py + q.r <= sy + 0.01 && q.y + q.r > sy;`
- Pitfall: (a) `o.x + dx`, not `o.x - dx`: surfaceY measures from the platform's new left end `q.x`, which moved by dx; (b) the x-span tests on the same lines (`q.x - dx`) stay as they are; (c) a flat platform gives surfaceY(q, x) = q.y, so every flat case keeps its numbers (sections 306 / 327).
- Done when: section 346's `M2-STG-08d:` TODO line passes (both ride the moving slope 240 updates, surface error < 0.01, offset along it < 0.01); sections 294 / 306 / 324 / 327 keep passing. G1, G2, G6.

197. [MOVED -> Lucas, verify run 81e1eb4, After: none; NEEDS SPEC RUN (verify run 9ae8f89: 2nd edit applied but broke M1-TECH-01 wavedash >= 60: stick 65, zip 78, brick 51; see Previous items); edit rejected 2026-12-20 08:27 for CHANGELOG bullets "* " (must be "- "): resubmit unchanged with "- "] M2-MECH-01a: crawl as fighter data; without it, down + a side crouches in place (ROADMAP M2-MECH-01, part a; spec run 03011ce; section 347). Lane when assigned: any lane | After: none (edit sites: 2 lines of controlPlayer's walk branch, view/index-05.txt; no open item touches them: 185 edits refreshControls' c-warn line in the same chunk, 181 moves FIGHTERS and this item does not touch FIGHTERS).
- Why: section 347 at 03011ce: every fighter creeps at 0.35 x its walk speed while down and a side are held (`if (inp.down) spd *= 0.35;` in controlPlayer's walk branch): Stick on keys S + D moves 54.6 units in 30 updates (1.82 per update), is not crouching (vx above the 1.5 crouch limit) and the haymaker hits it (18 %); holding S + A turns it around. Melee has no crawl (it arrived in Brawl): down with a side crouches in place, facing kept. The ROADMAP's crawl fighters (Slick, Shade, M2) need a per-fighter crawl speed that keeps the crouch hurtbox (isLowProfile).
- Change (2 blocks, both view/index-05.txt, controlPlayer's horizontal movement):
  1. SEARCH `    } else if (free && mx) {` (4 leading spaces; the whole line, it occurs once) -> REPLACE `    } else if (free && mx && !(inp.down && !p.s.crawl)) {   // M2-MECH-01a: down + a side crouches in place (Melee); only a fighter with FIGHTERS crawl > 0 crawls`
  2. SEARCH `        if (inp.down) spd *= 0.35;   // M1-MOV-05 crouch crawl: small vx while holding down` -> REPLACE `        if (inp.down) spd = p.s.crawl;   // M2-MECH-01a: crawl speed in units per update (FIGHTERS crawl)`
- Data: no shipped fighter crawls (Melee). `crawl` is read from FIGHTERS (p.s is FIGHTERS[key]); an absent field means no crawl. The test gives Zip `crawl: 1.2` (about 0.2 x its walk; under the 1.5 crouch speed limit, so p.crouching stays true and the haymaker passes over); the crawl fighters set their own value with their kits (estimate, GDD deviations "Crawl").
- Pitfall: (a) do NOT add `crawl: 0` (or anything) to FIGHTERS: M2-ENG-01c's golden hash of FIGHTERS (section 332) would change; (b) only the walk branch changes: the moonwalk (`mw`) and dash branches above it, and the teeter lines below it, stay as they are; (c) block 2 sets the speed (`spd = p.s.crawl`), it does not multiply it: the crawl speed does not scale with the stick tilt; (d) a non-crawler holding down + a side now falls through to the last `} else {` branch (dash / run state cleared, no pivot because mx is not 0): that is intended.
- Done when: section 347's `M2-MECH-01a:` TODO line passes (Stick / Brick crouch in place with S + D and with S + A, facing kept, p.crouching on the last 20 updates; Zip with crawl 1.2 moves 24 +-0.5 in 20 updates, crouching and low profile on all 20; the haymaker misses the crawling and crouching Zip and hits a standing one; Stick / Brick / Zip have no crawl); sections 31 (crouch, haymaker, slide), 180 (squat / stand-up), 148 (states), the moonwalk and the KO table (section 19) keep passing. G1, G2.
198. [MOVED -> Lucas, spec run 0124956, After: M2-MECH-01a] M2-MECH-01b: a 'crawl' state (ROADMAP M2-MECH-01, part b; spec run 03011ce; section 348). Lane when assigned: the lane that has 197 (or any lane once 197 is DONE) | After: M2-MECH-01a (edit sites: the STATES line and deriveState's crouch line, view/index-01.txt; 181 edits other lines of index-01).
- Why: section 348 at 03011ce: STATES has no 'crawl', so a crawling fighter (item 197) reads 'crouch' and nothing can give it its own pose or rules. ROADMAP M2-MECH-01: "a crawl state with its own pose" (the pose comes with the first crawl fighter's kit).
- Change (2 blocks, view/index-01.txt):
  1. The STATES line (a piece of it). SEARCH `'shield', 'squat', 'crouch', 'run',` -> REPLACE `'shield', 'squat', 'crouch', 'crawl', 'run',`
  2. deriveState. SEARCH `  if (p.crouching) return p.crouchT <= SQUAT_FRAMES ? 'squat' : 'crouch';   // M1-MOV-05a` -> REPLACE `  if (p.crouching) return p.crouchT <= SQUAT_FRAMES ? 'squat' : (p.s.crawl > 0 && Math.abs(p.vx) > 0.1 ? 'crawl' : 'crouch');   // M1-MOV-05a; M2-MECH-01b: a crawling fighter`
- Pitfall: (a) 'crawl' goes right after 'crouch' in STATES (section 148 checks the list and the order of the derivation); (b) the squat frames still come first: a crawler reads 'squat' for its first 3 crouching updates; (c) deriveState runs at the end of simStep, so p.vx is the speed after the update: when the side is let go it decays under 0.1 within about 10 updates and the state goes back to 'crouch'; (d) nothing else reads p.state for poses: change no other line.
- Done when: section 348's `M2-MECH-01b:` TODO line passes (STATES has 'crawl' after 'crouch'; Zip with crawl 1.2 on S + D reads crawl on updates 15-29, crouch at 9 and 49; Stick never reads crawl); section 148 (its derivation now includes 'crawl' when STATES does) and 347 keep passing. G1, G2.
199. [READY] M2-MECH-04a: charge storage for a special, `charge: { max, store: true }` (ROADMAP M2-MECH-04, part a; written by the reviewer at spec run 0124956 after 3 CI-rejected drafts; section 349). Lane when assigned: any lane | After: none (edit sites: 7 lines of view/index-05.txt: endAttack's line, the line above `if (p.smashHold && p.attackFrame > 0) {`, the Helpless comment line, and 4 lines of controlPlayer's `if (p.pending) {` block; item 197 edits 2 other lines of controlPlayer (its walk branch): no shared line).
- Why: section 349 at 0124956: no move can store a charge. Keyboard / pad B starts the special on the press update (`if (P.instant && !P.charging) {` in controlPlayer) and it fires at once (chargeMult 1); nothing reads a `charge` field. Melee (Samus charge shot, DK giant punch): B starts the charge (B need not be held); shield, roll, spot dodge, jump or leaving the ground store the level reached and end it; a full charge stores itself; B during the charge fires at the current level; B with a stored charge fires it at once. The M2 kits (Volt, Golem) need it.
- Data (exact names): a move's data (attacks[type] or FIGHTERS[f].moves[type]) may have `charge: { max: <updates>, store: true }` and must then have `chargeFrame` (the frame the charge holds at and the shot continues from). `p.storedCharge` = the stored level in updates (0..max; absent = 0). The shot's damage factor is `p.chargeMult = 1 + CHARGE_BONUS * level / max` (estimate, GDD deviations "Charge storage"). No shipped move has `charge` yet: the test gives Stick's nspecial `chargeFrame: 4, charge: { max: 60, store: true }`.
- Change (7 blocks, all view/index-05.txt):
  1. endAttack (a piece of its line). SEARCH `function endAttack(p) { p.attackFrame = 0; p.attackType = null;` -> REPLACE with 6 new lines, then the SEARCH text with `p.chargeStore = false; ` inserted after `{ `:
```
function chargeStoreStart(p, type) {   // M2-MECH-04a (exact name): after startAttack: a charge-storing special fires a stored charge, else (on the ground) charges from its chargeFrame
  const d = p.attackType === type ? atkData(p) : null, C = d && d.charge;
  if (!C || !C.store) return;
  if ((p.storedCharge || 0) > 0) { p.chargeMult = 1 + CHARGE_BONUS * Math.min(p.storedCharge, C.max) / C.max; p.attackFrame = d.chargeFrame; p.storedCharge = 0; }
  else if (p.onGround) p.chargeStore = true;
}
function endAttack(p) { p.chargeStore = false; p.attackFrame = 0; p.attackType = null;
```
  2. SEARCH `    if (p.smashHold && p.attackFrame > 0) {` (4 spaces) -> REPLACE with this new line, then the SEARCH line unchanged:
     `    if (p.chargeStore && p.attackFrame >= atkData(p).chargeFrame) { const type = p.attackType, max = atkData(p).charge.max; endAttack(p); p.pending = { kind: 'B', t: HEAVY_HOLD, lock: { up: false, down: false, move: 0 }, charging: true, type, heavy: false, c: 0, store: max }; }   // M2-MECH-04a: the charge holds at chargeFrame (B need not be held)`
  3. SEARCH `  // Helpless (after up-B or air dodge): drift only until you land or grab the ledge.` -> REPLACE with this new line, then the SEARCH line unchanged:
     `  if (p.pending && p.pending.store && (inp.shield || inp.jumpPressed || !p.onGround)) { p.storedCharge = Math.min(p.pending.c, p.pending.store); p.pending = null; }   // M2-MECH-04a: shield / jump / leaving the ground store the charge; the shield, roll, spot dodge or jump below then starts this update`
  4. SEARCH `      p.smashHold = p.attackType === type && /smash$/.test(type) && !!atkData(p).chargeFrame;` (6 spaces; the line after `p.pending = null; startAttack(p, type, heavy);` in the `if (P.instant && !P.charging) {` branch) -> REPLACE `      chargeStoreStart(p, type);   // M2-MECH-04a` then the SEARCH line unchanged.
  5. SEARCH `        p.pending = null; startAttack(p, type, heavy);` (8 spaces; the touch tap line under `if (!held) {`; it occurs once with 8 spaces) -> REPLACE `        p.pending = null; startAttack(p, type, heavy); chargeStoreStart(p, type);   // M2-MECH-04a: a touch tap too`
  6. A piece of the release line. SEARCH `      const release = settings.chargeToggle && !isCpu(p) ?` -> REPLACE `      if (P.store && P.c >= P.store) { p.storedCharge = P.store; p.pending = null; return; }   // M2-MECH-04a: a full charge stores itself and frees the player` + a new line + `      const release = P.store ? inp.specialPressed : settings.chargeToggle && !isCpu(p) ?` (keep the rest of the line unchanged).
  7. SEARCH `        const mult = 1 + CHARGE_BONUS * Math.min(P.c, CHARGE_MAX) / CHARGE_MAX;` -> REPLACE `        const mult = 1 + CHARGE_BONUS * Math.min(P.c, P.store || CHARGE_MAX) / (P.store || CHARGE_MAX);   // M2-MECH-04a: a storing charge uses its own max`
- Pitfall: (a) block 6: `P.store ? inp.specialPressed : settings.chargeToggle && !isCpu(p) ? A : B` already groups as `P.store ? inp.specialPressed : ((...) ? A : B)`: add no brackets that change it; (b) block 1 adds `p.chargeStore = false; ` inside endAttack, so a hit or any attack end clears a pending charge start; never clear `p.storedCharge` in endAttack, respawn or applyHit (the stored level survives a KO; a hit only loses the charge in progress, through applyHit's `victim.pending = null`); (c) block 3 runs before the shield (`p.shielding = !!inp.shield ...`) and jump (`if (inp.jumpPressed && p.onGround ...`) lines, which skip while p.pending is set: so it must clear p.pending, it must not `return`; (d) no smash or other existing charge changes: everything new is gated on `P.store` / `p.chargeStore` / `charge.store`; (e) the smash-charge pending (`kind: 'A'`, block 2's neighbour) has no `store` field: leave it; (f) no Math.random; no new presentation (a stored-charge glow is a later part).
- Done when: section 349's `M2-MECH-04a:` TODO line passes (Stick nspecial with charge { max 60, store }: a B tap charges (pending.store within 8 updates); shield after 30 charged updates stores 29-31 and shields; the next B fires nspecial at 1 + CHARGE_BONUS x stored / 60 and empties the store, and a new charge starts from 0; a full charge stores 60 and frees the player, B then fires at 1.367; B after 20 updates fires at about 1.122, nothing stored; jump after 20 updates stores 19-21 and jumps); its guard (an nspecial without charge data never charges, fires at 1) and the smash-charge sections (M1-ATK-07, M0-INPUT-03a, M3-A11Y-04c) keep passing. G1, G2, G3 (a touch tap reaches chargeStoreStart through block 5; the shield / jump buttons store), G4 (pad B uses the press path of block 4), G6.
200. [READY] M2-ENG-01o: the CPU dice tables move into src/data/cpu-dice.js (ROADMAP M2-ENG-01, part o; spec run 0124956; section 350). Lane when assigned: the lane that has M2-ENG-01m | After: M2-ENG-01m (193 describes its last moved line as "the line directly above `const CPU_OOS = [`", which this item removes; edit sites: the `<script type="module">` line, view/index-01.txt; 8 lines of view/index-08.txt).
- Why: section 350 at 0124956: CPU_OOS .. LEDGE_PUNISH_X (14 names on 8 lines between the CPU helpers) are dice and distances by level, never written; the per-fighter CPU kits (M2-CPU-*) extend them.
- Change (blocks; `FILE: src/data/cpu-dice.js` before block 1, `FILE: index.html` before block 2). Copy every moved line from view/index-08.txt character for character, comments included.
  1. (new file src/data/cpu-dice.js) empty SEARCH. REPLACE = these 8 whole lines in this order, each with `export ` in front: the line starting `const CPU_OOS = [0, 0, 0, 0, 0.5,`, the line starting `const CPU_WDOOS = [`, and the 6 consecutive lines from the line starting `const CPU_TECHCHASE = [` down to the line starting `const CPU_LPUNISH = [` (they are CPU_TECHCHASE, CPU_LCANCEL, COMBO_DI_KB, CPU_EDGEAIR, LEDGE_COVER_X, CPU_LPUNISH).
  2. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { CPU_OOS, OOS_GRAB_LEFT, OOS_GRAB_X, CPU_WDOOS, CPU_TECHCHASE, TC_GAP, CPU_LCANCEL, COMBO_DI_KB, CPU_EDGEAIR, EDGEAIR_T, EDGEAIR_X, LEDGE_COVER_X, CPU_LPUNISH, LEDGE_PUNISH_X } from './src/data/cpu-dice.js';`
  3. view/index-08.txt. SEARCH the whole CPU_OOS line -> REPLACE `// M2-ENG-01o: CPU_OOS, OOS_GRAB_LEFT, OOS_GRAB_X live in src/data/cpu-dice.js`
  4. view/index-08.txt. SEARCH the whole CPU_WDOOS line -> REPLACE `// M2-ENG-01o: CPU_WDOOS lives in src/data/cpu-dice.js`
  5. view/index-08.txt. SEARCH the same 6 whole lines (CPU_TECHCHASE .. CPU_LPUNISH) -> REPLACE `// M2-ENG-01o: CPU_TECHCHASE .. LEDGE_PUNISH_X live in src/data/cpu-dice.js`
- Pitfall: (a) `function mulberry32`, `let cpuRng`, `function cpuRand`, `function cpuOosGrab`, `function cpuLevelNum`, `function cpuLv` and the blank line and comments after CPU_LPUNISH stay in index.html; (b) the 14 import names in exactly this order; (c) one `export ` per line covers every name declared on it.
- Done when: section 350's `M2-ENG-01o:` TODO line passes (golden d12e60c1756cea69; mulberry32 / cpuOosGrab / cpuLevelNum still in index.html); every CPU section (M1-CPU-*) keeps passing. G1, G2; reviewer browser check (G3).
201. [READY] M2-ENG-01p: the stick thresholds move into src/data/thresholds.js (ROADMAP M2-ENG-01, part p; spec run 0124956; section 351). Lane when assigned: any lane | After: none (edit sites: the `<script type="module">` line, view/index-01.txt; 2 lines of view/index-05.txt above `function sampleP1Input`; no open item touches them).
- Why: section 351 at 0124956: STICK (analog thresholds) and SHIELD_DROP_Y are input data, never written (the pad deadzone setting is read beside them, it does not write STICK).
- Change (blocks; `FILE: src/data/thresholds.js` before block 1, `FILE: index.html` before block 2):
  1. (new file) empty SEARCH. REPLACE = the 2 whole lines of view/index-05.txt starting `const STICK = { activeTouch: 0.12,` and `const SHIELD_DROP_Y = [0.65, 0.75];`, each with `export ` in front, comment kept.
  2. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { STICK, SHIELD_DROP_Y } from './src/data/thresholds.js';`
  3. view/index-05.txt. SEARCH the same 2 whole lines -> REPLACE `// M2-ENG-01p: STICK and SHIELD_DROP_Y live in src/data/thresholds.js`
- Pitfall: (a) the comment line above (`// slot 0 = P1 (keyboard + touch + first pad), ...`) and `function sampleP1Input(p, slot = 0) {` below stay; (b) STICK is one line: move it whole.
- Done when: section 351's `M2-ENG-01p:` TODO line passes (golden 018270fb0c077720); the analog / pad / touch sections keep passing. G1, G2 (gamepad fuzz); reviewer browser check (G3).
202. [MOVED -> Benjamin, spec run 0124956, After: M2-ENG-01j] M2-ENG-01q: the action table moves into src/data/actions.js (ROADMAP M2-ENG-01, part q; spec run 0124956; section 352). Lane when assigned: the lane that has M2-ENG-01j | After: M2-ENG-01j (its first moved line sits directly under the lines 190 removes; edit sites: the `<script type="module">` line, view/index-01.txt; 40 lines of view/index-06.txt).
- Why: section 352 at 0124956: ACTIONS (the timed actions' durations and intangibility frames) and the 3 frame constants above it are pure data; ACTIONS reads only RUNTURN_FRAMES, so the 4 move together. M2-ENG-02's per-fighter `actions` override them (actionData already merges FIGHTERS actions).
- Change (blocks; `FILE: src/data/actions.js` before block 1, `FILE: index.html` before block 2). Copy every moved line from view/index-06.txt character for character (the rows align with runs of spaces and end in comments).
  1. (new file) empty SEARCH. REPLACE = the 40 whole lines from `const RUNTURN_FRAMES = 20; // unverified for our cast; GDD deviation` down to ACTIONS' closing `};` (the line directly above the line starting `const GROUND_ONLY_ACTIONS = new Set([`), with `export ` in front of the 4 lines `const RUNTURN_FRAMES = 20;...`, `const TURN_FRAMES = 11;`, `const PIVOT_FRAMES = 10;...` and `const ACTIONS = {` only.
  2. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { RUNTURN_FRAMES, TURN_FRAMES, PIVOT_FRAMES, ACTIONS } from './src/data/actions.js';`
  3. view/index-06.txt. SEARCH the same 40 whole lines -> REPLACE `// M2-ENG-01q: RUNTURN_FRAMES, TURN_FRAMES, PIVOT_FRAMES and ACTIONS live in src/data/actions.js`
- Pitfall: (a) after M2-ENG-01j lands, the line above RUNTURN_FRAMES is 01j's comment `// M2-ENG-01j: ...`: it stays; (b) `const GROUND_ONLY_ACTIONS = ...`, `const ROLL_DIST = 74;`, `SPECIAL_COLOR`, `SLIDE_HIT` and `function actionData` stay in index.html; (c) the `asleep` row has two comments on one line: copy it as it is; (d) the rows inside ACTIONS get no `export`.
- Done when: section 352's `M2-ENG-01q:` TODO line passes (golden 4216432242e755aa; GROUND_ONLY_ACTIONS and actionData stay); the roll / dodge / ledge / tech / status-effect sections keep passing. G1, G2; reviewer browser check (G3).
203. [READY] M2-ENG-01r: the item constants join src/data/items.js (ROADMAP M2-ENG-01, part r; spec run 0124956; section 353). Lane when assigned: any lane | After: none (M2-ENG-01f DONE 6b6693c made src/data/items.js; edit sites: its last line (view/src-data-items-01.txt), the `<script type="module">` line, 5 lines of view/index-04.txt; no open item touches them).
- Why: section 353 at 0124956: ITEM_CATCH_R, ITEM_PICK_R, ITEM_THROW, ITEM_LIFE, ITEM_BLINK, ITEM_MAX, ITEM_GRAV, ITEM_FALL (8 names on 5 lines around throwItem / heldItem) are item tuning numbers, never written; the 16 items (M2-ITM-02..17) add their data next to ITEM_TYPES.
- Change (blocks; `FILE: src/data/items.js` before block 1, `FILE: index.html` before block 2). Copy every moved line character for character, comments included.
  1. (src/data/items.js) SEARCH its whole last line (starts `export const ITEM_TYPES = { capsule: { r: 9,`) -> REPLACE that line unchanged, then 5 new lines, each one of these index.html lines with `export ` in front, in this order: `const ITEM_CATCH_R = 40;...`, `const ITEM_PICK_R = 36;...`, `const ITEM_THROW = { fwd: ...`, `const ITEM_LIFE = 1200, ITEM_BLINK = 180;...`, `const ITEM_MAX = 4, ITEM_GRAV = 0.35, ITEM_FALL = 7;...`
  2. (FILE: index.html) SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { ITEM_CATCH_R, ITEM_PICK_R, ITEM_THROW, ITEM_LIFE, ITEM_BLINK, ITEM_MAX, ITEM_GRAV, ITEM_FALL } from './src/data/items.js';` (a second import line from items.js: the line `import { ITEM_FREQ, ITEM_TYPES } from './src/data/items.js';` stays as it is)
  3. view/index-04.txt. SEARCH the 3 whole lines starting `const ITEM_CATCH_R = 40;`, `const ITEM_PICK_R = 36;`, `const ITEM_THROW = {` -> REPLACE `// M2-ENG-01r: ITEM_CATCH_R, ITEM_PICK_R and ITEM_THROW live in src/data/items.js`
  4. view/index-04.txt. SEARCH the 2 whole lines starting `const ITEM_LIFE = 1200, ITEM_BLINK = 180;` and `const ITEM_MAX = 4, ITEM_GRAV = 0.35, ITEM_FALL = 7;` -> REPLACE `// M2-ENG-01r: ITEM_LIFE, ITEM_BLINK, ITEM_MAX, ITEM_GRAV and ITEM_FALL live in src/data/items.js`
- Pitfall: (a) do not merge the two import lines: section 335 (M2-ENG-01f) checks its own line exactly; (b) `function throwItem`, `function heldItem` and `let items = [], itemRng = ...` stay; (c) ITEM_FREQ / ITEM_TYPES stay in items.js unchanged.
- Done when: section 353's `M2-ENG-01r:` TODO line passes (golden 505b2aa425ccfaa0); sections 313-320 / 328 / 335 / 337 keep passing. G1, G2 (item fuzz); reviewer browser check (G3).
204. [READY] M2-ENG-01s: the save keys and defaults move into src/data/save.js (ROADMAP M2-ENG-01, part s; spec run 0124956; section 354). Lane when assigned: any lane | After: none (edit sites: the `<script type="module">` line, view/index-01.txt; 4 lines of view/index-07.txt; no open item touches them).
- Why: section 354 at 0124956: SAVE_KEYS, SETTINGS_DEFAULTS, SAVE_STATS and PROFILE_MAX are constants of the save format, never written (`settings` and sanitizeSettings copy SETTINGS_DEFAULTS); M3-SAVE-* extends them.
- Change (blocks; `FILE: src/data/save.js` before block 1, `FILE: index.html` before block 2). Copy every moved line from view/index-07.txt character for character, comments included.
  1. (new file) empty SEARCH. REPLACE = these 4 whole lines in this order, each with `export ` in front: the lines starting `const SAVE_KEYS = {`, `const SETTINGS_DEFAULTS = {`, `const SAVE_STATS = [` and `const PROFILE_MAX = 10;`.
  2. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { SAVE_KEYS, SETTINGS_DEFAULTS, SAVE_STATS, PROFILE_MAX } from './src/data/save.js';`
  3. view/index-07.txt. SEARCH the 2 whole lines starting `const SAVE_KEYS = {` and `const SETTINGS_DEFAULTS = {` -> REPLACE `// M2-ENG-01s: SAVE_KEYS and SETTINGS_DEFAULTS live in src/data/save.js`
  4. view/index-07.txt. SEARCH the whole line starting `const SAVE_STATS = [` -> REPLACE `// M2-ENG-01s: SAVE_STATS lives in src/data/save.js`
  5. view/index-07.txt. SEARCH the whole line starting `const PROFILE_MAX = 10;` -> REPLACE `// M2-ENG-01s: PROFILE_MAX lives in src/data/save.js`
- Pitfall: (a) `const settings = Object.assign({}, SETTINGS_DEFAULTS);` (the line under SETTINGS_DEFAULTS) stays exactly; (b) `// Settings persist per browser ...` above SAVE_KEYS, `function sanitizeSave` under SAVE_STATS and `function sanitizeProfiles` under PROFILE_MAX stay; (c) SETTINGS_DEFAULTS is one long line ending in a comment: move it whole.
- Done when: section 354's `M2-ENG-01s:` TODO line passes (golden 097994ae9b2a9c94); the save / settings / profile sections (M3-SAVE-*) keep passing. G1, G2, G8; reviewer browser check (G3).
205. [READY] M2-ENG-01t: the menu lists move into src/data/menus.js (ROADMAP M2-ENG-01, part t; spec run 0124956; section 355). Lane when assigned: any lane | After: none (edit sites: the `<script type="module">` line, view/index-01.txt; 7 lines of view/index-12.txt; no open item touches them).
- Why: section 355 at 0124956: MENU_ITEMS (the button order of each menu, for pad navigation) and VOL_STEPS are UI data, never written; split step 4 moves the UI and reads them from the module.
- Change (blocks; `FILE: src/data/menus.js` before block 1, `FILE: index.html` before block 2). Copy every moved line from view/index-12.txt character for character, comments included.
  1. (new file) empty SEARCH. REPLACE = the 6 whole lines from `const MENU_ITEMS = {` down to its closing `};` (the line directly above the line starting `let menuSel = 0,`), with `export ` in front of the first line only, then the whole line `const VOL_STEPS = [100, 75, 50, 25, 0];   // M3-AUD-04b (exact)` with `export ` in front.
  2. SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { MENU_ITEMS, VOL_STEPS } from './src/data/menus.js';`
  3. view/index-12.txt. SEARCH the same 6 whole lines -> REPLACE `// M2-ENG-01t: MENU_ITEMS lives in src/data/menus.js`
  4. view/index-12.txt. SEARCH `const VOL_STEPS = [100, 75, 50, 25, 0];   // M3-AUD-04b (exact)` -> REPLACE `// M2-ENG-01t: VOL_STEPS lives in src/data/menus.js`
- Pitfall: (a) `let menuSel = 0, ...` under MENU_ITEMS and the `bindTap('m-sound', ...` line under VOL_STEPS stay; (b) the `controls:` row ends in a comment: keep it.
- Done when: section 355's `M2-ENG-01t:` TODO line passes (golden 942553fe939f9457); the menu navigation and volume sections keep passing. G1, G2, G4 (pad menu navigation unchanged); reviewer browser check (G3).
206. [READY] M2-ENG-01u: RESPAWN_POINTS joins src/data/stages.js (ROADMAP M2-ENG-01, part u; spec run 0124956; section 356). Lane when assigned: any lane | After: none (edit sites: the last line of src/data/stages.js (view/src-data-stages-01.txt), the `<script type="module">` line, 1 line of view/index-08.txt; no open item touches them).
- Why: section 356 at 0124956: RESPAWN_POINTS (respawn x offsets from the main-stage centre) is stage data next to STAGES' spawn points, never written.
- Change (3 blocks; `FILE: src/data/stages.js` before block 1, `FILE: index.html` before block 2):
  1. (src/data/stages.js) SEARCH its whole last line (starts `STAGES.arena.cycle = { base: 3600,`) -> REPLACE that line unchanged, then the whole index.html line `const RESPAWN_POINTS = [-70, 70, -25, 25];   // M1-EDGE-18: ...` (copy it from view/index-08.txt with its comment) with `export ` in front.
  2. (FILE: index.html) SEARCH `<script type="module">` (the whole line) -> REPLACE that line, then a new line `import { RESPAWN_POINTS } from './src/data/stages.js';` (a second import line from stages.js; `import { STAGES } from './src/data/stages.js';` stays)
  3. view/index-08.txt. SEARCH the whole RESPAWN_POINTS line -> REPLACE `// M2-ENG-01u: RESPAWN_POINTS lives in src/data/stages.js`
- Pitfall: (a) do not merge the two stages.js import lines (section 331 checks its own); (b) `function respawn(p) {` under it stays.
- Done when: section 356's `M2-ENG-01u:` TODO line passes (golden e9bd25d9c2eb51aa); the respawn sections (M1-EDGE-18, M1-HIT-08) keep passing. G1, G2; reviewer browser check (G3).

## Next for Harper to draft (in order)
Copy each anchor line from the view/ chunk as it is NOW (lines change when items land), and end every ANCHOR block with a line `>>>>>>> ANCHOR`. A draft gives its SEARCH / REPLACE blocks and the numbers its test checks, not only anchors. Skip any ID already assigned above or [READY] in the Backlog (M4-DET-02f/g, M4-DET-03a, M2-ITM-00b-i, M2-STG-08b/d, M3-UI-08a-c, M2-MECH-03a, M2-ENG-01a-u, M2-MECH-01a/b, M2-MECH-04a are written: do not draft them). The PROPOSAL line names the item, also on a redraft whose file is `<ID>-2.md`. Lessons: check how often the code you change actually runs (M3-SAVE-01c, first draft); before choosing soft vs solid platforms, list what players must be able to do there (stand, drop through, grab a ledge, be carried) and check each against the collision code you quote (M2-STG-07a, rejected); NEVER write an anchor from memory (M2-MECH-04a failed 3 times this way: the reviewer wrote it, Backlog 199): both drafts of 2026-12-18 (M2-STG-08c, M4-DET-02g) quoted lines that do not exist (`function mulberry32(a) {` is really one long line starting `function mulberry32(a) { return () => {`; `const main = platforms[0];` has leading spaces); search the chunk for the text and copy the whole line.
1. M2-MECH-01c: the crawl pose (ROADMAP M2-MECH-01), after Backlog 197 / 198: a `crawl` entry the leg and arm code use while p.state is 'crawl' (body low, legs alternating with p.animT). Quote the lines of updateLegs / legTarget (view/index-02.txt / index-03.txt) that pick the GROUND_STANCE entry and say how crawl picks its own; GROUND_STANCE lives in src/data/legs.js (view/src-data-legs-01.txt; the section 338 `M2-ENG-01h:` golden hash of GROUND_STANCE / AIR_LEGS then needs a new value: say so in the draft). If 197 / 198 are not DONE when you draft, draft 2 instead.
2. M4-DET-03b: the fast snapshot (ROADMAP M4-DET-03 proper), after Backlog 195: a ring of 16 snapshots written into preallocated objects (no JSON per frame), restore from any slot; test idea: 600 snapshot + restore pairs at 2 players with 4 items and 8 projectiles, p95 under 0.2 ms in node, and the round trip of section 345 from a ring slot. Draft only once 195 is DONE (quote its code).
3. M2-MECH-04b: a stored charge is visible (ROADMAP M2-MECH-04), after Backlog 199: while p.storedCharge > 0, the presentation draws a glow on the hand whose radius grows with storedCharge / max; presentation only (no sim field written in render). Quote drawHandFx (view/index-11.txt).
4. M2-STG-08c: several solid bodies (redraft with real anchors). List every line that assumes platforms[0] is the only solid body: grep the chunks for `platforms[0]`, `plat.main`, `main.ledges`, `const main = platforms[0]` (simStep's ledge loop, view/index-10.txt), stageView / camera. Give the blocks that let `S.bodies: [{ dx, dy, w, depth, ledges }]` add more `main: true` bodies with their own ledges, walls and ceiling. Paste every ANCHOR line straight from the chunk with its leading spaces (6 CI rejections so far).
5. M2-ENG-01v: the physics constants (owner decision 34b, CONST grouping): list the scalar `const NAME = <number>` lines of view/index-01.txt .. index-07.txt that are tuning (gravity, KB, shield, ledge, landing; not UI or buffer sizes) and propose one src/data/const.js module with them as named exports, in one or two items of at most 8 blocks each.

## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- If your lane has no open item AND 6 drafts already wait, create no file at all. Never write `ITEM: SKIPPED none`: CI rejects it (SKIPPED needs a real item ID).
- An edit file's CHANGELOG bullets start with `- ` (dash, space), never `* `: CI rejects the whole file otherwise (M2-MECH-01a, 2026-12-20).
- A SKIPPED note is an edit file `ITEM: SKIPPED <ID>` followed by `CHANGELOG:` and bullets (bullets straight after the ITEM line are accepted too since spec run 048518d), and no blocks.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
