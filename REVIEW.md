# Stick Melee Review
Reviewed commit: e60b00a   Review time: 2026-12-11T17:50:00-06:00   Run: spec
Last spec run: e60b00a
Health: OK (index.html 3213 lines, unchanged since a3481a8; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 749/749 (node tests/sim.js; 3 new guard check()s; todo 0/18: 5 open lane lines + 13 new TODO lines for items 5-6 and [READY] 90-95)
Roadmap: M0 48/49, M1 104/129, M2 0/70, M3 0/64, M4 0/34, M5 1/17, P 0/10
DEV_RULES violations since a3481a8: none (STATE.md: no implementer submissions, no other commits).
Backlog: 6 [READY] (90-95, all new this run; owner decision 31a as amended by the owner at 17:42 today: fill to 6 every spec run).

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| M1-EDGE-12 | NOT ATTEMPTED since the fixture fix | No edit file since edits/rejected/20261211-231547 (the rejection was the M1-HIT-10 test fixture, fixed at a3481a8). Section 201 still TODO-FAIL (R ["1000000000000000111111111111111","1100000000000000011111111111111"]). Resubmit the same edit file. |
| M1-ART-03 | NOT ATTEMPTED | Section 203 TODO-FAIL (light and hard outline both alpha 0.75). |
| M1-HIT-04b | NOT ATTEMPTED | Section 204 TODO-FAIL (`stunFrames` undefined, no 'stunned' action). Anchors re-checked at e60b00a: each once. |
| Draft proposals/M1-HIT-04c.md | REVIEWED -> item 5 | Right item, too thin to implement (no blocks, no slide rule). Rewritten: freeze is decided before crouch cancel and applied AFTER the normal launch (the block keeps kbVx / kbVy and slides, no hitstun / DI / ASDI); any hit on a frozen victim breaks it; timer 60 + 0.5 x % (draft 120 + 0.8 x %: 2 s of ice from a 0-KB hit is too long; estimate, GDD deviations "Freeze"), mash = SLEEP_MASH; anchors chosen so items 4 and 5 never edit the same line. Section 205. |
| Seams / play-test | no new finding | index.html diff fca5066..e60b00a = M1-HIT-04a only (verified at a3481a8). Checked for items 4-6 and [READY] 90-92: `onLand` starts no landing lag while an action runs, so a frozen / stunned airborne victim stays in its action through landing; `canGrab` refuses any action but airdodge, so an ice block cannot grab the ledge (it can be gimped, as in Melee); effects are decided in applyHit after `victim.action = null` would have woken a sleeper, so freeze / bury on a sleeping victim replace the sleep. Fuzz, 2P / pad fuzz, KO table pass. |
| STATE.md "Last implementer run": 3e1c88e, 128f3bb, drafts 1/1, idle none | OK | Harper's one draft reviewed above. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-EDGE-12 (item 1: resubmit, same edit file: the rejection was a test fixture, now fixed), then M1-MOV-13 (item 6); Lucas = M1-ART-03 (item 3), M1-HIT-04b (item 4), then M1-HIT-04c (item 5); Harper = drafting (see "Next for Harper"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time.
Base: fca5066 (items 1, 3, 4); e60b00a (items 5, 6). Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes), G5 (the poses of items 4 and 5). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at fca5066 and occurs there once (checked with `grep -cF`). Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. Edit sites: item 1 = `hitTest` (index-04), the hit loop and the line after the per-player loop in simStep (index-09), three `applyHit(` calls in stepAction (index-07); item 2 = `pushStale` and applyHit's crouch-cancel comment (index-05), ACTIONS / stepAction (index-07), actionPose (index-04), actionInput (index-08); item 3 = drawStick's two shield colour lines (index-04); item 4 = see its Lane line; item 5 = the `respawn:` ACTIONS line (index-07), the `sleepFrames` line, applyHit's crouch-cancel comment and its `  victim.fastFalling = false;` line (index-05), actionInput's knockdown line (index-08), actionPose's `case 'shieldbreak': {` (index-04); item 6 = `function wallJump(p) {` and `    p.vy = p.s.dj;` (index-06). No two items replace the same line: items 4 and 5 only insert next to lines the other leaves unchanged, so every SEARCH text stays unique whichever lands first.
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
- Lane: Lucas | DONE. Its code (`asleep` in ACTIONS, `sleepFrames`, the applyHit sleep block, the actionInput mash branch, the `asleep` pose) is what items 4 and 5 build next to.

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

