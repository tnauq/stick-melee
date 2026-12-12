# Stick Melee Review
Reviewed commit: 7bcc32a   Review time: 2026-12-12T04:45:00-06:00   Run: spec
Last spec run: 7bcc32a
Health: OK (index.html 3331 lines, was 3321 at 40f88d5; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 777/777 (node tests/sim.js; todo 0/13 open lines: sections 213, 215, 217-220, 224-227 TODO-FAIL as expected)
Roadmap: M0 48/49, M1 110/129, M2 0/70, M3 0/64, M4 0/34, M5 1/17, P 0/10 (M1-CPU-10 part e DONE; parts a-e done, f [READY])
DEV_RULES violations since 40f88d5: none (dd8c6db came through apply-edits; no other commits besides state / review).
Backlog: 6 [READY] (90, 107, 104, 105, 101, 106).

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| M1-CPU-10e (item 16) | VERIFIED dd8c6db | Diff = item 16's 8 blocks exactly, no test-only code. Section 223 TODO-PASS (stand / cpu, 100 / 160 off: high lands on the stage, lowest feet 11 below, peak 138 above; low dips to 108 below, then the stage), promoted to check(); the guard (default dummy falls) passes. The identical numbers for 100 and 160 are real (re-traced: x paths differ, the vertical arcs are the same). Seam: a dummy with Recover set that catches the ledge goes back to its cpuMode there (a stand dummy hangs until the ledge timer): acceptable for training. |
| M1-MOV-09 (item 13) | open | Section 213 TODO-FAIL at 7bcc32a; the corrected spec (verify run 40f88d5) has had no new edit file yet. |
| M1-CPU-09a (item 14) | open | Section 215 TODO-FAIL at 7bcc32a (covered level 9: getup 7, attack 8 of 40); no edit file in the last 2 implementer runs (Lucas idle). The spec is 2 small blocks: unchanged, both SEARCH texts once at 7bcc32a. |
| Draft M1-CPU-06a (Harper) | reviewed -> Backlog 104 [READY] | Core right (cpuThink, ledge hog from the stage). Rewritten: a walk teeters at the edge (probe), so the CPU dashes off and the recovery branch drifts it back for HOG_DRIFT updates (else it double-jumps away at once); a dice per recovery (CPU_HOG); the ledge branch holds the ledge while the target is below; the draft's index-08 anchor (COMBO_DI_KB) is item 14's line, moved to `const CPU_LEVELS10 = [];`. Test section 224. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-04a (item 17) -> M1-CPU-08b (item 18) -> M1-CPU-10d (item 19); Lucas = M1-MOV-09 (item 13), M1-CPU-09a (item 14); Harper = drafting (see "Next for Harper"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time.
Base: 7bcc32a (items 13, 14, 17-19; every SEARCH text re-checked once with `grep -cF` at 7bcc32a). Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19, the fuzz invariants RDAD-2 / R634-3, the CPU damage check section 200), G2 (all fuzzes), G3 / G4 for item 19's p-cpumode button. The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html and occurs there once. Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. Edit sites: item 13 = `const groundFriction` (index-01), the slide condition and the ground-movement chain of controlPlayer (index-06); item 14 = the COMBO_DI_KB line (index-08), the ledge branch's `if (c.ledgeT >= M.ledgeWait)` line (index-09); item 17 = `function cpuLv()` (index-08) and cpuThink's last line (index-09); item 18 = the neutral branch's `if (M.shield && c.onGround)` line (index-09); item 19 = the dummy branch's `mode === 'attack'` line (index-09) and the p-cpumode `modes` line (index-11). No two items replace the same line.
Items M1-CPU-10e (dd8c6db), M1-CPU-10c (d292777), M1-ART-02b (90c0da7), M1-CPU-10b (f4edc2d) and the older DONE items above are verified: do not resubmit them. Open this pass: items 13, 14, 17, 18, 19.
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

### 13. M1-MOV-09: moonwalk (ROADMAP M1-MOV-09; spec run 8c9e894; section 213; reviewer decision on the slide conflict; moved from Backlog 96 at spec run e17af88)
- Lane: Lucas | After: none (all 4 SEARCH texts occur once at e17af88; edit sites: `const groundFriction = 0.78;` in `view/index-01.txt`; the slide condition and the ground-movement branch of controlPlayer in `view/index-06.txt`; no open item or other [READY] item touches these lines; all SEARCH texts once at 8c9e894)
- Why: section 213 at 8c9e894: a touch-stick rotation (1, 0) x2, (0.7, 0.7), (0, 1), (-0.7, 0.7) x16 during Stick's initial dash starts `slide` on the (0.7, 0.7) update (downEdge with |vx| >= 0.7 x dash); without the slide, (0, 1) ends the dash (mx 0) and (-0.7, 0.7) starts a dash-back that turns the player around. The existing moonwalk block inside the dash branch can never run (facing is flipped to `dir` just before it). Decision: an analog stick below STICK.tilt during an initial dash is the moonwalk zone.
- Change (4 blocks):
  1. `view/index-01.txt`. SEARCH `const groundFriction = 0.78;` -> REPLACE with the original line followed by `const MOONWALK_ACCEL = 1.5, MOONWALK_CAP = 0.5, MOONWALK_MAX = 20;   // M1-MOV-09: backward accel per update, top speed x dash, longest moonwalk in updates (estimate, GDD deviations "Moonwalk")`
  2. `view/index-06.txt`. SEARCH `  if (inp.downEdge && p.onGround && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && Math.abs(p.vx) >= p.s.dash * 0.7) {` -> REPLACE `  if (inp.downEdge && p.onGround && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && Math.abs(p.vx) >= p.s.dash * 0.7 && !(inp.analog && p.dashT > 0 && !p.running)) {   // M1-MOV-09: an analog down during an initial dash is a moonwalk, not a slide`
  3. Same chunk: delete the dead block. SEARCH these 6 lines exactly (6 / 8 / 8 / 8 / 6 spaces of indent) and REPLACE with nothing:
     ```
           // Moonwalk (M1-MOV-09): during initial dash, stick through down to opposite applies backward accel, keeps facing
           if (p.dashT > 1 && inp.stickY > 0.35 && Math.sign(inp.stickX || 0) === -p.facing && Math.abs(inp.stickX || 0) > 0.25) {
             const backDir = -p.facing;
             p.vx += backDir * 1.35;   // stronger moonwalk accel
             if (Math.abs(p.vx) > p.s.dash * 0.55) p.vx = Math.sign(p.vx) * p.s.dash * 0.55;
           }
     ```
  4. Same chunk. SEARCH `    if (free && mx && p.running && dir !== p.facing) {` -> REPLACE with these lines (4 spaces of indent; the last one is the original condition turned into `} else if`):
     ```
         const mw = free && inp.analog && inp.down && p.dashT > 0 && !p.running;   // M1-MOV-09: moonwalk zone (analog stick in the lower half during an initial dash)
         if (!mw) p.moonT = 0;
         if (mw) {
           p.turnT = 0; p.pivotReady = false;
           if (++p.moonT >= MOONWALK_MAX) p.dashT = 0;   // the moonwalk ends with the dash
           const back = Math.sign(inp.stickX || 0) === -p.facing && Math.abs(inp.stickX || 0) > 0.25;
           if (back) p.vx = Math.max(-p.s.dash * MOONWALK_CAP, Math.min(p.s.dash * MOONWALK_CAP, p.vx - p.facing * MOONWALK_ACCEL));
           else p.vx *= 0.5;
         } else if (free && mx && p.running && dir !== p.facing) {
     ```
- Resubmit (verify run 40f88d5): the first edit file was rejected only for `STICK.tilt` in block 4 (test M0-INPUT-02b: controlPlayer must not read STICK). Block 4 now reads `inp.down` (= stickY > STICK.tilt); blocks 1-3 are unchanged.
- Pitfall: (a) the moonwalk branch must come FIRST in the ground chain (block 4 puts it there): at (0, 1) mx is 0 and the old chain would end the dash; (b) do not touch `p.facing` or `p.dashT` (except at MOONWALK_MAX) inside it; (c) keyboard input (`inp.analog` false) keeps sliding: section 32 'Down while dashing = slide' must keep passing; analog down while RUNNING still slides (section 213 guard); (d) the CPU's input has `analog: true`, so a CPU never slides out of an initial dash either; that is intended.
- Done when: section 213's `M1-MOV-09:` TODO line passes (facing 1 throughout, no action, >= 20 units back from the furthest point; the formula gives about 60) and its guard plus section 32 keep passing. G1, G2. Phone: a curved swipe through the bottom of the touch stick does it (the test uses the touch stick).
### 14. M1-CPU-09a: the CPU avoids a covered ledge getup at level >= 7 (ROADMAP M1-CPU-09, part a; spec run 8c9e894; section 215; moved from Backlog 98 at spec run e17af88)
- Lane: Lucas | After: none (both SEARCH texts occur once at e17af88; edit sites: the `const COMBO_DI_KB` line in `view/index-08.txt` and the ledge branch of cpuThink in `view/index-09.txt`; no open or [READY] item touches them; [READY] 97 edits another cpuThink line)
- Why: section 215 at 8c9e894: cpuThink's ledge branch picks getup / roll / attack / jump uniformly at every level: with the opponent standing ready 45 units in from the ledge a level 10 CPU still got up 7 / 40 and ledge-attacked 10 / 40. ROADMAP M1-CPU-09: level >= 7 avoids covered options (roll or ledge jump when covered).
- Change (2 blocks):
  1. `view/index-08.txt`. SEARCH `const COMBO_DI_KB = 100;   // M1-CPU-05: level >= 8 CPUs combo-DI hits weaker than this KB (estimate)` -> REPLACE with the original line followed by `const LEDGE_COVER_X = 90;   // M1-CPU-09a: an actionable grounded opponent this close to the ledge corner (stage side) covers the getup (estimate)`
  2. `view/index-09.txt` (cpuThink, ledge branch, 4 spaces of indent). SEARCH `    if (c.ledgeT >= M.ledgeWait) { const opt = ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];` -> REPLACE with:
     ```
         const corner = ledgeSide(c) < 0 ? stage.x : stage.x + stage.w;   // M1-CPU-09a: the ledge corner; the stage is on the -ledgeSide(c) side
         const covered = cpuLevelNum() >= 7 && t.onGround && actionable(t) && (t.x - corner) * -ledgeSide(c) >= 0 && Math.abs(t.x - corner) < LEDGE_COVER_X;
         if (c.ledgeT >= M.ledgeWait) { const opt = covered ? ['roll', 'jump'][Math.floor(Math.random() * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];
     ```
- Pitfall: (a) keep the rest of that line's statement (the `if (opt === 'getup') ...` lines after it) unchanged; (b) `stage` and `t` are already defined at the top of cpuThink; `actionable(t)` is the existing helper (index-01); (c) level <= 6 and uncovered ledges keep the 4-way pick (the test checks both).
- Done when: section 215's `M1-CPU-09a:` TODO line passes (covered, level 9: ledgeroll + ledgejump 40 / 40; level 3 still getup / attack; uncovered level 10 uses all four; the test now uses level 9 for the covered case because [READY] 101 will make a covered level 10 CPU ledge-dash). G1, G2.
### 15. M1-CPU-10c: DONE d292777 (verified at verify run 40f88d5; do not resubmit) - training OoS option
### 16. M1-CPU-10e: DONE dd8c6db (verified at spec run 7bcc32a; do not resubmit) - training Recover option
### 17. M1-CPU-04a: the CPU L-cancels by level (ROADMAP M1-CPU-04, part a; spec run e17af88; section 218; moved from Backlog 100 at spec run 7bcc32a)
- Lane: Benjamin (chain, 1 of 3) | After: none (edit sites: `function cpuLv()` in `view/index-08.txt` and cpuThink's last line `  inp.shieldPressed = ...` in `view/index-09.txt`, both once at 7bcc32a; no other open item touches them)
- Why: section 218 at e17af88: a CPU never presses shield during an aerial (the neutral branch needs attackFrame 0), so it never L-cancels: 0 / 100 dairs landing with lag at every level. ROADMAP M1-CPU-04: L-cancel rate 50 / 75 / 95 / 99% at levels 7 / 8 / 9 / 10.
- Change (2 blocks):
  1. `view/index-08.txt`. SEARCH `function cpuLv() { return CPU_LEVELS10[cpuLevelNum() - 1]; }` -> REPLACE with the original line followed by `const CPU_LCANCEL = [0, 0, 0, 0, 0, 0, 0.5, 0.75, 0.95, 0.99];   // M1-CPU-04a: L-cancel chance per aerial by level (ROADMAP M1-CPU-04)`
  2. `view/index-09.txt` (the last line of cpuThink, 2 spaces of indent). SEARCH `  inp.shieldPressed = inp.shieldPressed || (inp.shield && !M.prevShield); M.prevShield = inp.shield;` -> REPLACE with these 5 lines followed by the original line:
     ```
       if (cpuEnabled && !dummy && c.attackFrame > 0 && c.attackAir && !c.onGround) {   // M1-CPU-04a: one L-cancel dice per aerial; one shield press when the feet will reach a platform top within about 4 updates
         if (M.lcFor !== c.attackType) { M.lcFor = c.attackType; M.lcGo = cpuLevelNum() >= 7 && Math.random() < CPU_LCANCEL[cpuLevelNum() - 1]; }
         const fall = c.vy + c.kbVy, feet = c.y + 40;
         if (M.lcGo && fall > 0 && platforms.some(pl => c.x > pl.x - 4 && c.x < pl.x + pl.w + 4 && pl.y >= feet && pl.y - feet <= fall * 4)) { inp.shield = true; M.lcGo = false; }
       } else M.lcFor = null;
     ```
- Pitfall: (a) `cpuLevelNum() >= 7 &&` before `Math.random()` keeps levels 1-6 from drawing a random number (their seeded tests stay identical); (b) press once (`M.lcGo = false`): a second press after the aerial ends would be an air dodge; (c) the original last line must stay last: it turns `inp.shield` into `shieldPressed`, which sets `lcancelT` in controlPlayer.
- Done when: section 218's `M1-CPU-04a:` TODO line passes (100 dairs: level 5 0, level 7 35-65, level 8 60-90, level 9 >= 85, level 10 >= 95; no air dodge, no aerial cut short; CPU_LCANCEL). G1, G2, and the CPU damage check (section 200) keeps passing.
### 18. M1-CPU-08b: a level >= 8 CPU shield-drops through a soft platform onto a target below (ROADMAP M1-CPU-08, part b; spec run e17af88; section 217; moved from Backlog 99 at spec run 7bcc32a)
- Lane: Benjamin (chain, 2 of 3) | After: M1-CPU-04a (no shared line: the edit site is the neutral branch's `    if (M.shield && c.onGround) inp.shield = true;` line in `view/index-09.txt`, once at 7bcc32a)
- Why: section 217 at e17af88: a CPU shielding on the Battlefield left platform with the opponent 40-79 units across on the stage below leaves the platform straight out of its shield within 2 updates in only 3-4 / 40 trials at levels 5, 8 and 10 (the random 10% drop flick). ROADMAP M1-CPU-08: shield drop on platforms at level >= 8 (Melee: a soft down press in shield on a platform drops through).
- Change (1 block, `view/index-09.txt`, cpuThink neutral branch, 4 spaces of indent). SEARCH `    if (M.shield && c.onGround) inp.shield = true;` -> REPLACE with the original line followed by:
  ```
      if (cpuLevelNum() >= 8 && c.shielding && c.onSoft && t.y > c.y + 30 && ad < 160) {   // M1-CPU-08b: shield drop onto a target below (analog band SHIELD_DROP_Y)
        inp.shield = true; cpuStick(inp, 0, (SHIELD_DROP_Y[0] + SHIELD_DROP_Y[1]) / 2);
        inp.attackPressed = inp.grabPressed = inp.jump = inp.jumpPressed = inp.dropFlick = inp.downEdge = false; inp.sideEdge = 0; inp.cstick = null;
      }
  ```
- Pitfall: (a) the stick must stay inside SHIELD_DROP_Y (0.65-0.75): 0.7; a stick of 1 is a spot dodge; (b) clear every other press of this update (the grab / roll / attack dice above may have set one) or controlPlayer takes that option first; (c) `ad` and `t` are the branch's existing variables; the branch already requires shieldStun 0.
- Done when: section 217's `M1-CPU-08b:` TODO line passes (levels 8 and 10: 40 / 40 drops straight out of shield within 2 updates) and its guard (level 5 <= 10 / 40) keeps passing. G1, G2.
### 19. M1-CPU-10d: training CPU mode "dashdance" (ROADMAP M1-CPU-10, part d "fox-trot"; spec run e17af88; section 220; moved from Backlog 102 at spec run 7bcc32a)
- Lane: Benjamin (chain, 3 of 3) | After: M1-CPU-08b (no shared line: the dummy branch's `else if (mode === 'attack')` line in `view/index-09.txt` and the `const modes = [...]` line of `bindTap('p-cpumode'` in `view/index-11.txt`, both once at 7bcc32a; item 16's lines are other lines)
- Why: section 220 at e17af88: the training CPU modes are stand / shield / jump / attack / cpu; none dash-dances, so a player cannot practise punishing a dash dance (ROADMAP M1-CPU-10: "fox-trot").
- Change (2 blocks):
  1. `view/index-09.txt` (cpuThink, dummy branch, 4 spaces of indent). SEARCH `    else if (mode === 'attack') { if (c.attackFrame === 0 && c.onGround && c.animT % 40 === 0) inp.attackPressed = true; }` -> REPLACE with the original line followed by `    else if (mode === 'dashdance') { if (c.onGround) cpuStick(inp, Math.floor(M.frames / 10) % 2 ? -1 : 1, 0); }   // M1-CPU-10d: full stick right 10 updates, left 10 (fox-trot / dash-dance practice)`
  2. `view/index-11.txt`. SEARCH `    const modes = ['stand', 'shield', 'jump', 'attack', 'cpu'];` -> REPLACE `    const modes = ['stand', 'shield', 'jump', 'attack', 'dashdance', 'cpu'];`
- Pitfall: (a) full stick (+-1), not 0.5: below STICK.smash it walks; (b) `M.frames` is the CPU's update counter (already incremented at the top of cpuThink): do not add a new counter; (c) 'dashdance' is a dummy mode (`dummy` is true for every cpuMode except 'cpu'), so it never DIs or recovers: intended.
- Done when: section 220's `M1-CPU-10d:` TODO line passes (>= 8 turns in 120 updates, initial dash on >= 70% of them, never running, within 80 units of the start; p-cpumode attack -> dashdance "CPU: dashdance" -> cpu). G1, G2.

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
**[READY] count: 6** (104, 105, 106, 107 new at spec run 7bcc32a; 101 from spec run e17af88; 90 from spec run e60b00a; 99 / 100 / 102 moved into Benjamin's lane this run. Order for freshness (31b): 90 and 107 overlap no open lane line, then 104 and 105 (they share two insertion lines with each other only), then 101 (needs item 14's line) and 106 (needs item 19's line) last.)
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
90. [READY] M1-HIT-04d: bury hits (ROADMAP M1-HIT-04, part d; spec run e60b00a; section 208)
- Lane: Lucas or Benjamin | After: none (M1-HIT-04c landed; every SEARCH text re-checked once at e17af88; it inserts next to the same unchanged lines as M1-HIT-04c did: `respawn:` in ACTIONS, the `sleepFrames` line, applyHit's crouch-cancel comment, actionInput's knockdown line, actionPose's `case 'shieldbreak': {`; plus stepAction's `case 'respawn':` line; all once at e60b00a)
- Why: section 208 at e60b00a: `applyHit(a, v, 1, 0, 361, 0, { effect: 'bury' })` leaves no state. Golem (M2) down-B buries grounded victims. Melee has no bury (Brawl onward): estimate buryFrames(%) = round(40 + 0.8 x %), stuck in place, mashable, a hit frees (GDD deviations "Bury").
- Change (6 blocks):
  1. `view/index-07.txt` (ACTIONS). SEARCH `  respawn:     { dur: 300 },` -> REPLACE with the original line followed by `  buried:      { dur: 40 },                // M1-HIT-04d: stuck in the floor; startAction passes dur = buryFrames(victim %) (estimate, GDD deviations)`
  2. Same chunk (stepAction). SEARCH `    case 'respawn': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; p.invincible = RESPAWN_INVINCIBLE; skipPhysics = true; break;   // M1-HIT-08: frozen on the platform; a CPU leaves after 20 frames (estimate)` -> REPLACE with `    case 'buried': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; skipPhysics = true; break;   // M1-HIT-04d: no movement at all` followed by the original line.
  3. `view/index-05.txt`. SEARCH `function sleepFrames(pct) { return Math.round(SLEEP_BASE + SLEEP_PER_PCT * pct); }` -> REPLACE with the original line followed by `const BURY_BASE = 40, BURY_PER_PCT = 0.8;   // M1-HIT-04d (estimate, GDD deviations); mashing uses SLEEP_MASH` and `function buryFrames(pct) { return Math.round(BURY_BASE + BURY_PER_PCT * pct); }`
  4. Same chunk (applyHit). SEARCH `  // Crouch cancel: crouching takes 2/3 knockback; weak hits can't lift you off the ground.` -> REPLACE with this block followed by the original line:
     ```
       if (opts.effect === 'bury' && victim.onGround && kb <= 80 && !(victim.action && (victim.action.type === 'buried' || victim.action.type === 'grabbed'))) {   // M1-HIT-04d: a buried victim is freed instead (normal hit)
         startAction(victim, 'buried', { dur: buryFrames(victim.hp) });
         victim.vx = 0; victim.vy = 0; victim.kbVx = 0; victim.kbVy = 0; victim.hitstun = 0; victim.tumble = false; victim.lastKB = kb;
         victim.hitstop = hitlagFrames(dmg); attacker.hitstop = Math.max(attacker.hitstop, hitlagFrames(dmg));
         emit('particles', victim.x, victim.y + 30, 8, 0);
         return;
       }
     ```
  5. `view/index-08.txt` (actionInput). SEARCH `  } else if (a.type === 'knockdown' && a.t >= 10) {` -> REPLACE with `  } else if (a.type === 'buried') {   // M1-HIT-04d: mashing digs out sooner` and `    if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge) a.t += SLEEP_MASH;` followed by the original line.
  6. `view/index-04.txt` (actionPose). SEARCH `    case 'shieldbreak': {` -> REPLACE with `    case 'buried': return { arms: A(150, 30, 130, 40), stance: { near: 4, far: -4 }, drop: 28, tilt: Math.sin(t * 0.5) * 5 };   // M1-HIT-04d: sunk to the waist, arms up, wriggling` followed by the original line.
- Pitfall: (a) the bury check comes AFTER the sleep block and BEFORE crouch cancel (block 4 puts it there); (b) a second bury hit is a normal hit: the `buried` test in the condition does that, no extra code; (c) do not add 'buried' to GROUND_ONLY_ACTIONS; (d) the hitlag of the bury hit still runs (the test counts only non-hitlag updates).
- Done when: section 208's three `M1-HIT-04d:` TODO lines pass (buryFrames 40 / 120; 41 and 120 buried updates without moving even with vx / kbVx set; mashing < 0.6x; a normal or second bury hit frees; own pose) and its guard (airborne / tumble bury = normal hit) keeps passing. G1, G2, G5.
101. [READY] M1-CPU-09b: a level 10 CPU ledge-dashes when the getup is covered (ROADMAP M1-CPU-09, part b; spec run e17af88; section 219)
- Lane: Lucas (chain) | After: M1-CPU-09a (block 1 quotes the line item 14 writes; block 2's SEARCH occurs once at e17af88; no other item touches either)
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
103. M1-CPU-10e: moved to the pass as item 16 (verify run 40f88d5).
107. [READY] M1-CPU-04b: a level >= 7 CPU dash-dances at the edge of range (ROADMAP M1-CPU-04, part b; spec run 7bcc32a; section 227)
- Lane: Lucas (independent) | After: none (edit sites: `const CPU_ANCHORS = [` in `view/index-08.txt` and the neutral branch's `    // M1-CPU-01b2b: target below ...` comment line in `view/index-09.txt`, both once at 7bcc32a; no open item or other [READY] item touches them; item 18 inserts at a later line of the same branch)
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
104. [READY] M1-CPU-06a: a level >= 6 CPU hogs the ledge against a low recovery (ROADMAP M1-CPU-06, part a; Harper's draft proposals/done/M1-CPU-06a.md, rewritten at spec run 7bcc32a; section 224)
- Lane: Lucas or Benjamin | After: none (edit sites, all once at 7bcc32a: `const CPU_LEVELS10 = [];` in `view/index-08.txt`; in cpuThink (`view/index-09.txt`) the `  if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;` line, the recovery branch's `    if (!c.helpless && c.attackFrame === 0 && !c.pending) {`, the ledge branch's `    if (M.ledgeWait < 0) ...` line and the neutral branch's first line. Item 14 replaces the line right AFTER the ledgeWait line, a different line; [READY] 105 inserts next to the same shieldStun line and neutral-branch line but keeps both, so the two apply in either order; [READY] 101 inserts before the recovery branch's head, not inside it)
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
105. [READY] M1-CPU-04c: a level >= 8 CPU wavedashes out of shield after a blocked hit (ROADMAP M1-CPU-04, part c; spec run 7bcc32a; section 225)
- Lane: Lucas or Benjamin | After: none (edit sites, all once at 7bcc32a: `function cpuLevelNum() {` in `view/index-08.txt`; the `  if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;` line and the neutral branch's first line in `view/index-09.txt`. [READY] 104 inserts next to the same two lines and keeps them, so the two apply in either order: copy the SEARCH text from index.html as it is when you write the file)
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
106. [READY] M1-CPU-10f: training CPU mode "runaway" (ROADMAP M1-CPU-10, part f "run away"; spec run 7bcc32a; section 226)
- Lane: Benjamin (chain) | After: M1-CPU-10d (block 2 quotes the `modes` line as item 19 leaves it; block 1's SEARCH occurs once at 7bcc32a and no other item touches it)
- Why: section 226 at 7bcc32a: no training cpuMode runs away (ROADMAP M1-CPU-10 "run away", the last open part). Reviewer decision on the stage edge (owner decision 33): stop 60 short of the edge. Probe (scripted input at 7bcc32a, Battlefield): full stick away while more than 60 from the edge on that side, else 0: runs, stops 41 from the edge, never leaves the ground.
- Change (2 blocks):
  1. `view/index-09.txt` (cpuThink, dummy branch, 4 spaces of indent). SEARCH `    else if (mode === 'jump') { if (c.onGround) inp.jump = inp.jumpPressed = true; }` -> REPLACE with the original line followed by `    else if (mode === 'runaway') { if (c.onGround) { const away = Math.sign(c.x - t.x) || 1, room = away > 0 ? stage.x + stage.w - c.x : c.x - stage.x; cpuStick(inp, room > 60 ? away : 0, 0); } }   // M1-CPU-10f: dash away from the player; stop 60 short of the stage edge`
  2. `view/index-11.txt`. SEARCH the line as item 19 leaves it: `    const modes = ['stand', 'shield', 'jump', 'attack', 'dashdance', 'cpu'];` -> REPLACE `    const modes = ['stand', 'shield', 'jump', 'attack', 'dashdance', 'cpu', 'runaway'];`
- Pitfall: (a) 'runaway' goes AFTER 'cpu' (section 220 checks attack -> dashdance -> cpu); (b) full stick (+-1) so it runs; (c) `stage` and `t` are cpuThink's existing variables.
- Done when: section 226's `M1-CPU-10f:` TODO line passes (both sides: runs, >= 200 away within 150 updates, >= 30 short of the edge, never airborne; p-cpumode cpu -> runaway "CPU: runaway" -> stand). G1, G2, G3 / G4 (the existing p-cpumode button).
88. M1-EDGE-05: DONE a1d5b66 (emerged; section 196 check()).
87. M1-DEF-01c: item 2 of this pass (spec run a1d5b66).
85. M1-ATK-02: DONE 71c262d (parts a-c; rapid-jab finisher left for M2 fighter kits).
86. M1-DEF-06 part c: item 2 of this pass (spec run ec8cd9a). Was: Melee lying time (lie until an input; auto getup after a maximum) together with a CPU knockdown choice in cpuThink's action branch (today the CPU gives no input in knockdown, so a longer lying time would leave it down: both must land in one item).
84. CPU platform play (after item 1): the CPU never jumps UP to a platform target either (its jump dice need `ad > 70` and aim at nothing); candidate for M1-CPU-07 / the reaction-time draft.
81. Golden frame data (section 75): regenerated at spec run 523e338, FRAMEDATA_EXPECTED emptied.

## Next for Harper to draft (in order)
Copy each anchor line from the view/ chunk, and end every ANCHOR block with a line `>>>>>>> ANCHOR`. Skip any ID already assigned above or [READY] in the Backlog. Owner decision 34 (ROADMAP header) says which M1 items are kept; do not draft M1-MOV-05 crawl, M1-MOV-14, M1-HIT-14, M1-ATK-14, M1-ATK-16, M1-ENG-01 or M1-GRAB-05 (moved to M2 / M3).
1. M1-CPU-06b: offstage edgeguard aerial (level >= 8, read ROADMAP M1-CPU-06): when the opponent is offstage and above the stage top, the CPU jumps out and uses fair / bair toward it, keeping a double jump (no self-destruct). Build on [READY] 104's `tLow` / CPU_HOG lines (say which); give a test setup (FD, opponent drifting back 120 off the ledge, 40 above the stage).
2. M1-CPU-06c: stand and punish the ledge getup (level >= 7): when the opponent hangs on the ledge, the CPU waits 40-80 units in and attacks the getup / roll end position. Name the cpuThink lines; test with a training dummy on the ledge.
3. M1-CPU-07a: one tech-chase rule (level 10): after the opponent's knockdown / tech, wait reactFrames and move to where it ends up, then grab or jab. Say how 'where it ends up' is read (the action type and its roll distance).
4. M1-INP-02c: pad bindings in `settings.bindings` (one action set per pad layout, like the keyboard sets of part 1); `m-controls` is already in MENU_ITEMS.menu.
(Not for Harper: items 13, 14, 17-19 are assigned; M1-HIT-04d, M1-CPU-09b, -06a, -04c, -10f, -04b are [READY] 90 / 101 / 104-107; M1-TECH-07 and the M1-CPU-03 tech rate are reviewer tests (done); M1-DEF-04 part b and M1-EDGE-06..09 are reviewer-side tests.)
## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
