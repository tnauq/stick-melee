# Stick Melee Review
Reviewed commit: c072273   Review time: 2026-12-10T01:35:00-06:00   Run: verify
Last spec run: af870ac
Health: OK (index.html 3080 lines; script parses; `REVIEWER=1 bash tools/check.sh` OK at c072273)
Tests: 648/648 (node tests/sim.js); TODO 0/7 (assigned items not counted)
Roadmap: M0 48/49, M1 76/128, M2 0/66, M3 0/63, M4 0/34, M5 1/17, P 0/10 (M1-CPU-01 stays ASSIGNED until b3 / b4)
DEV_RULES violations since last review (af870ac): none. `a46d1c7` only creates edits/M1-CPU-01b3.md; `2986f42` edits (rejected); `f1feaa3`, `c072273` state.
Needs spec run: M1-CPU-01b3 rejected by pitfall (e) (Item 2 84/108 < 100; Item 1 lvl 0 dmg 0); Benjamin lane blocked (b4 waits on b3). Backlog: 0 [READY].

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. M1-CPU-01b3 | REJECTED once (`edits/rejected/20261210-071716-M1-CPU-01b3.md`) -> Needs spec run | Edit = the spec's 4 blocks exactly (block 2 matched ignoring indentation). With it both TODO "M1-CPU-01b3:" pass but 2 checks fail: "Item 2: Hard CPU recovers ... 100+ of 108" = 84/108 (pitfall (e): the heavy up-B now fires 7 updates later), and "Item 1: vs an idle P1 for 1800 frames, the CPU starts 10+ attacks and deals damage at every level" = lvl0 atk 36 dmg 0 (lvl1 105.1, lvl2 151.0). Implementer should have sent `ITEM: SKIPPED` per (e); not a copy error. Needs a recovery redesign (e.g. earlier up-B trigger height for the heavy hold) -> spec run. |
| 2. M1-CPU-01b2 | VERIFIED (`4af7302`) | Diff = the spec's 5 blocks exactly (`M.jumpHold` full hop, 3-line stick movement, jump by button, grab / OoS / C-stick smash by input with `!c.shielding`, normals by stick + A). No test-only code. TODO passes (neuCalls 3508, changedNeu {}, takeoffs 28, noSquat 0); sections 19, 26b, 51, 123, 137 pass. Headless play-test (lv 3 / 9 x 3 fighters, 4000 frames vs a walking jabber) vs 98cad2b: 0 SDs, 0 NaN, 3 KOs each run as before; attacks per run 40-79 (before 49-100); full / short hops 18 / 19 in 37 take-offs (dice 45 / 55), heights 180 / 80. Promoted to check(); pass-order line dropped. |
| 4. M1-ATK-03 | REJECTED once (b60f266), re-specified -> item 3 | Design decision: keyboard digital tap-jump (up key) then A stays an up-tilt (the keyboard has no light tilt; GDD comment "up-tilt/up-smash/up-B out of tap-jump"); a jump started by a jump button or by an analog stick flick (pad / touch, Melee-correct) gives the JC up-smash. New input field `kbTapJump`. |
| Seams / play-test | 1 finding -> item 4 | Diff eaef2d9..af870ac read as one change (M1-EDGE-18, M1-ATK-04, M1-CPU-01b1b, M1-CPU-01b2): no shared fields between lanes. Finding: any A or B press during jumpsquat cancels the jump into a grounded attack (jump then neutral A = jab, out of a run too; then neutral B = grounded nspecial; section 170). Melee (SmashWiki "Jump canceling"): only up smash, up special and grab interrupt jumpsquat. Seam: since b2 the CPU's neutral dice can press A during its own jumpsquat, which today turns its jump into a jab; item 4 fixes both. Backlog 80 (CPU respawn leave rule in `stepAction`) becomes item 2. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-01b3, M1-CPU-01b4; Lucas = M1-ATK-03, M1-DEF-04a; Harper = drafting (no item; the draft queue is empty: see "Next for Harper to draft"). Items 1 and 3 have `After: none` and may be drafted in parallel; items 2 and 4 wait for 1 and 3. Grok (coordinator) creates every edits/ file, one at a time.
Base: af870ac. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19 and section 51, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes), G5 (pose distinctness, section 76). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at af870ac and occurs there once (checked with `grep -cF`). Copy it from this file or from the named chunk, keep the leading spaces, and never shorten it. No two items share a SEARCH line (checked with grep).
If a fuzz check (RDAD-2, R634-3, the 5000-frame fuzz) fails on an invariant your item does not touch, submit `ITEM: SKIPPED <ID>` with the check's JSON instead of adding unrelated fixes: the reviewer traces it.

