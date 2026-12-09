# Stick Melee Review
Reviewed commit: ff5df4efec71844d365892c18481ad5bf648b76a   Review time: 2026-12-09T11:47:00-06:00
Health: OK (index.html 3066 lines, unchanged since e1474ae; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 617/617 (node tests/sim.js); TODO 0/14 (every TODO line of items 1-6 fails as expected at ff5df4e)
Roadmap: M0 47/49, M1 67/128, M2 0/66, M3 0/63, M4 0/34, M5 0/17, P 0/10 (no status changes this review)
DEV_RULES violations since last review (bb9d7e2; 2 commits): none. `6645922` (tnauq) only creates `edits/M1-CPU-01b1a1.md` (mobile path); `ff5df4e` is the apply-edits rejection (index.html untouched, 3066 lines). tests/, tools/, GDD.md, DEV_RULES.md, REVIEW.md, ROADMAP.md, CHANGELOG.md, .github/ untouched since bb9d7e2.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. M1-CPU-01b1a1 | FAILED (rejected once, by the grab bug, not by its own code) | `edits/rejected/20261209-172131-M1-CPU-01b1a1.md`: 3 blocks applied (block 3 only by ignoring indentation: 8 leading spaces instead of 4), TODO "M1-CPU-01b1a1:" passed (`vsCpuObj` 3, `cpuMemLeft` 0), 616/617: R634-3 `helplessGround` 25. Reproduced at ff5df4e + the file and traced: all 25 frames are P1 in action `grabbed` with `helpless` true (run 3, frames 5807-5831) = the RL02-1 bug. Now `After: RL02-1`; resubmit the same blocks after it. |
| 2. M1-CPU-01b1a2 | NOT ATTEMPTED | Waits for b1a1. |
| 3. M1-CPU-01b1b | NOT ATTEMPTED | Waits for b1a2. |
| 4. RL02-1 | NOT ATTEMPTED (no edit file yet) | TODO "RL02-1:" still fails at ff5df4e. Now item 1: it blocks every other item (3 fuzz rejections so far). |
| 5. M0-LEDGE-02a | NOT ATTEMPTED this pass | Waits for RL02-1 (rejected twice earlier by the same grab bug). |
| 6. M1-MOV-03a | NOT ATTEMPTED (no edit file yet) | TODO "M1-MOV-03a:" still fails at ff5df4e. Now `After: RL02-1` (same fuzz risk). |
| Tooling | DONE (reviewer) | R634-3 and RDAD-2 now append `first: {rule: "run / frame / player / action"}` to their details, so a fuzz rejection names the state that broke the invariant. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-01b1a1, M1-CPU-01b1a2, M1-CPU-01b1b; Harper = RL02-1, M0-LEDGE-02a; Lucas = M1-MOV-03a. ORDER CHANGED (review ff5df4e): RL02-1 is now item 1 and every other item has `After: RL02-1`, because the grab bug it fixes failed the fuzz for 3 edit files. All items may be drafted in parallel now, but submit RL02-1 first; Grok (coordinator) creates every edits/ file, one at a time.
Base: ff5df4e (index.html is byte-identical to e1474ae, so every anchor below is unchanged). Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19 and Hard CPU recovery section 51, the fuzz invariants RDAD-2), G2 (all fuzzes), G3/G4 (no new input), G5 (pose distinctness, section 76). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at e1474ae and occurs there once. Copy it from this file or from the named chunk, keep the leading spaces, and never shorten it. Items 3 and 4 edit code that items 2 and 3 leave unchanged, so their SEARCH texts stay valid after the earlier items land.
If a fuzz check (RDAD-2, R634-3, the 5000-frame fuzz) fails on an invariant your item does not touch, submit `ITEM: SKIPPED <ID>` with the check's JSON (the R634-3 / RDAD-2 details now end with `first: {...}`, naming the run, frame, player and action of the first bad frame; `grabbed+helpless` = the RL02-1 bug) instead of adding unrelated fixes: the reviewer traces it (as for M0-LEDGE-02a this pass).
Background for items 2-4 (ROADMAP M1-CPU-01 part 2b): today the CPU never runs `controlPlayer`. `simStep` builds `p2.input` itself near its end (after the physics loop), runs the training dummy modes there with direct writes (`p2.shielding = true`, `startAttack(p2, 'jab', false)`), and `cpuThink(c, t)` writes the body directly (`c.vx`, `c.vy`, `c.shielding`, `startAttack`, `startAction`, `wallJump`, the grabber's `grabInfo.timer`). So the CPU jumps with no jumpsquat and drops its shield with no shield-release lag. Goal of the 3 stages: `cpuThink` only writes `c.input` (a fresh object every call) and its own memory `c.cpu`; `controlPlayer(c, c.input)` turns that input into actions exactly as for a human.

### 1. RL02-1: being grabbed ends special fall (review e1474ae finding)
- Lane: Harper | After: none. DO THIS ITEM FIRST: every other item of this pass now waits for it (review ff5df4e). (edit sites: one line in `commandGrab` and one line in the grab-connect code of `stepAction` case `'grab'`; no other item of this pass edits them. Tests: section 160 line "RL02-1:" only.)
- Why: the grab bug has now blocked 3 edit files: R634-3 rejected `edits/M1-CPU-01b1a1.md` (2026-12-09 11:21) with `helplessGround` 25, reproduced at ff5df4e + that file: all 25 frames are P1 in action `grabbed` with `helpless` true (run 3, frames 5807-5831). Before that, RDAD-2 rejected M0-LEDGE-02a twice with `helplessGround` 30 / 24 frames. Traced at e1474ae: a player in special fall (`helpless`, after an up-B) who is grabbed in the air stays `helpless` while the hold puts it on the ground. Section 160 at e1474ae: `{"grabbedAt":6,"grabbedFrames":34,"helplessWhileGrabbed":34}`. Melee: a grab ends special fall (the victim leaves the grab by a throw, a pummel KO or a grab release, never back into special fall). No code path clears `helpless` on a grab: `startAction` (view/index-07.txt) clears `pending`, `shielding`, `attackFrame`, ... but not `helpless`.
- Change (2 SEARCH/REPLACE blocks):
  1. `commandGrab` (`view/index-04.txt`). SEARCH (1 line):
     `  op.shielding = false; op.shieldStun = 0; op.hitstun = 0; op.tumble = false; op.vx = 0; op.vy = 0; op.kbVx = 0; op.kbVy = 0;`
     REPLACE (1 line): the same line with ` op.helpless = false; op.fastFalling = false;` added at its end.
  2. The normal grab (`view/index-07.txt`, `stepAction`, right after `startAction(op, 'grabbed', { by: p.id });`). SEARCH (1 line, 10 leading spaces):
     `          op.hitstun = 0; op.tumble = false; op.vx = 0; op.vy = 0; op.kbVx = 0; op.kbVy = 0; op.facing = -p.facing;`
     REPLACE (1 line): the same line with ` op.helpless = false; op.fastFalling = false;` added at its end.
- Pitfall: (a) clear it on the VICTIM (`op`), not the grabber `p`; (b) don't put it in `startAction` (that would end special fall for every action, e.g. a ledge grab's ledge options, which is a different rule); (c) don't touch `releaseGrab` or the throw code.
- Done when: the TODO line "RL02-1:" passes (section 160: a helpless airborne Stick grabbed by a standing Stick is not `helpless` on any of its 5+ grabbed frames); RDAD-2 (section 149) and the grab sections still pass; G1, G2.