### 5. M1-HIT-04c: freeze hits (ROADMAP M1-HIT-04, part c; Harper's draft, rewritten)
- Lane: Lucas | After: M1-HIT-04b (no shared line: every SEARCH text below is a line item 4 leaves unchanged; ordered after it only so the stun / freeze blocks land in one sequence)
- Why: section 205 at e60b00a: `applyHit(a, v, 1, 0, 361, 0, { effect: 'freeze' })` leaves no state. Twins (M2) need an ice block: Melee's Blizzard / Freezie freeze the victim, the block keeps sliding with the hit's knockback, a hit breaks it, longer with damage (SmashWiki "Freeze", no formula): estimate freezeFrames(%) = round(60 + 0.5 x %), GDD deviations "Freeze".
- Change (6 blocks):
  1. `view/index-07.txt` (ACTIONS). SEARCH `  respawn:     { dur: 300 },` -> REPLACE with the original line unchanged followed by `  frozen:      { dur: 60 },                // M1-HIT-04c: ice block; startAction passes dur = freezeFrames(victim %) (estimate, GDD deviations)`
  2. `view/index-05.txt`. SEARCH `function sleepFrames(pct) { return Math.round(SLEEP_BASE + SLEEP_PER_PCT * pct); }` -> REPLACE with the original line unchanged followed by these two lines:
     ```
     const FREEZE_BASE = 60, FREEZE_PER_PCT = 0.5;   // M1-HIT-04c: freeze length (estimate, GDD deviations); mashing uses SLEEP_MASH
     function freezeFrames(pct) { return Math.round(FREEZE_BASE + FREEZE_PER_PCT * pct); }
     ```
  3. Same chunk (applyHit). SEARCH `  // Crouch cancel: crouching takes 2/3 knockback; weak hits can't lift you off the ground.` -> REPLACE with this line (2 spaces of indent) followed by the original line unchanged:
     `  const freezeIt = opts.effect === 'freeze' && kb <= 80 && !(victim.action && (victim.action.type === 'frozen' || victim.action.type === 'grabbed'));   // M1-HIT-04c: a frozen victim is broken out (normal hit), never re-frozen`
  4. Same chunk (applyHit, further down). SEARCH `  victim.fastFalling = false;` -> REPLACE with the original line unchanged followed by (2 spaces of indent):
     `  if (freezeIt) { startAction(victim, 'frozen', { dur: freezeFrames(victim.hp) }); victim.hitstun = 0; victim.tumble = false; victim.diPending = false; victim.asdiPending = false; }   // M1-HIT-04c: launched as usual, the block keeps kbVx / kbVy and slides`
  5. `view/index-08.txt` (actionInput). SEARCH `  } else if (a.type === 'knockdown' && a.t >= 10) {` -> REPLACE with these two lines followed by the original line unchanged:
     ```
       } else if (a.type === 'frozen') {   // M1-HIT-04c: mashing breaks the ice sooner (the same inputs as a grab struggle)
         if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge) a.t += SLEEP_MASH;
     ```
  6. `view/index-04.txt` (actionPose). SEARCH `    case 'shieldbreak': {` -> REPLACE with this line followed by the original line unchanged: `    case 'frozen': return { arms: A(40, 10, -40, 10), stance: { near: 7, far: -7 }, drop: 0, tilt: 0 };   // M1-HIT-04c: stiff, no sway (inside the ice)`
- Pitfall: (a) block 3 only DECIDES (before crouch cancel cuts kb); the action starts in block 4, AFTER applyHit has set the launch and run `victim.action = null`; putting `startAction` in block 3 would be wiped by that line; (b) do NOT zero `kbVx` / `kbVy` / `vx` and add no stepAction case: the normal physics slides and drops the block; (c) do not add 'frozen' to GROUND_ONLY_ACTIONS (the block keeps falling off an edge); (d) a hit on a frozen victim needs no code: `freezeIt` is false and the normal path ends the action; (e) do not touch the simStep hit loop (item 1 moves it; no hitbox has `effect` yet).
- Done when: section 205's four `M1-HIT-04c:` TODO lines pass (freezeFrames 60 / 110; 61 and 110 frozen updates, hitstun 0, airborne victims frozen and landed at the end; slides > 10 in 20 updates with bkb 40 at angle 0; mashing < 0.6x; a normal or a second freeze hit breaks it; tumble freeze = normal; own pose); sections 202 and 204 keep passing. G1, G2, G5. Phone / pad: no new input (mashing uses existing buttons).

