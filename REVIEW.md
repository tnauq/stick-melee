# Stick Melee Review
Reviewed commit: a1c97abc813304b7dfaee3936681e4fadd4e0ca0   Review time: 2026-12-09T03:35:00-06:00
Health: OK (index.html unchanged since 435a4a5: 3053 lines, script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 611/611 (node tests/sim.js); TODO 0/9 (all TODO lines of items 1-5 fail as expected)
Roadmap: M0 46/49, M1 64/128, M2 0/66, M3 0/64, M4 0/34, M5 0/17, P 0/10
DEV_RULES violations since last review (f99fd1b / a865c3d; 2 commits): none. `48f7319` creates only `edits/M1-ATK-12.md` (mobile path); `a1c97ab` is the pipeline's `edits: ... rejected` bookkeeping commit. index.html, ROADMAP.md (3477 lines), tests/ and tools/ untouched by the implementer.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. M1-CPU-01b1 | NOT ATTEMPTED | No edit file. TODO "M1-CPU-01b1:" x3 still fail at a1c97ab (index.html == 435a4a5). Carried as item 1. |
| 2. M1-CPU-01b2 | NOT ATTEMPTED | No edit file; TODO fails. Carried as item 2. |
| 3. M1-CPU-01b3 | NOT ATTEMPTED | No edit file; TODO x2 fail. Carried as item 3. |
| 4. M1-GRAB-06 | NOT ATTEMPTED | No `edits/M1-GRAB-06-2.md` yet; TODO "M1-GRAB-06:" still fails (afterPress1 0). Carried as item 4 (spec unchanged). |
| 5. M1-ATK-12 | FAILED (rejected; reviewer spec error + fragile test) | `edits/rejected/20261209-072735-M1-ATK-12.md` followed the spec exactly. 2 checks failed: (a) "M0-INPUT-02b" (STICK may only be read in sampleP1Input / pollPadButtons): the spec's block 2 told you to write `STICK.tilt` in `controlPlayer`, which that check forbids. My error. (b) "M1-ENG-03" needed a non-zero percent at the END of a random 1,500-frame fight; B-reverse changes the random fight so both players end at 0% (one just KO'd). Fragile test, fixed in tests/sim.js: it now requires a non-zero percent on any frame (peak 26 at HEAD). Measured: the rejected file with only `STICK.tilt` -> `0.35` applies cleanly, both TODO "M1-ATK-12:" lines pass (flick1/flick2/air/upB nspecial-or-uspecial facing -1, air vx 2.29, late facing 1, sideBack sspecial facing -1), 611/611 checks. Carried as item 5: resubmit as `edits/M1-ATK-12-2.md`. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-01b1, M1-CPU-01b2, M1-CPU-01b3; Harper = M1-GRAB-06; Lucas = M1-ATK-12. Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ file, one at a time.
Base: a1c97ab (index.html == f99fd1b == 435a4a5 == 3386c60). Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19 and Hard CPU recovery section 51), G2 (all fuzzes), G3/G4 (no new input: B-reverse uses the existing stick + B on keyboard, touch and pad). The frame-data golden file (section 75) must not change. Every SEARCH text must occur exactly once in the current index.html: copy it from the file, and remember that the last element of an array literal has no trailing comma.

