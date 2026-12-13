# Stick Melee Review
Reviewed commit: 1802bd2   Review time: 2026-12-13T09:31:54-06:00   Run: verify
Last spec run: 6cf8881
Health: OK (index.html 3484 lines; script parses; `REVIEWER=1 bash tools/check.sh` OK; `node tools/browser-check.js` OK)
Tests: 824/824 (node tests/sim.js; todo 0/5: items 45, 46, 48 and [READY] 123-124)
Roadmap: M0 48/49, M1 127/129, M2 0/70, M3 2/64, M4 0/34, M5 1/17, P 0/10
DEV_RULES violations since 6cf8881: none (index.html changed only by apply-edits 8bda2e4; owner [MANUAL] commits aside).
Backlog short: 2/6 [READY]. Unblocked items exist, but this run's reviewer budget (owner decision 29) went to the 6 waiting drafts (4 rewritten into items 45-48, 1 into [READY] 123, 1 rejected), the M1-DEF-04b table and harness updates; the next five (M1-ENG-02e, M3-SAVE-02b, M3-AUD-04b, M3-STAT-01a, M3-ART-02a) are listed for Harper with the measurements and decisions each draft needs.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 47 M3-A11Y-04d | VERIFIED 8bda2e4 | Diff = the spec's 4 blocks, no test-only code. Section 254 passes (now a check()); tools/browser-check.js: keys screen buttons outside [] at 667x375 and 1280x720. |
| Drafts waiting (6, the cap) | all reviewed | Oldest first: M1-CPU-08c -> item 46 (rewritten: grab only, live frame data, CPU_OOS from level 5, stand-in test); M4-DET-01a -> rejected (all 30 `Math.random` calls in the sim are CPU dice: the "non-CPU draws" it would move do not exist); M3-AUD-04 -> [READY] 123 (4 buses incl. voice, settings.vol sanitized, harness finds the music bus); M1-ENG-02d-3 -> item 45 (the measured gap is the shield that drains during shieldstun; powershieldT left alone); M3-SAVE-02 -> item 48 (functions only; buttons = part b); M3-A11Y-04 -> item 47 (moved from the title to the KEYS screen: the title row would push FIGHT! below 375 px). |
| M1-DEF-04 part b (reviewer) | DONE (check added) | Section 257 measures 10 out-of-shield options after a blocked jab (grab connects on update 7, roll / spot dodge intangible 4 / 2, jump airborne 5, up-smash OoS active 7-8, up-B OoS 6, shield release free on 15); table in GDD.md "Systems". ROADMAP M1-DEF-04 DONE. |
| Seams 0ee7808..6cf8881 | OK | Diff = items 35-44 (58 added, 25 removed lines). The shield toggle latch (item 39) ends on `!p.shielding`, which item 45's endShield keeps. Headless: fuzz (sections 242, 251, 252's defense invariants), KO table (19), stuck detector (245) pass. Hit family measured for Harper (see Next): `hitstun > 0` under a `landing` action on 471 player-updates. |
| Lanes idle in the last implementer run | expected | 6 drafts waited (the CI cap) and no lane had an item; items 45-48 refill both lanes. |
| Harness (reviewer) | updated | fakeAudio's musicOut finds the music gain through `AUDIO.buses.music` once it exists; section 50 expects 1 AudioContext once AUDIO exists; section 69 ignores the `vol` key in its key count; tools/browser-check.js checks the KEYS screen fits. All pass at 6cf8881. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = 45 M1-ENG-02d, then 46 M1-CPU-08c; Lucas = 48 M3-SAVE-02a; Harper = drafting (see "Next for Harper"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time.
Base: 6cf8881 (every SEARCH text of items 45-48 and of [READY] 123-124 checked with `grep -cF` (multi-line ones with a script) at 6cf8881: each occurs once; chunk names checked against view/MAP.md). Edit sites: item 45 = startAction, applyHit's 2 shield lines, commandGrab, the soft-platform drop, the 2 jump lines in controlPlayer, simStep's attack and leave-ground lines; item 46 = the CPU_WDOOS line and 2 places in cpuThink; item 47 = the #controls HTML, refreshControls, MENU_ITEMS.controls, the c-reset bindTap; item 48 = after saveSettings. No two items touch the same line. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19, the fuzz invariants RDAD-2 / R634-3 and sections 242 / 251, the CPU damage check section 200), G2 (all fuzzes). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html and occurs there once. Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. To insert a line, SEARCH the anchor line and REPLACE with the anchor line plus the new line(s).
Items 1-44 are DONE and verified: do not resubmit them. Open this pass: 45, 46, 48.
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

