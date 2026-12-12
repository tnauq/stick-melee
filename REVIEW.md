# Stick Melee Review
Reviewed commit: 048518d   Review time: 2026-12-12T16:34:00-06:00   Run: spec
Last spec run: 048518d
Health: OK (index.html 3415 lines; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 802/802 (node tests/sim.js; todo 0/8 open lines: items 27, 30-34 assigned, [READY] 115-116)
Roadmap: M0 48/49, M1 119/129, M2 0/70, M3 0/64, M4 0/34, M5 1/17, P 0/10
DEV_RULES violations since 20bc071: none (edit submissions: M1-CPU-04c applied; two `ITEM: SKIPPED M1-CPU-06c` notes rejected by apply-edits only for lacking a `CHANGELOG:` heading: tools/apply_edits.py now accepts bullets right after the ITEM line for a SKIPPED note, as edits/README.md says; a Harper draft; state commits).
Backlog: 2 [READY] (115, 116). Backlog short: 2, not 6: this run filled both lanes to 3 items each (6 items, among them every [READY] item and both usable drafts); what is left needs a design study or a harness change first: M1-ART-01 (draft rejected, needs the unsampled-state measurement), M1-ENG-02b (movement state family), M3-AUD-04 (one AudioContext with buses: tests/sim.js `fakeAudio().musicOut` assumes music -> destination and must learn bus graphs first), M3-SAVE-01 / M4-DET-01 (M-size, architectural); listed for Harper below. M2 items wait on M2-ENG-01 / M2-ENG-02 (after M1-ENG-02).

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| M1-CPU-04c (item 29) | VERIFIED 52a6cfd | Diff is the 3 spec blocks (6 added lines), no test-only code; section 225 passes (level 10 27 / 40, level 8 12 / 40 wavedashes; level 5 0), promoted to check(). ROADMAP M1-CPU-04 DONE (parts a-c). |
| M1-CPU-06c (item 27) | SPEC FIXED, open again | Both `edits/rejected/*-M1-CPU-06c.md` of this pass were correct SKIPPED notes (Needs spec run). Fix: the wait needs `(!t.ledge \|\| t.ledgeT <= LEDGE_INV + 8)`. Measured on a copy (the earlier edit file + this condition): section 200 = 3153 3093 3604 4050 4255 3958 4241 4493 4400 4397 (L10 1.39x), section 229 TODO passes (L10 19 / 20, L7 10 / 20), new guard: an idle hanging target is hit before LEDGE_HANG_MAX 19 / 20 (without the item: 19 / 20; with the old spec: 1 / 20). |
| Draft M1-INP-02e (Harper) | reviewed -> item 34 | Right item and design; added what it missed: MENU_ITEMS.controls had no rows a pad could reach, Start on the Controls screen started a match (measured: state "playing"), keyboard keys could write a string into a pad row, conflicts. Test section 238; applied on a copy with items 32 + 34: passes, all checks pass. |
| Draft M1-CPU-07c (Harper) | reviewed -> item 31 | Draft had no data ("probe needed"). Measured on a copy with item 30 applied, every thrower x victim pair at 5 % steps: the short-hop nair works for all; only the top percent differs (Zip victim 75, or 40 from a Brick; Brick victim 55; Stick 50). Spec = 2 small blocks (DTC_RANGE). Test section 239: fails at HEAD and with item 30 only, passes with 30 + 31. |
| Draft M1-ART-01a (Harper) | REJECTED | Premise false: runbrake / runturn / slide / teeter already have distinct poses (section 76: 75 states, 0 shared). Moved to proposals/rejected/ with what a redraft must measure. |
| Seams 9a7e996..048518d | OK, 1 note | Diff = items 28 and 29 only (29 added lines). Note: `M.wdo` (item 29) is cleared only inside its own branch, so if an earlier branch (tech chase, ledge) runs for 15+ updates after a blocked hit the wavedash fires late; harmless (it is a jump + air dodge away), not an item. Items 27, 30, 31 applied together on a copy: 802 / 802 checks, their TODOs pass, section 200 holds. Items 32 + 34 and the [READY] 115 + 116 specs likewise checked on copies (tools/browser-check.js OK at 667x375 with 116). |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-06c (item 27, spec fixed: submit it), M1-CPU-07b (item 30, After M1-CPU-06c), M1-CPU-07c (item 31, After M1-CPU-07b); Lucas = M1-INP-02c (item 32, `After: none`), M1-INP-02d (item 33, `After: none`), M1-INP-02e (item 34, After M1-INP-02c); Harper = drafting (see "Next for Harper"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time.
Base: 048518d (every SEARCH text of items 27, 30-34 and of [READY] 115-116 re-checked with `grep -cF` at 048518d: each occurs once, except the ones that items 30 / 32 create, which items 31 / 34 search for after them; the chunk names are unchanged). Item 27 and items 30 / 31 edit different lines of cpuThink (27: the `M.delay.push` line and the neutral branch head; 30: the `M.hogT` line, the hold line and the ledge-hog branch head; 31: two pieces of item 30's lines). Items 32 / 33 edit different lines of sampleP1Input's pad loop; 34 edits the Controls screen, pollPadButtons, MENU_ITEMS and the keydown handler. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19, the fuzz invariants RDAD-2 / R634-3, the CPU damage check section 200), G2 (all fuzzes). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html and occurs there once. Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. Several items insert an `else if` branch just before the same line (cpuThink's neutral-branch head or recovery-branch head) and keep that line: after one lands, the next one's SEARCH (that line alone) still occurs once.
Items 1-26, 28 and 29 are DONE and verified: do not resubmit them. Open this pass: items 27, 30, 31 (Benjamin, in this order) and 32, 33, 34 (Lucas; 34 after 32).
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
### 26. M1-CPU-06b: DONE c71d5f4 (verified at verify run df7710a; do not resubmit) - offstage fair / bair
### 27. M1-CPU-06c: OPEN AGAIN (spec fixed at spec run 048518d: submit it now) - a level >= 7 CPU waits in from the ledge and punishes the getup / roll (ROADMAP M1-CPU-06, part c; Harper's draft proposals/done/M1-CPU-06c.md, rewritten at spec run 74448ec; section 229; moved from Backlog 109 at spec run 9a7e996)
- Lane: Benjamin (chain, 1 of 3) | After: none (M1-CPU-06b is DONE; edit sites, all once at 74448ec: the `const LEDGE_COVER_X = 90;` line in `view/index-08.txt`; in cpuThink (`view/index-09.txt`) the `  M.delay.push({ ...` line and the neutral branch's first line. Item 23 and [READY] 105 / 108 / 111 also insert lines just before that neutral line and keep it: copy the SEARCH text from index.html as it is when you write the file)
- Spec fixed (spec run 048518d): block 3's first line now also needs `(!t.ledge || t.ledgeT <= LEDGE_INV + 8)`: the CPU waits for the getup only while the hanging target is still intangible (+ 8 updates), then falls through to its old behaviour, which hits a target that keeps hanging. `ledgeT` (the hang counter) and `LEDGE_INV` (37) already exist. Measured on a copy at 048518d with the previous edit file plus this condition: section 200 = 3153 3093 3604 4050 4255 3958 4241 4493 4400 4397 (level 10 = 1.39x, passes), section 229 TODO passes (level 10 19 / 20, level 7 10 / 20), the new section 229 guard (an idle opponent hanging is hit before LEDGE_HANG_MAX at level 10) 19 / 20; all 801 checks pass. Blocks 1 and 2 are unchanged.
- History (verify run, reviewed 20bc071): `edits/rejected/20261212-211521-M1-CPU-06c.md` copied the spec correctly. Applied to a copy at 20bc071, section 200 fails: damage by level 3153 3093 3604 4050 4255 3958 4131 4299 4108 3978, level 10 = 1.26x level 1 (needs >= 1.3x). Without it, levels 7-10 are 4324 4462 4384 4351 (1.38x). Cause, probed: the branch also waits for the whole time the target hangs (`t.ledge`). With `&& !t.ledge` added to the branch, section 200 passes (level 10 = 1.37x) but section 229's TODO fails (level 10 punishes 11 / 20). The spec needs a way to limit the wait (design choice); section 200 stays as it is (owner decision 32c).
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
       } else if (cpuEnabled && M.lpGo && tLedgeOpt && (!t.ledge || t.ledgeT <= LEDGE_INV + 8) && c.onGround && actionable(c) && c.stocks > 0 && t.stocks > 0) {   // M1-CPU-06c: wait LEDGE_PUNISH_X in from the target's ledge (only while its ledge intangibility lasts, + 8); down-smash as its getup / roll intangibility runs out
         const side = ledgeSide(t), spot = (side < 0 ? stage.x : stage.x + stage.w) - side * LEDGE_PUNISH_X, off = spot - c.x;
         if (Math.abs(off) > 10) cpuStick(inp, Math.sign(off) * (Math.abs(off) > 40 ? 1 : 0.5), 0);
         const a = t.action;
         if (view && (view.act === 'ledgegetup' || view.act === 'ledgeroll') && a && a.inv && a.t >= a.inv[1] - 8 && !c.shielding) { cpuStick(inp, 0, 0); inp.cstick = { x: 0, y: 1 }; }   // C-stick down = down-smash; its circles at +-40 cover the getup (34 in) and the roll (90 in) end spots
     ```
- Pitfall: (0) block 3's condition must contain `(!t.ledge || t.ledgeT <= LEDGE_INV + 8)` (the earlier submission lacked it and failed section 200); (a) block 2 keeps every existing field of the push and only adds `act`; `view` is that queue's reactFrames-old entry, so the CPU reacts late at low levels; (b) the down-smash waits for `a.t >= a.inv[1] - 8` (ledgeOptions puts `inv` on the ledge action): earlier it ends before the intangibility does; (c) no shield in the branch (`inp.shield` stays false, so a held shield is released; C-stick while shielding would roll); (d) `ledgeSide(t)` is the target's side; the spot is on the stage side (`- side * LEDGE_PUNISH_X`); (e) `cpuLevelNum() >= 7 &&` before `Math.random()`.
- Done when: section 229's `M1-CPU-06c:` TODO line passes (level 10 >= 15 / 20, level 7 6-17 / 20 punishes within 8 updates of the end of the intangibility, no stock lost; CPU_LPUNISH, LEDGE_PUNISH_X) and its guards (level 5 <= 4 / 20; level 10 hits an idle hanging opponent before LEDGE_HANG_MAX in >= 16 / 20). G1 (incl. section 200), G2.
### 28. M1-CPU-07a: DONE 9a66903 (verified at verify run 20bc071; do not resubmit) - a level >= 8 CPU tech-chases with a grab
### 29. M1-CPU-04c: DONE 52a6cfd (verified at spec run 048518d; do not resubmit) - a level >= 8 CPU wavedashes out of shield after a blocked hit
### 30. M1-CPU-07b: a level >= 9 CPU follows its down-throw with a short-hop nair (ROADMAP M1-CPU-07, part b; Harper's draft proposals/done/M1-CPU-07b.md, rewritten at spec run 9a7e996; section 235; moved from Backlog 112 at spec run 048518d)
- Lane: Benjamin (chain, 2 of 3) | After: M1-CPU-06c (was: Lane: Benjamin (after his open items) or Lucas | After: none (edit sites, all once at 9a7e996 and touched by no open lane item or other [READY] item: the `const CPU_HOG = ...` line in `view/index-08.txt`; in cpuThink (`view/index-09.txt`) the `  if (c.ledge || c.onGround) M.hogT = 0;` line, the action branch's `hold` line and the ledge-hog branch's first line))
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
### 31. M1-CPU-07c: down-throw follow-up tables for Stick, Brick and Zip (ROADMAP M1-CPU-07, part c; Harper's draft proposals/done/M1-CPU-07c.md, data measured at spec run 048518d; section 239)
- Lane: Benjamin (chain, 3 of 3) | After: M1-CPU-07b (both SEARCH texts are pieces of lines item 30 adds; they occur once only after item 30 has landed)
- Why: item 30 dices the down-throw follow-up only for a target at DTC_LO 25 .. DTC_HI 50 %, whoever throws whom. Measured at 048518d on a copy with item 30 applied and its range opened (level 10, FD, no DI, short hop + nair on the first airborne update, 4 trials per 5 % step): the 2nd hit lands in hitstun for stick / brick / zip x stick 0-50 %; stick / brick / zip x brick 0-55; stick x zip and zip x zip 0-75 (3-4 / 4); brick x zip 0-40 (2 / 4 at 45-50). A Brick thrower misses below 10 % (under DTC_LO). Section 239 at HEAD / with item 30 only: a Stick CPU combos a Brick at 51-55 % in 0 / 12, a Zip at 55-75 % in 3 / 12, and a Brick CPU still down-throws a Zip at 44-50 % in 11 / 12 with item 30 (the follow-up then whiffs). ROADMAP M1-CPU-07 / owner decision 34a: a combo table per fighter (Stick / Brick / Zip).
- Change (2 blocks; both lines exist only after item 30):
  1. `view/index-08.txt`, item 30's constant line. SEARCH `DTC_LO = 25, DTC_HI = 50;` (a piece of that line; it occurs once) -> REPLACE with `DTC_LO = 25, DTC_HI = 50, DTC_RANGE = { stick: { stick: 50, brick: 55, zip: 75 }, brick: { stick: 50, brick: 55, zip: 40 }, zip: { stick: 50, brick: 55, zip: 75 } };` (the rest of the line, its comment, stays; add ` M1-CPU-07c: DTC_RANGE[thrower][victim] = highest percent` to that comment if you like).
  2. `view/index-09.txt`, item 30's dice line in cpuThink's action branch. SEARCH `t.hp >= DTC_LO && t.hp <= DTC_HI &&` -> REPLACE with `t.hp >= DTC_LO && t.hp <= ((DTC_RANGE[c.fighter] || {})[t.fighter] || DTC_HI) &&`
- Pitfall: (a) the table is indexed thrower first (`c.fighter`, the CPU), victim second (`t.fighter`); (b) keep the `|| DTC_HI` fallback for a fighter missing from the table; (c) change nothing else in item 30's lines (the follow-up stays short hop + nair for every fighter).
- Done when: section 239's `M1-CPU-07c:` TODO line passes (level 10: Brick CPU combos a Stick at 25-50 % >= 8 / 12; Stick CPU combos a Brick at 51-55 % and a Zip at 55-75 % >= 8 / 12 each; a Brick CPU down-throws a Zip at 44-50 % <= 6 / 12; DTC_RANGE as above); section 235 (item 30) keeps passing. G1 (incl. section 200), G2.
### 32. M1-INP-02c: pad button bindings in `settings.bindings.pad` (ROADMAP M1-INP-02, "pad bindings", part 1: data and use; the Controls-screen capture is part 2, M1-INP-02e; spec run 9a7e996; section 236; moved from Backlog 113 at spec run 048518d)
- Lane: Lucas | After: none (was: Lane: Lucas or Benjamin | After: none (edit sites, all once at 9a7e996: `const PAD_LAYOUT_KEYS = Object.keys(PAD_LAYOUTS);` and `  if (raw.touchStick === 'floating' || raw.touchStick === 'fixed') out.touchStick = raw.touchStick;` in `view/index-08.txt`; `      const lay = padLayout(), any = list => list.some(b);` in `view/index-06.txt`. [READY] 114 edits other lines of the same pad loop))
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
### 33. M1-INP-02d: analog pad triggers give a light shield (ROADMAP M1-INP-02 "light shield" on pad, and M1-DEF-01's spec "p.shieldPress 0.3-1.0 from analog triggers"; spec run 9a7e996; section 237; moved from Backlog 114 at spec run 048518d)
- Lane: Lucas | After: none (was: Lane: Lucas or Benjamin | After: none (edit sites, all once at 9a7e996, `view/index-06.txt`: `  let gpAttack = false, ...`, `      gpShield = gpShield || ...` and `    shieldPress: ...`; no open lane item touches sampleP1Input; [READY] 113 edits the `const lay = padLayout()` line of the same loop, a different line))
- Why: section 237 at 9a7e996: pad trigger 6 at value 0.45 raises a hard shield (input.shieldPress 1, radius 42 at 60 HP, drain 0.28 per update), the same as a full press. Melee: shield size, drain, shield damage and shieldstun follow the trigger depth (SmashWiki "Shield"); only the keyboard light key (M1-DEF-01a) gives a light shield today.
- Change (3 blocks, `view/index-06.txt`, sampleP1Input):
  1. SEARCH `  let gpAttack = false, gpSpecial = false, gpJump = false, gpGrab = false, gpShield = false, cstick = null, cstickHeld = null;` -> REPLACE with the same line with `, gpPress = 0` added before the `;` (gpPress = the deepest trigger value of the pad that drives this player).
  2. SEARCH `      gpShield = gpShield || bv(6) > STICK.trigger || bv(7) > STICK.trigger;` -> REPLACE with `      gpShield = gpShield || bv(6) > STICK.trigger || bv(7) > STICK.trigger; gpPress = Math.max(gpPress, bv(6) || 0, bv(7) || 0);   // M1-INP-02d: analog trigger depth`
  3. SEARCH `    shieldPress: any(KM.lightShield || []) && !(any(KM.shield) || T.shield || gpShield) ? SHIELD_LIGHT_PRESS : 1,   // M1-DEF-01a: 1 = hard; the light key alone = Melee's lightest press` -> REPLACE with `    shieldPress: any(KM.shield) || T.shield ? 1 : gpShield ? Math.min(1, Math.max(SHIELD_LIGHT_PRESS, gpPress)) : any(KM.lightShield || []) ? SHIELD_LIGHT_PRESS : 1,   // M1-DEF-01a / M1-INP-02d: hard key or touch S = 1; else the pad trigger depth (0.3-1); else the light key = Melee's lightest press`
- Pitfall: (a) `bv(i)` can be undefined on a pad with fewer buttons: hence `|| 0`; (b) a hard key or touch S wins over the trigger (1); (c) do not change the shield threshold (`STICK.trigger` 0.3) or which triggers shield; (d) the powershield rule (only `shieldLight(p) === 0`) stays: a full trigger press (value 1) can powershield, a partial one cannot.
- Done when: section 237's `M1-INP-02d:` TODO line passes (trigger 0.45: shieldPress 0.45, radius > 50, less drain than value 1; value 1: shieldPress 1, radius 42; KeyL + trigger: 1) and its guard (value 0.2: no shield); section 192 (keyboard light key 0.3) keeps passing. G1, G2 (gamepad fuzz), G4.
### 34. M1-INP-02e: the Controls screen's Pad set captures pad buttons (ROADMAP M1-INP-02, pad bindings part 2; Harper's draft proposals/done/M1-INP-02e.md, completed at spec run 048518d; section 238)
- Lane: Lucas | After: M1-INP-02c (uses item 32's `PAD_BIND_ACTIONS` and `activePadMap()`; no SEARCH text overlaps items 27, 30-33)
- Why: section 238 at 048518d: `BIND_SETS` is `['1p', '2p0', '2p1']` (keyboard only); `MENU_ITEMS.controls` is `['c-set', 'c-reset', 'c-back']`, so a pad cannot reach any binding row; pollPadButtons ignores `bindCapture`; and Start pressed on the Controls screen starts a match behind it (measured: matchState "playing"). ROADMAP M1-INP-02: a Controls screen per input type, pad included, "press a button" capture, conflicts flagged.
- Change (7 blocks):
  1. `view/index-06.txt`. In the line `const BIND_SETS = ['1p', '2p0', '2p1'], BIND_SET_NAMES = { '1p': '1P keyboard', '2p0': 'P1 (2P)', '2p1': 'P2 (2P)' }; let bindSet = '1p', bindCapture = null, controlsOpen = false;` SEARCH its start `const BIND_SETS = ['1p', '2p0', '2p1'], BIND_SET_NAMES = { '1p': '1P keyboard', '2p0': 'P1 (2P)', '2p1': 'P2 (2P)' };` -> REPLACE with `const BIND_SETS = ['1p', '2p0', '2p1', 'pad'], BIND_SET_NAMES = { '1p': '1P keyboard', '2p0': 'P1 (2P)', '2p1': 'P2 (2P)', pad: 'Pad' };`
  2. `view/index-05.txt`, bindingConflicts (2 spaces). SEARCH these 3 lines:
     ```
       const km = activeKeymap(set);
       const byKey = {};
       for (const a of BIND_ACTIONS) for (const k of (km[a] || [])) {
     ```
     -> REPLACE with:
     ```
       const km = set === 'pad' ? activePadMap() : activeKeymap(set);   // M1-INP-02e: the Pad set checks pad buttons
       const byKey = {};
       for (const a of (set === 'pad' ? PAD_BIND_ACTIONS : BIND_ACTIONS)) for (const k of (km[a] || [])) {
     ```
  3. `view/index-06.txt`, refreshControls (4 spaces). SEARCH `    if (el) el.textContent = bindCapture === a ? a + ': press a key (Esc cancels)' : a + ': ' + ((activeKeymap(bindSet)[a] || []).join(' ') || '-');` -> REPLACE with:
     ```
         const pad = bindSet === 'pad', use = !pad || PAD_BIND_ACTIONS.includes(a);   // M1-INP-02e: the Pad set shows only the pad-bindable rows
         if (el && el.classList) el.classList.toggle('hidden', !use);
         if (el && use) el.textContent = bindCapture === a ? a + (pad ? ': press a pad button (Start cancels)' : ': press a key (Esc cancels)') : a + ': ' + (((pad ? activePadMap() : activeKeymap(bindSet))[a] || []).join(' ') || '-');
     ```
  4. `view/index-11.txt`. SEARCH the 2 lines `let prevStart = false;` and `function pollPadButtons() {` (one after the other) -> REPLACE with `let prevStart = false, padCapArmed = false;   // M1-INP-02e: padCapArmed = every pad button was up since the capture began` followed by `function pollPadButtons() {`
  5. Same chunk, pollPadButtons (2 spaces). SEARCH `  if (start && !prevStart) {` -> REPLACE with these 10 lines (the last one is the original line with ` && !controlsOpen` added):
     ```
       if (controlsOpen && bindCapture && bindSet === 'pad') {   // M1-INP-02e: pad button capture; the menu does not move meanwhile
         let hit = -1, any = false;
         for (let i = 0; i < (pads ? pads.length : 0); i++) { const gp = pads[i]; if (!gp || !gp.buttons) continue;
           for (let j = 0; j < Math.min(16, gp.buttons.length); j++) { const bj = gp.buttons[j]; if (bj && (bj.pressed || (bj.value || 0) > STICK.button)) { any = true; if (hit < 0 && j !== 6 && j !== 7 && j !== 9) hit = j; } } }
         if (!padCapArmed) padCapArmed = !any;   // the A press that opened the capture must be released first
         else if (start && !prevStart) { bindCapture = null; refreshControls(); }   // Start cancels
         else if (hit >= 0) { settings.bindings = settings.bindings || {}; settings.bindings.pad = Object.assign({}, settings.bindings.pad, { [bindCapture]: [hit] }); saveSettings(); bindCapture = null; refreshControls(); }
         prevStart = start; prevNav = { up: true, down: true, a: true, b: true }; return;   // a button still held after the capture is not a new menu press
       }
       padCapArmed = false;
       if (start && !prevStart && !controlsOpen) {
     ```
  6. `view/index-12.txt`. SEARCH `  controls: ['c-set', 'c-reset', 'c-back'],` -> REPLACE with `  controls: ['c-set', 'c-attack', 'c-special', 'c-jump', 'c-grab', 'c-reset', 'c-back'],   // M1-INP-02e: the pad-bindable rows (any set)`
  7. `view/index-13.txt`, the keydown handler (4 spaces). SEARCH `    if (bindCapture) { if (e.code !== 'Escape') {` (the start of that line; the rest stays) -> REPLACE with `    if (bindCapture && bindSet === 'pad') { if (e.code === 'Escape') { bindCapture = null; refreshControls(); } }   // M1-INP-02e: a pad row waits for a pad button; only Escape cancels` followed by a new line `    else if (bindCapture) { if (e.code !== 'Escape') {` (then the rest of the original line, unchanged).
- Pitfall: (a) block 5 goes BEFORE the Start handling and returns, so nothing else in pollPadButtons runs during a capture; (b) the capture ignores buttons 6 / 7 (analog shield triggers) and 9 (Start), the same buttons item 32's sanitizeSettings drops; (c) `padCapArmed` must be reset to false whenever no pad capture runs (the `padCapArmed = false;` line), or the next capture binds the A that opened it; (d) block 7's first line uses `bindSet === 'pad'`, so a keyboard key never lands in `settings.bindings.pad` (only numbers do); (e) `PAD_BIND_ACTIONS` / `activePadMap` come from item 32: submit this item after item 32 has landed.
- Done when: section 238's `M1-INP-02e:` TODO line passes ("Pad" set with only the 4 rows, MENU_ITEMS.controls has them; held A does not bind, button 3 -> attack [3], label "attack: 3"; Start cancels without a match; 6 / 7 ignored, 4 -> grab; keys do not bind a pad row, Escape cancels; attack + special on 3 = conflict; survives a reload; 1P set shows every row). Section 154 (keyboard Controls screen) and the pad menu tests keep passing. G1, G2 (gamepad fuzz), G4, G8.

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
**[READY] count: 2** (115, 116 new at spec run 048518d; 112, 113, 114 moved into the lanes as items 30, 32, 33 at spec run 048518d). Order for freshness (31b): 115, 116: no open lane item touches their lines (115: SETTINGS_DEFAULTS, sanitizeSettings' reduceFlash line, padLayout, applyHit's impact line, koEffects, render's shake and KO-flash lines; 116: the title HTML rows, refreshMenu, the m-music bindTap, MENU_ITEMS.menu, drawStick's colour and translate lines). Backlog short: 2, not 6 (see the header).
115. [READY] M3-A11Y-02a: reduced flashing and a screen-shake setting (ROADMAP M3-A11Y-02, part a: settings and behaviour; spec run 048518d; section 240)
- Lane: Lucas or Benjamin | After: none (edit sites, all once at 048518d: see "Change"; no open lane item touches them)
- Why: section 240 at 048518d: the only switch is `settings.reduceFlash` (boolean, no menu): 6 KO flashes in 60 updates start 6 full-screen flashes, the KO flash peaks at alpha 0.55, and the KO shake moves the world 45.6 px whatever the player wants. ROADMAP M3-A11Y-02 / owner decision 14: flashes normal / reduced / off (reduced: at most 3 per second at 30 % brightness) and shake 0-100 %.
- Change (7 blocks):
  1. `view/index-08.txt`. SEARCH `tapJump: true, inputDisplay: true };` (the end of the SETTINGS_DEFAULTS line) -> REPLACE with `tapJump: true, inputDisplay: true, flashes: 'normal', shake: 100 };`
  2. Same chunk. SEARCH `function padLayout() { return PAD_LAYOUTS[settings.padLayout] || PAD_LAYOUTS.gc; }` -> REPLACE with that line followed by `function flashMode() { return settings.reduceFlash ? 'off' : (settings.flashes || 'normal'); }   // M3-A11Y-02: 'normal' | 'reduced' | 'off'; the old reduceFlash flag (M1-ART-04) = off`
  3. Same chunk, sanitizeSettings (2 spaces). SEARCH `  if (typeof raw.reduceFlash === 'boolean') out.reduceFlash = raw.reduceFlash;` -> REPLACE with that line followed by these 2 lines:
     ```
       out.flashes = ['normal', 'reduced', 'off'].includes(raw.flashes) ? raw.flashes : raw.reduceFlash === true ? 'off' : 'normal';   // M3-A11Y-02a
       if (Number.isFinite(raw.shake)) out.shake = Math.max(0, Math.min(100, Math.round(raw.shake)));   // percent
     ```
  4. `view/index-05.txt`, applyHit (2 spaces). SEARCH `  if (kb > IMPACT_KB && !settings.reduceFlash) impactT = 2;` -> REPLACE with `  if (kb > IMPACT_KB && flashMode() !== 'off' && !(flashMode() === 'reduced' && frame - lastFlashF < 20)) { impactT = 2; lastFlashF = frame; }   // M3-A11Y-02a: reduced = one full-screen flash per 20 updates at most`
  5. `view/index-09.txt`. SEARCH `let screenFlash = 0, impactT = 0, slowmo = 0, countdown = 0;` -> REPLACE with `let screenFlash = 0, impactT = 0, slowmo = 0, countdown = 0, lastFlashF = -999;   // lastFlashF: the frame of the last full-screen flash (M3-A11Y-02a)`
  6. Same chunk, koEffects (2 spaces). SEARCH `  screenFlash = settings.reduceFlash ? 0 : 12; shake = 24; slowmo = 40;` -> REPLACE with `  const fm = flashMode(); screenFlash = fm === 'off' || (fm === 'reduced' && frame - lastFlashF < 20) ? 0 : 12; if (screenFlash) lastFlashF = frame; shake = 24; slowmo = 40;   // M3-A11Y-02a`
  7. `view/index-11.txt`, render. (a) SEARCH `  if (shake > 0) { sxh = (fxRandom() - 0.5) * shake * 2; syh = (fxRandom() - 0.5) * shake * 2; }` -> REPLACE with `  const shk = shake * (settings.shake == null ? 100 : settings.shake) / 100;   // M3-A11Y-02a: settings.shake (%)` followed by `  if (shk > 0) { sxh = (fxRandom() - 0.5) * shk * 2; syh = (fxRandom() - 0.5) * shk * 2; }`. (b) In the line that starts `  if (screenFlash > 0) { ctx.fillStyle = ` SEARCH ``ctx.fillStyle = `rgba(255,255,255,${(screenFlash / 12) * 0.55})`;`` -> REPLACE with ``ctx.fillStyle = `rgba(255,255,255,${(screenFlash / 12) * 0.55 * (flashMode() === 'reduced' ? 0.3 : 1)})`;`` (that is 2 SEARCH / REPLACE blocks in this chunk).
- Pitfall: (a) `frame` is the sim's update counter (`let frame = 0;`, only ever counts up), so `frame - lastFlashF` needs no reset; (b) keep `settings.reduceFlash` working (flashMode() reads it first): section 134 sets it directly; (c) the shake scale is presentation only: do not change the sim's `shake` values or how `shake` counts down; (d) section 69 (M0-SAVE-01) checks the full default key set: the 2 new keys are already expected there.
- Done when: section 240's `M3-A11Y-02a:` TODO line passes (defaults normal / 100 and the sanitize cases; 6 / <= 3 / 0 flash starts for normal / reduced / off; reduced peak alpha <= 0.17, normal 0.55; off: no impact frame; shake 0: zero camera offset, 100: non-zero). Sections 69 and 134 keep passing. G1, G2, G8.
116. [READY] M3-A11Y-02b: title buttons for flashes and shake; the L-cancel flash as a ring when flashes are off (ROADMAP M3-A11Y-02, part b; spec run 048518d; section 241)
- Lane: Lucas or Benjamin | After: M3-A11Y-02a (uses flashMode(), settings.flashes, settings.shake)
- Why: section 241 at 048518d: there is no button for either setting (m-flash / m-shake do not exist), and with flashes off a flashing player (`p.flash` > 0 after an L-cancel or powershield) is still drawn all white (3 white strokes, 0 in its own colour). ROADMAP M3-A11Y-02: "off disables ... the white L-cancel flash (replaced by an outline)". Layout probe (tools/browser-check.js on a copy): one more title row pushes m-training to 385 px at 667x375 (fails); with FIGHT! and Training on one row it ends at 354 (passes); 3 buttons in one row overflow 667 px.
- Change (6 blocks):
  1. `view/index-01.txt` (the title HTML). SEARCH `  <div class="row"><span class="lbl">Sound</span><button id="m-sound"></button><button id="m-music"></button></div>` -> REPLACE with that line followed by `  <div class="row"><span class="lbl">Screen</span><button id="m-flash"></button><button id="m-shake"></button></div>`
  2. Same chunk. SEARCH the 2 lines `  <button id="m-start" class="big">FIGHT!</button>` and `  <button id="m-training">Training</button>` (one after the other) -> REPLACE with the single line `  <div class="row"><button id="m-start" class="big">FIGHT!</button><button id="m-training">Training</button></div>`
  3. `view/index-12.txt`, refreshMenu (2 spaces). SEARCH `  $('m-pad').textContent = padLayout().name;` -> REPLACE with these 2 lines followed by the original line:
     ```
       $('m-flash').textContent = 'Flashes: ' + ({ normal: 'Normal', reduced: 'Reduced', off: 'Off' })[flashMode()];   // M3-A11Y-02b
       $('m-shake').textContent = 'Shake: ' + (settings.shake == null ? 100 : settings.shake) + '%';
     ```
  4. Same chunk. SEARCH `bindTap('m-music', () => { settings.music = ((settings.music | 0) + 1) % MUSIC_VOLS.length; });` -> REPLACE with that line followed by these 2 lines:
     ```
     bindTap('m-flash', () => { settings.flashes = cycle(['normal', 'reduced', 'off'], flashMode()); settings.reduceFlash = false; });   // M3-A11Y-02b: the old flag is replaced by the choice
     bindTap('m-shake', () => { settings.shake = cycle([100, 50, 0], settings.shake == null ? 100 : settings.shake); });
     ```
  5. Same chunk, MENU_ITEMS. In the `  menu: [...]` line SEARCH `'m-sound', 'm-music', 'm-pad',` -> REPLACE with `'m-sound', 'm-music', 'm-flash', 'm-shake', 'm-pad',`
  6. `view/index-04.txt`, drawStick (2 spaces). (a) SEARCH `  const col = p.flash > 0 ? '#ffffff' : p.color;` -> REPLACE with `  const col = p.flash > 0 && flashMode() !== 'off' ? '#ffffff' : p.color;   // M3-A11Y-02b: no white body with flashes off`. (b) SEARCH `  ctx.translate(p.x + shakeX, p.y + leg.drop);` -> REPLACE with that line followed by `  if (p.flash > 0 && flashMode() === 'off') { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -20, 36, 0, Math.PI * 2); ctx.stroke(); }   // the flash as a ring around the body`
- Pitfall: (a) the title must still fit 667x375 (G3): the new Screen row is paid for by putting FIGHT! and Training in one row (block 2); never 3 buttons in one row; (b) the MENU_ITEMS.menu order follows the screen order (Sound row, then Screen row, then Pad row); (c) the m-flash cycle starts from flashMode(), so a saved old reduceFlash flag (shown "Off") goes to Normal on the first tap and clears the flag; (d) `cycle` already exists (`function cycle(arr, cur)`).
- Done when: section 241's `M3-A11Y-02b:` TODO line passes (m-flash Off -> Normal (clears reduceFlash) -> Reduced -> Off, labels; m-shake 100 -> 50 -> 0 -> 100, "Shake: 50%"; MENU_ITEMS.menu m-music, m-flash, m-shake, m-pad in a row; flashes off: own-colour strokes and 1 white ring, fewer white strokes than normal). The title tests (sections 49, item 3 m-pad order, music button) keep passing. G1, G3 (tools/browser-check.js: title fits 844x390 and 667x375), G4 (pad menu: MENU_ITEMS), G8.
112. M1-CPU-07b: moved to the pass as item 30 (spec run 048518d).
113. M1-INP-02c: moved to the pass as item 32 (spec run 048518d).
114. M1-INP-02d: moved to the pass as item 33 (spec run 048518d).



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
1. M1-ENG-02b: the movement state family made authoritative (ROADMAP M1-ENG-02 part 2): which `p.state` values (STATES) cover movement, which flags they replace, and the first small step (one state, e.g. `jumpsquat`) with its test.
2. M1-ART-01a (redraft; the first draft was rejected, see proposals/rejected/M1-ART-01a.md): first list the states section 76 does not sample (turn `p.turnT`, pivot `p.pivotT`, moonwalk `p.moonT`, initial dash vs run, waveland landing slide) and how a test reaches each; then poses only for the ones that share a pose.
3. M3-AUD-04: one AudioContext for SFX and music with master / music / sfx / voice gain buses and `settings.vol` 0-100 per bus (no menu yet). Say how tests/sim.js `fakeAudio()` (its `musicOut` finds the gain connected straight to the destination) should find the music bus once buses exist.
4. M4-REL-05: `VERSION` constant shown on the title (where it fits at 667x375), nothing else.
5. M3-SAVE-01: the save format (`sm.settings`, `sm.save`, `sm.profiles`), versioned with a migration from `stickMeleeSettings`; first step only.
(Not for Harper: items 27, 30-34 are assigned; M3-A11Y-02a / 02b are [READY] 115, 116; M1-DEF-04b, M1-CPU-03 recovery rate, M1-EDGE-16 and the M1-CPU-01 slot-0 check are reviewer-side.)
## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- A SKIPPED note is an edit file `ITEM: SKIPPED <ID>` followed by `CHANGELOG:` and bullets (bullets straight after the ITEM line are accepted too since spec run 048518d), and no blocks.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
