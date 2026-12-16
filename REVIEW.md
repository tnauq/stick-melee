# Stick Melee Review
Reviewed commit: c37f86d (index.html as of 56e3340)   Review time: 2026-12-16T13:40:00-06:00   Run: verify
Last spec run: c188536
Health: OK (index.html 3603 lines, unchanged; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 853/853 (node tests/sim.js; todo 0/9: items 71, 72 and [READY] 127, 130, 135, 138-141)
Roadmap: M0 49/50, M1 129/129, M2 2/70, M3 4/64, M4 1/34, M5 1/18, P 0/10
DEV_RULES violations since 41fb640: none (no index.html change since 56e3340).
Seam check (diff 30ee13b..e518753, items 64 / 51 / 65 as one change): no interaction found. Item 65's spawn loop and item 61's endLedge block 7 change different lines of resetPositions (61's SEARCH still occurs once); item 51's carried-over hitstun (slow landing) leaves no `landing` action and the fuzz sections 242 / 251 / 252 / 259 stay at 0; KO table (section 19) unchanged (fsmash 100 % bf). Every SEARCH text of open items and [READY] items re-checked with `grep -cF` at c188536: each occurs once or quotes the item it comes after.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 71 M2-ENG-03a | REJECTED (0e49ca6), spec and test fixed: resubmit | both causes reviewer-side: tools/check.sh refuses the word "placeholder" that the spec's own comment put in index.html; section 281 had `g.update(); const out = ...` inside a comment. With the corrected blocks on a scratch copy: check.sh OK (3616 lines), 281 TODO-PASS |
| 69 M2-STG-00e | VERIFIED (30a8626) | diff = the 3 spec blocks (stageView, getCamera, koEffects); no test-only code; section 284: battlefield s 1.066667 / ox -213.333 / oy -128, test camera 1.28 / -384 / -256, KO blast x 330 / 230; browser-check OK; now check() |
| 70 M4-LEGAL-01a | VERIFIED (56e3340) | diff = the 2 spec blocks (title, PAD_LAYOUTS.gc.name "Classic"); section 279: no banned mark; README has no "GameCube"; now check() |
| 67 M0-INPUT-03e | VERIFIED (737da3e) | diff = the 1 spec block (`p.bRevT = 0` in endAttack); no test-only code; section 278: bair, facing stays +1; now check() |
| 68 M2-STG-00d | VERIFIED (cff77d8) | diff = the 4 spec blocks (STAGES ledges, getPlatforms, `continue` in the ledge loop); no test-only code; section 282 passed; now check() |
| 51 M1-ENG-02e | VERIFIED (d2225c8) | diff = the 5 spec blocks exactly (LAND_CANCEL_SPEED / endHitstun above onLand, the fast-landing line, `p.hitstun === 0` on the landing action, `kbSpeed` in simStep's `was`, DTC_RANGE 3 x -1); no test-only code; section 259's 2 TODO lines passed and are now check(); section 239 (M1-CPU-07c) passes |
| 65 M2-STG-00b | VERIFIED (65c9671) | diff = the 6 spec blocks (spawns on both stages, resetPositions' forEach by slot from the centre, respawn's RP with RESPAWN_POINTS default); section 276 TODO passed (656 / 944, 620 / 980, test-stage spawns / respawns, fd -70) and is now a check() |
| 61 M1-ENG-02f | VERIFIED (2331301) | diff = the 8 spec blocks (endLedge, saved `hang` for noLedgeT, 5 other exits); no test-only code; section 267: drop after 20 updates ledgeT 0 / noLedgeT 29, auto-drop 0 / 30, fuzz 0 bad; now check() |
| 62 M0-INPUT-03c | VERIFIED (354b3bc) | diff = the 1 spec block (actionPose); section 270: joint distance 19 / 27.4 / 30.9 on updates 1-3, released jabs; now check(); browser-check OK |
| 66 M2-STG-00c | VERIFIED (7abf61f) | diff = the 4 spec blocks (stepPlatforms, motion / x0 / y0, p.onPlat); section 277: posErr 0, drift 0, 0 of 240 updates airborne, restart 0, fuzz 0 bad of 6000; now check() |
| draft M4-DET-01a | REJECTED by CI 08:25 (proposals/rejected/) | anchor 2 `function onLand(p) {` is stale (item 51 made it `function onLand(p, was) {`); the draft also had no SEARCH / REPLACE blocks or measured test numbers: redraft (Next for Harper 1) |
| tests | spec run | 3 new [READY] items with TODO tests (sections 286-288, each TODO-FAIL at c188536; 286 / 287 also pass with their data injected by the harness); section 37's stage-button check now cycles every STAGE_KEYS entry (the new stages add entries) |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = 71 (M2-ENG-03a); Lucas = 72 (M3-STAT-01d), `After: none`; Harper = drafting (see "Next for Harper"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time. Daily cap 16 (owner decision 35).
Base: c188536 (every SEARCH text of items 61, 62, 66-69 and of [READY] 127, 130, 132-135, 138-141 was checked with `grep -cF` at c188536: each occurs once, or it quotes the new text of the item it comes after and says so; chunk names checked against view/MAP.md). Edit sites: item 61 = ledgeOptions, applyHit's `victim.ledge` line, startAttack's last lines, respawn's `p.action = null; p.ledge = false;` line, resetPositions' second `players.forEach` line, restartMatch; item 62 = actionPose's first `if`; item 67 = the endAttack line; items 66 / 68 / 69 = the STAGES line, getPlatforms, a new stepPlatforms before simStep, simStep's `impactT` line, landing `onSoft` line and ledge-grab loop, the VIEW line, getCamera, koEffects. No two lanes touch the same line. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19, the fuzz invariants sections 242 / 251 / 252 / 271, the CPU damage check section 200), G2 (all fuzzes). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html and occurs there once. Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. To insert a line, SEARCH the anchor line and REPLACE with the anchor line plus the new line(s).
Items 1-66 are DONE and verified (61, 62, 66 at verify run 41fb640): do not resubmit them. 67, 68 verified at verify run 5b77197; 69, 70 at verify run aa352e1. Open this pass: 71, 72.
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

### 71. M2-ENG-03a: projectile core: spawn, move, age, cap, remove, draw (ROADMAP M2-ENG-03, part a; spec run 30ee13b; section 281) (moved from Backlog 134 at verify run aa352e1; every SEARCH text re-checked with `grep -cF` at aa352e1: once each; TODO line still TODO-FAIL)
- Lane: Benjamin | After: none (edit sites: after queueHit's line, view/index-05.txt; before simStep's hit-pass line, view/index-10.txt; restartMatch's `matchFrames = 0;` line, render's `drawEffects();` line, view/index-11.txt; no open item touches them)
- Resubmit (verify run c37f86d): your edits/M2-ENG-03a.md of 3aea835 was correct to the spec; the spec was wrong. Send the same 4 blocks with block 4's comment reading `temporary art` (changed below). The word `placeholder` must not appear anywhere in index.html.
- Why: section 281 at 30ee13b: no projectile exists (Volt, Shade, Hook, Mimic, Glitch and items need them; ROADMAP M2-ENG-03, now ahead of the module split). Part a is the container; hits, shields and the owner's no-hitlag rule are part b (Backlog 135); reflect / clank / absorb come with the fighters that need them.
- Change (4 blocks):
  1. `view/index-05.txt`. SEARCH `function queueHit(attacker, victim, ...rest) { hitEvents.push({ attacker, victim, rest }); }` -> REPLACE with that line unchanged plus:
     ```
     let projectiles = [];   // M2-ENG-03a (exact name): live projectiles (sim state)
     const PROJ_MAX = 32;   // M2-ENG-03a (exact): cap on live projectiles (ROADMAP M2-ENG-03)
     function spawnProjectile(owner, o) {   // M2-ENG-03a (exact name): o = { x, y, vx, vy, g, life, r, dmg, bkb, kbg, angle }; null when PROJ_MAX are live
       if (projectiles.length >= PROJ_MAX) return null;
       const q = { owner: owner.id, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, life: o.life || 60, r: o.r || 6, dmg: o.dmg || 0, bkb: o.bkb || 0, kbg: o.kbg == null ? 100 : o.kbg, angle: o.angle == null ? 361 : o.angle };
       projectiles.push(q); return q;
     }
     function stepProjectiles() {   // M2-ENG-03a (exact name): gravity, move, age; removed at life 0 or past a blast line
       const bz = blastZone();
       projectiles = projectiles.filter(q => { q.vy += q.g; q.x += q.vx; q.y += q.vy; q.life--; return q.life > 0 && q.x > bz.left && q.x < bz.right && q.y > bz.top && q.y < bz.bottom; });
     }
     ```
  2. `view/index-10.txt`, simStep (2 spaces). SEARCH `  players.forEach(p => {   // M1-EDGE-12: one hit pass after every player has stepped (owner decision 32a)` -> REPLACE `  stepProjectiles();   // M2-ENG-03a: after every player has stepped, before the hit pass` + newline + the SEARCH line unchanged.
  3. `view/index-11.txt`, restartMatch (2 spaces). SEARCH `  matchFrames = 0;` -> REPLACE `  matchFrames = 0; projectiles = [];   // M2-ENG-03a`
  4. `view/index-11.txt`, render (2 spaces). SEARCH `  drawEffects();` -> REPLACE `  drawEffects();` + newline + `  projectiles.forEach(q => { const o = players[q.owner]; ctx.fillStyle = o ? o.color : '#fff'; ctx.fillRect(q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); });   // M2-ENG-03a: temporary art (a square of the owner's colour)`
- Pitfall: (a) `owner` stores the player's id (a number), not the player object (plain data for M4 rollback); (b) gravity is added to vy before the move, as for players (section 281's y 293.75 after 10 updates depends on it); (c) stepProjectiles reassigns `projectiles` (a `let`): never keep a copy of the array elsewhere; (d) no Math.random in this code (G6).
- Done when: section 281's `M2-ENG-03a:` TODO line passes. G1, G2, G6.

### 72. M3-STAT-01d: tech rate per fighter (ROADMAP M3-STAT-01, part d; spec run 30ee13b; section 280) (moved from Backlog 133 at verify run aa352e1; every SEARCH text re-checked with `grep -cF` at aa352e1: once each; TODO line still TODO-FAIL)
- Lane: Lucas | After: none (edit sites: SAVE_STATS, restartMatch's `p.stats = {` line, onLand's `if (p.techT > 0 || cpuTech) {` line, the match-end save line; item 51 changes other onLand lines, item 61 another restartMatch line: no line shared)
- Why: section 280 at 30ee13b: tumble landings (tech, tech roll, knockdown) are counted nowhere; ROADMAP M3-STAT-01 lists "tech rate" per fighter (Melee's Data screen). Same pattern as lcTry / lcOk (item 56).
- Change (4 blocks):
  1. `view/index-08.txt` (a piece of the SAVE_STATS line). SEARCH `'secs', 'lcTry', 'lcOk'];   // M3-STAT-01c` -> REPLACE `'secs', 'lcTry', 'lcOk', 'techTry', 'techOk'];   // M3-STAT-01c M3-STAT-01d`
  2. `view/index-11.txt`, restartMatch (a piece of one line). SEARCH `lcTry: 0, lcOk: 0 }; p.lastHitBy = -1;` -> REPLACE `lcTry: 0, lcOk: 0, techTry: 0, techOk: 0 }; p.lastHitBy = -1;`
  3. `view/index-07.txt`, onLand (4 spaces). SEARCH `    if (p.techT > 0 || cpuTech) {` -> REPLACE these 3 lines:
     ```
         if (p.stats) p.stats.techTry++;   // M3-STAT-01d: a tumble landing (the training Tech option returned above)
         if (p.techT > 0 || cpuTech) {
           if (p.stats) p.stats.techOk++;   // M3-STAT-01d: teched (tech or tech roll)
     ```
  4. `view/index-12.txt`, the match-end line (a piece of it). SEARCH `'taken', 'lcTry', 'lcOk']) saveData[k][q.fighter] += Math.round(q.stats[k]);` -> REPLACE `'taken', 'lcTry', 'lcOk', 'techTry', 'techOk']) saveData[k][q.fighter] += Math.round(q.stats[k]);`
- Pitfall: (a) count in the non-training branch only (block 3's place); the training Tech option above it returns first; (b) wall and ceiling techs are not counted (Melee's tech rate is ground techs); (c) sanitizeSave needs no change: it loops over SAVE_STATS.
- Done when: section 280's `M3-STAT-01d:` TODO line passes. Sections 262 / 263 / 265 (stats a-c) keep passing. G1, G8 (saved with the other stats).

## Needs owner
1. M2-ENG-01: ANSWERED and DONE on the pipeline side 2026-12-15 (owner decision 37): edit files may target src/*.js (`FILE:` lines, edits/README.md); the harness / check.sh module rules come with the M2-ENG-01 spec.
2. M4-LEGAL-02: ANSWERED 2026-12-15 (owner decision 38: MIT, LICENSE added; a ~$5 supporter cosmetic on the Steam version only, new item M5-REL-01b).
3. M4-LEGAL-01: ANSWERED 2026-12-16 (owner decision 39): the game keeps the name "Stick Melee" ("Melee" is an ordinary word). The other marks are handled by Backlog 132 ("GameCube" -> "Classic").

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist; up to 10, owner decision 31)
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
**[READY] count: 7** (verify run aa352e1: 134 / 133 moved into the pass as items 71 / 72; 135 goes to Benjamin after 71, 138 to Lucas after 72) Earlier: 9 (verify run 5b77197: 132 moved into the pass as item 70) Earlier: **10** (spec run c188536: 131 / 136 / 137 moved into the pass as items 67-69; new 139-141). Order for freshness: 132, 133, 134, 127, 139, 140, 141 (no open item touches their lines), then 130, then 135, 138 (they quote an item not landed yet).
132. M4-LEGAL-01a: moved to the pass as item 70 (verify run 5b77197).
133. M3-STAT-01d: moved to the pass as item 72 (verify run aa352e1).
134. M2-ENG-03a: moved to the pass as item 71 (verify run aa352e1).
127. [READY] M3-ART-04a: settings.quality; "low" = particles x 0.25, no trails, no blood, dpr 1 (ROADMAP M3-ART-04, part a; spec run 14baf7e; section 272). Lane when assigned: Lucas | After: none (edit sites: SETTINGS_DEFAULTS, sanitizeSettings, flashMode's line, spawnParticles, spawnBlood, resize, render's trail line; no open item touches them).
- Why: section 272 at 14baf7e: there is no `settings.quality`; the same fsmash hit at 120 % spawns 17 particles and 25 blood drops at any setting, and resize() always uses dpr 2 (canvas 2560 wide at 1280 CSS px). ROADMAP M3-ART-04 (owner decision 13): a low-quality mode for slow phones. Its done-when "≥ 40 % fewer draw calls" is refined (owner decision 33) to measuring each effect the setting removes, since the stick figures dominate the draw calls. Auto switching and the KEYS-screen button are part b.
- Change (7 blocks):
  1. `view/index-08.txt` (a piece of SETTINGS_DEFAULTS' line). SEARCH `flashes: 'normal', shake: 100 };` -> REPLACE `flashes: 'normal', shake: 100, quality: 'high' };   // M3-ART-04a: quality 'high' | 'low' | 'auto'`
  2. `view/index-08.txt`, sanitizeSettings (2 spaces). SEARCH `  out.flashes = ['normal', 'reduced', 'off'].includes(raw.flashes)` -> REPLACE `  out.quality = ['high', 'low', 'auto'].includes(raw.quality) ? raw.quality : 'high';   // M3-ART-04a` + newline + the SEARCH text unchanged (it is the start of a longer line: keep the rest of that line).
  3. `view/index-08.txt`. SEARCH `function flashMode() {` -> REPLACE `function lowQuality() { try { return settings.quality === 'low'; } catch (e) { return false; } }   // M3-ART-04a (exact name); try: resize() runs before settings exists; part b adds 'auto'` + newline + `function flashMode() {`
  4. `view/index-02.txt`, spawnParticles (2 lines). SEARCH `function spawnParticles(x, y, n, dir = 0, palette = null) {` + newline + `  for (let i = 0; i < n; i++) {` -> REPLACE `function spawnParticles(x, y, n, dir = 0, palette = null) {` + newline + `  if (lowQuality()) n = Math.ceil(n * 0.25);   // M3-ART-04a: particles x 0.25` + newline + `  for (let i = 0; i < n; i++) {`
  5. `view/index-09.txt`, spawnBlood (2 spaces). SEARCH `  if (!settings.blood) return;` -> REPLACE `  if (!settings.blood || lowQuality()) return;   // M3-ART-04a: no blood in low quality`
  6. `view/index-01.txt`, resize (2 spaces). SEARCH `  dpr = Math.min(window.devicePixelRatio || 1, 2);` -> REPLACE `  dpr = Math.min(window.devicePixelRatio || 1, lowQuality() ? 1 : 2);   // M3-ART-04a: dpr capped at 1 in low quality`
  7. `view/index-11.txt`, render (2 spaces). SEARCH `  players.forEach(p => { if (p.stocks > 0) drawTrail(p); });` -> REPLACE `  if (!lowQuality()) players.forEach(p => { if (p.stocks > 0) drawTrail(p); });   // M3-ART-04a: no trails in low quality`
- Pitfall: (a) `settings` is a `const` declared after resize() first runs at load, so lowQuality() must keep its try / catch (a `typeof settings` test throws there too); (b) particles and blood are presentation: do not touch the sim or `p.trail` updates (only drawing); (c) keep `quality` out of any title row (no room at 667x375, M0-UI-01): the button is part b on the KEYS screen.
- Done when: section 272's `M3-ART-04a:` TODO line passes (default high, sanitize high / low / auto else high; low: particles <= 40 % of high and > 0, no blood, fewer strokes in the swing, canvas 1280 wide at devicePixelRatio 2). G1, G2, G8 (setting persists through sanitizeSettings / saveSettings; listed in the export, which writes all of `settings`).
130. [READY] M3-ART-04b: the KEYS-screen quality button and "auto" quality (ROADMAP M3-ART-04, part b; spec run deca1ce; section 275). Lane when assigned: Lucas | After: M3-ART-04a (block 5 quotes item 127's lowQuality line; edit sites: the KEYS markup row, refreshControls' toggle line, the c-autoLC bindTap, MENU_ITEMS.controls, lowQuality, loop; no open item touches them).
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
135. [READY] M2-ENG-03b: projectile hits: queued in the hit pass, blocked by shields, no hitlag or pushback for the owner (ROADMAP M2-ENG-03, part b; spec run 30ee13b; section 283). Lane when assigned: same lane as 134 | After: M2-ENG-03a (block 1 quotes item 134's stepProjectiles; edit sites: after stepProjectiles, view/index-05.txt; before the `hitEvents.splice(0)` line, view/index-10.txt).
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
138. [READY] M3-STAT-01e: move use counts per fighter, the data for "most-used move" (ROADMAP M3-STAT-01, part e; spec run 30ee13b; section 285). Lane when assigned: same lane as 133 | After: M3-STAT-01d (blocks 2 and 4 quote item 133's new text; edit sites: restartMatch's stats line, startAttack's `p.attackType = type;` line, sanitizeSave's `const out` line, the match-end save line).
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
139. [READY] M2-STG-03a: "Dream Fields", Melee's Dream Land layout as stage data (ROADMAP M2-STG-03, part a; spec run c188536; section 286). Lane when assigned: Benjamin or Lucas | After: none (edit site: a new line above `const STAGE_KEYS = Object.keys(STAGES);`, view/index-01.txt; no open item touches that line; item 140 inserts above the same line: both keep it, so either order works).
- Why: section 286 at c188536: STAGES has battlefield and fd only. Melee data (SmashWiki "Dream Land N64", community stage-data spreadsheets): main stage edges +-77.27 (154.54 x 5.26 = 812.8 wide), blast zones left -255, right 255, top 250, bottom -123 (STAGES `blast` is in Melee units, like battlefield's), side platforms 30.14 high, top platform 51.43 high and 38.04 wide. Heights use the factor our battlefield platforms already use (118 / 27.2 = 4.338): side dy 131, top dy 223; widths x 5.26, made symmetric: side 160 at dx 84 / 568.8, top 200 at dx 306.4. Measured with this data injected by the harness: usmash KO 140 % on battlefield -> 160 % here, fsmash 100 -> 105 (ROADMAP's ">= 15 %" was an estimate; Melee's zones give +14 %: GDD deviations row added).
- Change (1 block): `view/index-01.txt`. SEARCH `const STAGE_KEYS = Object.keys(STAGES);` -> REPLACE with these 2 lines:
  ```
  STAGES.dreamfields = { name: 'Dream Fields', blast: [-255, 255, 250, -123], main: { w: 812.8 }, spawns: [-162, 162, -81, 81], plats: [{ dx: 84, dy: 131, w: 160 }, { dx: 568.8, dy: 131, w: 160 }, { dx: 306.4, dy: 223, w: 200 }] };   // M2-STG-03a: Melee Dream Land layout (SmashWiki; heights x 4.338 as battlefield, widths x 5.26)
  const STAGE_KEYS = Object.keys(STAGES);
  ```
- Pitfall: (a) a separate line ABOVE STAGE_KEYS (so the title Stage button and sanitizeSettings see it); do not edit the long STAGES line (items 66 / 68 quote it); (b) the key is `dreamfields` and the name "Dream Fields": never "Dream Land" (a Nintendo mark, M4-LEGAL-01); (c) no wind yet (part b, hazards toggle).
- Done when: section 286's `M2-STG-03a:` TODO line passes; sections 37 / 273 / 274 / 276, section 19 and the 100-match fuzz (it runs every STAGE_KEYS entry) keep passing. G1, G2, G3 (`node tools/browser-check.js`: the stage fits the screen).
140. [READY] M2-STG-04a: "Fountain Steps", Melee's Fountain of Dreams layout as stage data, side platforms still (ROADMAP M2-STG-04, part a; spec run c188536; section 287). Lane when assigned: Benjamin or Lucas | After: none (edit site: a new line above `const STAGE_KEYS = Object.keys(STAGES);`, view/index-01.txt, as item 139; either order works).
- Why: section 287 at c188536: no such stage. Melee data (SmashWiki "Fountain of Dreams", stage-data spreadsheets): main edges +-63.35 (126.7 x 5.26 = 666.4), blast [-198.75, 198.75, 202.5, -146.25], top platform 42.75 high, x +-14.25 (w 150, dy 185.5 with the battlefield height factor 4.338), side platforms x 28 .. 49.5 (w 113.1, 13.85 in from each edge: dx 72.9 / 480.4). In Melee the side platforms rise and sink; here they stand still at height 20 (dy 86.8, estimate) until part b gives them `motion` (after item 66).
- Change (1 block): `view/index-01.txt`. SEARCH `const STAGE_KEYS = Object.keys(STAGES);` -> REPLACE with these 2 lines:
  ```
  STAGES.fountain = { name: 'Fountain Steps', blast: [-198.75, 198.75, 202.5, -146.25], main: { w: 666.4 }, spawns: [-133, 133, -67, 67], plats: [{ dx: 72.9, dy: 86.8, w: 113.1 }, { dx: 480.4, dy: 86.8, w: 113.1 }, { dx: 258.2, dy: 185.5, w: 150 }] };   // M2-STG-04a: Melee Fountain of Dreams layout (SmashWiki); side platforms still (motion = part b)
  const STAGE_KEYS = Object.keys(STAGES);
  ```
- Pitfall: as item 139: its own line above STAGE_KEYS; key `fountain`, name "Fountain Steps" (never the Melee name).
- Done when: section 287's `M2-STG-04a:` TODO line passes; sections 37 / 273 / 274 / 276, section 19 and the 100-match fuzz keep passing. G1, G2, G3.
141. [READY] M3-STAT-03a: versus records (wins between each pair of fighters) and matches per stage in saveData (ROADMAP M3-STAT-03, part a; spec run c188536; section 288). Lane when assigned: Lucas | After: none (edit sites: sanitizeSave's last 3 lines (`  return out;` + `}` + `let saveData = ...`), view/index-08.txt; showOver's `writeSave(); if (storageFull) ...` piece, view/index-12.txt. Items 133 / 138 change other lines of sanitizeSave and another piece of the match-end line: no SEARCH text shared).
- Why: section 288 at c188536: saveData counts per fighter only. Melee's "Vs. Records": wins between each pair of fighters and the most-played stages (ROADMAP M3-STAT-03). The Records screen that shows them comes with M3-UI-02.
- Change (2 blocks):
  1. `view/index-08.txt`, sanitizeSave's end (3 lines). SEARCH
     ```
       return out;
     }
     let saveData = sanitizeSave(null), storageFull = false;   // M3-SAVE-01b (exact names)
     ```
     -> REPLACE
     ```
       const R = raw && typeof raw === 'object' ? raw : {}, num = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
       out.vs = {}; for (const f of FIGHTER_KEYS) out.vs[f] = clean(R.vs && typeof R.vs === 'object' ? R.vs[f] : null);   // M3-STAT-03a: vs[winner][loser] = wins (exact names)
       out.stages = {}; for (const k of STAGE_KEYS) out.stages[k] = num(R.stages && typeof R.stages === 'object' ? R.stages[k] : 0);   // M3-STAT-03a: matches per stage
       return out;
     }
     let saveData = sanitizeSave(null), storageFull = false;   // M3-SAVE-01b (exact names)
     ```
  2. `view/index-12.txt`, showOver (a piece of the match-end line). SEARCH `writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }` -> REPLACE `if (players.some(q => !isCpu(q))) { const w = players.filter(q => q.stocks > 0), l = players.find(q => q.stocks <= 0); if (w.length === 1 && l && saveData.vs[w[0].fighter] && l.fighter in saveData.vs[w[0].fighter]) saveData.vs[w[0].fighter][l.fighter]++; if (currentStage in saveData.stages) saveData.stages[currentStage]++; }   /* M3-STAT-03a */ writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }`
- Pitfall: (a) block 2 sits inside the existing `if (gameMode !== 'training') {` (training never counts) and must stay before `writeSave()`; (b) count a win only when exactly one player has stocks left (a time-out with both alive counts the stage, no win); (c) `vs` / `stages` are objects, not in SAVE_STATS; (d) use `clean` (it is declared above in sanitizeSave) for each row: it keeps whole counts >= 0 for FIGHTER_KEYS only.
- Done when: section 288's `M3-STAT-03a:` TODO line passes; sections 250 / 258 / 262-265 (save) keep passing. G1, G8.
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

## Next for Harper to draft (in order)
Copy each anchor line from the view/ chunk as it is NOW (lines change when items land: `function onLand(p, was) {` since item 51), and end every ANCHOR block with a line `>>>>>>> ANCHOR`. A draft gives its SEARCH / REPLACE blocks and the numbers its test checks, not only anchors. Skip any ID already assigned above or [READY] in the Backlog. Lessons: say exactly how a draft is measured; a family "exit" draft first lists the invariants that fail today.
1. M4-DET-01a (redraft; CI rejected the 08:25 draft for a stale onLand anchor): per-slot CPU streams (`cpuRng[slot]`, mulberry32, seeded at restartMatch from Math.random so the harness stays deterministic) with `cpuRand(c)`; list every `Math.random()` in the sim (26 in cpuThink, 2 in onLand, 1 in cpuOosGrab, 2 in simStep's wall / ceiling tech at 30ee13b: recount) split into parts of at most 8 blocks, and list the CPU tuning tests (sections 200, 227-239) whose counts can move: the reviewer measures them on the draft.
2. M2-ENG-03c: projectile vs projectile clank and powershield reflection (ROADMAP M2-ENG-03: "clanks with another projectile", "gets powershield-reflected": owner and vx flip, damage x the reflector's factor). After Backlog 134 / 135: quote their stepProjectiles / projectileHits.
3. M2-STG-04b: Fountain Steps' side platforms rise and sink (item 66's `motion`, after item 66 and Backlog 140): the two move out of phase, so the motion needs a `phase` (sin(2 PI matchFrames / period + phase)); give the Melee heights / timing with their source or a logged estimate.
4. M2-STG-03b: Dream Fields wind (ROADMAP M2-STG-03: every 20 s a 4 s wind pushes everyone 1.2 units per frame, alternating sides) behind a `settings.hazards` toggle (default off, competitive), a pure function of matchFrames; after Backlog 139.
5. M0-INPUT-03d is reviewer work (re-measure tools/latency-check.js after items 59-62): do not draft it.

## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- If your lane has no open item AND 6 drafts already wait, create no file at all. Never write `ITEM: SKIPPED none`: CI rejects it (SKIPPED needs a real item ID).
- A SKIPPED note is an edit file `ITEM: SKIPPED <ID>` followed by `CHANGELOG:` and bullets (bullets straight after the ITEM line are accepted too since spec run 048518d), and no blocks.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
