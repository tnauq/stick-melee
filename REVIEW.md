# Stick Melee Review
Reviewed commit: a3481a8   Review time: 2026-12-11T18:30:00-06:00   Run: verify
Last spec run: fca5066
Health: OK (index.html 3200 lines: M1-ATK-10 dd59664 and M1-DEF-02b b10c795 via apply-edits; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 746/746 (node tests/sim.js; M1-HIT-04a's 4 lines promoted to check(); M1-HIT-10 fixture fixed)
Roadmap: M0 48/49, M1 104/129 (owner decision 34: 7 M1 items moved out, marked DROPPED for M1), M2 0/70, M3 0/64, M4 0/34, M5 1/17, P 0/10
DEV_RULES violations since 5e80c1b: none (implementer commits 66afd40, 3bc5a33 create edits/ and proposals/ files only; apply / state commits; no other commits).
Needs spec run: Backlog empty (0 [READY]; 89 moved to item 4 at verify run a3481a8). Owner decision 34 (2026-12-11 night): every remaining M1 item is completed in M1 except 7 moved to M2 / M3 (ROADMAP header). Unblocked now: M1-EDGE-06..09 (headless Chromium), M1-HUD-04 input display, M1-MOV-09 moonwalk, M1-MOV-13, the CPU items 03 rest / 04 / 06-10, M1-INP-02 rest, M1-ENG-02 part 2, M1-ART-01 / 02. The next spec run tops up to 6 from these and Harper's drafts.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| M1-ATK-10 | VERIFIED dd59664 | Diff = the 3 spec blocks exactly (hitEvents / queueHit, the one queued call, the apply line after the loop); no test-only code. Section 197 both trade lines pass (12% each on update 6, sides swapped identical): promoted to check(). |
| M1-DEF-02b | VERIFIED b10c795 | Diff = the 5 spec blocks exactly. The section 198 tilt TODO was WRONG: it wrote `v.input` on P2, which readInput overwrites every update (shield not held, shielding false both ways). Rewritten with a stubbed pad on P1 (R held, stick y -0.6): at b10c795 the tilted shield blocks (hp 0, shield 12 -> 1.64, still shielding, grounded), untilted is poked (hp 12); at b10c795^ both are poked. Promoted with the shieldCentre line. |
| M1-HIT-04a | VERIFIED 4cf90ce | Diff = the spec blocks (ACTIONS line, stepAction, actionInput mash, applyHit sleep block, sleepFrames, actionPose); no test-only code. Cosmetic: the ACTIONS block put the new line's comment after the old respawn line's text (respawn comment lost), harmless. Section 202: 91 / 190 frames, mash < 0.6x, wake on hit (hitstun 26), own pose: promoted to check(). |
| M1-EDGE-12 | REJECTED (reviewer side) | edits/rejected/20261211-231547: M1-EDGE-12's 2 TODO lines pass with the edit, but M1-HIT-10 failed (gAir true, aGround false). Cause: the test pinned the 'airborne' victim at y = a.y, onGround false; now the victim steps before the hit pass, lands, and counts as grounded. Fixed tests/sim.js (airborne victim placed at a.y - 14, vy -2); verified in a scratch copy with the edit applied: 742/742, EDGE-12 TODO-PASS x2. Resubmit the SAME edit file unchanged. |
| Draft proposals/M1-EDGE-12-2.md | REVIEWED -> item 1 | Right idea, not implementable as written: after the step `attackFrame` has advanced (and `attackType` may be null), so `activeHitboxes(p)` / `atkData(p)` cannot be called in a later pass. Rewritten: snapshot the frame's circles + per-circle data in the loop, test them after it. Measured (section 201): the roll window for a P1 vs a P2 victim differs by one update (jab start k: 0, 16+ vs 0-1, 17+); spot dodge 15+ vs 16+. |
| Draft proposals/M1-HIT-04.md | REVIEWED -> item 2 (M1-HIT-04a) | Kept sleep only; the flat 180-frame `sleepT` field became an `asleep` action (ACTIONS / startAction / stepAction already lock input and end at dur) with a %-based length, mashing, wake on hit, no re-sleep, grounded non-tumble only and its own pose. SmashWiki "Sleep (effect)": length depends on damage and KB, no formula: logged estimate (GDD deviations, owner decision 33). Stun split off as Backlog [READY] 89. |
| Seams / play-test | 1 finding -> item 1 | Diff 2441fca..fca5066 = EDGE-21, ATK-10, DEF-02b. ATK-10 queues only the main hit loop: getup attack, slide and ledge attack (`stepAction`) still call `applyHit` at once inside the loop, so their trades still favour the lower slot: folded into item 1. The queued apply reads the attacker AFTER its step (`attacker.attackType` for staling / training lastMove): the same move unless it ended on the hit update, then staling still pushes the move: harmless. Fuzz, 2P / pad fuzz, KO table pass. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-EDGE-12 (resubmit, same edit file: the rejection was a test fixture, now fixed); Lucas = M1-ART-03, M1-HIT-04b (item 4); Harper = drafting (see "Next for Harper"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time.
Base: fca5066. Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes), G5 (item 2's pose). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at fca5066 and occurs there once (checked with `grep -cF`). Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. Edit sites: item 1 = `hitTest` (index-04), the hit loop and the line after the per-player loop in simStep (index-09), three `applyHit(` calls in stepAction (index-07); item 2 = `pushStale` and applyHit's crouch-cancel comment (index-05), ACTIONS / stepAction (index-07), actionPose (index-04), actionInput (index-08); item 3 = drawStick's two shield colour lines (index-04). No two items share a line.
Items M1-ATK-10 (dd59664) and M1-DEF-02b (b10c795) are DONE (verified): do not resubmit them.

### 1. M1-EDGE-12: test all hits after every player has stepped (ROADMAP M1-EDGE-12; owner decision 32a)
- Lane: Benjamin | After: none (edit sites: `hitTest` in `view/index-04.txt`, simStep's hit loop and the line after the per-player loop in `view/index-09.txt`, three `applyHit(` lines in stepAction in `view/index-07.txt`; items 2 and 3 touch none of these lines)
- Why: section 201 at fca5066: a Stick rolls (update 0) and the other Stick, pinned 24 behind it, starts a jab on update k. The jab hits for k = 0 and 16+ when the roller is P1 but k = 0-1 and 17+ when it is P2; a spot dodge 15+ vs 16+. simStep tests each attacker's hitboxes inside `players.forEach(p => {`, so when P1 attacks, P2 has not stepped yet (its roll timer is one behind). Owner decision 32a: every player steps first, then one pass tests all hitboxes against everyone's updated hurtboxes; M1-ATK-10's `queueHit` then applies them.
- Change (6 blocks):
  1. `view/index-04.txt`. SEARCH `function hitTest(a, b, type) {` -> REPLACE with this new function followed by the original line unchanged:
     ```
     function hitCircleList(list, b, type) {   // M1-EDGE-12: hitCircle on a snapshot list of circles
       if (type === 'fsmash' && isLowProfile(b)) return -1;
       const c = hurtCapsule(b);
       return list.findIndex(h => h.px !== undefined ? capsulesTouch(h.px, h.py, h.x, h.y, h.r, c) : circleHitsCapsule(h.x, h.y, h.r, c));
     }
     ```
     (the same body as `hitCircle`, which stays as it is; `hitCircle` reads `activeHitboxes(a)`, the new one reads `list`.)
  2. `view/index-09.txt` (simStep, inside the active-frame branch, 8 spaces of indent). SEARCH these 17 lines exactly:
     ```
        players.forEach(op => {
          if (op !== p && op.stocks > 0 && !isIntangible(op) && !(op.action && op.action.type === 'grabbed')) {
            const ci = hitCircle(p, op, p.attackType);
            if (ci < 0) return;
            const key = grp + ':' + op.id;
            if (p.hitLog && p.hitLog[key]) return;
            const hb = attacks[p.attackType].hitboxes[ci];
            const ah = atkData(p, hb);
            if (!targetOK(hb.targets ? { targets: hb.targets } : ah, op)) return;
            if (ah.grab) { if (!(op.invincible > 0) && !op.ledge) commandGrab(p, op); p.hitThisMove = true; return; }
            const ang = (p.attackType === 'dspecial' && p.onGround) ? (ah.groundAngle != null ? ah.groundAngle : ah.angle) : ah.angle;
            queueHit(p, op, ah.dmg, ah.bkb, ang, ah.kbg, { electric: !!ah.electric, move: p.attackType, setKB: ah.setKB, poke: shieldPoked(op, activeHitboxes(p)[ci]) });
            if (!p.hitLog) p.hitLog = {};
            p.hitLog[key] = true;
            p.hitThisMove = true;
          }
        });
     ```
     REPLACE with ONE line (8 spaces): `        const hbs = attacks[p.attackType].hitboxes || []; p.hitSnap = { type: p.attackType, grp, list: activeHitboxes(p), hbs, ahs: hbs.map(hb => atkData(p, hb)), dsGround: p.attackType === 'dspecial' && p.onGround };   // M1-EDGE-12: this frame's circles, tested after every player has stepped`
  3. `view/index-09.txt`. SEARCH `  for (const e of hitEvents.splice(0)) applyHit(e.attacker, e.victim, ...e.rest);` -> REPLACE with a new hit pass (2 spaces of indent) followed by the original line unchanged. The pass is `  players.forEach(p => { ... });` with the comment `// M1-EDGE-12: one hit pass after every player has stepped (owner decision 32a)`, containing:
     - first `const s = p.hitSnap; p.hitSnap = null; if (!s || (p.action && p.action.type === 'grabbed')) return;` (consume the snapshot; an attacker grabbed earlier in this pass hits nobody);
     - then the 17 lines removed in block 2, moved here unchanged except: `hitCircle(p, op, p.attackType)` -> `hitCircleList(s.list, op, s.type)`; `const key = grp + ':' + op.id;` -> `const key = s.grp + ':' + op.id;`; the two lines `const hb = attacks[p.attackType].hitboxes[ci];` / `const ah = atkData(p, hb);` -> `const hb = s.hbs[ci], ah = s.ahs[ci];`; `(p.attackType === 'dspecial' && p.onGround) ?` -> `s.dsGround ?`; `move: p.attackType` -> `move: s.type`; `shieldPoked(op, activeHitboxes(p)[ci])` -> `shieldPoked(op, s.list[ci])`. Everything else (the victim conditions, targetOK, the commandGrab line, `queueHit(...)`, hitLog, hitThisMove) stays word for word.
  4. `view/index-07.txt` (stepAction, getup attack). SEARCH `applyHit(p, op, 6, 80, 361, 50); a.hit = true;` -> REPLACE `queueHit(p, op, 6, 80, 361, 50); a.hit = true;`
  5. Same chunk (slide). SEARCH `          applyHit(p, op, SLIDE_HIT.dmg, SLIDE_HIT.bkb, SLIDE_HIT.angle, SLIDE_HIT.kbg);` -> REPLACE `          queueHit(p, op, SLIDE_HIT.dmg, SLIDE_HIT.bkb, SLIDE_HIT.angle, SLIDE_HIT.kbg);`
  6. Same chunk (ledge attack). SEARCH `applyHit(p, op, 8, 0, 361, 100, { setKB: 90 }); a.hit = true;` -> REPLACE `queueHit(p, op, 8, 0, 361, 100, { setKB: 90 }); a.hit = true;`
- Pitfall: (a) the snapshot MUST be taken where the old block was (before `p.hbPrev = ...`, `p.attackFrame++` and the end-of-move reset): after the step `activeHitboxes(p)` gives the next frame's circles and `p.attackType` may be null, so never call `activeHitboxes(p)` / `atkData(p, ...)` in the pass; (b) leave the `p.hbPrev = ...` line where it is (the swept `px` / `py` are already inside `s.list`); (c) the pass runs BEFORE the `hitEvents` line so its hits are applied in the same update; (d) the throw line in stepAction (`applyHit(p, v, T.dmg, ...)`) stays immediate; (e) clankCheck is unchanged; (f) if apply-edits rejects the file only because a timing check() moved by one update, do not change other code: submit `ITEM: SKIPPED M1-EDGE-12` with the failing check names in its bullets, and the reviewer re-baselines (owner decision 32a).
- Done when: section 201's two `M1-EDGE-12:` TODO lines pass (roll pattern 1000000000000000111111111111111 and spot-dodge pattern 0000000000000001111111111111111 for both slots); section 197's trade checks, section 198's shield checks and section 75's golden frame data unchanged. G1, G2.

### 2. M1-HIT-04a: DONE 4cf90ce (verified at a3481a8; do not resubmit) - sleep hits (ROADMAP M1-HIT-04, part a)
- Lane: Lucas | After: none (edit sites: `pushStale` and applyHit's crouch-cancel comment in `view/index-05.txt`, `respawn:` in ACTIONS and stepAction's `case 'spotdodge': ...` line in `view/index-07.txt`, actionPose's `case 'shieldbreak': {` in `view/index-04.txt`, actionInput's knockdown line in `view/index-08.txt`; items 1 and 3 touch none of these lines)
- Why: section 202 at fca5066: `applyHit(a, v, 1, 0, 361, 0, { effect: 'sleep' })` on a grounded Stick leaves no state (no action; the effect is ignored). The M2 kits (Puff's sing, Shade) need a sleep hitbox effect. Melee (SmashWiki "Sleep (effect)"): the length depends on the victim's damage and the move's knockback; an already sleeping fighter is not re-slept; a hit wakes. No formula found: estimate (GDD deviations "Sleep").
- Change (6 blocks):
  1. `view/index-07.txt`. SEARCH `  respawn:     { dur: 300 },` -> REPLACE with the original line unchanged followed by `  asleep:      { dur: 90 },                // M1-HIT-04a: sleep; startAction passes dur = sleepFrames(victim %) (estimate, GDD deviations)`
  2. Same chunk, stepAction. SEARCH `    case 'spotdodge': case 'tech': case 'getup': case 'release': case 'knockdown': p.vx *= 0.5; break;` -> REPLACE `    case 'spotdodge': case 'tech': case 'getup': case 'release': case 'knockdown': case 'asleep': p.vx *= 0.5; break;`
  3. `view/index-05.txt`. SEARCH `function pushStale(p, move) {` -> REPLACE with these two lines followed by the original line unchanged:
     ```
     const SLEEP_BASE = 90, SLEEP_PER_PCT = 1.0, SLEEP_MASH = 3;   // M1-HIT-04a: sleep length and mash (estimate, GDD deviations)
     function sleepFrames(pct) { return Math.round(SLEEP_BASE + SLEEP_PER_PCT * pct); }
     ```
  4. Same chunk (applyHit). SEARCH `  // Crouch cancel: crouching takes 2/3 knockback; weak hits can't lift you off the ground.` -> REPLACE with this block followed by the original line unchanged (2 spaces of indent on the `if` line):
     ```
     if (opts.effect === 'sleep' && victim.onGround && kb <= 80) {   // M1-HIT-04a: a grounded, non-tumble sleep hit: no launch
       if (!(victim.action && victim.action.type === 'asleep')) startAction(victim, 'asleep', { dur: sleepFrames(victim.hp) });   // never re-slept
       victim.vx = 0; victim.vy = 0; victim.kbVx = 0; victim.kbVy = 0; victim.hitstun = 0; victim.tumble = false; victim.lastKB = kb;
       victim.hitstop = hitlagFrames(dmg); attacker.hitstop = Math.max(attacker.hitstop, hitlagFrames(dmg));
       emit('particles', victim.x, victim.y - 30, 6, 0);
       return;
     }
     ```
  5. `view/index-08.txt` (actionInput). SEARCH `  } else if (a.type === 'knockdown' && a.t >= 10) {` -> REPLACE with these two lines followed by the original line unchanged:
     ```
       } else if (a.type === 'asleep') {   // M1-HIT-04a: mashing wakes sooner (the same inputs as a grab struggle)
         if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge) a.t += SLEEP_MASH;
     ```
  6. `view/index-04.txt` (actionPose). SEARCH `    case 'shieldbreak': {` -> REPLACE with this new line followed by the original line unchanged: `    case 'asleep': return { arms: A(-15, 5, -25, 10), stance: { near: 8, far: -8 }, drop: 10, tilt: 14 * p.facing + Math.sin(t * 0.05) * 3 };   // M1-HIT-04a: slumped, slow breathing sway`
- Pitfall: (a) the sleep block goes AFTER the jab-reset block and after `victim.hp` is raised (so `sleepFrames` reads the % after the hit) and before crouch cancel; a shielded sleep hit never reaches it (the shield branch returns first: blocked); (b) an airborne or tumble (kb > 80) sleep hit falls through to the normal launch; (c) a normal hit wakes the sleeper by itself (applyHit's `victim.action = null` line): add nothing for that; (d) no hitbox has `effect` yet, so do NOT touch the simStep hit loop (item 1 moves it); the M2 kits pass `effect` later; (e) `'asleep'` is NOT a grounded-only action (do not add it to GROUND_ONLY_ACTIONS).
- Done when: section 202's four `M1-HIT-04a:` TODO lines pass (sleepFrames 91 / 190; 91 and 190 asleep updates; mashing < 0.6x; a second sleep hit changes nothing; a normal hit wakes; own pose) and its guard (airborne / tumble sleep hits are normal hits) keeps passing. G1, G2, G5 (the pose test, section 76). Phone / pad: no new input (mashing uses existing buttons).

### 3. M1-ART-03: a light shield is drawn paler (ROADMAP M1-ART-03, light-shield part)
- Lane: Lucas | After: none (edit site: drawStick's two shield colour lines in `view/index-04.txt`; items 1 and 2 touch none of these lines)
- Why: section 203 at fca5066: the bubble outline is `rgba(r, g, 255, 0.75)` for a hard (L) and the lightest (Semicolon) shield alike; the light one is only larger. ROADMAP: larger and more transparent for a light shield.
- Change (2 blocks, `view/index-04.txt`):
  1. SEARCH ``    ctx.fillStyle = `rgba(${r}, ${gC}, 255, 0.22)`;`` -> REPLACE with two lines: `    const la = 1 - 0.5 * shieldLight(p);   // M1-ART-03: a light shield is paler` and ``    ctx.fillStyle = `rgba(${r}, ${gC}, 255, ${0.22 * la})`;``
  2. SEARCH ``    ctx.strokeStyle = p.shieldStun > 0 ? 'rgba(255, 120, 120, 0.9)' : `rgba(${r}, ${gC}, 255, 0.75)`;`` -> REPLACE ``    ctx.strokeStyle = p.shieldStun > 0 ? 'rgba(255, 120, 120, 0.9)' : `rgba(${r}, ${gC}, 255, ${0.75 * la})`;``
- Pitfall: (a) `la` must be declared before the fillStyle line (block 1 puts it there); (b) leave the shield-stun red and the powershield lines alone; (c) render-only: no sim change.
- Done when: section 203's `M1-ART-03:` TODO line passes (lightest 0.375, hard 0.75); section 139's powershield ring check keeps passing. G1.

### 4. M1-HIT-04b: stun hits (ROADMAP M1-HIT-04, part b; spec run fca5066, moved to the pass by verify run a3481a8; was Backlog 89)
- Lane: Lucas | After: none (M1-HIT-04a landed at 4cf90ce; SEARCH anchors re-checked at a3481a8, each once: `  asleep:      { dur: 90 },`, `case 'asleep': p.vx *= 0.5; break;`, `function sleepFrames(pct)`, `if (opts.effect === 'sleep'`, `} else if (a.type === 'asleep') {`, `    case 'asleep': return`; note the ACTIONS asleep line now carries the old respawn comment text after its own comment: do not anchor on it)
- Why: section 204 at fca5066: `applyHit(a, v, 1, 0, 361, 0, { effect: 'stun' })` leaves no state. The M2 kits (Volt / Shade, ROADMAP M1-HIT-04 "stun (paralysis)") need a paralysis effect. Closest Melee data: Mewtwo's Disable (a dizzy state whose length grows with damage); no formula found: estimate stunFrames(%) = round(40 + 0.6 x %), mashable like sleep, and unlike sleep it also hits airborne victims (they fall frozen). GDD deviations "Stun".
- Change (5 blocks, after item 2):
  1. `view/index-07.txt` ACTIONS: after item 2's `  asleep: ...` line add `  stunned:     { dur: 40 },                // M1-HIT-04b: paralysis; startAction passes dur = stunFrames(victim %) (estimate, GDD deviations)`.
  2. stepAction: add `case 'stunned':` to item 2's line `case 'spotdodge': ... case 'asleep': p.vx *= 0.5; break;` (just before `p.vx *= 0.5`).
  3. `view/index-05.txt`: after item 2's `function sleepFrames(pct) { ... }` line add `const STUN_BASE = 40, STUN_PER_PCT = 0.6;   // M1-HIT-04b (estimate, GDD deviations)` and `function stunFrames(pct) { return Math.round(STUN_BASE + STUN_PER_PCT * pct); }`.
  4. applyHit: right before item 2's `if (opts.effect === 'sleep' ...` line add an analogous block `if (opts.effect === 'stun' && kb <= 80) { ... }` with these differences from the sleep block: no `victim.onGround` condition; action `'stunned'` with `dur: stunFrames(victim.hp)` and not restarted while already `'stunned'`; `victim.vx = 0; victim.kbVx = 0; victim.kbVy = 0;` but NOT `victim.vy = 0` (an airborne victim keeps falling); the same hitstun / tumble / lastKB / hitstop lines, `emit('particles', ...)` and `return;`.
  5. actionInput: change item 2's `} else if (a.type === 'asleep') {` to `} else if (a.type === 'asleep' || a.type === 'stunned') {` and add to actionPose, before `case 'asleep':`, `    case 'stunned': return { arms: A(160, 20, 150, 25), stance: { near: 10, far: -10 }, drop: 2, tilt: Math.sin(t * 0.9) * 4 };   // M1-HIT-04b: arms up, fast twitch`.
- Pitfall: (a) a stunned player in the air must still land: do not set `p.noGrav` and do not skip physics; (b) 'stunned' is not a grounded-only action; (c) do not touch the simStep hit loop (no hitbox has `effect` yet).
- Done when: section 204's two `M1-HIT-04b:` TODO lines pass (stunFrames 40 / 100; 41 and 100 stunned updates; an airborne Stick stunned 40 above the floor has landed when it ends; own pose, different from asleep / shieldbreak / knockdown); section 202 keeps passing. G1, G2, G5.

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
**[READY] count: 0** (verify run a3481a8 moved 89 to the pass as item 4; Backlog short: Needs spec run: Backlog empty)
88. M1-EDGE-05: DONE a1d5b66 (emerged; section 196 check()).
87. M1-DEF-01c: item 2 of this pass (spec run a1d5b66).
85. M1-ATK-02: DONE 71c262d (parts a-c; rapid-jab finisher left for M2 fighter kits).
86. M1-DEF-06 part c: item 2 of this pass (spec run ec8cd9a). Was: Melee lying time (lie until an input; auto getup after a maximum) together with a CPU knockdown choice in cpuThink's action branch (today the CPU gives no input in knockdown, so a longer lying time would leave it down: both must land in one item).
84. CPU platform play (after item 1): the CPU never jumps UP to a platform target either (its jump dice need `ad > 70` and aim at nothing); candidate for M1-CPU-07 / the reaction-time draft.
81. Golden frame data (section 75): regenerated at spec run 523e338, FRAMEDATA_EXPECTED emptied.

## Next for Harper to draft (in order)
Copy each anchor line from the view/ chunk. Skip any ID already assigned above or [READY] in the Backlog. Owner decision 34 (ROADMAP header) says which M1 items are kept; do not draft M1-MOV-05 crawl, M1-MOV-14, M1-HIT-14, M1-ATK-14, M1-ATK-16, M1-ENG-01 or M1-GRAB-05 (moved to M2 / M3).
1. M1-HIT-04c freeze (Twins): an ice-block state; the frozen player slides with knockback, breaks out on a hit, a timer from % and mashing. Write it AFTER M1-HIT-04a / 04b (it reuses the sleep constants and the actionInput mash branch); Melee numbers or a logged estimate.
2. M1-HIT-04d bury (Golem down-B): grounded victims only, stuck in the floor, a timer from %, mashing; airborne victims take a normal hit.
3. M1-MOV-13 air jumps with falling heights: per-fighter `airJumpHeights`, tested with a stand-in fighter given 5 air jumps.
4. M1-HUD-04 input display (training): a toggle that draws the stick position and pressed buttons from `p.input` (owner decision 34a: no M3-REP-05 needed).
5. M1-CPU-08 CPU shield punishes (level 5+): after shieldstun, punish with the fastest out-of-shield option that beats the attacker's remaining frames.
(Not for Harper: M1-EDGE-12 and M1-HIT-04a are this pass's items 1-2; M1-HIT-04b is [READY] 89; M1-DEF-04 part b and M1-EDGE-06..09 are reviewer-side tests.)

## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
