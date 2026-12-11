# Stick Melee Review
Reviewed commit: 32e89e8   Review time: 2026-12-10T22:31:37-06:00   Run: verify
Last spec run: df5712c
Health: OK (index.html 3119 lines, +0 net by M1-MOV-07b fc23992 (+1 const, 5 lines -> 4); script parses; `REVIEWER=1 bash tools/check.sh` OK at 5f49446)
Needs spec run: Benjamin empty ([READY] Backlog is 0); drafts proposals/M1-ATK-06-2.md, proposals/M1-ATK-07-2.md wait for review
Tests: 692/692 (node tests/sim.js; +3 M1-MOV-07b lines promoted, section 184); TODO 2/7 (sections 185-186, this pass)
Roadmap: M0 48/49, M1 82/128, M2 0/66, M3 0/63, M4 0/34, M5 1/17, P 0/10 as in STATE.md (M1-MOV-07 now DONE, counted on the next STATE run -> M1 83/128)
DEV_RULES violations since last review (32315b9): none. Commits: 6b5d32d (edits/M1-MOV-07b.md), 4aa04b5 (proposals/M1-ATK-07-2.md), apply-edits fc23992, state commits; no "Other commits".

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| M1-MOV-07b (item 2, Benjamin) | VERIFIED fc23992 (verify run 32e89e8) | Diff = the 2 spec blocks verbatim (SHIELD_DROP_Y [0.65, 0.75] after `const STICK`; controlPlayer shield branch: sdBand = analog && stickY in [0.65, 0.75), drop when onSoft && (sdBand or keyboard downEdge), else downEdge = spotdodge); no test-only code. Section 184's 3 lines pass (flick (0, 1) on a platform = spotdodge, slow / notch = drop, main stage = spotdodge); promoted to check(). |
| Lanes in the last implementer run (22:13) | Lucas idle | STATE.md: idle Lucas (M1-CPU-02 TODO 1/3, M1-ATK-09 TODO 1/4, nothing submitted). Draft proposals/M1-ATK-07-2.md (Harper) passed CI: for the spec run. |
| M1-MOV-04 (item 1, Benjamin) | VERIFIED 06125c2 (verify run 32315b9) | Diff = the 5 spec blocks verbatim (pivotReady set only in the dash-restart branch, cleared elsewhere; startAttack flip and drawStick alpha deleted; PIVOT_FRAMES 10); no test-only code. Section 183: pivotT 9 at the C-stick, fsmash facing left the whole move, slides right 24.3 / 20.2 / 28.7 units (Stick / Brick / Zip); dash-back vx -6.86 / -5.69 / -8.11; standstill smash turn pivotT 0. 3 lines promoted to check(). |
| Lanes in the last implementer run (21:14) | Lucas idle | STATE.md: idle Lucas (M1-CPU-02, M1-ATK-09 still open, nothing submitted). Draft proposals/M1-ATK-06-2.md (Harper) passed CI: for the spec run. |
| Last pass (M1-MOV-05a, M1-DEF-06c, M1-MOV-02b, M1-ATK-02c, M1-MOV-02) | all VERIFIED earlier | see CHANGELOG reviews 17be435 / efc2eb4; specs removed from this file. |
| Draft `M1-HIT-01` (Benjamin) | -> proposals/rejected/ ; ROADMAP M1-HIT-01 closed DONE 90e4695 | Measured at df5712c (new section 182, 2 check() lines): crouching + raw kb 100 -> lastKB 66.67, tumble false, still grounded after hitlag; raw 130 -> 86.67, tumble true; standing -> full kb. `cc = victim.crouching && victim.onGround` already IS squat + crouch (deriveState derives both from p.crouching), and held down keeps a kb < 80 CC grounded through ASDI down (applyASDI). The draft's extra "kb < 80 -> kbVy = 0" line would keep the victim grounded even when it lets go of down during hitlag (Melee lifts it then) and its `victim.state` test reads last update's state: nothing to implement. |
| Draft `M1-MOV-04` (Benjamin) | -> item 1 (proposals/done/) | Core wrong: the existing "Basic pivot" branch is dead code (`inp.sideEdge === -dir` never holds: both have the stick's sign), so tuning 0.52 -> 0.72 changes nothing. Measured: dash right, left 1 update, neutral, C-stick left = fsmash moving LEFT 4-6 units (section 183). Rewritten as Melee's pivot (old dash speed kept on reversal frame 1, neutral next update = pivot), dead facing flip in startAttack and the pivot translucency in drawStick removed. |
| Draft `M1-MOV-07b` (Harper) | -> item 2 (proposals/done/) | Its keyboard clause (`inp.down && !inp.analog`) would drop on a HELD key and its notch numbers had no source. Measured: every analog down edge drops (straight flick (0, 1) drops 29 units; no platform spot dodge). Rewritten after SmashWiki "Shield drop" (a far + fast down = spot dodge; the drop is a narrow Y band reached slowly / via the notch): band SHIELD_DROP_Y [0.65, 0.75) (estimate, GDD deviations). |
| Draft `M1-CPU-02-2` (Harper) | -> item 3 (proposals/done/) | Its done-when (parked 60 updates at 120) already passes at HEAD (earliest L1 43, L5 23, L9 17: guard line). The real gaps measured: `view = delayed || t` reads the LIVE target until reactFrames of history exist (CPU 5 updates old: L1 answers an fsmash on update 4), and the shield-grab line reads live `t.shielding` (grab 1-3 updates after the human shields at every level). Kept its 2 lines, added the queue trim; tests rewritten (section 185, fixed RNG stream). |
| Draft `M1-ATK-09` (Lucas) | -> item 4 (proposals/done/) | Rebound length found (SmashWiki "Rebound": stronger attack's hitlag, then ceil(0.559 x (own dmg + 10)) frames; grabs win; aerials never clank), replacing its flat 15. Its "before the players.forEach(op) loop" site is inside each player's step, so P1 would hit P2 before P2's boxes are checked: moved to one `clankCheck()` before the per-player loop. Rebound pose added (G5). |
| CI-rejected drafts `M1-ATK-06` (x2), `M1-ATK-07` | Harper's own anchor errors | ATK-06 anchor 3 `emit('sfx', 'throw');` had wrong leading spaces; ATK-07 anchor 1 paraphrased the fsmash line. Redraft both (copy anchors from the chunk, whole lines). |
| Lanes in the last implementer run | all delivered | STATE.md: drafts 4/3, idle none. |
| Seams / play-test | no new finding | Diff ec8cd9a..df5712c read as one change (squat / standup timers, knockdown 180 + CPU choice, usmash out of run brake): the CPU's knockdown "getup" (stick up) reaches actionInput's `inp.up` branch; jab reset on a lying player still forces `jabreset` during the longer lying time (Melee-like). Fuzz, RDAD-2, R634-3 pass. Seam inside this pass: after item 2 the CPU's shield "down" option (cpuStick 0, 1 + downEdge) spot-dodges on platforms instead of dropping (intended). |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = empty, Needs spec run (M1-MOV-07b VERIFIED fc23992, Backlog 0 [READY]); Lucas = M1-CPU-02, M1-ATK-09; Harper = drafting (see "Next for Harper to draft"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time, Harper's draft first (owner decision 30a).
Base: df5712c. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19 and section 51, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes), G5 (pose distinctness, section 76). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at df5712c and occurs there once (checked with `grep -cF`). Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. Edit sites: item 1 = controlPlayer's dash and neutral branches, startAttack's first pivot line, drawStick's first line, `const TURN_FRAMES`; item 2 = controlPlayer's shield branch, `const STICK`; item 3 = cpuThink; item 4 = ACTIONS.knockdown line, actionPose's runbrake case, `function simStep() {`, simStep's shieldAge line. No two items share a line.
If a check fails on something your item does not touch, submit `ITEM: SKIPPED <ID>` with the check's JSON instead of adding unrelated fixes: the reviewer traces it.

### 1. M1-MOV-04: pivot (ROADMAP M1-MOV-04)
- VERIFIED 06125c2 (verify run 32315b9): done, nothing to submit.
- Lane: Benjamin | After: none
- Why: section 183 at df5712c: the "Basic pivot" branch in controlPlayer needs `inp.sideEdge` to have the opposite sign of `dir`, which never happens (both carry the stick's sign), so `p.pivotT` is never set. Dash right, stick left 1 update, neutral 1 update, C-stick left = an fsmash that moves LEFT (Stick -5.4, Brick -4.4, Zip -6.3 units). Melee pivot: reverse a dash and return to neutral after 1 frame = stand facing the new way while the old dash momentum slides on (the new dash's speed starts on its frame 2).
- Change (5 blocks):
  1. `view/index-06.txt` (controlPlayer, dash branch). SEARCH these 10 lines:
     `      } else if (!p.running || dir !== p.facing) p.dashT = 1;`
     `      // Basic pivot: dash flick reversed immediately gives short slide facing new dir`
     `      if (p.dashT === 1 && inp.sideEdge && Math.sign(inp.sideEdge) === -dir) {`
     `        p.facing = -dir;`
     `        p.vx = dir * p.s.dash * 0.52;   // residual momentum for pivot attacks`
     `        p.dashT = 0;`
     `        p.pivotT = 10;   // usable window for pivot attacks`
     `      } else {`
     `        p.vx = dir * p.s.dash; p.facing = dir;`
     `      }`
     REPLACE with 4 lines:
     `      } else if (!p.running || dir !== p.facing) { p.pivotReady = p.dashT > 0 && dir !== p.facing; p.dashT = 1; }   // M1-MOV-04: true = this dash reverses a dash`
     `      // M1-MOV-04 pivot: on frame 1 of a reversed dash the old dash speed is kept (the new speed starts on frame 2); neutral on the next update = pivot`
     `      if (p.pivotReady && p.dashT === 1) { p.vx = -dir * p.s.dash; p.facing = dir; }`
     `      else { p.pivotReady = false; p.vx = dir * p.s.dash; p.facing = dir; }`
  2. `view/index-06.txt` (controlPlayer, the last branch of the ground movement). SEARCH:
     `    } else {`
     `      p.dashT = 0; p.running = false;`
     `    }`
     `    if (p.turnT && ++p.turnT > TURN_FRAMES) p.turnT = 0;`
     REPLACE:
     `    } else {`
     `      if (p.pivotReady && p.dashT === 1 && free && !mx) p.pivotT = PIVOT_FRAMES;   // M1-MOV-04: neutral right after a dash reversal = pivot (stands facing the new way; the old momentum slides)`
     `      p.pivotReady = false; p.dashT = 0; p.running = false;`
     `    }`
     `    if (p.turnT && ++p.turnT > TURN_FRAMES) p.turnT = 0;`
  3. `view/index-05.txt` (startAttack). SEARCH `  if ((p.pivotT || 0) > 0 && (type === 'ftilt' || type === 'jab' || type === 'fsmash')) p.facing = -p.facing;` -> REPLACE with nothing (delete the line: after a real pivot the player already faces the new way; flipping would aim the attack backwards).
  4. `view/index-04.txt` (drawStick, first line). SEARCH `  if ((p.pivotT || 0) > 3) ctx.globalAlpha = 0.6;` -> REPLACE with nothing (pivots now happen; a see-through fighter reads as intangible, G5).
  5. `view/index-07.txt`. SEARCH `const TURN_FRAMES = 11;` -> REPLACE that line plus a new line `const PIVOT_FRAMES = 10;   // M1-MOV-04: pivotT after a pivot (marks pivot attacks; estimate, GDD deviations)`.
- Pitfall: (a) in block 1 the kept speed is the OLD direction, `-dir * p.s.dash` (dir is the new stick direction); (b) set `p.pivotReady` only in the `else if` that restarts the dash, clear it on every other path (blocks 1 and 2), or a stale value turns a later dash into a 1-frame stall; (c) the `simStep` line that counts `q.pivotT` down stays as it is; (d) a dash held in the new direction must still become a normal dash-back on its 2nd update (guard line).
- Done when: section 183: `M1-MOV-04: pivot ...` (fsmash facing left the whole move, slides >= 15 units right, Stick / Brick / Zip) passes; guards `holding the reversed stick 3 updates is a normal dash-back` and `a 1-update smash turn from a standstill is no pivot` keep passing. G1, G2, G5.

### 2. M1-MOV-07b: shield drop window (ROADMAP M1-MOV-07, part b)
- Lane: Benjamin | After: none (same function as item 1, controlPlayer, but other lines: the shield branch vs the dash / neutral branches; either order works, SEARCH texts do not overlap)
- Why: section 184 at df5712c: on a soft platform ANY analog down edge out of shield drops through (straight-down flick to (0, 1): dropped, no spot dodge), so a spot dodge on a platform is impossible. Melee (SmashWiki "Shield drop"): pressing down too far and too fast from shield is a spot dodge; the drop needs the stick in a narrow Y band, reached slowly or by rolling the stick along the gate into the down-diagonal notch. Estimate (GDD deviations): band SHIELD_DROP_Y = [0.65, 0.75) on the analog stick (touch, pad, CPU); keyboard shield + down stays a drop.
- Change (2 blocks):
  1. `view/index-05.txt`. SEARCH the line starting `const STICK = { activeTouch: 0.12, deadzone: 0.15,` (copy the whole line) -> REPLACE that line plus a new line `const SHIELD_DROP_Y = [0.65, 0.75];   // M1-MOV-07b: analog shield-drop band (stickY, down = +); a flick past it = spot dodge (estimate, GDD deviations)`.
  2. `view/index-06.txt` (controlPlayer, "Out of shield" block). SEARCH:
     `    if (inp.downEdge) {`
     `      // Shield drop: on a soft platform, down out of shield drops through instead of spot dodging.`
     `      if (p.onSoft) { p.shielding = false; p.dropT = 8; p.onGround = false; p.y += 2; p.vy = 1; return; }`
     `      startAction(p, 'spotdodge'); return;`
     `    }`
     REPLACE:
     `    // M1-MOV-07b: shield drop = analog stick inside the SHIELD_DROP_Y band (slow press / notch) or a keyboard down press; a flick past the band = spot dodge`
     `    const sdBand = inp.analog && inp.stickY >= SHIELD_DROP_Y[0] && inp.stickY < SHIELD_DROP_Y[1];`
     `    if (p.onSoft && (sdBand || (inp.downEdge && !inp.analog))) { p.shielding = false; p.dropT = 8; p.onGround = false; p.y += 2; p.vy = 1; return; }`
     `    if (inp.downEdge) { startAction(p, 'spotdodge'); return; }`
- Pitfall: (a) the band test does not need a down edge (a slowly moved stick enters the band one update after crossing 0.6); (b) keep the roll line (`if (inp.sideEdge) ...`) above it unchanged, so a sideways flick still rolls first; (c) keyboard: `inp.analog` is false, keep the down-press drop (section 21 check); (d) main stage (`p.onSoft` false): any down edge is still a spot dodge.
- Done when: section 184: `M1-MOV-07b: ... flicked straight down to (0, 1) in one update = spot dodge, no drop` passes; both guards keep passing (slow / notch = drop; main stage = spot dodge) and section 21's keyboard shield-drop check. G1, G2. Phone: a slow downward swipe on the stick while holding S drops; a fast full swipe spot-dodges (ROADMAP phone line updated).

### 3. M1-CPU-02: reaction time, no live fallback (ROADMAP M1-CPU-02)
- Lane: Lucas | After: none
- Why: section 185 at df5712c (fixed RNG stream): cpuThink sets `const view = delayed || t;`, so until `reactFrames` updates of history exist (a fresh match, a just-started CPU) every reactive read sees the LIVE target: CPU 5 updates old, human fsmash from 120 away: L1 answers on update 4 (reactFrames 40). The shield-grab line also reads live `t.shielding`: the human raises shield 60 away -> the CPU grabs on update 3 (L1), 1 (L5), 1 (L9). Parked 60 updates (queue full) the fsmash response is already >= reactFrames (guard line).
- Change (3 blocks, all `view/index-09.txt`, cpuThink):
  1. SEARCH `  const delayed = M.delay.length >= rf ? M.delay.shift() : null;` -> REPLACE two lines: `  while (M.delay.length > rf) M.delay.shift();   // M1-CPU-02: a lower level (smaller reactFrames) shortens the queue` and then the original line unchanged.
  2. SEARCH `  const view = delayed || t;   // use delayed if available, else current (own body always current)` -> REPLACE `  const view = delayed;   // M1-CPU-02: reactive reads see the target as it was reactFrames ago, null until that much history exists; own body, spacing (dist / ad from t) and recovery stay live`
  3. SEARCH the line starting `    if (c.onGround && ad < 75 && (t.shielding || (view && view.shielding) ||` (copy the whole line) -> REPLACE the same line with `t.shielding || ` removed, so the condition reads `(c.onGround && ad < 75 && ((view && view.shielding) || (view && view.attackType && view.attackType.includes('special'))) && Math.random() < cpuLv().grab * 1.7)`; the rest of the line unchanged.
- Pitfall: (a) every other use of `view` in cpuThink already checks `view &&` first: keep those checks; do not add a `|| t` anywhere; (b) do not touch `dist`, `ad`, `dir` (spacing reads the live target on purpose), the recovery branch or the knockdown branch; (c) keep every dice rate as it is.
- Done when: section 185: `M1-CPU-02: CPU only 5 updates old ...` and `M1-CPU-02: human raises shield 60 away ...` pass; the guard (parked 60 updates) keeps passing. G1 (the CPU-level checks, section 124, and the CPU fuzz), G2.

### 4. M1-ATK-09: clank and rebound (ROADMAP M1-ATK-09)
- Lane: Lucas | After: none (independent of item 3: different functions; checked with grep)
- Why: section 186 at df5712c: there is no hitbox-vs-hitbox test. The lower player index steps first and wins every same-update exchange: P1 jab vs P2 jab point-blank = P2 takes 5%, P1 0%; P1 jab vs P2 fsmash (same first active update) = P2 takes 5% and its fsmash is cancelled. Melee (SmashWiki "Rebound"; ROADMAP reference values): grounded hitboxes that overlap clank; damage difference <= 9 = both rebound, > 9 = only the weaker one rebounds and the stronger attack goes on; the rebounding player first freezes for the stronger attack's hitlag, then rebounds for `ceil(0.559 x (own damage + 10))` frames. Aerials never clank; a grab box wins over a hitbox (no clank).
- Change (4 blocks):
  1. `view/index-07.txt`. SEARCH `  knockdown:   { dur: 180 },   // M1-DEF-06c: lie until an input, auto getup after 180 (estimate, GDD deviations)` -> REPLACE that line plus a new line `  rebound:     { dur: 12 },                // M1-ATK-09: clank recoil; startAction passes dur = ceil(0.559 x (own damage + 10)) (SmashWiki "Rebound")`
  2. `view/index-04.txt` (actionPose). SEARCH `    case 'runbrake': return { arms: A(55, 85, 40, 95), stance: { near: 26, far: -12 }, drop: 14, tilt: 28 * p.facing };` -> REPLACE that line plus a new line `    case 'rebound': return { arms: A(150, 170, 135, 175), stance: { near: -6, far: -26 }, drop: 4, tilt: -16 * p.facing };   // M1-ATK-09: knocked back by the clank`
  3. `view/index-09.txt`. SEARCH `function simStep() {` -> REPLACE with a new constant and a new function `clankCheck()` (no arguments), then the original `function simStep() {` line. `const CLANK_RANGE = 9;   // M1-ATK-09: Melee priority range (damage difference)`. `clankCheck()` does, for every pair of players i < j:
     - "clank boxes" of a player q: none unless `q.stocks > 0 && q.hitstop === 0 && q.onGround && !q.attackAir && q.attackType`; else the list `activeHitboxes(q)` (empty outside the active frames), where entry k belongs to `attacks[q.attackType].hitboxes[k]` and its data is `atkData(q, attacks[q.attackType].hitboxes[k])`; drop entries whose data has `grab`.
     - two boxes overlap when `Math.hypot(b1.x - b2.x, b1.y - b2.y) < b1.r + b2.r`. `da` = the highest `dmg` among player i's boxes that overlap any box of j, `db` the same for j. No overlap: nothing happens.
     - else `const lag = hitlagFrames(Math.max(da, db));` player i rebounds if `da <= db + CLANK_RANGE`, player j if `db <= da + CLANK_RANGE` (difference <= 9: both; else only the weaker one). Rebound of q with its own damage d: `startAction(q, 'rebound', { dur: Math.ceil(0.559 * (d + 10)) }); q.hitstop = lag; q.vx = 0;`
     - once per clanking pair: `emit('sfx', 'block');` and `emit('particles', (x of i + x of j) / 2, (y of i + y of j) / 2 - 20, 6, 0, ['#fff', '#ffe066']);`
  4. `view/index-09.txt` (simStep). SEARCH `  players.forEach(q => { q.shieldAge = q.shielding ? (q.shieldAge || 0) + 1 : 0; if (q.pivotT > 0) q.pivotT--; });` -> REPLACE that line unchanged plus a new line `  clankCheck();   // M1-ATK-09: all hitbox-vs-hitbox clanks of this update, before any player's hits`
- Pitfall: (a) the check must run once, before the `players.forEach(p => {` step loop, not inside it (inside, P1's hit cancels P2's move before P2's boxes are seen); (b) `startAction` already ends the attack (attackFrame 0, attackType null); do not call it for the winner of a > 9 clank: its attack continues and may hit the rebounding player in the same update; (c) aerials: `p.attackAir` is true for an attack started in the air, skip those even if they land; (d) the test reads `hitstop` after the update, which the step loop has counted down once: set `q.hitstop = lag`, not `lag - 1`.
- Done when: section 186: `jab vs jab ... both rebound`, `jab (5%) vs fsmash (18%) ... only P1 rebounds`, `the rebound action has its own pose` pass; the aerial guard keeps passing. G1, G2, G5 (section 76 pose distinctness).

## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist)
1.-70. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
71. M1-CPU-01b3: DONE 7bdaa5f (verified spec run 6a14c3b).
72. M1-ATK-03: DONE 14aeda8 (verified spec run 3f4c89c).
73. M1-HIT-05 note for the drafter: `applyHit` already sends every hit away from the attacker's centre (`dir = Math.sign(victim.x - attacker.x) || attacker.facing`), so "dsmash back circle sends backward" already holds; the open part is Melee's default (send along the attacker's facing, e.g. a cross-up fair) with a per-circle `flip`, which changes many hits: the draft must list which moves keep 'away'.
74. Next (not yet specified): M1-MOV-11b (per-row table: crouch-to-jump, turnaround rows after M1-MOV-02 / 04), M1-CPU-01 part 2c (CPU tech / wall tech by input, 4-player target choice), M1-CPU-02 reaction time (draft rejected at spec run 523e338: redraft with lines). M1-MOV-02: item 4 of this pass.
75. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
76. Analog dash threshold: a touch / pad stick ramped slowly past 0.6 starts a run (section 161 probe at e1474ae). In Melee a dash needs a fast flick; a slow tilt to full is a walk. Candidate finding for M0-INPUT-02; not yet specified.
77. M0-INPUT-01 input latency audit (reviewer-side measurement in tools/browser-check.js; Chromium + Playwright available). Not an implementer item.
78. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
79. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).
80. M1-HIT-08 CPU leave rule: item 1 of this pass (M1-CPU-01b4).
82. M1-DEF-04 part b (reviewer, after item 5): the out-of-shield table as tests. Measured at af870ac: A in shield = grab (Melee), B in shield = nothing, Z = grab, side = roll, down = spot dodge, C-stick up = nothing, jump = jumpsquat, release = 15-frame `shieldrelease`; up-B OoS via jumpsquat works; up-smash OoS needs item 3.
83. (superseded by item 3, spec run df5712c) M1-CPU-02 measurement (spec run af870ac): with both players parked 120 apart for 60 frames and the human starting an fsmash, the CPU's first shield / roll / spot dodge / attack comes 4-58 frames later at every level (L1 reactFrames 40: 5, 8, 9, 10, 14 ...; L9: 4, 7, 13 ...), so non-reactive dice (shield dice, attack dice on `view.attackFrame`) answer before `reactFrames`. The draft must say which decisions read `view` only.
**[READY] count: 0** (spec run df5712c: 4 of 5 waiting drafts became items 1-4, M1-HIT-01 closed without code; 4 items for 2 lanes; when a lane empties, it drafts per owner decision 30b).
85. M1-ATK-02: DONE 71c262d (parts a-c; rapid-jab finisher left for M2 fighter kits).
86. M1-DEF-06 part c: item 2 of this pass (spec run ec8cd9a). Was: Melee lying time (lie until an input; auto getup after a maximum) together with a CPU knockdown choice in cpuThink's action branch (today the CPU gives no input in knockdown, so a longer lying time would leave it down: both must land in one item).
84. CPU platform play (after item 1): the CPU never jumps UP to a platform target either (its jump dice need `ad > 70` and aim at nothing); candidate for M1-CPU-07 / the reaction-time draft.
81. Golden frame data (section 75): regenerated at spec run 523e338, FRAMEDATA_EXPECTED emptied.

## Next for Harper to draft (in order)
1. M1-ATK-06 throw facing (bthrow turns the thrower) and grab-reversal: redraft; both CI rejections were anchor 3 (`emit('sfx', 'throw');` copied with the wrong leading spaces). Copy whole lines from view/index-07.txt.
2. M1-ATK-07 smash charge frame (`chargeFrame`): redraft; anchor 1 paraphrased the fsmash line of `attacks` (view/index-02.txt): copy it exactly.
3. M1-GRAB-03 grab vs grab, grab immunity, regrab (same-frame part DONE; read its ROADMAP entry for what is left).
4. M1-CPU-05 CPU DI and SDI by level (after item 3 lands: reactive reads go through `view`).
5. M1-MOV-11 jumps out of states (the per-row table, Backlog 74).

## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