### 1. M1-CPU-01b3: the offstage recovery by input; cpuThink pure (ROADMAP M1-CPU-01 part 2b, stage 3)
- Status (verify c072273): REJECTED once; Needs spec run (Item 2 84/108, Item 1 lvl0 dmg 0 with the 4 blocks applied as written). Do not resubmit unchanged.
- Lane: Benjamin | After: none (M1-CPU-01b2 DONE `4af7302`). Edit sites: `cpuThink` only (`view/index-09.txt`): its 4th line and the recovery branch. Items 3-4 edit `sampleP1Input` / `chooseAttack` / `controlPlayer` (index-05 / 06): no shared SEARCH line.
- Why: section 152 at af870ac: TODO "M1-CPU-01b3:" x2 fail: the recovery branch writes `c.vy` / `c.jumps` (18x each: the double jump), calls `wallJump(c)` and `startAttack(c, 'uspecial', ...)` with `c.facing = toStage`. So the CPU's double jump and up-B skip controlPlayer (no `djCancel`, no B-reverse, no pending window). Goal: cpuThink only writes `c.input` (a fresh object every call) and `c.cpu` (`M`; `M.holdB` already exists in its initialiser).
- Change (4 blocks, all `view/index-09.txt`):
  1. Held B. SEARCH `  if (!c.ledge) M.ledgeWait = -1;` -> REPLACE (2 lines): the SEARCH line unchanged, then `  if (M.holdB > 0) { M.holdB--; inp.specialHeld = true; }   // M1-CPU-01b3: keep B held for a heavy up-B`.
  2. Guard + double jump. SEARCH (2 lines):
     ```
         if (!c.helpless && c.attackFrame === 0) {
           if (c.vy > 0 && c.jumps > 0 && c.y > stage.y - 140) { c.vy = c.s.dj; c.jumps--; c.fastFalling = false; }
     ```
     REPLACE (2 lines):
     ```js
         if (!c.helpless && c.attackFrame === 0 && !c.pending) {
           if (c.vy > 0 && c.jumps > 0 && c.y > stage.y - 140) { inp.jump = inp.jumpPressed = true; }   // controlPlayer double-jumps (vy = s.dj, jumps--)
     ```
  3. Wall jump. SEARCH `        wallJump(c);` -> REPLACE `        inp.jump = inp.jumpPressed = true;   // controlPlayer kicks off the wall (wallT > 0)`
  4. Up-B. SEARCH (1 line): `        else { c.facing = toStage; startAttack(c, 'uspecial', c.y > stage.y + 60); }`
     REPLACE (1 line): `        else { cpuStick(inp, toStage * 0.6, -0.8); inp.specialPressed = true; M.holdB = c.y > stage.y + 60 ? HEAVY_HOLD : 0; inp.specialHeld = M.holdB > 0; }   // up + B toward the stage (B-reverse turns it on the press); held HEAVY_HOLD updates = heavy`
- How it resolves (no change needed there): controlPlayer's press block turns the CPU toward the stage (`inp.stickX` opposite to `p.facing`, |x| 0.6 > 0.35), `chooseAttack` picks `uspecial` from the locked `up` (-0.8 < -STICK.tilt); with `specialHeld` false the light up-B starts on the press update; held, `P.t` reaches `HEAVY_HOLD` (8) in the air 7 updates later and the heavy up-B fires.
- Pitfall: (a) `!c.pending` in block 2 is required: without it the CPU re-rolls `recoverFail` (and presses jump) on every update of the up-B's pending window; (b) block 1 must stay OUTSIDE the recovery branch (the pending window may end while the CPU is no longer "offstage"); (c) do not keep `c.facing = toStage`: the stick turns it; (d) `HEAVY_HOLD` is the existing top-level const (8), do not add a new one; (e) if "Item 2" (Hard CPU recovers) or the M1-CPU-01b3 guard drops below its threshold because the heavy up-B now starts 7 updates later, submit `ITEM: SKIPPED M1-CPU-01b3` with the check's JSON.
- Done when: the 2 TODO lines "M1-CPU-01b3:" pass (section 152: no class of cpuThink call changes anything but `c.input` / `c.cpu`; no `startAttack(` / `startAction(` / `wallJump(` / `.vx =` / `.vy =` / `.facing =` / `.jumps--` / `grabInfo` / `p2` in cpuThink); "M1-CPU-01b3 (guard)" (100 below the lip = heavy up-B, 25 below = light, facing the stage, within 50 frames, 3 fighters x 2 sides), "Item 1" (wall jump kicks 10+/12), "Item 2" (Hard CPU recovers), the M1-CPU-01b1 / b2 checks and sections 19, 26b, 137 still pass; G1, G2.

