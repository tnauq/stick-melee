# Stick Melee Review
Reviewed commit: 98cad2b   Review time: 2026-12-09T23:30:00-06:00   Run: verify
Needs spec run: M1-ATK-03 (Lucas) rejected: keyboard ArrowUp tap-jump vs the `groundA` up-tilt check, see item 4
Last spec run: eaef2d9
Health: OK (index.html 3083 lines; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 645/645 (node tests/sim.js; the 2 "M1-CPU-01b1b:" lines promoted); TODO 0/5 (items 2, 4 and the [READY] backlog fail as expected)
Roadmap: M0 48/49, M1 76/128, M2 0/66, M3 0/63, M4 0/34, M5 1/17, P 0/10
DEV_RULES violations since last review (b60f266): none. `457d2d1` only creates edits/M1-CPU-01b1b.md; `e293ec3` apply-edits (index.html 3083 -> 3083); `fec5272` edits; `641b050`, `98cad2b` state.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. M1-CPU-01b1b | VERIFIED (`e293ec3`) | Diff = the spec's 6 blocks exactly (M.giveUp x4, `cpuStick(inp, toStage, 0)` recovery drift, new ledge branch with `M.ledgeWait` (reset by the existing `if (!c.ledge) M.ledgeWait = -1`), hold/grabbed by stick / A press, `ledgeOptions` CPU branch and `cpuLedgeWait` removed). No test-only code. Both TODO lines pass (s1 calls 7104, changedS1 {}; ledgeIsCpu false, simLedgeWait false); guard 16/16 with 4 options (attack 6, roll 4, jump 4, getup 2); Item 2 Hard CPU recovers 108/108; FD 10/10. Promoted to check(); pass-order line dropped; ROADMAP M1-CPU-01 status notes b1b DONE e293ec3 (parent stays ASSIGNED: b2, b3 left). |
| 2. M1-CPU-01b2 | NOT ATTEMPTED (item 1 now done; unblocked) | TODO still fails at 98cad2b (neutral branch writes c.vx 2715x, c.attackFrame 166x ...; 9/20 take-offs skip jumpsquat). pass-order after-column set to `-`. |
| 3. M1-EDGE-18 | VERIFIED (`2e8b91c`) | Diff = the spec's 1 SEARCH/REPLACE block exactly (`RESPAWN_POINTS` const + 5-line `respawn(p)` head). No test-only code. TODO "M1-EDGE-18:" passes (occ a 70, b -25, bAct respawn; pts [-70,70,-25,25]); guard (plain -70/70, living 70, sudden death -70/70) and section 166 pass. Promoted to check(); ROADMAP DONE 2e8b91c. |
| 4. M1-ATK-04 | VERIFIED (`6a2f6d9`) | Diff = the 3 spec blocks exactly (`AC_EARLY` line, `heavyOf` `autocancel + 7`, the 2-line check before `let lag` in `onLand`, returning before `training.lc.total++`). No test-only code. Both "M1-ATK-04:" TODO lines pass (Stick nair early 4 / afterEarly 14 / beforeLate 14 / late 4; heavy late 4 at autocancel + 7); guard (Brick dspecial 16), section 75 and section 147 pass. Promoted to check(); ROADMAP DONE 6a2f6d9. |
| 4. M1-ATK-03 | REJECTED (`edits/rejected/20261210-041348-M1-ATK-03.md`), Needs spec run | Implementer copied the 3 blocks exactly. With them applied: 642/643, both "M1-ATK-03:" TODO lines pass, but `Ground A tap ArrowUp (direction first) = utilt` gets `usmash` (ArrowUp held 1 frame = tap-jump jumpsquat, then J sets `jcUp`). This is the collision pitfall (e) foresaw (should have been `ITEM: SKIPPED`). Design choice for the spec run: keep keyboard ArrowUp-then-J = utilt (e.g. restrict `jcUp` to a run / jump key, or require jumpsquat started by the jump button) or change the `groundA` table expectation. Not changed by the verify run. |
| Draft M1-EDGE-18 | REVIEWED -> item 3 | Harper's anchor is right, but the draft's points [-90, -40, 40, 90] would move every normal respawn (P1 -70 -> -90) and its "first free point" rule ignores the slot; with 2 players `p.id === 0 ? -70 : 70` already never collides, so its "Done when" passed before any change. Rewritten: slot `p.id % 4` first, keep -70 / +70, tests that force the collision (section 169). |
| Play-test / seams | OK | 642 checks incl. the 5000-frame fuzz, RDAD-2, R634-3, KO table (section 19), section 51, the 36-match CPU stuck detector. Diff 5ebfdc2..eaef2d9 read as one change (M1-HIT-08, M1-MOV-03b, M1-CPU-01b1a2, M1-ATK-04): no shared state between lanes; the only coupling is the CPU respawn leave rule in `stepAction` (backlog 80). New finding (item 4): jump then up + A during jumpsquat out of a run gives a dash attack (Stick / Zip) or a jab (Brick), and C-stick up during jumpsquat is dropped (plain jump): no JC up-smash route (section 168). |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-01b2 (M1-CPU-01b1b VERIFIED e293ec3); Lucas = M1-ATK-03 (rejected once at b60f266: Needs spec run, see Previous items); Harper = drafting (no item). Item 1 is done; item 2 (`After: none` now) may be drafted; item 4 waits for the spec run. Grok (coordinator) creates every edits/ file, one at a time.
Base: eaef2d9. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19 and section 51, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes), G5 (pose distinctness, section 76). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at eaef2d9 and occurs there once (checked with `grep -cF`); item 2's are untouched by item 1. Copy it from this file or from the named chunk, keep the leading spaces, and never shorten it. No two items share a SEARCH line (checked with grep).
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
- Lane: Benjamin | After: none (M1-CPU-01b1b DONE `e293ec3`). Edit sites: the neutral branch of `cpuThink` only (`view/index-09.txt`); item 1 edits other lines of cpuThink (no shared SEARCH line, checked).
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