### 6. M1-MOV-13: air jumps with falling heights (ROADMAP M1-MOV-13; owner decision 34a)
- Lane: Benjamin | After: M1-EDGE-12 (no shared line with any item of this pass; edit sites `function wallJump(p) {` and the double-jump branch of controlPlayer in `view/index-06.txt`)
- Why: section 206 at e60b00a: every air jump sets `p.vy = p.s.dj` (Stick rises 148.8); a fighter cannot give its air jumps different heights. Puff and Mimic (M2) have 5 air jumps, each lower than the last.
- Change (2 blocks, `view/index-06.txt`):
  1. SEARCH `function wallJump(p) {` -> REPLACE with this new function followed by the original line unchanged:
     ```
     function airJumpVel(p) {   // M1-MOV-13: s.airJumpHeights[i] = rise (units) of the i-th air jump; fighters without it keep s.dj
       const h = p.s.airJumpHeights;
       if (!h || !h.length) return p.s.dj;
       const i = Math.max(0, Math.min(h.length - 1, p.s.airJumps - p.jumps)), g = p.s.gravity;
       return -(g / 2 + Math.sqrt(g * g / 4 + 2 * g * h[i]));   // rise exactly h under the sim's "vy += g, then y += vy"
     }
     ```
  2. SEARCH `    p.vy = p.s.dj;` (4 spaces; the double-jump branch, right after `emit('sfx', 'jump');` and before `    p.jumps--;`) -> REPLACE `    p.vy = airJumpVel(p);`