### 2. M1-CPU-01b4: the CPU leaves the respawn platform by input (ROADMAP M1-CPU-01 part 2b, stage 4; old Backlog 80)
- Lane: Benjamin | After: M1-CPU-01b3 (same function). Edit sites: `stepAction` (`view/index-07.txt`, the `case 'respawn':` line) and one inserted line in `cpuThink` (`view/index-09.txt`); no SEARCH line shared with items 1, 3, 4.
- Why: section 152 at af870ac: TODO "M1-CPU-01b4:" fails (`stepIsCpu` true, `thinkRespawn` false): M1-HIT-08 frees a CPU from the respawn platform inside the sim (`if (isCpu(p) && a.t >= 20) p.action = null;` in stepAction), the last CPU rule outside cpuThink. A human leaves by input (controlPlayer: any stick |x| or |y| > 0.3 or a button).
- Change (2 blocks):
  1. `view/index-07.txt`. SEARCH (exact substring of the `case 'respawn':` line): `skipPhysics = true; if (isCpu(p) && a.t >= 20) p.action = null; break;` -> REPLACE `skipPhysics = true; break;`. Leave the rest of the line (incl. its comment) as it is.
  2. `view/index-09.txt`. SEARCH `  if (c.onGround) M.giveUp = false;` -> REPLACE (2 lines): the SEARCH line unchanged, then `  if (c.action && c.action.type === 'respawn' && c.action.t >= 20) cpuStick(inp, 0, 0.5);   // M1-HIT-08: leave the respawn platform after 20 frames (stick down: drop, no drift)`.