### 45. M1-ENG-02d: the defense family's exit function endShield(p) (ROADMAP M1-ENG-02 part 2, defense family; Harper's draft proposals/done/M1-ENG-02d-3.md, rewritten at spec run 6cf8881; section 252)
- Lane: Benjamin | After: none (edit sites: startAction, applyHit's shield lines, commandGrab, the soft-platform drop, the two jump-out-of-shield lines, simStep's attack and leave-ground lines; no line shared with items 46-48)
- Why: section 252 at 6cf8881: the shield ends in 8 places that each clear a different subset of `shielding` / `shieldStun`. A shield that drains to 0 during shieldstun (simStep's drain calls `shieldBreak(p)` -> `startAction(p, 'shieldbreak', ...)`, which clears only `shielding`) enters the "shieldbreak" action with `shieldStun` still 3, so render keeps drawing the red shieldstun bubble over the broken shield. The draft's invariant "no shieldStun without shielding" already holds in the fuzz; the gap is this exit.
- Change (8 blocks; every SEARCH text occurs once at 6cf8881):
  1. `view/index-07.txt`, startAction (3 whole lines, the 3rd has 2 spaces). SEARCH `function startAction(p, type, opts = {}) {` + newline + `  p.action = Object.assign({ type, t: 0, dur: actionData(p, type).dur }, opts);` + newline + `  p.pending = null; p.shielding = false; endAttack(p); p.jumpsquat = 0; p.dashT = 0; p.running = false;` -> REPLACE with these 4 lines:
     ```
     function endShield(p) { p.shielding = false; p.shieldStun = 0; }   // M1-ENG-02d: the defense family's exit (exact name); powershieldT is the ring's fade timer and runs out by itself
     function startAction(p, type, opts = {}) {
       p.action = Object.assign({ type, t: 0, dur: actionData(p, type).dur }, opts);
       p.pending = null; endShield(p); endAttack(p); p.jumpsquat = 0; p.dashT = 0; p.running = false;
     ```
  2. `view/index-05.txt`, applyHit (2 whole lines, 2 spaces each). SEARCH `  victim.shielding = false;` + newline + `  victim.shieldStun = 0;` -> REPLACE with the 1 line `  endShield(victim);`
  3. `view/index-04.txt`, commandGrab. SEARCH `  op.shielding = false; op.shieldStun = 0; op.hitstun = 0;` -> REPLACE with `  endShield(op); op.hitstun = 0;`
  4. `view/index-06.txt`, the soft-platform shield drop. SEARCH `{ p.shielding = false; p.dropT = 8;` -> REPLACE with `{ endShield(p); p.dropT = 8;`
  5. `view/index-06.txt`, the jump-cancel of an attack (6 spaces). SEARCH `      endAttack(p); p.jumpsquat = 1; p.shielding = false;` -> REPLACE with `      endAttack(p); p.jumpsquat = 1; endShield(p);`
  6. `view/index-06.txt`, the jump (2 whole lines, 4 spaces each). SEARCH `    p.jumpsquat = 1;` + newline + `    p.shielding = false;` -> REPLACE with `    p.jumpsquat = 1;` + newline + `    endShield(p);`
  7. `view/index-10.txt`, simStep (4 spaces). SEARCH `    if (p.attackFrame > 0) p.shielding = false;` -> REPLACE with `    if (p.attackFrame > 0) endShield(p);`
  8. `view/index-10.txt`, simStep's leave-ground block (6 spaces). SEARCH `      p.shielding = false; p.shieldStun = 0; p.jumpsquat = 0;` -> REPLACE with `      endShield(p); p.jumpsquat = 0;`
- Pitfall: (a) do NOT touch controlPlayer's per-update line `p.shielding = !!inp.shield && p.onGround && ...`: it is the shield's input, not an exit, and shieldstun keeps it from running; (b) endShield never touches `shieldHP`, `powershieldT` or `shieldAge` (simStep recounts shieldAge from `shielding` every update); (c) blocks 2 and 6 are 2-line SEARCH texts: `    p.shielding = false;` alone occurs twice; (d) endShield is a function declaration, so every caller may sit above or below it.
- Done when: section 252's `M1-ENG-02d:` TODO line passes (endShield is a function; the drained shield enters "shieldbreak" with shieldStun 0 and shielding false; 0 fuzz updates with shieldStun and no shield, in the air or with an action). Sections 242, 251, 247 (shield toggle) and 257 (out-of-shield table) keep passing. G1, G2.
### 46. M1-CPU-08c: a level >= 5 CPU grabs out of shield after blocking an unsafe move (ROADMAP M1-CPU-08, part c; Harper's draft proposals/done/M1-CPU-08c.md, rewritten at spec run 6cf8881; section 253)
- Lane: Benjamin | After: M1-ENG-02d (no shared line; chained only as Benjamin's next item)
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
### 48. M3-SAVE-02a: exportSave() and importSave(text) (ROADMAP M3-SAVE-02, part a; Harper's draft proposals/done/M3-SAVE-02.md, narrowed at spec run 6cf8881; section 255)
- Lane: Lucas | After: none (one block, inserted after saveSettings; no line shared with items 45-47)
- Why: section 255 at 6cf8881: neither function exists, so the save cannot leave the browser (owner decision 15: export / import to a file). Part a = the two functions, measurable headless; part b (Next for Harper) = the download / file-picker buttons with a confirm before overwriting.
- Change (1 block): `view/index-08.txt`. SEARCH the whole line `function saveSettings() { try { localStorage.setItem(SAVE_KEYS.settings, JSON.stringify(settings)); if (localStorage.removeItem) localStorage.removeItem('stickMeleeSettings'); } catch (e) {} }   // M3-SAVE-01a` -> REPLACE with that line followed by two functions (exact names):
  - `exportSave()` returns `JSON.stringify({ app: 'stick-melee', version: VERSION, settings, save, profiles })` where `save` / `profiles` are `JSON.parse` of `localStorage.getItem(SAVE_KEYS.save)` / `(SAVE_KEYS.profiles)`, or `null` when the key is missing or does not parse (each read in its own try / catch).
  - `importSave(text)`: parse `text` in a try / catch; if it does not parse, or is not a plain object (`null`, an array), or `obj.app !== 'stick-melee'`, or `obj.settings` is not a plain object, return `false` and change nothing. Otherwise: `const clean = sanitizeSettings(obj.settings); for (const k of Object.keys(settings)) delete settings[k]; Object.assign(settings, clean); saveSettings();` then for each of `save` / `profiles`: `obj[k] != null` -> `localStorage.setItem(SAVE_KEYS[k], JSON.stringify(obj[k]))`, else `localStorage.removeItem(SAVE_KEYS[k])` (both inside try / catch); then `refreshMenu()` and return `true`.
- Pitfall: (a) `settings` is a `const` object: replace its keys in place, never reassign it; (b) delete the old keys first, so a setting absent from the file (e.g. `shieldToggle`) does not survive the import; (c) every value goes through `sanitizeSettings` (the file is untrusted: an imported `"shake": "x"` becomes 100); (d) no `location.reload()` and no download here (part b).
- Done when: section 255's `M3-SAVE-02a:` TODO line passes. Sections 69 (sanitize), 250 (save keys) keep passing. G1, G8.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist; up to 10, owner decision 31)
1.-70. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
71. M1-CPU-01b3: DONE 7bdaa5f (verified spec run 6a14c3b).
72. M1-ATK-03: DONE 14aeda8 (verified spec run 3f4c89c).
73. M1-HIT-05 (draft rejected at spec run d7a0cbf, see ROADMAP status) note for the drafter: `applyHit` already sends every hit away from the attacker's centre (`dir = Math.sign(victim.x - attacker.x) || attacker.facing`), so "dsmash back circle sends backward" already holds; the open part is Melee's default (send along the attacker's facing, e.g. a cross-up fair) with a per-circle `flip`, which changes many hits: the draft must list which moves keep 'away'.
74. Next (not yet specified): M1-MOV-11b (per-row table: crouch-to-jump, turnaround rows after M1-MOV-02 / 04), M1-CPU-01 part 2c (CPU tech / wall tech by input, 4-player target choice), M1-CPU-02 reaction time (draft rejected at spec run 523e338: redraft with lines). M1-MOV-02: item 4 of this pass.
75. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
76. Analog dash threshold: a touch / pad stick ramped slowly past 0.6 starts a run (section 161 probe at e1474ae). In Melee a dash needs a fast flick; a slow tilt to full is a walk. Candidate finding for M0-INPUT-02; not yet specified.
77. M0-INPUT-01 input latency audit (reviewer-side measurement in tools/browser-check.js; Chromium + Playwright available). Not an implementer item.
78. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
79. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).
80. M1-HIT-08 CPU leave rule: item 1 of this pass (M1-CPU-01b4).
82. M1-DEF-04 part b (reviewer, after item 5): the out-of-shield table as tests. Measured at af870ac: A in shield = grab (Melee), B in shield = nothing, Z = grab, side = roll, down = spot dodge, C-stick up = nothing, jump = jumpsquat, release = 15-frame `shieldrelease`; up-B OoS via jumpsquat works; up-smash OoS needs item 3.
83. (superseded by item 3, spec run df5712c) M1-CPU-02 measurement (spec run af870ac): with both players parked 120 apart for 60 frames and the human starting an fsmash, the CPU's first shield / roll / spot dodge / attack comes 4-58 frames later at every level (L1 reactFrames 40: 5, 8, 9, 10, 14 ...; L9: 4, 7, 13 ...), so non-reactive dice (shield dice, attack dice on `view.attackFrame`) answer before `reactFrames`. The draft must say which decisions read `view` only.
**[READY] count: 2** (123, 124; written at spec run 6cf8881). Order for freshness: 123 overlaps no open item; 124 touches the line after item 48's anchor region (different anchors).
123. [READY] M3-AUD-04a: one AudioContext for music and SFX with gain buses (ROADMAP M3-AUD-04, part a; Harper's draft proposals/done/M3-AUD-04.md, rewritten at spec run 6cf8881; section 256). Fits Lucas (`After: none`: MUSIC / SFX / sanitizeSettings' last line; no open item touches them).
   - Why: section 256 at 6cf8881: a session constructs 2 AudioContexts (MUSIC and SFX each make one; iOS limits them) and every sound connects straight to `destination`; `settings.vol` and `AUDIO` do not exist. ROADMAP: one context, master / music / SFX / announcer buses, volume 0-100 per bus.
   - Change (8 blocks, all `view/index-08.txt`):
     1. SEARCH `const MUSIC = (() => {` -> REPLACE with a new module `AUDIO` (exact name) followed by that line. `const AUDIO = (() => { ... return { ctx, buses }; })();` where `buses` is one object (exact keys `master`, `music`, `sfx`, `voice`), filled on the first `ctx()` call, and `ctx()`: if no context yet, find `window.AudioContext || window.webkitAudioContext` (missing -> return null), make the context in a try / catch (failure -> null), `buses.master = ac.createGain()` connected to `ac.destination`, then `music`, `sfx`, `voice` each a gain connected to `buses.master`; every call then resumes a suspended context (`if (ac.state === 'suspended' && ac.resume) ac.resume();`), sets each bus `gain.value = (v == null ? 100 : v) / 100` with `v = (settings.vol || {})[key]`, and returns the context. Comment: `// M3-AUD-04a: one AudioContext (iOS), buses master <- music / sfx / voice (voice: announcer, M3-AUD-03)`.
     2. MUSIC (3 whole lines, 6 spaces each). SEARCH `      const C = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);` + newline + `      if (!C) return null;` + newline + `      try { ac = new C(); out = ac.createGain(); out.connect(ac.destination); } catch (e) { ac = null; return null; }` -> REPLACE with `      ac = AUDIO.ctx(); if (!ac) return null;` + newline + `      out = ac.createGain(); out.connect(AUDIO.buses.music);`
     3. MUSIC (4 spaces). SEARCH `    if (ac.state === 'suspended' && ac.resume) ac.resume();` -> REPLACE with `    AUDIO.ctx();   // resumes the context and applies settings.vol`
     4. SFX (3 whole lines, 6 spaces each). SEARCH the same two `const C` / `if (!C)` lines + newline + `      try { ac = new C(); } catch (e) { return null; }` -> REPLACE with `      ac = AUDIO.ctx(); if (!ac) return null;`
     5. SFX (4 spaces). SEARCH `    if (ac.state === 'suspended') ac.resume();` -> REPLACE with `    AUDIO.ctx();`
     6. tone. SEARCH `    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);` -> REPLACE with `    o.connect(g).connect(AUDIO.buses.sfx); o.start(t); o.stop(t + dur + 0.02);`
     7. noise. SEARCH `    src.connect(f).connect(g).connect(a.destination); src.start(t); src.stop(t + dur + 0.02);` -> REPLACE with `    src.connect(f).connect(g).connect(AUDIO.buses.sfx); src.start(t); src.stop(t + dur + 0.02);`
     8. sanitizeSettings (2 spaces). SEARCH `  if (typeof raw.shieldToggle === 'boolean') out.shieldToggle = raw.shieldToggle;   // M3-A11Y-04a (default absent = off)` -> REPLACE with that line followed by `  out.vol = {}; for (const k of ['master', 'music', 'sfx', 'voice']) { const v = raw.vol && raw.vol[k]; out.vol[k] = typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : 100; }   // M3-AUD-04a: percent per bus`
   - Pitfall: (a) do not add `vol` to SETTINGS_DEFAULTS (Object.assign would share one nested object); sanitizeSettings builds a fresh one; (b) MUSIC's own `out` gain keeps its value (`MUSIC_VOLS[settings.music] * 0.25 * duck`): the bus multiplies it; `settings.music` / `settings.sound` stay as they are; (c) SFX keeps creating `noiseBuf` once, right after its first `AUDIO.ctx()`; (d) the unlock calls in tap / key handlers stay, so the one context still starts inside a gesture (section 50).
   - Done when: section 256's `M3-AUD-04a:` TODO line passes. Sections 49-54 (music, title tune, KO sting / duck, gesture start: 1 context once AUDIO exists) and 69 keep passing. G1, G8.
124. [READY] M3-SAVE-01b: saveData in sm.save, matches played / won per fighter (ROADMAP M3-SAVE-01, part b; spec run 6cf8881; section 258). Fits Benjamin after his items (`After: none`; edit sites: the `// CPU levels` line in index-08 and showOver in index-12).
   - Why: section 258 at 6cf8881: `sm.save` is never read or written (M3-SAVE-01a only named the key); no record survives a match. ROADMAP M3-SAVE-01: `sm.save` holds counters, corrupted keys recover without losing others, writes in try / catch with a "storage full" warning. Part b = the save object, its sanitizer and the first counters (the base M3-STAT-01 and M3-UNL-01 build on).
   - Change (2 blocks):
     1. `view/index-08.txt`. SEARCH `// CPU levels` -> REPLACE with these lines followed by `// CPU levels`: a function `sanitizeSave(raw)` (exact) returning `{ v: 1, played: {...}, wins: {...} }` with one key per `FIGHTER_KEYS` entry in both, each `Math.floor` of the raw number when it is a finite number >= 0, else 0 (unknown keys dropped, any non-object raw = all zeros); then `let saveData = sanitizeSave(null), storageFull = false;   // M3-SAVE-01b (exact names)`; then `try { saveData = sanitizeSave(JSON.parse(localStorage.getItem(SAVE_KEYS.save) || 'null')); } catch (e) {}`; then `function writeSave() { try { localStorage.setItem(SAVE_KEYS.save, JSON.stringify(saveData)); storageFull = false; } catch (e) { storageFull = true; } }`.
     2. `view/index-12.txt`, showOver (2 spaces). SEARCH `  show('over', true); show('pausebtn', false);` -> REPLACE with `  if (gameMode !== 'training') { players.forEach(q => { if (isCpu(q) || !(q.fighter in saveData.played)) return; saveData.played[q.fighter]++; if (q.stocks > 0) saveData.wins[q.fighter]++; }); writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }   // M3-SAVE-01b` + newline + the original line.
   - Pitfall: (a) never write sm.save at load (section 250: a corrupt sm.save stays untouched until the next game over); (b) count only humans (`isCpu(q)` false), both players in 2-player versus; (c) the over-sub text is set above this line, so append to it after; (d) the "storage full" words are tested case-insensitively.
   - Done when: section 258's `M3-SAVE-01b:` TODO line passes. Sections 250, 255 (once item 48 lands) keep passing. G1, G8.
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
Copy each anchor line from the view/ chunk, and end every ANCHOR block with a line `>>>>>>> ANCHOR`. Skip any ID already assigned above or [READY] in the Backlog. Owner decision 34 (ROADMAP header) says which M1 items are kept; do not draft M1-MOV-05 crawl, M1-MOV-14, M1-HIT-14, M1-ATK-14, M1-ATK-16, M1-ENG-01 or M1-GRAB-05 (moved to M2 / M3). Lesson from the rejected M4-DET-01a draft: count and quote the code you change before proposing (`Math.random` appears 30 times in the sim, every one a CPU dice).
1. M1-ENG-02e: the hit family's exit (ROADMAP M1-ENG-02 part 2; pattern of items 37 / 42 / 45). Measured at 6cf8881 (2 stages x 4 seeds x 3000 random updates vs a level 9 CPU): `hitstun > 0` under a `landing` action on 471 player-updates (an aerial that lands during non-tumble hitstun: onLand starts landing lag and the hitstun keeps counting); `tumble` true after hitstun ends in the air (Melee-correct: tumble lasts until you act) and `kbVx` / `kbVy` after hitstun (Melee-correct: launch speed keeps decaying). Say what Melee does when a non-tumble hitstun lands (cite SmashWiki "Hitstun"), propose `endHitstun(p)` and the places that call it (onLand's tech / knockdown lines, the wall / ceiling tech, commandGrab, respawn, the meteor cancel), and the invariant the fuzz should hold.
2. M3-SAVE-02b: "Save file" / "Load file" buttons (export = a Blob download named `stick-melee-save.json`; import = a hidden `<input type="file">`, `confirm()` before overwriting, then `importSave(text)` from item 48 and `location.reload()`). Place: the KEYS screen ends at 356 px of 375 at 667x375 after item 47; say where the buttons fit (e.g. one row with shorter `min-width`) and measure nothing off screen in tools/browser-check.js terms.
3. M3-AUD-04b: volume per bus from the title (after [READY] 123): which buttons cycle `settings.vol.music` / `sfx` (e.g. 100 / 50 / 0) without adding a title row (the title has no room: FIGHT! ends at 354 of 375 px).
4. M3-STAT-01a: per-fighter KOs, falls, self-destructs and damage dealt / taken in `saveData` (after [READY] 124): where the sim knows who caused a KO (last hitter), counted at game over in showOver.
5. M3-ART-02a: hit effects by type (ROADMAP M3-ART-02): list which kinds exist today (`effects` kinds ring / shock / streak / koblast / vstreak; the M1-HIT-04e fire / darkness sparks) and propose the first 3 missing ones (clank spark, shield-hit ripple, strong-hit rays) with their emit points.
(Not for Harper: items 45-48 are assigned; 123-124 are [READY]; M0-INPUT-01 is reviewer-side.)
## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- If your lane has no open item AND 6 drafts already wait, create no file at all. Never write `ITEM: SKIPPED none`: CI rejects it (SKIPPED needs a real item ID).
- A SKIPPED note is an edit file `ITEM: SKIPPED <ID>` followed by `CHANGELOG:` and bullets (bullets straight after the ITEM line are accepted too since spec run 048518d), and no blocks.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