### 1. M1-CPU-01b1: call site, training dummies, ledge, actions, DI and shield by input (ROADMAP M1-CPU-01 part 2b, stage 1)
- Lane: Benjamin | After: none
- Why: at f99fd1b (index.html unchanged since 435a4a5) section 152's 3 TODO lines "M1-CPU-01b1:" fail (cpuThink runs after physics, writes `c.shielding` / `startAction` / `grabInfo`; `ledgeOptions` has `else if (isCpu(p))`; `simStep` sets `p.cpuLedgeWait`).
- Change: exactly the 8 steps of item 1 in review bb20f51 (`git show bb20f51:REVIEW.md`, "### 1. Call site, training dummies, ..."): `cpuBlankInput` / `cpuStick` helpers above `function cpuThink`; `const M = c.cpu || (c.cpu = {...})` and a fresh `c.input = cpuBlankInput()` every call; dummy modes inside cpuThink; DI by `cpuStick`; the ledge branch with `M.ledgeWait` and the 4-option dice, deleting `ledgeOptions`' `else if (isCpu(p))` branch and the `p.cpuLedgeWait = 10 + Math.floor(Math.random() * 30);` line; hold / grabbed by input; shield through `M.shield` -> `inp.shield` (grounded only); call site: delete the CPU block from `const p2 = players[cpuSlot]; const p1 = players[1 - cpuSlot];` to `}  // end 2-player guard`, and after `if (isTwoP()) { sampleP1Input(players[1], 1); controlPlayer(players[1], players[1].input); }` add `if (!isTwoP()) { const c = players[cpuSlot]; cpuThink(c, players[1 - cpuSlot]); if (cpuEnabled) controlPlayer(c, c.input); }`. Every anchor of that spec exists once in 435a4a5 (= 3386c60) (checked with `grep -cF`).
- Pitfall (what a45eca0 got wrong; each one is a failing check there): (a) never `if (cpu.id !== 0)` around the CPU's `controlPlayer`: the CPU can be slot 0; (b) never write `cpu.input.*` in `simStep` (the 16-frame shield wave); the CPU's input comes only from cpuThink; (c) the ledge dice must reach all 4 options (getup by stick toward the stage, roll by shield press, attack, jump), not only getup; (d) call cpuThink in the input phase (the line above), not at the top of `simStep` before the pause / countdown returns; (e) `shieldPressed` in the air is an air dodge, so `inp.shield` only while grounded. You may read `git show a45eca0:index.html` for its `cpuBlankInput` / `cpuThink` (it passes the purity TODOs), but not its `simStep` CPU block.
- Done when: the 3 TODO lines "M1-CPU-01b1:" pass; the checks "M1-CPU-01b1 guard" (16/16, 3+ options), "M1-CPU-01: with cpuSlot = 0 ..." (10+ attacks), "R634-1" and "M1-HUD-04b" still pass; sections 123, 137, 146, 147; G1, G2.

### 2. M1-CPU-01b2: the neutral branch by input; CPU take-offs through jumpsquat (stage 2)
- Lane: Benjamin | After: M1-CPU-01b1
- Change / Pitfall: exactly item 2 of review bb20f51 (`M.jumpHold` for full hops, `cpuStick(inp, dir * 0.5, 0)` walks, grab by `inp.grabPressed`, OoS by `downEdge` / `sideEdge`, smashes by `inp.cstick`, normals by `attackPressed`). Extra: section 152's take-off counter now ignores `shieldbreak` launches (a shield break pops the player up; it is not a jump), so `noSquat` must reach 0 without any CPU special case.
- Done when: TODO "M1-CPU-01b2:" passes (no `neu`-class change in 1000+ calls; 10+ take-offs, 0 without jumpsquat); sections 26b (10+ attacks at every level), 123, 137; G1, G2.

### 3. M1-CPU-01b3: the recovery by input; cpuThink pure (stage 3)
- Lane: Benjamin | After: M1-CPU-01b2
- Change: exactly item 3 of review bb20f51 (`M.holdB` for heavy up-B; double jump and wall jump by `inp.jump = inp.jumpPressed = true`; up-B by `cpuStick(inp, toStage, -1); inp.specialPressed = true; ...`).
- Pitfall: controlPlayer's wall-jump branch (search `wallJump(p);` in `controlPlayer`) needs `!p.onGround && p.s.wallJump && p.wallT > 0 && !p.wallJumped && !p.helpless && p.hitstun <= 0 && !attacking && !p.pending`: the CPU must press jump on a frame where `c.wallT > 0`, before it starts up-B. a45eca0 never did ("Item 1" kicks 0/8, M0-HIT-09d 0/2). Keep the old condition that chose the wall jump and only replace `wallJump(c);` with the press. No CPU-only shortcut.
- Done when: the 2 TODO lines "M1-CPU-01b3:" pass; checks "Item 1: Hard CPU against a wall ... kicks" (6+/8), "M0-HIT-09d" (2/2), section 51 (Hard CPU recovers 100+/108), the KO table (section 19), sections 52, 123, 137, 146, 147; G1, G2.

