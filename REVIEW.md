# Stick Melee Review
Reviewed commit: 5e80c1b   Review time: 2026-12-11T15:35:00-06:00   Run: verify
Last spec run: 2441fca
Needs spec run: Benjamin/Lucas/Harper Backlog empty (0 [READY]); proposals/M1-EDGE-12-2.md waits for review
Health: OK (index.html 3188 lines: M1-DEF-02a 6ec5efa via apply-edits; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 737/737 (node tests/sim.js; M1-EDGE-21's 2 lines promoted); TODO 0/4 (M1-ATK-10, M1-DEF-02b)
Roadmap: M0 48/49, M1 93/128 + M1-EDGE-21 added (TODO) and M1-HIT-05 DROPPED for M1, M2 0/66, M3 0/63, M4 0/34, M5 1/17, P 0/10
DEV_RULES violations since c00f838: none (implementer commits create edits/ files only; apply / state commits).
Backlog short: 0 [READY] (owner decision 32 settled the open design points this afternoon; M1-EDGE-12 waits for item 2 (it rewrites the same loop) and is Harper's next draft; the next spec run writes [READY] specs)

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| M1-EDGE-21 | VERIFIED e9ef191 | Diff = the 2 spec blocks exactly (GROUND_ONLY_ACTIONS set + the 1-line condition); no test-only code. Section 199 lines promoted to check(): knockdown/getup/tech/spotdodge and the level-2 CPU have no action 3 updates after leaving the ground, jumps kept. Tests 737/737. |
| M1-DEF-02b | REJECTED 2x (edit files 211356, 211643) | Both applied 5 blocks, then tools/check.sh rule 8 failed: its regex `//.*\b(tests?|measurements?)\b` hit the SPEC's own new comment `// M1-DEF-02b: draw the bubble where the sim tests it` (the implementer copied it correctly). Fixed the spec comment to `where the sim puts it`; resubmit unchanged otherwise. |
| M1-ATK-10 | FAILED 3x (edit files 191348, 201440, 201614): blocker found | The edits matched the spec; trades pass (both 12% on update 6). Each failed only `Brick fsmash KOs a recovering Stick at 50-70%` (KO at 20%). Cause (reproduced at 2441fca WITHOUT the edit): a player lying in knockdown at the edge with leftover kbVx slides off and falls the whole way in 'knockdown' (a CPU starts a techroll in mid-air) and dies; item 2's one-update shift put the victim there in 2 of 8 seeds. Owner decision 32d: new blocker item 1 (M1-EDGE-21); item 2 waits for it. |
| M1-DEF-02a | VERIFIED 6ec5efa | Diff = the 3 spec blocks exactly; no test-only code. The section 198 test was wrong (it took circle positions before updateArms and counted the 0.28 shield drain as a block): fixed (attacker 25 above; 20 above is blocked), passes, promoted to check(). |
| Owner decision 32 | recorded | a: M1-EDGE-12 tests hits after every player stepped; b: M1-HIT-05 keeps "away", DROPPED for M1; c: M1-CPU-03 damage rule = 16 seeds, <= 10% dips, L10 >= 1.3x L1 (section 200 check() passes: 3163 3074 3499 3848 4101 4050 4200 4529 4377 4570); d: sliding off the edge ends a grounded-only action (item 1). |
| M1-DEF-01b, M1-DEF-01c, M1-ATK-06, M1-CPU-05, M1-TECH-06 | VERIFIED (verify run c4378c6) | Re-read as one diff a1d5b66..d7a0cbf: matches the specs; no test-only code. |
| Draft proposals/M1-ATK-10-2.md | REVIEWED -> item 1 | Measured (section 197): fairs on the same update, P0 always wins (P1 12%, P0 0), whichever side P0 is on. Changed: hits are queued with `queueHit` (keeps the call's tail, so item 2 can edit it independently), applied before the game-over check. |
| Draft proposals/M1-DEF-02-3.md | REVIEWED -> items 2, 3 | Split poke / tilt. Kept `leg.drop` in the centre (it is sim state: updateLegs runs in simStep and hurtCapsule uses it). Measured (section 198): a fair circle 55 above a 12-HP shield touches the head and misses the bubble by 4.9, yet is blocked. |
| Draft proposals/M1-HIT-05.md | REJECTED | No source for "Melee default = attacker facing"; the done-when already holds today (dsmash back circle sends backward), so no test measures a gap. |
| Draft proposals/M1-CPU-03.md | REJECTED | No concrete change ("adjust until"); anchor is the jump dice. Measured over 8 seeds: 1570 1585 1726 1985 1871 2046 2248 2254 2179 2223 (only L4->L5 breaks 5%). |
| Seams / play-test | OK | Diff a1d5b66..d7a0cbf = DEF-01b/c, TECH-06, ATK-06, CPU-05. CPU survival DI (cpuThink) can hold the stick down-in on a launch toward the stage centre; on a grounded tumble hit with techT > 0 that is an amsah tech (applyASDI): allowed (Melee). Light shield (`shieldLight` reads `p.input.shieldPress`) is 0 for CPU input (no field), so CPUs keep hard-shield numbers. Fuzz, RDAD-2, R634-3 pass. Pass-level: item 1 changes when hits land (after the per-player loop) but not where they are tested; item 2's poke flag is computed at collection (geometry of that moment) and read by applyHit at apply time, so items 1 and 2 compose in either order. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-ATK-10 (M1-EDGE-21 VERIFIED); Lucas = M1-DEF-02b; Harper = drafting (see "Next for Harper"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time.
Base: 2441fca. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at 2441fca and occurs there once (checked with `grep -cF`). Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. Edit sites: item 1 = before `const ROLL_DIST = 74;` and the leave-the-ground line in simStep; item 2 = the line `function applyHit(...) {`, the start of the hit-loop `applyHit(p, op, ...` call, the line after the per-player loop; item 4 = `shieldCentre` and drawStick's shield bubble. No two items share a line.
Items M1-DEF-01a/b/c, M1-ATK-06, M1-CPU-05, M1-TECH-06 and M1-DEF-02a (6ec5efa) are DONE (verified): do not resubmit them.

### 1. M1-EDGE-21: sliding off the edge ends a grounded-only action (ROADMAP M1-EDGE-21; owner decision 32d)
- Lane: Benjamin | After: none (edit sites: before `const ROLL_DIST = 74;` (`view/index-07.txt`) and simStep's leave-the-ground block (`view/index-09.txt`); no other item touches them)
- Why: section 199 at 2441fca: a Stick in knockdown 6 from the right edge with kbVx 6 leaves the ground on the next update and is still in 'knockdown' 3 updates later (the same for getup, tech, spot dodge); with a level-2 CPU it falls the whole way and loses a stock. This is why item 2's edit failed 3 times (`Brick fsmash KOs a recovering Stick` at 20%). Only 'landing' and 'shieldrelease' end today when the player leaves the ground (`if (!p.onGround && was.ground) {`). Melee: sliding off the edge cancels the grounded state into a normal fall.
- Change (2 blocks):
  1. `view/index-07.txt`. SEARCH `const ROLL_DIST = 74;` -> REPLACE with the new line `const GROUND_ONLY_ACTIONS = new Set(['landing', 'shieldrelease', 'knockdown', 'getup', 'getupattack', 'jabreset', 'tech', 'techroll', 'roll', 'spotdodge']);   // M1-EDGE-21: these end when the player leaves the ground (owner decision 32d)` followed by the original line `const ROLL_DIST = 74;`.
  2. `view/index-09.txt` (simStep, 6 spaces of indent, the line right after `    if (!p.onGround && was.ground) {`). SEARCH `      if (p.action && (p.action.type === 'landing' || p.action.type === 'shieldrelease')) p.action = null;` -> REPLACE `      if (p.action && GROUND_ONLY_ACTIONS.has(p.action.type)) p.action = null;   // M1-EDGE-21: sliding off the edge = normal fall (Melee edge cancel)`
- Pitfall: (a) do not touch `p.jumps` or `p.helpless`: the player keeps its air jump and can up-B; (b) do not add 'airdodge', 'grabbed', 'hold' / 'throw', ledge or respawn actions to the set; (c) the line below (`p.shielding = false; ...`) stays.
- Done when: section 199's two `M1-EDGE-21:` TODO lines pass (no action 3 updates after leaving the ground, not helpless, air jump kept; the level-2 CPU too). G1, G2.

### 2. M1-ATK-10: trades (ROADMAP M1-ATK-10)
- Lane: Benjamin | After: none (M1-EDGE-21 landed e9ef191; resubmit unchanged: the 3 rejected edit files were right and failed only on the edge-slide bug that item 1 addresses (not yet measured with both applied: if the Brick fsmash KO check still fails, write a SKIPPED M1-ATK-10 note with its numbers instead of resubmitting). Edit sites: the line `function applyHit(...)` (`view/index-05.txt`), the first half of the hit-loop `applyHit(p, op, ...` call and the line after the per-player loop (`view/index-09.txt`); no other item touches these)
- Why: section 197 at d7a0cbf: two airborne Sticks 50 apart start a fair on the same update (aerials never clank): P1 takes 12% on update 6, P0 takes nothing, and the same when P0 stands on the right. simStep applies a hit inside the `players.forEach(p => {` loop, so P1 is already in hitlag (`if (p.hitstop > 0) { ... return; }`) before its own hitbox is tested. Melee (SmashWiki "Trading"): both hitboxes connect, both players are hit.
- Change (3 blocks):
  1. `view/index-05.txt`. SEARCH `function applyHit(attacker, victim, dmg, bkb, angle, kbg = 100, opts = {}) {` -> REPLACE with these two new lines followed by the original line unchanged:
     ```
     const hitEvents = [];   // M1-ATK-10: the hits of this update, applied after every player has stepped (trades)
     function queueHit(attacker, victim, ...rest) { hitEvents.push({ attacker, victim, rest }); }
     ```
  2. `view/index-09.txt` (simStep's hit loop, 12 spaces of indent). SEARCH `            applyHit(p, op, ah.dmg, ah.bkb, ang, ah.kbg, ` -> REPLACE `            queueHit(p, op, ah.dmg, ah.bkb, ang, ah.kbg, ` (only the name changes; the rest of that line, `{ electric: ... })`, stays as it is).
  3. `view/index-09.txt` (right after the per-player loop's closing `  });`). SEARCH `  if (gameMode !== 'training' && matchState === 'playing') {` -> REPLACE with the new line `  for (const e of hitEvents.splice(0)) applyHit(e.attacker, e.victim, ...e.rest);   // M1-ATK-10: every hit of this update lands, whatever the slot order` followed by the original line unchanged.
- Pitfall: (a) keep the `hitLog` / `hitThisMove` lines right after the call where they are (rehits and IASA still see the hit at once); (b) the commandGrab line (`if (ah.grab) { ... commandGrab(p, op); ...}`) and throws (stepAction) stay immediate: only this one call is queued; (c) `splice(0)` empties the list, so nothing carries into the next update; (d) a P1 victim now starts its hitlag one update later than before (the same as a P0 victim today): if a check() fails only because a P1 victim's timing moved by exactly one update, say so in a CHANGELOG bullet of the edit file (the reviewer re-baselines it); never change other code to hide it.
- Done when: section 197's two `M1-ATK-10:` TODO lines pass (both take 12% on update 6; identical result with the sides swapped); its guard (the fair still connects on update 6) and section 75's golden frame data unchanged. G1, G2.

### 3. M1-DEF-02a: DONE 6ec5efa (verified spec run 2441fca; spec kept in git history)

### 4. M1-DEF-02b: shield tilting (ROADMAP M1-DEF-02, part b)
- Lane: Lucas | After: none (M1-DEF-02a is DONE 6ec5efa; edit sites `shieldCentre` (`view/index-07.txt`) and drawStick's bubble (`view/index-04.txt`), no other item touches them)
- Why: section 198: holding the analog stick in a direction while shielding does not move the bubble (no `shieldCentre` before item 2; after item 2 it is fixed). Melee: the stick moves the bubble toward that side, covering a poke. ROADMAP: offset = stick x 0.4 x (max radius - current radius) (estimate, GDD deviations "Shield tilt").
- Change (5 blocks):
  1. `view/index-07.txt`. SEARCH the line `function shieldCentre(p) { return { x: p.x, y: p.y - 18 + (p.leg ? p.leg.drop : 0) }; }   // M1-DEF-02a: sim bubble centre (where drawStick draws it)` -> REPLACE:
     ```
     const SHIELD_TILT = 0.4;   // M1-DEF-02b: full tilt moves the bubble 0.4 x (42 - current radius); 42 = full hard shield (estimate)
     function shieldCentre(p) {   // M1-DEF-02a/b: sim bubble centre, tilted by the analog stick (keyboard: no tilt)
       const inp = p.input || {};
       let tx = inp.analog ? (inp.stickX || 0) / STICK.smash : 0, ty = inp.analog ? (inp.stickY || 0) / STICK.smash : 0;
       const m = Math.hypot(tx, ty); if (m > 1) { tx /= m; ty /= m; }
       const off = SHIELD_TILT * Math.max(0, 42 - shieldRadius(p));
       return { x: p.x + tx * off, y: p.y - 18 + (p.leg ? p.leg.drop : 0) + ty * off };
     }
     ```
  2. `view/index-04.txt` (drawStick, shield bubble). SEARCH `    const size = shieldRadius(p) + Math.sin(t * 0.2) * 1.5;   // M1-DEF-01a` -> REPLACE that line unchanged + new line `    const sc = shieldCentre(p);   // M1-DEF-02b: draw the bubble where the sim puts it`
  3. Same chunk. SEARCH `    ctx.beginPath(); ctx.arc(p.x, p.y - 18 + leg.drop, size, 0, Math.PI * 2); ctx.fill(); ctx.stroke();` (4 spaces) -> REPLACE `    ctx.beginPath(); ctx.arc(sc.x, sc.y, size, 0, Math.PI * 2); ctx.fill(); ctx.stroke();`
  4. Same chunk. SEARCH `      ctx.beginPath(); ctx.arc(p.x, p.y - 18 + leg.drop, size, 0, Math.PI * 2); ctx.fill();` (6 spaces) -> REPLACE `      ctx.beginPath(); ctx.arc(sc.x, sc.y, size, 0, Math.PI * 2); ctx.fill();`
  5. Same chunk. SEARCH `      ctx.beginPath(); ctx.arc(p.x, p.y - 18 + leg.drop, ringR, 0, Math.PI * 2); ctx.stroke();` -> REPLACE `      ctx.beginPath(); ctx.arc(sc.x, sc.y, ringR, 0, Math.PI * 2); ctx.stroke();`
- Pitfall: (a) analog only: on the keyboard a held direction rolls / spot-dodges / jumps out of shield, so `inp.analog` false = no tilt; (b) the stick is screen-y-down: stickY negative = up = bubble moves up (y smaller); (c) divide by `STICK.smash` (0.6, the roll / jump threshold) and cap the length at 1, so the full tilt is reachable without rolling; (d) do not touch the shield-drop / roll / spot-dodge lines in controlPlayer.
- Done when: section 198's two `M1-DEF-02b:` TODO lines pass (stick up 0.6 blocks the fair from 25 above that the untilted 12-HP shield lets through; `shieldCentre` offset 4.33 for stickX 0.3 at 10 HP, none on the keyboard); `M1-DEF-02b (guard)` (keyboard up still poked) keeps passing; section 198's M1-DEF-02a check and both guards keep passing. G1, G2; G3: the touch joystick is analog (tilts), G4: pad sticks are analog.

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
**[READY] count: 0** (spec run d7a0cbf: Backlog short, see the header line; items 1-3 are this pass's work)
88. M1-EDGE-05: DONE a1d5b66 (emerged; section 196 check()).
87. M1-DEF-01c: item 2 of this pass (spec run a1d5b66).
85. M1-ATK-02: DONE 71c262d (parts a-c; rapid-jab finisher left for M2 fighter kits).
86. M1-DEF-06 part c: item 2 of this pass (spec run ec8cd9a). Was: Melee lying time (lie until an input; auto getup after a maximum) together with a CPU knockdown choice in cpuThink's action branch (today the CPU gives no input in knockdown, so a longer lying time would leave it down: both must land in one item).
84. CPU platform play (after item 1): the CPU never jumps UP to a platform target either (its jump dice need `ad > 70` and aim at nothing); candidate for M1-CPU-07 / the reaction-time draft.
81. Golden frame data (section 75): regenerated at spec run 523e338, FRAMEDATA_EXPECTED emptied.

## Next for Harper to draft (in order)
Owner decision 32 (ROADMAP.md header) settled the design points; follow it. Copy each anchor line from the view/ chunk.
1. M1-EDGE-12 (owner decision 32a): after item 2 lands, move the hit TEST after every player has stepped (one pass over all attackers, then item 2's queue applies). Say which hitbox positions are tested (each attacker's circles after its own step), how `p.hbPrev` (swept circles), `hitLog`, `attackFrame` (it is incremented in the loop) and clankCheck stay right, and give one test row per ROADMAP case (roll start, ledge grab, landing). Your earlier draft (proposals/rejected/20261211-191524-M1-EDGE-12.md) was CI-rejected: read its reason.
2. M1-HIT-04 hitbox types (sleep, freeze, bury, stun; electric exists): one type per draft, Melee numbers or a logged estimate.
3. M1-TECH-07 SDI out of multi-hits / SDI through: measure with the existing SDI code (`hitlagNudge`) and say what is missing.
4. M1-ENG-02 part 2: one state family (movement) authoritative in `p.state` (read its ROADMAP status).
5. M1-CPU-03 rest: tech rate and recovery rate rising with the level (say how to measure them; the damage part is a check() now, section 200).
(Not for Harper: M1-HIT-05 is DROPPED for M1 (owner decision 32b); reviewer-side M1-DEF-04 part b, Backlog 82.)

## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
