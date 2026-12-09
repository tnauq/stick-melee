# Stick Melee Review
Reviewed commit: 5ebfdc2465f28482ecf3e30771a2e9448761bb92   Review time: 2026-12-09T17:50:41-06:00
Health: OK (index.html 3070 lines; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 634/634 (node tests/sim.js); TODO 0/10 at 5ebfdc2 (every TODO line of items 1-4 and the [READY] backlog fails as expected). With the rejected `M1-HIT-08` file applied to a scratch copy (for verification only): 634/634 and the 3 "M1-HIT-08:" TODO lines pass.
Roadmap: M0 48/49, M1 73/128, M2 0/66, M3 0/63, M4 0/34, M5 1/17, P 0/10 (DONE or DROPPED; M1-MOV-03 DONE this run)
DEV_RULES violations since last review (34e4c68; 7 commits): none. `d4aa3ee`, `c0d17c6` (tnauq) only create edit files (mobile path); `56a0ac8`, `41816c1` are apply-edits commits whose index.html diffs match their specs block for block (index.html 3081 -> 3068 -> 3070 lines, never below 90%); `7034a1f`, `b6869a1`, `5ebfdc2` are bookkeeping (view/, edits/done, edits/rejected). tests/, tools/, GDD.md, DEV_RULES.md, REVIEW.md, ROADMAP.md (311177 bytes, unchanged), .github/ untouched. Minor: the `56a0ac8` message says cpuThink "writes only input"; the neutral and recovery branches still write the body (by design until items 1-2 and M1-CPU-01b3).

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. M1-CPU-01b1a2 | VERIFIED (`56a0ac8`) | All 3 TODO lines pass at HEAD: cpuThink on 10620/10800 updates, called before the physics loop (source offset 1597 < 1822), `c.cpu` in 6/6 runs, no `c.cpuMem`; shield dummy shields 195/600 frames; 33 CPU shield drops, 0 straight to idle; simStep has no `p2.` writes. Promoted to check(). |
| 2. M1-CPU-01b1b | NOT ATTEMPTED (waited for item 1) | TODO lines still fail at 5ebfdc2 (`changedS1` c.action 3, t.grabInfo 32, c.giveUp 1; `ledgeOptions` has `isCpu(`; simStep sets `cpuLedgeWait`). Re-assigned unchanged as item 1, now `After: none`. |
| 3. M1-MOV-03b | VERIFIED (`41816c1`) | Both TODO lines pass: Left Alt + D walks at ratio 0.667 for Stick / Brick / Zip, no dash / run, also after a D double tap; Alt + W stays grounded with `input.up` true; `BIND_ACTIONS` ends with `mod`, defaults AltLeft / AltLeft / AltRight, `STICK.kbHalf` 0.5, `#c-mod` reads `mod: AltLeft`. Section 83 (no literal thresholds) passes. Promoted to check(); ROADMAP M1-MOV-03 DONE. |
| 4. M1-HIT-08 | FAILED (rejected; the cause was 2 reviewer tests, not your file) | `edits/M1-HIT-08.md` matched the spec exactly (7 blocks). Rejected by the old check "M1-EDGE-01: a second double KO during sudden death ..." (section 105): the test teleported both players past the blast zone 5 frames after the first double KO, while they were still on the respawn platform (no blast-zone check there, as specified). Fixed: the test ends the platform first (`offPlatform`). Your TODO line 2 would also have failed on a reviewer error (`atkOff.atk` null: an A press opens `p.pending` first, as for any airborne player); fixed to accept `pending.kind === 'A'`. With your file applied to a scratch copy: 634/634 and 3/3 "M1-HIT-08:" TODO lines pass (y0 -160, 299 frames frozen, invincible 120, CPU leaves at 19, W jumps with vy -14.28 using 1 jump, A opens an aerial, hit = 0 damage + attacker hitlag 6). Re-assigned as item 3: resubmit the SAME blocks under a new name. |
| Play-test | OK | 634 checks incl. the 5000-frame fuzz, RDAD-2, R634-3, the KO table (section 19), section 51, training / 2P / gamepad fuzzes at HEAD. No stuck state, NaN or drift. New finding (now item 4): the aerial late autocancel (`attacks[m].autocancel`) never applies; every aerial landing gets full lag. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-01b1b, M1-CPU-01b2; Harper = M1-HIT-08; Lucas = M1-ATK-04. Items 1, 3 and 4 have `After: none` and may be drafted and submitted in parallel; item 2 only after item 1 is applied. Grok (coordinator) creates every edits/ file, one at a time.
Base: 5ebfdc2. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19 and section 51, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes), G5 (pose distinctness, section 76). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at 5ebfdc2 and occurs there once (checked with `grep -cF`), except item 2's, which are checked as they stand at 5ebfdc2 and are untouched by item 1. Copy it from this file or from the named chunk, keep the leading spaces, and never shorten it. No two items share a SEARCH line (checked with grep).
If a fuzz check (RDAD-2, R634-3, the 5000-frame fuzz) fails on an invariant your item does not touch, submit `ITEM: SKIPPED <ID>` with the check's JSON instead of adding unrelated fixes: the reviewer traces it.
Background for items 1-2 (ROADMAP M1-CPU-01 part 2b): since `56a0ac8` `cpuThink(c, t)` runs in the input phase and `controlPlayer(c, c.input)` acts on its input, but the neutral and recovery branches still write the body directly (`c.vx`, `c.vy`, `c.facing`, `startAttack`, `startAction`, `wallJump`) and the action branch writes the grabber's `grabInfo.timer` / `startAction(c, 'throw'`. So the CPU jumps with no jumpsquat. Goal: `cpuThink` only writes `c.input` (a fresh object every call) and its own memory `c.cpu` (`M`).

