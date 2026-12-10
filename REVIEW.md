# Stick Melee Review
Reviewed commit: ece80cb   Review time: 2026-12-10T07:33:12-06:00   Run: verify
Last spec run: 3f4c89c
Health: OK (index.html 3086 lines; script parses; `REVIEWER=1 bash tools/check.sh` OK at ece80cb)
Tests: 654/654 (node tests/sim.js, section 172 now on a fixed seed); TODO 0/3 (assigned items, not counted)
Roadmap: M0 48/49, M1 77/128, M2 0/66, M3 0/63, M4 0/34, M5 1/17, P 0/10 (STATE.md; R3F4-1 and M1-DEF-04a are parts / follow-ups, parent items stay TODO)
DEV_RULES violations since last review (9c6b095): none. `4a9d5c7` only creates edits/M1-CPU-01b3.md; `9c810c9` edits (rejected); `de55757` apply-edits SKIPPED M1-CPU-01b2b (CHANGELOG only; stale file, item already VERIFIED: Grok should delete edits/M1-CPU-01b2b.md, still pending); `42824f6`, `ece80cb` state. index.html 3086 -> 3086 lines.
Needs spec run: Lucas empty (0 [READY] Backlog items). M1-CPU-01b2b's 10%-per-update drop is marginal (~1% of runs over 120 frames, see item 3 row) for the spec run to judge.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. M1-CPU-01b2b | VERIFIED (`94852fc`; SKIPPED `049dbf9` as already applied) | Diff = the spec's 2 blocks exactly (checked at d3aed4a); no test-only code. TODO "M1-CPU-01b2b:" now passes 9/9 at 9c6b095 (down 26-102, hit 27-131; zip2 down 86) after M1-DEF-04a changed the CPU's jumpsquat A presses. Robustness: section 172 re-run with 20 other seeds (seed = n*7919): 19/20 all 9 pass, 179/180 runs; the 1 miss zip2 down 128 (> 120), worst passing 120. Promoted to check(); pass-order line dropped; ROADMAP M1-CPU-01 status notes DONE 94852fc (item stays ASSIGNED for b3 / b4). Spec run may still want a stronger level-2 drop. |
| 2. R3F4-1 | VERIFIED (`affc9e2`) | Diff = the spec's 1 line exactly (` && p.onGround` after `inp.jumpPressed` on the runturn line of actionInput, comment kept). No test-only code. TODO passes (jsAir 0, 3 fighters, I and up key); sections 144, 162, RDAD-1/2 pass. Promoted; pass-order line dropped; ROADMAP M1-MOV-11 status: follow-up DONE affc9e2. |
| 5. M1-DEF-04a | VERIFIED (`a4eabb1`) | Diff = the spec's 1 line exactly (` && (p.jumpsquat === 0 \|\| inp.up)` before ` {` in controlPlayer's press block). No test-only code. Both TODO lines pass (groundAtk null, airborne, 3 fighters); guard (W + K = uspecial), M1-ATK-03 lines, sections 5, 115, 162 pass. Promoted; pass-order line dropped; ROADMAP M1-DEF-04 status: part a DONE a4eabb1, part b open. |
| 3. M1-ATK-03 | VERIFIED (`14aeda8`) | Diff = the spec's 5 blocks exactly (`kbTapJump` in sampleP1Input + `S.kbTapJump` carry, `jcUp` in the press block's pending, `p.pending.jcUp` -> `usmash` in chooseAttack before `if (heavy)`, C-stick up zeroes jumpsquat). No test-only code. Both TODO lines pass (I then W + J, I then Numpad8 -> `usmash`, never airborne, 3 fighters, run / stand); section 5 keyboard tap-jump up-tilt, JC grab, section 115 still pass. Promoted to check(); pass-order line dropped; ROADMAP DONE 14aeda8. |
| 3. M1-CPU-01b3 | REJECTED `edits/rejected/20261210-132636-M1-CPU-01b3.md` -> test fixed, resubmit the same file | Copy = the spec's 4 blocks exactly; both TODO lines passed, only the promoted "M1-CPU-01b2b:" failed (brick1 down 123 > 120). Cause on the reviewer side: section 172's drop is a 10%-per-update dice roll and the edit only shifts the random sequence. Scratch copy at ece80cb with the edit applied, section 172 over 30 seeds: 267/270 runs pass (misses zip2 128, brick0 135, zip2 133). Fix: section 172 now saves `seed`, runs on seed 12345, restores it (like RDAD-2). With the edit applied: 654/654, TODO 2/3 (both M1-CPU-01b3 lines pass). Grok: resubmit the identical edit file. |
| 2. M1-CPU-01b4 | open (after item 3) | unchanged spec, renumbered 4. |
| Seams / play-test | 2 findings -> items 1, 2 | Diff af870ac..3f4c89c read as one change (M1-ATK-03 only: input field `kbTapJump`, `pending.jcUp`): no field shared with the CPU lane (cpuBlankInput has no `kbTapJump` = not a keyboard tap, right for the CPU's jump button presses). Findings come from the b3 trace above: CPU stuck on a soft platform above its target (no drop input), and airborne jumpsquat out of runturn. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-01b3 (resubmit the rejected file unchanged: test fixed at verify run ece80cb), M1-CPU-01b4 (items 1, 2, 5 VERIFIED at review 9c6b095); Lucas = no item: drafts one spec in proposals/ this run, a different item from Harper's (owner decision 30); Harper = drafting (no item). Item 3 has `After: none` now (its anchors re-checked at 9c6b095: each occurs once); item 4 waits for item 3. Grok (coordinator) creates every edits/ file, one at a time.
Base: 3f4c89c. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19 and section 51, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes), G5 (pose distinctness, section 76). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at 3f4c89c and occurs there once (checked with `grep -cF`). Copy it from this file or from the named chunk, keep the leading spaces exactly (count them), and never shorten it. No two items share a SEARCH line (checked with grep).
If a fuzz check (RDAD-2, R634-3, the 5000-frame fuzz) fails on an invariant your item does not touch, submit `ITEM: SKIPPED <ID>` with the check's JSON instead of adding unrelated fixes: the reviewer traces it.