### 3. M1-EDGE-18: respawn points; two respawns never share one (ROADMAP M1-EDGE-18) — VERIFIED 2e8b91c (verify run bbf594d)
- Lane: Lucas | After: none. Edit site: the first 3 lines of `respawn(p)` (`view/index-09.txt`, line 2159), outside `cpuThink` / `simStep` / `ledgeOptions` (items 1-2) and `chooseAttack` / `controlPlayer` (item 4): no SEARCH line shared (checked with grep). Tests: section 169 only.
- Source: Harper's draft `proposals/done/M1-EDGE-18.md`, rewritten by the reviewer (see the bottom of that file).
- Why: Melee stages have 4 respawn points and two players respawning together never share one. Ours (section 169 at eaef2d9): `respawn(p)` sets `p.x = main.x + main.w / 2 + (p.id === 0 ? -70 : 70)`, so P2 respawning while P1 is still on its respawn platform at centre + 70 lands on the same spot (`occ` a 70, b 70). Every id but 0 shares + 70, which collides as soon as there are 3+ players (M3). Estimate (owner decision 27, GDD deviation "Respawn points"): `RESPAWN_POINTS = [-70, 70, -25, 25]`, slot `p.id % 4` first, so 2-player games keep -70 / +70.
- Change (1 SEARCH/REPLACE block, `view/index-09.txt`). SEARCH (3 lines):
  ```
  function respawn(p) {
    const main = platforms[0];
    p.x = main.x + main.w / 2 + (p.id === 0 ? -70 : 70);
  ```
  REPLACE (7 lines):
  ```js
  const RESPAWN_POINTS = [-70, 70, -25, 25];   // M1-EDGE-18: respawn x offsets from the main-stage centre (estimate; Melee stages have 4)
  function respawn(p) {
    const main = platforms[0], cx = main.x + main.w / 2, n = RESPAWN_POINTS.length, i0 = p.id % n;
    const taken = players.filter(q => q !== p && q.action && q.action.type === 'respawn').map(q => q.x);
    let k = 0;
    while (k < n && taken.some(x => Math.abs(x - (cx + RESPAWN_POINTS[(i0 + k) % n])) < 40)) k++;
    p.x = cx + RESPAWN_POINTS[(i0 + (k % n)) % n];   // all 4 taken: the slot's own point (platforms may overlap)
  ```
  Everything after these lines (`p.y = main.y - 160;` ... `startAction(p, 'respawn');`) stays as it is.