### 1. M1-CPU-01b1b: ledge options, hold / grabbed, recovery drift and give-up by input (ROADMAP M1-CPU-01 part 2b, stage 1b)
- Lane: Benjamin | After: none (M1-CPU-01b1a2, which it builds on, is DONE `56a0ac8`)
- History: not attempted yet (it waited for M1-CPU-01b1a2, now applied as `56a0ac8`). Every SEARCH text below re-checked at HEAD 5ebfdc2 with `grep -cF` / a multi-line count: each occurs once. Today the recovering CPU drifts twice per frame (cpuThink's direct `c.vx` lines + controlPlayer's stick drift); block 2 removes the first.
- Why: section 152 at 5ebfdc2: TODO "M1-CPU-01b1b:" x2 fail: outside the neutral / recovery branches cpuThink still changes `t.grabInfo` (32x: the grabbed mash writes the grabber's timer), `c.action` (3x: the hold branch calls `startAction(c, 'throw'`) and `c.giveUp`; `ledgeOptions` picks the CPU's ledge option from `Math.random` in its `else if (isCpu(p))` branch with `p.cpuLedgeWait` set in `simStep`.
- Change (6 blocks; blocks 1-4 and 6 in `view/index-09.txt`, block 5 in `view/index-08.txt` (`ledgeOptions` moved there at e1474ae)). Uses `M`, `inp` and `cpuStick` (from M1-CPU-01b1a1, `c3278bf`) and M1-CPU-01b1a2 (`56a0ac8`).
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
- Done when: the 2 TODO lines "M1-CPU-01b1b:" pass (no `s1`-class change in 500+ calls; `ledgeOptions` without `isCpu(`, `simStep` without `cpuLedgeWait`); the checks "M1-CPU-01b1a1:" and "M1-CPU-01b1a2:" (now check() lines) still pass; "M1-CPU-01b1 guard", section 51 (Hard CPU recovers 100+/108), the KO table (section 19), sections 123, 137, 146, 147; G1, G2.

### 2. M1-CPU-01b2: the neutral branch by input; CPU take-offs through jumpsquat (ROADMAP M1-CPU-01 part 2b, stage 2)
- Lane: Benjamin | After: M1-CPU-01b1b (item 1). Edit sites: the neutral branch of `cpuThink` only (`view/index-09.txt`); item 1 edits other lines of cpuThink (no shared SEARCH line, checked).
- Why: section 152 at 5ebfdc2: TODO "M1-CPU-01b2:" fails: in the neutral branch cpuThink writes `c.vx` 2907x, `c.facing` 31x, `c.vy` 5x and starts attacks / actions directly (`c.attackType` 145x, `c.action` 36x); 5 of 16 CPU take-offs skip jumpsquat (the other 11 go through `controlPlayer` since `56a0ac8`). Every SEARCH text below re-checked at 5ebfdc2: each occurs once.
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
- Pitfall: (a) no `c.facing =`, `c.vx`, `c.vy`, `startAttack(`, `startAction(` may remain in the neutral branch; (b) without `M.jumpHold` every hop is short (`squatHeld` is read while `jumpsquat <= s.jumpsquat`); (c) the C-stick smash must not fire while shielding (C-stick out of shield = roll / spot dodge); (d) the shield lines from M1-CPU-01b1a2 (`M.shield = ...`, `if (M.shield && c.onGround) inp.shield = true;`) stay last in the branch; (e) if `noSquat` stays above 0, quote `noSquatAt` from the TODO output instead of special-casing; if section 26b (10+ attacks at every level) or the KO table fails, submit `SKIPPED M1-CPU-01b2` with the numbers.
- Done when: the TODO line "M1-CPU-01b2:" passes (no `neu`-class change in 1000+ calls; 10+ take-offs, 0 without jumpsquat); the "M1-CPU-01b1a1:" / "M1-CPU-01b1a2:" checks and item 1's TODO lines still pass; sections 19, 26b, 51, 123, 137; G1, G2.

### 3. M1-HIT-08: respawn platform (ROADMAP M1-HIT-08)
- Lane: Harper | After: none. Edit sites: the first line of `controlPlayer` (`view/index-06.txt`), the `ledgejump` row of `ACTIONS` and the `walltech` case of `stepAction` (`view/index-07.txt`), the `runturn` case of `actionPose` and the `const col` line of `drawStick` (`view/index-04.txt`), the body of `respawn(p)` (`view/index-09.txt`, function `respawn` at line 2151, outside `cpuThink` / `simStep` / `ledgeOptions` which items 1-2 edit). Item 4 (M1-ATK-04) edits `heavyOf`, the `AIR_LANDING_LAG` line and one line of `onLand`: no SEARCH line is shared with items 1, 2 or 4 (checked with grep). Tests: section 166 only; sections 113 and 143 now end the platform themselves (helper `offPlatform`), so they pass before and after this item.
- History: `edits/M1-HIT-08.md` (submitted with c0d17c6, rejected 23:16) was CORRECT: it matched this spec block for block. It was rejected by the old check "M1-EDGE-01: a second double KO during sudden death ..." (section 105), which teleported both respawned players past the blast zone while they were still on the respawn platform, where (as specified) there is no blast-zone check. A second reviewer error would have failed your TODO line 2: an A press opens `p.pending` (the direction window) and starts the aerial a few frames later, as for any airborne player. Both tests are fixed: with your rejected file applied to a scratch copy, 634/634 checks pass and all 3 "M1-HIT-08:" TODO lines pass. Resubmit exactly the same 7 blocks under a NEW file name, e.g. `edits/M1-HIT-08-2.md` (copy the blocks of `edits/rejected/20261209-231645-M1-HIT-08.md`, not its `# REJECTED` trailer). Every SEARCH text re-checked at 5ebfdc2: each occurs once.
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
- Done when: the 3 TODO lines "M1-HIT-08:" pass (section 166: action `respawn` over the stage, feet 115-125 above it, frozen, invincible >= 118, not intangible, 298-301 frames with no input, platform rect drawn, 118-120 invincible frames left after the timeout; D leaves within 2 updates moving right, W jumps on the same update using one midair jump, A starts an aerial on the same update (`attackType` set or `pending.kind` "A"), a hit on the platform gives attacker hitlag and 0 damage; a CPU leaves after 19-22 frames with 118-120 invincible left); sections 105 (sudden death), 113 (M1-HIT-06), 143 (R854), 76 (poses), 19, 51 still pass; G1, G2, G5. G3 / G4: leaving uses the existing stick / buttons on every device (touch and pad included); no new input.

### 4. M1-ATK-04: autocancel windows on aerials (ROADMAP M1-ATK-04)
- Lane: Lucas | After: none. Edit sites: `heavyOf` (`view/index-02.txt`), the `AIR_LANDING_LAG` line and one line of `onLand` (`view/index-07.txt`). Items 1-2 edit `cpuThink` / `ledgeOptions` / `simStep` (index-08 / 09); item 3 edits `ACTIONS` (the `ledgejump` row), the `walltech` case of `stepAction`, `controlPlayer`, `respawn`, `drawStick`, `actionPose`: none of these lines (checked with grep). Tests: section 167 only.
- Why: Melee aerials autocancel: landing in the first frames of an aerial or after its late autocancel frame gives only the normal 4-frame landing, not the aerial's landing lag (SmashWiki "Mario (SSBM)/Forward aerial": autocancel 1-2 and 43+; "Up aerial": 1 and 16+). Ours (section 167 at 5ebfdc2): EVERY landing during an aerial gets the full lag: Stick nair landing with `attackFrame` 2, 3, 7 or 8 = 14 frames, fair 22, bair 20, uair 18, dair 26 (heavy +6). The late value `attacks[m].autocancel` (nair 8, fair 10, bair 12, dair 12, uair 10) exists but is dead code: `updateLegs` checks it after `onLand` has already started the aerial `landing` (and `startAction` cleared `attackType`). No source gives our fighters' early windows: estimate (owner decision 27, GDD deviation row "Autocancel (aerials)"): `AC_EARLY` nair / fair / bair / uair 2, dair 3.
- How the frame count works (read this): `onLand(p, was)` runs in the physics step AFTER `p.attackFrame++`. An aerial started on an update has `attackFrame` 1; if it lands on the next update, `onLand` sees 2. So "`p.attackFrame <= AC_EARLY[type]`" = landing during the first 1 (dair: 2) frames of the aerial, like Melee's 1-2.
- Change (3 SEARCH/REPLACE blocks):
  1. `view/index-07.txt`. SEARCH (1 line):
     `const AIR_LANDING_LAG = { nair: 14, fair: 22, bair: 20, dair: 26, uair: 18, nspecial: 12, sspecial: 12, dspecial: 16 };`
     REPLACE: that line unchanged, then the new line
     `const AC_EARLY = { nair: 2, fair: 2, bair: 2, uair: 2, dair: 3 };   // M1-ATK-04: early autocancel, landing with attackFrame <= this (estimate; Melee Mario fair 1-2, uair 1)`
  2. `heavyOf` (`view/index-02.txt`). SEARCH (1 line, 4 leading spaces):
     `    selfVel: a.selfVel && a.selfVel * 1.35, rise: a.rise && a.rise * 1.25, stomp: a.stomp && a.stomp * 1.2`
     REPLACE: the same line with `, autocancel: a.autocancel && a.autocancel + 7` appended at its end (a heavy aerial is 3 + 4 = 7 frames longer, so its late window starts 7 frames later).
  3. `onLand` (`view/index-07.txt`). SEARCH (1 line, 4 leading spaces):
     `    let lag = (atkData(p).landingLag !== undefined ? atkData(p).landingLag : AIR_LANDING_LAG[p.attackType]) + (p.heavy ? 6 : 0);`
     REPLACE (3 lines):
     ```js
         const acEarly = AC_EARLY[p.attackType], acLate = atkData(p).autocancel;   // M1-ATK-04: autocancel windows (aerials only)
         if (acEarly && (p.attackFrame <= acEarly || (acLate && p.attackFrame >= acLate))) { startAction(p, 'landing', { dur: 4 }); emit('sfx', 'land'); return; }
         let lag = (atkData(p).landingLag !== undefined ? atkData(p).landingLag : AIR_LANDING_LAG[p.attackType]) + (p.heavy ? 6 : 0);
     ```
- Pitfall: (a) the check must sit INSIDE the `if (p.attackFrame > 0 && p.attackAir && AIR_LANDING_LAG[p.attackType] !== undefined) {` block, before `let lag`, and must read `p.attackType` / `atkData(p)` BEFORE `startAction` (startAction clears `attackType`, `attackFrame` and `heavy`); (b) only the 5 aerials have `AC_EARLY`: specials (`nspecial`, `sspecial`, Brick's `dspecial` stomp with its own `autocancel: 14`) must keep their landing lag and the stomp shockwave: the `acEarly &&` guard does that (guard check "M1-ATK-04 guard"); (c) don't touch the old dead check in `updateLegs` (harmless; removing it is not part of this item); (d) don't count an autocancelled landing as an L-cancel attempt (return before the `training.lc.total++` line, as the snippet does); (e) the golden frame-data table (section 75) must not change: its landing probe lands on `attackFrame` 7, outside every window (measured); if section 75 fails, submit `ITEM: SKIPPED M1-ATK-04` with its output.
- Done when: the 2 TODO lines "M1-ATK-04:" pass (section 167: for Stick / Brick / Zip and all 5 aerials, landing at attackFrame = AC_EARLY -> 4 frames, AC_EARLY + 1 and autocancel - 1 -> the aerial's lag, autocancel -> 4; heavy: AC_EARLY -> 4, autocancel + 6 -> heavy lag, autocancel + 7 -> 4; `AC_EARLY` exactly as above); the check "M1-ATK-04 guard" (Brick dspecial landing on frame 15 = 16 frames) and section 75 (golden frame data), the L-cancel checks, the KO table (section 19) still pass; G1, G2. G3 / G4 / G5: no new input or state.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1.-70. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
71. [READY] M1-CPU-01b3 (After: M1-CPU-01b2, Lane Benjamin): the recovery by input; cpuThink pure. TODO lines "M1-CPU-01b3:" x2 (section 152). Spec (review 3520e42, 4 blocks in the recovery branch of `cpuThink`): block 1 `M.holdB` held up-B + `!c.pending` guard; block 2 double jump by `inp.jump = inp.jumpPressed = true`; block 3 `wallJump(c);` -> jump press; block 4 up-B by stick up + `inp.specialPressed`, `M.holdB = deep ? HEAVY_HOLD : 0`. Quoted in full, with SEARCH texts re-checked, when assigned (after item 2 is applied).
72. M1-ATK-03 JC up-smash / JC grab routes: the code exists (`controlPlayer`: `jcGrab` and the "Cancels jumpsquat" attack line); a reviewer-side test per route is planned, then M1-ATK-03 can be marked DONE without implementer work.
73. Next independent candidates for the Harper / Lucas lanes: M1-EDGE-18 respawn on an occupied platform (after M1-HIT-08), M1-DEF-06 tech chase / auto getup (the CPU gives no knockdown input until M1-CPU-01b; spec must say how a CPU leaves knockdown), M1-HIT-05 reverse hit (dsmash back circle 'away'), M1-MOV-05 squat / crouch / standup states.
74. Next (not yet specified): M1-MOV-11b (per-row table: crouch-to-jump, turnaround rows after M1-MOV-02 / 04), M1-CPU-01 part 2c (CPU tech / wall tech by input, 4-player target choice), M1-CPU-02 reaction time, M1-MOV-02 run brake per fighter (Melee per-character RunBrake / TurnRun lengths not found; estimate table per owner decision 27).
75. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
76. Analog dash threshold: a touch / pad stick ramped slowly past 0.6 starts a run (section 161 probe at e1474ae). In Melee a dash needs a fast flick; a slow tilt to full is a walk. Candidate finding for M0-INPUT-02; not yet specified.
77. M0-INPUT-01 input latency audit (reviewer-side measurement in tools/browser-check.js; Chromium + Playwright available). Not an implementer item.
78. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
79. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).
80. M1-HIT-08 note: its CPU leave rule lives in `stepAction` (`isCpu(p) && a.t >= 20`) until M1-CPU-01b3 makes the CPU act by input; move it into `cpuThink` then (a stick tilt from the action branch).
81. Golden frame data (section 75): `tests/framedata.json` still holds the pre-M0-HIT-09 damage / knockback values, covered by `FRAMEDATA_EXPECTED`; regenerate it (UPDATE_FRAMEDATA=1) in a review with no aerial item pending, so M1-ATK-04 is not masked.

## Rules for the implementer
- Read edits/README.md and DEV_RULES.md ("Mobile path", "Lanes") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
