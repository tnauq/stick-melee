# Stick Melee Review
Reviewed commit: 34e4c68e213c31d3371dcc8bcb635078507fa5eb   Review time: 2026-12-09T16:46:20-06:00
Health: OK (index.html 3081 lines, unchanged since 92d34ed; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 628/628 (node tests/sim.js); TODO 0/13 at 34e4c68 (every TODO line of items 1-4 and the [READY] backlog fails as expected). With the rejected `M1-CPU-01b1a2` file applied to a scratch copy: 628/628 and the 3 "M1-CPU-01b1a2:" TODO lines pass.
Roadmap: M0 48/49, M1 72/128, M2 0/66, M3 0/63, M4 0/34, M5 1/17, P 0/10 (DONE or DROPPED; no change this run)
DEV_RULES violations since last review (92d34ed; 2 commits): none. `ee6a679` (tnauq) only creates `edits/M1-CPU-01b1a2.md` (mobile path); `34e4c68` is the apply-edits bookkeeping commit moving it to `edits/rejected/20261209-221515-M1-CPU-01b1a2.md`. index.html, tests/, tools/, GDD.md, DEV_RULES.md, REVIEW.md, ROADMAP.md, .github/ untouched.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. M1-CPU-01b1a2 | FAILED (rejected; the cause was 3 reviewer tests, not your file) | `edits/M1-CPU-01b1a2.md` matched the spec exactly (5 blocks) and passed all 3 TODO lines (cpuThink on 10620/10800 updates, before the physics loop (offset 1597 < 1822), 6/6 `c.cpu`; shield dummy 195/600; 33 shield drops, 0 straight to idle; no `p2.` in simStep). It was rejected by 3 old checks that set up the CPU slot in a way that only worked while cpuThink ran AFTER the physics: (a) "Haymaker whiffs over a crouching opponent" (section 31) wrote the CPU slot's `input.down` from the test, which cpuThink now replaces with a fresh blank input before the physics; (b) section 56 "Item 1: Hard CPU against a wall ... kicks off it" and (c) "M0-HIT-09d" placed the CPU against the wall with `wallT` 0, so cpuThink (now one physics step earlier) up-Bed before it had touched the wall. Tests fixed this run: (a) the human P1 crouches by key and the CPU slot attacks; (b), (c) the CPU starts with `wallT: 8, wallDir: side` (already touching the wall). Both HEAD and your rejected file now pass 628/628. Re-assigned as item 1: resubmit the SAME file under a new name. |
| 2. M1-CPU-01b1b | NOT ATTEMPTED (waits for item 1) | Every SEARCH text re-checked on a scratch copy with item 1 applied: each occurs once. Re-assigned unchanged as item 2. |
| 3. M1-MOV-03b | NOT ATTEMPTED (fixed spec of 92d34ed not yet resubmitted) | TODO lines still fail at 34e4c68 (Alt + D walk ratio 1.0, `BIND_ACTIONS` without `mod`). Re-assigned unchanged as item 3. |
| 4. M1-HIT-08 | NOT ATTEMPTED (new at 92d34ed) | TODO lines still fail at 34e4c68 (no `respawn` action, y0 = main.y - 80, 46 invincible frames left 90 updates after the KO). Re-assigned unchanged as item 4. |
| Play-test | OK | 628 checks incl. the 5000-frame fuzz, RDAD-2, R634-3, the KO table (section 19), section 51, training / 2P / gamepad fuzzes, at HEAD and with item 1 applied. No stuck state, NaN or drift found. Note for item 2: with item 1 applied the recovering CPU gets its air drift twice per frame (cpuThink's direct `c.vx` write plus controlPlayer's stick drift); item 2 block 2 removes the direct write. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-01b1a2, M1-CPU-01b1b; Harper = M1-HIT-08; Lucas = M1-MOV-03b. Items 1, 3 and 4 have `After: none` and may be drafted and submitted in parallel; Grok (coordinator) creates every edits/ file, one at a time.
Base: 34e4c68 (index.html identical to 92d34ed). Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19 and section 51, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes), G5 (pose distinctness, section 76). Item 3 also G3 / G4 (see the item). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at 92d34ed (= 34e4c68) and occurs there once (checked with `grep -cF`). Copy it from this file or from the named chunk, keep the leading spaces, and never shorten it. No two items share a SEARCH line (checked with grep).
If a fuzz check (RDAD-2, R634-3, the 5000-frame fuzz) fails on an invariant your item does not touch, submit `ITEM: SKIPPED <ID>` with the check's JSON instead of adding unrelated fixes: the reviewer traces it.
Background for items 1-2 (and backlog items 69-70) (ROADMAP M1-CPU-01 part 2b): today the CPU never runs `controlPlayer`. `simStep` builds `p2.input` itself near its end (after the physics loop), runs the training dummy modes there with direct writes (`p2.shielding = true`, `startAttack(p2, 'jab', false)`), and `cpuThink(c, t)` writes the body directly (`c.vx`, `c.vy`, `c.shielding`, `startAttack`, `startAction`, `wallJump`, the grabber's `grabInfo.timer`). So the CPU jumps with no jumpsquat and drops its shield with no shield-release lag. Goal of the 3 stages: `cpuThink` only writes `c.input` (a fresh object every call) and its own memory `c.cpu`; `controlPlayer(c, c.input)` turns that input into actions exactly as for a human.

### 1. M1-CPU-01b1a2: CPU brain in the input phase; training dummies and shield by input (ROADMAP M1-CPU-01 part 2b, stage 1a, part 2)
- Lane: Benjamin | After: none (M1-CPU-01b1a1, which it builds on, is DONE `c3278bf`)
- History: `edits/M1-CPU-01b1a2.md` (16:14) was CORRECT: it matched this spec block for block and passed all 3 TODO lines, but 3 old reviewer checks failed because of how they set up the CPU slot (see Previous items). Those tests are fixed. Resubmit exactly the same 5 blocks under a NEW file name, e.g. `edits/M1-CPU-01b1a2-2.md` (the old file is in `edits/rejected/20261209-221515-M1-CPU-01b1a2.md`; copy its blocks, not its `# REJECTED` trailer). Every SEARCH text below re-checked at 34e4c68: each occurs once.
- Why: section 152 at e1474ae: TODO "M1-CPU-01b1a2:" x3 fail: `cpuThink` is called at the end of `simStep` (source offset 13968, after the physics loop at 1695), only on 8840 of 10800 updates (the training dummy modes skip it); 36 of 43 CPU shield drops go straight to idle (no `shieldrelease`); simStep writes `p2.input` / `p2.shielding` and calls `startAttack(p2` / `cpuThink(p2`.
- Change (5 SEARCH/REPLACE blocks, all in `view/index-09.txt`). Uses `M`, `inp`, `dummy` and `cpuStick`, which M1-CPU-01b1a1 (`c3278bf`) added at the top of `cpuThink`: `const M = c.cpu || (c.cpu = { ... });`, `const inp = c.input = cpuBlankInput();`, `const dummy = gameMode === 'training' && training.cpuMode !== 'cpu';`:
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
- Pitfall: (a) the CPU can be slot 0 (`cpuSlot = 0`): never `if (c.id !== 0)` or `players[1]` around the new call; (b) `c.input` must be the fresh `cpuBlankInput()` object every call, so last frame's presses never repeat; (c) `inp.shield` only while grounded (in the air `shieldPressed` = air dodge); the shield press is derived only in the last line of `cpuThink`; (d) with `cpuEnabled` false the CPU slot gets no `controlPlayer` (many checks park a dummy there); (e) in this stage the neutral and recovery branches still write `c.vx` / `c.vy` / `startAttack` / `startAction` / `c.giveUp` directly, and the action branch still writes `grabInfo` / `startAction(c, 'throw'`: leave them for M1-CPU-01b1b (item 2), don't touch `ledgeOptions`; (f) don't rename `c.giveUp` yet (item 2, M1-CPU-01b1b, does all 4 places at once; renaming only some breaks the Easy CPU's give-up reset); (g) if a G1 check fails (KO table section 19, Hard CPU recovery section 51, section 26b, a training check), don't retune dice: submit `ITEM: SKIPPED M1-CPU-01b1a2` with the check name and its numbers.
- Done when: the 3 TODO lines "M1-CPU-01b1a2:" pass (section 152: cpuThink on >= 95% of updates and before the physics loop, `c.cpu` and no `c.cpuMem` in all 6 runs, shield dummy shields 120+ of 600 frames; 10+ shield drops, 0 straight to idle; simStep has no `p2.` writes / `startAttack(p2` / `cpuThink(p2`); "M1-CPU-01b1a1:" still passes; the checks "M1-CPU-01b1 guard" (16/16 ledge options, 3+ kinds), "M1-CPU-01: with cpuSlot = 0 ..." (10+ attacks), "R634-1", "M1-HUD-04b", sections 123, 137, 146, 147, 153 still pass; G1, G2.