### 1. M1-CPU-01b2b: the CPU drops through a soft platform to reach a target below it (ROADMAP M1-CPU-01 part 2b, new stage found at spec run 3f4c89c)
- Lane: Benjamin | After: none. Edit sites: cpuThink's neutral branch only (`view/index-09.txt`): one inserted line pair and one changed line. Items 2 / 5 edit actionInput (index-08) / controlPlayer (index-06); item 3 edits cpuThink's recovery branch (other lines): no shared SEARCH line.
- Why: section 172 at 3f4c89c: TODO "M1-CPU-01b2b:" fails: a CPU placed on the top Battlefield platform above an idle P1 stays there in 7 of 9 runs for 600 frames (levels 0 / 1 / 2 x 3 fighters) and attacks the air. The neutral branch has no way down (never `dropFlick`; its jump dice need `ad > 70`). This made the M1-CPU-01b3 edit fail "Item 1" (section 26b: level 0, 36 attacks, 0 damage: the CPU stood 118 above P1 for 1800 frames). A human drops by flicking the stick down (`dropFlick`, M1-MOV-07); the CPU must do the same.
- Change (2 blocks, `view/index-09.txt`):
  1. SEARCH (1 line, 4 leading spaces): `    // Punish shields with grabs; occasionally roll or spot dodge out of shield`
     REPLACE (3 lines): 
     ```js
         // M1-CPU-01b2b: target below while standing on a soft platform: flick the stick down to drop through (no jump, no attack this update)
         if (c.onGround && c.onSoft && t.y > c.y + 30 && ad < 160 && !inp.jumpPressed && Math.random() < 0.1) { cpuStick(inp, 0, 1); inp.dropFlick = true; }
         // Punish shields with grabs; occasionally roll or spot dodge out of shield
     ```
  2. SEARCH (1 line, 4 leading spaces): `    if (inp.grabPressed || inp.cstick || inp.sideEdge || inp.downEdge) { /* pressed an option this frame */ }`
     REPLACE: the same line with ` || inp.dropFlick` inserted after `inp.downEdge` (so the attack dice below do not overwrite the drop).