### 2. M1-CPU-01b1a1: CPU helpers and the c.cpu memory (ROADMAP M1-CPU-01 part 2b, stage 1a, part 1)
- Lane: Benjamin | After: RL02-1 (cross-lane wait: the edit sites don't overlap, but R634-3 can only pass once RL02-1 has fixed the grab bug)
- History: submitted once (`edits/rejected/20261209-172131-M1-CPU-01b1a1.md`). Its 3 blocks are CORRECT: they applied, the TODO line passed and the reviewer re-ran them at ff5df4e. The only failure was R634-3 `helplessGround` 25, all in action `grabbed` = the pre-existing grab bug of item 1 (RL02-1), not your code. Once RL02-1 is applied, resubmit the SAME 3 blocks unchanged, except: copy block 3's SEARCH lines with exactly 4 leading spaces (your file had 8; the applier accepted it only by ignoring indentation).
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

### 3. M1-CPU-01b1a2: CPU brain in the input phase; training dummies and shield by input (ROADMAP M1-CPU-01 part 2b, stage 1a, part 2)
- Lane: Benjamin | After: M1-CPU-01b1a1 (and so RL02-1)
- Why: section 152 at e1474ae: TODO "M1-CPU-01b1a2:" x3 fail: `cpuThink` is called at the end of `simStep` (source offset 13968, after the physics loop at 1695), only on 8840 of 10800 updates (the training dummy modes skip it); 36 of 43 CPU shield drops go straight to idle (no `shieldrelease`); simStep writes `p2.input` / `p2.shielding` and calls `startAttack(p2` / `cpuThink(p2`.
- Change (5 SEARCH/REPLACE blocks, all in `view/index-09.txt`). Uses `M`, `inp`, `dummy` and `cpuStick` from item 2 (M1-CPU-01b1a1):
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
- Pitfall: (a) the CPU can be slot 0 (`cpuSlot = 0`): never `if (c.id !== 0)` or `players[1]` around the new call; (b) `c.input` must be the fresh `cpuBlankInput()` object every call, so last frame's presses never repeat; (c) `inp.shield` only while grounded (in the air `shieldPressed` = air dodge); the shield press is derived only in the last line of `cpuThink`; (d) with `cpuEnabled` false the CPU slot gets no `controlPlayer` (many checks park a dummy there); (e) in this stage the neutral and recovery branches still write `c.vx` / `c.vy` / `startAttack` / `startAction` / `c.giveUp` directly, and the action branch still writes `grabInfo` / `startAction(c, 'throw'`: leave them for M1-CPU-01b1b (item 4), don't touch `ledgeOptions`; (f) don't rename `c.giveUp` yet (item 4, M1-CPU-01b1b, does all 4 places at once; renaming only some breaks the Easy CPU's give-up reset); (g) if a G1 check fails (KO table section 19, Hard CPU recovery section 51, section 26b, a training check), don't retune dice: submit `ITEM: SKIPPED M1-CPU-01b1a2` with the check name and its numbers.
- Done when: the 3 TODO lines "M1-CPU-01b1a2:" pass (section 152: cpuThink on >= 95% of updates and before the physics loop, `c.cpu` and no `c.cpuMem` in all 6 runs, shield dummy shields 120+ of 600 frames; 10+ shield drops, 0 straight to idle; simStep has no `p2.` writes / `startAttack(p2` / `cpuThink(p2`); "M1-CPU-01b1a1:" still passes; the checks "M1-CPU-01b1 guard" (16/16 ledge options, 3+ kinds), "M1-CPU-01: with cpuSlot = 0 ..." (10+ attacks), "R634-1", "M1-HUD-04b", sections 123, 137, 146, 147, 153 still pass; G1, G2.