- Pitfall: (a) `airJumpVel(p)` must run BEFORE `p.jumps--` (block 2 keeps the order), else every jump reads the next height; (b) leave `wallJump`'s own `p.vy = p.s.dj` alone (one line in `wallJump`, not 4 spaces of indent); (c) add no `airJumpHeights` to Stick / Brick / Zip (the M2 kits add it; the test uses a stand-in copy of Stick); (d) if item 1 is still rejected when this one is ready, submit this edit file anyway with `SKIPPED M1-EDGE-12` in its CHANGELOG bullet (DEV_RULES 4a).
- Done when: section 206's `M1-MOV-13:` TODO line passes (a stand-in Stick with airJumps 5 and heights [100, 85, 70, 55, 40] rises those +-2; the 6th press does nothing; airJumpVel -12.365 for the first) and its guard (Stick keeps 148.8) keeps passing. G1, G2. Phone / pad: no new input.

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
**[READY] count: 6** (90-95, all new at spec run e60b00a; owner decision 31a as amended 2026-12-11 evening: fill to 6 every run. Order for freshness (31b): 91, 92, 93, 94 overlap no open lane line; 95 needs 91's MENU_ITEMS line; 90 inserts next to lines item 5 also inserts next to, so it goes last.)
91. [READY] M1-HUD-04d: training input display toggle and stick box (ROADMAP M1-HUD-04, last part; spec run e60b00a; section 207)
- Lane: Lucas (independent) | After: none (edit sites: SETTINGS_DEFAULTS and sanitizeSettings in `view/index-08.txt`, the `p-speed` button in `view/index-01.txt`, MENU_ITEMS / startMatch / the bindTap handlers in `view/index-11.txt`, the training panel in render in `view/index-10.txt`; no other item of the pass or Backlog touches them)
- Why: section 207 at e60b00a: the training panel always draws the text line "In: S:x,y ..." (y 146); no toggle, no setting, no drawn stick (`settings.inputDisplay` undefined, MENU_ITEMS.paused has no p-input). Owner decision 34a: build it from `p.input` now.
- Change (8 blocks; every SEARCH is one whole line, checked once with `grep -cF` at e60b00a):
  1. `view/index-08.txt`. SEARCH `const SETTINGS_DEFAULTS = { p1: 'stick', p2: 'stick', level: 1, blood: true, sound: true, players: 1, stage: 'battlefield', padLayout: 'gc', music: 1, settingsVersion: 1, tapJump: true };` -> REPLACE the same line with `, inputDisplay: true` added after `tapJump: true`.
  2. Same chunk. SEARCH `  if (typeof raw.tapJump === 'boolean') out.tapJump = raw.tapJump;` -> REPLACE with the original line followed by `  if (typeof raw.inputDisplay === 'boolean') out.inputDisplay = raw.inputDisplay;   // M1-HUD-04d`
  3. `view/index-01.txt`. SEARCH `  <button id="p-speed" class="hidden">Speed: x1</button>` -> REPLACE with the original line followed by `  <button id="p-input" class="hidden">Inputs: on</button>`
  4. `view/index-11.txt`. SEARCH `  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-menu'],` -> REPLACE `  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-menu'],`
  5. Same chunk (startMatch). SEARCH `  show('p-cpumode', gameMode === 'training'); show('p-reset', gameMode === 'training'); show('p-pct', gameMode === 'training'); show('p-speed', gameMode === 'training'); training.speed = 1; training.speedAcc = 0;` -> REPLACE with the original line followed by `  show('p-input', gameMode === 'training'); { const b = document.getElementById('p-input'); if (b) b.textContent = 'Inputs: ' + (settings.inputDisplay ? 'on' : 'off'); }   // M1-HUD-04d`
  6. Same chunk. SEARCH `bindTap('p-cpumode', () => {` -> REPLACE with these 5 lines followed by the original line:
     ```
     bindTap('p-input', () => {   // M1-HUD-04d: training input display on / off (bindTap saves the settings)
       settings.inputDisplay = !settings.inputDisplay;
       const btn = document.getElementById('p-input');
       if (btn) btn.textContent = 'Inputs: ' + (settings.inputDisplay ? 'on' : 'off');
     });
     ```
  7. `view/index-10.txt` (render, training panel). SEARCH `    const hum = players.find(p => !isCpu(p)) || players[0];` -> REPLACE with `    if (settings.inputDisplay) {   // M1-HUD-04d` followed by the original line.
  8. Same chunk. SEARCH ``    ctx.fillText(`In: ${stick} ${btns||'-'}${extra}`, 12, 146);`` -> REPLACE with the original line followed by these 3 lines:
     ```
         ctx.strokeStyle = '#fff'; ctx.strokeRect(12, 154, 32, 32);   // M1-HUD-04d: stick box; the dot is the stick position
         ctx.fillRect(28 + (ii.stickX || 0) * 14 - 2, 170 + (ii.stickY || 0) * 14 - 2, 4, 4);
         }
     ```
- Pitfall: (a) blocks 7 and 8 wrap the existing five lines (`hum`, `ii`, `stick`, `btns`, `extra` and the fillText) in the `if`; do not re-indent or change them; the closing `}` goes before `    ctx.restore();`, which stays outside the `if`; (b) the dot is a fillRect of exactly 4 x 4 (the test finds it by size and position); (c) `bindTap` already calls `saveSettings()`: do not add another; (d) the button is training-only like p-speed (block 5).
- Done when: section 207's `M1-HUD-04d:` TODO line passes (default on: "In:" text and the dot at (40, 168) with the stick right; p-input turns both off, label "Inputs: off", and on again; sanitizeSettings keeps a boolean, default true; p-input right after p-speed in MENU_ITEMS.paused); the other M1-HUD-04 checks keep passing. G1, G4 (MENU_ITEMS), G8 (the setting persists and is sanitized), G3 (the reviewer re-runs tools/browser-check.js for the pause menu at 844x390 / 667x375 when verifying).
92. [READY] M1-HIT-04e: fire and darkness hit sparks (ROADMAP M1-HIT-04, part e; spec run e60b00a; section 209)
- Lane: Lucas or Benjamin (independent) | After: none (edit sites: `function pushStale(p, move) {` and applyHit's `const pal = ...` line in `view/index-05.txt`; item 4 / 5 and [READY] 90 do not touch these lines)
- Why: section 209 at e60b00a: applyHit's hit-spark `emit('particles', ..., pal)` carries `pal = null` for every non-special hit whatever `opts.effect` says; ROADMAP M1-HIT-04: every effect has a distinct visual. Fire and darkness are visual only (no status).
- Change (2 blocks, `view/index-05.txt`):
  1. SEARCH `function pushStale(p, move) {` -> REPLACE with `const FIRE_PAL = ['#ff7a1a', '#ffd23f', '#fff4c2'], DARK_PAL = ['#6a2bb0', '#20103a', '#c9a0ff'];   // M1-HIT-04e: hit-spark colours of fire / darkness hits` followed by the original line.
  2. SEARCH `  const pal = isSp ? [SPECIAL_COLOR, '#ffd6f5', '#fff'] : null;` -> REPLACE `  const pal = opts.effect === 'fire' ? FIRE_PAL : opts.effect === 'darkness' ? DARK_PAL : isSp ? [SPECIAL_COLOR, '#ffd6f5', '#fff'] : null;   // M1-HIT-04e: effect palettes (presentation only)`
- Pitfall: (a) presentation only: no damage, knockback or hitlag change (the test compares them with a plain hit); (b) the fire / darkness check comes first, so a special move with a fire hitbox shows fire; (c) if the sleep / stun / freeze / bury block returns before this line, that is fine: those effects have their own poses.
- Done when: section 209's `M1-HIT-04e:` TODO line passes and its guard (plain hit pal null) keeps passing. G1, G2.
93. [READY] M1-ART-02a: status effect visuals for sleep / freeze / stun / bury (ROADMAP M1-ART-02, part a; spec run e60b00a; section 210)
- Lane: Lucas or Benjamin (independent) | After: none (edit site: drawStick's `  // Dizzy stars after a shield break` line in `view/index-04.txt`; item 3 edits other drawStick lines, [READY] 94 another one)
- Why: section 210 at e60b00a: drawStick draws nothing for the actions 'asleep' (landed), 'stunned', 'frozen', 'buried' (items 4, 5, [READY] 90). Owner 2026-12-08 / decision 34a: simple colourblind-safe shapes, each shipping with its effect. The test forces `p.action`, so this item does not wait for items 4 / 5 / [READY] 90.
- Change (1 block, `view/index-04.txt`): SEARCH `  // Dizzy stars after a shield break` -> REPLACE with these 6 lines (2 spaces of indent) followed by the original line:
  ```
    // M1-ART-02a: status effect visuals (shapes, not colour only)
    const st = p.action ? p.action.type : null;
    if (st === 'asleep') { ctx.save(); ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px monospace'; for (let i = 0; i < 3; i++) { const k = (t * 0.02 + i / 3) % 1; ctx.globalAlpha = 1 - k; ctx.fillText('Z', p.x + 14 + k * 16, p.y - 70 + leg.drop - k * 30); } ctx.restore(); }
    if (st === 'frozen') { ctx.save(); ctx.fillStyle = 'rgba(191, 239, 255, 0.35)'; ctx.strokeStyle = '#bfefff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(p.x - 24, p.y - 80 + leg.drop, 48, 120); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if (st === 'stunned') { ctx.save(); ctx.fillStyle = '#fff7a0'; for (let i = 0; i < 4; i++) { const a = t * 0.3 + i * Math.PI / 2; ctx.fillRect(p.x + Math.cos(a) * 16 - 1.5, p.y - 72 + leg.drop + Math.sin(a) * 5 - 1.5, 3, 3); } ctx.restore(); }
    if (st === 'buried') { ctx.save(); ctx.fillStyle = '#6b4a2b'; ctx.fillRect(p.x - 28, p.y + 34, 56, 8); ctx.restore(); }
  ```
- Pitfall: (a) world space, after the body's `ctx.restore()` (the anchor is there), so no facing flip; (b) exactly three 'Z' fillText calls, four 3 x 3 sparks, one 56 x 8 mound (the test counts them); (c) presentation only: no sim field.
- Done when: section 210's `M1-ART-02a:` TODO line passes. G1, G2.
94. [READY] M1-ART-02b: electric hits flash a skeleton during hitlag (ROADMAP M1-ART-02, part b; spec run e60b00a; section 212)
- Lane: Lucas or Benjamin (independent) | After: none (edit sites: applyHit's `  victim.ledge = false;` in `view/index-05.txt`, drawStick's near-arm `drawArm(` line in `view/index-04.txt`; no other open or [READY] item touches them)
- Why: section 212 at e60b00a: an electric hit only lengthens hitlag x1.5; nothing is drawn. Melee: the victim's skeleton flickers during an electric hit's hitlag.
- Change (2 blocks):
  1. `view/index-05.txt` (applyHit). SEARCH `  victim.ledge = false;` -> REPLACE with the original line followed by `  victim.zap = !!opts.electric;   // M1-ART-02b: drawStick flashes the skeleton during this hit's hitlag`
  2. `view/index-04.txt` (drawStick). SEARCH `  drawArm(shoulderY, arm.nS, arm.nE, col, joints);` -> REPLACE with the original line followed by:
     ```
       if (p.zap && p.hitstop > 0 && p.hitstun > 0 && Math.floor(p.hitstop / 2) % 2 === 0) {   // M1-ART-02b: electric skeleton flicker (Melee)
         ctx.strokeStyle = '#fffde0'; ctx.lineWidth = 1.5;
         ctx.beginPath(); ctx.moveTo(0, headY + 15); ctx.lineTo(0, 0); for (let r = 0; r < 3; r++) { ctx.moveTo(-6, headY + 20 + r * 6); ctx.lineTo(6, headY + 20 + r * 6); } ctx.stroke();
         ctx.beginPath(); ctx.arc(0, headY, HR * 0.6, 0, Math.PI * 2); ctx.stroke();
         ctx.lineWidth = LW;
       }
     ```
- Pitfall: (a) block 1 is on the normal hit path only (shielded, sleep and jab-reset hits return before it), and `p.hitstun > 0` keeps an old `zap` from showing during a later shield hit's hitlag; (b) the block stays inside the body transform (before `  ctx.restore();`) so the skeleton follows the body; (c) do not touch hitlag itself.
- Done when: section 212's `M1-ART-02b:` TODO line passes (10-dmg electric hit: H 9, drawn on some but not all hitlag frames, none after; a plain hit never). G1, G2.
95. [READY] M1-CPU-10a: training "Tech" option (ROADMAP M1-CPU-10, part a; spec run e60b00a; section 211)
- Lane: Lucas (chain) | After: M1-HUD-04d (block 4 quotes MENU_ITEMS.paused as [READY] 91 leaves it; every other SEARCH is unchanged by 91)
- Why: section 211 at e60b00a: a training CPU's tech on a tumble landing is its level's random roll (20 landings: knockdown 11, techroll -1 x6, tech 3 for one seed); ROADMAP M1-CPU-10 asks for tech in place / left / right / none as practice options.
- Change (7 blocks):
  1. `view/index-01.txt`. SEARCH `const training = { cpuMode: 'cpu', combo: 0, comboDmg: 0, lastMove: null, lc: { ok: 0, total: 0 }, speed: 1, speedAcc: 0, adv: null };` -> REPLACE the same line with `, tech: 'cpu'` added after `adv: null`.
  2. Same chunk. SEARCH `const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];` -> REPLACE with the original line followed by `const TRAINING_TECH = ['cpu', 'none', 'place', 'left', 'right'];   // M1-CPU-10a: the training CPU's tech on tumble landings ('cpu' = its level's roll)`
  3. Same chunk (HTML). SEARCH `  <button id="p-cpumode" class="hidden">CPU: cpu</button>` -> REPLACE with the original line followed by `  <button id="p-tech" class="hidden">Tech: cpu</button>`
  4. `view/index-11.txt`. SEARCH `  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-menu'],` -> REPLACE `  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-menu'],`
  5. Same chunk (startMatch). SEARCH `  show('p-cpumode', gameMode === 'training'); show('p-reset', gameMode === 'training'); show('p-pct', gameMode === 'training'); show('p-speed', gameMode === 'training'); training.speed = 1; training.speedAcc = 0;` -> REPLACE with the original line followed by `  show('p-tech', gameMode === 'training'); training.tech = 'cpu'; { const b = document.getElementById('p-tech'); if (b) b.textContent = 'Tech: cpu'; }   // M1-CPU-10a`
  6. Same chunk. SEARCH `bindTap('p-cpumode', () => {` -> REPLACE with these 6 lines followed by the original line:
     ```
     bindTap('p-tech', () => {   // M1-CPU-10a
       if (gameMode !== 'training') return;
       training.tech = TRAINING_TECH[(TRAINING_TECH.indexOf(training.tech) + 1) % TRAINING_TECH.length];
       const btn = document.getElementById('p-tech');
       if (btn) btn.textContent = 'Tech: ' + training.tech;
     });
     ```
  7. `view/index-07.txt` (onLand, tumble branch). SEARCH `    const cpuTech = isCpu(p) && Math.random() < cpuLv().tech * (p.cpu && p.cpu.frames > (cpuLv().reactFrames || 20) ? 1 : 0.6) * (fastApproach ? 1.3 : 1);` -> REPLACE with the original line followed by (4 spaces of indent):
     ```
         const tt = gameMode === 'training' && isCpu(p) ? training.tech : 'cpu';   // M1-CPU-10a: the training Tech option replaces the roll
         if (tt !== 'cpu') {
           p.hitstun = 0; p.techT = 0;
           if (tt === 'none') { p.vx *= 0.3; startAction(p, 'knockdown'); shake = Math.max(shake, 3); return; }
           const d = tt === 'left' ? -1 : tt === 'right' ? 1 : 0;
           if (d) startAction(p, 'techroll', { dir: d }); else startAction(p, 'tech');
           emit('sfx', 'tech'); effects.push({ kind: 'ring', x: p.x, y: p.y + 30, t: 0, dur: 10, color: '#fff', r: 12 });
           return;
         }
     ```
- Pitfall: (a) keep the `cpuTech` line (it still draws its Math.random, so CPU matches outside training are unchanged); (b) only the training CPU (`isCpu(p)`) obeys the option, never the human; (c) 'left' / 'right' are screen directions (-1 / +1), not toward / away; (d) block 4 needs [READY] 91 landed; if 91 is not in yet, this item waits.
- Done when: section 211's `M1-CPU-10a:` TODO line passes (20 / 20 for each of left, right, place, none; default 'cpu', p-tech steps to 'none' with label "Tech: none", startMatch resets, TRAINING_TECH, MENU_ITEMS.paused). G1, G2, G4 (MENU_ITEMS), G3 (pause menu fits 844x390 / 667x375: reviewer re-runs tools/browser-check.js).
90. [READY] M1-HIT-04d: bury hits (ROADMAP M1-HIT-04, part d; spec run e60b00a; section 208)
- Lane: Lucas (chain) | After: M1-HIT-04c (it inserts next to the same unchanged lines as item 5: `respawn:` in ACTIONS, the `sleepFrames` line, applyHit's crouch-cancel comment, actionInput's knockdown line, actionPose's `case 'shieldbreak': {`; plus stepAction's `case 'respawn':` line; all once at e60b00a)
- Why: section 208 at e60b00a: `applyHit(a, v, 1, 0, 361, 0, { effect: 'bury' })` leaves no state. Golem (M2) down-B buries grounded victims. Melee has no bury (Brawl onward): estimate buryFrames(%) = round(40 + 0.8 x %), stuck in place, mashable, a hit frees (GDD deviations "Bury").
- Change (6 blocks):
  1. `view/index-07.txt` (ACTIONS). SEARCH `  respawn:     { dur: 300 },` -> REPLACE with the original line followed by `  buried:      { dur: 40 },                // M1-HIT-04d: stuck in the floor; startAction passes dur = buryFrames(victim %) (estimate, GDD deviations)`
  2. Same chunk (stepAction). SEARCH `    case 'respawn': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; p.invincible = RESPAWN_INVINCIBLE; skipPhysics = true; break;   // M1-HIT-08: frozen on the platform; a CPU leaves after 20 frames (estimate)` -> REPLACE with `    case 'buried': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; skipPhysics = true; break;   // M1-HIT-04d: no movement at all` followed by the original line.
  3. `view/index-05.txt`. SEARCH `function sleepFrames(pct) { return Math.round(SLEEP_BASE + SLEEP_PER_PCT * pct); }` -> REPLACE with the original line followed by `const BURY_BASE = 40, BURY_PER_PCT = 0.8;   // M1-HIT-04d (estimate, GDD deviations); mashing uses SLEEP_MASH` and `function buryFrames(pct) { return Math.round(BURY_BASE + BURY_PER_PCT * pct); }`
  4. Same chunk (applyHit). SEARCH `  // Crouch cancel: crouching takes 2/3 knockback; weak hits can't lift you off the ground.` -> REPLACE with this block followed by the original line:
     ```
       if (opts.effect === 'bury' && victim.onGround && kb <= 80 && !(victim.action && (victim.action.type === 'buried' || victim.action.type === 'grabbed'))) {   // M1-HIT-04d: a buried victim is freed instead (normal hit)
         startAction(victim, 'buried', { dur: buryFrames(victim.hp) });
         victim.vx = 0; victim.vy = 0; victim.kbVx = 0; victim.kbVy = 0; victim.hitstun = 0; victim.tumble = false; victim.lastKB = kb;
         victim.hitstop = hitlagFrames(dmg); attacker.hitstop = Math.max(attacker.hitstop, hitlagFrames(dmg));
         emit('particles', victim.x, victim.y + 30, 8, 0);
         return;
       }
     ```
  5. `view/index-08.txt` (actionInput). SEARCH `  } else if (a.type === 'knockdown' && a.t >= 10) {` -> REPLACE with `  } else if (a.type === 'buried') {   // M1-HIT-04d: mashing digs out sooner` and `    if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge) a.t += SLEEP_MASH;` followed by the original line.
  6. `view/index-04.txt` (actionPose). SEARCH `    case 'shieldbreak': {` -> REPLACE with `    case 'buried': return { arms: A(150, 30, 130, 40), stance: { near: 4, far: -4 }, drop: 28, tilt: Math.sin(t * 0.5) * 5 };   // M1-HIT-04d: sunk to the waist, arms up, wriggling` followed by the original line.
- Pitfall: (a) the bury check comes AFTER the sleep block and BEFORE crouch cancel (block 4 puts it there); (b) a second bury hit is a normal hit: the `buried` test in the condition does that, no extra code; (c) do not add 'buried' to GROUND_ONLY_ACTIONS; (d) the hitlag of the bury hit still runs (the test counts only non-hitlag updates).
- Done when: section 208's three `M1-HIT-04d:` TODO lines pass (buryFrames 40 / 120; 41 and 120 buried updates without moving even with vx / kbVx set; mashing < 0.6x; a normal or second bury hit frees; own pose) and its guard (airborne / tumble bury = normal hit) keeps passing. G1, G2, G5.
88. M1-EDGE-05: DONE a1d5b66 (emerged; section 196 check()).
87. M1-DEF-01c: item 2 of this pass (spec run a1d5b66).
85. M1-ATK-02: DONE 71c262d (parts a-c; rapid-jab finisher left for M2 fighter kits).
86. M1-DEF-06 part c: item 2 of this pass (spec run ec8cd9a). Was: Melee lying time (lie until an input; auto getup after a maximum) together with a CPU knockdown choice in cpuThink's action branch (today the CPU gives no input in knockdown, so a longer lying time would leave it down: both must land in one item).
84. CPU platform play (after item 1): the CPU never jumps UP to a platform target either (its jump dice need `ad > 70` and aim at nothing); candidate for M1-CPU-07 / the reaction-time draft.
81. Golden frame data (section 75): regenerated at spec run 523e338, FRAMEDATA_EXPECTED emptied.

## Next for Harper to draft (in order)
Copy each anchor line from the view/ chunk. Skip any ID already assigned above or [READY] in the Backlog. Owner decision 34 (ROADMAP header) says which M1 items are kept; do not draft M1-MOV-05 crawl, M1-MOV-14, M1-HIT-14, M1-ATK-14, M1-ATK-16, M1-ENG-01 or M1-GRAB-05 (moved to M2 / M3).
1. M1-CPU-08 CPU shield punishes (level 5+): after shieldstun ends, punish with the fastest out-of-shield option that beats the attacker's remaining frames (name the cpuThink branch and the CPU_LEVELS field).
2. M1-MOV-09 moonwalk: decide how a down-back stick rotation during an initial dash avoids starting `slide` (Backlog note 75: the check 'Down while dashing = slide' must keep passing); give a measurable backward distance.
3. M1-CPU-04 (read its ROADMAP entry): one part, small enough for 8 SEARCH/REPLACE blocks.
4. M1-INP-02 rest: pad bindings for light shield / modifier / taunt (one part per draft).
5. M1-ENG-02 part 2: one state family per draft.
(Not for Harper: M1-HIT-04c / M1-MOV-13 are items 5-6; M1-HIT-04d, M1-HUD-04d, M1-HIT-04e, M1-ART-02a / 02b and M1-CPU-10a are [READY] 90-95; M1-CPU-10 has more parts (DI in / out, shield + OoS option, recover high / low) that Harper may draft; M1-DEF-04 part b and M1-EDGE-06..09 are reviewer-side tests.)

## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