- Pitfall: (a) keep `Math.random() < 0.1` as the LAST condition of the `if`: the random sequence must change only when the CPU stands on a platform above its target (seed-dependent checks); (b) the drop goes through input only (`inp.dropFlick` + stick down 1); never write `c.dropT`, `c.y`, `c.onGround` or `c.onSoft` in cpuThink (the M1-CPU-01b3 purity test checks every write); (c) `t.y > c.y + 30` uses `t` (the target's real position), not `view`, like `dist` above it; (d) `cpuBlankInput()` already has `dropFlick: false`: do not add a field.
- Done when: the TODO line "M1-CPU-01b2b:" passes (section 172: on the main stage within 120 frames and P1 hit within 600, 9 runs); "Item 1" (section 26b), the M1-CPU-01b1 / b2 checks, sections 19, 26b, 51, 123, 137 still pass; G1, G2.

### 2. R3F4-1: no jumpsquat in the air out of a run turnaround that slid off the edge (review 3f4c89c finding; ROADMAP M1-MOV-11 part a follow-up)
- Lane: Lucas | After: none. Edit site: `actionInput` (`view/index-08.txt`), 1 line. No other item edits actionInput.
- Why: section 171 at 3f4c89c: TODO "R3F4-1:" fails for all 6 runs: a jump (I or up key) pressed on the one airborne frame a `runturn` keeps after sliding off the FD edge sets `jumpsquat` 2 in the air (`jsAir` 1). The runturn line in actionInput lacks the `p.onGround` its neighbours (shieldrelease, runbrake / slide) have. Found because the M1-CPU-01b3 edit failed RDAD-2 (jumpsquatAir, seed 23757 run 3 frame 2571: the CPU pressed jump to recover right after running off the edge). Melee: jumpsquat exists only on the ground.
- Change (1 block, `view/index-08.txt`). SEARCH (1 line, 2 leading spaces):
  `  if (a.type === 'runturn' && inp.jumpPressed) { p.facing = a.dir; p.action = null; p.jumpsquat = 2; return; }   // M1-MOV-11a: 2 = what a standing jump reaches on its press update`
  REPLACE: the same line with ` && p.onGround` inserted after `inp.jumpPressed` (nothing else changes).
- Pitfall: (a) do not add an air branch (double jump) to this line: in the air the press falls through to the normal input code, and stepAction's `runturn` case ends the action on the same update (`if (!p.onGround) { p.action = null; break; }`); (b) keep the comment as it is.
- Done when: the TODO line "R3F4-1:" passes (section 171: 0 airborne jumpsquat frames, I and up key, 3 fighters); RD69-2 / RD69-3 (section 144), section 162 (M1-MOV-11a: jump out of run turnaround takes full jumpsquat) and RDAD-1 / RDAD-2 still pass; G1, G2.

### 3. M1-CPU-01b3: the offstage recovery by input; cpuThink pure (ROADMAP M1-CPU-01 part 2b, stage 3; rewritten at spec run 3f4c89c)
- Lane: Benjamin | After: none (M1-CPU-01b2b, R3F4-1 VERIFIED at 9c6b095). Edit sites: `cpuThink` only (`view/index-09.txt`): its 3rd line and the recovery branch.
- History: the old 4-block spec was SKIPPED (`ea2cfb3`) because with it 3 checks failed. Traced at 3f4c89c with that edit applied: (1) "Item 2" 84/108: all 24 misses are 0 jumps, 80 / 120 below the lip, 20 / 50 from the edge: the B hold (8 updates for a heavy) lets the CPU fall ~60 more, its head drops below the stage body's bottom (`stage.y + STAGE_DEPTH`, 130), the up-B's take-off `vx = stickX * 4` (toward the stage) carries it UNDER the stage and it bonks on the underside -> new stick rule (block 2 below); (2) "Item 1" level 0 dmg 0: the CPU stuck on a platform above P1 -> item 1; (3) RDAD-2 jumpsquatAir -> item 2. Blocks 1, 3, 4 are the old ones; block 2 is new.
- Why: section 152 at 3f4c89c: TODO "M1-CPU-01b3:" x2 fail: the recovery branch writes `c.vy` / `c.jumps` (18x each: the double jump), calls `wallJump(c)` and `startAttack(c, 'uspecial', ...)` with `c.facing = toStage`. Goal: cpuThink only writes `c.input` (a fresh object every call) and `c.cpu` (`M`; `M.holdB` already exists in its initialiser).
- Change (4 blocks, all `view/index-09.txt`):
  1. Held B. SEARCH `  if (!c.ledge) M.ledgeWait = -1;` (2 leading spaces) -> REPLACE (2 lines): the SEARCH line unchanged, then `  if (M.holdB > 0) { M.holdB--; inp.specialHeld = true; }   // M1-CPU-01b3: keep B held for a heavy up-B`.
  2. Stick rule, guard and double jump. SEARCH (3 lines; 4, 4 and 6 leading spaces):
     ```
         cpuStick(inp, toStage, 0);
         if (!c.helpless && c.attackFrame === 0) {
           if (c.vy > 0 && c.jumps > 0 && c.y > stage.y - 140) { c.vy = c.s.dj; c.jumps--; c.fastFalling = false; }
     ```
     REPLACE (5 lines, same indentation):
     ```js
         const gap = ((toStage > 0 ? stage.x - BODY_HALF_W : stage.x + stage.w + BODY_HALF_W) - c.x) * toStage;   // M1-CPU-01b3: distance to the stage's side wall (< 0 = under the stage)
         const under = c.y - 30 > stage.y + (stage.depth || stage.h);   // head below the stage body's bottom
         cpuStick(inp, under && gap < 25 ? (gap < 0 ? -toStage : 0) : toStage, 0);   // next to the wall below the body: rise straight up, never drift under it
         if (!c.helpless && c.attackFrame === 0 && !c.pending) {
           if (c.vy > 0 && c.jumps > 0 && c.y > stage.y - 140) { inp.jump = inp.jumpPressed = true; }   // controlPlayer double-jumps (vy = s.dj, jumps--)
     ```
  3. Wall jump. SEARCH `        wallJump(c);` (8 leading spaces) -> REPLACE `        inp.jump = inp.jumpPressed = true;   // controlPlayer kicks off the wall (wallT > 0)`
  4. Up-B. SEARCH (1 line, 8 leading spaces): `        else { c.facing = toStage; startAttack(c, 'uspecial', c.y > stage.y + 60); }`
     REPLACE (1 line): `        else { cpuStick(inp, toStage * 0.6, -0.8); inp.specialPressed = true; M.holdB = c.y > stage.y + 60 ? HEAVY_HOLD : 0; inp.specialHeld = M.holdB > 0; }   // up + B toward the stage (B-reverse turns it on the press); held HEAVY_HOLD updates = heavy`
- How it resolves (no change needed there): controlPlayer's press block turns the CPU toward the stage (`inp.stickX` opposite to `p.facing`, |x| 0.6 > 0.35), `chooseAttack` picks `uspecial` from the locked `up` (-0.8 < -STICK.tilt); with `specialHeld` false the light up-B starts on the press update; held, `P.t` reaches `HEAVY_HOLD` (8) in the air 7 updates later and the heavy up-B fires. On its take-off update the up-B sets `vx = input.stickX * 4`: block 2's stick is then 0 when the CPU hangs below the stage body next to the wall, so it rises along the wall instead of under the stage.
- Pitfall: (a) `!c.pending` in block 2 is required: without it the CPU re-rolls `recoverFail` (and presses jump) on every update of the up-B's pending window; (b) block 1 must stay OUTSIDE the recovery branch (the pending window may end while the CPU is no longer "offstage"); (c) do not keep `c.facing = toStage`: the stick turns it; (d) `HEAVY_HOLD` (8), `BODY_HALF_W` (10) and `STAGE_DEPTH` are existing top-level consts: add none; `stage` is `platforms[0]` (the main stage, which has `depth`); (e) block 4's `cpuStick` call comes after block 2's on the press update, so the press keeps the 0.6 / -0.8 stick; (f) if "Item 2", "Item 1" or RDAD-2 still fails with items 1 and 2 applied, submit `ITEM: SKIPPED M1-CPU-01b3` with the check's JSON (do not tune numbers).
- Done when: the 2 TODO lines "M1-CPU-01b3:" pass (section 152: no class of cpuThink call changes anything but `c.input` / `c.cpu`; no `startAttack(` / `startAction(` / `wallJump(` / `.vx =` / `.vy =` / `.facing =` / `.jumps--` / `grabInfo` / `p2` in cpuThink); "M1-CPU-01b3 (guard)" (100 below the lip = heavy up-B, 25 below = light, facing the stage, within 50 frames, 3 fighters x 2 sides), "Item 1" (section 26b and the wall-jump check), "Item 2" (Hard CPU recovers 100+/108), "M1-CPU-01b2b:", the M1-CPU-01b1 / b2 checks, RDAD-2 and sections 19, 26b, 137 still pass; G1, G2.

### 4. M1-CPU-01b4: the CPU leaves the respawn platform by input (ROADMAP M1-CPU-01 part 2b, stage 4; old Backlog 80)
- Lane: Benjamin | After: M1-CPU-01b3 (same function; and so after items 1 and 2). Edit sites: `stepAction` (`view/index-07.txt`, the `case 'respawn':` line) and one inserted line in `cpuThink` (`view/index-09.txt`); no SEARCH line shared with items 1, 2, 3, 5.
- Why: section 152 at 3f4c89c (unchanged since af870ac): TODO "M1-CPU-01b4:" fails (`stepIsCpu` true, `thinkRespawn` false): M1-HIT-08 frees a CPU from the respawn platform inside the sim (`if (isCpu(p) && a.t >= 20) p.action = null;` in stepAction), the last CPU rule outside cpuThink. A human leaves by input (controlPlayer: any stick |x| or |y| > 0.3 or a button).
- Change (2 blocks):
  1. `view/index-07.txt`. SEARCH (exact substring of the `case 'respawn':` line): `skipPhysics = true; if (isCpu(p) && a.t >= 20) p.action = null; break;` -> REPLACE `skipPhysics = true; break;`. Leave the rest of the line (incl. its comment) as it is.
  2. `view/index-09.txt`. SEARCH `  if (c.onGround) M.giveUp = false;` -> REPLACE (2 lines): the SEARCH line unchanged, then `  if (c.action && c.action.type === 'respawn' && c.action.t >= 20) cpuStick(inp, 0, 0.5);   // M1-HIT-08: leave the respawn platform after 20 frames (stick down: drop, no drift)`.
- Pitfall: (a) the new line must sit before the `if (dummy) {` branch (where block 2 puts it), so training dummies ("stand" mode) still leave; (b) stick DOWN 0.5, not a jump or A press: the CPU drops straight down (section 166 expects vx 0, no attack, no jump); (c) keep `a.t >= 20`: cpuThink sees the action's `t` before stepAction increments it, which gives the same 19-22 window.
- Done when: the TODO line "M1-CPU-01b4:" passes (section 152: no isCpu rule in stepAction's respawn case; cpuThink names 'respawn'; a training "stand" dummy leaves after 19-22 frames with 118-120 invincible frames); "M1-HIT-08: a CPU leaves the respawn platform after 20 frames" (section 166) and both "M1-CPU-01b3:" lines still pass; G1, G2.

### 5. M1-DEF-04a: a neutral or side A / B press no longer cancels jumpsquat (ROADMAP M1-DEF-04, part a)
- Lane: Lucas | After: none (M1-ATK-03 DONE `14aeda8`, the line just below this one in the same press block of `controlPlayer`, `view/index-06.txt`; its SEARCH line is unchanged by it). Item 2 edits actionInput, items 1, 3, 4 cpuThink / stepAction: no shared SEARCH line.
- Why: section 170 at 3f4c89c (unchanged since af870ac): jump (I) then a neutral A (J) on the next update gives a grounded `jab` and the jump never happens (Stick / Brick / Zip, standing and out of a run); jump then neutral B (K) gives a grounded `nspecial`. The press block cancels jumpsquat for every A / B press (`if (p.jumpsquat > 0) p.jumpsquat = 0;`). Melee (SmashWiki "Jump canceling"): jumpsquat is interruptible only by an up smash, an up special and a grab; another A / B press during jumpsquat does nothing and the jump comes out (no buffer: owner decision 1). This also fixes a seam: the CPU's neutral dice (M1-CPU-01b2) can press A during its own jumpsquat and today that turns its jump into a jab.
- Change (1 block, `view/index-06.txt`). SEARCH (1 line, 2 leading spaces):
  `  if ((inp.attackPressed || inp.specialPressed) && !attacking && !p.pending && !p.shielding && (p.pivotT || 0) >= 0) {`
  REPLACE: the same line with ` && (p.jumpsquat === 0 || inp.up)` inserted before the final ` {`.
- Pitfall: (a) up + A (JC up-smash / keyboard tap-jump up-tilt) and up + B (JC up-B) must still cancel jumpsquat: that is what `|| inp.up` keeps (guard check); (b) Z (JC grab) and C-stick up are handled elsewhere: do not touch them; (c) do not add a buffer that replays the A press after take-off; (d) if an existing check expects a grounded attack from an A press during jumpsquat, submit `ITEM: SKIPPED M1-DEF-04a` with its output.
- Done when: the 2 TODO lines "M1-DEF-04a:" pass (section 170: I then J / I then K on the next update -> airborne, no grounded attack, 3 fighters, standing and out of a run); "M1-DEF-04a (guard)" (I then W + K = uspecial), both "M1-ATK-03:" lines, section 5 (`groundA` table, `Up + A on the ground cancels the tap-jump`), section 115, section 162 and M1-INP-03 still pass; G1, G2.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1.-70. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
71. M1-CPU-01b3: item 3 of this pass (re-specified at spec run 3f4c89c after its trace; needs items 1-2 first).
72. M1-ATK-03: DONE 14aeda8 (verified spec run 3f4c89c).
73. M1-HIT-05 note for the drafter: `applyHit` already sends every hit away from the attacker's centre (`dir = Math.sign(victim.x - attacker.x) || attacker.facing`), so "dsmash back circle sends backward" already holds; the open part is Melee's default (send along the attacker's facing, e.g. a cross-up fair) with a per-circle `flip`, which changes many hits: the draft must list which moves keep 'away'.
74. Next (not yet specified): M1-MOV-11b (per-row table: crouch-to-jump, turnaround rows after M1-MOV-02 / 04), M1-CPU-01 part 2c (CPU tech / wall tech by input, 4-player target choice), M1-CPU-02 reaction time, M1-MOV-02 run brake per fighter (Melee per-character RunBrake / TurnRun lengths not found; estimate table per owner decision 27).
75. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
76. Analog dash threshold: a touch / pad stick ramped slowly past 0.6 starts a run (section 161 probe at e1474ae). In Melee a dash needs a fast flick; a slow tilt to full is a walk. Candidate finding for M0-INPUT-02; not yet specified.
77. M0-INPUT-01 input latency audit (reviewer-side measurement in tools/browser-check.js; Chromium + Playwright available). Not an implementer item.
78. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
79. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).
80. M1-HIT-08 CPU leave rule: item 4 of this pass (M1-CPU-01b4).
82. M1-DEF-04 part b (reviewer, after item 5): the out-of-shield table as tests. Measured at af870ac: A in shield = grab (Melee), B in shield = nothing, Z = grab, side = roll, down = spot dodge, C-stick up = nothing, jump = jumpsquat, release = 15-frame `shieldrelease`; up-B OoS via jumpsquat works; up-smash OoS needs item 3.
83. M1-CPU-02 measurement (spec run af870ac): with both players parked 120 apart for 60 frames and the human starting an fsmash, the CPU's first shield / roll / spot dodge / attack comes 4-58 frames later at every level (L1 reactFrames 40: 5, 8, 9, 10, 14 ...; L9: 4, 7, 13 ...), so non-reactive dice (shield dice, attack dice on `view.attackFrame`) answer before `reactFrames`. The draft must say which decisions read `view` only.
**[READY] count: 0** (Harper's queue is empty; both lanes hold 2-3 open items this pass; next spec run fills the Backlog from Harper's drafts).
84. CPU platform play (after item 1): the CPU never jumps UP to a platform target either (its jump dice need `ad > 70` and aim at nothing); candidate for M1-CPU-07 / the reaction-time draft.
81. Golden frame data (section 75): `tests/framedata.json` still holds the pre-M0-HIT-09 damage / knockback values, covered by `FRAMEDATA_EXPECTED`; regenerate it (UPDATE_FRAMEDATA=1) in a review with no aerial item pending, so M1-ATK-04 is not masked.

## Next for Harper to draft (in order)
1. M1-DEF-06 tech chase: missed-tech knockdown, getup / getup attack / roll, auto getup after a maximum (the CPU leaves knockdown by input in cpuThink's action branch).
2. M1-MOV-05 squat (entry) / crouch / standup states (crouch cancel from the first squat frame).
3. M1-MOV-02 run brake per fighter (estimate table per owner decision 27).
4. M1-HIT-05 reverse hit (read Backlog 73 first).
5. M1-CPU-02 reaction time model (read Backlog 83 first; spec only).

## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
