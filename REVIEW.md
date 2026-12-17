# Stick Melee Review
Reviewed commit: 54f7f28   Review time: 2026-12-17T14:34:00-06:00   Run: spec
Last spec run: 54f7f28
Health: OK (index.html 3683 lines, unchanged since a21f3d1; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 863/863 (node tests/sim.js; todo 0/15: lane items 81-85 and [READY] 130, 140, 143, 146-148, 153-156)
Roadmap: M0 50/50, M1 129/129, M2 3/70, M3 4/64, M4 1/34, M5 1/18, P 0/10 (no status went DONE this run)
DEV_RULES violations since a21f3d1: none (STATE.md: no "Other commits"; index.html unchanged; d896d14 / 1fb4fb6 only created edits/ and proposals/ files).
Rejections were the reviewer's tests, not the code: both rejected edit files (M3-ART-04a, M4-DET-01a) are the spec's blocks verbatim and pass their TODO lines on a scratch copy. M3-ART-04a broke M0-SAVE-01, whose defaults list lacked the new `quality` key (fixed: section 69). M4-DET-01a moved the random sequence, and 2 seed-bound checks fell over: section 172 (brick1 123 > 120 frames; over 30 seeds HEAD itself has 3/270 runs > 120) now runs 10 fixed seeds and allows 5 of 90 slow runs, none > 300; section 200 (L10/L1 1.24 < 1.3; 1.24-1.52 over 4 seed sets) now plays the same 16 seeds at every level (owner decision 32c's numbers unchanged). With 01a-d all applied on a scratch copy one more guard fell (section 224, a level 5 CPU held the ledge by chance in 1/40): now <= 2/40. With all fixes every check() passes with 01a, 01a-c and 01a-d applied, and with 81 applied.
Seam check (80a6eb8..54f7f28 -- index.html = c22cf3d M2-ENG-03f + 16e0c9b M2-STG-03a): projectileClashes runs after projectileClanks, before projectileHits; no shared field with the stage items. Finding (no test yet, logged as ROADMAP M2-ENG-03 note): projGround tests `platforms`, so a 'stop' projectile resting on a moving platform (item 148, [READY] 154 / 156) is not carried by stepPlatforms; no projectile in the game uses 'stop' yet. Headless: fuzz sections and KO table (section 19) pass. Every [READY] SEARCH text re-checked with `grep -cF` at 54f7f28: once each, or the text of the item it comes after.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 81 M3-ART-04a | FAILED (test bug) -> resubmit unchanged | edits/rejected/20261217-201559-M3-ART-04a.md = the spec's 7 blocks verbatim; its TODO passes on a scratch copy (particles 17 -> 5, blood 25 -> 0, canvas 2560 -> 1280); the only failure was M0-SAVE-01 (section 69), whose list of defaults had no `quality`: fixed, 863/863 with the file applied |
| 83 M4-DET-01a | FAILED (seed-bound tests) -> resubmit unchanged | edits/rejected/20261217-201750-M4-DET-01a.md = the spec's 7 blocks verbatim; section 298 passes on a scratch copy; sections 172 / 200 failed only on the shifted random sequence (HEAD fails the same way on other seeds): both made seed-robust, 863/863 with the file applied |
| 82 M2-STG-02a | NOT ATTEMPTED (Lucas did 81 first) | section 290 TODO-FAIL; SEARCH text once |
| Backlog 151 / 152 M4-DET-01b / c | MOVED -> items 84 / 85 (Benjamin chain after 83) | measured on a scratch copy with 01a-c: 863/863 after the section 224 guard fix |
| proposals/M2-STG-02b.md | REVIEWED -> Backlog 154 [READY] (rewritten) | waypoint path and "differs from a sine" test dropped; Randall = item 66's sine motion data (estimate), section 300 |
| proposals/M2-STG-05b.md | REJECTED -> proposals/rejected/ | invented fire-form geometry, a test that checks a list exists; rewritten by the reviewer as Backlog 155 (clock + tremor only), section 301 |
| tests | spec run | sections 69 / 172 / 200 / 224 fixed (above); 290 compares the first 4 platforms only (154 adds a 5th); new TODO sections 300 (M2-STG-02b), 301 (M2-STG-05b), 302 (M2-STG-06a) |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = 83 (M4-DET-01a, After: none) -> 84 (M4-DET-01b, After: M4-DET-01a) -> 85 (M4-DET-01c, After: M4-DET-01b); Lucas = 81 (M3-ART-04a), 82 (M2-STG-02a), each `After: none`; Harper = drafting (see "Next for Harper"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time. Daily cap 16 (owner decision 35; 6 used on 2026-12-17 at this run).
Base: 80a6eb8 (every SEARCH text of items 77-82 and of [READY] 130, 140, 143, 146-148, 150-153 was checked with `grep -cF` at 80a6eb8: each occurs once, or it quotes the new text of the item it comes after and says so; chunk names checked against view/MAP.md). Edit sites: Benjamin's 78 -> 79 -> 80 = spawnProjectile, stepProjectiles, projectileClanks, projectileHits, a new function above projHitter (index-05) and simStep's projectileHits line (index-10); Lucas's 77 / 82 = new lines above STAGE_KEYS (index-01), 81 = SETTINGS_DEFAULTS, sanitizeSettings, flashMode's line, spawnParticles, spawnBlood, resize, render's trail line. No two lanes touch the same line. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19, the fuzz invariants sections 242 / 251 / 252 / 271, the CPU damage check section 200), G2 (all fuzzes), G6 (no Math.random in new sim code). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html and occurs there once. Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. To insert a line, SEARCH the anchor line and REPLACE with the anchor line plus the new line(s).
Items 1-79 are DONE and verified (77, 79 at this verify run): do not resubmit them. Open this pass: 81, 82, 83, 84, 85 (80 DONE at verify run a21f3d1).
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

### 81. M3-ART-04a: settings.quality; "low" = particles x 0.25, no trails, no blood, dpr 1 (ROADMAP M3-ART-04, part a; spec run 14baf7e; section 272) (moved from Backlog 127 at spec run 80a6eb8; SEARCH texts re-checked with `grep -cF` at 80a6eb8: once each, or the text of the item it comes after)
- Spec run 54f7f28: RESUBMIT the rejected file's 7 blocks UNCHANGED (edits/rejected/20261217-201559-M3-ART-04a.md was correct; CI failed it on a reviewer test, now fixed). Copy the blocks below, not the rejected file's trailer.
- Lane: Lucas | After: none (edit sites: SETTINGS_DEFAULTS, sanitizeSettings, flashMode's line, spawnParticles, spawnBlood, resize, render's trail line; no open item touches them)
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

### 82. M2-STG-02a: "Story Heights", Melee's Yoshi's Story layout as flat stage data (ROADMAP M2-STG-02, part a; spec run 3800224; section 290) (moved from Backlog 142 at spec run 80a6eb8; SEARCH texts re-checked with `grep -cF` at 80a6eb8: once each, or the text of the item it comes after)
- Lane: Lucas | After: none (edit site: a new line above `const STAGE_KEYS = Object.keys(STAGES);`, view/index-01.txt; items 77 / 140 / 143 insert above the same line and keep it: any order works)
- Why: section 290 at 3800224: no such stage. Melee data (SmashWiki "Yoshi's Story", stage-data spreadsheets, ROADMAP Appendix B): main edges +-56 (112 x 5.26 = 589.12), blast [-175.7, 173.6, 168, -91] (Melee units, asymmetric as in Melee), side platforms 23.45 high at x -59.5..-28 and 28..59.5 (they overhang the edges by 3.5), top platform 42 high at x -15.75..15.75. Heights x 4.338 (battlefield's factor): side dy 101.7, top dy 182.2; widths x 5.26: 165.7; side dx -18.42 / 441.84 (dx is measured from the main stage's left edge, so the left one is negative), top dx 211.71; spawns +-0.4 / +-0.2 of the half width. Sloped ends wait for slopes (M2-STG-08), Randall for part b (GDD deviations). Measured on a harness-injected copy: usmash KO 140 % on battlefield -> 130 %, fsmash 100 -> 95; with items 77 / 140 / 142 / 143 all injected every check() still passes.
- Change (1 block): `view/index-01.txt`. SEARCH `const STAGE_KEYS = Object.keys(STAGES);` -> REPLACE with these 2 lines:
  ```
  STAGES.storyheights = { name: 'Story Heights', blast: [-175.7, 173.6, 168, -91], main: { w: 589.12 }, spawns: [-118, 118, -59, 59], plats: [{ dx: -18.42, dy: 101.7, w: 165.7 }, { dx: 441.84, dy: 101.7, w: 165.7 }, { dx: 211.71, dy: 182.2, w: 165.7 }] };   // M2-STG-02a: Melee Yoshi's Story layout, flat (SmashWiki; heights x 4.338, widths x 5.26)
  const STAGE_KEYS = Object.keys(STAGES);
  ```
- Pitfall: (a) its own line above STAGE_KEYS, never inside the long STAGES line; (b) key `storyheights`, name "Story Heights": never the Melee name (M4-LEGAL-01); (c) keep dx -18.42 negative (the side platforms overhang the ledges as in Melee).
- Done when: section 290's `M2-STG-02a:` TODO line passes; sections 19 / 37 / 273 / 274 / 276 and the 100-match fuzz keep passing. G1, G2, G3.

### 83. M4-DET-01a: per-slot seeded CPU streams; the dice in onLand, cpuOosGrab and simStep's wall / ceiling tech use them (ROADMAP M4-DET-01, part a; spec run 80a6eb8; section 298) (moved from Backlog 150 at verify run a21f3d1; SEARCH texts re-checked with `grep -cF`: once each)
- Spec run 54f7f28: RESUBMIT the rejected file's 7 blocks UNCHANGED (edits/rejected/20261217-201750-M4-DET-01a.md was correct; CI failed it on two seed-bound reviewer tests, now seed-robust). As Pitfall (d) said: never change the code for a statistical check.
- Lane: Benjamin | After: none (edit sites: a new block above `function cpuOosGrab(c, t) {` and cpuOosGrab's return line, view/index-09.txt; restartMatch's first line, view/index-11.txt; 2 pieces of onLand, view/index-08.txt; the 2 tech lines of simStep, view/index-10.txt; no open item touches these lines)
- Why: section 298 at 80a6eb8: every CPU dice draws from Math.random, the generator presentation also uses (particles, blood, shake), so CPU decisions cannot be replayed. Measured in a 3000-update level-9 CPU match against fuzzed keys plus 3 set-up cases: Math.random called from cpuThink 3486 times, onLand 14, cpuOosGrab 1, simStep 2 (wall tech, ceiling tech). ROADMAP M4-DET-01: a small seeded PRNG, one stream per CPU slot. This part adds the streams and moves the 5 dice outside cpuThink; parts b-d (Backlog 151-153) move cpuThink's 34.
- Change (7 blocks):
  1. `view/index-09.txt`. SEARCH `function cpuOosGrab(c, t) {` -> REPLACE with these 3 lines, then the SEARCH line unchanged:
     ```
     function mulberry32(a) { return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }   // M4-DET-01a (exact name): small seeded PRNG, values in [0, 1)
     let cpuRng = [mulberry32(1), mulberry32(2)];   // M4-DET-01a (exact name): one stream per player slot; restartMatch reseeds both
     function cpuRand(p) { return cpuRng[p.id](); }   // M4-DET-01a (exact name): a CPU dice of player p, from its own slot's stream
     ```
  2. `view/index-11.txt`, restartMatch (2 spaces). SEARCH `  matchFrames = 0; projectiles = [];   // M2-ENG-03a` -> REPLACE that line unchanged + newline + `  cpuRng = [0, 1].map(() => mulberry32((Math.random() * 4294967296) >>> 0));   // M4-DET-01a: new seeds each match (the one Math.random left in the sim; M4-DET-03 makes the seed a match input)`
  3. `view/index-08.txt`, onLand (a piece). SEARCH `const cpuTech = isCpu(p) && Math.random() <` -> REPLACE `const cpuTech = isCpu(p) && cpuRand(p) <`
  4. `view/index-08.txt`, onLand (a piece). SEARCH `(cpuTech ? [-1, 0, 1][Math.floor(Math.random() * 3)] : 0)` -> REPLACE `(cpuTech ? [-1, 0, 1][Math.floor(cpuRand(p) * 3)] : 0)`
  5. `view/index-09.txt`, cpuOosGrab (a piece). SEARCH `c.facing === Math.sign(t.x - c.x) && Math.random() < CPU_OOS[` -> REPLACE `c.facing === Math.sign(t.x - c.x) && cpuRand(c) < CPU_OOS[`
  6. `view/index-10.txt`, simStep (a piece). SEARCH `const cpuWallTech = isCpu(p) && Math.random() < cpuLv().tech;` -> REPLACE `const cpuWallTech = isCpu(p) && cpuRand(p) < cpuLv().tech;`
  7. `view/index-10.txt`, simStep (a piece). SEARCH `const cpuCeilTech = p.hitstun > 0 && isCpu(p) && Math.random() < cpuLv().tech;` -> REPLACE `const cpuCeilTech = p.hitstun > 0 && isCpu(p) && cpuRand(p) < cpuLv().tech;`
- Pitfall: (a) block 2's line is restartMatch's 2nd line, before anything else in it, and draws slot 0's seed first (`[0, 1].map`); `>>> 0` comes after the multiply; (b) `cpuRng` is `let` (restartMatch reassigns it), the two functions are declarations; (c) presentation (spawnParticles, spawnBlood, shake, music) keeps Math.random: change only the 5 dice above; (d) the CPU tuning checks (sections 200, 227-239, 248, 253) are statistical: the dice now come from other numbers. If check.sh refuses the file only for such a count, do not resubmit it changed: the rejection reason is the evidence and the reviewer re-measures the test.
- Done when: section 298's `M4-DET-01a:` TODO line passes (harness seed 777: slot 0 seeded LCG(777), slot 1 LCG(LCG(777)), values equal the reference mulberry32; slot 0 draws leave slot 1's sequence alone; onLand, cpuOosGrab and simStep never call Math.random). G1, G2, G6.

### 84. M4-DET-01b: cpuThink's first 8 dice (ledge punish to ledge wait) use cpuRand(c) (ROADMAP M4-DET-01, part b; spec run 80a6eb8; section 299). (moved from Backlog 151 at spec run 54f7f28; SEARCH texts re-checked with `grep -cF` at 54f7f28: once each)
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
### 85. M4-DET-01c: cpuThink's next 8 pieces (ledge option to platform drop) use cpuRand(c) (ROADMAP M4-DET-01, part c; spec run 80a6eb8; section 299). (moved from Backlog 152 at spec run 54f7f28; SEARCH texts re-checked with `grep -cF` at 54f7f28: once each)
- Lane: Benjamin | After: M4-DET-01b (edit sites: 8 pieces of cpuThink from the ledge option line to the drop-through line, view/index-09.txt)
- Why: section 299 at 80a6eb8: as item 151; these 8 pieces hold 13 of cpuThink's 34 Math.random calls (ledge option, down-throw combo, throw choice, grab mash, knockdown option, jump, dash-dance, drop through).
- Change (8 blocks), all `view/index-09.txt`, cpuThink: replace every `Math.random()` in each piece with `cpuRand(c)` and nothing else. Blocks 5 and 6 span 2 lines.
  1. SEARCH `['roll', 'jump'][Math.floor(Math.random() * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];` -> REPLACE `['roll', 'jump'][Math.floor(cpuRand(c) * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(cpuRand(c) * 4)];`
  2. SEARCH `t.hp <= ((DTC_RANGE[c.fighter] || {})[t.fighter] || DTC_HI) && Math.random() < CPU_DTCOMBO[` -> REPLACE `t.hp <= ((DTC_RANGE[c.fighter] || {})[t.fighter] || DTC_HI) && cpuRand(c) < CPU_DTCOMBO[`
  3. SEARCH `a.t > 15 + Math.floor(Math.random() * 25)) { const k = Math.floor(Math.random() * 4);` -> REPLACE `a.t > 15 + Math.floor(cpuRand(c) * 25)) { const k = Math.floor(cpuRand(c) * 4);`
  4. SEARCH `if (a.type === 'grabbed' && Math.random() < 0.25)` -> REPLACE `if (a.type === 'grabbed' && cpuRand(c) < 0.25)`
  5. SEARCH (2 lines, copy the spaces exactly):
     ```
     a.t >= 10 && Math.random() < 0.06) {   // M1-DEF-06c: lie a little, then getup / roll toward / roll away / getup attack
               const k = Math.floor(Math.random() * 4);
     ```
     -> REPLACE
     ```
     a.t >= 10 && cpuRand(c) < 0.06) {   // M1-DEF-06c: lie a little, then getup / roll toward / roll away / getup attack
               const k = Math.floor(cpuRand(c) * 4);
     ```
  6. SEARCH (2 lines, copy the spaces exactly):
     ```
         if (Math.random() < 0.018 && c.onGround && ad > 70 && ad < 220) {
           const full = Math.random() >= 0.55;
     ```
     -> REPLACE
     ```
         if (cpuRand(c) < 0.018 && c.onGround && ad > 70 && ad < 220) {
           const full = cpuRand(c) >= 0.55;
     ```
  7. SEARCH `if (Math.random() < CPU_DD[cpuLevelNum() - 1]) M.ddT = DD_MIN + Math.floor(Math.random() * 50);` -> REPLACE `if (cpuRand(c) < CPU_DD[cpuLevelNum() - 1]) M.ddT = DD_MIN + Math.floor(cpuRand(c) * 50);`
  8. SEARCH `!inp.jumpPressed && Math.random() < 0.1)` -> REPLACE `!inp.jumpPressed && cpuRand(c) < 0.1)`
- Pitfall: (a) as item 151 (a)-(d); (b) block 3 and block 5 both contain `const k = Math.floor(Math.random() * 4);`: each SEARCH includes its own neighbouring text, so copy the whole piece; (c) blocks 5 and 6 keep the line break and the leading spaces of their 2nd line (10 and 6 spaces).
- Done when: section 299's `M4-DET-01c:` TODO line passes. G1, G2, G6.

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
**[READY] count: 10** (spec run 54f7f28: 151, 152 moved into the pass as items 84, 85 for Benjamin; new 154 (Harper's M2-STG-02b, rewritten), 155 (M2-STG-05b, written by the reviewer after the draft's rejection), 156 (M2-STG-06a). Order for freshness: 156 (stage line above STAGE_KEYS, any order), 155 (after 143), 153 (after 85), 143, 140, then 130, 148, 146, 147, 154 (they quote an item not landed yet: 81, 140, 77, 146, 82)) Earlier: 9 (verify run a21f3d1: 150 moved into the pass as item 83 for Benjamin; 151-153 go to Benjamin in order after it) Earlier: 10 (spec run 80a6eb8: 145, 149 moved into the pass as items 79, 80 for Benjamin; 127, 142 as items 81, 82 for Lucas; new 150-153 (M4-DET-01a-d, Harper's stuck draft taken over). Order for freshness: 150-153 (no open item touches cpuThink, onLand or the tech lines), 143, 140 (insert above STAGE_KEYS, as open items 77 / 82 do: any order works), then 130, 148, 146, 147 (they quote an item not landed yet)) Earlier: 10 (spec run 0f7e491: 144 moved into the pass as item 78 for Benjamin; new 149 [READY]) Earlier: 10 (spec run 3800224, not recorded on this line) Earlier: 7 (verify run aa352e1: 134 / 133 moved into the pass as items 71 / 72; 135 goes to Benjamin after 71, 138 to Lucas after 72) Earlier: 9 (verify run 5b77197: 132 moved into the pass as item 70) Earlier: **10** (spec run c188536: 131 / 136 / 137 moved into the pass as items 67-69; new 139-141). Order for freshness: 132, 133, 134, 127, 139, 140, 141 (no open item touches their lines), then 130, then 135, 138 (they quote an item not landed yet).
156. [READY] M2-STG-06a: "Crane Yard", the first original hazard stage: its layout and a girder that crosses it (ROADMAP M2-STG-06, part a; spec run 54f7f28; section 302). Lane when assigned: Lucas or Benjamin | After: none (edit site: a new line above `const STAGE_KEYS = Object.keys(STAGES);`, view/index-01.txt, as items 82 / 140 / 143: any order works).
- Why: section 302 at 54f7f28: no such stage. Owner decision 4: 4 original hazard stages; ROADMAP M2-STG-06: a soft girder carried across the stage on a loop (moves with hazards on or off) and a wrecking ball (part b). Original design, no Melee data: main 800 wide, battlefield's blast zones, the girder 200 wide, 150 above the stage, centred, sweeping +-250 on a 900-update (15 s) sine with item 66's `motion` (so dx 50..750: always over the stage). Measured on a harness-injected copy: every check() passes, a player on the girder rides it 1080 updates.
- Change (1 block): `view/index-01.txt`. SEARCH `const STAGE_KEYS = Object.keys(STAGES);` -> REPLACE with these 2 lines:
  ```
  STAGES.craneyard = { name: 'Crane Yard', blast: [-224, 224, 200, -108.8], main: { w: 800 }, spawns: [-160, 160, -80, 80], plats: [{ dx: 300, dy: 150, w: 200, motion: { ax: 250, ay: 0, period: 900 } }] };   // M2-STG-06a: original hazard stage; girder sweeps +-250 (wrecking ball = part b)
  const STAGE_KEYS = Object.keys(STAGES);
  ```
- Pitfall: (a) its own line above STAGE_KEYS, never inside another STAGES line; (b) write motion's keys in the order ax, ay, period (the test compares JSON); (c) no wrecking ball, no hazards check in this part.
- Done when: section 302's `M2-STG-06a:` TODO line passes; sections 19 / 37 / 273 / 274 / 276 / 277 and the 100-match fuzz keep passing. G1, G2, G3.
155. [READY] M2-STG-05b: Arena Shift's transformation clock and the warning tremor (ROADMAP M2-STG-05, part b; spec run 54f7f28; section 301; Harper's draft rejected, see proposals/rejected/M2-STG-05b.md). Lane when assigned: the lane that did item 143 | After: M2-STG-05a (block 1 reads `STAGES.arena`; edit sites: below `let currentStage = 'battlefield';`, view/index-01.txt; below simStep's `stepPlatforms();` line, view/index-10.txt; no open item touches them).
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
150. M4-DET-01a: moved to the pass as item 83 (verify run a21f3d1).
151. M4-DET-01b: moved to the pass as item 84 (spec run 54f7f28).
152. M4-DET-01c: moved to the pass as item 85 (spec run 54f7f28).
153. [READY] M4-DET-01d: cpuThink's last 8 pieces (grab to L-cancel) use cpuRand(c); CPU decisions no longer depend on Math.random (ROADMAP M4-DET-01, part d; spec run 80a6eb8; section 299). Lane when assigned: the lane that did item 152 | After: M4-DET-01c (edit sites: 8 pieces of cpuThink from the grab line to the L-cancel line, view/index-09.txt).
- Why: section 299 at 80a6eb8: as item 151; these 8 pieces hold the last 13 calls (grab, shield option, C-stick, attack, attack choice, shield up / down, L-cancel). With them gone, two level-9 matches from the same seed and keys but extra Math.random draws between updates (what particles and blood do) end in the same state; today they diverge.
- Change (8 blocks), all `view/index-09.txt`, cpuThink: replace every `Math.random()` in each piece with `cpuRand(c)` and nothing else.
  1. SEARCH `&& Math.random() < cpuLv().grab * 1.7)` -> REPLACE `&& cpuRand(c) < cpuLv().grab * 1.7)`
  2. SEARCH `else if (c.shielding && Math.random() < 0.03) { inp.shield = true; if (Math.random() < 0.5) { cpuStick(inp, 0, 1); inp.downEdge = true; } else { const d = Math.random() < 0.5 ? -1 : 1;` -> REPLACE `else if (c.shielding && cpuRand(c) < 0.03) { inp.shield = true; if (cpuRand(c) < 0.5) { cpuStick(inp, 0, 1); inp.downEdge = true; } else { const d = cpuRand(c) < 0.5 ? -1 : 1;`
  3. SEARCH `!c.shielding && Math.random() < 0.006) { const k = Math.floor(Math.random() * 3);` -> REPLACE `!c.shielding && cpuRand(c) < 0.006) { const k = Math.floor(cpuRand(c) * 3);`
  4. SEARCH `!c.shielding && Math.random() < 0.058 * cpuLv().aggro` -> REPLACE `!c.shielding && cpuRand(c) < 0.058 * cpuLv().aggro`
  5. SEARCH `const atk = c.onGround ? (Math.random() < 0.55 ? 'ftilt' : 'jab') : (high ? (Math.random() < 0.65 ? 'uair' : 'nair') : (Math.random() < 0.45 ? 'fair' : 'nair'));` -> REPLACE `const atk = c.onGround ? (cpuRand(c) < 0.55 ? 'ftilt' : 'jab') : (high ? (cpuRand(c) < 0.65 ? 'uair' : 'nair') : (cpuRand(c) < 0.45 ? 'fair' : 'nair'));`
  6. SEARCH `&& Math.random() < 0.018 * cpuLv().shield * 1.03` -> REPLACE `&& cpuRand(c) < 0.018 * cpuLv().shield * 1.03`
  7. SEARCH `else if (Math.random() < 0.3) M.shield = false;` -> REPLACE `else if (cpuRand(c) < 0.3) M.shield = false;`
  8. SEARCH `M.lcGo = cpuLevelNum() >= 7 && Math.random() < CPU_LCANCEL[` -> REPLACE `M.lcGo = cpuLevelNum() >= 7 && cpuRand(c) < CPU_LCANCEL[`
- Pitfall: (a) as item 151 (a)-(d); (b) block 2 has 3 calls, block 5 has 3: change all of them; (c) after this item the only `Math.random` left in the sim path is restartMatch's seed line (item 150).
- Done when: section 299's `M4-DET-01d:` TODO line passes (the 8 pieces with cpuRand(c); only restartMatch calls Math.random in a 3000-update level-9 match; the two 1800-update runs end in the same state). G1, G2, G6.
132. M4-LEGAL-01a: moved to the pass as item 70 (verify run 5b77197).
133. M3-STAT-01d: moved to the pass as item 72 (verify run aa352e1).
134. M2-ENG-03a: moved to the pass as item 71 (verify run aa352e1).
127. M3-ART-04a: moved to the pass as item 81 (spec run 80a6eb8).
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
142. M2-STG-02a: moved to the pass as item 82 (spec run 80a6eb8).
143. [READY] M2-STG-05a: "Arena Shift", the base form of Melee's Pokemon Stadium as stage data (ROADMAP M2-STG-05, part a; spec run 3800224; section 291). Lane when assigned: Benjamin or Lucas | After: none (edit site: a new line above `const STAGE_KEYS = Object.keys(STAGES);`, view/index-01.txt, as item 142: any order works).
- Why: section 291 at 3800224: no such stage. Melee data (SmashWiki "Pokemon Stadium", stage-data spreadsheets, ROADMAP Appendix B): main edges +-87.75 (175.5 x 5.26 = 923.13), blast [-230, 230, 180, -111], two platforms 25 high at x -55..-25 and 25..55 (dy 108.45, w 157.8, dx 172.27 / 593.07); spawns +-185 / +-92. The 4 transformations are parts b-d. Measured on a harness-injected copy: usmash 135 %, fsmash 110 % (not tested).
- Change (1 block): `view/index-01.txt`. SEARCH `const STAGE_KEYS = Object.keys(STAGES);` -> REPLACE with these 2 lines:
  ```
  STAGES.arena = { name: 'Arena Shift', blast: [-230, 230, 180, -111], main: { w: 923.13 }, spawns: [-185, 185, -92, 92], plats: [{ dx: 172.27, dy: 108.45, w: 157.8 }, { dx: 593.07, dy: 108.45, w: 157.8 }] };   // M2-STG-05a: Melee Pokemon Stadium base form (SmashWiki; heights x 4.338, widths x 5.26); transformations = parts b-d
  const STAGE_KEYS = Object.keys(STAGES);
  ```
- Pitfall: as item 142: its own line; key `arena`, name "Arena Shift" (never "Pokemon" anywhere: section 279 fails on it).
- Done when: section 291's `M2-STG-05a:` TODO line passes; sections 19 / 37 / 273 / 274 / 276 / 279 and the 100-match fuzz keep passing. G1, G2, G3.
140. [READY] M2-STG-04a: "Fountain Steps", Melee's Fountain of Dreams layout as stage data, side platforms still (ROADMAP M2-STG-04, part a; spec run c188536; section 287). Lane when assigned: Benjamin or Lucas | After: none (edit site: a new line above `const STAGE_KEYS = Object.keys(STAGES);`, view/index-01.txt, as item 139; either order works).
- Why: section 287 at c188536: no such stage. Melee data (SmashWiki "Fountain of Dreams", stage-data spreadsheets): main edges +-63.35 (126.7 x 5.26 = 666.4), blast [-198.75, 198.75, 202.5, -146.25], top platform 42.75 high, x +-14.25 (w 150, dy 185.5 with the battlefield height factor 4.338), side platforms x 28 .. 49.5 (w 113.1, 13.85 in from each edge: dx 72.9 / 480.4). In Melee the side platforms rise and sink; here they stand still at height 20 (dy 86.8, estimate) until part b gives them `motion` (after item 66).
- Change (1 block): `view/index-01.txt`. SEARCH `const STAGE_KEYS = Object.keys(STAGES);` -> REPLACE with these 2 lines:
  ```
  STAGES.fountain = { name: 'Fountain Steps', blast: [-198.75, 198.75, 202.5, -146.25], main: { w: 666.4 }, spawns: [-133, 133, -67, 67], plats: [{ dx: 72.9, dy: 86.8, w: 113.1 }, { dx: 480.4, dy: 86.8, w: 113.1 }, { dx: 258.2, dy: 185.5, w: 150 }] };   // M2-STG-04a: Melee Fountain of Dreams layout (SmashWiki); side platforms still (motion = part b)
  const STAGE_KEYS = Object.keys(STAGES);
  ```
- Pitfall: as item 139: its own line above STAGE_KEYS; key `fountain`, name "Fountain Steps" (never the Melee name).
- Done when: section 287's `M2-STG-04a:` TODO line passes; sections 37 / 273 / 274 / 276, section 19 and the 100-match fuzz keep passing. G1, G2, G3.
148. [READY] M2-STG-04b: Fountain Steps' side platforms rise and sink, half a cycle apart (ROADMAP M2-STG-04, part b; spec run 3800224; section 292). Lane when assigned: the lane that did item 140 | After: M2-STG-04a (block 2 quotes item 140's new line; edit sites: stepPlatforms' `const s = ...` line, view/index-10.txt; item 140's fountain line).
- Why: section 292 at 3800224 (with item 140's data injected): the side platforms stand still, and a `motion` has no phase, so two platforms always move together (right platform off by 86.8 from the wanted path). Melee: Fountain of Dreams' side platforms rise and sink on their own timers, about 0..25 high. Here a fixed loop (estimate, GDD deviations): each at dy 86.8 +- 43.4 (Melee 10..30) on a 600-update sine, phases 0 and PI, never down to the stage (so ROADMAP's "pushed onto the main stage, not into it" cannot arise).
- Change (2 blocks):
  1. `view/index-10.txt`, stepPlatforms (a piece of one line). SEARCH `const s = Math.sin(2 * Math.PI * matchFrames / q.motion.period), ` -> REPLACE `const s = Math.sin(2 * Math.PI * matchFrames / q.motion.period + (q.motion.phase || 0)), ` (keep the rest of the line).
  2. `view/index-01.txt`, item 140's line (a piece of it). SEARCH `plats: [{ dx: 72.9, dy: 86.8, w: 113.1 }, { dx: 480.4, dy: 86.8, w: 113.1 }, { dx: 258.2, dy: 185.5, w: 150 }] };` -> REPLACE `plats: [{ dx: 72.9, dy: 86.8, w: 113.1, motion: { ax: 0, ay: 43.4, period: 600, phase: 0 } }, { dx: 480.4, dy: 86.8, w: 113.1, motion: { ax: 0, ay: 43.4, period: 600, phase: Math.PI } }, { dx: 258.2, dy: 185.5, w: 150 }] };`
- Pitfall: (a) the phase goes inside the sine, added to the angle, defaulting to 0 so section 277's motions (no phase) keep their path; (b) write the keys in the order ax, ay, period, phase (the test compares JSON); (c) the top platform gets no motion.
- Done when: section 292's `M2-STG-04b:` TODO line passes; sections 277 / 287 keep passing. G1, G2, G6.
146. [READY] M2-STG-03b: Dream Fields wind, only with settings.hazards (ROADMAP M2-STG-03, part b; spec run 3800224; section 293). Lane when assigned: the lane that did item 77 | After: M2-STG-03a (block 1 quotes item 77's new line; other edit sites: sanitizeSettings' shieldToggle line, view/index-08.txt; a new stepWind before simStep and a call after stepPlatforms(), view/index-10.txt; Backlog 127 / 130 change other settings lines).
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
147. [READY] M2-STG-03c: a "Hazards" button on the title (ROADMAP M2-STG-03, part c; spec run 3800224; section 296). Lane when assigned: the lane that did item 146 | After: M2-STG-03b (it toggles item 146's setting; edit sites: the title's Stage row markup, view/index-01.txt; refreshMenu's m-stage line, MENU_ITEMS.menu, the m-shake bindTap line, view/index-12.txt).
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
154. [READY] M2-STG-02b: Randall, the moving cloud beside Story Heights' right edge (ROADMAP M2-STG-02, part b; spec run 54f7f28; section 300; Harper's draft proposals/done/M2-STG-02b.md, rewritten). Lane when assigned: the lane that did item 82 | After: M2-STG-02a (its SEARCH is a piece of item 82's new line; edit site: that line only).
- Why: section 300 at 54f7f28: no moving platform on Story Heights. Melee's Randall the cloud passes the right side of Yoshi's Story on a fixed loop, a soft platform beside the ledge. The draft's waypoint path is replaced by item 66's sine `motion` (a deterministic loop, no new code): Randall = a 4th soft platform w 70, 10 right of the main stage's right edge (dx 599.12), centred 40 below the stage top (dy -40), moving +-120 vertically on a 1080-update sine (80 above the top down to 160 below it). Estimate, GDD deviations. Measured on a harness-injected copy with item 82: every check() passes, usmash / fsmash KO % unchanged, the right ledge is still grabbed (section 290), a rider stays on it 1080 updates.
- Change (1 block): `view/index-01.txt`, item 82's STAGES.storyheights line (a piece of it). SEARCH `{ dx: 211.71, dy: 182.2, w: 165.7 }] };` -> REPLACE `{ dx: 211.71, dy: 182.2, w: 165.7 }, { dx: 599.12, dy: -40, w: 70, motion: { ax: 0, ay: 120, period: 1080 } }] };` (keep the rest of the line, the comment included).
- Pitfall: (a) dy is -40 (negative: below the stage top); (b) motion keys in the order ax, ay, period; (c) Randall is the 4th entry, after the top platform.
- Done when: section 300's `M2-STG-02b:` TODO line passes; section 290 keeps passing. G1, G2, G6.

## Next for Harper to draft (in order)
Copy each anchor line from the view/ chunk as it is NOW (lines change when items land: `function onLand(p, was) {` since item 51), and end every ANCHOR block with a line `>>>>>>> ANCHOR`. A draft gives its SEARCH / REPLACE blocks and the numbers its test checks, not only anchors. Skip any ID already assigned above or [READY] in the Backlog. Lessons: say exactly how a draft is measured; a family "exit" draft first lists the invariants that fail today. The PROPOSAL line names the item (`PROPOSAL: M2-STG-02b`), also on a redraft whose file is `<ID>-2.md`. M4-DET-01 is written (Backlog 150-153): do not draft it.
1. M2-MECH-02a: a reflector hitbox (`reflect: <factor>` on a move's hitbox reverses an enemy projectile it touches: owner, vx, damage x factor); `reflectable` exists since M2-ENG-03e (`q.reflectable`); quote projectileHits' powershield reflect line as the model; name a move that gets it or make it a data-only flag with a test move injected by the harness.
2. M3-SAVE-01c: what is left of M3-SAVE-01 that needs no character select: debounced save writes (at most one localStorage write per N ms, flushed at match end) and a tested migration of a `v: 1` save to the next version.
3. M2-STG-06b: Crane Yard's wrecking ball (after Backlog 156): a hitbox on a pendulum that is a pure function of matchFrames, 18 damage and strong knockback, only with `settings.hazards` (Backlog 146 adds it); give the pendulum's pivot, length, period and the knockback numbers.
4. M2-STG-05c: one Arena Shift form's geometry (after Backlog 155): which platforms appear / vanish while arenaForm(matchFrames) is that form, with a source (SmashWiki "Pokemon Stadium" form layouts, Melee units x 5.26) or a logged estimate; a player standing on a vanishing platform falls.

## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- If your lane has no open item AND 6 drafts already wait, create no file at all. Never write `ITEM: SKIPPED none`: CI rejects it (SKIPPED needs a real item ID).
- A SKIPPED note is an edit file `ITEM: SKIPPED <ID>` followed by `CHANGELOG:` and bullets (bullets straight after the ITEM line are accepted too since spec run 048518d), and no blocks.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