- Pitfall: (a) keep the name `main` (the next line reads `main.y`); (b) only players still in action `'respawn'` block a point: a living player standing on the stage under a point does NOT move it (guard check); (c) exclude `p` itself from `taken`; (d) `RESPAWN_POINTS` must be a top-level `const` with exactly that name and order (the test reads it); (e) in `suddenDeath()` both players respawn in one `forEach`: P1 takes -70 first, P2 then sees -70 taken and keeps + 70 (guard check).
- Done when: the TODO line "M1-EDGE-18:" passes (section 169: P1 on its platform moved to centre + 70, then `respawn(P2)` -> P2 40+ units away, in action `respawn`; `RESPAWN_POINTS` = [-70, 70, -25, 25]); the check "M1-EDGE-18 (guard)" (plain respawns -70 / + 70, sudden death -70 / + 70, a living player on P2's spot leaves it at + 70) and section 166 (M1-HIT-08) still pass; G1, G2.

### 4. M1-ATK-03: JC up-smash (up + A or C-stick up during jumpsquat) (ROADMAP M1-ATK-03)
- Verify run b60f266: rejected (`Ground A tap ArrowUp (direction first) = utilt` got `usmash`); Needs spec run. Do not resubmit unchanged.
- Lane: Lucas | After: none. Edit sites: `chooseAttack` (one inserted line) and `controlPlayer` (the `p.pending = {` line and one inserted line before the C-stick block), all in `view/index-06.txt`. Items 1-2 edit `cpuThink` / `ledgeOptions` / `simStep` (index-08 / 09), item 3 `respawn`: no SEARCH line shared (checked with grep). Tests: section 168 only (keyboard player 0).
- Why: Melee: during jumpsquat, A with the stick up (or C-stick up) gives an up smash on the ground (the jump never happens): the "JC up-smash" out of a run; Z gives a grab (JC grab). Section 168 at eaef2d9: JC grab works (action `grab`, not `dashgrab`, never airborne: check promoted, part of this item done). But jump (I) then W + J on the next update gives `dashatk` (Stick / Zip, run speed > `DASH_ATK_SPEED` sets `pending.dash`) or `jab` (Brick; `chooseAttack` reads the live `inp.up`, which is gone when the press resolves), standing gives `utilt`; and jump then C-stick up (Numpad8) is dropped (the C-stick block requires `p.jumpsquat === 0`), so the player just jumps.
- Change (3 SEARCH/REPLACE blocks, all `view/index-06.txt`):
  1. `chooseAttack`. SEARCH (1 line, 2 leading spaces, many spaces before the comment):
     `  if (heavy) {                         // smashes`
     REPLACE (2 lines): the new line `  if (p.pending && p.pending.jcUp) return ['usmash', false];   // M1-ATK-03: up + A during jumpsquat = JC up-smash`, then the SEARCH line unchanged.
  2. `controlPlayer`, the attack press (SEARCH: the whole line, 4 leading spaces):
     `    p.pending = { kind: inp.specialPressed && !inp.attackPressed ? 'B' : 'A', t: 0, lock: { up: !!inp.up, down: !!inp.down, move: inp.move || 0 }, dash: p.onGround && Math.abs(p.vx) > DASH_ATK_SPEED, flick: !!inp.smashFlick && inp.attackPressed };`
     REPLACE: the same line with `, jcUp: p.onGround && p.jumpsquat > 0 && !!inp.up && !!inp.attackPressed` inserted before the final ` };`.
  3. `controlPlayer`, before the C-stick block. SEARCH (1 line, 2 leading spaces):
     `  // Melee C-stick (right stick): instant smash on ground, matching aerial in air. Bypasses light/heavy.`
     REPLACE (2 lines): the new line `  if (inp.cstick && p.onGround && p.jumpsquat > 0 && !p.attackFrame && !p.pending && !p.action && -inp.cstick.y > Math.abs(inp.cstick.x)) p.jumpsquat = 0;   // M1-ATK-03: C-stick up in jumpsquat = JC up-smash`, then the SEARCH line unchanged. (The C-stick block below then sees `jumpsquat` 0 on the ground and starts `usmash`; `jcGrab` cancels jumpsquat the same way.)
- Pitfall: (a) block 2's `jcUp` must be computed in the same object literal, i.e. BEFORE the next line `if (p.jumpsquat > 0) p.jumpsquat = 0;` zeroes jumpsquat; (b) block 1 goes after the `if (!p.onGround) { ... }` aerial block and before `if (heavy)`, so it beats the `dashatk` line; (c) only C-stick UP cancels jumpsquat: C-stick down / side during jumpsquat stays ignored (guard check: the jump still happens); (d) `inp.cstick.y < 0` is up; (e) with tap-jump on (pads, touch), up + A during the tap-jump's jumpsquat now gives an up smash, as in Melee (an up-tilt needs a light tilt below the jump threshold); if an existing check expects an up-tilt there, submit `ITEM: SKIPPED M1-ATK-03` with its output.
- Done when: the 2 TODO lines "M1-ATK-03:" pass (section 168: I then W + J, or I then Numpad8, on the next update -> `attackType` `usmash` with the player never airborne, out of a run and standing, Stick / Brick / Zip); the JC grab check, "M1-ATK-03 (guard)" (C-stick down in jumpsquat: no dsmash, the jump happens), section 115 (dash attack routes), the jab / tilt table (`groundA`, near the top of tests/sim.js), M1-INP-03 (tap jump off: W + J = utilt) still pass; G1, G2. G3 / G4: no new input (up + A and the C-stick already exist on keyboard, pad and touch).

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1.-70. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
71. [READY] M1-CPU-01b3 (After: M1-CPU-01b2, Lane Benjamin): the recovery by input; cpuThink pure. TODO lines "M1-CPU-01b3:" x2 (section 152). Spec (review 3520e42, 4 blocks in the recovery branch of `cpuThink`): block 1 `M.holdB` held up-B + `!c.pending` guard; block 2 double jump by `inp.jump = inp.jumpPressed = true`; block 3 `wallJump(c);` -> jump press; block 4 up-B by stick up + `inp.specialPressed`, `M.holdB = deep ? HEAVY_HOLD : 0`. Quoted in full, with SEARCH texts re-checked, when assigned (after item 2 is applied).
72. M1-ATK-03: JC grab route checked (section 168, spec run eaef2d9); the JC up-smash route is item 4 of this pass.
73. M1-HIT-05 note for the drafter: `applyHit` already sends every hit away from the attacker's centre (`dir = Math.sign(victim.x - attacker.x) || attacker.facing`), so "dsmash back circle sends backward" already holds; the open part is Melee's default (send along the attacker's facing, e.g. a cross-up fair) with a per-circle `flip`, which changes many hits: the draft must list which moves keep 'away'.
74. Next (not yet specified): M1-MOV-11b (per-row table: crouch-to-jump, turnaround rows after M1-MOV-02 / 04), M1-CPU-01 part 2c (CPU tech / wall tech by input, 4-player target choice), M1-CPU-02 reaction time, M1-MOV-02 run brake per fighter (Melee per-character RunBrake / TurnRun lengths not found; estimate table per owner decision 27).
75. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
76. Analog dash threshold: a touch / pad stick ramped slowly past 0.6 starts a run (section 161 probe at e1474ae). In Melee a dash needs a fast flick; a slow tilt to full is a walk. Candidate finding for M0-INPUT-02; not yet specified.
77. M0-INPUT-01 input latency audit (reviewer-side measurement in tools/browser-check.js; Chromium + Playwright available). Not an implementer item.
78. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
79. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).
80. M1-HIT-08 note: its CPU leave rule lives in `stepAction` (`isCpu(p) && a.t >= 20`) until M1-CPU-01b3 makes the CPU act by input; move it into `cpuThink` then (a stick tilt from the action branch).
81. Golden frame data (section 75): `tests/framedata.json` still holds the pre-M0-HIT-09 damage / knockback values, covered by `FRAMEDATA_EXPECTED`; regenerate it (UPDATE_FRAMEDATA=1) in a review with no aerial item pending, so M1-ATK-04 is not masked.

## Next for Harper to draft (in order)
1. M1-DEF-06 tech chase: missed-tech knockdown, getup / getup attack / roll, auto getup after a maximum (say how a CPU leaves knockdown before M1-CPU-01b3).
2. M1-MOV-05 squat (entry) / crouch / standup states (crouch cancel from the first squat frame).
3. M1-MOV-02 run brake per fighter (estimate table per owner decision 27).
4. M1-HIT-05 reverse hit (read Backlog 73 first).
5. M1-CPU-02 reaction time model (after M1-CPU-01b3; spec only).

## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
