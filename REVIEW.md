# Stick Melee Review
Reviewed commit: 98b8490   Review time: 2026-12-13T14:34:00-06:00   Run: spec
Last spec run: 98b8490
Health: OK (index.html 3547 lines, unchanged since 51ca586; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 829/829 (node tests/sim.js; todo 0/8: sections 259-266 measure the gaps of items 51-56 and [READY] 125-126)
Roadmap: M0 49/50, M1 128/129, M2 0/70, M3 2/64, M4 0/34, M5 1/17, P 0/10
DEV_RULES violations since 51ca586: none (no index.html change; the only implementer commits 0b7e819 / 98b8490 create proposals/*.md files).
Backlog short: 2 [READY] of 10. Every other open item is blocked: M2 needs M2-ENG-01 (module split, deps M1-ENG-02, whose ledge and grab families are left), and most of M3 needs M3-ENG-01 (N players, deps M2-ENG-01). Unblocked work outside this pass: M0-INPUT-03 (reviewer plan in its ROADMAP status, Harper drafts part a first) and the M1-ENG-02 ledge / grab families (Harper drafts). Those are "Next for Harper"; the next spec run turns them into [READY] items.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| - | none landed since 51ca586 | STATE.md: no applied or rejected edit files, index.html unchanged. Items 49 / 50 were verified at verify run 51ca586. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M3-STAT-01a, M3-STAT-01b, M3-STAT-01c (items 54-56, a chain); Lucas = M1-ENG-02e, M3-SAVE-02b, M3-AUD-04b (items 51-53, independent); Harper = drafting (see "Next for Harper"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time. The daily cap (16, owner decision 35) leaves 4 items for 2026-12-13: take items 51, 54, 52, 53 first.
Base: 98b8490 (every SEARCH text of items 51-56 and of [READY] 125-126 that quotes today's index.html was checked with `grep -cF` (multi-line ones with a script) at 98b8490: each occurs once; texts that quote an earlier item's new line (items 55, 56, 126) are marked as such; chunk names checked against view/MAP.md). Edit sites: item 51 = onLand (first line, the aerial-landing `if`, the plain-landing line) + simStep's `const was` line; item 52 = #controls Reset / Back row, MENU_ITEMS.controls, after the c-autoLC bindTap; item 53 = refreshMenu's m-sound line, the m-sound bindTap; items 54-56 = applyHit's head and `victim.hp` line, the pummel, simStep's hitstun countdown and stock loss, respawn, restartMatch, sanitizeSave, showOver, 2 other onLand lines. No two lanes touch the same line. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19, the fuzz invariants sections 242 / 251 / 252, the CPU damage check section 200), G2 (all fuzzes). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html and occurs there once. Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. To insert a line, SEARCH the anchor line and REPLACE with the anchor line plus the new line(s).
Items 1-50 are DONE and verified: do not resubmit them. Open this pass: 51-56.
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

### 51. M1-ENG-02e: the hit family's exit endHitstun(p); landing ends a non-tumble hitstun (ROADMAP M1-ENG-02 part 2, hit family; Harper's draft proposals/done/M1-ENG-02e.md, rewritten at spec run 98b8490; section 259)
- Lane: Lucas | After: none (edit sites: onLand's first line and 2 of its non-tumble lines, simStep's `const was = ...` line; no line shared with items 52-56: item 56 changes 2 other onLand lines)
- Why: section 259 at 98b8490: P2 falling onto the stage in non-tumble hitstun 20 gets a 4-frame `landing` action while its hitstun keeps counting (16 on the landing update; actionable only 18 updates later, launched at speed 4 or 0 alike); fuzz (2 stages x 4 seeds x 3000 updates vs a level 9 CPU): hitstun under a `landing` action on 401 player-updates. Melee (SmashWiki "Hitstun"): a character that touches the ground in non-tumble hitstun with launch speed above 0.5 (= 2.63 ours, x 5.26) enters its normal landing (about 4 frames) and the hitstun is overridden; at 0.5 or less the hitstun carries over to the ground (Falco's pillar combos rely on it). Tumble landings already end in tech / knockdown (unchanged).
- Change (4 blocks):
  1. `view/index-07.txt`. SEARCH `function onLand(p, was) {` -> REPLACE with these 3 lines:
     ```
     const LAND_CANCEL_SPEED = 2.63;   // M1-ENG-02e (exact): Melee launch speed 0.5 x 5.26 (SmashWiki "Hitstun")
     function endHitstun(p) { p.hitstun = 0; p.tumble = false; }   // M1-ENG-02e: the hit family's exit (exact name)
     function onLand(p, was) {
     ```
  2. `view/index-07.txt`, onLand (2 spaces). SEARCH `  if (p.attackFrame > 0 && p.attackAir && AIR_LANDING_LAG[p.attackType] !== undefined) {` -> REPLACE with `  if (p.hitstun > 0 && was.kbSpeed > LAND_CANCEL_SPEED) endHitstun(p);   // M1-ENG-02e: a fast landing ends a non-tumble hitstun (Melee); slower, it carries over` + newline + the SEARCH line unchanged.
  3. `view/index-07.txt`, onLand (2 spaces). SEARCH `  if (!p.action && p.attackFrame === 0) startAction(p, 'landing', { dur: 4 });` -> REPLACE with `  if (!p.action && p.attackFrame === 0 && p.hitstun === 0) startAction(p, 'landing', { dur: 4 });   // M1-ENG-02e: no landing action under a carried-over hitstun`
  4. `view/index-10.txt`, simStep (a piece of one line). SEARCH `airdodge: !!(p.action && p.action.type === 'airdodge') };` -> REPLACE with `airdodge: !!(p.action && p.action.type === 'airdodge'), kbSpeed: Math.hypot(p.kbVx || 0, p.kbVy || 0) };   // M1-ENG-02e: launch speed before the landing zeroes kbVy`
- Pitfall: (a) the landing code zeroes `p.kbVy` before onLand runs, so the speed must come from `was.kbSpeed` (block 4), never from `p.kbVy` inside onLand; (b) do not touch the tumble branch above block 2 (it returns before); (c) endHitstun must not zero kbVx / kbVy (Melee: launch speed keeps decaying) and is not called every update; (d) keep `emit('sfx', 'land')` at the end of onLand as it is.
- Done when: section 259's `M1-ENG-02e:` TODO line passes (fast landing: hitstun 0 and a 4-frame landing on the landing update, actionable within 6 updates; slow landing: hitstun > 0, no landing action; fuzz 0). Sections 242 / 251 / 252 (family invariants), the combo and tuning-target sections and the KO table (section 19) keep passing. G1, G2.

### 52. M3-SAVE-02b: "Save file" / "Load file" on the KEYS screen (ROADMAP M3-SAVE-02, part b; Harper's draft proposals/done/M3-SAVE-02b.md, corrected at spec run 98b8490; section 260)
- Lane: Lucas | After: none (edit sites: the #controls Reset / Back HTML row, MENU_ITEMS.controls, after the c-autoLC bindTap; no line shared with items 51, 53-56)
- Why: section 260 at 98b8490: `exportSave()` / `importSave(text)` (M3-SAVE-02a) have no caller; no c-save / c-load button, no file input. ROADMAP M3-SAVE-02: export a JSON file, import validates it and asks before overwriting. The draft's extra row would not fit at 667x375 (the KEYS screen already ends at 356 of 375 px), so both buttons join the Reset / Back row with `min-width:0` (each ~110 px wide: 110 + 110 + 190 + 190 + 3 gaps of 10 = 630 < 667). Reload after import (`location.reload()`) also fixes the seam from the verify run: importSave leaves the in-memory `saveData` stale.
- Change (3 blocks):
  1. `view/index-01.txt`, the #controls HTML (one whole line, 2 spaces). SEARCH `  <div class="row"><button id="c-reset">Reset</button><button id="c-back">Back</button></div>` -> REPLACE with these 2 lines (2 spaces each):
     ```
       <div class="row"><button id="c-save" style="min-width:0">Save file</button><button id="c-load" style="min-width:0">Load file</button><button id="c-reset">Reset</button><button id="c-back">Back</button></div>
       <input type="file" id="c-file" accept=".json,application/json" style="display:none">
     ```
  2. `view/index-12.txt`, MENU_ITEMS. SEARCH `'c-autoLC', 'c-reset', 'c-back'],` -> REPLACE with `'c-autoLC', 'c-save', 'c-load', 'c-reset', 'c-back'],`
  3. `view/index-12.txt`. SEARCH `bindTap('c-autoLC', () => { settings.autoLCancel = !settings.autoLCancel; refreshControls(); });` -> REPLACE with that line unchanged followed by:
     - a function `loadSaveText(text)` (exact name): if `!confirm('Replace your settings and records with this file?')` return false; if `!importSave(text)`: set `$('c-warn').textContent = 'Not a Stick Melee save file'` and return false; else `location.reload()` and return true;
     - `bindTap('c-save', ...)`: `const url = URL.createObjectURL(new Blob([exportSave()], { type: 'application/json' }))`; `const a = document.createElement('a'); a.href = url; a.download = 'stick-melee-save.json'; a.click();` then `setTimeout(() => URL.revokeObjectURL(url), 1000)`;
     - `bindTap('c-load', () => { $('c-file').click(); });`
     - `$('c-file').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; if (f) f.text().then(loadSaveText); e.target.value = ''; });`   (all 4 marked `// M3-SAVE-02b`)
- Pitfall: (a) exact strings: file name `stick-melee-save.json`, Blob type `application/json`, warning `Not a Stick Melee save file`; (b) clear `e.target.value` every time, so choosing the same file twice fires `change` again; (c) the confirm comes before importSave (importSave overwrites at once); (d) no new row and no title change (G3: tools/browser-check.js must still show "keys screen buttons outside: []" at 844x390 and 667x375); (e) do not call refreshControls after the warning (it rewrites c-warn).
- Done when: section 260's `M3-SAVE-02b:` TODO line passes. Sections 254 (KEYS toggles), 255 (export / import), 238 keep passing; reviewer's `node tools/browser-check.js` shows nothing outside at both sizes. G1, G3, G4 (both ids in MENU_ITEMS.controls), G8.

### 53. M3-AUD-04b: the title's sound button sets the SFX bus volume (ROADMAP M3-AUD-04, part b; Harper's draft proposals/done/M3-AUD-04b.md, narrowed at spec run 98b8490; section 261)
- Lane: Lucas | After: none (edit sites: refreshMenu's m-sound line and the m-sound bindTap; no line shared with items 51, 52, 54-56)
- Why: section 261 at 98b8490: m-sound only toggles `settings.sound` ("On" / "Off"); `settings.vol.sfx` (M3-AUD-04a, sanitized 0-100, default 100) has no control. Reviewer decision (owner decision 33, GDD deviations): the title has no room for a row (M0-UI-01), so m-sound cycles the SFX bus volume; m-music keeps its Off / Low / High (already a music volume, and sections 49 / 50 test it); master / voice sliders wait for the settings screen (M3-UI-02, part c). The draft's change to m-music is dropped.
- Change (2 blocks, both `view/index-12.txt`):
  1. refreshMenu (2 spaces). SEARCH `  $('m-sound').textContent = settings.sound ? 'On' : 'Off';` -> REPLACE with `  $('m-sound').textContent = 'SFX: ' + (settings.sound ? settings.vol.sfx : 0) + '%';   // M3-AUD-04b`
  2. SEARCH `bindTap('m-sound', () => { settings.sound = !settings.sound; });` -> REPLACE with `const VOL_STEPS = [100, 75, 50, 25, 0];   // M3-AUD-04b (exact)` + newline + `bindTap('m-sound', () => { const v = cycle(VOL_STEPS, settings.sound ? settings.vol.sfx : 0); settings.vol.sfx = v; settings.sound = v > 0; });   // M3-AUD-04b: SFX bus volume; 0 = sound off`
- Pitfall: (a) `cycle(arr, cur)` returns the element after `cur`, and the first one (100) when `cur` is not in the list (e.g. 37 from a file); (b) keep `settings.sound` in step (SFX's `A()` still reads it); (c) the bus gain follows by itself (AUDIO.ctx() applies `settings.vol` on every call): add no gain code; (d) labels exactly `SFX: 100%`, `SFX: 75%`, ...; (e) do not touch m-music, the HTML or MENU_ITEMS.
- Done when: section 261's `M3-AUD-04b:` TODO line passes. Sections 49, 50 and 256 keep passing; the title still fits 667x375 (browser-check). G1, G3, G8.

### 54. M3-STAT-01a: per-player match stats and KO credit in the sim (ROADMAP M3-STAT-01, part a, with M3-RULE-08's credit rule; Harper's draft proposals/done/M3-STAT-01a.md, rewritten at spec run 98b8490; section 262)
- Lane: Benjamin | After: none (edit sites: before applyHit and its `victim.hp = ...` line, the pummel line in stepAction, simStep's hitstun countdown and stock loss, respawn, restartMatch; no line shared with items 51-53)
- Why: section 262 at 98b8490: no player field records who hit it last, KOs, falls, SDs or damage dealt / taken; `showOver` can only count played / won. The draft counted at game over from a last-hitter guess; the credit must be kept in the sim when the stock is lost. Rule (ROADMAP M3-RULE-08): credit = the last player whose hit landed, valid 480 updates (8 s) and cleared after 60 updates grounded and actionable. Reviewer decision (estimate, GDD deviations): credited KO = a KO for the hitter and a fall for the victim; uncredited = an SD (not a fall). The pummel adds damage without applyHit, so it credits too.
- Change (7 blocks):
  1. `view/index-05.txt`. SEARCH `function applyHit(attacker, victim, dmg, bkb, angle, kbg = 100, opts = {}) {` -> REPLACE with `const KO_CREDIT_FRAMES = 480, KO_CREDIT_GROUND = 60;   // M3-STAT-01a (exact): credit lasts 8 s, or until 60 updates grounded and actionable (ROADMAP M3-RULE-08)` + newline + `function creditHit(a, v, d) { if (a === v || !a.stats || !v.stats) return; a.stats.dealt += d; v.stats.taken += d; v.lastHitBy = a.id; v.creditT = KO_CREDIT_FRAMES; }   // M3-STAT-01a` + newline + the SEARCH line unchanged.
  2. `view/index-05.txt`, applyHit (2 spaces). SEARCH `  victim.hp = Math.min(999, victim.hp + dealt);` -> REPLACE with `  const hp0 = victim.hp; victim.hp = Math.min(999, victim.hp + dealt); creditHit(attacker, victim, victim.hp - hp0);   // M3-STAT-01a`
  3. `view/index-07.txt`, stepAction's pummel (a piece of one line). SEARCH `v.hp = Math.min(999, v.hp + PUMMEL_DMG);` -> REPLACE with `const hp0 = v.hp; v.hp = Math.min(999, v.hp + PUMMEL_DMG); creditHit(p, v, v.hp - hp0);`
  4. `view/index-10.txt`, simStep (4 spaces). SEARCH `    if (p.hitstun > 0) p.hitstun--;` -> REPLACE with that line + newline + `    if (p.creditT > 0 && --p.creditT === 0) p.lastHitBy = -1; p.groundT = p.onGround && actionable(p) ? (p.groundT || 0) + 1 : 0; if (p.groundT >= KO_CREDIT_GROUND) { p.lastHitBy = -1; p.creditT = 0; }   // M3-STAT-01a`
  5. `view/index-10.txt`, simStep's blast-zone KO (8 spaces). SEARCH `        p.stocks--;` -> REPLACE with `        p.stocks--; const koBy = players[p.lastHitBy]; if (p.stats) { if (koBy && koBy !== p && koBy.stats) { koBy.stats.kos++; p.stats.falls++; } else p.stats.sds++; }   // M3-STAT-01a`
  6. `view/index-09.txt`, respawn (2 spaces). SEARCH `  p.y = main.y - 160;   // M1-HIT-08: on the respawn platform, feet 120 above the stage` -> REPLACE with that line + newline + `  p.lastHitBy = -1; p.creditT = 0; p.groundT = 0;   // M3-STAT-01a`
  7. `view/index-11.txt`, restartMatch (2 spaces). SEARCH `  players.forEach(p => { p.action = null; p.ledge = false; p.grabInfo = null; p.shieldHP = SHIELD_MAX; p.trail = []; p.intangible = 0; p.twinkle = 0; });` -> REPLACE with that line + newline + `  players.forEach(p => { p.stats = { kos: 0, falls: 0, sds: 0, dealt: 0, taken: 0 }; p.lastHitBy = -1; p.creditT = 0; p.groundT = 0; });   // M3-STAT-01a (exact names)`
- Pitfall: (a) the stock-loss line sits inside `if (gameMode !== 'training')`, so training counts nothing: keep it there; (b) `players[-1]` is undefined, which block 5 relies on (no credit = SD); (c) `dealt` / `taken` add the damage actually added (`victim.hp - hp0`, capped at 999), not `dmg`; (d) restartMatch rebuilds every player from PLAYER_INIT (all fields deleted), so the stats must be created there, not in PLAYER_INIT; (e) shielded and invincible hits return before block 2 and credit nothing (Melee).
- Done when: section 262's `M3-STAT-01a:` TODO line passes. Sections 19 (KO table), 200 (CPU damage), 258 and the fuzzes keep passing. G1, G2.

### 55. M3-STAT-01b: lifetime KOs / falls / SDs / damage per fighter in saveData (ROADMAP M3-STAT-01, part b; spec run 98b8490; section 263)
- Lane: Benjamin | After: M3-STAT-01a
- Why: section 263 at 98b8490: `sanitizeSave` keeps only v / played / wins; `showOver` adds nothing from the match. After item 54 every player has `p.stats`.
- Change (3 blocks):
  1. `view/index-08.txt`. SEARCH `function sanitizeSave(raw) {   // M3-SAVE-01b` -> REPLACE with `const SAVE_STATS = ['played', 'wins', 'kos', 'falls', 'sds', 'dealt', 'taken'];   // M3-STAT-01b (exact; the save file's key order)` + newline + the SEARCH line unchanged.
  2. `view/index-08.txt`, sanitizeSave (2 whole lines, 2 spaces each). SEARCH `  if (!raw || typeof raw !== 'object') return { v: 1, played: zero(), wins: zero() };` + newline + `  return { v: 1, played: clean(raw.played), wins: clean(raw.wins) };` -> REPLACE with `  const out = { v: 1 }; for (const k of SAVE_STATS) out[k] = clean(raw && typeof raw === 'object' ? raw[k] : null);   // M3-STAT-01b` + newline + `  return out;`
  3. `view/index-12.txt`, showOver (a piece of one line). SEARCH `saveData.played[q.fighter]++; if (q.stocks > 0) saveData.wins[q.fighter]++;` -> REPLACE with `saveData.played[q.fighter]++; if (q.stocks > 0) saveData.wins[q.fighter]++; if (q.stats) for (const k of ['kos', 'falls', 'sds', 'dealt', 'taken']) saveData[k][q.fighter] += Math.round(q.stats[k]);   // M3-STAT-01b`
- Pitfall: (a) `clean(null)` already returns all zeros, so an old sm.save loads with zeros for the new keys; (b) round dealt / taken when adding (37.6 -> 38), the save holds integers; (c) CPUs and training stay uncounted (the surrounding code already returns for them); (d) keep `v: 1` first.
- Done when: section 263's `M3-STAT-01b:` TODO line passes; section 258 keeps passing (it now compares only v / played / wins). G1, G8.

### 56. M3-STAT-01c: play time and L-cancel rate per fighter (ROADMAP M3-STAT-01, part c; spec run 98b8490; section 265)
- Lane: Benjamin | After: M3-STAT-01b
- Why: section 265 at 98b8490: `p.lcancels` counts L-cancels but nothing counts the aerial landings that could have been L-cancelled outside training, and no play time is saved. ROADMAP M3-STAT-01 lists play time and L-cancel rate.
- Change (5 blocks):
  1. `view/index-08.txt` (item 55's line). SEARCH `const SAVE_STATS = ['played', 'wins', 'kos', 'falls', 'sds', 'dealt', 'taken'];` -> REPLACE with `const SAVE_STATS = ['played', 'wins', 'kos', 'falls', 'sds', 'dealt', 'taken', 'secs', 'lcTry', 'lcOk'];`
  2. `view/index-11.txt` (item 54's line). SEARCH `p.stats = { kos: 0, falls: 0, sds: 0, dealt: 0, taken: 0 };` -> REPLACE with `p.stats = { kos: 0, falls: 0, sds: 0, dealt: 0, taken: 0, lcTry: 0, lcOk: 0 };`
  3. `view/index-07.txt`, onLand (4 spaces). SEARCH `    if (gameMode === 'training' && !isCpu(p)) training.lc.total++;` -> REPLACE with `    if (p.stats) p.stats.lcTry++;   // M3-STAT-01c: an aerial landing with landing lag` + newline + the SEARCH line unchanged.
  4. `view/index-07.txt`, onLand (a piece of one line). SEARCH `p.lcancels = (p.lcancels || 0) + 1;` -> REPLACE with `p.lcancels = (p.lcancels || 0) + 1; if (p.stats) p.stats.lcOk++;`
  5. `view/index-12.txt`, showOver (item 55's piece). SEARCH `for (const k of ['kos', 'falls', 'sds', 'dealt', 'taken']) saveData[k][q.fighter] += Math.round(q.stats[k]);` -> REPLACE with `{ for (const k of ['kos', 'falls', 'sds', 'dealt', 'taken', 'lcTry', 'lcOk']) saveData[k][q.fighter] += Math.round(q.stats[k]); saveData.secs[q.fighter] += Math.round(matchFrames / 60); }`
- Pitfall: (a) autocancelled landings (the `acEarly` line above block 3) and the assisted auto L-cancel (M3-A11Y-04b) are not attempts / successes: count only where blocks 3 and 4 say; (b) play time is `matchFrames / 60` rounded, added once per match per human fighter; (c) the braces in block 5 keep the `if (q.stats)` covering both statements.
- Done when: section 265's `M3-STAT-01c:` TODO line passes; sections 248 (auto L-cancel), 258, 262, 263 keep passing. G1, G8.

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
**[READY] count: 2** (125, 126; spec run 98b8490). Backlog short: see the header (everything else waits for M2-ENG-01 / M3-ENG-01, or for Harper's drafts of M0-INPUT-03a and the M1-ENG-02 ledge / grab families).
125. [READY] M3-ART-02a: clank spark, shield ripple and strong-hit rays (ROADMAP M3-ART-02, part a; Harper's draft proposals/done/M3-ART-02a.md, rewritten at spec run 98b8490; section 264). Lane: Lucas | After: none (edit sites: presentEvents, clankCheck's particles line, applyHit's shieldstun and tumble lines, drawEffects' vstreak line; item 54 changes applyHit's `victim.hp` line only; none shared).
- Why: section 264 at 98b8490: `effects` kinds are ring / shock / streak / koblast / vstreak; a clank, a blocked hit and a tumble hit add none of `clank` / `ripple` / `rays`. The draft pushed effects from the sim; GDD Architecture wants the sim to emit and presentation to draw, so the new kinds come from a presentation event `emit('fx', kind, x, y, extra)`.
- Change (5 blocks):
  1. `view/index-09.txt`. SEARCH `function presentEvents() {` -> REPLACE with `const FX_KINDS = { clank: { dur: 12, color: '#fff', r: 26 }, ripple: { dur: 14, color: '#9cf', r: 36 }, rays: { dur: 16, color: '#fff', r: 60 } };   // M3-ART-02a (exact name; sizes estimate, GDD deviations)` + newline + the SEARCH line.
  2. `view/index-09.txt`, presentEvents (4 spaces). SEARCH `    else if (type === 'blood') spawnBlood(...args);` -> REPLACE with that line + newline + `    else if (type === 'fx') effects.push(Object.assign({ kind: args[0], x: args[1], y: args[2], t: 0 }, FX_KINDS[args[0]], args[3] || {}));   // M3-ART-02a`
  3. `view/index-10.txt`, clankCheck (6 spaces). SEARCH `      emit('particles', (a.x + b.x) / 2, (a.y + b.y) / 2 - 20, 6, 0, ['#fff', '#ffe066']);` -> REPLACE with that line + newline + `      emit('fx', 'clank', (a.x + b.x) / 2, (a.y + b.y) / 2 - 20);   // M3-ART-02a`
  4. `view/index-05.txt`, applyHit's shield branch (4 spaces). SEARCH `    const shieldStun = Math.floor((dmg * (1 + 2.18 * shieldLight(victim)) + 4.45) / 2.235);   // M1-DEF-01b: light shields take more shieldstun` -> REPLACE with `    { const sc = shieldCentre(victim); emit('fx', 'ripple', sc.x, sc.y, { r: shieldRadius(victim) }); }   // M3-ART-02a` + newline + the SEARCH line unchanged. Also in applyHit (2 spaces): SEARCH `  victim.tumble = kb > 80;                  // Melee tumble threshold` -> REPLACE with that line + newline + `  if (victim.tumble) emit('fx', 'rays', victim.x, victim.y - 20);   // M3-ART-02a: strong hit`
  5. `view/index-11.txt`, drawEffects (4 spaces). SEARCH `    else if (e.kind === 'vstreak') {` -> REPLACE with 3 new branches, then the SEARCH text: `clank` = 2 crossing line segments through (e.x, e.y) at 45 and 135 degrees, half-length `6 + e.r * f`, lineWidth 3; `ripple` = 2 circle outlines (`ctx.arc` + `ctx.stroke()`) of radius `e.r * (0.9 + 0.4 * f)` and 0.8 of that, lineWidth 2; `rays` = 8 line segments every 45 degrees from radius 20 to `20 + 10 + e.r * f`, lineWidth 3. Each `else if (e.kind === '...') { ... }` like the existing ones (`f` and the alpha are set above them).
- Pitfall: (a) the sim never pushes into `effects` for these kinds, only `emit('fx', ...)` (presentation may be off in replays / tests); (b) the ripple sits before the shieldstun line, after the shield-break `return`, so a breaking hit makes no ripple; (c) draw with `stroke()` (the test counts strokes); (d) change no hitlag, damage, particle count or `shake`.
- Done when: section 264's `M3-ART-02a:` TODO line passes; section 186 (clank) and the render / pose sections keep passing. G1, G2, G5.
126. [READY] M3-ART-02b: the normal hit spark, a white star (ROADMAP M3-ART-02, part b; spec run 98b8490; section 266). Lane: Lucas or Benjamin | After: M3-ART-02a (it extends FX_KINDS and drawEffects).
- Why: section 266 at 98b8490: a hit emits only `particles` (dots); ROADMAP M3-ART-02: normal hit = a white star.
- Change (3 blocks): 1. `view/index-09.txt`: in item 125's `FX_KINDS` line, add `star: { dur: 10, color: '#fff', r: 16 }` after `rays: {...}`. 2. `view/index-05.txt`, applyHit (2 spaces). SEARCH `  emit('sfx', 'hit', dmg, isSp);` -> REPLACE with `  emit('fx', 'star', victim.x, victim.y - 20, { r: Math.min(30, 12 + dealt) });   // M3-ART-02b` + newline + the SEARCH line. 3. `view/index-11.txt`, drawEffects: a `star` branch before the vstreak one: 4 line segments through (e.x, e.y) every 45 degrees, half-length `e.r * (0.6 + 0.4 * f)`, lineWidth 2, `stroke()`.
- Pitfall: shield hits, invincible hits and armor-absorbed hits return before this line and must show no star; `dealt` (staled damage) is already in scope there.
- Done when: section 266's `M3-ART-02b:` TODO line passes; G1, G5.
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
Copy each anchor line from the view/ chunk, and end every ANCHOR block with a line `>>>>>>> ANCHOR`. Skip any ID already assigned above or [READY] in the Backlog. Owner decision 34 (ROADMAP header) says which M1 items are kept; do not draft M1-MOV-05 crawl, M1-MOV-14, M1-HIT-14, M1-ATK-14, M1-ATK-16, M1-ENG-01 or M1-GRAB-05 (moved to M2 / M3). Lessons from this run: say where a new control fits on screen (the title and KEYS screens are full at 667x375); keep the sim emitting events and presentation drawing (GDD Architecture); count every place that changes the field you touch (the pummel adds damage outside applyHit).
1. M0-INPUT-03a (owner decision 36; plan in its ROADMAP status): keyboard / pad ground A starts on the press update: `pending.flick` (smash flick) or the C-stick starts the smash at once, and holding A charges it (M1-ATK-07 chargeFrame); otherwise jab / tilt / dash attack starts at once, with no `HEAVY_HOLD` wait. Touch keeps tap = light / hold = heavy (part c). Quote controlPlayer's pending block (view/index-06.txt, "Light vs heavy") and list every test helper that holds A to get a smash (`groundA(`, `holdFrames`) so the reviewer can re-baseline them in the same cycle.
2. M1-ENG-02f: the ledge family's exit `endLedge(p)` (pattern of items 37 / 42 / 45 / 51): list every place that sets `p.ledge = false` (grep), propose the exit and the fuzz invariants (no `ledge` on the ground, no `ledge` with hitstun or an attack, ledgeT reset).
3. M1-ENG-02g: the grab family's exit (`releaseGrab` exists): list every place that ends `hold` / `grabbed` / `pummel` / `throw`, and the invariants (a `grabbed` player always has a holder in `hold` / `pummel` / `throw`, and the reverse).
4. M0-INPUT-03b: keyboard / pad aerials and specials start on the press (heavy aerials / heavy specials stay touch-only); list the tests that use heavy aerials / specials.
5. M3-ART-02c: tipper and counter effects only once an M2 fighter has them; until then draft nothing for it.
(Not for Harper: items 51-56 are assigned; 125-126 are [READY]; M2-ENG-01's harness step (1) is reviewer work once M1-ENG-02 is DONE.)
## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- If your lane has no open item AND 6 drafts already wait, create no file at all. Never write `ITEM: SKIPPED none`: CI rejects it (SKIPPED needs a real item ID).
- A SKIPPED note is an edit file `ITEM: SKIPPED <ID>` followed by `CHANGELOG:` and bullets (bullets straight after the ITEM line are accepted too since spec run 048518d), and no blocks.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