- Pitfall: (a) the new line must sit before the `if (dummy) {` branch (where block 2 puts it), so training dummies ("stand" mode) still leave; (b) stick DOWN 0.5, not a jump or A press: the CPU drops straight down (section 166 expects vx 0, no attack, no jump); (c) keep `a.t >= 20`: cpuThink sees the action's `t` before stepAction increments it, which gives the same 19-22 window.
- Done when: the TODO line "M1-CPU-01b4:" passes (section 152: no isCpu rule in stepAction's respawn case; cpuThink names 'respawn'; a training "stand" dummy leaves after 19-22 frames with 118-120 invincible frames); "M1-HIT-08: a CPU leaves the respawn platform after 20 frames" (section 166) and both "M1-CPU-01b3:" lines still pass; G1, G2.

### 3. M1-ATK-03: JC up-smash (up + A or C-stick up during jumpsquat) (ROADMAP M1-ATK-03)
- Lane: Lucas | After: none. Edit sites: `sampleP1Input` (2 blocks, `view/index-05.txt`), `chooseAttack` and `controlPlayer` (3 blocks, `view/index-06.txt`). Items 1-2 edit cpuThink / stepAction: no shared SEARCH line. Item 4 edits the line just above block 4 (no shared line).
- History: rejected once (b60f266): the 3 old blocks also turned keyboard "up key, then A" (tap-jump jumpsquat, then A) into an up smash, failing the check `Ground A tap ArrowUp (direction first) = utilt`. Blocks 1-2 below are new and fix that; blocks 3-5 are the old ones with one added condition in block 4.
- Why: Melee: during jumpsquat, A with the stick up (or C-stick up) gives an up smash on the ground (the jump never happens): the "JC up-smash" out of a run. Section 168 at af870ac: jump (I) then W + J on the next update gives `dashatk` (Stick / Zip) or `jab` (Brick), standing `utilt`; jump then C-stick up (Numpad8) is dropped (the C-stick block requires `p.jumpsquat === 0`). Design: a keyboard player has no light up-tilt, so a jump started ONLY by the keyboard up key (digital tap-jump, no jump button) keeps "then A = up-tilt"; any jump started by a jump button (keyboard I, pad X/Y, touch J) or by an analog stick flick (pad / touch, Melee) gives the JC up-smash.
- Change (5 SEARCH/REPLACE blocks):
  1. `view/index-05.txt`, the input object in `sampleP1Input`. SEARCH `    jumpPressed: jump && !S.prevJump,` -> REPLACE (2 lines): the SEARCH line unchanged, then `    kbTapJump: jump && (S.prevJump ? !!S.kbTapJump : !analog && !(gpJump || T.jump || any(KM.jump || []))),   // M1-ATK-03: this held jump began as a keyboard tap-jump (up key, no jump button)`
  2. `view/index-05.txt`. SEARCH `  S.prevJump = jump; S.prevKeyAttack = attackHeld; S.prevKeySpecial = specialHeld;` -> REPLACE (2 lines): `  S.kbTapJump = p.input.kbTapJump;` then the SEARCH line unchanged.
  3. `view/index-06.txt`, `chooseAttack`. SEARCH (1 line, 2 leading spaces, many spaces before the comment): `  if (heavy) {                         // smashes` -> REPLACE (2 lines): `  if (p.pending && p.pending.jcUp) return ['usmash', false];   // M1-ATK-03: up + A during jumpsquat = JC up-smash`, then the SEARCH line unchanged.
  4. `view/index-06.txt`, `controlPlayer`, the attack press (SEARCH: the whole line, 4 leading spaces):
     `    p.pending = { kind: inp.specialPressed && !inp.attackPressed ? 'B' : 'A', t: 0, lock: { up: !!inp.up, down: !!inp.down, move: inp.move || 0 }, dash: p.onGround && Math.abs(p.vx) > DASH_ATK_SPEED, flick: !!inp.smashFlick && inp.attackPressed };`
     REPLACE: the same line with `, jcUp: p.onGround && p.jumpsquat > 0 && !!inp.up && !!inp.attackPressed && !inp.kbTapJump` inserted before the final ` };`.
  5. `view/index-06.txt`, before the C-stick block. SEARCH (1 line, 2 leading spaces): `  // Melee C-stick (right stick): instant smash on ground, matching aerial in air. Bypasses light/heavy.` -> REPLACE (2 lines): `  if (inp.cstick && p.onGround && p.jumpsquat > 0 && !p.attackFrame && !p.pending && !p.action && -inp.cstick.y > Math.abs(inp.cstick.x)) p.jumpsquat = 0;   // M1-ATK-03: C-stick up in jumpsquat = JC up-smash`, then the SEARCH line unchanged. (The C-stick block below then sees `jumpsquat` 0 on the ground and starts `usmash`.)
- Pitfall: (a) `kbTapJump` is decided on the update the jump is pressed and then only carried while `jump` stays held (`S.prevJump`): in the test, I (jump button) is released while W (up) is pressed, `jump` stays true, so `kbTapJump` stays false; (b) `gpJump`, `T`, `KM`, `any`, `analog` are already defined above the input object (the `const jump = ...` line uses them); (c) block 4's `jcUp` must be computed inside the object literal, BEFORE the next line `if (p.jumpsquat > 0) p.jumpsquat = 0;` zeroes jumpsquat; (d) block 3 goes after the `if (!p.onGround) { ... }` aerial block, before `if (heavy)`, so it beats the `dashatk` line; (e) only C-stick UP cancels jumpsquat (guard: C-stick down keeps the jump); (f) CPU inputs (`cpuBlankInput`) have no `kbTapJump`: undefined = not a keyboard tap, which is right.
- Done when: the 2 TODO lines "M1-ATK-03:" pass (section 168: I then W + J, or I then Numpad8, on the next update -> `usmash`, never airborne, out of a run and standing, Stick / Brick / Zip); `Ground A tap ArrowUp (direction first) = utilt`, `Up + A on the ground cancels the tap-jump` (section 5), the JC grab check, "M1-ATK-03 (guard)", section 115 (dash attack), M1-INP-03 (tap jump off: up + A = utilt) still pass; G1, G2. G3 / G4: no new input.

### 4. M1-DEF-04a: a neutral or side A / B press no longer cancels jumpsquat (ROADMAP M1-DEF-04, part a)
- Lane: Lucas | After: M1-ATK-03 (the same press block of `controlPlayer`, `view/index-06.txt`; the line just above item 3's block 4).
- Why: section 170 at af870ac: jump (I) then a neutral A (J) on the next update gives a grounded `jab` and the jump never happens (Stick / Brick / Zip, standing and out of a run); jump then neutral B (K) gives a grounded `nspecial`. The press block cancels jumpsquat for every A / B press (`if (p.jumpsquat > 0) p.jumpsquat = 0;`). Melee (SmashWiki "Jump canceling"): jumpsquat is interruptible only by an up smash, an up special and a grab; another A / B press during jumpsquat does nothing and the jump comes out (no buffer: owner decision 1). This also fixes a seam: the CPU's neutral dice (M1-CPU-01b2) can press A during its own jumpsquat and today that turns its jump into a jab.
- Change (1 block, `view/index-06.txt`). SEARCH (1 line, 2 leading spaces):
  `  if ((inp.attackPressed || inp.specialPressed) && !attacking && !p.pending && !p.shielding && (p.pivotT || 0) >= 0) {`
  REPLACE: the same line with ` && (p.jumpsquat === 0 || inp.up)` inserted before the final ` {`.
- Pitfall: (a) up + A (JC up-smash / keyboard tap-jump up-tilt) and up + B (JC up-B) must still cancel jumpsquat: that is what `|| inp.up` keeps (guard check); (b) Z (JC grab) and C-stick up are handled elsewhere: do not touch them; (c) do not add a buffer that replays the A press after take-off; (d) if an existing check expects a grounded attack from an A press during jumpsquat, submit `ITEM: SKIPPED M1-DEF-04a` with its output.
- Done when: the 2 TODO lines "M1-DEF-04a:" pass (section 170: I then J / I then K on the next update -> airborne, no grounded attack, 3 fighters, standing and out of a run); "M1-DEF-04a (guard)" (I then W + K = uspecial), both "M1-ATK-03:" lines, section 5 (`groundA` table, `Up + A on the ground cancels the tap-jump`), section 115, section 162 and M1-INP-03 still pass; G1, G2.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1.-70. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
71. M1-CPU-01b3: item 1 of this pass (spec run af870ac).
72. M1-ATK-03: JC grab route checked (section 168, spec run eaef2d9); the JC up-smash route is item 3 of this pass (re-specified at af870ac).
73. M1-HIT-05 note for the drafter: `applyHit` already sends every hit away from the attacker's centre (`dir = Math.sign(victim.x - attacker.x) || attacker.facing`), so "dsmash back circle sends backward" already holds; the open part is Melee's default (send along the attacker's facing, e.g. a cross-up fair) with a per-circle `flip`, which changes many hits: the draft must list which moves keep 'away'.
74. Next (not yet specified): M1-MOV-11b (per-row table: crouch-to-jump, turnaround rows after M1-MOV-02 / 04), M1-CPU-01 part 2c (CPU tech / wall tech by input, 4-player target choice), M1-CPU-02 reaction time, M1-MOV-02 run brake per fighter (Melee per-character RunBrake / TurnRun lengths not found; estimate table per owner decision 27).
75. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
76. Analog dash threshold: a touch / pad stick ramped slowly past 0.6 starts a run (section 161 probe at e1474ae). In Melee a dash needs a fast flick; a slow tilt to full is a walk. Candidate finding for M0-INPUT-02; not yet specified.
77. M0-INPUT-01 input latency audit (reviewer-side measurement in tools/browser-check.js; Chromium + Playwright available). Not an implementer item.
78. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
79. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).
80. M1-HIT-08 CPU leave rule: item 2 of this pass (M1-CPU-01b4).
82. M1-DEF-04 part b (reviewer, after items 3-4): the out-of-shield table as tests. Measured at af870ac: A in shield = grab (Melee), B in shield = nothing, Z = grab, side = roll, down = spot dodge, C-stick up = nothing, jump = jumpsquat, release = 15-frame `shieldrelease`; up-B OoS via jumpsquat works; up-smash OoS needs item 3.
83. M1-CPU-02 measurement (spec run af870ac): with both players parked 120 apart for 60 frames and the human starting an fsmash, the CPU's first shield / roll / spot dodge / attack comes 4-58 frames later at every level (L1 reactFrames 40: 5, 8, 9, 10, 14 ...; L9: 4, 7, 13 ...), so non-reactive dice (shield dice, attack dice on `view.attackFrame`) answer before `reactFrames`. The draft must say which decisions read `view` only.
**[READY] count: 0** (Harper's queue is empty; next spec run fills it from Harper's drafts).
81. Golden frame data (section 75): `tests/framedata.json` still holds the pre-M0-HIT-09 damage / knockback values, covered by `FRAMEDATA_EXPECTED`; regenerate it (UPDATE_FRAMEDATA=1) in a review with no aerial item pending, so M1-ATK-04 is not masked.

## Next for Harper to draft (in order)
1. M1-DEF-06 tech chase: missed-tech knockdown, getup / getup attack / roll, auto getup after a maximum (the CPU leaves knockdown by input in cpuThink's action branch).
2. M1-MOV-05 squat (entry) / crouch / standup states (crouch cancel from the first squat frame).
3. M1-MOV-02 run brake per fighter (estimate table per owner decision 27).
4. M1-HIT-05 reverse hit (read Backlog 73 first).
5. M1-CPU-02 reaction time model (read Backlog 83 first; spec only).

## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