### 4. M1-GRAB-06: the grabbed player struggles per mash (ROADMAP M1-GRAB-06, visual part)
- Lane: Harper | After: none (touches `actionInput`'s grabbed branch, the `diShowT` timer line, the two player literals and `drawStick`'s `shakeX`; none is an edit site of items 1-3 or 5)
- Why: TODO "M1-GRAB-06:" fails at f99fd1b (afterPress1 0, afterPress2 0). The previous edit file was correct except one anchor (see Previous items 4).
- Change: resubmit the rejected file as `edits/M1-GRAB-06-2.md` with blocks 1-3 unchanged and these two literal blocks instead of blocks 4-5 (each SEARCH occurs exactly once, checked with a substring count at a1c97ab):
  - P1 (line 226, ends with a comma): SEARCH `pivotT: 0, state: 'idle' },` -> REPLACE `pivotT: 0, state: 'idle', struggleT: 0 },`
  - P2 (line 227, last element, NO comma, followed by the line `];`): SEARCH the two lines `pivotT: 0, state: 'idle' }` + newline + `];` -> REPLACE `pivotT: 0, state: 'idle', struggleT: 0 }` + newline + `];`
  - Blocks 1-3 as before: `{ h.grabInfo.timer -= 6; p.struggleT = 6; }` in the grabbed branch (keep the mash condition exactly), `if (p.struggleT > 0) p.struggleT--;` inside the `diShowT` forEach, `+ (p.struggleT > 0 ? (fxRandom() - 0.5) * 4 : 0)` added to `shakeX`.
- Pitfall: (a) a SEARCH text is matched as a substring, so a short unique fragment is safer than a whole 1,000-character line; (b) don't apply `timer -= 6` anywhere else; never count a held stick as a mash; (c) `fxRandom`, not `Math.random`; the shake is render-only.
- Done when: TODO "M1-GRAB-06:" passes (section 156); checks "M1-GRAB-06 (guard)", "M0-GRAB-01 (guard)" (10 presses = 60), section 130 (touch mash); G1, G2.

