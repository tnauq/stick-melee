# Stick Melee Review
Reviewed commit: 4d5235bc71becaa355d5e130536f73054fbef1e9   Review time: 2026-12-09T13:52:52-06:00
Health: OK (index.html 3071 lines; every commit since 1b4856e 3066-3073 lines; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 625/625 (node tests/sim.js; 5 TODO lines promoted to check, 1 new guard check); TODO 0/12 (every TODO line of items 1-4 and the [READY] backlog fails as expected at 4d5235b)
Roadmap: M0 48/49, M1 70/128, M2 0/66, M3 0/63, M4 0/34, M5 1/17, P 0/10 (M0-LEDGE-02 DONE; M1-MOV-11 part a, M1-CPU-01b1a1 done, both items stay open for later parts; M1-GRAB-01 and M1-MOV-03 ASSIGNED for their part b)
DEV_RULES violations since last review (5720240; 9 commits): none. `2713842`, `3f4b0d0`, `2592139` (tnauq) only create `edits/M1-CPU-01b1a1.md`, `edits/M0-LEDGE-02a.md`, `edits/M1-MOV-11a.md` (mobile path); `c3278bf`, `0e893ed`, `786902d` are apply-edits commits (index.html + one CHANGELOG entry at line 1, no deleted CHANGELOG lines); `5ac8e00`, `9d6f48d`, `4d5235b` are their bookkeeping commits (edits/done, view/). Each diff matches its spec block for block. tests/, tools/, GDD.md, DEV_RULES.md, REVIEW.md, ROADMAP.md (311973 bytes, unchanged by the implementer), .github/ untouched. No new files in edits/rejected/.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. M1-CPU-01b1a1 | VERIFIED (`c3278bf`) | Diff = the 3 specified blocks (helpers `cpuBlankInput` / `cpuStick` above `cpuThink`, `M = c.cpu`, `inp = c.input = cpuBlankInput()`, `dummy`; 6 `cpuMem` uses in `onLand` / `cpuThink` renamed). Section 152: `vsCpuObj` 3/3, `cpuMemLeft` 0, no `cpuMem` in `onLand` / `cpuThink`. Promoted to check(). |
| 2. M1-CPU-01b1a2 | NOT ATTEMPTED (waited for item 1) | TODO lines still fail at 4d5235b: cpuThink on 8860 of 10800 updates and after the physics loop (offset 13968 vs 1695); 46 of 54 CPU shield drops straight to idle; simStep still writes `p2.`. Re-assigned unchanged as item 1 (all SEARCH texts re-checked, each once). |
| 3. M1-CPU-01b1b | NOT ATTEMPTED (waits for b1a2) | Re-assigned unchanged as item 2. |
| 4. M0-LEDGE-02a | VERIFIED (`0e893ed`) | Diff = the 6 specified blocks (blocks 4 and 6 indented 10 spaces instead of 6: cosmetic, the applier matched them line by line). Section 159: getup / roll / attack 34 / 49 / 54 frames at 50%, 59 / 79 / 69 at 120%, each ending on the stage; intangible exactly 1-30 / 1-34 / 1-21 and 1-55 / 1-62 / 1-53; first hit on action frame 25 (50%) / 57 (120%), 8%, launch 13 vs 0% and 150% Stick (set KB). Sections 11, 38, 39, 76 pass. Promoted to check() (3 lines). ROADMAP M0-LEDGE-02 DONE (part b `350de54` earlier). Nit: the comment above `LEDGE_HANG_MAX` still says "+20 frames at 100%+" and `LEDGE_SLOW_EXTRA` is now unused (left as the spec allowed). |
| 5. M1-MOV-11a | VERIFIED (`786902d`) | Diff = the 5 specified blocks. Section 162: standing / run brake 1 and 6 / run turnaround 1 and 6 / slide 2 / shield release 1 all leave the ground on update 4 (Stick), 6 (Brick), 3 (Zip). Section 114 passes. Promoted to check(). ROADMAP M1-MOV-11 part a done (part b waits for M1-MOV-02 / 04). |
| Play-test | OK | 625 checks incl. the 5000-frame fuzz, RDAD-2, R634-3, the KO table (section 19), Hard CPU recovery (section 51), training / 2P / gamepad fuzzes. No stuck state, NaN or drift found. Grab release probe (section 163, new): every release is a ground release, even with the victim holding up (Melee air release missing) -> item 3. Keyboard probe (section 164): Left Alt + D walks at full speed (no half-tilt key) -> item 4. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-01b1a2, M1-CPU-01b1b; Harper = M1-GRAB-01b; Lucas = M1-MOV-03b. Items 1, 3 and 4 have `After: none` and may be drafted and submitted in parallel; Grok (coordinator) creates every edits/ file, one at a time.
Base: 4d5235b. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19 and Hard CPU recovery section 51, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes), G5 (pose distinctness, section 76 and item 3's pose line). Items 3-4 also G3 / G4 (see each item). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at 4d5235b and occurs there once (checked with `grep -cF`). Copy it from this file or from the named chunk, keep the leading spaces, and never shorten it. Items 1-2 edit `cpuThink` / `simStep` / `ledgeOptions`; item 3 edits the grab hold code of `stepAction`, `ACTIONS`, `actionPose` and one constants line; item 4 edits `KEYMAP_1P` / `KEYMAPS_2P` / `BIND_ACTIONS` / `sampleP1Input`, one HTML line and `GAME_KEYS`. No two items share a SEARCH line (checked with grep).
If a fuzz check (RDAD-2, R634-3, the 5000-frame fuzz) fails on an invariant your item does not touch, submit `ITEM: SKIPPED <ID>` with the check's JSON (the R634-3 / RDAD-2 details end with `first: {...}`, naming the run, frame, player and action of the first bad frame) instead of adding unrelated fixes: the reviewer traces it.
Background for items 1-2 (and backlog items 69-70) (ROADMAP M1-CPU-01 part 2b): today the CPU never runs `controlPlayer`. `simStep` builds `p2.input` itself near its end (after the physics loop), runs the training dummy modes there with direct writes (`p2.shielding = true`, `startAttack(p2, 'jab', false)`), and `cpuThink(c, t)` writes the body directly (`c.vx`, `c.vy`, `c.shielding`, `startAttack`, `startAction`, `wallJump`, the grabber's `grabInfo.timer`). So the CPU jumps with no jumpsquat and drops its shield with no shield-release lag. Goal of the 3 stages: `cpuThink` only writes `c.input` (a fresh object every call) and its own memory `c.cpu`; `controlPlayer(c, c.input)` turns that input into actions exactly as for a human.

### 1. M1-CPU-01b1a2: CPU brain in the input phase; training dummies and shield by input (ROADMAP M1-CPU-01 part 2b, stage 1a, part 2)
- Lane: Benjamin | After: none (M1-CPU-01b1a1, which it builds on, is DONE `c3278bf`)
- History: not attempted in the last pass (it waited for M1-CPU-01b1a1, which landed at `c3278bf`). Every SEARCH text below re-checked at 4d5235b: each occurs once in index.html.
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
- History: not attempted (waits for item 1). Every SEARCH text re-checked at 4d5235b: each occurs once.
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

### 3. M1-GRAB-01b: air release (ROADMAP M1-GRAB-01, part b)
- Lane: Harper | After: none. Edit sites: the constants line `const SHIELD_MAX = 60, ...` and the `ACTIONS` table (`view/index-07.txt`), the grab-timer release lines in `stepAction` case `'hold': case 'pummel': case 'throw':` (`view/index-07.txt`), the `case 'release':` pose line of `actionPose` (`view/index-04.txt`). Items 1-2 edit `cpuThink`, `simStep` and `ledgeOptions` (index-08 / 09); item 4 edits input code (index-05, index-12): no SEARCH text overlaps (checked with grep). Tests: section 163 only.
- Why: Melee (SmashWiki "Grab release"): when the grab timer runs out, a victim that holds jump or up on the control stick forces an AIR release (not while the grabber is pummelling): the victim travels in a backward arc under gravity, and both players have 29 frames of lag. Without that input it is a ground release (what we have). Section 163 at 4d5235b, 2-player versus, P2 grabbed and holding ArrowUp (= up + tap-jump in the 2P map) when the timer runs out: `{"vAct":"release","airAt":-1,"rise":0,"airrel":0,"groundAll":true}`: the victim stays on the ground in `release`. No source gives the release velocities: estimate `AIR_RELEASE_VX` 3 (away from the grabber) and `AIR_RELEASE_VY` -8 (up), ours units (GDD deviation row "Grab release", `estimate`): with Stick's gravity 0.72 that rises about 40 units and lands about 22 frames later, inside the 29 frames.
- Change (4 SEARCH/REPLACE blocks):
  1. New constants (`view/index-07.txt`). SEARCH (1 line, the whole line):
     `const SHIELD_MAX = 60, SHIELD_DRAIN = 0.28, SHIELD_REGEN = 0.07, SHIELD_DMG_MULT = 0.7, POWERSHIELD_FRAMES = 4, RELEASE_PUSH = 6, WAVELAND_SIDE = 0.3, RESPAWN_INVINCIBLE = 120, PUMMEL_DMG = 3;`
     REPLACE: that line unchanged, then the new line
     `const AIR_RELEASE_VX = 3, AIR_RELEASE_VY = -8;   // M1-GRAB-01b: air release velocity (estimate; SmashWiki "Grab release" gives no numbers)`
  2. The action (`ACTIONS`, `view/index-07.txt`). SEARCH (1 line, 2 leading spaces): `  release:     { dur: 29 },`
     REPLACE (2 lines): that line unchanged, then `  airrelease:  { dur: 29 },              // M1-GRAB-01b: forced air release, 29 frames like the ground release`
  3. The release itself (`stepAction`, `view/index-07.txt`). SEARCH (2 lines, 8 and 10 leading spaces):
     ```
             if (g.timer <= 0) { const v = players[g.victim]; releaseGrab(p, false); startAction(p, 'release'); startAction(v, 'release');
               p.vx = -p.facing * RELEASE_PUSH; v.vx = p.facing * RELEASE_PUSH; v.facing = -p.facing; }
     ```
     REPLACE (3 lines):
     ```
             if (g.timer <= 0) { const v = players[g.victim], air = a.type !== 'pummel' && !!(v.input && (v.input.jump || v.input.up)); releaseGrab(p, false); startAction(p, 'release'); startAction(v, air ? 'airrelease' : 'release');
               p.vx = -p.facing * RELEASE_PUSH; v.vx = p.facing * (air ? AIR_RELEASE_VX : RELEASE_PUSH); v.facing = -p.facing;
               if (air) { v.vy = AIR_RELEASE_VY; v.onGround = false; } }   // M1-GRAB-01b: jump / up held by the victim = air release (not while pummelled)
     ```
  4. A distinct pose (`actionPose`, `view/index-04.txt`). SEARCH (1 line, 4 leading spaces):
     `    case 'release': return { arms: A(-30, 30, -50, 30), stance: { near: 4, far: -18 }, drop: 4, tilt: -10 };`
     REPLACE (2 lines): that line unchanged, then
     `    case 'airrelease': return { arms: A(150, 40, 120, 40), fk: [40, 70, -30, 50], drop: 0, tilt: -20 };   // thrown clear: arms up, legs tucked`
  Nothing else: `stepAction` has no case for `airrelease`, so gravity and air friction run and the action ends by itself after 29 frames (the generic `a.t >= a.dur` end); landing during it keeps the action (onLand starts no landing lag while `p.action` is set).
- Pitfall: (a) `a` here is the GRABBER's action (`hold` / `pummel`), so `a.type !== 'pummel'` is the pummel exception; the victim is `v`; (b) read `v.input.jump || v.input.up` (held), not `jumpPressed`; (c) set `v.onGround = false` AND a negative `v.vy`, or the ground snap keeps the victim standing; (d) the grabber always gets the ground `release` (29 frames, pushed back `RELEASE_PUSH`); (e) don't touch `releaseGrab` (throws use it) or the `'release'` entry of the `p.vx *= 0.5` case line in `stepAction`; (f) don't add `airrelease` to that line either (it would kill the arc).
- Done when: the 2 TODO lines "M1-GRAB-01b:" pass (section 163: with up held the victim is in `airrelease` on the release update, airborne within 2 updates, rises 20+ units, ends 30+ units further from the grabber, `airrelease` lasts 27-30 updates, never helpless, the grabber in `release`; the `airrelease` pose differs from `release`, `grabbed` and a plain fall); the guard check "M1-GRAB-01b (guard)" (no input or pummelled = ground release) still passes; sections 160, the grab checks (sections around "Z grabs an opponent in front", M0-GRAB-01 escape 76 + 1.6 x percent), RDAD-2, R634-3; G1, G2, G5. Touch / pad (G3 / G4): no new input (up / jump already exist on both).

### 4. M1-MOV-03b: keyboard half-tilt modifier key (ROADMAP M1-MOV-03, part b)
- Lane: Lucas | After: none. Edit sites: `KEYMAP_1P`, `KEYMAPS_2P`, `BIND_ACTIONS`, 3 lines of `sampleP1Input` (all `view/index-05.txt`), the Controls-screen button row (`view/index-01.txt`, HTML line 85) and `GAME_KEYS` (`view/index-12.txt`). Items 1-3 edit none of these (item 1 block 5 edits the `sampleP1Input(players[1], 1)` CALL line in `simStep`, a different line). Tests: section 164 only.
- Why: ROADMAP M1-MOV-03: "Keyboard: A/D = full walk; holding a modifier key (default Left Alt, remappable) = half tilt for walk and tilts." Keyboard directions are always 1.0, so a keyboard player can't walk slowly, can't hold up without tap-jumping, and a double tap always dashes. Section 164 at 4d5235b: Left Alt + D walks at ratio 1.0 (full walk) for Stick / Brick / Zip; Alt + D double tap dashes and runs; Alt + W jumps; `BIND_ACTIONS` has no `mod`.
- Change (9 SEARCH/REPLACE blocks):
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
       if (halfTilt) { stickX *= 0.5; stickY *= 0.5; }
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
- Pitfall: (a) `halfTilt` must be computed right after `stickY` is set and BEFORE the gamepad loop (a pad that takes over sets `analog` true; the keyboard modifier must not touch pad or touch values: hence `!analog`); (b) declare it with `const` at function level, not inside the gamepad `for` loop (the loop declares its own `any`); (c) `S.kbDash && !halfTilt`, not `!S.kbDash`; (d) keep `mod` the LAST entry of `BIND_ACTIONS`; (e) the HTML button id is exactly `c-mod`; (f) G3: touch already has analog tilt (stick radius), no touch change; G4: pads are analog, no pad change.
- Done when: the 2 TODO lines "M1-MOV-03b:" pass (section 164: Left Alt + D = 2/3 walk within 0.02 for Stick / Brick / Zip, no dash or run, also after a D double tap; Left Alt + W never leaves the ground and `input.up` is true; `mod` in `BIND_ACTIONS`, defaults AltLeft / AltLeft / AltRight, the Controls button `#c-mod` reads `mod: AltLeft`, the HTML has `<button id="c-mod"></button>` and `GAME_KEYS` lists AltLeft, AltRight); sections 161 (walk bands), 136 (bindings / conflicts), 3 (tap-jump), the keyboard dash and smash checks still pass; G1, G2.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1.-68. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
69. [READY] M1-CPU-01b2 (After: M1-CPU-01b1b, Lane Benjamin): the neutral branch by input; CPU take-offs through jumpsquat. TODO line "M1-CPU-01b2:" (section 152). Spec unchanged from review 3520e42; it will be quoted in full in REVIEW.md when assigned. Measured at e1474ae: in the neutral branch cpuThink writes `c.vx` 3454x, `c.facing` 99x, `c.shielding` 87x, `c.vy` 15x; 26 of 26 CPU take-offs skip jumpsquat.
70. [READY] M1-CPU-01b3 (After: M1-CPU-01b2, Lane Benjamin): the recovery by input; cpuThink pure. TODO lines "M1-CPU-01b3:" x2 (section 152). Spec as in review 3520e42 (4 blocks in the recovery branch of `cpuThink`, `view/index-09.txt`): block 1 `M.holdB` held up-B + `!c.pending` guard; block 2 double jump by `inp.jump = inp.jumpPressed = true`; block 3 `wallJump(c);` -> jump press; block 4 up-B by stick up + `inp.specialPressed`, `M.holdB = deep ? HEAVY_HOLD : 0`.
71. (M1-MOV-03b is item 4 of this pass.) M1-ATK-03 JC up-smash / JC grab routes: the code exists (`controlPlayer`: `jcGrab` and the "Cancels jumpsquat" attack line); a reviewer-side test per route is planned, then M1-ATK-03 can be marked DONE without implementer work.
72. Next (not yet specified): M1-MOV-11b (per-row table: crouch-to-jump, turnaround rows after M1-MOV-02 / 04), M1-CPU-01 part 2c (CPU tech / wall tech by input, 4-player target choice), M1-CPU-02 reaction time, M1-MOV-02 run brake per fighter (`runbrake` exists with dur 18 for everyone; needs per-fighter values, estimates per owner decision 27), M1-MOV-11 jumps out of states (blocks M1-DEF-04).
73. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
74. Analog dash threshold: a touch / pad stick ramped slowly past 0.6 starts a run (section 161 probe at e1474ae: ramp 0.1 per 2 frames to 0.75 = running). In Melee a dash needs a fast flick; a slow tilt to full is a walk. Candidate finding for M1-MOV-03b / M0-INPUT-02; not yet specified.
75. M0-INPUT-01 input latency audit (reviewer-side measurement in tools/browser-check.js). Not an implementer item. This environment now ships Chromium + Playwright, so owner decision 23's condition is met; planned for a later review.
76. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
77. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).
78. M1-GRAB-01 left after item 3: none (ground and air release then both exist; the item closes when item 3 is VERIFIED). M1-MOV-02 run brake / turnaround per fighter: Melee per-character RunBrake / TurnRun lengths not found (SmashWiki "Run" lists only initial dash; 2026-12-09 search); next step is an estimate table per owner decision 27.

## Rules for the implementer
- Read edits/README.md and DEV_RULES.md ("Mobile path", "Lanes") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
