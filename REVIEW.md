# Stick Melee Review
Reviewed commit: 1b4856e566a2253069a86be623c5f463da49e9b8   Review time: 2026-12-09T12:49:39-06:00
Health: OK (index.html 3066 lines, every commit since ff5df4e 3066 lines; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 619/619 (node tests/sim.js; 2 TODO lines promoted to check); TODO 0/13 (every TODO line of items 1-5 fails as expected at 1b4856e)
Roadmap: M0 47/49, M1 67/128, M2 0/66, M3 0/63, M4 0/34, M5 0/17, P 0/10 (M1-MOV-03 part a done, the item stays open for part b; M1-MOV-11 ASSIGNED)
DEV_RULES violations since last review (fb78193; 6 commits): none. `dc1558e` and `5a44dfd` (tnauq) only create `edits/RL02-1.md` / `edits/M1-MOV-03a.md` (mobile path); `c3b0287` and `9d8ca90` are apply-edits commits (index.html + CHANGELOG entry at line 1, no deleted lines); `48ed4a1` / `1b4856e` are their bookkeeping commits (edits/done, view/). Each diff matches its spec line for line. tests/, tools/, GDD.md, DEV_RULES.md, REVIEW.md, ROADMAP.md (311679 bytes, unchanged), .github/ untouched. No new files in edits/rejected/.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. RL02-1 | VERIFIED (`c3b0287`) | Diff = the 2 specified lines (`op.helpless = false; op.fastFalling = false;` on the victim in `commandGrab` and the grab connect). Section 160: `grabbedFrames` 34, `helplessWhileGrabbed` 0 (was 34). Promoted to check(). R634-3 / RDAD-2 pass. |
| 2. M1-CPU-01b1a1 | NOT ATTEMPTED this pass (rejected once earlier by the RL02-1 bug) | Reviewer applied `edits/rejected/20261209-172131-M1-CPU-01b1a1.md` to a copy at 1b4856e: 3 blocks apply, TODO passes, 619/619 checks. Resubmit as is (item 1). |
| 3. M1-CPU-01b1a2 | NOT ATTEMPTED | Waits for b1a1. |
| 4. M1-CPU-01b1b | NOT ATTEMPTED | Waits for b1a2. |
| 5. M0-LEDGE-02a | NOT ATTEMPTED this pass (rejected twice earlier by the RL02-1 bug) | Reviewer applied `edits/rejected/20261209-162207-M0-LEDGE-02a.md` to a copy at 1b4856e: 6 blocks apply, 3/3 TODO lines pass, 619/619 checks. Resubmit as is (item 4). |
| 6. M1-MOV-03a | VERIFIED (`9d8ca90`) | Diff = the 1 specified line. Section 161: ratio 0.333 / 0.667 / 1.0 at stick 0.3 / 0.5 / keyboard for Stick, Brick and Zip, no run or dash. Section 93 (teeter) and the pad checks pass. Promoted to check(). ROADMAP M1-MOV-03 part a DONE (part b open). |
| Play-test | OK | 619 checks incl. the 5000-frame fuzz, RDAD-2, R634-3, KO table (section 19) and Hard CPU recovery (section 51). New finding: jumps out of run brake / slide come 1 update early and out of run turnaround / shield release 1 update late (section 162) -> item 5 (M1-MOV-11a). |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-01b1a1, M1-CPU-01b1a2, M1-CPU-01b1b; Harper = M0-LEDGE-02a; Lucas = M1-MOV-11a. Items 1, 4 and 5 have `After: none` and may be drafted and submitted in parallel; Grok (coordinator) creates every edits/ file, one at a time. Items 1 and 4 are resubmissions of files the reviewer re-ran at 1b4856e (they pass now).
Base: 1b4856e. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19 and Hard CPU recovery section 51, the fuzz invariants RDAD-2), G2 (all fuzzes), G3/G4 (no new input), G5 (pose distinctness, section 76). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at 1b4856e (the lines quoted "at e1474ae" in items 1-4 are unchanged there; re-checked with grep, each occurs once) and occurs there once. Copy it from this file or from the named chunk, keep the leading spaces, and never shorten it. Items 2 and 3 edit code that items 1 and 2 leave unchanged, so their SEARCH texts stay valid after the earlier items land.
If a fuzz check (RDAD-2, R634-3, the 5000-frame fuzz) fails on an invariant your item does not touch, submit `ITEM: SKIPPED <ID>` with the check's JSON (the R634-3 / RDAD-2 details end with `first: {...}`, naming the run, frame, player and action of the first bad frame) instead of adding unrelated fixes: the reviewer traces it.
Background for items 1-3 (ROADMAP M1-CPU-01 part 2b): today the CPU never runs `controlPlayer`. `simStep` builds `p2.input` itself near its end (after the physics loop), runs the training dummy modes there with direct writes (`p2.shielding = true`, `startAttack(p2, 'jab', false)`), and `cpuThink(c, t)` writes the body directly (`c.vx`, `c.vy`, `c.shielding`, `startAttack`, `startAction`, `wallJump`, the grabber's `grabInfo.timer`). So the CPU jumps with no jumpsquat and drops its shield with no shield-release lag. Goal of the 3 stages: `cpuThink` only writes `c.input` (a fresh object every call) and its own memory `c.cpu`; `controlPlayer(c, c.input)` turns that input into actions exactly as for a human.

### 1. M1-CPU-01b1a1: CPU helpers and the c.cpu memory (ROADMAP M1-CPU-01 part 2b, stage 1a, part 1)
- Lane: Benjamin | After: none (RL02-1, which it waited for, is DONE `c3b0287`)
- History: submitted once (`edits/rejected/20261209-172131-M1-CPU-01b1a1.md`), rejected only by R634-3 on the grab bug RL02-1 has now fixed. RE-CHECKED THIS REVIEW: the reviewer applied that rejected file unchanged to a copy of index.html at 1b4856e (after RL02-1): all 3 blocks apply, its TODO line passes and all 619 checks pass (R634-3, RDAD-2 and the 5000-frame fuzz included). So resubmit the SAME 3 blocks now, unchanged, except: copy block 3's SEARCH lines with exactly 4 leading spaces (your file had 8; the applier accepted it only by ignoring indentation).
- Why: M1-CPU-01b1a (8 blocks) got no edit file in 2 passes, so it is split: this part only adds the two helper functions and renames the CPU memory `c.cpuMem` -> `c.cpu`; nothing the CPU does changes. Section 152 at e1474ae: TODO "M1-CPU-01b1a1:" fails: `{"vsRuns":3,"vsCpuObj":0,"cpuMemLeft":3,"onLandCpuMem":true,"thinkCpuMem":true}` (`cpuThink` line `if (!c.cpuMem) c.cpuMem = { delay: [], frames: 0 };`, 4 `c.cpuMem.` uses below it, 6 `p.cpuMem` uses in `onLand`).
- Change (3 SEARCH/REPLACE blocks; blocks 1-2 in `view/index-09.txt`, block 3 in `view/index-07.txt`; every SEARCH text occurs once in index.html at e1474ae):
  1. Helpers + memory. SEARCH (4 lines):
     ```
     function cpuThink(c, t) {
       const stage = platforms[0];
       // M1-CPU-02: basic reaction delay for reactive decisions
       if (!c.cpuMem) c.cpuMem = { delay: [], frames: 0 };
     ```
     REPLACE with: the two helper functions below, then `function cpuThink(c, t) {`, then these 4 new lines, then the old lines 2-3 (`const stage = ...` and the comment). The old `if (!c.cpuMem) ...` line goes.
     ```js
     function cpuBlankInput() { return { stickX: 0, stickY: 0, analog: true, move: 0, dash: false, up: false, down: false, dropFlick: false, jump: false, jumpPressed: false, attackHeld: false, specialHeld: false, attackPressed: false, specialPressed: false, smashFlick: false, shield: false, shieldPressed: false, grabPressed: false, cstick: null, cstickHeld: null, sideEdge: 0, downEdge: false, sdi: null }; }
     function cpuStick(inp, x, y) { inp.stickX = x; inp.stickY = y; inp.move = Math.abs(x) > STICK.move ? x : 0; inp.dash = Math.abs(x) > STICK.smash; inp.up = y < -STICK.tilt; inp.down = y > STICK.tilt; }
       const M = c.cpu || (c.cpu = { shield: false, prevShield: false, jumpHold: 0, holdB: 0, ledgeWait: -1, giveUp: false, delay: [], frames: 0 });
       const inp = c.input = cpuBlankInput();
       if (!c.ledge) M.ledgeWait = -1;
       const dummy = gameMode === 'training' && training.cpuMode !== 'cpu';
     ```
     (In this stage `inp` and `dummy` are only declared; item 3 (M1-CPU-01b1a2) uses them. The old call site in `simStep` still builds `p2.input` and calls `cpuThink`; `cpuThink` now replaces that input with a fresh object, which changes nothing because nothing reads the CPU's input through `controlPlayer` yet.)
  2. Reaction-delay memory moves into `M`. SEARCH (4 lines):
     ```
       c.cpuMem.frames++;
       // Store a delayed view of the target for reactive choices
       const delayed = c.cpuMem.delay.length >= rf ? c.cpuMem.delay.shift() : null;
       c.cpuMem.delay.push({ x: t.x, y: t.y, attackFrame: t.attackFrame, attackType: t.attackType, onGround: t.onGround, vy: t.vy, shielding: t.shielding });
     ```
     REPLACE: the same 4 lines with every `c.cpuMem.` replaced by `M.` (4 places).
  3. `onLand` reads the memory under its new name (`view/index-07.txt`). SEARCH (2 lines):
     ```
         const fastApproach = p.cpuMem && p.cpuMem.delay && p.cpuMem.delay.length && Math.abs((p.cpuMem.delay[0].x || 0) - p.x) < 80;
         const cpuTech = isCpu(p) && Math.random() < cpuLv().tech * (p.cpuMem && p.cpuMem.frames > (cpuLv().reactFrames || 20) ? 1 : 0.6) * (fastApproach ? 1.3 : 1);
     ```
     REPLACE: the same 2 lines with every `p.cpuMem` replaced by `p.cpu` (6 places). Nothing else changes.
- Pitfall: (a) keep the 2 old lines `const stage = platforms[0];` and the `// M1-CPU-02` comment right after the 4 new lines (block 1 removes only the `if (!c.cpuMem)` line); (b) the two helper functions go ABOVE `function cpuThink(c, t) {`, not inside it; (c) all 4 `c.cpuMem.` in block 2 and all 6 `p.cpuMem` in block 3 must change, or the TODO line still finds `cpuMem`; (d) change nothing else in this item.
- Done when: the TODO line "M1-CPU-01b1a1:" passes (section 152: every versus run leaves `c.cpu` with a `delay` array and `frames > 0`, no `c.cpuMem`; `onLand` and `cpuThink` contain no `cpuMem`; `cpuBlankInput` and `cpuStick` exist); every check still passes (KO table section 19, Hard CPU recovery section 51, section 26b); G1, G2.

### 2. M1-CPU-01b1a2: CPU brain in the input phase; training dummies and shield by input (ROADMAP M1-CPU-01 part 2b, stage 1a, part 2)
- Lane: Benjamin | After: M1-CPU-01b1a1
- Why: section 152 at e1474ae: TODO "M1-CPU-01b1a2:" x3 fail: `cpuThink` is called at the end of `simStep` (source offset 13968, after the physics loop at 1695), only on 8840 of 10800 updates (the training dummy modes skip it); 36 of 43 CPU shield drops go straight to idle (no `shieldrelease`); simStep writes `p2.input` / `p2.shielding` and calls `startAttack(p2` / `cpuThink(p2`.
- Change (5 SEARCH/REPLACE blocks, all in `view/index-09.txt`). Uses `M`, `inp`, `dummy` and `cpuStick` from item 1 (M1-CPU-01b1a1):
  1. Hitstun DI by input, never for a dummy. SEARCH (4 lines):
     ```
       if (cpuEnabled && cpuLv().di && c.hitstun > 0) {
         const away = (view && view.x) ? (c.x < view.x ? -1 : 1) : (c.x < stage.x + stage.w / 2 ? 1 : -1);
         c.input.stickX = away; c.input.stickY = -0.7;
       }
     ```
     REPLACE: first line becomes `  if (!dummy && cpuEnabled && cpuLv().di && c.hitstun > 0) {`, the `const away` line stays, the third line becomes `    cpuStick(inp, away, -0.7);`, the `}` stays.
  2. Training dummies become the first branch of the big if / else chain. SEARCH (1 line):
     `  if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {`
     REPLACE:
     ```js
       if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;   // keep holding shield through shieldstun
       if (dummy) {
         const mode = training.cpuMode;   // 'stand' = blank input
         if (mode === 'shield') inp.shield = true;
         else if (mode === 'jump') { if (c.onGround) inp.jump = inp.jumpPressed = true; }
         else if (mode === 'attack') { if (c.attackFrame === 0 && c.onGround && c.animT % 40 === 0) inp.attackPressed = true; }
       } else if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {
     ```
  3. Shield by input + derived shield press, at the end of `cpuThink`. SEARCH (5 lines, the last two lines of the neutral branch, its closing brace, the function's closing brace, and the `function simStep() {` line after the blank line):
     ```
         if ((ad < 110 || threat) && Math.random() < 0.018 * cpuLv().shield * 1.03 && !c.action && c.onGround && c.attackFrame === 0) c.shielding = true; // M1-CPU-02 shield *1.03
         else if (Math.random() < 0.3) c.shielding = false;
       }
     }

     function simStep() {
     ```
     REPLACE: in the first line `c.shielding = true` -> `M.shield = true` (rest of the line unchanged); second line `c.shielding = false` -> `M.shield = false`; then a new line `    if (M.shield && c.onGround) inp.shield = true;`; then `  }`; then the new last line of the function `  inp.shieldPressed = inp.shieldPressed || (inp.shield && !M.prevShield); M.prevShield = inp.shield;`; then `}`, the blank line and `function simStep() {` unchanged.
  4. Delete the old CPU block at the end of `simStep`. SEARCH (these 23 lines; the next line in the file, `  particles = particles.filter(pt => {`, stays):
     ```
       const p2 = players[cpuSlot]; const p1 = players[1 - cpuSlot];
       // CPU writes its own input (not in 2-player versus: P2's input was sampled at the top of update())
       if (!isTwoP()) {
       p2.input = {stickX: 0, stickY: 0, move: 0, up: false, down: false, jump: false, jumpPressed: false, attackPressed: false, specialPressed: false, shield: false};
       const stage = platforms[0];
       if (gameMode === 'training') {
         const mode = training.cpuMode;
         if (mode === 'stand') {
           // all-false input, no logic
         } else if (mode === 'shield') {
           p2.input.shield = true;
           if (!p2.action && p2.shieldHP > 0) p2.shielding = true;
         } else if (mode === 'jump') {
           if (p2.onGround) p2.input.jumpPressed = true;
         } else if (mode === 'attack') {
           if (p2.attackFrame === 0 && p2.onGround && (p2.animT % 40) === 0) startAttack(p2, 'jab', false);
         }
         // 'cpu' falls through to normal logic below
       }
       if (gameMode !== 'training' || training.cpuMode === 'cpu') {
       cpuThink(p2, p1);
       }  // end training/cpu mode guard
       }  // end 2-player guard
     ```
     REPLACE with nothing (an empty REPLACE section deletes the 23 lines). If your tool can't send an empty REPLACE, include the following line `  particles = particles.filter(pt => {` at the end of both SEARCH and REPLACE.
  5. New call site in the input phase. SEARCH (1 line):
     `  if (isTwoP()) { sampleP1Input(players[1], 1); controlPlayer(players[1], players[1].input); }`
     REPLACE: that line unchanged, then the new line
     `  if (!isTwoP()) { const c = players[cpuSlot]; cpuThink(c, players[1 - cpuSlot]); if (cpuEnabled) controlPlayer(c, c.input); }`
- Pitfall: (a) the CPU can be slot 0 (`cpuSlot = 0`): never `if (c.id !== 0)` or `players[1]` around the new call; (b) `c.input` must be the fresh `cpuBlankInput()` object every call, so last frame's presses never repeat; (c) `inp.shield` only while grounded (in the air `shieldPressed` = air dodge); the shield press is derived only in the last line of `cpuThink`; (d) with `cpuEnabled` false the CPU slot gets no `controlPlayer` (many checks park a dummy there); (e) in this stage the neutral and recovery branches still write `c.vx` / `c.vy` / `startAttack` / `startAction` / `c.giveUp` directly, and the action branch still writes `grabInfo` / `startAction(c, 'throw'`: leave them for M1-CPU-01b1b (item 3), don't touch `ledgeOptions`; (f) don't rename `c.giveUp` yet (item 3, M1-CPU-01b1b, does all 4 places at once; renaming only some breaks the Easy CPU's give-up reset); (g) if a G1 check fails (KO table section 19, Hard CPU recovery section 51, section 26b, a training check), don't retune dice: submit `ITEM: SKIPPED M1-CPU-01b1a2` with the check name and its numbers.
- Done when: the 3 TODO lines "M1-CPU-01b1a2:" pass (section 152: cpuThink on >= 95% of updates and before the physics loop, `c.cpu` and no `c.cpuMem` in all 6 runs, shield dummy shields 120+ of 600 frames; 10+ shield drops, 0 straight to idle; simStep has no `p2.` writes / `startAttack(p2` / `cpuThink(p2`); "M1-CPU-01b1a1:" still passes; the checks "M1-CPU-01b1 guard" (16/16 ledge options, 3+ kinds), "M1-CPU-01: with cpuSlot = 0 ..." (10+ attacks), "R634-1", "M1-HUD-04b", sections 123, 137, 146, 147, 153 still pass; G1, G2.

### 3. M1-CPU-01b1b: ledge options, hold / grabbed, recovery drift and give-up by input (ROADMAP M1-CPU-01 part 2b, stage 1b)
- Lane: Benjamin | After: M1-CPU-01b1a2
- Why: section 152 at e1474ae (same numbers as at 5f44953): TODO "M1-CPU-01b1b:" x2 fail: outside the neutral / recovery branches cpuThink still changes `t.grabInfo` (36x: the grabbed mash writes the grabber's timer), `c.action` (the hold branch calls `startAction(c, 'throw'`) and `c.giveUp`; `ledgeOptions` picks the CPU's ledge option from `Math.random` in its `else if (isCpu(p))` branch with `p.cpuLedgeWait` set in `simStep`.
- Change (6 blocks; blocks 1-4 and 6 in `view/index-09.txt`, block 5 in `view/index-08.txt` (`ledgeOptions` moved there at e1474ae)). Uses `M`, `inp` and `cpuStick` from items 1-2 (M1-CPU-01b1a1/a2).
  1. SEARCH `  if (c.onGround) c.giveUp = false;` -> REPLACE `  if (c.onGround) M.giveUp = false;`
  2. Recovery drift by stick (controlPlayer's air drift applies the same `airAccel` / `airMax`). SEARCH (3 lines):
     ```
         c.input.stickX = toStage; c.input.move = toStage;
         if (toStage > 0 && c.vx < c.s.airMax) c.vx = Math.min(c.s.airMax, c.vx + c.s.airAccel);
         if (toStage < 0 && c.vx > -c.s.airMax) c.vx = Math.max(-c.s.airMax, c.vx - c.s.airAccel);
     ```
     REPLACE (1 line): `    cpuStick(inp, toStage, 0);`
  3. SEARCH (5 lines):
     ```
           else if (c.s.wallJump && c.jumps === 0 && c.wallT > 0 && !c.wallJumped && c.y > stage.y + 20 && !c.giveUp) {
             wallJump(c);
           }
           else if (c.vy > 1 && c.jumps === 0 && c.y > stage.y - 60 && !c.giveUp) {
             if (Math.random() < cpuLv().recoverFail) c.giveUp = true;   // Easy CPU sometimes misses its recovery
     ```
     REPLACE: the same 5 lines with `c.giveUp` -> `M.giveUp` (3 places). `wallJump(c);` stays (M1-CPU-01b3, backlog).
  4. Ledge branch (new) + action branch by input. SEARCH (5 lines):
     ```
       } else if (cpuEnabled && c.action) {
         // CPU during actions: throw after a short hold, mash out of grabs
         const a = c.action;
         if (a.type === 'hold' && a.t > 15 + Math.floor(Math.random() * 25)) startAction(c, 'throw', { kind: ['fthrow', 'bthrow', 'uthrow', 'dthrow'][Math.floor(Math.random() * 4)] });
         if (a.type === 'grabbed' && Math.random() < 0.25) { const h = players[a.by]; if (h.grabInfo) h.grabInfo.timer -= 6; }
     ```
     REPLACE:
     ```js
       } else if (cpuEnabled && c.ledge && !c.action) {
         if (M.ledgeWait < 0) M.ledgeWait = 10 + Math.floor(Math.random() * 30);
         if (c.ledgeT >= M.ledgeWait) { const opt = ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];
           if (opt === 'getup') cpuStick(inp, -ledgeSide(c), 0); else if (opt === 'roll') { inp.shield = true; inp.shieldPressed = true; }
           else if (opt === 'attack') inp.attackPressed = true; else inp.jump = inp.jumpPressed = true; }
       } else if (cpuEnabled && c.action) {
         // CPU during actions: throw after a short hold (stick direction), mash out of grabs (A press)
         const a = c.action;
         if (a.type === 'hold' && a.t > 15 + Math.floor(Math.random() * 25)) { const k = Math.floor(Math.random() * 4); if (k === 0) cpuStick(inp, c.facing, 0); else if (k === 1) cpuStick(inp, -c.facing, 0); else if (k === 2) cpuStick(inp, 0, -1); else cpuStick(inp, 0, 1); }
         if (a.type === 'grabbed' && Math.random() < 0.25) inp.attackPressed = true;
     ```
     (`actionInput` already turns these into fthrow / bthrow / uthrow / dthrow once `a.t >= 6`, and into the -6 grab-timer mash; `ledgeOptions`' human branch turns them into getup / roll / attack / jump once `ledgeT >= 6`.)
  5. `ledgeOptions` loses its CPU branch (`view/index-08.txt`). SEARCH (3 lines):
     ```
       else if (isCpu(p)) {
         if (p.ledgeT >= p.cpuLedgeWait) opt = ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];
       } else if (p.ledgeT >= 6) {
     ```
     REPLACE (1 line): `  else if (p.ledgeT >= 6) {`
  6. SEARCH `        p.cpuLedgeWait = 10 + Math.floor(Math.random() * 30);` (in `simStep`'s ledge-grab code) -> REPLACE with nothing (delete the line; or include the next line `        p.intangible = LEDGE_INV;   // Melee: 7-frame catch + 30 frames on every grab` in both SEARCH and REPLACE).
- Pitfall: (a) getup is the stick toward the stage: `-ledgeSide(c)` (ledgeSide is the side of the stage the ledge is on); (b) the roll needs both `inp.shield` and `inp.shieldPressed`; (c) no `players[a.by]` / `grabInfo` left in cpuThink; (d) the ledge branch must come before the action branch and after the recovery branch (the recovery condition already excludes `c.ledge`); (e) if the guard "M1-CPU-01b1 guard" drops below 16/16 or below 3 option kinds, report its JSON with `SKIPPED M1-CPU-01b1b`.
- Done when: the 2 TODO lines "M1-CPU-01b1b:" pass (no `s1`-class change in 500+ calls; `ledgeOptions` without `isCpu(`, `simStep` without `cpuLedgeWait`); the "M1-CPU-01b1a1:" and "M1-CPU-01b1a2:" lines still pass; "M1-CPU-01b1 guard", section 51 (Hard CPU recovers 100+/108), the KO table (section 19), sections 123, 137, 146, 147; G1, G2.

### 4. M0-LEDGE-02a: Melee ledge getup / roll / attack frame data (ROADMAP M0-LEDGE-02, part a)
- Lane: Harper | After: none (RL02-1, which it waited for, is DONE `c3b0287`). Edit sites: the 3 ledge rows of `ACTIONS`, `isIntangible`, the `startAction(p, type, ...` line of `ledgeOptions`, the ledge-attack hit lines in `stepAction`, the `swinging` line in `updateTrail`, the `ledgeattack` pose. Item 3 (M1-CPU-01b1b) edits a different part of `ledgeOptions` (its `isCpu` branch) and item 5 (M1-MOV-11a) different lines of `stepAction`; no SEARCH text overlaps (checked with grep).
- History: submitted twice (`edits/rejected/20261209-162207-M0-LEDGE-02a.md`, `...-162432-M0-LEDGE-02a-2.md`), rejected only by RDAD-2 on the grab bug RL02-1 has now fixed. RE-CHECKED THIS REVIEW: the reviewer applied the FIRST file (`20261209-162207-M0-LEDGE-02a.md`) unchanged to a copy of index.html at 1b4856e: all 6 blocks apply, the 3 TODO lines pass and all 619 checks pass. Resubmit exactly those 6 blocks now. Don't add the second try's `p.helpless = false;` line.
- Why: section 159 at e1474ae (unchanged since 3520e42) (the player hangs 40 frames, then picks the option): getup / roll / attack last 30 / 40 / 40 frames at 50% and 50 / 60 / 60 at 120% (`LEDGE_SLOW_EXTRA` 20), intangible 1-26 / 1-32 / 1-22 at both percents; the attack hits on action frame 24 (50%) and 44 (120%) with bkb 30 / kbg 50 / angle 30, so its launch grows with the victim's percent (6.6 at 0%, 14.9 at 150%). Melee (Fox, SmashWiki "Edge getups (fast / slow)", "Edge attack (fast / slow)"): below 100% getup 34 frames (intangible 1-30), roll 49 (1-34), attack 54 (1-21, hits 25-34); at 100%+ getup 59 (1-55), roll 79 (1-62), attack 69 (1-53, hits 57-59); attack 8%, BKB 0, KBG 100, set knockback 90, angle 361. Every fighter uses these values for now (GDD deviation row, `estimate`).
- Change (6 SEARCH/REPLACE blocks; blocks 1, 2 and 4 in `view/index-07.txt`, block 3 in `view/index-08.txt` (`ledgeOptions` moved there at e1474ae), block 5 in `view/index-03.txt`, block 6 in `view/index-04.txt`; every SEARCH text occurs once in index.html):
  1. `ACTIONS` ledge rows. SEARCH (3 lines):
     ```
       ledgegetup:  { dur: 30, inv: [1, 26] },
       ledgeroll:   { dur: 40, inv: [1, 32] },
       ledgeattack: { dur: 40, inv: [1, 22] },
     ```
     REPLACE (3 lines; `slow` = the 100%+ version):
     ```
       ledgegetup:  { dur: 34, inv: [1, 30], slow: { dur: 59, inv: [1, 55] } },      // Melee (Fox) below 100% / slow = 100%+
       ledgeroll:   { dur: 49, inv: [1, 34], slow: { dur: 79, inv: [1, 62] } },
       ledgeattack: { dur: 54, inv: [1, 21], hitWin: [25, 34], slow: { dur: 69, inv: [1, 53], hitWin: [57, 59] } },
     ```
  2. `isIntangible` reads an action's own `inv` first. SEARCH `  const a = p.action, inv = a && actionData(p, a.type).inv;` -> REPLACE `  const a = p.action, inv = a && (a.inv || actionData(p, a.type).inv);`
  3. `ledgeOptions` picks the fast or slow row. SEARCH (1 line):
     `    startAction(p, type, { side, x0: p.x, y0: p.y, dur: ACTIONS[type].dur + (p.hp >= 100 ? LEDGE_SLOW_EXTRA : 0) });`
     REPLACE (2 lines):
     ```
         const d = actionData(p, type), b = p.hp >= 100 && d.slow ? d.slow : d;
         startAction(p, type, { side, x0: p.x, y0: p.y, dur: b.dur, inv: b.inv, hitWin: b.hitWin });
     ```
  4. Ledge-attack hit window and knockback (`stepAction`, case `'ledgegetup': case 'ledgeroll': case 'ledgeattack'`). SEARCH (4 lines):
     ```
           if (a.type === 'ledgeattack' && a.t >= a.dur - 16 && a.t <= a.dur - 13 && !a.hit) {
             const op = otherPlayer(p), dx = op.x - p.x;
             if (op.stocks > 0 && !isIntangible(op) && Math.sign(dx) === inward && Math.abs(dx) < 70 && Math.abs(op.y - p.y) < 45) {
               applyHit(p, op, 8, 30, 30, 50); a.hit = true;
     ```
     REPLACE (5 lines):
     ```
           const hw = a.hitWin || actionData(p, 'ledgeattack').hitWin;
           if (a.type === 'ledgeattack' && a.t >= hw[0] && a.t <= hw[1] && !a.hit) {
             const op = otherPlayer(p), dx = op.x - p.x;
             if (op.stocks > 0 && !isIntangible(op) && Math.sign(dx) === inward && Math.abs(dx) < 70 && Math.abs(op.y - p.y) < 45) {
               applyHit(p, op, 8, 0, 361, 100, { setKB: 90 }); a.hit = true;
     ```
  5. The trail follows the hit window (`view/index-03.txt`). SEARCH `(a.type === 'ledgeattack' && a.t - (a.dur - 40) >= 22 && a.t - (a.dur - 40) <= 30);` -> REPLACE `(a.type === 'ledgeattack' && a.t >= (a.hitWin || [25, 34])[0] - 3 && a.t <= (a.hitWin || [25, 34])[1]);`
  6. The kick pose follows the hit window (`view/index-04.txt`, `case 'ledgeattack':` of the pose function). SEARCH (3 lines):
     ```
           const lt = a.t - (a.dur - 40);   // 100%+: the 20 extra frames are a longer climb; the kick stays on the hit frames (dur-16..dur-13)
           if (lt < 22) return { arms: A(130 - 80 * f, 30, 120 - 80 * f, 30), fk: [70 * (1 - f * 1.5) + 10, 100, 20, 50], drop: 0, tilt: -8 };
           const kick = lt <= 30;
     ```
     REPLACE (3 lines):
     ```
           const hw = a.hitWin || [25, 34];   // the kick is drawn from 3 frames before the hit window to its end
           if (a.t < hw[0] - 3) return { arms: A(130 - 80 * f, 30, 120 - 80 * f, 30), fk: [70 * (1 - f * 1.5) + 10, 100, 20, 50], drop: 0, tilt: -8 };
           const kick = a.t <= hw[1];
     ```
- Pitfall: (a) the window field is `hitWin`, never `hit`: `a.hit` is the existing "already hit" flag, and reusing the name makes the attack never connect; (b) `setKB: 90` goes in the options object (7th argument) with bkb 0 and kbg 100; angle 361 is the number 361; (c) leave `LEDGE_SLOW_EXTRA` declared (unused is fine) and don't touch the `opt === 'jump'` line (done by M0-LEDGE-02b) or the `isCpu` branch (item 3, M1-CPU-01b1b, edits it); no 7th block; (d) the pose test (section 76) starts `ledgeattack` without `hitWin`, so blocks 5-6 need the `[25, 34]` fallback.
- Done when: the 3 TODO lines "M0-LEDGE-02a:" pass (section 159: durations 34 / 49 / 54 at 50% and 59 / 79 / 69 at 120%, each ending on the stage; intangible exactly 1-30 / 1-34 / 1-21 and 1-55 / 1-62 / 1-53; first hit on action frame 25 at 50% and 57 at 120%, 8% each, the same launch speed against a 0% and a 150% Stick within 1%); RDAD-2 (section 149), sections 11, 38, 39 (the kick drawn on the hit frame, 120% swing from frame 40+, 50% from 21-22), 76 still pass; G1, G2, G5.

### 5. M1-MOV-11a: every jump cancel takes the fighter's full jumpsquat (ROADMAP M1-MOV-11, part a)
- Lane: Lucas | After: none. Edit sites: 2 lines at the top of `actionInput` (`view/index-08.txt`) and the jump lines of `stepAction` cases `'runturn'`, `'runbrake'`, `'slide'` (`view/index-07.txt`). Item 4 (M0-LEDGE-02a) edits the ledge case of `stepAction` and `ledgeOptions` just above `actionInput`, item 3 (M1-CPU-01b1b) the `isCpu` branch of `ledgeOptions`: no SEARCH text overlaps (checked with grep). Tests: section 162 line "M1-MOV-11a:" only.
- Why: Melee jumpsquat has the same length whatever state the jump cancels. Section 162 at 1b4856e (update index, counted from the update that sees the jump press, on which the fighter is first airborne; Stick / Brick / Zip): standing 4 / 6 / 3; out of run brake (its frame 1 or 6) and out of slide 3 / 5 / 2 (one update EARLY: `stepAction` sets `p.jumpsquat = 3`, skipping 2 counts); out of run turnaround (frame 1 or 6) and shield release 5 / 7 / 4 (one update LATE: `actionInput` sets `p.jumpsquat = 1` and returns, so controlPlayer's jumpsquat counter (`if (p.jumpsquat > 0) { ... p.jumpsquat++;`) does not run on the press frame; a standing jump sets 1 and counts it to 2 on that same update).
- Change (5 SEARCH/REPLACE blocks; blocks 1-2 in `view/index-08.txt`, blocks 3-5 in `view/index-07.txt`; every SEARCH text occurs once in index.html at 1b4856e):
  1. SEARCH (1 line, 2 leading spaces):
     `  if (a.type === 'runturn' && inp.jumpPressed) { p.facing = a.dir; p.action = null; p.jumpsquat = 1; return; }`
     REPLACE: the same line with `p.jumpsquat = 1;` -> `p.jumpsquat = 2;` and this comment at the end: `   // M1-MOV-11a: 2 = what a standing jump reaches on its press update`
  2. SEARCH (1 line, 2 leading spaces):
     `  if (a.type === 'shieldrelease' && inp.jumpPressed && p.onGround) { p.action = null; p.jumpsquat = 1; return; }`
     REPLACE (2 lines): the same line with `p.jumpsquat = 1;` -> `p.jumpsquat = 2;`, then the new line
     `  if ((a.type === 'runbrake' || a.type === 'slide') && inp.jumpPressed && p.onGround) { p.action = null; p.jumpsquat = 2; return; }`
  3. Delete the held-jump line of case `'runturn'`. SEARCH (2 lines):
     ```
           if (!p.onGround) { p.action = null; break; }   // slid off the edge: the turnaround ends, the player falls
           if (p.input && p.input.jump && p.jumps > 0) { p.action = null; p.jumpsquat = 3; break; }   // jump out of runturn
     ```
     REPLACE (1 line): only the first of the 2 lines, unchanged.
  4. Delete the held-jump line of case `'runbrake'`. SEARCH (1 line, 6 leading spaces):
     `      if (p.input && p.input.jump && p.jumps > 0) { p.action = null; p.jumpsquat = 3; break; }   // M1-MOV-11 jump out`
     REPLACE: nothing (empty). If your tool can't send an empty REPLACE, put the next line `      p.vx *= 0.71;   // skid residual polish (M1 residual)` at the end of both SEARCH and REPLACE.
  5. Delete the held-jump line of case `'slide'`. SEARCH (1 line, 6 leading spaces):
     `      if (p.input && p.input.jump && p.jumps > 0 && p.onGround) { p.action = null; p.jumpsquat = 3; break; }   // jump out of slide`
     REPLACE: nothing (empty). If your tool can't send an empty REPLACE, put the line above it, `    case 'slide': {`, at the start of both SEARCH and REPLACE.
  Why 2: `actionInput` runs inside `controlPlayer` (`if (p.action) { actionInput(p, inp); return; }`) before the jumpsquat counter; setting 2 there equals what the standing jump has after its press update, so the take-off comes on the same later update. The `stepAction` lines go because a jump is a press (`jumpPressed`, handled in `actionInput` first), not a held button.
- Pitfall: (a) 2, not 1 and not 3; (b) the new run brake / slide line goes in `actionInput` (index-08), not in `stepAction`; keep `p.onGround` in it; (c) don't touch the jump-cancel line inside `controlPlayer` (`p.attackFrame = 0; p.attackType = null; p.heavy = false; p.jumpsquat = 1;`) or the standing-jump line `p.jumpsquat = 1;` (both already right); (d) don't touch the `early cancel` line of `'runbrake'` or `p.vx *= 0.71;`; (e) if a check fails (section 114 "M1-MOV-11: jump out of ...", the wavedash / waveland checks, the fuzzes), report it with `ITEM: SKIPPED M1-MOV-11a` and its JSON.
- Done when: the TODO line "M1-MOV-11a:" passes (section 162: for Stick / Brick / Zip a jump pressed on run brake frame 1 and 6, run turnaround frame 1 and 6, slide frame 2 and shield release frame 1 leaves the ground on the same update as the standing jump: 4 / 6 / 3); section 114 still passes; G1, G2.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1.-68. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
69. [READY] M1-CPU-01b2 (After: M1-CPU-01b1b, Lane Benjamin): the neutral branch by input; CPU take-offs through jumpsquat. TODO line "M1-CPU-01b2:" (section 152). Spec unchanged from review 3520e42; it will be quoted in full in REVIEW.md when assigned. Measured at e1474ae: in the neutral branch cpuThink writes `c.vx` 3454x, `c.facing` 99x, `c.shielding` 87x, `c.vy` 15x; 26 of 26 CPU take-offs skip jumpsquat.
70. [READY] M1-CPU-01b3 (After: M1-CPU-01b2, Lane Benjamin): the recovery by input; cpuThink pure. TODO lines "M1-CPU-01b3:" x2 (section 152). Spec as in review 3520e42 (4 blocks in the recovery branch of `cpuThink`, `view/index-09.txt`): block 1 `M.holdB` held up-B + `!c.pending` guard; block 2 double jump by `inp.jump = inp.jumpPressed = true`; block 3 `wallJump(c);` -> jump press; block 4 up-B by stick up + `inp.specialPressed`, `M.holdB = deep ? HEAVY_HOLD : 0`.
71. M1-MOV-03b: the keyboard half-tilt modifier key (default Left Alt, remappable) for walk and tilts. Not yet specified (needs a binding in KEYMAP_1P / the remap menu, G3 / G4 paths).
72. Next (not yet specified): M1-MOV-11b (per-row table: crouch-to-jump, turnaround rows after M1-MOV-02 / 04), M1-CPU-01 part 2c (CPU tech / wall tech by input, 4-player target choice), M1-CPU-02 reaction time, M1-MOV-02 run brake per fighter (`runbrake` exists with dur 18 for everyone; needs per-fighter values, estimates per owner decision 27), M1-MOV-11 jumps out of states (blocks M1-DEF-04).
73. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
74. Analog dash threshold: a touch / pad stick ramped slowly past 0.6 starts a run (section 161 probe at e1474ae: ramp 0.1 per 2 frames to 0.75 = running). In Melee a dash needs a fast flick; a slow tilt to full is a walk. Candidate finding for M1-MOV-03b / M0-INPUT-02; not yet specified.
75. M0-INPUT-01 input latency audit (reviewer-side measurement in tools/browser-check.js). Not an implementer item; planned for a later review.
76. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
77. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).

## Rules for the implementer
- Read edits/README.md and DEV_RULES.md ("Mobile path", "Lanes") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