### 4. M1-CPU-01b1b: ledge options, hold / grabbed, recovery drift and give-up by input (ROADMAP M1-CPU-01 part 2b, stage 1b)
- Lane: Benjamin | After: M1-CPU-01b1a2
- Why: section 152 at e1474ae (same numbers as at 5f44953): TODO "M1-CPU-01b1b:" x2 fail: outside the neutral / recovery branches cpuThink still changes `t.grabInfo` (36x: the grabbed mash writes the grabber's timer), `c.action` (the hold branch calls `startAction(c, 'throw'`) and `c.giveUp`; `ledgeOptions` picks the CPU's ledge option from `Math.random` in its `else if (isCpu(p))` branch with `p.cpuLedgeWait` set in `simStep`.
- Change (6 blocks; blocks 1-4 and 6 in `view/index-09.txt`, block 5 in `view/index-08.txt` (`ledgeOptions` moved there at e1474ae)). Uses `M`, `inp` and `cpuStick` from items 2-3 (M1-CPU-01b1a1/a2).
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
     REPLACE: the same 5 lines with `c.giveUp` -> `M.giveUp` (3 places). `wallJump(c);` stays (item 4).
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

### 5. M0-LEDGE-02a: Melee ledge getup / roll / attack frame data (ROADMAP M0-LEDGE-02, part a)
- Lane: Harper | After: RL02-1 (same lane, so it is drafted after item 1. Edit sites: the 3 ledge rows of `ACTIONS`, `isIntangible`, the `startAction(p, type, ...` line of `ledgeOptions`, the ledge-attack hit lines in `stepAction`, the `swinging` line in `updateTrail`, the `ledgeattack` pose; none is touched by any other item. It waits for item 1 (RL02-1) only because RDAD-2 failed both earlier submissions on a grab bug item 1 fixes.)
- History: submitted twice this pass (`edits/rejected/20261209-162207-M0-LEDGE-02a.md`, `...-162432-M0-LEDGE-02a-2.md`). Both applied cleanly (all 6 blocks matched, 3 of the 3 TODO lines passed) and were rejected only by the fuzz check RDAD-2 (`helplessGround` 30). The reviewer reproduced it at e1474ae + your edit (24 frames) and traced every frame to ONE grab: the fuzz P1 in special fall is grabbed in the air and stays `helpless` on the ground through the hold. That is a pre-existing grab bug (item 1 fixes it), not your ledge code; the new frame data only shifted the random sequence onto it. Your second try added `p.helpless = false;` to the ledge-action end line: don't (it changes nothing here). Resubmit the SAME 6 blocks as the first file once item 1 (RL02-1) is applied.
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
- Pitfall: (a) the window field is `hitWin`, never `hit`: `a.hit` is the existing "already hit" flag, and reusing the name makes the attack never connect; (b) `setKB: 90` goes in the options object (7th argument) with bkb 0 and kbg 100; angle 361 is the number 361; (c) leave `LEDGE_SLOW_EXTRA` declared (unused is fine) and don't touch the `opt === 'jump'` line (done by M0-LEDGE-02b) or the `isCpu` branch (item 4, M1-CPU-01b1b, edits it); no 7th block; (d) the pose test (section 76) starts `ledgeattack` without `hitWin`, so blocks 5-6 need the `[25, 34]` fallback.
- Done when: the 3 TODO lines "M0-LEDGE-02a:" pass (section 159: durations 34 / 49 / 54 at 50% and 59 / 79 / 69 at 120%, each ending on the stage; intangible exactly 1-30 / 1-34 / 1-21 and 1-55 / 1-62 / 1-53; first hit on action frame 25 at 50% and 57 at 120%, 8% each, the same launch speed against a 0% and a 150% Stick within 1%); RDAD-2 (section 149), sections 11, 38, 39 (the kick drawn on the hit frame, 120% swing from frame 40+, 50% from 21-22), 76 still pass; G1, G2, G5.

### 6. M1-MOV-03a: three walk speeds by stick tilt (ROADMAP M1-MOV-03, part a)
- Lane: Lucas | After: RL02-1 (cross-lane wait, review ff5df4e: any change that shifts the fuzz's random sequence can land on the grab bug RL02-1 fixes, as M1-CPU-01b1a1 and M0-LEDGE-02a did; edit site: one line of the walk branch of `controlPlayer`, `view/index-06.txt`; no other item edits `controlPlayer`. Tests: section 161 line "M1-MOV-03a:" only.)
- Why: Melee has 3 walking speeds depending on how far the stick is tilted (SmashWiki "Walk"); no source gives the cut-offs, so they are an estimate (GDD deviation row, `estimate`). Ours is continuous: `let spd = p.s.walk * (0.3 + 0.7 * tilt);`. Section 161 at e1474ae (x distance per update / `s.walk`, steady touch stick): stick 0.3 = 0.51, stick 0.5 = 0.65, keyboard = 1.0, for all 3 fighters.
- Change (1 SEARCH/REPLACE block, `view/index-06.txt`). SEARCH (1 line, 8 leading spaces):
  `        let spd = p.s.walk * (0.3 + 0.7 * tilt);`
  REPLACE (1 line):
  `        let spd = p.s.walk * (tilt < 0.4 ? 1 / 3 : tilt < 0.75 ? 2 / 3 : 1);   // M1-MOV-03a: slow / middle / fast walk (cut-offs are an estimate)`
  (`tilt` is the line above: `Math.min(1, Math.abs(inp.stickX || inp.move || 1))`, so the keyboard (stickX 1) is a full walk. The crawl line below it, `if (inp.down) spd *= 0.35;`, stays.)
- Pitfall: (a) compare `tilt` (already absolute), not `inp.stickX` (negative when walking left); (b) `1 / 3` and `2 / 3`, not 0.3 / 0.6; (c) don't change the teeter line `if (!inp.dash && Math.abs(inp.stickX || inp.move) < 0.8)` below (M1-MOV-06's check walks into the edge at stick 0.4 and must still teeter); (d) if a check that walks with a touch / pad stick fails (sections 93 teeter, the pad "left stick right moves P1 right"), report it with `SKIPPED M1-MOV-03a` and its numbers.
- Done when: the TODO line "M1-MOV-03a:" passes (section 161: Stick / Brick / Zip at stick 0.3 = 0.333 walk and stick 0.5 = 0.667 walk within 0.02, keyboard = 1.0, no dash or run); section 93 (teeter), the pad checks, the KO table and section 26b still pass; G1, G2.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1.-68. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
69. [READY] M1-CPU-01b2 (After: M1-CPU-01b1b, Lane Benjamin): the neutral branch by input; CPU take-offs through jumpsquat. TODO line "M1-CPU-01b2:" (section 152). Spec unchanged from review 3520e42; it will be quoted in full in REVIEW.md when assigned. Measured at e1474ae: in the neutral branch cpuThink writes `c.vx` 3454x, `c.facing` 99x, `c.shielding` 87x, `c.vy` 15x; 26 of 26 CPU take-offs skip jumpsquat.
70. [READY] M1-CPU-01b3 (After: M1-CPU-01b2, Lane Benjamin): the recovery by input; cpuThink pure. TODO lines "M1-CPU-01b3:" x2 (section 152). Spec as in review 3520e42 (4 blocks in the recovery branch of `cpuThink`, `view/index-09.txt`): block 1 `M.holdB` held up-B + `!c.pending` guard; block 2 double jump by `inp.jump = inp.jumpPressed = true`; block 3 `wallJump(c);` -> jump press; block 4 up-B by stick up + `inp.specialPressed`, `M.holdB = deep ? HEAVY_HOLD : 0`.
71. M1-MOV-03b: the keyboard half-tilt modifier key (default Left Alt, remappable) for walk and tilts. Not yet specified (needs a binding in KEYMAP_1P / the remap menu, G3 / G4 paths).
72. Next (not yet specified): M1-CPU-01 part 2c (CPU tech / wall tech by input, 4-player target choice), M1-CPU-02 reaction time, M1-MOV-02 run brake per fighter (`runbrake` exists with dur 18 for everyone; needs per-fighter values, estimates per owner decision 27), M1-MOV-11 jumps out of states (blocks M1-DEF-04).
73. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
74. Analog dash threshold: a touch / pad stick ramped slowly past 0.6 starts a run (section 161 probe at e1474ae: ramp 0.1 per 2 frames to 0.75 = running). In Melee a dash needs a fast flick; a slow tilt to full is a walk. Candidate finding for M1-MOV-03b / M0-INPUT-02; not yet specified.
75. M0-INPUT-01 input latency audit (reviewer-side measurement in tools/browser-check.js). Not an implementer item; planned for a later review.
76. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
77. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).

## Rules for the implementer
- Read edits/README.md and DEV_RULES.md ("Mobile path", "Lanes") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
