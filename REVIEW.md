# Stick Melee Review
Reviewed commit: c4859ad   Review time: 2026-12-10T10:33:02-06:00   Run: verify
Last spec run: 6a14c3b
Health: OK (index.html 3091 lines; script parses; `REVIEWER=1 bash tools/check.sh` OK at c4859ad)
Tests: 661/661 (node tests/sim.js; M1-DEF-06a's 2 lines promoted); TODO 0/4 (M1-ATK-02a, assigned, not counted)
Roadmap: M0 48/49, M1 77/128, M2 0/66, M3 0/63, M4 0/34, M5 1/17, P 0/10 (STATE.md; M1-DEF-06a is a part, M1-DEF-06 stays ASSIGNED). Needs spec run: Benjamin empty (Backlog has 0 [READY] items); proposals/M1-MOV-05.md and proposals/rejected/20261210-161649-M1-DEF-06b-2.md, -161806-M1-DEF-06b-2.md (drafts).
DEV_RULES violations since last review (d1d38b2): none. `c1d8608`, `c594d35` only create edits/ and proposals/ files; `a74f38f` apply-edits (M1-DEF-06a); `d2a139a`, `c4859ad` edits; `eb4481f`, `8e8aba3`, `ae4109f` state. index.html 3090 -> 3091 lines.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 3. M1-DEF-06a | VERIFIED (`a74f38f`, file `M1-DEF-06a.md`) | Diff = the spec's 1 block exactly (actionInput knockdown line: held `|stickX| >= 0.6` -> `techroll` dir sign(stickX), else A / B / jump / shield / up -> `getup`; `sideEdge` dropped). No test-only code. Both TODO lines pass (3 fighters, techroll +-1, intangible first frame, dx +-77; joystick x 1 -> techroll:1, dx 77); 661/661. Promoted to check(); pass-order line dropped; ROADMAP M1-DEF-06 notes part a DONE a74f38f. |
| rejected `20261210-161902-M1-ATK-02a.md` | reviewer-side, fixed | Two reviewer bugs, the implementer copied the spec exactly. (1) Spec off-by-one: block 3 used `p.attackFrame > J.startup`; a press 2 updates after the first runs controlPlayer at attackFrame 2 = jab startup 2, so gap 2 gave no jab2 (R: 2 -> -1, 3/4/5 -> 5, 6 -> 6; bad stick/brick/zip:2, :firstRecovery). Spec now says `>= J.startup`; the 4 blocks with that change, applied to c4859ad in a scratch copy, give todo 6/6 and 659/659. (2) pass-order prefix `M1-ATK-02a:` did not match the TODO `M1-ATK-02a (G5):`, so check.sh counted that line as a backlog item needing every assigned item (it named M1-DEF-06a); prefix is now `M1-ATK-02a`. Grok: resubmit edits/M1-ATK-02a.md with the corrected block 3. |
| 3. M1-CPU-01b3 | VERIFIED (`7bdaa5f`, file `M1-CPU-01b3-2.md`) | Diff = the spec's 4 blocks exactly (held-B line, gap / under stick rule + `!c.pending` + jump press, wall-jump press, up + B press with `M.holdB`). No test-only code. Both TODO lines pass (10660 cpuThink calls, 0 changes outside `c.input` / `c.cpu`; banned writes []); guard (heavy deep / light at the lip, 3 fighters x 2 sides), "Item 1" (level 0: 27 attacks, 131 dmg), "Item 2" 104/108, wall-jump kicks 8/8, M1-CPU-01b2b, RDAD-2 pass. Promoted to check(); pass-order line dropped; ROADMAP M1-CPU-01 notes b3 DONE 7bdaa5f. |
| rejected `20261210-142827-M1-CPU-01b2b.md` | stale file, no action | The old SKIPPED note for the VERIFIED M1-CPU-01b2b (apply-edits refused a second [IMPLEMENT] entry). Nothing was applied; the file is gone from edits/. Grok: never resubmit a VERIFIED item. |
| 1. M1-CPU-01b4 | VERIFIED (`72bb174`, file `M1-CPU-01b4.md`) | Diff = the spec's 2 blocks exactly (isCpu rule removed from stepAction's `case 'respawn':`; cpuThink line `cpuStick(inp, 0, 0.5)` at respawn `a.t >= 20`, before `if (dummy) {`). No test-only code. TODO line passes (stepIsCpu false, thinkRespawn true, stand dummy in range); 659/659. Promoted to check(); pass-order line dropped; ROADMAP M1-CPU-01 notes b4 DONE 72bb174. Nit for a later item: the stepAction respawn comment still says "a CPU leaves after 20 frames" (now done in cpuThink). |
| Lanes in the last implementer run | Harper 0 drafts, Lucas no item | STATE.md: Harper delivered 0 of 2 drafts (owner decision 30a). Lucas now has items 2 and 3; Harper must draft first (see "Next for Harper to draft"). |
| Seams / play-test | no new finding | Diff 3f4c89c..6a14c3b read as one change (M1-CPU-01b2b, R3F4-1, M1-DEF-04a, M1-CPU-01b3, all VERIFIED): the CPU now presses jump / B through controlPlayer, so R3F4-1 (no airborne jumpsquat) and M1-DEF-04a (A / B no longer cancel jumpsquat) apply to it too; RDAD-2 0 on every flag. `M.holdB` keeps counting down if the CPU is hit mid-hold (at most 8 updates of `specialHeld` with no press: no effect). The CPU's action branch gives no stick input in `knockdown`, so item 3 does not change the CPU (it still gets up after 30 frames). |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = none (no [READY] Backlog item: Needs spec run); Lucas = M1-ATK-02a (resubmit, block 3 corrected at verify run c4859ad; M1-DEF-06a VERIFIED a74f38f); Harper = drafting (no item). Both Lucas items have `After: none` (no shared SEARCH line or test section, checked with grep). Grok (coordinator) creates every edits/ and proposals/ file, one at a time, Harper's draft first (owner decision 30a).
Base: 6a14c3b. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19 and section 51, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes), G5 (pose distinctness, section 76). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at 6a14c3b and occurs there once (checked with `grep -cF`). Copy it from this file or from the named chunk, keep the leading spaces exactly (count them), and never shorten it. No two items share a SEARCH line (checked with grep).
If a fuzz check (RDAD-2, R634-3, the 5000-frame fuzz) fails on an invariant your item does not touch, submit `ITEM: SKIPPED <ID>` with the check's JSON instead of adding unrelated fixes: the reviewer traces it.
### 1. M1-CPU-01b4: the CPU leaves the respawn platform by input (ROADMAP M1-CPU-01 part 2b, stage 4; old Backlog 80) — VERIFIED 72bb174 (verify run d1d38b2)
- Lane: Benjamin | After: none (M1-CPU-01b3 VERIFIED at spec run 6a14c3b; anchors re-checked there). Edit sites: `stepAction` (`view/index-07.txt`, the `case 'respawn':` line) and one inserted line in `cpuThink` (`view/index-09.txt`); no SEARCH line shared with items 2, 3.
- Why: section 152 at 3f4c89c (unchanged since af870ac): TODO "M1-CPU-01b4:" fails (`stepIsCpu` true, `thinkRespawn` false): M1-HIT-08 frees a CPU from the respawn platform inside the sim (`if (isCpu(p) && a.t >= 20) p.action = null;` in stepAction), the last CPU rule outside cpuThink. A human leaves by input (controlPlayer: any stick |x| or |y| > 0.3 or a button).
- Change (2 blocks):
  1. `view/index-07.txt`. SEARCH (exact substring of the `case 'respawn':` line): `skipPhysics = true; if (isCpu(p) && a.t >= 20) p.action = null; break;` -> REPLACE `skipPhysics = true; break;`. Leave the rest of the line (incl. its comment) as it is.
  2. `view/index-09.txt`. SEARCH `  if (c.onGround) M.giveUp = false;` -> REPLACE (2 lines): the SEARCH line unchanged, then `  if (c.action && c.action.type === 'respawn' && c.action.t >= 20) cpuStick(inp, 0, 0.5);   // M1-HIT-08: leave the respawn platform after 20 frames (stick down: drop, no drift)`.
