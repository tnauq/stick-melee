# Stick Melee Review
Reviewed commit: 74448ec   Review time: 2026-12-12T08:55:00-06:00   Run: spec
Last spec run: 74448ec
Health: OK (index.html 3363 lines, unchanged since 3766ab6; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 791/791 (node tests/sim.js; 6 new checks: guards of sections 228, 229, 233 and the reviewer tests 230, 231, 234; todo 0/9 open lines: items 21-24 assigned, 5 [READY], all TODO-FAIL as expected)
Roadmap: M0 48/49, M1 115/129, M2 0/70, M3 0/64, M4 0/34, M5 1/17, P 0/10 (M1-EDGE-07, -08, -09 DONE as reviewer tests at this run)
DEV_RULES violations since 3766ab6: 26bb31d (Harper rewrote its own draft proposals/M1-CPU-06c.md 22 s after creating it in 1574c00, before the CI check; proposals/README.md: never edit an existing file in proposals/, redraft as `<ID>-2.md`). Minor (same run, content unchecked yet); flagged, no revert. Nothing else: no index.html change, no other commits.
Backlog: 5 [READY] (110, 111, 109, 108, 105); Backlog short, see its count line.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| M1-CPU-10f (item 21) | NOT ATTEMPTED | No edit file since it was assigned at verify run 3766ab6 (the last implementer run 1574c00 delivered only Harper's draft; STATE.md: Benjamin and Lucas idle). Section 226 TODO-FAIL (run 0, maxD 0). Spec unchanged: still 2 blocks, both SEARCH texts once at 74448ec. |
| M1-CPU-04b (item 22) | NOT ATTEMPTED | Same: no edit file. Section 227 TODO-FAIL (0% at levels 7 and 10). SEARCH texts once at 74448ec. |
| Draft M1-CPU-06b (Harper) | reviewed -> Backlog 108 [READY] | Core right (fair / bair out at a high recovery, keep the double jump). Rewritten: the draft put the jump decision in an airborne branch (`!c.onGround && c.jumps >= 2` never holds after a ground jump) and read `view.onGround` for a target 'above the stage'; now a ground branch runs to the edge and short-hops (probe: a full hop flies over), an air branch before the recovery branch chases EDGEAIR_T updates within EDGEAIR_X of the corner, then the recovery branch returns. Test section 228. |
| Draft M1-CPU-06c (Harper) | reviewed -> Backlog 109 [READY] | Core right (wait 40-80 in, punish the getup / roll). Rewritten with numbers: wait LEDGE_PUNISH_X 62 in, read the option through the reactFrames view (new `act` field), down-smash when 8 intangible frames are left (probe: hits both the getup and the roll end spots on their first vulnerable frame from 50-74 in); the draft's ftilt / `ledgeT > 40` timing would hit the intangibility. Test section 229 (the hang is 30 updates: after LEDGE_INV the CPU knocks a hanging opponent off the ledge). The draft was edited after creation (26bb31d), see violations. |
| M1-EDGE-07 / -08 / -09 | DONE (reviewer tests) | Sections 230 (state identical after 600 CPU-match updates with / without 10 resize events, both stages), 231 (pad unplugged mid-hold: every input released on the next update), 234 (multi-touch sequence with touchcancel: every touch input and P1 input released). All pass at 74448ec: no code change needed. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-10f (item 21), then M1-CPU-06a (item 23, After: M1-CPU-10f); Lucas = M1-CPU-04b (item 22) and M1-CPU-09b (item 24), both `After: none`; Harper = drafting (see "Next for Harper"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time.
Base: 74448ec (index.html unchanged since 3766ab6; every SEARCH text of items 21-24 and of the [READY] items re-checked once with `grep -cF` at 74448ec). Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19, the fuzz invariants RDAD-2 / R634-3, the CPU damage check section 200), G2 (all fuzzes), G3 / G4 for item 21's p-cpumode button. The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html and occurs there once. Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. Several items insert an `else if` branch just before the same line (cpuThink's neutral-branch head or recovery-branch head) and keep that line: after one lands, the next one's SEARCH (that line alone) still occurs once.
Items 1-20 are DONE and verified: do not resubmit them. Open this pass: items 21-24.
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
### 21. M1-CPU-10f: training CPU mode "runaway" (ROADMAP M1-CPU-10, part f "run away"; spec run 7bcc32a; section 226; moved from Backlog 106 at verify run 3766ab6)
- Lane: Benjamin (chain) | After: none (M1-CPU-10d is DONE; every SEARCH text re-checked once at 3766ab6; block 2 quotes the `modes` line as item 19 left it; block 1's SEARCH occurs once at 7bcc32a and no other item touches it)
- Why: section 226 at 7bcc32a: no training cpuMode runs away (ROADMAP M1-CPU-10 "run away", the last open part). Reviewer decision on the stage edge (owner decision 33): stop 60 short of the edge. Probe (scripted input at 7bcc32a, Battlefield): full stick away while more than 60 from the edge on that side, else 0: runs, stops 41 from the edge, never leaves the ground.
- Change (2 blocks):
  1. `view/index-09.txt` (cpuThink, dummy branch, 4 spaces of indent). SEARCH `    else if (mode === 'jump') { if (c.onGround) inp.jump = inp.jumpPressed = true; }` -> REPLACE with the original line followed by `    else if (mode === 'runaway') { if (c.onGround) { const away = Math.sign(c.x - t.x) || 1, room = away > 0 ? stage.x + stage.w - c.x : c.x - stage.x; cpuStick(inp, room > 60 ? away : 0, 0); } }   // M1-CPU-10f: dash away from the player; stop 60 short of the stage edge`
  2. `view/index-11.txt`. SEARCH the line as item 19 leaves it: `    const modes = ['stand', 'shield', 'jump', 'attack', 'dashdance', 'cpu'];` -> REPLACE `    const modes = ['stand', 'shield', 'jump', 'attack', 'dashdance', 'cpu', 'runaway'];`
- Pitfall: (a) 'runaway' goes AFTER 'cpu' (section 220 checks attack -> dashdance -> cpu); (b) full stick (+-1) so it runs; (c) `stage` and `t` are cpuThink's existing variables.
- Done when: section 226's `M1-CPU-10f:` TODO line passes (both sides: runs, >= 200 away within 150 updates, >= 30 short of the edge, never airborne; p-cpumode cpu -> runaway "CPU: runaway" -> stand). G1, G2, G3 / G4 (the existing p-cpumode button).
### 22. M1-CPU-04b: a level >= 7 CPU dash-dances at the edge of range (ROADMAP M1-CPU-04, part b; spec run 7bcc32a; section 227; moved from Backlog 107 at verify run 3766ab6)
- Lane: Lucas (independent) | After: none (edit sites: `const CPU_ANCHORS = [` in `view/index-08.txt` and the neutral branch's `    // M1-CPU-01b2b: target below ...` comment line in `view/index-09.txt`, both once at 3766ab6; no open item or other [READY] item touches them; item 18 inserts at a later line of the same branch)
- Why: section 227 at 7bcc32a: a CPU placed 185 units from a passive opponent on FD walks straight in: 0% of its first 120 updates are an initial dash 80-220 units away, at levels 5, 7 and 10. ROADMAP M1-CPU-04: "dash-dance at the edge of the opponent's range" at level >= 7 (> 20% of frames at level 10). Reviewer decision (owner decision 33): a dash-dance window per dice, then a cooldown in which the CPU approaches as before, so it still attacks a passive opponent.
- Change (2 blocks):
  1. `view/index-08.txt`. SEARCH `const CPU_ANCHORS = [` -> REPLACE with `const CPU_DD = [0, 0, 0, 0, 0, 0, 0.4, 0.55, 0.7, 0.85], DD_MIN = 40, DD_COOL = 60;   // M1-CPU-04b: dash-dance dice by level, shortest window, cooldown in updates (estimates, GDD deviations)` followed by the original line.
  2. `view/index-09.txt` (cpuThink neutral branch, 4 spaces of indent). SEARCH `    // M1-CPU-01b2b: target below while standing on a soft platform: flick the stick down to drop through (no jump, no attack this update)` -> REPLACE with these 4 lines followed by the original line:
     ```
         if (M.ddT > 0 && (ad < 80 || !c.onGround)) { M.ddT = 0; M.ddCool = DD_COOL; }   // M1-CPU-04b: the opponent came close or the CPU left the ground: end the dash-dance
         if (M.ddT > 0) { if (--M.ddT === 0) M.ddCool = DD_COOL; cpuStick(inp, Math.floor(M.ddT / 8) % 2 ? -dir : dir, 0); inp.jump = inp.jumpPressed = false; M.jumpHold = 0; }   // full stick toward the opponent 8 updates, away 8; no jumps
         else if (M.ddCool > 0) M.ddCool--;   // cooldown: the CPU approaches as before
         else if (cpuLevelNum() >= 7 && c.onGround && t.onGround && ad > 90 && ad < 200) { M.ddCool = DD_COOL; if (Math.random() < CPU_DD[cpuLevelNum() - 1]) M.ddT = DD_MIN + Math.floor(Math.random() * 50); }   // one dice, then DD_COOL updates before the next
     ```
- Pitfall: (a) the 4 lines go AFTER the movement and jump-dice lines (block 2's anchor is the comment line right after them), so they override that update's stick and jump; (b) `cpuLevelNum() >= 7 &&` comes before `Math.random()` so levels 1-6 draw no extra random numbers (their seeded tests stay identical); (c) full stick (+-1): below STICK.smash it walks; 8 updates per side stay inside Stick's 10-update initial dash, so it never starts a run; (d) `dir`, `ad`, `t` are the branch's existing variables; `M.ddT` / `M.ddCool` start undefined, which every comparison above treats as 0.
- Done when: section 227's `M1-CPU-04b:` TODO line passes (20 trials from 185 away: level 10 >= 25%, level 7 >= 10% of the first 120 updates in an initial dash 80-220 away; every trial gets within 90 within 200 updates; CPU_DD) and its guard (level 5 < 5%). G1 (incl. the CPU damage check, section 200), G2.

### 23. M1-CPU-06a: a level >= 6 CPU hogs the ledge against a low recovery (ROADMAP M1-CPU-06, part a; Harper's draft proposals/done/M1-CPU-06a.md, rewritten at spec run 7bcc32a; section 224; moved from Backlog 104 at spec run 74448ec)
- Lane: Benjamin (chain) | After: M1-CPU-10f (no shared edit site with item 21; the chain only orders the two. Edit sites, every SEARCH re-checked once with `grep -cF` at 74448ec: `const CPU_LEVELS10 = [];` in `view/index-08.txt`; in cpuThink (`view/index-09.txt`) the `  if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;` line, the recovery branch's `    if (!c.helpless && c.attackFrame === 0 && !c.pending) {`, the ledge branch's `    if (M.ledgeWait < 0) ...` line and the neutral branch's first line. Item 24 replaces the ledge-branch line right AFTER the ledgeWait line (a different line) and inserts before the recovery branch's head (not inside it); both items keep every line the other one searches)
- Why: section 224 at 7bcc32a: on FD with the opponent held helpless 70 off the left ledge and 100 below the stage top, a CPU 60-294 in from that ledge hogs it (on the ledge within 60 updates, still there at 90) in 0 / 40 trials at level 9 and 2 / 40 at level 10: the neutral branch runs it to the edge, where it stops or runs off and the recovery branch double-jumps it straight back up. Probe (scripted input at 7bcc32a): a dash off the edge with the stick held back toward the stage in the air catches the ledge 4-35 updates after the start; a walk (stick 0.4) teeters at the edge and never falls. ROADMAP M1-CPU-06: a level 9 CPU hogs the ledge against an up-B recovery >= 50%, no self-destructs.
- Change (5 blocks):
  1. `view/index-08.txt`. SEARCH `const CPU_LEVELS10 = [];` -> REPLACE with the original line followed by `const CPU_HOG = [0, 0, 0, 0, 0, 0.3, 0.45, 0.6, 0.75, 0.9], HOG_DRIFT = 12;   // M1-CPU-06a: hog dice per opponent recovery by level; updates of drift back after running off (estimates, GDD deviations)`
  2. `view/index-09.txt` (cpuThink, 2 spaces of indent). SEARCH `  if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;   // keep holding shield through shieldstun` -> REPLACE with the original line followed by:
     ```
       const tLow = t.stocks > 0 && !t.onGround && !t.ledge && t.y > stage.y && (t.x < stage.x || t.x > stage.x + stage.w);   // M1-CPU-06a: the target is recovering below the stage top, beside the stage
       if (!tLow) M.hogGo = null; else if (M.hogGo == null) M.hogGo = !dummy && cpuEnabled && cpuLevelNum() >= 6 && Math.random() < CPU_HOG[cpuLevelNum() - 1];   // one hog dice per recovery
       if (c.ledge || c.onGround) M.hogT = 0;
     ```
  3. Same chunk, recovery branch (4 spaces of indent). SEARCH `    if (!c.helpless && c.attackFrame === 0 && !c.pending) {` -> REPLACE with these 2 lines:
     ```
         if (M.hogT > 0) { M.hogT--; cpuStick(inp, toStage, 0); }   // M1-CPU-06a: just ran off the edge to hog the ledge: drift back onto it (no jump, no up-B); recovers normally once HOG_DRIFT runs out
         else if (!c.helpless && c.attackFrame === 0 && !c.pending) {
     ```
  4. Same chunk, ledge branch (4 spaces). SEARCH `    if (M.ledgeWait < 0) M.ledgeWait = 10 + Math.floor(Math.random() * 30);` -> REPLACE with the original line followed by `    if (M.hogGo && tLow) M.ledgeWait = Math.max(M.ledgeWait, c.ledgeT + 1);   // M1-CPU-06a: hold the ledge while the target is still recovering below`
  5. Same chunk (2 spaces). SEARCH `  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {` -> REPLACE with these 3 lines followed by the original line:
     ```
       } else if (cpuEnabled && M.hogGo && tLow && c.onGround && actionable(c) && !c.shielding && c.stocks > 0) {   // M1-CPU-06a: ledge hog: dash off the near edge (a walk teeters); the recovery branch drifts it back onto the ledge
         cpuStick(inp, t.x < stage.x ? -1 : 1, 0);
         M.hogT = HOG_DRIFT;
     ```
- Pitfall: (a) block 2's lines must stay BEFORE the `if (dummy ...` chain (they come right after the shieldStun line) so `tLow` is defined for blocks 4 and 5 and `M.hogT` is reset on the ground before block 5 re-arms it; (b) full stick (+-1) in block 5: a walk stops at the edge; (c) in block 3 `toStage` is the recovery branch's own variable (defined at its top); keep the rest of that `if` block unchanged, it now starts with `else if`; (d) `cpuLevelNum() >= 6 &&` before `Math.random()` so levels 1-5 draw no extra random numbers; a training dummy never hogs (`!dummy`).
- Done when: section 224's `M1-CPU-06a:` TODO line passes (level 9 >= 20 / 40, level 10 >= 28 / 40 hogs; no stock lost in 240 updates) and its guard (level 5 never hogs, no self-destruct). G1, G2.
### 24. M1-CPU-09b: a level 10 CPU ledge-dashes when the getup is covered (ROADMAP M1-CPU-09, part b; spec run e17af88; section 219; moved from Backlog 101 at spec run 74448ec)
- Lane: Lucas | After: none (independent: M1-CPU-09a is DONE c9478a3, block 1 quotes the line it wrote; both SEARCH texts occur once at 74448ec; no other item of this pass replaces those lines: item 23 inserts a line after the ledgeWait line and keeps it, item 22 touches `const CPU_ANCHORS = [` and the neutral branch only)
- Why: section 219 at e17af88: with the opponent standing ready 45 units in from the ledge, a level 10 CPU always leaves by a ledge action (getup 10, attack 10, jump 12, roll 8 of 40); ROADMAP M1-CPU-09: level 10 uses ledge-dash. Measured with a scripted input: drop (stick down), double jump once `wallT` is 0 (Stick's wall jump would fire first while it is > 0 and kick it away), air dodge at (0.9 x toward, 0.45) once the feet are above the stage top: it wavelands onto the stage in 40 / 40.
- Change (2 blocks, `view/index-09.txt`, cpuThink):
  1. Ledge branch (4 spaces of indent). SEARCH the line as item 14 leaves it: `    if (c.ledgeT >= M.ledgeWait) { const opt = covered ? ['roll', 'jump'][Math.floor(Math.random() * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];` -> REPLACE with these 2 lines:
     ```
         if (covered && cpuLevelNum() >= 10 && c.ledgeT >= 6) { cpuStick(inp, 0, 1); M.ldash = -ledgeSide(c); M.ldJ = false; M.ldT = 0; }   // M1-CPU-09b: ledge-dash: drop (stick down); the M.ldash branch below finishes it
         else if (c.ledgeT >= M.ledgeWait) { const opt = covered ? ['roll', 'jump'][Math.floor(Math.random() * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];
     ```
  2. SEARCH `  } else if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {` -> REPLACE with these 7 lines followed by the original line:
     ```
       } else if (cpuEnabled && M.ldash && !c.ledge) {   // M1-CPU-09b: after the drop: double jump once the wall-jump window is closed, then air-dodge onto the stage
         const tw = M.ldash;   // +1 / -1 = toward the stage
         if (c.onGround || c.hitstun > 0 || ++M.ldT > 60) M.ldash = 0;
         else if (!M.ldJ) { cpuStick(inp, tw, 0); if (c.wallT === 0 && c.jumps > 0) { inp.jump = inp.jumpPressed = true; M.ldJ = true; } }
         else if (c.y + 40 < stage.y - 1 && !c.action) { cpuStick(inp, tw * 0.9, 0.45); inp.shield = true; }
         else cpuStick(inp, tw, 0);
     ```
- Pitfall: (a) block 2 goes BEFORE the recovery branch (that is its anchor) so the recovery code never runs during a ledge-dash; (b) the drop is the stick DOWN (`inp.down`), not away: away drifts off the stage; (c) the rest of the ledge statement (`if (opt === 'getup') ...` lines) stays unchanged; (d) `covered` and `stage` are the existing variables (item 14 defines `covered` inside the ledge branch); (e) level 9 keeps item 14's roll / jump (the section 215 test now uses level 9).
- Done when: section 219's `M1-CPU-09b:` TODO line passes (covered level 10: 40 / 40 ledge-dashes, a waveland `landing` on the stage within 60 updates of leaving the ledge; level 9 never) and section 215 keeps passing. G1, G2.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist; up to 6, owner decision 31)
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
**[READY] count: 5** (110, 111, 109, 108 new at spec run 74448ec; 105 from spec run 7bcc32a; 101 and 104 moved into the lanes as items 24 and 23 at spec run 74448ec). Order for freshness (31b): 110 (no shared line with any open item), then 111, 109, 108 and 105: each inserts an `else if` branch just before the neutral branch's first line, as item 23 does, and keeps that line, so any order applies; 108 also inserts before the recovery branch's first line as item 24 does. Backlog short: 5, not 6. The other unblocked M1 items need a design study first (M1-CPU-07b: measured at 74448ec, a Stick dthrow at 45% leaves the victim landing 75-90 units away with 8 frames of hitstun left, so only a dash + ftilt can reach: drafted by Harper next) or are reviewer-side (M1-EDGE-16 at 100 matches, M1-ART-01 audit); M2 items wait on M2-ENG-01.
110. [READY] M1-EDGE-06: a hidden tab pauses a local match (ROADMAP M1-EDGE-06; spec run 74448ec; section 232)
- Lane: Lucas or Benjamin | After: none (edit site: `const MAX_STEPS_PER_FRAME = 4;` in `view/index-11.txt`, once at 74448ec; no open item or other [READY] item touches that line or its neighbours)
- Why: section 232 at 74448ec: nothing listens to `visibilitychange`. Hiding the page for 5 s leaves the match `'playing'` (measured `hiddenState "playing"`), and the first frame back runs 4 match updates (`loop()` caps the delta at 100 ms and MAX_STEPS_PER_FRAME at 4). ROADMAP M1-EDGE-06: auto-pause when hidden (local matches), no catch-up burst.
- Change (1 block): `view/index-11.txt`. SEARCH `const MAX_STEPS_PER_FRAME = 4;` -> REPLACE with the original line followed by `document.addEventListener('visibilitychange', () => { if (document.hidden) { if (matchState === 'playing') togglePause(); lastTime = 0; } });   // M1-EDGE-06: a hidden tab pauses a local match; lastTime = 0 so the first frame back runs no catch-up updates`
- Pitfall: (a) pause only on hide (`document.hidden` true); showing the page again must NOT unpause (the player resumes from the pause menu); (b) use `togglePause()` (it also shows the pause overlay), and only when `matchState === 'playing'`, so the title screen, a paused match and the results screen stay as they are; (c) `lastTime` is the existing `let lastTime = 0;` three lines above: assign it, never redeclare it.
- Done when: section 232's `M1-EDGE-06:` TODO line passes (hidden -> `"paused"`, still paused when shown, 0 match updates on the first frame 5 s later; the title screen unchanged). G1.
111. [READY] M1-CPU-07a: a level >= 8 CPU tech-chases with a grab (ROADMAP M1-CPU-07, part a "tech chase"; spec run 74448ec; section 233)
- Lane: Lucas or Benjamin | After: none (edit sites, all once at 74448ec: `function cpuLv() { return CPU_LEVELS10[cpuLevelNum() - 1]; }` in `view/index-08.txt`; in cpuThink (`view/index-09.txt`) the `  if (c.onGround) M.giveUp = false;` line and the neutral branch's first line. Item 23 (M1-CPU-06a) and [READY] 105 / 108 / 109 also insert lines just before that neutral line and keep it: copy the SEARCH text from index.html as it is when you write the file; the order of those inserted `else if` branches does not matter)
- Why: section 233 at 74448ec: when the opponent 80-175 units away techs in place or tech-rolls toward / away, a CPU grabs or hits it within 8 updates of the end of the tech's intangibility in 3-4 / 20 trials at levels 5, 8 and 10 (only random neutral attacks). Probe (scripted at 74448ec): standing 25-45 units from where the tech ends (in place: its x; a tech roll: x + dir x 3.2 per remaining moving frame), facing it, a grab pressed when 3 frames of intangibility are left catches every tech; pressed 7 or more frames early it whiffs. ROADMAP M1-CPU-07: "Tech chase: wait at the predicted position and react to the option with reactFrames", success >= 40% at level 10.
- Change (3 blocks):
  1. `view/index-08.txt`. SEARCH `function cpuLv() { return CPU_LEVELS10[cpuLevelNum() - 1]; }` -> REPLACE with the original line followed by `const CPU_TECHCHASE = [0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9], TC_GAP = 30;   // M1-CPU-07a: tech-chase dice by level; grab spacing from the tech's end spot (estimates, GDD deviations)`
  2. `view/index-09.txt` (cpuThink, 2 spaces of indent). SEARCH `  if (c.onGround) M.giveUp = false;` -> REPLACE with the original line followed by:
     ```
       const tTech = !!(t.action && (t.action.type === 'tech' || t.action.type === 'techroll'));   // M1-CPU-07a: the target is teching (in place or rolling)
       if (!tTech || !cpuEnabled) { M.tcGo = null; M.tcT = 0; } else { M.tcT = (M.tcT || 0) + 1; if (M.tcGo == null) M.tcGo = !dummy && cpuLevelNum() >= 8 && Math.random() < CPU_TECHCHASE[cpuLevelNum() - 1]; }   // one dice per tech; tcT = updates the CPU has watched it
     ```
  3. Same chunk (2 spaces). SEARCH the neutral branch's first line `  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {` -> REPLACE with these 7 lines followed by the original line:
     ```
       } else if (cpuEnabled && M.tcGo && tTech && c.onGround && actionable(c) && c.stocks > 0 && t.stocks > 0) {   // M1-CPU-07a: tech chase: close in, read the tech after reactFrames, grab as its intangibility ends
         const a = t.action, inv = (a.inv || actionData(t, a.type).inv || [0, 0])[1];
         const goal = M.tcT >= rf && a.type === 'techroll' ? t.x + a.dir * 3.2 * Math.max(0, a.dur - 4 - Math.max(a.t, 3)) : t.x;   // before the read: where it is; after: where the tech roll ends (3.2 per moving frame, frames 3 .. dur-4)
         const side = Math.sign(goal - c.x) || c.facing, off = goal - side * TC_GAP - c.x;
         if (Math.abs(off) > 8) cpuStick(inp, Math.sign(off) * (Math.abs(off) > 40 ? 1 : 0.5), 0);
         else if (c.facing !== side) cpuStick(inp, side * 0.5, 0);   // in place: turn to face the spot
         if (M.tcT >= rf && a.t >= inv - 3 && c.facing === side && Math.abs(goal - c.x) < 50) inp.grabPressed = true;
     ```
- Pitfall: (a) the branch goes BEFORE the neutral branch (its anchor) so the neutral dice never run during a tech chase; (b) the grab waits for BOTH `M.tcT >= rf` (the reaction time; `rf` is cpuThink's existing `const rf = cpuLv().reactFrames || 20`) and `a.t >= inv - 3` (3 intangible frames left): pressing earlier whiffs on the intangibility; (c) a tech's `inv` is in ACTIONS (`tech` [0, 20], `techroll` [0, 22]), not on the action object, hence `a.inv || actionData(t, a.type).inv`; (d) 3.2 is the tech-roll speed in stepAction's `case 'roll': case 'techroll':` code; (e) `cpuLevelNum() >= 8 &&` before `Math.random()` so levels 1-7 draw no extra random numbers.
- Done when: section 233's `M1-CPU-07a:` TODO line passes (level 10 >= 13 / 20, level 8 6-17 / 20 caught within 8 updates of the end of the intangibility; CPU_TECHCHASE, TC_GAP) and its guard (level 5 <= 5 / 20). G1 (incl. the CPU damage check, section 200), G2.
109. [READY] M1-CPU-06c: a level >= 7 CPU waits in from the ledge and punishes the getup / roll (ROADMAP M1-CPU-06, part c; Harper's draft proposals/done/M1-CPU-06c.md, rewritten at spec run 74448ec; section 229)
- Lane: Lucas or Benjamin | After: none (edit sites, all once at 74448ec: the `const LEDGE_COVER_X = 90;` line in `view/index-08.txt`; in cpuThink (`view/index-09.txt`) the `  M.delay.push({ ...` line and the neutral branch's first line. Item 23 and [READY] 105 / 108 / 111 also insert lines just before that neutral line and keep it: copy the SEARCH text from index.html as it is when you write the file)
- Why: section 229 at 74448ec: with the opponent hanging on the left ledge of FD for 30 updates and then getting up (even trials) or rolling in (odd), a CPU that started 150-245 in stands anywhere from offstage to 32 in, and hits it within 8 updates of the end of the option's intangibility in 0 / 20 trials at level 7 and 4 / 20 at level 10. Probe (scripted at 74448ec): a down-smash started when 8 or fewer intangible frames are left, from 50-74 units in from the corner, hits the getup (ends 34 in) and the roll (ends 90 in) on their first vulnerable frame (its circles at +-40 cover both); walking to 62 in (full stick while > 40 away, 0.5 within, stop within 10) settles at 54-70 in and never leaves the ground. ROADMAP M1-CPU-06: "stand and punish the getup".
- Change (3 blocks):
  1. `view/index-08.txt`. SEARCH the whole line `const LEDGE_COVER_X = 90;   // M1-CPU-09a: an actionable grounded opponent this close to the ledge corner (stage side) covers the getup (estimate)` -> REPLACE with that line followed by `const CPU_LPUNISH = [0, 0, 0, 0, 0, 0, 0.5, 0.65, 0.8, 0.95], LEDGE_PUNISH_X = 62;   // M1-CPU-06c: getup-punish dice per hang by level; where to wait, units in from the ledge corner (estimates, GDD deviations)`.
  2. `view/index-09.txt` (cpuThink, 2 spaces). SEARCH `  M.delay.push({ x: t.x, y: t.y, attackFrame: t.attackFrame, attackType: t.attackType, onGround: t.onGround, vy: t.vy, shielding: t.shielding });` -> REPLACE with these 3 lines:
     ```
       M.delay.push({ x: t.x, y: t.y, attackFrame: t.attackFrame, attackType: t.attackType, onGround: t.onGround, vy: t.vy, shielding: t.shielding, act: t.action ? t.action.type : null });   // M1-CPU-06c: act = the target's action type, seen reactFrames late through `view`
       const tLedgeOpt = t.ledge || !!(t.action && (t.action.type === 'ledgegetup' || t.action.type === 'ledgeroll'));   // M1-CPU-06c: hanging, or getting up / rolling in from the ledge
       if (!tLedgeOpt || !cpuEnabled) M.lpGo = null; else if (M.lpGo == null) M.lpGo = !dummy && cpuLevelNum() >= 7 && Math.random() < CPU_LPUNISH[cpuLevelNum() - 1];   // one dice per hang
     ```
  3. Same chunk (2 spaces). SEARCH the neutral branch's first line `  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {` -> REPLACE with these 5 lines followed by the original line:
     ```
       } else if (cpuEnabled && M.lpGo && tLedgeOpt && c.onGround && actionable(c) && c.stocks > 0 && t.stocks > 0) {   // M1-CPU-06c: wait LEDGE_PUNISH_X in from the target's ledge; down-smash as its getup / roll intangibility runs out
         const side = ledgeSide(t), spot = (side < 0 ? stage.x : stage.x + stage.w) - side * LEDGE_PUNISH_X, off = spot - c.x;
         if (Math.abs(off) > 10) cpuStick(inp, Math.sign(off) * (Math.abs(off) > 40 ? 1 : 0.5), 0);
         const a = t.action;
         if (view && (view.act === 'ledgegetup' || view.act === 'ledgeroll') && a && a.inv && a.t >= a.inv[1] - 8 && !c.shielding) { cpuStick(inp, 0, 0); inp.cstick = { x: 0, y: 1 }; }   // C-stick down = down-smash; its circles at +-40 cover the getup (34 in) and the roll (90 in) end spots
     ```
- Pitfall: (a) block 2 keeps every existing field of the push and only adds `act`; `view` is that queue's reactFrames-old entry, so the CPU reacts late at low levels; (b) the down-smash waits for `a.t >= a.inv[1] - 8` (ledgeOptions puts `inv` on the ledge action): earlier it ends before the intangibility does; (c) no shield in the branch (`inp.shield` stays false, so a held shield is released; C-stick while shielding would roll); (d) `ledgeSide(t)` is the target's side; the spot is on the stage side (`- side * LEDGE_PUNISH_X`); (e) `cpuLevelNum() >= 7 &&` before `Math.random()`.
- Done when: section 229's `M1-CPU-06c:` TODO line passes (level 10 >= 15 / 20, level 7 6-17 / 20 punishes within 8 updates of the end of the intangibility, no stock lost; CPU_LPUNISH, LEDGE_PUNISH_X) and its guard (level 5 <= 4 / 20). G1 (incl. section 200), G2.
108. [READY] M1-CPU-06b: a level >= 8 CPU jumps out and hits a high recovery with fair / bair (ROADMAP M1-CPU-06, part b; Harper's draft proposals/done/M1-CPU-06b.md, rewritten at spec run 74448ec; section 228)
- Lane: Lucas or Benjamin | After: none (edit sites, all once at 74448ec: the `const COMBO_DI_KB = 100;` line in `view/index-08.txt`; in cpuThink (`view/index-09.txt`) the `  const cpuOffstage = ...` line, the recovery branch's first line and the neutral branch's first line. Item 24 (M1-CPU-09b) also inserts before the recovery line and item 23 / [READY] 105 / 109 / 111 before the neutral line; each keeps the line: copy the SEARCH text from index.html as it is when you write the file)
- Why: section 228 at 74448ec: on FD with the opponent held 100 units off the left ledge, feet 40 above the stage top (not helpless), a CPU standing 80-194 in never hits it in 90 updates at levels 5, 8, 9, 10 (it runs to the edge; the recovery branch brings it straight back). Probe (scripted at 74448ec): running at the edge, a short hop pressed 45-60 units before it with the stick toward the target, then A with the stick toward it once |dx| < 45 and |dy| < 50: a fair hits targets 40-160 units out at that height; a full hop flies over them. ROADMAP M1-CPU-06: offstage fair / bair, never offstage below the stage without a double jump.
- Change (4 blocks):
  1. `view/index-08.txt`. SEARCH the whole line `const COMBO_DI_KB = 100;   // M1-CPU-05: level >= 8 CPUs combo-DI hits weaker than this KB (estimate)` -> REPLACE with that line followed by `const CPU_EDGEAIR = [0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9], EDGEAIR_T = 24, EDGEAIR_X = 140;   // M1-CPU-06b: offstage-aerial dice by level, longest chase in updates, farthest out from the corner (estimates, GDD deviations)`.
  2. `view/index-09.txt` (cpuThink, 2 spaces). SEARCH `  const cpuOffstage = !c.onGround && !c.ledge && (c.x < stage.x + 10 || c.x > stage.x + stage.w - 10);` -> REPLACE with the original line followed by:
     ```
       const tHigh = t.stocks > 0 && !t.onGround && !t.ledge && t.y + 40 < stage.y && (t.x < stage.x || t.x > stage.x + stage.w);   // M1-CPU-06b: the target is offstage beside the stage, feet above the stage top
       if (!tHigh || !cpuEnabled) M.egGo = null; else if (M.egGo == null) M.egGo = !dummy && cpuLevelNum() >= 8 && Math.random() < CPU_EDGEAIR[cpuLevelNum() - 1];   // one dice per time the target is out there
       if (c.onGround || c.ledge || c.hitstun > 0) M.egT = 0;
     ```
  3. Same chunk. SEARCH the recovery branch's first line `  } else if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {` -> REPLACE with these 5 lines followed by the original line:
     ```
       } else if (cpuEnabled && M.egT > 0 && !c.onGround && !c.ledge && c.hitstop === 0 && c.hitstun === 0 && c.y + 40 < stage.y && c.x > stage.x - EDGEAIR_X && c.x < stage.x + stage.w + EDGEAIR_X) {   // M1-CPU-06b: airborne edgeguard; below the stage top or too far out the recovery branch takes over (double jump kept)
         M.egT--;
         const ex = t.x - c.x, ed = Math.sign(ex) || c.facing;
         cpuStick(inp, Math.abs(ex) > 20 ? ed : 0, 0);
         if (c.attackFrame === 0 && Math.abs(ex) < 45 && Math.abs(t.y - c.y) < 50) { cpuStick(inp, ed * 0.5, 0); inp.attackPressed = true; M.egT = 0; }   // stick toward the target: fair when facing it, bair when not
     ```
  4. Same chunk. SEARCH the neutral branch's first line `  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {` -> REPLACE with these 4 lines followed by the original line:
     ```
       } else if (cpuEnabled && M.egGo && tHigh && c.onGround && (actionable(c) || c.jumpsquat > 0) && c.stocks > 0) {   // M1-CPU-06b: run to the near edge, short hop out at the target
         const toT = t.x < stage.x ? -1 : 1, edge = toT < 0 ? stage.x : stage.x + stage.w;
         cpuStick(inp, toT, 0);
         if (c.jumpsquat > 0) M.egT = EDGEAIR_T; else if ((edge - c.x) * toT < 50) { inp.jump = inp.jumpPressed = true; M.egT = EDGEAIR_T; }   // jump released at once = short hop
     ```
- Pitfall: (a) a SHORT hop: press jump for one update and never hold it (a full hop flies over the target); (b) block 2's reset line clears `M.egT` on the ground, so block 4 sets it again every jumpsquat update; the air branch (block 3) runs from the first airborne update; (c) block 3 goes BEFORE the recovery branch, block 4 BEFORE the neutral branch (their anchors); (d) the aerial is A with the stick toward the target: controlPlayer picks fair when facing it and bair when not; (e) `cpuLevelNum() >= 8 &&` before `Math.random()` so levels 1-7 draw no extra random numbers; a training dummy never edgeguards (`!dummy`).
- Done when: section 228's `M1-CPU-06b:` TODO line passes (level 10 >= 14 / 20, level 8 4-16 / 20 hits within 90 updates, no stock lost in 300 updates; CPU_EDGEAIR) and its guard (level 5 never hits, no SD). G1 (incl. section 200), G2.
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
105. [READY] M1-CPU-04c: a level >= 8 CPU wavedashes out of shield after a blocked hit (ROADMAP M1-CPU-04, part c; spec run 7bcc32a; section 225)
- Lane: Lucas or Benjamin | After: none (edit sites, all once at 7bcc32a: `function cpuLevelNum() {` in `view/index-08.txt`; the `  if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;` line and the neutral branch's first line in `view/index-09.txt`. item 23 (M1-CPU-06a, was [READY] 104) and [READY] 108 / 109 / 111 insert next to the same lines and keeps them, so the two apply in either order: copy the SEARCH text from index.html as it is when you write the file)
- Why: section 225 at 7bcc32a: a CPU that blocks a jab (a training shield dummy turned into a normal level-L CPU as the shieldstun starts) never air-dodges in the 20 updates after the shieldstun ends: 0 / 40 at levels 5, 8 and 10. Probe (scripted input at 7bcc32a): jump, then on the first airborne update stick (0.9 x away, 0.45) + shield = an `airdodge` and a `landing` slide 64-81 units; the same press during jumpsquat is eaten (no air dodge). ROADMAP M1-CPU-04: wavedash OoS when the shield is pressured at level >= 8.
- Change (3 blocks):
  1. `view/index-08.txt`. SEARCH `function cpuLevelNum() {` -> REPLACE with `const CPU_WDOOS = [0, 0, 0, 0, 0, 0, 0, 0.4, 0.6, 0.8];   // M1-CPU-04c: chance to wavedash out of shield after a blocked hit, by level (estimate, GDD deviations)` followed by the original line.
  2. `view/index-09.txt` (2 spaces of indent). SEARCH `  if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;   // keep holding shield through shieldstun` -> REPLACE with the original line followed by `  if (c.shieldStun > 0 && c.onGround && c.shielding) M.wdArm = true; else if (M.wdArm && c.shieldStun === 0) { M.wdArm = false; if (!dummy && cpuEnabled && c.onGround && cpuLevelNum() >= 8 && Math.random() < CPU_WDOOS[cpuLevelNum() - 1]) { M.wdo = Math.sign(t.x - c.x) || -c.facing; M.wdJ = false; M.wdT = 0; } }   // M1-CPU-04c: one dice per blocked hit, on the first update after the shieldstun`
  3. Same chunk (2 spaces). SEARCH `  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {` -> REPLACE with these 4 lines followed by the original line:
     ```
       } else if (cpuEnabled && M.wdo && !c.ledge && c.hitstop === 0 && c.hitstun === 0) {   // M1-CPU-04c: wavedash out of shield: jump at once, then air-dodge down and away on the first airborne update
         if (++M.wdT > 15) M.wdo = 0;
         else if (c.onGround && c.jumpsquat === 0 && !M.wdJ) { inp.jump = inp.jumpPressed = true; M.wdJ = true; }
         else if (!c.onGround) { cpuStick(inp, -M.wdo * 0.9, 0.45); inp.shield = true; M.wdo = 0; }
     ```
- Pitfall: (a) the air dodge is pressed on the first update with `!c.onGround`, never during jumpsquat (eaten there); (b) `M.wdo` points TOWARD the target, so the stick is `-M.wdo` (away); (c) `cpuLevelNum() >= 8 &&` before `Math.random()` keeps levels 1-7 free of extra random numbers; (d) leave cpuThink's last line (`inp.shieldPressed = ...`) as it is: it turns the `inp.shield` of block 3 into the air-dodge press.
- Done when: section 225's `M1-CPU-04c:` TODO line passes (level 10 >= 24 / 40, level 8 6-26 / 40 wavedashes; CPU_WDOOS) and its guard (level 5 never). G1, G2.
106. M1-CPU-10f: moved to the pass as item 21 (verify run 3766ab6).
88. M1-EDGE-05: DONE a1d5b66 (emerged; section 196 check()).
87. M1-DEF-01c: item 2 of this pass (spec run a1d5b66).
85. M1-ATK-02: DONE 71c262d (parts a-c; rapid-jab finisher left for M2 fighter kits).
86. M1-DEF-06 part c: item 2 of this pass (spec run ec8cd9a). Was: Melee lying time (lie until an input; auto getup after a maximum) together with a CPU knockdown choice in cpuThink's action branch (today the CPU gives no input in knockdown, so a longer lying time would leave it down: both must land in one item).
84. CPU platform play (after item 1): the CPU never jumps UP to a platform target either (its jump dice need `ad > 70` and aim at nothing); candidate for M1-CPU-07 / the reaction-time draft.
81. Golden frame data (section 75): regenerated at spec run 523e338, FRAMEDATA_EXPECTED emptied.

## Next for Harper to draft (in order)
Copy each anchor line from the view/ chunk, and end every ANCHOR block with a line `>>>>>>> ANCHOR`. Skip any ID already assigned above or [READY] in the Backlog. Owner decision 34 (ROADMAP header) says which M1 items are kept; do not draft M1-MOV-05 crawl, M1-MOV-14, M1-HIT-14, M1-ATK-14, M1-ATK-16, M1-ENG-01 or M1-GRAB-05 (moved to M2 / M3).
1. M1-CPU-07b: a level >= 9 CPU follows a down-throw (ROADMAP M1-CPU-07: "a level-10 Stick CPU lands a 2+ hit true combo after a dthrow at 30-60% in >= 30%"). Measured at 74448ec (Stick on Stick, FD, victim 45%): the dthrow hits on the throw's frame 8, the thrower is actionable at frame 28 with the victim 75 units away and falling; the victim lands at frame 34, 87-90 units away, with 8 frames of hitstun left; a jump-out aerial (short / full hop, uair / nair / fair) never combos (0 of 36 probe runs). Say which follow-up can reach in time (dash + ftilt / jab, or a different throw such as uthrow), where in cpuThink's action branch (`a.type === 'hold'`) the CPU picks the throw, and how a test checks a TRUE combo (training.combo, or the victim's hitstun > 0 when the 2nd hit lands).
2. M1-INP-02c: pad bindings in `settings.bindings` (one action set per pad layout, like the keyboard sets of part 1); `m-controls` is already in MENU_ITEMS.menu.
3. M1-ART-01a: list the states that still share a pose or have none (the pose-distinctness test, section 76, samples every ACTIONS key; non-action states such as run brake, run turnaround, teeter, moonwalk, waveland slide are drawn from other fields) and draft the missing ones, one pose per state, with the joint angles.
4. M1-INP-02d: the light-shield and modifier actions in the bindings (ROADMAP M1-INP-02 "left" list).
(Not for Harper: items 21-24 are assigned; M1-CPU-06b, -06c, -07a, -04c and M1-EDGE-06 are [READY] 108, 109, 111, 105, 110; M1-EDGE-07..09 are DONE as reviewer tests; M1-EDGE-16 at 100 matches is reviewer-side.)
## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
