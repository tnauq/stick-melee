# Stick Melee Review
Reviewed commit: ec8cd9a   Review time: 2026-12-10T16:30:00-06:00   Run: spec
Last spec run: ec8cd9a
Health: OK (index.html 3112 lines; script parses; `REVIEWER=1 bash tools/check.sh` OK at ec8cd9a)
Tests: 679/679 (node tests/sim.js; M1-ATK-02c's 2 and M1-MOV-02's 2 TODO lines promoted, 1 test-side timing fix); TODO 0/5 (M1-MOV-05a, M1-DEF-06c, M1-MOV-02b, assigned, not counted)
Roadmap: M0 48/49, M1 78/128, M2 0/66, M3 0/63, M4 0/34, M5 1/17, P 0/10 (M1-ATK-02 DONE 71c262d; M1-MOV-02 part a DONE 226f87b, item stays ASSIGNED for part b)
DEV_RULES violations since last review (bcad4b5; last spec run 523e338): none. `8c313d8`, `96ad177`, `990a72d` only create edits/ and proposals/ files; `71c262d` (M1-ATK-02c), `226f87b` (M1-MOV-02) apply-edits; state commits. index.html 3106 -> 3110 -> 3112 lines.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 2. M1-ATK-02c | VERIFIED (`71c262d`, file `M1-ATK-02c.md`) | Diff = the spec's 7 blocks exactly (attacks.rapidjab 3/1/6 1 dmg 5/30 361 cycle 3; HITBOXES / ATTACK_ARMS rapidjab; JAB_END stick / zip; Zip moves.rapidjab cycle 2 kbg 25; held-A jab2 -> rapid; loop line clears hitLog). No test-only code. Loop: Stick active every 3, Zip every 2, ends 6 / 5 updates after release. Connect line failed only on the test: its second A press (update 4) fell inside jab 1's hitstop (updates 3-7), where controlPlayer drops presses, so jab 2 never started; press moved to update 8 -> Stick 5, 6, then 1% rapid hits every 6 updates (hit + 3 hitstop). 2 lines promoted. |
| 4. M1-MOV-02 | VERIFIED (`226f87b`, file `M1-MOV-02.md`) | Diff = the spec's 4 blocks (FIGHTERS actions runbrake / runturn Stick 18/20, Brick 22/24, Zip 15/18; shield and grab lines after the run-brake jump line). No test-only code. Counts 17/19, 21/23, 14/17; shield / grab on brake frame 4 for 3 fighters. 2 lines promoted. Up-smash out of run brake (ROADMAP spec) was left out: now item 3 (M1-MOV-02b). |
| Draft `M1-DEF-06c-2` | -> item 2 (proposals/done/) | Core right (dur 180 + CPU choice in one item). Fixed: `Math.random() < 0.4` per frame decides on lying frame ~16 almost always (its "~60% auto getup" was wrong); now 6% per frame from frame 10 and a uniform 4-way pick (getup / roll toward / roll away / getup attack); the stepAction anchor is not needed (end-of-action getup stays). |
| Draft `M1-MOV-05` | -> item 1 as part a (proposals/done/) | Draft gave no code lines; rewritten as two timers `crouchT` / `standT`, states 'squat' / 'standup' in deriveState, stance ramp. Crawl dropped from this part: no current fighter crawls (Slick / Shade are M2; M1-MOV-14). |
| CI-rejected draft `20261210-211423-M1-DEF-06c.md` | Harper's own anchor error | Anchor 2 was a paraphrase, not index.html text; the redraft `-2` passed. Nothing to fix reviewer-side. |
| Lanes in the last implementer run | all delivered | STATE.md: drafts 1/1, idle none. |
| Seams / play-test | 1 finding, no bug | Diff 523e338..ec8cd9a read as one change. Presses inside hitlag are dropped (`p.pending = null` in controlPlayer's stun return), so a mashed jab 2 press during jab 1's 4-frame hitlag is lost; Melee also processes no interrupts during hitlag, so kept (recorded here, no item). Rapid jab on a pinned victim: 1% every 6 updates (hit + 3 hitstop), no stuck state; `hitLog` is per attack and cleared only by the rapidjab loop. M1-MOV-02's `actions` overrides merge with Stick's / Brick's existing spotdodge / roll entries (section 178 + spot dodge checks pass). Fuzz, RDAD-2, R634-3 pass. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-MOV-05a; Lucas = M1-DEF-06c, M1-MOV-02b; Harper = drafting (see "Next for Harper to draft"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time, Harper's draft first (owner decision 30a).
Base: ec8cd9a. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19 and section 51, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes), G5 (pose distinctness, section 76). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at ec8cd9a and occurs there once (checked with `grep -cF`). Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. No two items share a SEARCH line or a function line (checked: item 1 = STATES / deriveState / controlPlayer's crouch lines / the stance line; item 2 = ACTIONS.knockdown / cpuThink; item 3 = actionInput).
If a check fails on something your item does not touch, submit `ITEM: SKIPPED <ID>` with the check's JSON instead of adding unrelated fixes: the reviewer traces it.

### 1. M1-MOV-05a: crouch entry (squat) and stand-up states (ROADMAP M1-MOV-05, part a)
- Lane: Benjamin | After: none. Edit sites: `STATES` and `deriveState` (`view/index-01.txt`), `isCrouched` stance line in `legTarget` (`view/index-03.txt`), two lines of `controlPlayer` (`view/index-06.txt`). No other item of this pass touches them.
- Why: section 180 at ec8cd9a: holding down gives p.state 'crouch' on the first update and releasing gives 'idle' at once (trace `crouch x20, idle x12`); there is no `p.crouchT`. Melee has Squat (entry), SquatWait and SquatRv (stand up); crouch cancel works from the first squat frame. Frame counts not found (owner decision 27): estimate SQUAT_FRAMES 3, STANDUP_FRAMES 6 (GDD deviations).
- Change (6 blocks):
  1. `view/index-01.txt`. SEARCH `const STATES = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'crouch', 'run', 'dash', 'walk', 'idle'];` -> REPLACE `const STATES = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'squat', 'crouch', 'run', 'dash', 'walk', 'standup', 'idle'];` and a new line after it: `const SQUAT_FRAMES = 3, STANDUP_FRAMES = 6;   // M1-MOV-05a: crouch entry / stand-up frames (estimate, GDD deviations)`
  2. `view/index-01.txt`. SEARCH `  if (p.crouching) return 'crouch';` -> REPLACE `  if (p.crouching) return p.crouchT <= SQUAT_FRAMES ? 'squat' : 'crouch';   // M1-MOV-05a`
  3. `view/index-01.txt`. SEARCH `  return Math.abs(p.vx) > 0.5 ? 'walk' : 'idle';` -> REPLACE `  return Math.abs(p.vx) > 0.5 ? 'walk' : (p.standT > 0 ? 'standup' : 'idle');   // M1-MOV-05a`
  4. `view/index-06.txt` (controlPlayer, before the action check). SEARCH `  p.crouching = false;` -> REPLACE two lines: `  if (!p.crouching) p.crouchT = 0;   // M1-MOV-05a: p.crouching still holds last update's value here` and `  p.standT = Math.max(0, (p.standT || 0) - 1);` then the original `  p.crouching = false;` line.
  5. `view/index-06.txt`. SEARCH `  p.crouching = p.onGround && inp.down && !attacking && !p.pending && !p.shielding && Math.abs(p.vx) < 1.5;` -> REPLACE: that line unchanged, then `  if (p.crouchT > 0 && !p.crouching) p.standT = STANDUP_FRAMES;   // M1-MOV-05a: released this update` and `  p.crouchT = p.crouching ? (p.crouchT || 0) + 1 : 0;`
  6. `view/index-03.txt` (legTarget stance). SEARCH `  else if (isCrouched(p)) { st = GROUND_STANCE.crouch; drop = st.drop; }` -> REPLACE `  else if (isCrouched(p)) { st = GROUND_STANCE.crouch; drop = st.drop * Math.min(1, (p.crouchT || SQUAT_FRAMES) / SQUAT_FRAMES); }   // M1-MOV-05a: squat lowers over 3 frames` and a new line `  else if (p.standT > 0 && Math.abs(p.vx) <= 0.5) { st = GROUND_STANCE.crouch; drop = st.drop * p.standT / (STANDUP_FRAMES + 1); }   // M1-MOV-05a: stand-up rises over 6 frames`
- Pitfall: (a) order in block 5 matters: set `standT` from the OLD `crouchT` before `crouchT` is updated; (b) block 4 must sit before `p.crouching = false;`, which runs every update before the action and stun returns (only the C-stick attack returns earlier), so a hit or an action clears `crouchT` and a stale `standT` runs out by itself; (c) keep `p.crouching` exactly as it is (crouch cancel and the low profile read it from squat frame 1: guard line); (d) add no new movement lock: walking, jumping or attacking out of standup is allowed (deriveState shows 'walk' etc. first); (e) the player literals need no new fields (`|| 0` handles undefined); (f) STATES must list exactly the 20 names (section 148 compares the list).
- Done when: the 2 TODO lines "M1-MOV-05a:" pass (section 180: squat on updates 1-3 then crouch, standup 6 +-1 then idle, Stick / Brick / Zip; crouchT 1 on the first crouch update; never 'standup' while moving); "M1-MOV-05a (guard)", section 148 (M1-ENG-02, now accepting the 20 states), "Crouch cancel" (section ~20) and "Part A: crouching lowers the capsule top" still pass; G1, G2, G5.

### 2. M1-DEF-06c: lying time and the CPU's knockdown choice (ROADMAP M1-DEF-06, part c)
- Lane: Lucas | After: none. Edit sites: `ACTIONS.knockdown` (`view/index-07.txt`), `cpuThink`'s action branch (`view/index-09.txt`). No overlap with items 1 and 3.
- Why: section 179 at ec8cd9a: with no input a knockdown lasts 29 updates (ACTIONS.knockdown dur 30), then the auto getup; in 200 CPU knockdowns the CPU always took the in-place getup after 29 updates (cpuThink's action branch handles only 'hold' and 'grabbed', so the CPU gives no input lying down). Melee: a player may lie until it acts. Limit not found (owner decision 27): estimate 180 frames (ROADMAP "up to 180 [verify]"), GDD deviations. Both changes land together, or a longer lying time would leave the CPU down 3 seconds every time.
- Change (2 blocks):
  1. `view/index-07.txt`. SEARCH `  knockdown:   { dur: 30 },` -> REPLACE `  knockdown:   { dur: 180 },   // M1-DEF-06c: lie until an input, auto getup after 180 (estimate, GDD deviations)`
  2. `view/index-09.txt`. SEARCH `    if (a.type === 'grabbed' && Math.random() < 0.25) inp.attackPressed = true;` -> REPLACE: that line unchanged, then
     ```js
         if (a.type === 'knockdown' && a.t >= 10 && Math.random() < 0.06) {   // M1-DEF-06c: lie a little, then getup / roll toward / roll away / getup attack
           const k = Math.floor(Math.random() * 4);
           if (k === 0) cpuStick(inp, 0, -1); else if (k === 1) cpuStick(inp, c.facing, 0); else if (k === 2) cpuStick(inp, -c.facing, 0); else inp.attackPressed = true;
         }
     ```
- Pitfall: (a) a per-frame chance, not a once-per-lying pick: no new CPU memory field is needed, because the knockdown ends on the frame the CPU acts; (b) only set `inp` fields (actionInput's knockdown branch, active from `a.t >= 10`, starts techroll for |stickX| >= 0.6, getupattack for A, getup for up); never call startAction from cpuThink; (c) keep stepAction's `if (a.type === 'knockdown') startAction(p, 'getup');` (the auto getup after 180); (d) do not touch the human input path: a human who presses nothing now lies 180 frames (Melee).
- Done when: the 2 TODO lines "M1-DEF-06c:" pass (section 179: no input -> 179 +-1 updates lying then getup, Stick / Brick / Zip; A on update 150 -> getupattack; 200 CPU knockdowns: <= 2 auto getups, none before update 10, mean wait 12-60, getup 15-40%, getup attack 15-40%, each roll 10%+); sections 174 (M1-DEF-06a, its loop now 200 updates), 177 (M1-DEF-06b) and the jab-reset checks still pass; G1, G2 (fuzzes vs the CPU).

### 3. M1-MOV-02b: up-smash out of run brake (ROADMAP M1-MOV-02, part b)
- Lane: Lucas | After: none (independent: actionInput's run-brake lines; no other item of this pass edits actionInput).
- Why: section 181 at ec8cd9a: in 'runbrake', W + J (tap jump off) or C-stick up (Numpad8) on brake frame 4 leaves the player in 'runbrake' with no attack (Stick / Brick / Zip). ROADMAP M1-MOV-02 spec: run brake "can act with jump, shield, upsmash, grab"; part a (226f87b) added shield and grab only.
- Change (1 block): `view/index-08.txt` (actionInput). SEARCH `  if (a.type === 'runbrake' && p.onGround && inp.grabPressed) { startAction(p, 'grab'); return; }   // M1-MOV-02: standing grab out of run brake` -> REPLACE: that line unchanged, then
  `  if (a.type === 'runbrake' && p.onGround && ((inp.attackPressed && inp.up) || (inp.cstick && inp.cstick.y < 0 && -inp.cstick.y > Math.abs(inp.cstick.x)))) { p.action = null; startAttack(p, 'usmash', false); return; }   // M1-MOV-02b: up-smash out of run brake (uncharged)`
- Pitfall: (a) `p.action = null` BEFORE startAttack, or the attack runs under the action; (b) only up + A or C-stick up: A alone stays as it is (guard line); (c) the jump line above stays first, so with tap jump on, pressing up jumps (Melee); (d) `inp.cstick` is an object `{ x, y }` (up = y < 0) or null, as in cpuThink's C-stick line.
- Done when: the TODO line "M1-MOV-02b:" passes (section 181: usmash on the press update from W + J and from Numpad8, action null, Stick / Brick / Zip); "M1-MOV-02b (guard)", section 178 (M1-MOV-02) and section 162 (M1-MOV-11a) still pass; G1, G2.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1.-70. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
71. M1-CPU-01b3: DONE 7bdaa5f (verified spec run 6a14c3b).
72. M1-ATK-03: DONE 14aeda8 (verified spec run 3f4c89c).
73. M1-HIT-05 note for the drafter: `applyHit` already sends every hit away from the attacker's centre (`dir = Math.sign(victim.x - attacker.x) || attacker.facing`), so "dsmash back circle sends backward" already holds; the open part is Melee's default (send along the attacker's facing, e.g. a cross-up fair) with a per-circle `flip`, which changes many hits: the draft must list which moves keep 'away'.
74. Next (not yet specified): M1-MOV-11b (per-row table: crouch-to-jump, turnaround rows after M1-MOV-02 / 04), M1-CPU-01 part 2c (CPU tech / wall tech by input, 4-player target choice), M1-CPU-02 reaction time (draft rejected at spec run 523e338: redraft with lines). M1-MOV-02: item 4 of this pass.
75. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
76. Analog dash threshold: a touch / pad stick ramped slowly past 0.6 starts a run (section 161 probe at e1474ae). In Melee a dash needs a fast flick; a slow tilt to full is a walk. Candidate finding for M0-INPUT-02; not yet specified.
77. M0-INPUT-01 input latency audit (reviewer-side measurement in tools/browser-check.js; Chromium + Playwright available). Not an implementer item.
78. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
79. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).
80. M1-HIT-08 CPU leave rule: item 1 of this pass (M1-CPU-01b4).
82. M1-DEF-04 part b (reviewer, after item 5): the out-of-shield table as tests. Measured at af870ac: A in shield = grab (Melee), B in shield = nothing, Z = grab, side = roll, down = spot dodge, C-stick up = nothing, jump = jumpsquat, release = 15-frame `shieldrelease`; up-B OoS via jumpsquat works; up-smash OoS needs item 3.
83. M1-CPU-02 measurement (spec run af870ac): with both players parked 120 apart for 60 frames and the human starting an fsmash, the CPU's first shield / roll / spot dodge / attack comes 4-58 frames later at every level (L1 reactFrames 40: 5, 8, 9, 10, 14 ...; L9: 4, 7, 13 ...), so non-reactive dice (shield dice, attack dice on `view.attackFrame`) answer before `reactFrames`. The draft must say which decisions read `view` only.
**[READY] count: 0** (spec run ec8cd9a: both waiting drafts became items 1 and 2 of this pass, M1-MOV-02b item 3. 3 items for 2 lanes plus Harper's drafts; the verify run refills from the next spec run).
85. M1-ATK-02: DONE 71c262d (parts a-c; rapid-jab finisher left for M2 fighter kits).
86. M1-DEF-06 part c: item 2 of this pass (spec run ec8cd9a). Was: Melee lying time (lie until an input; auto getup after a maximum) together with a CPU knockdown choice in cpuThink's action branch (today the CPU gives no input in knockdown, so a longer lying time would leave it down: both must land in one item).
84. CPU platform play (after item 1): the CPU never jumps UP to a platform target either (its jump dice need `ad > 70` and aim at nothing); candidate for M1-CPU-07 / the reaction-time draft.
81. Golden frame data (section 75): regenerated at spec run 523e338, FRAMEDATA_EXPECTED emptied.

## Next for Harper to draft (in order)
1. M1-MOV-04 pivot and smash-turn dash timing (tilt turn DONE; ROADMAP M1-MOV-04 done-when: pivot fsmash moves >= 15 units in the old direction while facing the new one).
2. M1-CPU-02-2 reaction time, redrafted with the exact cpuThink lines (read the rejection note in proposals/rejected/*-M1-CPU-02.md and Backlog 83).
3. M1-MOV-07b shield drop window (platform-drop part DONE; ROADMAP M1-MOV-07: shield + down inside a notch window; keyboard shield + down).
4. M1-HIT-01 crouch cancel tied to squat / crouch (after item 1: check what is still missing against its ROADMAP done-when, CC kb 100 -> 66.7 no tumble, 130 -> 86.7 tumble).
5. M1-ATK-06 (next TODO M1 attack item; read its ROADMAP entry).

## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