- Pitfall: (a) the new line must sit before the `if (dummy) {` branch (where block 2 puts it), so training dummies ("stand" mode) still leave; (b) stick DOWN 0.5, not a jump or A press: the CPU drops straight down (section 166 expects vx 0, no attack, no jump); (c) keep `a.t >= 20`: cpuThink sees the action's `t` before stepAction increments it, which gives the same 19-22 window.
- Done when: the TODO line "M1-CPU-01b4:" passes (section 152: no isCpu rule in stepAction's respawn case; cpuThink names 'respawn'; a training "stand" dummy leaves after 19-22 frames with 118-120 invincible frames); "M1-HIT-08: a CPU leaves the respawn platform after 20 frames" (section 166) and both "M1-CPU-01b3:" lines still pass; G1, G2.

### 2. M1-ATK-02a: jab 1 -> jab 2 (ROADMAP M1-ATK-02, part a)
- Verify run c4859ad: first submission rejected for a reviewer-side off-by-one; block 3's press condition is now `p.attackFrame >= J.startup` (was `>`). Resubmit with this block; nothing else changed.
- Lane: Lucas | After: none. Edit sites: `ATTACK_ARMS` (`view/index-02.txt`), `startAttack` (`view/index-05.txt`), one dead block in `controlPlayer` (`view/index-06.txt`). Item 1 edits stepAction / cpuThink, item 3 actionInput: no shared SEARCH line.
- Why: section 173 at 6a14c3b: a second neutral A (J) pressed 1-14 updates after the first never gives `jab2` (Stick / Brick / Zip): the press block needs `!attacking`; the 12-06 batch left an empty block `if (p.attackFrame > 0 && p.attackType === 'jab' && ... <= 7) {` / `}` in controlPlayer and a jab -> jab2 rewrite in `startAttack` that no caller reaches. `attacks.jab2` and `HITBOXES.jab2` already exist (keep them). Melee: A, A = jab 1, jab 2.
- Change (3 blocks):
  1. `view/index-02.txt`. SEARCH `  jab:     { wind: [50, 120],  strike: [95, 0],   far: [30, 140] },   // straight lead-hand punch from guard; rear hand stays up` -> REPLACE: that line unchanged, then `  jab2:    { wind: [40, 125],  strike: [100, 10], far: [30, 140], farStrike: [95, -5] },   // M1-ATK-02a: second punch: the rear hand drives out too`.
  2. `view/index-05.txt` (startAttack). SEARCH (3 lines, 2 / 2 / 4 leading spaces):
     ```
       // M1-ATK-02 jab2 chain — allow before commit check
       if (type === 'jab' && p.attackType === 'jab' && p.attackFrame >= 5 && p.attackFrame <= 9) {
         type = 'jab2';
     ```
     plus, on the 4th line, only its start `  } else if (p.attackFrame > 0` -> REPLACE `  if (p.attackFrame > 0` (the rest of that 4th line stays). Then, in the same block or a second one: SEARCH `  p.hitThisMove = false; /* isolation */` -> REPLACE that line plus `  p.jabNext = false;   // M1-ATK-02a: a new move clears a pending jab-2 press`.
  3. `view/index-06.txt` (controlPlayer). SEARCH (2 lines; 2 and 4 leading spaces):
     ```
       if (p.attackFrame > 0 && p.attackType === 'jab' && p.input && p.input.attackPressed && p.attackFrame >= 3 && p.attackFrame <= 7) {
         }
     ```
     REPLACE:
     ```js
       if (p.attackType === 'jab' && p.attackFrame > 0 && p.onGround) {   // M1-ATK-02a: jab 1 -> jab 2 (window: estimate, GDD deviations)
         const J = atkData(p);
         if (inp.attackPressed && !inp.up && !inp.down && !inp.move && p.attackFrame >= J.startup) p.jabNext = true;   // a neutral A from jab 1's last startup frame on
         if (p.jabNext && p.attackFrame > J.startup + J.active) { p.attackFrame = 0; p.attackType = null; p.heavy = false; startAttack(p, 'jab2'); }   // comes out on jab 1's first recovery frame
       }
     ```
- Pitfall: (a) the 4th line of block 2's SEARCH is very long: either cut the SEARCH at `  } else if (p.attackFrame > 0` (a substring is fine) or copy the whole line; the commit rule itself (`if (p.attackFrame > 0 || p.hitstun > 0 || ...) return;`) must stay; (b) reset `attackFrame` / `attackType` BEFORE calling `startAttack`, or its commit rule returns; (c) only a NEUTRAL press chains (forward + A during a jab must not: guard line); (d) jab2 starts with no light / heavy `pending` decision; (e) no buffer past jab 1: a press after jab 1 ended is a new jab; (f) if the mash line fails because jab2 misses, submit `ITEM: SKIPPED M1-ATK-02a` with its JSON (do not move hitboxes).
- Done when: the 4 TODO lines "M1-ATK-02a:" / "M1-ATK-02a (G5):" pass (section 173: presses 2-4 updates after the first start jab2 on the same update, 5 / 6 at once, 1 and 12 give none, 3 fighters; mashing lands jab then jab2; `startAttack(p, 'jab')` 6 frames into a jab changes nothing; jab2's rear arm 20+ degrees from jab's on active frames); "M1-ATK-02a (guard)" and "Item 2: jab, wait until hitstun ends + 5 frames, jab again = combo 1" (section 26) still pass; G1, G2, G5.

### 3. M1-DEF-06a: getup roll out of a missed-tech knockdown (ROADMAP M1-DEF-06, part a) — VERIFIED a74f38f (verify run c4859ad)
- Lane: Lucas | After: none. Edit site: one line of `actionInput` (`view/index-08.txt`). Items 1 and 2 edit other functions: no shared SEARCH line.
- Why: section 174 at 6a14c3b: from `knockdown` every input (A, B, jump, shield, up, a side flick `sideEdge`) starts the same in-place `getup`, and a side direction held through the knockdown does nothing (holding D: `getup` after 30 frames, 0 units). Melee: from the lying state left / right = a getup roll that way (intangible); up / jump / shield / A = stand up.
- Change (1 block, `view/index-08.txt`). SEARCH (1 line, 4 leading spaces):
  `    if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.up) startAction(p, 'getup');`
  REPLACE (2 lines, same indentation):
  ```js
      if (Math.abs(inp.stickX || 0) >= 0.6) startAction(p, 'techroll', { dir: Math.sign(inp.stickX) });   // M1-DEF-06a: getup roll toward the held stick (estimate: tech-roll data, GDD deviations)
      else if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.shieldPressed || inp.up) startAction(p, 'getup');
  ```
- Pitfall: (a) read the HELD stick (`inp.stickX`, set for keyboard, touch joystick and pad), not `sideEdge`, so a direction held from before the knockdown rolls at the first actionable frame (`a.t >= 10`, the line above stays); (b) reuse the existing `techroll` action (its stepAction case moves it `dir * 3.2` and stops at the stage edge): add no new action, no ACTIONS entry, no pose; (c) `sideEdge` leaves the getup list (a flick is a held stick on that update anyway); (d) the auto getup after 30 frames stays (lying time is part c).
- Done when: the 2 TODO lines "M1-DEF-06a:" pass (section 174: right / left held through a knockdown -> `techroll` dir +-1, intangible on its first frame, 40+ units, 3 fighters; touch joystick x 1 rolls right); "M1-DEF-06a (guard)" (no input / up / A = getup in place), "Missed tech = knockdown", "Jab reset" (section 17) still pass; G1, G2, G3 (the joystick line).

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1.-70. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
71. M1-CPU-01b3: DONE 7bdaa5f (verified spec run 6a14c3b).
72. M1-ATK-03: DONE 14aeda8 (verified spec run 3f4c89c).
73. M1-HIT-05 note for the drafter: `applyHit` already sends every hit away from the attacker's centre (`dir = Math.sign(victim.x - attacker.x) || attacker.facing`), so "dsmash back circle sends backward" already holds; the open part is Melee's default (send along the attacker's facing, e.g. a cross-up fair) with a per-circle `flip`, which changes many hits: the draft must list which moves keep 'away'.
74. Next (not yet specified): M1-MOV-11b (per-row table: crouch-to-jump, turnaround rows after M1-MOV-02 / 04), M1-CPU-01 part 2c (CPU tech / wall tech by input, 4-player target choice), M1-CPU-02 reaction time, M1-MOV-02 run brake per fighter (Melee per-character RunBrake / TurnRun lengths not found; estimate table per owner decision 27).
75. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
76. Analog dash threshold: a touch / pad stick ramped slowly past 0.6 starts a run (section 161 probe at e1474ae). In Melee a dash needs a fast flick; a slow tilt to full is a walk. Candidate finding for M0-INPUT-02; not yet specified.
77. M0-INPUT-01 input latency audit (reviewer-side measurement in tools/browser-check.js; Chromium + Playwright available). Not an implementer item.
78. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
79. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).
80. M1-HIT-08 CPU leave rule: item 1 of this pass (M1-CPU-01b4).
82. M1-DEF-04 part b (reviewer, after item 5): the out-of-shield table as tests. Measured at af870ac: A in shield = grab (Melee), B in shield = nothing, Z = grab, side = roll, down = spot dodge, C-stick up = nothing, jump = jumpsquat, release = 15-frame `shieldrelease`; up-B OoS via jumpsquat works; up-smash OoS needs item 3.
83. M1-CPU-02 measurement (spec run af870ac): with both players parked 120 apart for 60 frames and the human starting an fsmash, the CPU's first shield / roll / spot dodge / attack comes 4-58 frames later at every level (L1 reactFrames 40: 5, 8, 9, 10, 14 ...; L9: 4, 7, 13 ...), so non-reactive dice (shield dice, attack dice on `view.attackFrame`) answer before `reactFrames`. The draft must say which decisions read `view` only.
**[READY] count: 0** (no drafts arrived: Harper delivered 0 in the last run. The verify run has nothing to hand out; Harper's drafts below are the next [READY] items).
85. M1-ATK-02 part b (after item 2): jab 3 / rapid jab per fighter (Stick jab, jab, rapid; Brick jab, jab, finisher; Zip rapid; ROADMAP M1-ATK-02). Rapid jab = hits every 3 frames while A is held, ending 6 frames after release.
86. M1-DEF-06 parts b / c (after item 3): getup attack (A / B from knockdown, hits both sides, intangible start) and Melee lying time (lie until an input; auto getup after a maximum) together with a CPU knockdown choice in cpuThink's action branch (today the CPU gives no input in knockdown).
84. CPU platform play (after item 1): the CPU never jumps UP to a platform target either (its jump dice need `ad > 70` and aim at nothing); candidate for M1-CPU-07 / the reaction-time draft.
81. Golden frame data (section 75): `tests/framedata.json` still holds the pre-M0-HIT-09 damage / knockback values, covered by `FRAMEDATA_EXPECTED`; regenerate it (UPDATE_FRAMEDATA=1) in a review with no aerial item pending, so M1-ATK-04 is not masked.

## Next for Harper to draft (in order)
1. M1-DEF-06b getup attack out of knockdown (Backlog 86; anchor: actionInput's knockdown branch after item 3, `view/index-08.txt`; hitbox both sides like `ledgeattack`'s `hitWin`).
2. M1-ATK-02b jab 3 / rapid jab per fighter (Backlog 85; after item 2).
3. M1-MOV-05 squat (entry) / crouch / standup states (crouch cancel from the first squat frame; Melee data or a logged estimate).
4. M1-MOV-02 run brake per fighter (`runbrake` exists with dur 18 for every fighter; estimate table per owner decision 27).
5. M1-CPU-02 reaction time model (read Backlog 83 first; spec only).

## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
