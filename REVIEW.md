# Stick Melee Review
Reviewed commit: 8991d7b   Review time: 2026-12-11T13:40:00-06:00   Run: verify
Last spec run: d7a0cbf
Health: OK (index.html 3182 lines, unchanged since c4378c6; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 732/732 (node tests/sim.js); TODO 0/6 (items 1-3, sections 197-198, all measure the gap at d7a0cbf)
Roadmap: M0 48/49, M1 93/128, M2 0/66, M3 0/63, M4 0/34, M5 1/17, P 0/10 (STATE.md)
DEV_RULES violations since last review (c4378c6): none. Commits since: 96a738e, 510e493 (implementer: new proposals/ files only), c9bf2b6 ([MANUAL] owner decision 31), state commits; no "Other commits".
Backlog short: 0 [READY] (this run's spec budget went to 4 drafts (2 reviewed into items 1-3, 2 rejected) and items 1-3; every remaining unblocked M1 candidate needs a design decision first: M1-EDGE-12 (hit testing after every player stepped) waits for item 1, M1-HIT-05 needs the Melee direction rule, M1-CPU-03 needs a seed-robust measurement; next spec run writes [READY] specs for them)
Needs spec run (verify 8991d7b): (a) M1-DEF-02a LANDED (6ec5efa) but its TODO still fails (hp 0, blocked, shieldHP 12 -> 1.64). Measured: the fair hitbox is SWEPT: the hit connects on the update that moves circle 0 from (800,516) to (821,544) (px,py -> x,y), and `shieldPoked` tests only the end point (821,544) vs the bubble (800,558, r 16.95): dist 25 < 16 + 16.95, so no poke. The spec's "circle centred 55 above" geometry is the frame-6 position, which never connects. Needs a design decision (poke test on the swept start point, or a test geometry whose end point misses the bubble). M1-DEF-02b waits for it. (b) M1-ATK-10 rejected twice (edits/rejected/20261211-191348, -191454), same cause both times: the queued-hit patch makes the existing check `Brick fsmash KOs a recovering Stick at 50-70%` fail (brick fsmash 20%, zip usmash 100%): deferring applyHit past the per-player loop changes what that KO probe sees. Needs a redesign of where the queue flushes.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| M1-DEF-01b, M1-DEF-01c, M1-ATK-06, M1-CPU-05, M1-TECH-06 | VERIFIED (verify run c4378c6) | Re-read as one diff a1d5b66..d7a0cbf: matches the specs; no test-only code. |
| Draft proposals/M1-ATK-10-2.md | REVIEWED -> item 1 | Measured (section 197): fairs on the same update, P0 always wins (P1 12%, P0 0), whichever side P0 is on. Changed: hits are queued with `queueHit` (keeps the call's tail, so item 2 can edit it independently), applied before the game-over check. |
| Draft proposals/M1-DEF-02-3.md | REVIEWED -> items 2, 3 | Split poke / tilt. Kept `leg.drop` in the centre (it is sim state: updateLegs runs in simStep and hurtCapsule uses it). Measured (section 198): a fair circle 55 above a 12-HP shield touches the head and misses the bubble by 4.9, yet is blocked. |
| Draft proposals/M1-HIT-05.md | REJECTED | No source for "Melee default = attacker facing"; the done-when already holds today (dsmash back circle sends backward), so no test measures a gap. |
| Draft proposals/M1-CPU-03.md | REJECTED | No concrete change ("adjust until"); anchor is the jump dice. Measured over 8 seeds: 1570 1585 1726 1985 1871 2046 2248 2254 2179 2223 (only L4->L5 breaks 5%). |
| Seams / play-test | OK | Diff a1d5b66..d7a0cbf = DEF-01b/c, TECH-06, ATK-06, CPU-05. CPU survival DI (cpuThink) can hold the stick down-in on a launch toward the stage centre; on a grounded tumble hit with techT > 0 that is an amsah tech (applyASDI): allowed (Melee). Light shield (`shieldLight` reads `p.input.shieldPress`) is 0 for CPU input (no field), so CPUs keep hard-shield numbers. Fuzz, RDAD-2, R634-3 pass. Pass-level: item 1 changes when hits land (after the per-player loop) but not where they are tested; item 2's poke flag is computed at collection (geometry of that moment) and read by applyHit at apply time, so items 1 and 2 compose in either order. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-ATK-10; Lucas = M1-DEF-02a, M1-DEF-02b; Harper = drafting (see "Next for Harper"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time.
Base: d7a0cbf. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at d7a0cbf and occurs there once (checked with `grep -cF`). Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. Edit sites: item 1 = the line `function applyHit(...) {`, the `applyHit(p, op, ...` call's beginning in simStep's hit loop, the line after the per-player loop; item 2 = after `function shieldRadius`, the END of the same hit-loop call (`setKB: ah.setKB }`), applyHit's shield `if`; item 3 = item 2's `shieldCentre` line and drawStick's shield bubble. Items 1 and 2 touch different parts of the hit-loop line, so either may land first.
Items M1-DEF-01a/b/c, M1-ATK-06, M1-CPU-05, M1-TECH-06 are DONE (verified): do not resubmit them.

### 1. M1-ATK-10: trades (ROADMAP M1-ATK-10)
- Lane: Benjamin | After: none (edit sites: the line `function applyHit(...)` (`view/index-05.txt`), the first half of the hit-loop `applyHit(p, op, ...` call and the line after the per-player loop (`view/index-09.txt`); item 2 changes only the end of that call line, item 3 none of these)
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

### 2. M1-DEF-02a: shield pokes (ROADMAP M1-DEF-02, part a)
- Lane: Lucas | After: none (edit sites: after `function shieldRadius` (`view/index-07.txt`), the END of the hit-loop call (`setKB: ah.setKB }`, `view/index-09.txt`), applyHit's shield `if` (`view/index-05.txt`); item 1 changes only the beginning of the hit-loop call line)
- Why: section 198 at d7a0cbf: a shielding Stick with 12 shield HP (bubble radius ~20.6, centre `(x, y - 18 + leg.drop)` = 14 above its y) is hit by a fair circle (r 16) centred 55 above its x / y: the circle touches the head (hurt capsule head at y - 46, r 14) and misses the bubble by 4.9, yet the hit is blocked: applyHit blocks every hit on a shielding victim. Melee: a hitbox that misses the shrunken bubble hits the body ("shield poke").
- Change (3 blocks):
  1. `view/index-07.txt`. SEARCH the whole line `function shieldRadius(p) { return 16 + 26 * Math.max(0, p.shieldHP / SHIELD_MAX) * (1 + shieldLight(p)); }   // M1-DEF-01a: light shield up to 2x the HP part (estimate, GDD deviations)` -> REPLACE with that line unchanged, followed by these new lines (the first one exactly as written: item 3 searches for it):
     ```
     function shieldCentre(p) { return { x: p.x, y: p.y - 18 + (p.leg ? p.leg.drop : 0) }; }   // M1-DEF-02a: sim bubble centre (where drawStick draws it)
     function shieldPoked(v, h) {   // M1-DEF-02a: the connecting hitbox circle misses the bubble = shield poke
       if (!(v.shielding || v.shieldStun > 0) || !h) return false;
       const c = shieldCentre(v);
       return Math.hypot(h.x - c.x, h.y - c.y) > h.r + shieldRadius(v);
     }
     ```
  2. `view/index-09.txt`. SEARCH `setKB: ah.setKB }` -> REPLACE `setKB: ah.setKB, poke: shieldPoked(op, activeHitboxes(p)[ci]) }`
  3. `view/index-05.txt`. SEARCH `  if (victim.shielding || victim.shieldStun > 0) {` -> REPLACE `  if ((victim.shielding || victim.shieldStun > 0) && !opts.poke) {   // M1-DEF-02a: a shield poke skips the block and hits normally`
- Pitfall: (a) test only the circle that connected (`ci`, the index `hitCircle` returned), at its current position; (b) the normal hit path below already drops the victim's shield (`victim.shielding = false;`): add nothing there; (c) `p.leg.drop` is sim state (simStep calls updateLegs; hurtCapsule uses it): use exactly `p.leg ? p.leg.drop : 0`; (d) a full shield (radius 42) must still block the same fair (guard).
- Done when: section 198 `M1-DEF-02a: shield poke ...` passes; `M1-DEF-02 (guard)` (full shield blocks) and every shield check (sections 66, 192, 193) keep passing. G1, G2. G3/G4: no new input.

### 3. M1-DEF-02b: shield tilting (ROADMAP M1-DEF-02, part b)
- Lane: Lucas | After: M1-DEF-02a (it replaces item 2's `shieldCentre` line)
- Why: section 198: holding the analog stick in a direction while shielding does not move the bubble (no `shieldCentre` before item 2; after item 2 it is fixed). Melee: the stick moves the bubble toward that side, covering a poke. ROADMAP: offset = stick x 0.4 x (max radius - current radius) (estimate, GDD deviations "Shield tilt").
- Change (5 blocks):
  1. `view/index-07.txt`. SEARCH item 2's line `function shieldCentre(p) { return { x: p.x, y: p.y - 18 + (p.leg ? p.leg.drop : 0) }; }   // M1-DEF-02a: sim bubble centre (where drawStick draws it)` -> REPLACE:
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
  2. `view/index-04.txt` (drawStick, shield bubble). SEARCH `    const size = shieldRadius(p) + Math.sin(t * 0.2) * 1.5;   // M1-DEF-01a` -> REPLACE that line unchanged + new line `    const sc = shieldCentre(p);   // M1-DEF-02b: draw the bubble where the sim tests it`
  3. Same chunk. SEARCH `    ctx.beginPath(); ctx.arc(p.x, p.y - 18 + leg.drop, size, 0, Math.PI * 2); ctx.fill(); ctx.stroke();` (4 spaces) -> REPLACE `    ctx.beginPath(); ctx.arc(sc.x, sc.y, size, 0, Math.PI * 2); ctx.fill(); ctx.stroke();`
  4. Same chunk. SEARCH `      ctx.beginPath(); ctx.arc(p.x, p.y - 18 + leg.drop, size, 0, Math.PI * 2); ctx.fill();` (6 spaces) -> REPLACE `      ctx.beginPath(); ctx.arc(sc.x, sc.y, size, 0, Math.PI * 2); ctx.fill();`
  5. Same chunk. SEARCH `      ctx.beginPath(); ctx.arc(p.x, p.y - 18 + leg.drop, ringR, 0, Math.PI * 2); ctx.stroke();` -> REPLACE `      ctx.beginPath(); ctx.arc(sc.x, sc.y, ringR, 0, Math.PI * 2); ctx.stroke();`
- Pitfall: (a) analog only: on the keyboard a held direction rolls / spot-dodges / jumps out of shield, so `inp.analog` false = no tilt; (b) the stick is screen-y-down: stickY negative = up = bubble moves up (y smaller); (c) divide by `STICK.smash` (0.6, the roll / jump threshold) and cap the length at 1, so the full tilt is reachable without rolling; (d) do not touch the shield-drop / roll / spot-dodge lines in controlPlayer.
- Done when: section 198's three `M1-DEF-02b:` TODO lines pass (stick up 0.6 blocks the fair the untilted shield lets through; `shieldCentre` offset 4.33 for stickX 0.3 at 10 HP, none on the keyboard; keyboard up still poked); item 2's lines and guard keep passing. G1, G2; G3: the touch joystick is analog (tilts), G4: pad sticks are analog.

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
Spec run d7a0cbf: drafts ATK-10 and DEF-02 became items 1-3; HIT-05 and CPU-03 were rejected (reasons at the bottom of proposals/rejected/M1-HIT-05.md and M1-CPU-03.md: read them). Copy each anchor line from the view/ chunk.
1. M1-EDGE-12 hit on the frame a move ends / an action starts (after item 1 lands): move the hit TEST (not only the apply) after every player has stepped, so a P1 roll's intangible frames match a P0 roll's (ROADMAP finding: P1 rolling is hit on roll frames 3 and 17+, P2 on 3-4 and 18+). Say which update's hitbox positions are tested and how `p.hbPrev` (swept circles) and `hitLog` stay right; give the table rows of the ROADMAP done-when.
2. M1-HIT-05 hitbox angle flipping: cite the Melee rule, list every move whose direction changes, one test that fails today. Anchor after item 2 lands (it changes `setKB: ah.setKB }`).
3. M1-HIT-04 hitbox types (sleep, freeze, bury, stun; electric exists): one type per draft, Melee numbers or a logged estimate.
4. M1-TECH-07 SDI out of multi-hits / SDI through: measure with the existing SDI code (`hitlagNudge`) and say what is missing.
5. M1-ENG-02 part 2: one state family (movement) authoritative in `p.state` (read its ROADMAP status).
(Reviewer-side, not for Harper: M1-CPU-03 measurement, M1-DEF-04 part b, the out-of-shield table as tests, Backlog 82.)

## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
