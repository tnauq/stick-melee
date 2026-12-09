# Stick Melee Review
Reviewed commit: 3520e422c93b9cf88fbc52b0e08f72f68e4acac3   Review time: 2026-12-09T09:52:00-06:00
Health: OK (index.html 3057 lines, script parses; `REVIEWER=1 bash tools/check.sh` OK; tools/browser-check.js OK)
Tests: 616/616 (node tests/sim.js); TODO 0/12 (every TODO line of items 1-5 fails as expected); tools/browser-check.js: M1-TOUCH-01 line promoted to a failure check, passes
Roadmap: M0 47/49, M1 67/128, M2 0/66, M3 0/63, M4 0/34, M5 0/17, P 0/10
DEV_RULES violations since last review (5f44953; 6 commits): none. `3502b9b`, `7309d30`, `c6aac27` are reviewer commits. `d80501d` only creates `edits/M1-TOUCH-01.md` (mobile path). `f88db67` is the apply-edits commit (index.html 3057 -> 3057 lines, CHANGELOG prepended only, message matches the 1-line diff). `3520e42` is its bookkeeping commit (edits/done, view/index-01.txt). ROADMAP.md 3477 -> 3482 lines (reviewer only); tests/, tools/, GDD.md untouched by the implementer. No new file in edits/rejected/.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. M1-CPU-01b1a | NOT ATTEMPTED (1st pass with the self-contained spec) | No edit file. The 3 TODO lines still fail at 3520e42. Spec unchanged below (anchors re-checked: each still occurs once). |
| 2. M1-CPU-01b1b | NOT ATTEMPTED | Waits for item 1. Spec unchanged. |
| 3. M1-CPU-01b2 | NOT ATTEMPTED | Waits for item 2. Spec unchanged. |
| 4. M1-TOUCH-01 | VERIFIED (`f88db67`) | Diff = exactly the specified `.btn { box-sizing: border-box; ...` line. tools/browser-check.js in Chromium with CDP safe-area insets 47 / 47 / 21: no control outside the safe area at 844x390, 667x375, 932x430, 915x412, 1024x768, 1180x820 (was `#attack` / `#zbtn` 6 px into the right inset); viewport / overlap checks still pass. The TODO line is now a browser-check failure. ROADMAP DONE f88db67. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-01b1a, M1-CPU-01b1b, M1-CPU-01b2; Harper = M0-LEDGE-02a; Lucas = M0-LEDGE-02b. Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ file, one at a time.
Base: 3520e42. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19 and Hard CPU recovery section 51), G2 (all fuzzes), G3/G4 (no new input), G5 (pose distinctness, section 76). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at 5f44953 (still identical at 3520e42: the only index.html change since is the `.btn` CSS line) and occurs there once. Copy it from this file or from the named chunk, keep the leading spaces, and never shorten it. Items 2 and 3 edit code that items 1 and 2 leave unchanged, so their SEARCH texts stay valid after the earlier items land.
Background for items 1-3 (ROADMAP M1-CPU-01 part 2b): today the CPU never runs `controlPlayer`. `simStep` builds `p2.input` itself near its end (after the physics loop), runs the training dummy modes there with direct writes (`p2.shielding = true`, `startAttack(p2, 'jab', false)`), and `cpuThink(c, t)` writes the body directly (`c.vx`, `c.vy`, `c.shielding`, `startAttack`, `startAction`, `wallJump`, the grabber's `grabInfo.timer`). So the CPU jumps with no jumpsquat and drops its shield with no shield-release lag. Goal of the 3 stages: `cpuThink` only writes `c.input` (a fresh object every call) and its own memory `c.cpu`; `controlPlayer(c, c.input)` turns that input into actions exactly as for a human.

### 1. M1-CPU-01b1a: CPU brain in the input phase; c.cpu memory; training dummies and shield by input (ROADMAP M1-CPU-01 part 2b, stage 1a)
- Lane: Benjamin | After: none
- Why: section 152 at 5f44953: TODO "M1-CPU-01b1a:" x3 fail: `cpuThink` is called at the end of `simStep` (source offset 13968, after the physics loop at 1695), only on 8840 of 10800 updates (the training dummy modes skip it), `c.cpu` is missing and `c.cpuMem` exists in 3/3 versus runs; 38 of 46 CPU shield drops go straight to idle (no `shieldrelease`); simStep writes `p2.input` / `p2.shielding` and calls `startAttack(p2` / `cpuThink(p2`.
- Change (8 SEARCH/REPLACE blocks; blocks 1-5 and 7-8 are in `view/index-09.txt`, block 6 in `view/index-07.txt`):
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
  2. Reaction-delay memory moves into `M`. SEARCH (4 lines):
     ```
       c.cpuMem.frames++;
       // Store a delayed view of the target for reactive choices
       const delayed = c.cpuMem.delay.length >= rf ? c.cpuMem.delay.shift() : null;
       c.cpuMem.delay.push({ x: t.x, y: t.y, attackFrame: t.attackFrame, attackType: t.attackType, onGround: t.onGround, vy: t.vy, shielding: t.shielding });
     ```
     REPLACE: the same 4 lines with every `c.cpuMem.` replaced by `M.` (4 places).
  3. Hitstun DI by input, never for a dummy. SEARCH (4 lines):
     ```
       if (cpuEnabled && cpuLv().di && c.hitstun > 0) {
         const away = (view && view.x) ? (c.x < view.x ? -1 : 1) : (c.x < stage.x + stage.w / 2 ? 1 : -1);
         c.input.stickX = away; c.input.stickY = -0.7;
       }
     ```
     REPLACE: first line becomes `  if (!dummy && cpuEnabled && cpuLv().di && c.hitstun > 0) {`, the `const away` line stays, the third line becomes `    cpuStick(inp, away, -0.7);`, the `}` stays.
  4. Training dummies become the first branch of the big if / else chain. SEARCH (1 line):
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
  5. Shield by input + derived shield press, at the end of `cpuThink`. SEARCH (5 lines, the last two lines of the neutral branch, its closing brace, the function's closing brace, and the `function simStep() {` line after the blank line):
     ```
         if ((ad < 110 || threat) && Math.random() < 0.018 * cpuLv().shield * 1.03 && !c.action && c.onGround && c.attackFrame === 0) c.shielding = true; // M1-CPU-02 shield *1.03
         else if (Math.random() < 0.3) c.shielding = false;
       }
     }

     function simStep() {
     ```
     REPLACE: in the first line `c.shielding = true` -> `M.shield = true` (rest of the line unchanged); second line `c.shielding = false` -> `M.shield = false`; then a new line `    if (M.shield && c.onGround) inp.shield = true;`; then `  }`; then the new last line of the function `  inp.shieldPressed = inp.shieldPressed || (inp.shield && !M.prevShield); M.prevShield = inp.shield;`; then `}`, the blank line and `function simStep() {` unchanged.
  6. `onLand` reads the memory under its new name (`view/index-07.txt`). SEARCH (2 lines):
     ```
         const fastApproach = p.cpuMem && p.cpuMem.delay && p.cpuMem.delay.length && Math.abs((p.cpuMem.delay[0].x || 0) - p.x) < 80;
         const cpuTech = isCpu(p) && Math.random() < cpuLv().tech * (p.cpuMem && p.cpuMem.frames > (cpuLv().reactFrames || 20) ? 1 : 0.6) * (fastApproach ? 1.3 : 1);
     ```
     REPLACE: the same 2 lines with every `p.cpuMem` replaced by `p.cpu` (6 places). Nothing else changes.
  7. Delete the old CPU block at the end of `simStep`. SEARCH (these 23 lines; the next line in the file, `  particles = particles.filter(pt => {`, stays):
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
  8. New call site in the input phase. SEARCH (1 line):
     `  if (isTwoP()) { sampleP1Input(players[1], 1); controlPlayer(players[1], players[1].input); }`
     REPLACE: that line unchanged, then the new line
     `  if (!isTwoP()) { const c = players[cpuSlot]; cpuThink(c, players[1 - cpuSlot]); if (cpuEnabled) controlPlayer(c, c.input); }`
- Pitfall: (a) the CPU can be slot 0 (`cpuSlot = 0`): never `if (c.id !== 0)` or `players[1]` around the new call; (b) `c.input` must be the fresh `cpuBlankInput()` object every call, so last frame's presses never repeat; (c) `inp.shield` only while grounded (in the air `shieldPressed` = air dodge); the shield press is derived only in the last line of `cpuThink`; (d) with `cpuEnabled` false the CPU slot gets no `controlPlayer` (many checks park a dummy there); (e) in this stage the neutral and recovery branches still write `c.vx` / `c.vy` / `startAttack` / `startAction` / `c.giveUp` directly, and the action branch still writes `grabInfo` / `startAction(c, 'throw'`: leave them for items 2-3, don't touch `ledgeOptions`; (f) don't rename `c.giveUp` yet (item 2 does all 4 places at once; renaming only some breaks the Easy CPU's give-up reset); (g) if a G1 check fails (KO table section 19, Hard CPU recovery section 51, section 26b, a training check), don't retune dice: submit `ITEM: SKIPPED M1-CPU-01b1a` with the check name and its numbers.
- Done when: the 3 TODO lines "M1-CPU-01b1a:" pass (section 152: cpuThink on >= 95% of updates and before the physics loop, `c.cpu` and no `c.cpuMem` in all 6 runs, shield dummy shields 120+ of 600 frames; 10+ shield drops, 0 straight to idle; simStep has no `p2.` writes / `startAttack(p2` / `cpuThink(p2`); the checks "M1-CPU-01b1 guard" (16/16 ledge options, 3+ kinds), "M1-CPU-01: with cpuSlot = 0 ..." (10+ attacks), "R634-1", "M1-HUD-04b", sections 123, 137, 146, 147, 153 still pass; G1, G2.

### 2. M1-CPU-01b1b: ledge options, hold / grabbed, recovery drift and give-up by input (ROADMAP M1-CPU-01 part 2b, stage 1b)
- Lane: Benjamin | After: M1-CPU-01b1a
- Why: section 152 at 5f44953: TODO "M1-CPU-01b1b:" x2 fail: outside the neutral / recovery branches cpuThink still changes `t.grabInfo` (36x: the grabbed mash writes the grabber's timer), `c.action` (the hold branch calls `startAction(c, 'throw'`) and `c.giveUp`; `ledgeOptions` picks the CPU's ledge option from `Math.random` in its `else if (isCpu(p))` branch with `p.cpuLedgeWait` set in `simStep`.
- Change (6 blocks; blocks 1-4 and 6 in `view/index-09.txt`, block 5 in `view/index-07.txt`). Uses `M`, `inp` and `cpuStick` from item 1.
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
  5. `ledgeOptions` loses its CPU branch (`view/index-07.txt`). SEARCH (3 lines):
     ```
       else if (isCpu(p)) {
         if (p.ledgeT >= p.cpuLedgeWait) opt = ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];
       } else if (p.ledgeT >= 6) {
     ```
     REPLACE (1 line): `  else if (p.ledgeT >= 6) {`
  6. SEARCH `        p.cpuLedgeWait = 10 + Math.floor(Math.random() * 30);` (in `simStep`'s ledge-grab code) -> REPLACE with nothing (delete the line; or include the next line `        p.intangible = LEDGE_INV;   // Melee: 7-frame catch + 30 frames on every grab` in both SEARCH and REPLACE).
- Pitfall: (a) getup is the stick toward the stage: `-ledgeSide(c)` (ledgeSide is the side of the stage the ledge is on); (b) the roll needs both `inp.shield` and `inp.shieldPressed`; (c) no `players[a.by]` / `grabInfo` left in cpuThink; (d) the ledge branch must come before the action branch and after the recovery branch (the recovery condition already excludes `c.ledge`); (e) if the guard "M1-CPU-01b1 guard" drops below 16/16 or below 3 option kinds, report its JSON with `SKIPPED M1-CPU-01b1b`.
- Done when: the 2 TODO lines "M1-CPU-01b1b:" pass (no `s1`-class change in 500+ calls; `ledgeOptions` without `isCpu(`, `simStep` without `cpuLedgeWait`); the 3 "M1-CPU-01b1a:" lines still pass; "M1-CPU-01b1 guard", section 51 (Hard CPU recovers 100+/108), the KO table (section 19), sections 123, 137, 146, 147; G1, G2.

### 3. M1-CPU-01b2: the neutral branch by input; CPU take-offs through jumpsquat (ROADMAP M1-CPU-01 part 2b, stage 2)
- Lane: Benjamin | After: M1-CPU-01b1b
- Why: section 152 at 5f44953: TODO "M1-CPU-01b2:" fails: in the neutral branch cpuThink writes `c.vx` 3278x, `c.facing` 103x, `c.shielding` 92x, `c.vy` 12x and starts attacks / actions directly (178 / 44); 21 of 21 CPU take-offs skip jumpsquat.
- Change (5 blocks, all in the neutral branch of `cpuThink`, `view/index-09.txt`; same conditions and dice unless stated):
  1. SEARCH `    if (c.onGround) c.facing = dir;` -> REPLACE `    if (M.jumpHold > 0) { M.jumpHold--; inp.jump = true; }` (held jump = full hop).
  2. Movement by stick. SEARCH (9 lines):
     ```
         if (ad > 190 || offstageThreat || recovering || deepOff) {
           c.vx = dir * c.s.dash * 0.95 * (offstageThreat || recovering || deepOff ? 1.05 : 1); // M1-CPU-02 edgeguard *1.05
         } else if (ad > 70) {   // close in to attack range (was 130: the CPU parked at ~120 units and never attacked)
           c.vx = dir * c.s.walk * 1.1;
         } else if (ad < 55) {
           c.vx = -dir * c.s.walk * 0.85;
         } else {
           c.vx *= 0.65;
         }
     ```
     REPLACE (3 lines): `    if (ad > 190 || offstageThreat || recovering || deepOff) cpuStick(inp, dir, 0);` / `    else if (ad > 70) cpuStick(inp, dir * 0.5, 0);   // walk (below STICK.smash: no dash; below 0.8: teeters at edges)` / `    else if (c.onGround && c.facing !== dir) cpuStick(inp, dir * 0.5, 0);   // turn toward the target`. The back-pedal goes; neutral stick = ground friction.
  3. Jump by button. SEARCH `      c.vy = Math.random() < 0.55 ? c.s.short : c.s.full;` -> REPLACE `      const full = Math.random() >= 0.55; inp.jump = inp.jumpPressed = true; M.jumpHold = full ? c.s.jumpsquat + 2 : 0;`
  4. Grab, out of shield, smash. SEARCH (4 lines):
     ```
         if (c.onGround && ad < 75 && (t.shielding || (view && view.shielding) || (view && view.attackType && view.attackType.includes('special'))) && Math.random() < cpuLv().grab * 1.7) { c.facing = dir; startAction(c, 'grab'); }
         else if (c.shielding && Math.random() < 0.03) startAction(c, Math.random() < 0.5 ? 'spotdodge' : 'roll', { dir: Math.random() < 0.5 ? -1 : 1 });
         else if (c.onGround && ad < 75 && Math.random() < 0.006) startAttack(c, ['fsmash', 'usmash', 'dsmash'][Math.floor(Math.random() * 3)], false, 1 + Math.random() * CHARGE_BONUS);
         if (c.action) { /* started an action this frame */ }
     ```
     REPLACE: line 1 keeps its condition, body `{ inp.grabPressed = true; }`; line 2 keeps `else if (c.shielding && Math.random() < 0.03)`, body `{ inp.shield = true; if (Math.random() < 0.5) { cpuStick(inp, 0, 1); inp.downEdge = true; } else { const d = Math.random() < 0.5 ? -1 : 1; cpuStick(inp, d, 0); inp.sideEdge = d; } }` (spot dodge / roll out of shield); line 3 condition gains `!c.shielding &&` after `ad < 75 &&`, body `{ const k = Math.floor(Math.random() * 3); inp.cstick = k === 0 ? { x: dir, y: 0 } : k === 1 ? { x: 0, y: -1 } : { x: 0, y: 1 }; }` (uncharged C-stick smash); line 4 becomes `    if (inp.grabPressed || inp.cstick || inp.sideEdge || inp.downEdge) { /* pressed an option this frame */ }`.
  5. Normals by stick + A. SEARCH `      startAttack(c, atk);` -> REPLACE (4 lines): `      if (atk === 'ftilt' || atk === 'fair') cpuStick(inp, c.facing * 0.5, 0);` / `      else if (atk === 'uair') cpuStick(inp, 0, -0.5);` / `      else cpuStick(inp, 0, 0);   // jab / nair` / `      inp.attackPressed = true;` (attackHeld stays false = light attack; `chooseAttack` picks ftilt / fair / uair / jab / nair from the stick).
- Pitfall: (a) no `c.facing =`, `c.vx`, `c.vy`, `startAttack(`, `startAction(` may remain in the neutral branch; (b) without `M.jumpHold` every hop is short (`squatHeld` is read while `jumpsquat <= s.jumpsquat`); (c) the C-stick smash must not fire while shielding (C-stick out of shield = roll / spot dodge); (d) the shield lines from item 1 (`M.shield = ...`, `if (M.shield && c.onGround) inp.shield = true;`) stay last in the branch; (e) if `noSquat` stays above 0, quote `noSquatAt` from the TODO output instead of special-casing; if section 26b (10+ attacks at every level) or the KO table fails, submit `SKIPPED M1-CPU-01b2` with the numbers.
- Done when: the TODO line "M1-CPU-01b2:" passes (no `neu`-class change in 1000+ calls; 10+ take-offs, 0 without jumpsquat); items 1-2's TODO lines still pass; sections 19, 26b, 51, 123, 137; G1, G2.

### 4. M0-LEDGE-02a: Melee ledge getup / roll / attack frame data (ROADMAP M0-LEDGE-02, part a)
- Lane: Harper | After: none (edit sites: the 3 ledge rows of `ACTIONS`, `isIntangible`, the `startAction(p, type, ...` line of `ledgeOptions`, the ledge-attack hit lines in `stepAction`, the `swinging` line in `updateTrail`, the `ledgeattack` pose. Items 1-3 edit only `cpuThink`, `onLand`, the `isCpu` branch of `ledgeOptions` and `simStep`; item 5 edits other lines (the `ceiltech` row, the `opt === 'jump'` line, a new `case` above the ledge case, a new pose `case` above `ledgegetup`). Tests: section 159 lines "M0-LEDGE-02a:" only.)
- Why: section 159 at 3520e42 (the player hangs 40 frames, then picks the option): getup / roll / attack last 30 / 40 / 40 frames at 50% and 50 / 60 / 60 at 120% (`LEDGE_SLOW_EXTRA` 20), intangible 1-26 / 1-32 / 1-22 at both percents; the attack hits on action frame 24 (50%) and 44 (120%) with bkb 30 / kbg 50 / angle 30, so its launch grows with the victim's percent (6.6 at 0%, 14.9 at 150%). Melee (Fox, SmashWiki "Edge getups (fast / slow)", "Edge attack (fast / slow)"): below 100% getup 34 frames (intangible 1-30), roll 49 (1-34), attack 54 (1-21, hits 25-34); at 100%+ getup 59 (1-55), roll 79 (1-62), attack 69 (1-53, hits 57-59); attack 8%, BKB 0, KBG 100, set knockback 90, angle 361. Every fighter uses these values for now (GDD deviation row, `estimate`).
- Change (6 SEARCH/REPLACE blocks; blocks 1-4 in `view/index-07.txt`, block 5 in `view/index-03.txt`, block 6 in `view/index-04.txt`; every SEARCH text occurs once in index.html):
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
- Pitfall: (a) the window field is `hitWin`, never `hit`: `a.hit` is the existing "already hit" flag, and reusing the name makes the attack never connect; (b) `setKB: 90` goes in the options object (7th argument) with bkb 0 and kbg 100; angle 361 is the number 361; (c) leave `LEDGE_SLOW_EXTRA` declared (unused is fine) and don't touch the `opt === 'jump'` line or the `isCpu` branch (items 5 and 2 edit those); (d) the pose test (section 76) starts `ledgeattack` without `hitWin`, so blocks 5-6 need the `[25, 34]` fallback.
- Done when: the 3 TODO lines "M0-LEDGE-02a:" pass (section 159: durations 34 / 49 / 54 at 50% and 59 / 79 / 69 at 120%, each ending on the stage; intangible exactly 1-30 / 1-34 / 1-21 and 1-55 / 1-62 / 1-53; first hit on action frame 25 at 50% and 57 at 120%, 8% each, the same launch speed against a 0% and a 150% Stick within 1%); sections 11, 38, 39 (the kick drawn on the hit frame, 120% swing from frame 40+, 50% from 21-22), 76 still pass; G1, G2, G5.

### 5. M0-LEDGE-02b: Melee ledge jump (ROADMAP M0-LEDGE-02, part b)
- Lane: Lucas | After: none (edit sites: a new `ACTIONS` row after `ceiltech`, the `opt === 'jump'` line of `ledgeOptions`, a new `case 'ledgejump'` in `stepAction` above the ledge case, a new pose `case` above `ledgegetup`; none of these lines is touched by items 1-4. Tests: section 159 line "M0-LEDGE-02b:" only.)
- Why: section 159 at 3520e42: the ledge jump is instant (`p.vy = -15` on the press frame: vy -14.3 after the first update, no intangibility at all once the 37-frame grab intangibility is over). Melee (Fox): intangible on frames 1-14 while climbing, airborne on frame 15; at 100%+ intangible 1-19 (airborne frame 20 is our estimate, logged in the GDD deviation table).
- Change (4 SEARCH/REPLACE blocks; blocks 1-3 in `view/index-07.txt`, block 4 in `view/index-04.txt`):
  1. SEARCH `  ceiltech:    { dur: 18, inv: [0, 14] },` -> REPLACE: that line unchanged, then the new line
     `  ledgejump:   { dur: 15, inv: [1, 19] },             // ledge jump climb (Melee: intangible 1-14, airborne frame 15; 100%+: dur 20)`
  2. SEARCH `  if (opt === 'jump') { p.vy = -15; p.jumps = p.s.airJumps; p.facing = toward; }` -> REPLACE
     `  if (opt === 'jump') { startAction(p, 'ledgejump', { side, x0: p.x, y0: p.y, dur: p.hp >= 100 ? 20 : 15 }); p.facing = toward; }`
  3. New case in `stepAction`. SEARCH `    case 'ledgegetup': case 'ledgeroll': case 'ledgeattack': {` -> REPLACE: these 7 new lines, then that line unchanged:
     ```
         case 'ledgejump': {
           if (a.y0 == null) { a.x0 = p.x; a.y0 = p.y; }
           p.x = a.x0; p.y = a.y0 + (main.y - 50 - a.y0) * Math.min(1, a.t / a.dur);
           p.vx = 0; p.vy = 0; p.onGround = false; skipPhysics = true;
           if (a.t >= a.dur) { p.vy = -15; p.jumps = p.s.airJumps; if (a.side) p.facing = -a.side; }
           break;
         }
     ```
     (`main` is already defined at the top of `stepAction`. The generic end-of-action code below the switch clears the action on frame 15 / 20, so the player is airborne with vy -15 from then on and keeps its air jump, as today.)
  4. Pose (`view/index-04.txt`). SEARCH `    case 'ledgegetup': return {` -> REPLACE: the new line
     `    case 'ledgejump': return { arms: A(170, 10, 150, 20), fk: [60, 100, 10, 30], drop: 0, tilt: -6 };`
     then `    case 'ledgegetup': return {` unchanged (only that prefix is in the SEARCH; the rest of the `ledgegetup` line stays as it is).
- Pitfall: (a) the slow duration is 20 frames, chosen in `ledgeOptions` by `p.hp >= 100` (no `slow` row here: `inv: [1, 19]` covers both, the fast action ends on frame 15); (b) set `vy` only on the last frame (`a.t >= a.dur`): before it `vy` stays 0 and `skipPhysics` true, or the climb turns into a launch; (c) the `a.y0 == null` fallback is needed because the pose test starts `ledgejump` without `x0` / `y0`; (d) a ledge grab is impossible during the climb because `canGrab` requires no action: don't add a `noLedgeT`; (e) if the pose test (section 76) reports `ledgejump` sharing a pose, change only the numbers of the new pose line and say so in the CHANGELOG bullet.
- Done when: the TODO line "M0-LEDGE-02b:" passes (section 159: action `ledgejump` of 15 frames at 50% and 20 at 120%, intangible exactly on frames 1-14 / 1-19, no upward velocity before frame 15 / 20, then no action and vy <= -10, above the stage top within 30 frames); section 11 "Up = ledge jump", "M1-CPU-01b1 guard" (16/16, 3+ kinds), section 51, 76 still pass; G1, G2, G5.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1.-68. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
69. [READY] M1-CPU-01b3 (After: M1-CPU-01b2, Lane Benjamin): the recovery by input; cpuThink pure. TODO lines "M1-CPU-01b3:" x2 (section 152). Spec (4 blocks, `view/index-09.txt`, recovery branch of `cpuThink`; SEARCH texts quoted from 5f44953, unchanged by items 1-3 except where noted):
    1. SEARCH `    if (!c.helpless && c.attackFrame === 0) {` -> REPLACE 2 lines: `    if (M.holdB > 0 && c.pending) { M.holdB--; inp.specialHeld = true; cpuStick(inp, toStage, -1); }` / `    if (!c.helpless && c.attackFrame === 0 && !c.pending) {`.
    2. SEARCH `      if (c.vy > 0 && c.jumps > 0 && c.y > stage.y - 140) { c.vy = c.s.dj; c.jumps--; c.fastFalling = false; }` -> same condition, body `{ inp.jump = inp.jumpPressed = true; }` (controlPlayer's double jump).
    3. SEARCH `        wallJump(c);` -> `        inp.jump = inp.jumpPressed = true;` (controlPlayer's wall-jump branch needs `!p.onGround && p.s.wallJump && p.wallT > 0 && !p.wallJumped && !p.helpless && p.hitstun <= 0 && !attacking && !p.pending`; the CPU condition above it already checks `c.wallT > 0`).
    4. SEARCH `        else { c.facing = toStage; startAttack(c, 'uspecial', c.y > stage.y + 60); }` -> `        else { const deep = c.y > stage.y + 60; cpuStick(inp, toStage, -1); inp.specialPressed = true; inp.specialHeld = deep; M.holdB = deep ? HEAVY_HOLD : 0; }` (stick up = `chooseAttack` picks `uspecial`; light resolves on the press frame, heavy after `HEAVY_HOLD` (8) held frames).
    Pitfall: the heavy up-B now fires 8 frames after the decision. If section 51 drops below 100/108, "Item 1: Hard CPU against a wall ... kicks" below 6/8, "M0-HIT-09d" below 2/2 or a KO-table cell leaves its band, submit `SKIPPED M1-CPU-01b3` with the numbers; no CPU-only shortcut. Done when: both "M1-CPU-01b3:" lines pass (no change of any class over the 6 runs with 20+ recovery calls; no `startAttack( startAction( wallJump( .vx = .vy = .facing = .shielding = grabInfo .jumps-- players[1] p2` in cpuThink); sections 19, 51, 52, 123, 137, 146, 147; G1, G2.
70. Next (not yet specified): M1-CPU-01 part 2c (CPU tech / wall tech by input, target choice for 4 players), M1-CPU-02 reaction time (`reactFrames` by level; the delayed-view code from the 12-06 batch now lives in `c.cpu.delay`), M1-ENG-02 part 2 (movement family authoritative), M1-ATK-10 trades (blocked on clank data), M1-INP-02 part 3, M1-HUD-04 input display, M1-MOV-09 moonwalk.
71. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
72. M0-LEDGE-02: assigned this pass as items 4-5. After it is verified, the 8 ledge options join the golden frame-data table (its done-when). Owner decision 27 (2026-12-09): items marked "Melee frame data not found" are no longer blocked; each is researched again, else specified with a logged estimate.
75. M0-INPUT-01 input latency audit (reviewer-side measurement in tools/browser-check.js; owner decision 23's Playwright condition is met in this session). Not an implementer item; planned for a later review.
73. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
74. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).

## Rules for the implementer
- Read edits/README.md and DEV_RULES.md ("Mobile path", "Lanes") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
