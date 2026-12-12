# Stick Melee Review
Reviewed commit: 8f134a6   Review time: 2026-12-12T13:35:00-06:00   Run: verify
Last spec run: 9a7e996
Health: OK (index.html 3386 lines; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 798/798 (node tests/sim.js; todo 0/7 open lines: items 26-29 assigned, [READY] 112-114, all TODO-FAIL as expected)
Roadmap: M0 48/49, M1 118/129, M2 0/70, M3 0/64, M4 0/34, M5 1/17, P 0/10
DEV_RULES violations since 9a7e996: none (one edit submission, rejected by apply-edits, one draft, state commits).
Backlog: 3 [READY] (112, 113, 114). Backlog short: 3, not 6: every unblocked M1 CPU item is now assigned or [READY]; what is left in M1 needs a design study first (M1-INP-02e Controls-screen pad capture, M1-CPU-07c Brick / Zip throw follow-ups, M1-ART-01a pose audit, M1-ENG-02 part 2 movement family: listed for Harper below) or is reviewer-side (M1-DEF-04b OoS table, M1-CPU-03 recovery rate, M1-EDGE-16 at 100 matches, M1-CPU-01 slot-0 check); M2 items wait on M2-ENG-01 / M2-ENG-02.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| M1-CPU-06b (item 26) | REJECTED, reviewer-side: resubmit unchanged | The edit is correct (its TODO line passed). The only failure was M1-CPU-04b's level 7 figure (9.4 % < 10 %), a fragile measurement, fixed in tests/sim.js this run. The rejected file applied on a copy now gives 798/798, todo 1/7. |
| M1-CPU-09b (item 24) | VERIFIED 6af14c5 | Diff is the 2 spec blocks (indented 8 / 6 spaces instead of 4: cosmetic), no test-only code; section 219 passes (covered level 10: 40 / 40 ledge-dashes with a waveland landing within 60 updates; level 9 never), promoted to check(). ROADMAP M1-CPU-09 DONE (parts a, b). |
| M1-EDGE-06 (item 25) | VERIFIED e44fc76 | Diff is the 1 spec line, no test-only code; section 232 passes (hidden -> "paused", still paused when shown, 0 updates on the first frame back, title screen unchanged), promoted to check(). ROADMAP M1-EDGE-06 DONE (local part; the online part belongs to M4). |
| Draft M1-CPU-07b (Harper) | reviewed -> Backlog 112 [READY] | Core wrong, fixed in place: the draft's dash + ftilt never combos (probe at 9a7e996: the victim lands 85-93 away); a short-hop aerial 2-9 updates after the jump press hits in hitstun at 20-50 %, nothing from 55 % (knockdown). Rewritten: one dice per grab (CPU_DTCOMBO, level 9-10, target 25-50 %), down-throw, short hop toward, nair on the first airborne update. Test section 235. |
| Seams 74448ec..9a7e996 | OK | Diff = items 22, 24, 25 only. Ledge-dash (M.ldash, before the recovery branch) and hog (M.hogGo with tLow) never run together (covered needs the target on the stage). The dash-dance timer M.ddT pauses while a branch before the neutral one runs (items 26-29) and resumes later: harmless. Headless level 7 / 10 CPU vs idle P1, 7200 updates on both stages: no NaN, longest unchanged CPU state 75 updates. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-06b -> M1-CPU-06c (items 26, 27; 27 `After: M1-CPU-06b`); Lucas = M1-CPU-07a, M1-CPU-04c (items 28, 29, `After: none`); Harper = drafting (see "Next for Harper"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time.
Base: 9a7e996 (every SEARCH text of items 26-29 and of [READY] 112-114 re-checked with `grep -cF` at 9a7e996: each occurs once; the chunk names are unchanged). Items 26-29 were written at 74448ec / 7bcc32a: where their Lane line names "item 23", "item 24" or "[READY] 105 / 108 / 109 / 111", read: items 23 and 24 are DONE (their lines are in index.html now), and 105 / 108 / 109 / 111 are items 29 / 26 / 27 / 28 of this pass. Items 26, 27, 28 and 29 all insert an `else if` branch just before the neutral branch's first line and keep that line, and item 26 also before the recovery branch's first line: after one lands, the next one's SEARCH (that line alone) still occurs once, so Benjamin and Lucas can work in parallel. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19, the fuzz invariants RDAD-2 / R634-3, the CPU damage check section 200), G2 (all fuzzes). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html and occurs there once. Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. Several items insert an `else if` branch just before the same line (cpuThink's neutral-branch head or recovery-branch head) and keep that line: after one lands, the next one's SEARCH (that line alone) still occurs once.
Items 1-25 are DONE and verified: do not resubmit them. Open this pass: items 26, 27, 28 and 29.
### 1. M1-EDGE-12: DONE 7e7797a (verified at verify run 130f1f9; do not resubmit) - hits tested after every player has stepped
### 2. M1-HIT-04a: DONE 4cf90ce (verified at a3481a8; do not resubmit) - sleep hits (ROADMAP M1-HIT-04, part a)
- Lane: Lucas | DONE. Its code (`asleep` in ACTIONS, `sleepFrames`, the applyHit sleep block, the actionInput mash branch, the `asleep` pose) is what items 4 and 5 build next to.

### 3. M1-ART-03: DONE a84e799 (verified at verify run 130f1f9; do not resubmit) - light shield drawn paler
### 4. M1-HIT-04b: DONE 6b96b78 (verified at spec run 8c9e894; do not resubmit) - stun hits

### 5. M1-HIT-04c: DONE c9d5dd4 (verified at 1014e4b; do not resubmit) - freeze hits

### 6. M1-MOV-13: DONE 0af98af (verified at dc66499; do not resubmit) - air jumps with falling heights

### 7. M1-HIT-04e: DONE 6478b03 (verified at spec run 8c9e894; do not resubmit) - fire and darkness hit sparks

### 8. M1-HUD-04d: DONE 7c751e5 (verified at 1014e4b; do not resubmit) - training input display

### 9. M1-CPU-10a: DONE 45c959c (verified at verify run bb636ac; do not resubmit) - training Tech option
### 10. M1-ART-02a: DONE 4881f34 (verified at spec run e17af88; do not resubmit) - status effect visuals
### 11. M1-ART-02b: DONE 90c0da7 (verified at verify run dcdab20; do not resubmit) - electric skeleton flicker
### 12. M1-CPU-10b: DONE f4edc2d (verified at verify run 8dc2514; do not resubmit) - training DI option

### 13. M1-MOV-09: DONE 1c02335 (verified at verify run 377f606; do not resubmit) - moonwalk
### 14. M1-CPU-09a: DONE c9478a3 (verified at verify run dff0eeb; do not resubmit) - covered ledge getup avoidance
### 15. M1-CPU-10c: DONE d292777 (verified at verify run 40f88d5; do not resubmit) - training OoS option
### 16. M1-CPU-10e: DONE dd8c6db (verified at spec run 7bcc32a; do not resubmit) - training Recover option
### 17. M1-CPU-04a: DONE 3624950 (verified at verify run 377f606; do not resubmit) - CPU L-cancel rate by level
### 18. M1-CPU-08b: DONE 286a549 (verified at verify run dff0eeb; do not resubmit) - CPU shield drop
### 19. M1-CPU-10d: DONE a80ef9a (verified at verify run 3766ab6; do not resubmit) - training CPU "dashdance"
### 20. M1-HIT-04d: DONE debb53a (verified at verify run 3766ab6; do not resubmit) - bury hits
### 21. M1-CPU-10f: DONE 7ba7e2d (verified at verify run eb255f1; do not resubmit) - training CPU mode "runaway"
### 22. M1-CPU-04b: DONE 0d15853 (verified at verify run e5a1eb8; do not resubmit) - a level >= 7 CPU dash-dances at the edge of range (ROADMAP M1-CPU-04, part b; spec run 7bcc32a; section 227; moved from Backlog 107 at verify run 3766ab6)
### 23. M1-CPU-06a: DONE b416ba3 (verified at verify run 5d42274; do not resubmit) - a level >= 6 CPU hogs the ledge against a low recovery
### 24. M1-CPU-09b: DONE 6af14c5 (verified at spec run 9a7e996; do not resubmit) - a level 10 CPU ledge-dashes when the getup is covered
### 25. M1-EDGE-06: DONE e44fc76 (verified at spec run 9a7e996; do not resubmit) - a hidden tab pauses a local match
### 26. M1-CPU-06b: a level >= 8 CPU jumps out and hits a high recovery with fair / bair (ROADMAP M1-CPU-06, part b; Harper's draft proposals/done/M1-CPU-06b.md, rewritten at spec run 74448ec; section 228; moved from Backlog 108 at spec run 9a7e996)
- Lane: Benjamin (chain, 1 of 2) | After: none (RESUBMIT: `edits/rejected/20261212-191522-M1-CPU-06b.md` is correct; create `edits/M1-CPU-06b.md` again with the same blocks. It was rejected only by a fragile M1-CPU-04b test, fixed at verify run 8f134a6. Edit sites, all once at 74448ec: the `const COMBO_DI_KB = 100;` line in `view/index-08.txt`; in cpuThink (`view/index-09.txt`) the `  const cpuOffstage = ...` line, the recovery branch's first line and the neutral branch's first line. Item 24 (M1-CPU-09b) also inserts before the recovery line and item 23 / [READY] 105 / 109 / 111 before the neutral line; each keeps the line: copy the SEARCH text from index.html as it is when you write the file)
- Why: section 228 at 74448ec: on FD with the opponent held 100 units off the left ledge, feet 40 above the stage top (not helpless), a CPU standing 80-194 in never hits it in 90 updates at levels 5, 8, 9, 10 (it runs to the edge; the recovery branch brings it straight back). Probe (scripted at 74448ec): running at the edge, a short hop pressed 45-60 units before it with the stick toward the target, then A with the stick toward it once |dx| < 45 and |dy| < 50: a fair hits targets 40-160 units out at that height; a full hop flies over them. ROADMAP M1-CPU-06: offstage fair / bair, never offstage below the stage without a double jump.
- Change (4 blocks):
  1. `view/index-08.txt`. SEARCH the whole line `const COMBO_DI_KB = 100;   // M1-CPU-05: level >= 8 CPUs combo-DI hits weaker than this KB (estimate)` -> REPLACE with that line followed by `const CPU_EDGEAIR = [0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9], EDGEAIR_T = 24, EDGEAIR_X = 140;   // M1-CPU-06b: offstage-aerial dice by level, longest chase in updates, farthest out from the corner (estimates, GDD deviations)`.
  2. `view/index-09.txt` (cpuThink, 2 spaces). SEARCH `  const cpuOffstage = !c.onGround && !c.ledge && (c.x < stage.x + 10 || c.x > stage.x + stage.w - 10);` -> REPLACE with the original line followed by:
     ```
       const tHigh = t.stocks > 0 && !t.onGround && !t.ledge && t.y + 40 < stage.y && (t.x < stage.x || t.x > stage.x + stage.w);   // M1-CPU-06b: the target is offstage beside the stage, feet above the stage top
       if (!tHigh || !cpuEnabled) M.egGo = null; else if (M.egGo == null) M.egGo = !dummy && cpuLevelNum() >= 8 && Math.random() < CPU_EDGEAIR[cpuLevelNum() - 1];   // one dice per time the target is out there
       if (c.onGround || c.ledge || c.hitstun > 0) M.egT = 0;
     ```
  3. Same chunk. SEARCH the recovery branch's first line `  } else if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {` -> REPLACE with these 5 lines followed by the original line:
     ```
       } else if (cpuEnabled && M.egT > 0 && !c.onGround && !c.ledge && c.hitstop === 0 && c.hitstun === 0 && c.y + 40 < stage.y && c.x > stage.x - EDGEAIR_X && c.x < stage.x + stage.w + EDGEAIR_X) {   // M1-CPU-06b: airborne edgeguard; below the stage top or too far out the recovery branch takes over (double jump kept)
         M.egT--;
         const ex = t.x - c.x, ed = Math.sign(ex) || c.facing;
         cpuStick(inp, Math.abs(ex) > 20 ? ed : 0, 0);
         if (c.attackFrame === 0 && Math.abs(ex) < 45 && Math.abs(t.y - c.y) < 50) { cpuStick(inp, ed * 0.5, 0); inp.attackPressed = true; M.egT = 0; }   // stick toward the target: fair when facing it, bair when not
     ```
  4. Same chunk. SEARCH the neutral branch's first line `  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {` -> REPLACE with these 4 lines followed by the original line:
     ```
       } else if (cpuEnabled && M.egGo && tHigh && c.onGround && (actionable(c) || c.jumpsquat > 0) && c.stocks > 0) {   // M1-CPU-06b: run to the near edge, short hop out at the target
         const toT = t.x < stage.x ? -1 : 1, edge = toT < 0 ? stage.x : stage.x + stage.w;
         cpuStick(inp, toT, 0);
         if (c.jumpsquat > 0) M.egT = EDGEAIR_T; else if ((edge - c.x) * toT < 50) { inp.jump = inp.jumpPressed = true; M.egT = EDGEAIR_T; }   // jump released at once = short hop
     ```
- Pitfall: (a) a SHORT hop: press jump for one update and never hold it (a full hop flies over the target); (b) block 2's reset line clears `M.egT` on the ground, so block 4 sets it again every jumpsquat update; the air branch (block 3) runs from the first airborne update; (c) block 3 goes BEFORE the recovery branch, block 4 BEFORE the neutral branch (their anchors); (d) the aerial is A with the stick toward the target: controlPlayer picks fair when facing it and bair when not; (e) `cpuLevelNum() >= 8 &&` before `Math.random()` so levels 1-7 draw no extra random numbers; a training dummy never edgeguards (`!dummy`).
- Done when: section 228's `M1-CPU-06b:` TODO line passes (level 10 >= 14 / 20, level 8 4-16 / 20 hits within 90 updates, no stock lost in 300 updates; CPU_EDGEAIR) and its guard (level 5 never hits, no SD). G1 (incl. section 200), G2.
### 27. M1-CPU-06c: a level >= 7 CPU waits in from the ledge and punishes the getup / roll (ROADMAP M1-CPU-06, part c; Harper's draft proposals/done/M1-CPU-06c.md, rewritten at spec run 74448ec; section 229; moved from Backlog 109 at spec run 9a7e996)
- Lane: Benjamin (chain, 2 of 2) | After: M1-CPU-06b (edit sites, all once at 74448ec: the `const LEDGE_COVER_X = 90;` line in `view/index-08.txt`; in cpuThink (`view/index-09.txt`) the `  M.delay.push({ ...` line and the neutral branch's first line. Item 23 and [READY] 105 / 108 / 111 also insert lines just before that neutral line and keep it: copy the SEARCH text from index.html as it is when you write the file)
- Why: section 229 at 74448ec: with the opponent hanging on the left ledge of FD for 30 updates and then getting up (even trials) or rolling in (odd), a CPU that started 150-245 in stands anywhere from offstage to 32 in, and hits it within 8 updates of the end of the option's intangibility in 0 / 20 trials at level 7 and 4 / 20 at level 10. Probe (scripted at 74448ec): a down-smash started when 8 or fewer intangible frames are left, from 50-74 units in from the corner, hits the getup (ends 34 in) and the roll (ends 90 in) on their first vulnerable frame (its circles at +-40 cover both); walking to 62 in (full stick while > 40 away, 0.5 within, stop within 10) settles at 54-70 in and never leaves the ground. ROADMAP M1-CPU-06: "stand and punish the getup".
- Change (3 blocks):
  1. `view/index-08.txt`. SEARCH the whole line `const LEDGE_COVER_X = 90;   // M1-CPU-09a: an actionable grounded opponent this close to the ledge corner (stage side) covers the getup (estimate)` -> REPLACE with that line followed by `const CPU_LPUNISH = [0, 0, 0, 0, 0, 0, 0.5, 0.65, 0.8, 0.95], LEDGE_PUNISH_X = 62;   // M1-CPU-06c: getup-punish dice per hang by level; where to wait, units in from the ledge corner (estimates, GDD deviations)`.
  2. `view/index-09.txt` (cpuThink, 2 spaces). SEARCH `  M.delay.push({ x: t.x, y: t.y, attackFrame: t.attackFrame, attackType: t.attackType, onGround: t.onGround, vy: t.vy, shielding: t.shielding });` -> REPLACE with these 3 lines:
     ```
       M.delay.push({ x: t.x, y: t.y, attackFrame: t.attackFrame, attackType: t.attackType, onGround: t.onGround, vy: t.vy, shielding: t.shielding, act: t.action ? t.action.type : null });   // M1-CPU-06c: act = the target's action type, seen reactFrames late through `view`
       const tLedgeOpt = t.ledge || !!(t.action && (t.action.type === 'ledgegetup' || t.action.type === 'ledgeroll'));   // M1-CPU-06c: hanging, or getting up / rolling in from the ledge
       if (!tLedgeOpt || !cpuEnabled) M.lpGo = null; else if (M.lpGo == null) M.lpGo = !dummy && cpuLevelNum() >= 7 && Math.random() < CPU_LPUNISH[cpuLevelNum() - 1];   // one dice per hang
     ```
  3. Same chunk (2 spaces). SEARCH the neutral branch's first line `  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {` -> REPLACE with these 5 lines followed by the original line:
     ```
       } else if (cpuEnabled && M.lpGo && tLedgeOpt && c.onGround && actionable(c) && c.stocks > 0 && t.stocks > 0) {   // M1-CPU-06c: wait LEDGE_PUNISH_X in from the target's ledge; down-smash as its getup / roll intangibility runs out
         const side = ledgeSide(t), spot = (side < 0 ? stage.x : stage.x + stage.w) - side * LEDGE_PUNISH_X, off = spot - c.x;
         if (Math.abs(off) > 10) cpuStick(inp, Math.sign(off) * (Math.abs(off) > 40 ? 1 : 0.5), 0);
         const a = t.action;
         if (view && (view.act === 'ledgegetup' || view.act === 'ledgeroll') && a && a.inv && a.t >= a.inv[1] - 8 && !c.shielding) { cpuStick(inp, 0, 0); inp.cstick = { x: 0, y: 1 }; }   // C-stick down = down-smash; its circles at +-40 cover the getup (34 in) and the roll (90 in) end spots
     ```
- Pitfall: (a) block 2 keeps every existing field of the push and only adds `act`; `view` is that queue's reactFrames-old entry, so the CPU reacts late at low levels; (b) the down-smash waits for `a.t >= a.inv[1] - 8` (ledgeOptions puts `inv` on the ledge action): earlier it ends before the intangibility does; (c) no shield in the branch (`inp.shield` stays false, so a held shield is released; C-stick while shielding would roll); (d) `ledgeSide(t)` is the target's side; the spot is on the stage side (`- side * LEDGE_PUNISH_X`); (e) `cpuLevelNum() >= 7 &&` before `Math.random()`.
- Done when: section 229's `M1-CPU-06c:` TODO line passes (level 10 >= 15 / 20, level 7 6-17 / 20 punishes within 8 updates of the end of the intangibility, no stock lost; CPU_LPUNISH, LEDGE_PUNISH_X) and its guard (level 5 <= 4 / 20). G1 (incl. section 200), G2.
### 28. M1-CPU-07a: a level >= 8 CPU tech-chases with a grab (ROADMAP M1-CPU-07, part a "tech chase"; spec run 74448ec; section 233; moved from Backlog 111 at spec run 9a7e996)
- Lane: Lucas | After: none (edit sites, all once at 74448ec: `function cpuLv() { return CPU_LEVELS10[cpuLevelNum() - 1]; }` in `view/index-08.txt`; in cpuThink (`view/index-09.txt`) the `  if (c.onGround) M.giveUp = false;` line and the neutral branch's first line. Item 23 (M1-CPU-06a) and [READY] 105 / 108 / 109 also insert lines just before that neutral line and keep it: copy the SEARCH text from index.html as it is when you write the file; the order of those inserted `else if` branches does not matter)
- Why: section 233 at 74448ec: when the opponent 80-175 units away techs in place or tech-rolls toward / away, a CPU grabs or hits it within 8 updates of the end of the tech's intangibility in 3-4 / 20 trials at levels 5, 8 and 10 (only random neutral attacks). Probe (scripted at 74448ec): standing 25-45 units from where the tech ends (in place: its x; a tech roll: x + dir x 3.2 per remaining moving frame), facing it, a grab pressed when 3 frames of intangibility are left catches every tech; pressed 7 or more frames early it whiffs. ROADMAP M1-CPU-07: "Tech chase: wait at the predicted position and react to the option with reactFrames", success >= 40% at level 10.
- Change (3 blocks):
  1. `view/index-08.txt`. SEARCH `function cpuLv() { return CPU_LEVELS10[cpuLevelNum() - 1]; }` -> REPLACE with the original line followed by `const CPU_TECHCHASE = [0, 0, 0, 0, 0, 0, 0, 0.5, 0.7, 0.9], TC_GAP = 30;   // M1-CPU-07a: tech-chase dice by level; grab spacing from the tech's end spot (estimates, GDD deviations)`
  2. `view/index-09.txt` (cpuThink, 2 spaces of indent). SEARCH `  if (c.onGround) M.giveUp = false;` -> REPLACE with the original line followed by:
     ```
       const tTech = !!(t.action && (t.action.type === 'tech' || t.action.type === 'techroll'));   // M1-CPU-07a: the target is teching (in place or rolling)
       if (!tTech || !cpuEnabled) { M.tcGo = null; M.tcT = 0; } else { M.tcT = (M.tcT || 0) + 1; if (M.tcGo == null) M.tcGo = !dummy && cpuLevelNum() >= 8 && Math.random() < CPU_TECHCHASE[cpuLevelNum() - 1]; }   // one dice per tech; tcT = updates the CPU has watched it
     ```
  3. Same chunk (2 spaces). SEARCH the neutral branch's first line `  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {` -> REPLACE with these 7 lines followed by the original line:
     ```
       } else if (cpuEnabled && M.tcGo && tTech && c.onGround && actionable(c) && c.stocks > 0 && t.stocks > 0) {   // M1-CPU-07a: tech chase: close in, read the tech after reactFrames, grab as its intangibility ends
         const a = t.action, inv = (a.inv || actionData(t, a.type).inv || [0, 0])[1];
         const goal = M.tcT >= rf && a.type === 'techroll' ? t.x + a.dir * 3.2 * Math.max(0, a.dur - 4 - Math.max(a.t, 3)) : t.x;   // before the read: where it is; after: where the tech roll ends (3.2 per moving frame, frames 3 .. dur-4)
         const side = Math.sign(goal - c.x) || c.facing, off = goal - side * TC_GAP - c.x;
         if (Math.abs(off) > 8) cpuStick(inp, Math.sign(off) * (Math.abs(off) > 40 ? 1 : 0.5), 0);
         else if (c.facing !== side) cpuStick(inp, side * 0.5, 0);   // in place: turn to face the spot
         if (M.tcT >= rf && a.t >= inv - 3 && c.facing === side && Math.abs(goal - c.x) < 50) inp.grabPressed = true;
     ```
- Pitfall: (a) the branch goes BEFORE the neutral branch (its anchor) so the neutral dice never run during a tech chase; (b) the grab waits for BOTH `M.tcT >= rf` (the reaction time; `rf` is cpuThink's existing `const rf = cpuLv().reactFrames || 20`) and `a.t >= inv - 3` (3 intangible frames left): pressing earlier whiffs on the intangibility; (c) a tech's `inv` is in ACTIONS (`tech` [0, 20], `techroll` [0, 22]), not on the action object, hence `a.inv || actionData(t, a.type).inv`; (d) 3.2 is the tech-roll speed in stepAction's `case 'roll': case 'techroll':` code; (e) `cpuLevelNum() >= 8 &&` before `Math.random()` so levels 1-7 draw no extra random numbers.
- Done when: section 233's `M1-CPU-07a:` TODO line passes (level 10 >= 13 / 20, level 8 6-17 / 20 caught within 8 updates of the end of the intangibility; CPU_TECHCHASE, TC_GAP) and its guard (level 5 <= 5 / 20). G1 (incl. the CPU damage check, section 200), G2.
### 29. M1-CPU-04c: a level >= 8 CPU wavedashes out of shield after a blocked hit (ROADMAP M1-CPU-04, part c; spec run 7bcc32a; section 225; moved from Backlog 105 at spec run 9a7e996)
- Lane: Lucas | After: none (edit sites, all once at 7bcc32a: `function cpuLevelNum() {` in `view/index-08.txt`; the `  if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;` line and the neutral branch's first line in `view/index-09.txt`. item 23 (M1-CPU-06a, was [READY] 104) and [READY] 108 / 109 / 111 insert next to the same lines and keeps them, so the two apply in either order: copy the SEARCH text from index.html as it is when you write the file)
- Why: section 225 at 7bcc32a: a CPU that blocks a jab (a training shield dummy turned into a normal level-L CPU as the shieldstun starts) never air-dodges in the 20 updates after the shieldstun ends: 0 / 40 at levels 5, 8 and 10. Probe (scripted input at 7bcc32a): jump, then on the first airborne update stick (0.9 x away, 0.45) + shield = an `airdodge` and a `landing` slide 64-81 units; the same press during jumpsquat is eaten (no air dodge). ROADMAP M1-CPU-04: wavedash OoS when the shield is pressured at level >= 8.
- Change (3 blocks):
  1. `view/index-08.txt`. SEARCH `function cpuLevelNum() {` -> REPLACE with `const CPU_WDOOS = [0, 0, 0, 0, 0, 0, 0, 0.4, 0.6, 0.8];   // M1-CPU-04c: chance to wavedash out of shield after a blocked hit, by level (estimate, GDD deviations)` followed by the original line.
  2. `view/index-09.txt` (2 spaces of indent). SEARCH `  if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;   // keep holding shield through shieldstun` -> REPLACE with the original line followed by `  if (c.shieldStun > 0 && c.onGround && c.shielding) M.wdArm = true; else if (M.wdArm && c.shieldStun === 0) { M.wdArm = false; if (!dummy && cpuEnabled && c.onGround && cpuLevelNum() >= 8 && Math.random() < CPU_WDOOS[cpuLevelNum() - 1]) { M.wdo = Math.sign(t.x - c.x) || -c.facing; M.wdJ = false; M.wdT = 0; } }   // M1-CPU-04c: one dice per blocked hit, on the first update after the shieldstun`
  3. Same chunk (2 spaces). SEARCH `  } else if (cpuEnabled && !c.ledge && c.stocks > 0 && t.stocks > 0 && c.hitstop === 0 && c.hitstun === 0 && c.attackFrame === 0 && c.shieldStun === 0 && !c.helpless) {` -> REPLACE with these 4 lines followed by the original line:
     ```
       } else if (cpuEnabled && M.wdo && !c.ledge && c.hitstop === 0 && c.hitstun === 0) {   // M1-CPU-04c: wavedash out of shield: jump at once, then air-dodge down and away on the first airborne update
         if (++M.wdT > 15) M.wdo = 0;
         else if (c.onGround && c.jumpsquat === 0 && !M.wdJ) { inp.jump = inp.jumpPressed = true; M.wdJ = true; }
         else if (!c.onGround) { cpuStick(inp, -M.wdo * 0.9, 0.45); inp.shield = true; M.wdo = 0; }
     ```
- Pitfall: (a) the air dodge is pressed on the first update with `!c.onGround`, never during jumpsquat (eaten there); (b) `M.wdo` points TOWARD the target, so the stick is `-M.wdo` (away); (c) `cpuLevelNum() >= 8 &&` before `Math.random()` keeps levels 1-7 free of extra random numbers; (d) leave cpuThink's last line (`inp.shieldPressed = ...`) as it is: it turns the `inp.shield` of block 3 into the air-dodge press.
- Done when: section 225's `M1-CPU-04c:` TODO line passes (level 10 >= 24 / 40, level 8 6-26 / 40 wavedashes; CPU_WDOOS) and its guard (level 5 never). G1, G2.
## Backlog (not this pass: the next few ROADMAP.md items in order; [READY] = spec + TODO tests exist; up to 6, owner decision 31)
1.-70. (verified, or moved into a pass). Specs that say "in `update()`" mean `simStep()`; `SFX.x()` in the sim means `emit('sfx', 'x')`; any code that adds percent goes through the staled amount and the 999 cap.
71. M1-CPU-01b3: DONE 7bdaa5f (verified spec run 6a14c3b).
72. M1-ATK-03: DONE 14aeda8 (verified spec run 3f4c89c).
73. M1-HIT-05 (draft rejected at spec run d7a0cbf, see ROADMAP status) note for the drafter: `applyHit` already sends every hit away from the attacker's centre (`dir = Math.sign(victim.x - attacker.x) || attacker.facing`), so "dsmash back circle sends backward" already holds; the open part is Melee's default (send along the attacker's facing, e.g. a cross-up fair) with a per-circle `flip`, which changes many hits: the draft must list which moves keep 'away'.
74. Next (not yet specified): M1-MOV-11b (per-row table: crouch-to-jump, turnaround rows after M1-MOV-02 / 04), M1-CPU-01 part 2c (CPU tech / wall tech by input, 4-player target choice), M1-CPU-02 reaction time (draft rejected at spec run 523e338: redraft with lines). M1-MOV-02: item 4 of this pass.
75. M1-MOV-09 moonwalk: NOT ready. Measured at f99fd1b: rotating the stick forward -> down -> back during an initial dash starts `slide` on the down edge, 0 units backward; the check 'Down while dashing = slide' must keep passing, so the spec must decide how a down-back rotation bypasses the slide.
76. Analog dash threshold: a touch / pad stick ramped slowly past 0.6 starts a run (section 161 probe at e1474ae). In Melee a dash needs a fast flick; a slow tilt to full is a walk. Candidate finding for M0-INPUT-02; not yet specified.
77. M0-INPUT-01 input latency audit (reviewer-side measurement in tools/browser-check.js; Chromium + Playwright available). Not an implementer item.
78. Audit of the 12-06 unassigned "Batch" commits (`dca55fc`..`0a0066b`, `36dbe7f`, `d62bbc7`, `63bafa2`) against ROADMAP specs before any is marked DONE.
79. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle (M2-ENG-01).
80. M1-HIT-08 CPU leave rule: item 1 of this pass (M1-CPU-01b4).
82. M1-DEF-04 part b (reviewer, after item 5): the out-of-shield table as tests. Measured at af870ac: A in shield = grab (Melee), B in shield = nothing, Z = grab, side = roll, down = spot dodge, C-stick up = nothing, jump = jumpsquat, release = 15-frame `shieldrelease`; up-B OoS via jumpsquat works; up-smash OoS needs item 3.
83. (superseded by item 3, spec run df5712c) M1-CPU-02 measurement (spec run af870ac): with both players parked 120 apart for 60 frames and the human starting an fsmash, the CPU's first shield / roll / spot dodge / attack comes 4-58 frames later at every level (L1 reactFrames 40: 5, 8, 9, 10, 14 ...; L9: 4, 7, 13 ...), so non-reactive dice (shield dice, attack dice on `view.attackFrame`) answer before `reactFrames`. The draft must say which decisions read `view` only.
**[READY] count: 3** (112, 113, 114 new at spec run 9a7e996; 105, 108, 109, 111 moved into the lanes as items 29, 26, 27, 28 at spec run 9a7e996). Order for freshness (31b): 112, 113, 114: none of their edit sites is touched by an open lane item (items 26-29 insert before the recovery / neutral branch heads and after the `cpuOffstage`, `giveUp`, `M.delay.push`, `shieldStun` lines and several constants, all different lines); 113 and 114 edit different lines of the same pad loop, so either order applies. Backlog short: 3, not 6 (see the header).
112. [READY] M1-CPU-07b: a level >= 9 CPU follows its down-throw with a short-hop nair (ROADMAP M1-CPU-07, part b; Harper's draft proposals/done/M1-CPU-07b.md, rewritten at spec run 9a7e996; section 235)
- Lane: Benjamin (after his open items) or Lucas | After: none (edit sites, all once at 9a7e996 and touched by no open lane item or other [READY] item: the `const CPU_HOG = ...` line in `view/index-08.txt`; in cpuThink (`view/index-09.txt`) the `  if (c.ledge || c.onGround) M.hogT = 0;` line, the action branch's `hold` line and the ledge-hog branch's first line)
- Why: section 235 at 9a7e996: a CPU holding a grabbed Stick at 25-50 % throws at random (down-throw about 1 in 4) and lands a 2nd hit while the victim is still in hitstun in 4 / 24 trials at level 10, 5 / 24 at level 9. ROADMAP M1-CPU-07: "a level-10 Stick CPU lands a 2+ hit true combo after a dthrow". Probe (scripted input at 9a7e996, Stick on Stick, FD, no DI): after a down-throw the thrower is actionable on update 28 with the victim 74-76 units away, airborne, 14 updates of hitstun left; a short hop toward it with nair / fair / uair pressed 2-9 updates after the jump press hits it in hitstun at 20-50 % every time; a grounded dash + ftilt never reaches (the draft's idea); from 55 % the victim lands in knockdown (the tech chase, M1-CPU-07a, takes over).
- Change (4 blocks):
  1. `view/index-08.txt`. SEARCH the whole line `const CPU_HOG = [0, 0, 0, 0, 0, 0.3, 0.45, 0.6, 0.75, 0.9], HOG_DRIFT = 12;   // M1-CPU-06a: hog dice per opponent recovery by level; updates of drift back after running off (estimates, GDD deviations)` -> REPLACE with that line followed by `const CPU_DTCOMBO = [0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.9], DTC_LO = 25, DTC_HI = 50;   // M1-CPU-07b: down-throw follow-up dice per grab by level; target percent range (estimates, GDD deviations)`
  2. `view/index-09.txt` (cpuThink, 2 spaces of indent). SEARCH `  if (c.ledge || c.onGround) M.hogT = 0;` -> REPLACE with the original line followed by `  if (!(c.action && c.action.type === 'hold')) M.dtGo = null; if (!c.action && t.hitstun === 0) M.dtF = 0;   // M1-CPU-07b: one dice per grab; the follow-up ends when the target leaves hitstun`
  3. Same chunk, action branch (4 spaces). SEARCH `    if (a.type === 'hold' && a.t > 15 + Math.floor(Math.random() * 25)) {` (the start of the line; the SEARCH text is that start only, it occurs once) -> REPLACE with these 3 lines (the third one is the original start with `else ` in front; the rest of the original line stays as it is):
     ```
         if (a.type === 'hold' && M.dtGo == null) M.dtGo = !dummy && cpuLevelNum() >= 9 && t.hp >= DTC_LO && t.hp <= DTC_HI && Math.random() < CPU_DTCOMBO[cpuLevelNum() - 1];   // M1-CPU-07b
         if (a.type === 'hold' && M.dtGo) { if (a.t >= 6) { cpuStick(inp, 0, 1); M.dtF = 1; } }   // down-throw (stick down); dtF: follow up once free
         else if (a.type === 'hold' && a.t > 15 + Math.floor(Math.random() * 25)) {
     ```
  4. Same chunk (2 spaces). SEARCH the ledge-hog branch's first line `  } else if (cpuEnabled && M.hogGo && tLow && c.onGround && actionable(c) && !c.shielding && c.stocks > 0) {   // M1-CPU-06a: ledge hog: dash off the near edge (a walk teeters); the recovery branch drifts it back onto the ledge` -> REPLACE with these 4 lines followed by the original line:
     ```
       } else if (cpuEnabled && M.dtF && !c.action && c.hitstop === 0 && c.hitstun === 0 && t.hitstun > 0) {   // M1-CPU-07b: after the down-throw: short hop toward the target, nair on the first airborne update
         cpuStick(inp, Math.sign(t.x - c.x) || c.facing, 0);
         if (c.onGround && actionable(c)) inp.jump = inp.jumpPressed = true;   // pressed for one update = short hop
         else if (!c.onGround && c.attackFrame === 0) { cpuStick(inp, 0, 0); inp.attackPressed = true; M.dtF = 0; }   // neutral stick + A = nair
     ```
- Pitfall: (a) block 3 keeps the original random-throw line as the `else if` (so levels 1-8 and percents outside 25-50 throw as before, and `cpuLevelNum() >= 9 &&` before `Math.random()` adds no random numbers below level 9); (b) the throw needs `a.t >= 6` (the hold ignores a throw input before that); (c) a SHORT hop: jump pressed on one update only, never held; (d) block 4 goes BEFORE the ledge-hog branch (its anchor), so the hog and neutral branches never run during the follow-up; (e) `t.hp` is the target's percent, `t.hitstun` its hitstun counter.
- Done when: section 235's `M1-CPU-07b:` TODO line passes (level 10 >= 15 / 24, level 9 8-22 / 24 combos; CPU_DTCOMBO, DTC_LO, DTC_HI) and its guard (level 8 <= 8 / 24). G1 (incl. the CPU damage check, section 200), G2.
113. [READY] M1-INP-02c: pad button bindings in `settings.bindings.pad` (ROADMAP M1-INP-02, "pad bindings", part 1: data and use; the Controls-screen capture is part 2, M1-INP-02e; spec run 9a7e996; section 236)
- Lane: Lucas or Benjamin | After: none (edit sites, all once at 9a7e996: `const PAD_LAYOUT_KEYS = Object.keys(PAD_LAYOUTS);` and `  if (raw.touchStick === 'floating' || raw.touchStick === 'fixed') out.touchStick = raw.touchStick;` in `view/index-08.txt`; `      const lay = padLayout(), any = list => list.some(b);` in `view/index-06.txt`. [READY] 114 edits other lines of the same pad loop)
- Why: section 236 at 9a7e996: pad buttons come only from PAD_LAYOUTS (GameCube / A-B swap); `settings.bindings` holds keyboard sets only and sanitizeSettings drops any other set, so a player cannot put jump on button 0. ROADMAP M1-INP-02 / owner decision 14: full button remapping, pad included.
- Change (3 blocks):
  1. `view/index-08.txt`. SEARCH `const PAD_LAYOUT_KEYS = Object.keys(PAD_LAYOUTS);` -> REPLACE with the original line followed by these 2 lines:
     ```
     const PAD_BIND_ACTIONS = ['attack', 'special', 'jump', 'grab'];   // M1-INP-02c: pad actions a player can rebind (standard-mapping button indices)
     function activePadMap() { const out = Object.assign({}, padLayout()), b = settings.bindings && settings.bindings.pad; if (b) for (const a of PAD_BIND_ACTIONS) if (Array.isArray(b[a])) out[a] = b[a]; return out; }   // the layout with settings.bindings.pad applied
     ```
  2. Same chunk, sanitizeSettings. SEARCH `  if (raw.touchStick === 'floating' || raw.touchStick === 'fixed') out.touchStick = raw.touchStick;` -> REPLACE with this line followed by the original line:
     `  if (out.bindings && raw.bindings.pad && typeof raw.bindings.pad === 'object') { out.bindings.pad = {}; for (const a of PAD_BIND_ACTIONS) { const l = raw.bindings.pad[a]; if (Array.isArray(l) && l.length >= 1 && l.length <= 4 && l.every(i => Number.isInteger(i) && i >= 0 && i <= 15 && i !== 6 && i !== 7 && i !== 9)) out.bindings.pad[a] = l.slice(); } }   // M1-INP-02c: button lists; 6 / 7 = analog shield triggers, 9 = Start`
  3. `view/index-06.txt` (sampleP1Input, 6 spaces). SEARCH `      const lay = padLayout(), any = list => list.some(b);` -> REPLACE with `      const lay = activePadMap(), any = list => list.some(b);   // M1-INP-02c: pad bindings over the layout`
- Pitfall: (a) `out.bindings` exists only when the saved settings had a `bindings` object, hence the `out.bindings &&` guard; (b) leave padLayout() and the title's `m-pad` cycling as they are: the menus keep A = 0 / B = 1 (pollPadButtons does not use activePadMap); (c) both pads in 2P use the same pad set, like padLayout() today; (d) buttons 6 / 7 stay the shield triggers.
- Done when: section 236's `M1-INP-02c:` TODO line passes (bound button 0 jumps, button 3 jabs, button 2 still neutral B; sanitize keeps / drops as listed; activePadMap() merges). G1, G2 (gamepad fuzz), G4, G8 (persists through sanitizeSettings).
114. [READY] M1-INP-02d: analog pad triggers give a light shield (ROADMAP M1-INP-02 "light shield" on pad, and M1-DEF-01's spec "p.shieldPress 0.3-1.0 from analog triggers"; spec run 9a7e996; section 237)
- Lane: Lucas or Benjamin | After: none (edit sites, all once at 9a7e996, `view/index-06.txt`: `  let gpAttack = false, ...`, `      gpShield = gpShield || ...` and `    shieldPress: ...`; no open lane item touches sampleP1Input; [READY] 113 edits the `const lay = padLayout()` line of the same loop, a different line)
- Why: section 237 at 9a7e996: pad trigger 6 at value 0.45 raises a hard shield (input.shieldPress 1, radius 42 at 60 HP, drain 0.28 per update), the same as a full press. Melee: shield size, drain, shield damage and shieldstun follow the trigger depth (SmashWiki "Shield"); only the keyboard light key (M1-DEF-01a) gives a light shield today.
- Change (3 blocks, `view/index-06.txt`, sampleP1Input):
  1. SEARCH `  let gpAttack = false, gpSpecial = false, gpJump = false, gpGrab = false, gpShield = false, cstick = null, cstickHeld = null;` -> REPLACE with the same line with `, gpPress = 0` added before the `;` (gpPress = the deepest trigger value of the pad that drives this player).
  2. SEARCH `      gpShield = gpShield || bv(6) > STICK.trigger || bv(7) > STICK.trigger;` -> REPLACE with `      gpShield = gpShield || bv(6) > STICK.trigger || bv(7) > STICK.trigger; gpPress = Math.max(gpPress, bv(6) || 0, bv(7) || 0);   // M1-INP-02d: analog trigger depth`
  3. SEARCH `    shieldPress: any(KM.lightShield || []) && !(any(KM.shield) || T.shield || gpShield) ? SHIELD_LIGHT_PRESS : 1,   // M1-DEF-01a: 1 = hard; the light key alone = Melee's lightest press` -> REPLACE with `    shieldPress: any(KM.shield) || T.shield ? 1 : gpShield ? Math.min(1, Math.max(SHIELD_LIGHT_PRESS, gpPress)) : any(KM.lightShield || []) ? SHIELD_LIGHT_PRESS : 1,   // M1-DEF-01a / M1-INP-02d: hard key or touch S = 1; else the pad trigger depth (0.3-1); else the light key = Melee's lightest press`
- Pitfall: (a) `bv(i)` can be undefined on a pad with fewer buttons: hence `|| 0`; (b) a hard key or touch S wins over the trigger (1); (c) do not change the shield threshold (`STICK.trigger` 0.3) or which triggers shield; (d) the powershield rule (only `shieldLight(p) === 0`) stays: a full trigger press (value 1) can powershield, a partial one cannot.
- Done when: section 237's `M1-INP-02d:` TODO line passes (trigger 0.45: shieldPress 0.45, radius > 50, less drain than value 1; value 1: shieldPress 1, radius 42; KeyL + trigger: 1) and its guard (value 0.2: no shield); section 192 (keyboard light key 0.3) keeps passing. G1, G2 (gamepad fuzz), G4.
110. M1-EDGE-06: moved to the pass as item 25 (verify run 5d42274).
111. M1-CPU-07a: moved to the pass as item 28 (spec run 9a7e996).
109. M1-CPU-06c: moved to the pass as item 27 (spec run 9a7e996).
108. M1-CPU-06b: moved to the pass as item 26 (spec run 9a7e996).
90. M1-HIT-04d: moved to the pass as item 20 (verify run dff0eeb).
99. M1-CPU-08b: moved to the pass as item 18 (spec run 7bcc32a).
100. M1-CPU-04a: moved to the pass as item 17 (spec run 7bcc32a).
102. M1-CPU-10d: moved to the pass as item 19 (spec run 7bcc32a).
96. M1-MOV-09: moved to the pass as item 13 (spec run e17af88).
97. M1-CPU-10b: moved to the pass as item 12 (verify run bb636ac).
98. M1-CPU-09a: moved to the pass as item 14 (spec run e17af88).
91. M1-HUD-04d: moved to the pass as item 8 (spec run 8c9e894).
92. M1-HIT-04e: item 7 of this pass (verify run dc66499).
93. M1-ART-02a: moved to the pass as item 10 (spec run 8c9e894).
94. M1-ART-02b: moved to the pass as item 11 (spec run 8c9e894).
95. M1-CPU-10a: moved to the pass as item 9 (spec run 8c9e894).
101. M1-CPU-09b: moved to the pass as item 24 (spec run 74448ec).
103. M1-CPU-10e: moved to the pass as item 16 (verify run 40f88d5).
107. M1-CPU-04b: moved to the pass as item 22 (verify run 3766ab6).
104. M1-CPU-06a: moved to the pass as item 23 (spec run 74448ec).
105. M1-CPU-04c: moved to the pass as item 29 (spec run 9a7e996).
106. M1-CPU-10f: moved to the pass as item 21 (verify run 3766ab6).
88. M1-EDGE-05: DONE a1d5b66 (emerged; section 196 check()).
87. M1-DEF-01c: item 2 of this pass (spec run a1d5b66).
85. M1-ATK-02: DONE 71c262d (parts a-c; rapid-jab finisher left for M2 fighter kits).
86. M1-DEF-06 part c: item 2 of this pass (spec run ec8cd9a). Was: Melee lying time (lie until an input; auto getup after a maximum) together with a CPU knockdown choice in cpuThink's action branch (today the CPU gives no input in knockdown, so a longer lying time would leave it down: both must land in one item).
84. CPU platform play (after item 1): the CPU never jumps UP to a platform target either (its jump dice need `ad > 70` and aim at nothing); candidate for M1-CPU-07 / the reaction-time draft.
81. Golden frame data (section 75): regenerated at spec run 523e338, FRAMEDATA_EXPECTED emptied.

## Next for Harper to draft (in order)
Copy each anchor line from the view/ chunk, and end every ANCHOR block with a line `>>>>>>> ANCHOR`. Skip any ID already assigned above or [READY] in the Backlog. Owner decision 34 (ROADMAP header) says which M1 items are kept; do not draft M1-MOV-05 crawl, M1-MOV-14, M1-HIT-14, M1-ATK-14, M1-ATK-16, M1-ENG-01 or M1-GRAB-05 (moved to M2 / M3).
1. M1-INP-02e: the Controls screen's pad set (ROADMAP M1-INP-02 part 2 for pads, after [READY] 113): `BIND_SETS` gets 'pad' (name "Pad"), refreshControls shows the 4 PAD_BIND_ACTIONS rows with button numbers for it (other rows hidden), and while `bindCapture` is set with `bindSet === 'pad'` pollPadButtons stores the first button pressed after all were released (never 9; the A press that opened the capture must not count). Say how the test drives it with a stub pad.
2. M1-CPU-07c: throw follow-ups for Brick and Zip (owner decision 34a: "system + Stick / Brick / Zip tables"): measure each one's throws with a scripted probe (as section 235 does for Stick) and give a per-fighter table (throw, percent range, follow-up) that replaces the single CPU_DTCOMBO range of [READY] 112.
3. M1-ART-01a: list the states that still share a pose or have none (the pose-distinctness test, section 76, samples every ACTIONS key; non-action states such as run brake, run turnaround, teeter, moonwalk, waveland slide are drawn from other fields) and draft the missing ones, one pose per state, with the joint angles.
4. M1-ENG-02b: the movement state family made authoritative (ROADMAP M1-ENG-02 part 2): which `p.state` values (STATES) cover movement, which flags they replace, and the first small step (one state, e.g. `jumpsquat`) with its test.
(Not for Harper: items 26-29 are assigned; M1-CPU-07b, M1-INP-02c, M1-INP-02d are [READY] 112, 113, 114; M1-DEF-04b, M1-CPU-03 recovery rate, M1-EDGE-16 and the M1-CPU-01 slot-0 check are reviewer-side.)
## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