### 5. M1-ATK-12: B-reverse; special direction read on the press frame (ROADMAP M1-ATK-12)
- Lane: Lucas | After: none (edit sites: the `p.pending = { kind: ... }` line in `controlPlayer`, the `const P = p.pending; P.t++;` lines in `controlPlayer`, and the `if (kind === 'B')` branch of `chooseAttack`. Items 1-3 edit `cpuThink`, `ledgeOptions` and `simStep`'s CPU block; item 4 edits `actionInput`, the literals and `drawStick`. No overlap; its tests (section 157) only drive P1 with the CPU off.)
- Why: resubmit: the first file (`edits/rejected/20261209-072735-M1-ATK-12.md`) was right except `STICK.tilt` in block 2 (see Previous items 5). Create `edits/M1-ATK-12-2.md` = that file with `> STICK.tilt)` replaced by `> 0.35)`; nothing else changes. Measured at f99fd1b (section 157): the special is chosen when B is **released** (`chooseAttack` reads the stick then), so B on a neutral stick + a back flick 1 frame later gives `sspecial` toward the back (flick1: sspecial), a back flick on frame 2 with neutral at release does nothing (flick2: nspecial, facing 1), the air case doesn't turn (facing 1), and back pressed 4 frames late still makes a side-B (late: sspecial, facing -1). Owner logic (ROADMAP status line): a backward stick right after a special starts = turnaround only, no momentum change (no wavebounce). Melee reads the special's direction on the press frame.
- Change (3 edits):
  1. Lock the direction on the press frame. In the line starting `    p.pending = { kind: inp.specialPressed && !inp.attackPressed ? 'B' : 'A', t: 0,` (once) add the field `lock: { up: !!inp.up, down: !!inp.down, move: inp.move || 0 }` inside the object (e.g. right after `t: 0,`). Leave the `// basic B-reverse` line above it unchanged.
  2. The B-reverse window. Anchor (2 lines, once): `    const P = p.pending;` + newline + `    P.t++;`. Right after `P.t++;` add:
     ```js
     // M1-ATK-12 B-reverse: P.t is 1 on the press frame, so 2-3 = the 2 frames after it. Turn only (vx unchanged).
     if (P.kind === 'B' && !P.rev && P.t >= 2 && P.t <= 3 && inp.stickX && Math.sign(inp.stickX) === -p.facing && Math.abs(inp.stickX) > 0.35) { p.facing = -p.facing; P.rev = true; }
     ```
  3. `chooseAttack`, the B branch (anchor `  if (kind === 'B') {`, once): read the locked direction instead of the live stick:
     ```js
     if (kind === 'B') {
       const L = (p.pending && p.pending.lock) || { up: inp.up, down: inp.down, move: mx };   // M1-ATK-12: press-frame direction
       if (L.up) return ['uspecial', heavy];
       if (L.down) return ['dspecial', heavy];
       if (L.move) { p.facing = Math.sign(L.move); return ['sspecial', heavy]; } // side-B can turn you around
       return ['nspecial', heavy];
     }
     ```
     Replace exactly the 4 `if/return` lines of the existing B branch (`if (inp.up) return ['uspecial', heavy];` through `return ['nspecial', heavy];`) and nothing in the A part below it. `chooseAttack` runs while `p.pending` is still set (both `atkRoute(p, inp, P.kind, ...)` calls come before `p.pending = null`), so `p.pending.lock` is available there.
- Pitfall: (0) never write `STICK.` anywhere in `controlPlayer`, `ledgeOptions`, `actionInput` or `spawnParticles` (check "M0-INPUT-02b"); use the literal `0.35` like the existing `// basic B-reverse` line; (a) do not reverse `p.vx` (owner: turning only; the air test checks vx keeps its sign); (b) the window is P.t 2..3 **after** the increment, not 0..2 (P.t is already 1 on the press frame because the pending block runs in the same `controlPlayer` call that creates it); (c) side-B is not B-reversible: its press direction sets the facing in `chooseAttack`; don't add a special case for it; (d) don't touch the A (normals) routing: aerial direction (bair) and smash/tilt choices still read the live stick.
- Done when: the 2 TODO lines "M1-ATK-12:" pass (section 157: back flick on frame 1 or 2 -> nspecial facing -1, also with back still held on release; air: facing -1, vx > 0; up-B + back flick -> uspecial facing -1; flick from frame 4 -> nspecial facing 1; back held only on the press frame -> sspecial facing -1); check "M1-ATK-12 (guard)" and section 6 (B specials: tap/hold, side-B turnaround, up-B recovery, down-B stomp) still pass; G1, G2.

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1.-68. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
69. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the analog stick forward -> down -> back during an initial dash starts the `slide` action on the down edge (`// Slide: press down while running at full speed on the ground.`), 0 units backward, facing 1; the 12-06 moonwalk block in the dash branch is unreachable. The check 'Down while dashing = slide' (down pressed 9 frames into a dash, stick down-forward) must keep passing, so the spec must decide how a down-back rotation cancels or bypasses the slide.
70. Next (not yet specified): M1-CPU-01 part 2c (CPU tech / wall tech by input, target choice for 4 players), M1-CPU-02 reaction time (`reactFrames` by level, delayed world copy), M1-ENG-02 part 2 (movement family authoritative), M1-ATK-10 trades (deps M1-ATK-09, blocked on clank data; for the spec: collected hits must be applied inside `simStep` before `q.state = deriveState(q)`), M1-INP-02 part 3, M1-HUD-04 input display, M1-TOUCH-01, M1-MOV-09 moonwalk, M1-ATK-12 B-reverse (now item 5).
71. Audit of the 12-06 unassigned "Batch" commits inside 3386c60 (`dca55fc`..`0a0066b`, `36dbe7f` CPU weights x1.05, `d62bbc7` crawl, `63bafa2` G/C/F flags): all 609 checks pass with them; the reviewer measures them against ROADMAP specs before any is marked DONE.
72. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).

## Rules for the implementer
- Read edits/README.md and DEV_RULES.md ("Mobile path", "Lanes") first. Change index.html only by creating edits/<ID>.md files; never write an existing file.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