### 2. M1-CPU-01b1b: ledge options, hold / grabbed, recovery drift and give-up by input (ROADMAP M1-CPU-01 part 2b, stage 1b)
- Lane: Benjamin | After: M1-CPU-01b1a2 (item 1)
- History: not attempted (waits for item 1). Every SEARCH text re-checked on a scratch copy of 34e4c68 with item 1 applied: each occurs once. After item 1 the recovering CPU drifts twice per frame (cpuThink's `c.vx` lines + controlPlayer's stick drift); block 2 removes the first.
- Why: section 152 at e1474ae (same numbers as at 5f44953): TODO "M1-CPU-01b1b:" x2 fail: outside the neutral / recovery branches cpuThink still changes `t.grabInfo` (36x: the grabbed mash writes the grabber's timer), `c.action` (the hold branch calls `startAction(c, 'throw'`) and `c.giveUp`; `ledgeOptions` picks the CPU's ledge option from `Math.random` in its `else if (isCpu(p))` branch with `p.cpuLedgeWait` set in `simStep`.
- Change (6 blocks; blocks 1-4 and 6 in `view/index-09.txt`, block 5 in `view/index-08.txt` (`ledgeOptions` moved there at e1474ae)). Uses `M`, `inp` and `cpuStick` (from M1-CPU-01b1a1, `c3278bf`) and item 1 (M1-CPU-01b1a2).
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

### 3. M1-MOV-03b: keyboard half-tilt modifier key (ROADMAP M1-MOV-03, part b)
- Lane: Lucas | After: none. Edit sites: `STICK`, `KEYMAP_1P`, `KEYMAPS_2P`, `BIND_ACTIONS`, 3 lines of `sampleP1Input` (all `view/index-05.txt`), the Controls-screen button row (`view/index-01.txt`) and `GAME_KEYS` (`view/index-12.txt`). Items 1, 2 and 4 edit none of these (item 1 block 5 edits the `sampleP1Input(players[1], 1)` CALL line in `simStep`, a different line; item 4 edits `controlPlayer`'s first line, `ACTIONS`, `stepAction`, `actionPose`, `drawStick`, `respawn`). Tests: section 164 only.
- History: `edits/M1-MOV-03b.md` (15:15) applied all 9 blocks and both TODO lines passed, but it was REJECTED because the check "M0-INPUT-02: STICK holds ... and sampleP1Input / pollPadButtons contain no literal threshold" found the two `0.5` literals of block 5 (`stickX *= 0.5; stickY *= 0.5;`). That was the reviewer's spec error, not yours. Fixed spec: new block 0 adds `kbHalf: 0.5` to the `STICK` table and block 5 multiplies by `STICK.kbHalf`. Everything else is unchanged: resubmit the same file with block 0 added and block 5 changed (a NEW file name, e.g. `edits/M1-MOV-03b-2.md`).
- Why: ROADMAP M1-MOV-03: "Keyboard: A/D = full walk; holding a modifier key (default Left Alt, remappable) = half tilt for walk and tilts." Keyboard directions are always 1.0, so a keyboard player can't walk slowly, can't hold up without tap-jumping, and a double tap always dashes. Section 164 at 4d5235b (same at bdd281c): Left Alt + D walks at ratio 1.0 (full walk) for Stick / Brick / Zip; Alt + D double tap dashes and runs; Alt + W jumps; `BIND_ACTIONS` has no `mod`.
- Change (10 SEARCH/REPLACE blocks):
  0. `STICK` (`view/index-05.txt`). SEARCH (1 line):
     `const STICK = { activeTouch: 0.12, deadzone: 0.15, move: 0.12, tilt: 0.35, smash: 0.6, cstick: 0.7, trigger: 0.3, button: 0.5 };`
     REPLACE: the same line with `, kbHalf: 0.5` inserted before ` };` (so it ends `button: 0.5, kbHalf: 0.5 };`).
  1. `KEYMAP_1P` (`view/index-05.txt`). SEARCH (1 line, 2 leading spaces):
     `  cUp: ['Numpad8'], cLeft: ['Numpad4'], cRight: ['Numpad6'], cDown: ['Numpad2'] };`
     REPLACE: `  cUp: ['Numpad8'], cLeft: ['Numpad4'], cRight: ['Numpad6'], cDown: ['Numpad2'], mod: ['AltLeft'] };`
  2. `KEYMAPS_2P[0]`. SEARCH (1 line, 2 leading spaces):
     `  { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], jump: ['KeyI'], attack: ['KeyJ'], special: ['KeyK', 'KeyX'], shield: ['KeyL', 'ShiftLeft'], grab: ['KeyZ'] },`
     REPLACE: the same line with `, mod: ['AltLeft']` inserted after `grab: ['KeyZ']` (so it ends `grab: ['KeyZ'], mod: ['AltLeft'] },`).
  3. `KEYMAPS_2P[1]`. SEARCH (1 line, 4 leading spaces):
     `    shield: ['Numpad3', 'Slash', 'ShiftRight'], grab: ['Numpad0', 'Semicolon'] }`
     REPLACE: `    shield: ['Numpad3', 'Slash', 'ShiftRight'], grab: ['Numpad0', 'Semicolon'], mod: ['AltRight'] }`
  4. `BIND_ACTIONS`. SEARCH (1 line):
     `const BIND_ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'shield', 'grab', 'cUp', 'cLeft', 'cRight', 'cDown'];`
     REPLACE: the same line with `, 'mod'` added after `'cDown'` (`..., 'cRight', 'cDown', 'mod'];`). The Controls screen, `activeKeymap`, `bindingConflicts`, `sanitizeSettings` and the `bindTap('c-' + a, ...)` loop all iterate `BIND_ACTIONS`, so remapping works with no other change.
  5. Halve the keyboard stick (`sampleP1Input`). SEARCH (1 line, 2 leading spaces): `  let stickY = analog ? joyDy : ky;`
     REPLACE (3 lines):
     ```
       let stickY = analog ? joyDy : ky;
       const halfTilt = !analog && any(KM.mod || []);   // M1-MOV-03b: keyboard modifier = half tilt (middle walk, no dash, no tap-jump)
       if (halfTilt) { stickX *= STICK.kbHalf; stickY *= STICK.kbHalf; }
     ```
  6. No keyboard dash while held. SEARCH (1 line, 4 leading spaces): `    dash: analog ? Math.abs(stickX) > STICK.smash : S.kbDash,`
     REPLACE: `    dash: analog ? Math.abs(stickX) > STICK.smash : S.kbDash && !halfTilt,`
  7. No keyboard tap-jump while held. SEARCH (1 line, 2 leading spaces; the whole line):
     `  const tapJump = settings.tapJump !== false; const jump = (tapJump && (analog ? stickY < -STICK.smash : ky < 0)) || gpJump || !!T.jump || any(KM.jump || []);`
     REPLACE: the same line with `ky < 0` -> `ky < 0 && !halfTilt`. The jump KEY (`KM.jump`) still jumps.
  8. Controls button (`view/index-01.txt`), SEARCH (1 line, 4 leading spaces):
     `    <button id="c-cUp"></button><button id="c-cLeft"></button><button id="c-cRight"></button><button id="c-cDown"></button>`
     REPLACE: the same line with `<button id="c-mod"></button>` appended at its end.
  9. Browser default (`view/index-12.txt`). SEARCH (1 line):
     `const GAME_KEYS = new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','KeyJ','KeyZ','KeyK','KeyX','KeyL','ShiftLeft','ShiftRight','Numpad0','Numpad1','Numpad2','Numpad3','Comma','Period','Slash','Semicolon']);`
     REPLACE: the same line ending `'Comma','Period','Slash','Semicolon','AltLeft','AltRight']);` (so the keydown handler calls `preventDefault` and the browser does not focus its menu bar on Alt).
  Why this works: walk speed reads `inp.stickX` (0.5 -> the middle band, 2/3 walk); `up` / `down` stay true at 0.5 (> `STICK.tilt` 0.35), so up-tilt / down-tilt / crouch still work; 0.5 is below `STICK.smash` 0.6, so no smash flick.
- Pitfall: (0) NO number literal in `sampleP1Input`: write `STICK.kbHalf`, never `0.5` (that is what rejected the first file); (a) `halfTilt` must be computed right after `stickY` is set and BEFORE the gamepad loop (a pad that takes over sets `analog` true; the keyboard modifier must not touch pad or touch values: hence `!analog`); (b) declare it with `const` at function level, not inside the gamepad `for` loop (the loop declares its own `any`); (c) `S.kbDash && !halfTilt`, not `!S.kbDash`; (d) keep `mod` the LAST entry of `BIND_ACTIONS`; (e) the HTML button id is exactly `c-mod`; (f) G3: touch already has analog tilt (stick radius), no touch change; G4: pads are analog, no pad change.
- Done when: the 2 TODO lines "M1-MOV-03b:" pass (section 164: Left Alt + D = 2/3 walk within 0.02 for Stick / Brick / Zip, no dash or run, also after a D double tap; Left Alt + W never leaves the ground and `input.up` is true; `mod` in `BIND_ACTIONS`, defaults AltLeft / AltLeft / AltRight, `STICK.kbHalf` 0.5, the Controls button `#c-mod` reads `mod: AltLeft`, the HTML has `<button id="c-mod"></button>` and `GAME_KEYS` lists AltLeft, AltRight); sections 83 (M0-INPUT-02: no literal thresholds in sampleP1Input), 161 (walk bands), 136 (bindings / conflicts), 3 (tap-jump), the keyboard dash and smash checks still pass; G1, G2.

### 4. M1-HIT-08: respawn platform (ROADMAP M1-HIT-08)
- Lane: Harper | After: none. Edit sites: the first line of `controlPlayer` (`view/index-06.txt`), the `ledgejump` row of `ACTIONS` and the `walltech` case of `stepAction` (`view/index-07.txt`), the `runturn` case of `actionPose` and the `const col` line of `drawStick` (`view/index-04.txt`), the body of `respawn(p)` (`view/index-09.txt`, lines 2149-2161, outside `cpuThink` / `simStep` which items 1-2 edit). Item 3 edits only `sampleP1Input` / keymaps / HTML / `GAME_KEYS`. No SEARCH line is shared with items 1-3 (checked with grep). Tests: section 166 only; sections 113 and 143 now end the platform themselves (helper `offPlatform`), so they pass before and after this item.
- Why: Melee (owner decision 21): a KO'd player reappears on a revival platform above the stage, invincible, stays until it moves or presses a button (or a time limit), and keeps 120 invincible frames after leaving. Ours (`respawn(p)`): the player is dropped at `main.y - 80` with `vy = -4` and its 120 invincible frames start counting at once. Section 166 at 92d34ed: no `respawn` action, y0 = main.y - 80, a hit 90 updates after the KO already finds only 46 invincible frames left. No public source gives the platform time (2026-12-09 search): estimates (owner decision 27, GDD deviation row "Respawn"): max 300 frames, feet 120 above the main stage, a CPU leaves after 20 frames.
- Change (7 SEARCH/REPLACE blocks):
  1. `ACTIONS` (`view/index-07.txt`). SEARCH (1 line, 2 leading spaces; copy the whole line from the chunk, it ends with a comment):
     `  ledgejump:   { dur: 15, inv: [1, 19] },             // ledge jump climb (Melee: intangible 1-14, airborne frame 15; 100%+: dur 20)`
     REPLACE: that line unchanged, then the new line
     `  respawn:     { dur: 300 },              // M1-HIT-08: respawn platform, max 300 frames (estimate); invincible, not intangible`
  2. `stepAction` (`view/index-07.txt`). SEARCH (1 line, 4 leading spaces):
     `    case 'walltech': case 'ceiltech': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; break;`
     REPLACE: that line unchanged, then the new line
     `    case 'respawn': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; p.invincible = RESPAWN_INVINCIBLE; skipPhysics = true; if (isCpu(p) && a.t >= 20) p.action = null; break;   // M1-HIT-08: frozen on the platform; a CPU leaves after 20 frames (estimate)`
  3. `controlPlayer` (`view/index-06.txt`). SEARCH (1 line): `function controlPlayer(p, inp) {`
     REPLACE (2 lines):
     ```js
     function controlPlayer(p, inp) {
       if (p.action && p.action.type === 'respawn' && (Math.abs(inp.stickX) > 0.3 || Math.abs(inp.stickY) > 0.3 || inp.jumpPressed || inp.attackPressed || inp.specialPressed || inp.shieldPressed || inp.grabPressed || inp.cstick)) p.action = null;   // M1-HIT-08: any input leaves the platform and then acts below
     ```
  4. `respawn(p)` (`view/index-09.txt`). SEARCH (2 lines, 2 leading spaces each):
     ```
       p.y = main.y - 80;
       p.vy = -4;
     ```
     REPLACE (2 lines):
     ```js
       p.y = main.y - 160;   // M1-HIT-08: on the respawn platform, feet 120 above the stage
       p.vy = 0; p.onGround = false;
     ```
  5. Still `respawn(p)`. SEARCH (1 line, 2 leading spaces): `  if (p.grabInfo) releaseGrab(p, false);`
     REPLACE (2 lines): that line unchanged, then `  startAction(p, 'respawn');`
  6. Platform drawing in `drawStick` (`view/index-04.txt`). SEARCH (1 line, 2 leading spaces):
     `  const col = p.flash > 0 ? '#ffffff' : p.color;`
     REPLACE (2 lines):
     ```js
       if (p.action && p.action.type === 'respawn') { ctx.save(); ctx.globalAlpha = 0.8; ctx.fillStyle = p.color; ctx.fillRect(p.x - 30, p.y + 40, 60, 6); ctx.restore(); }   // M1-HIT-08: the respawn platform under the feet
       const col = p.flash > 0 ? '#ffffff' : p.color;
     ```
  7. Pose, in `actionPose` (same chunk `view/index-04.txt`). SEARCH (1 line, 4 leading spaces):
     `    case 'runturn': return { arms: A(-50, 30, -70, 20), stance: { near: 28, far: -10 }, drop: 12, tilt: -22 };`
     REPLACE: that line unchanged, then the new line
     `    case 'respawn': return { arms: A(170, 0, -10, 20), stance: { near: 6, far: -6 }, drop: 0, tilt: 0 };   // M1-HIT-08: one arm raised on the platform`
- Pitfall: (a) the leave line must be the FIRST line inside `controlPlayer`, before the C-stick block and before `if (p.action) { actionInput(p, inp); return; }`, so the leaving input jumps / attacks on the same update; never put it in `actionInput` (that returns before the input acts); (b) invincible, NOT intangible: never set `p.intangible` and don't add `inv:` to the `respawn` row (section 166 requires `isIntangible` false on the platform; hits must connect with attacker hitlag); (c) `startAction(p, 'respawn')` must come AFTER `releaseGrab` and after the line that sets `p.action = null`, i.e. as the last line of `respawn(p)`; (d) `skipPhysics = true` in the case is what freezes the player (no gravity, no blast-zone check); keep `p.invincible = RESPAWN_INVINCIBLE` there so the 120 frames start when the player leaves; (e) the CPU line uses `isCpu(p)` (false in 2-player versus, where P2 leaves by input); don't touch `cpuThink`; (f) literals `0.3` in `controlPlayer` are correct: section 83 forbids `STICK.` outside the input functions; (g) the fillRect goes BEFORE `ctx.save(); ... ctx.translate(...)` of the figure (world coordinates) and inside its own save / restore; (h) if section 76 (pose distinctness) lists `respawn` as identical to another state, change the near-arm angle 170 to 160 and say so in a CHANGELOG bullet; (i) if a G1 check (KO table section 19, section 51, a CPU or fuzz check) fails, submit `ITEM: SKIPPED M1-HIT-08` with its name and numbers.
- Done when: the 3 TODO lines "M1-HIT-08:" pass (section 166: action `respawn` over the stage, feet 115-125 above it, frozen, invincible >= 118, not intangible, 298-301 frames with no input, platform rect drawn, 118-120 invincible frames left after the timeout; D leaves within 2 updates moving right, W jumps on the same update using one midair jump, A starts an aerial on the same update, a hit on the platform gives attacker hitlag and 0 damage; a CPU leaves after 19-22 frames with 118-120 invincible left); sections 105 (sudden death), 113 (M1-HIT-06), 143 (R854), 76 (poses), 19, 51 still pass; G1, G2, G5. G3 / G4: leaving uses the existing stick / buttons on every device (touch and pad included); no new input.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1.-68. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
69. [READY] M1-CPU-01b2 (After: M1-CPU-01b1b, Lane Benjamin): the neutral branch by input; CPU take-offs through jumpsquat. TODO line "M1-CPU-01b2:" (section 152). Spec unchanged from review 3520e42; it will be quoted in full in REVIEW.md when assigned. Measured at e1474ae: in the neutral branch cpuThink writes `c.vx` 3454x, `c.facing` 99x, `c.shielding` 87x, `c.vy` 15x; 26 of 26 CPU take-offs skip jumpsquat.
70. [READY] M1-CPU-01b3 (After: M1-CPU-01b2, Lane Benjamin): the recovery by input; cpuThink pure. TODO lines "M1-CPU-01b3:" x2 (section 152). Spec as in review 3520e42 (4 blocks in the recovery branch of `cpuThink`, `view/index-09.txt`): block 1 `M.holdB` held up-B + `!c.pending` guard; block 2 double jump by `inp.jump = inp.jumpPressed = true`; block 3 `wallJump(c);` -> jump press; block 4 up-B by stick up + `inp.specialPressed`, `M.holdB = deep ? HEAVY_HOLD : 0`.
71. (M1-MOV-03b is item 3 of this pass.) M1-ATK-03 JC up-smash / JC grab routes: the code exists (`controlPlayer`: `jcGrab` and the "Cancels jumpsquat" attack line); a reviewer-side test per route is planned, then M1-ATK-03 can be marked DONE without implementer work.
72. Next (not yet specified): M1-MOV-11b (per-row table: crouch-to-jump, turnaround rows after M1-MOV-02 / 04), M1-CPU-01 part 2c (CPU tech / wall tech by input, 4-player target choice), M1-CPU-02 reaction time, M1-MOV-02 run brake per fighter (`runbrake` exists with dur 18 for everyone; needs per-fighter values, estimates per owner decision 27), M1-MOV-11 jumps out of states (blocks M1-DEF-04).
73. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
74. Analog dash threshold: a touch / pad stick ramped slowly past 0.6 starts a run (section 161 probe at e1474ae: ramp 0.1 per 2 frames to 0.75 = running). In Melee a dash needs a fast flick; a slow tilt to full is a walk. Candidate finding for M1-MOV-03b / M0-INPUT-02; not yet specified.
75. M0-INPUT-01 input latency audit (reviewer-side measurement in tools/browser-check.js). Not an implementer item. This environment now ships Chromium + Playwright, so owner decision 23's condition is met; planned for a later review.
76. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
77. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).
78. M1-GRAB-01 DONE (f13479b). M1-MOV-02 run brake / turnaround per fighter: Melee per-character RunBrake / TurnRun lengths not found (SmashWiki "Run" lists only initial dash; 2026-12-09 search); next step is an estimate table per owner decision 27.

79. Next independent candidates for the Harper / Lucas lanes: M1-ATK-04 autocancel windows (an end window exists: `attacks.nair.autocancel` 8 etc. and the check in line ~637; needs the start window `[[0, a], [b, end]]` and per-aerial values: research, else estimates), M1-DEF-06 tech chase / auto getup after 180 frames [verify] (note: the CPU gives no knockdown input until M1-CPU-01b; spec must say how a CPU leaves knockdown), M1-EDGE-18 (after M1-HIT-08).
80. M1-HIT-08 note: its CPU leave rule lives in `stepAction` (`isCpu(p) && a.t >= 20`) until M1-CPU-01b3 makes the CPU act by input; move it into `cpuThink` then (a stick tilt from the action branch).

## Rules for the implementer
- Read edits/README.md and DEV_RULES.md ("Mobile path", "Lanes") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
