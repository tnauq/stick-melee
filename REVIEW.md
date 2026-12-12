# Stick Melee Review
Reviewed commit: db5127e   Review time: 2026-12-11T21:32:37-06:00   Run: verify
Last spec run: 8c9e894
Health: OK (index.html 3240 lines, unchanged; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 758/758 (todo 0/14 open lines); section 69 (M0-SAVE-01) now allows the inputDisplay default item 8 adds
Roadmap: M0 48/49, M1 107/129, M2 0/70, M3 0/64, M4 0/34, M5 1/17, P 0/10 (M1-HIT-04 counts as one item: parts b and e DONE, c / d open)
DEV_RULES violations since 8c9e894: none (implementer commits 307aaca, a837d3b only create edits/M1-HUD-04d.md).
Backlog: 4 [READY] (90, 96-98). Backlog short: the 4 [READY] items left after moving 91 / 93-95 into the lanes plus 3 new ones (96-98); the other unblocked M1 TODO items are CPU behaviours that each need their own measurement first (M1-CPU-04 movement tech, -06 edgeguards, -07 combos, -08b shield drop, -09b ledge-dash; M1-CPU-08's fsmash punish is not reachable at HEAD, see ROADMAP); next spec run.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| M1-HUD-04d | REJECTED twice by CI, reviewer's fault; test fixed | edits/rejected/20261212-031154 and -031311: 757/758, only M0-SAVE-01 failed (its expected defaults lacked `inputDisplay`). With tests/sim.js section 69 fixed, the second file's 8 blocks apply at db5127e: 758/758, M1-HUD-04d TODO-PASS. |
| M1-HIT-04b | VERIFIED 6b96b78 | Diff matches item 4 (ACTIONS stunned, stunFrames 40 + 0.6 x %, applyHit stun block before the sleep block keeps vy, stepAction / actionInput / actionPose; no test-only code). Section 204: stunned 41 / 100 updates, airborne victim lands; promoted to check(). New guard (204): mashing ends a 100% stun in 38 vs 100 updates; a 10-dmg hit 20 updates in ends it (hitstun 60). |
| M1-HIT-04e | VERIFIED 6478b03 | Diff matches item 7 (FIRE_PAL / DARK_PAL before pushStale, effect check first in `const pal`). Section 209: pal FIRE / DARK, dmg 8 / KB 41.8 / hitlag 5 equal a plain hit; promoted to check(). |
| Draft proposals/M1-CPU-08.md | REJECTED | No blocks, vague Change; measured: no Stick move is OoS-punishable at HEAD (jab / ftilt / utilt leave 0 / 3 / 5 frames, grab hits on frame 7; smashes leave 8-10 frames but pushback puts the players 61-95 apart, grab reach 54). ROADMAP M1-CPU-08 status updated; Harper may draft M1-CPU-08b instead. |
| Draft M1-MOV-09 (CI-rejected, malformed ANCHOR markers) | used | Its analysis was right (the slide fires first; the old moonwalk block is dead). The reviewer settled the slide conflict and wrote [READY] 96 with section 213. |
| Seams / play-test | no new finding | index.html diff e60b00a..8c9e894 = M1-MOV-13, M1-HIT-04b, M1-HIT-04e (all verified). Stun block returns before applyHit's launch, so item 11's `victim.zap` (set later, on the normal path) never marks a stun hit; a hit on a stunned victim takes the normal path and clears the action (new guard). Items 8 / 9 and [READY] 97 insert after the same startMatch / bindTap lines without changing them, so their SEARCH texts stay unique in any order. Fuzz, 2P / pad fuzz, KO table pass. |
| STATE.md "Last implementer run": f70015d, 40cf432; drafts 1/1; idle none | OK | Both lanes delivered; Harper's draft failed CI on its marker format (`=======` instead of `>>>>>>> ANCHOR`). |
## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-HUD-04d (item 8), then M1-CPU-10a (item 9); Lucas = M1-HIT-04c (item 5), M1-ART-02a (item 10), M1-ART-02b (item 11); Harper = drafting (see "Next for Harper"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time.
Base: e60b00a (item 5); 8c9e894 (items 8-11, specs from spec run e60b00a, every anchor re-checked once at 8c9e894). Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes), G5 (the poses of items 4 and 5). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html (items 5, 8-11: re-checked at 8c9e894) and occurs there once (checked with `grep -cF`). Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. Edit sites: item 1 = `hitTest` (index-04), the hit loop and the line after the per-player loop in simStep (index-09), three `applyHit(` calls in stepAction (index-07); item 2 = `pushStale` and applyHit's crouch-cancel comment (index-05), ACTIONS / stepAction (index-07), actionPose (index-04), actionInput (index-08); item 3 = drawStick's two shield colour lines (index-04); item 4 = see its Lane line; item 5 = the `respawn:` ACTIONS line (index-07), the `sleepFrames` line, applyHit's crouch-cancel comment and its `  victim.fastFalling = false;` line (index-05), actionInput's knockdown line (index-08), actionPose's `case 'shieldbreak': {` (index-04); item 6 = `function wallJump(p) {` and `    p.vy = p.s.dj;` (index-06). No two items replace the same line: items 4 and 5 only insert next to lines the other leaves unchanged, so every SEARCH text stays unique whichever lands first.
Items M1-ATK-10 (dd59664), M1-DEF-02b (b10c795), M1-HIT-04b (6b96b78) and M1-HIT-04e (6478b03) are DONE (verified): do not resubmit them. Open this pass: items 5, 8, 9, 10, 11.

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

### 4. M1-HIT-04b: DONE 6b96b78 (verified at spec run 8c9e894; do not resubmit) - stun hits

### 5. M1-HIT-04c: freeze hits (ROADMAP M1-HIT-04, part c; Harper's draft, rewritten)
- Lane: Lucas | After: none (M1-HIT-04b landed at 6b96b78; every SEARCH text below re-checked at 8c9e894, each once: `  respawn:     { dur: 300 },` (index-07), the `function sleepFrames` line, the crouch-cancel comment and `  victim.fastFalling = false;` (index-05), actionInput's knockdown line (index-08), `    case 'shieldbreak': {` (index-04); items 10 and 11 touch none of these lines)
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

### 6. M1-MOV-13: DONE 0af98af (verified at dc66499; do not resubmit) - air jumps with falling heights

### 7. M1-HIT-04e: DONE 6478b03 (verified at spec run 8c9e894; do not resubmit) - fire and darkness hit sparks

### 8. M1-HUD-04d: training input display toggle and stick box (ROADMAP M1-HUD-04, last part; spec run e60b00a; section 207; moved from Backlog 91 at spec run 8c9e894)
- **Resubmit (verify run db5127e):** both rejections were a reviewer test bug (M0-SAVE-01), now fixed; your 8 blocks were right. Commit the same edits/M1-HUD-04d.md content again, unchanged.
- Lane: Benjamin | After: none (edit sites: SETTINGS_DEFAULTS and sanitizeSettings in `view/index-08.txt`, the `p-speed` button in `view/index-01.txt`, MENU_ITEMS / startMatch / the bindTap handlers in `view/index-11.txt`, the training panel in render in `view/index-10.txt`; anchors re-checked at 8c9e894, each once, chunks unchanged)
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
### 9. M1-CPU-10a: training "Tech" option (ROADMAP M1-CPU-10, part a; spec run e60b00a; section 211; moved from Backlog 95 at spec run 8c9e894)
- Lane: Benjamin | After: M1-HUD-04d (block 4 quotes MENU_ITEMS.paused as item 8 leaves it; blocks 5 and 6 search the same startMatch / bindTap lines item 8 searches: item 8 only inserts lines after them, so they stay unique; anchors re-checked at 8c9e894)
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
### 10. M1-ART-02a: status effect visuals for sleep / freeze / stun / bury (ROADMAP M1-ART-02, part a; spec run e60b00a; section 210; moved from Backlog 93 at spec run 8c9e894)
- Lane: Lucas | After: none (edit site: drawStick's `  // Dizzy stars after a shield break` line in `view/index-04.txt`; no other item of the pass touches it; checked once at 8c9e894)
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
### 11. M1-ART-02b: electric hits flash a skeleton during hitlag (ROADMAP M1-ART-02, part b; spec run e60b00a; section 212; moved from Backlog 94 at spec run 8c9e894)
- Lane: Lucas | After: none (edit sites: applyHit's `  victim.ledge = false;` in `view/index-05.txt`, drawStick's near-arm `drawArm(` line in `view/index-04.txt`; item 5 edits other applyHit lines (`  victim.fastFalling = false;`, the crouch-cancel comment), item 10 another drawStick line; checked once at 8c9e894)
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
**[READY] count: 4** (90 from spec run e60b00a; 96-98 from spec run 8c9e894; 91 / 93-95 moved into the lanes this run. Order for freshness (31b): 96 and 98 overlap no open lane line; 97 needs item 9's lines; 90 inserts next to lines item 5 also inserts next to, so it goes last. Backlog short: see the header.)
96. [READY] M1-MOV-09: moonwalk (ROADMAP M1-MOV-09; spec run 8c9e894; section 213; reviewer decision on the slide conflict)
- Lane: Lucas (independent) | After: none (edit sites: `const groundFriction = 0.78;` in `view/index-01.txt`; the slide condition and the ground-movement branch of controlPlayer in `view/index-06.txt`; no open item or other [READY] item touches these lines; all SEARCH texts once at 8c9e894)
- Why: section 213 at 8c9e894: a touch-stick rotation (1, 0) x2, (0.7, 0.7), (0, 1), (-0.7, 0.7) x16 during Stick's initial dash starts `slide` on the (0.7, 0.7) update (downEdge with |vx| >= 0.7 x dash); without the slide, (0, 1) ends the dash (mx 0) and (-0.7, 0.7) starts a dash-back that turns the player around. The existing moonwalk block inside the dash branch can never run (facing is flipped to `dir` just before it). Decision: an analog stick below STICK.tilt during an initial dash is the moonwalk zone.
- Change (4 blocks):
  1. `view/index-01.txt`. SEARCH `const groundFriction = 0.78;` -> REPLACE with the original line followed by `const MOONWALK_ACCEL = 1.5, MOONWALK_CAP = 0.5, MOONWALK_MAX = 20;   // M1-MOV-09: backward accel per update, top speed x dash, longest moonwalk in updates (estimate, GDD deviations "Moonwalk")`
  2. `view/index-06.txt`. SEARCH `  if (inp.downEdge && p.onGround && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && Math.abs(p.vx) >= p.s.dash * 0.7) {` -> REPLACE `  if (inp.downEdge && p.onGround && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && Math.abs(p.vx) >= p.s.dash * 0.7 && !(inp.analog && p.dashT > 0 && !p.running)) {   // M1-MOV-09: an analog down during an initial dash is a moonwalk, not a slide`
  3. Same chunk: delete the dead block. SEARCH these 6 lines exactly (6 / 8 / 8 / 8 / 6 spaces of indent) and REPLACE with nothing:
     ```
           // Moonwalk (M1-MOV-09): during initial dash, stick through down to opposite applies backward accel, keeps facing
           if (p.dashT > 1 && inp.stickY > 0.35 && Math.sign(inp.stickX || 0) === -p.facing && Math.abs(inp.stickX || 0) > 0.25) {
             const backDir = -p.facing;
             p.vx += backDir * 1.35;   // stronger moonwalk accel
             if (Math.abs(p.vx) > p.s.dash * 0.55) p.vx = Math.sign(p.vx) * p.s.dash * 0.55;
           }
     ```
  4. Same chunk. SEARCH `    if (free && mx && p.running && dir !== p.facing) {` -> REPLACE with these lines (4 spaces of indent; the last one is the original condition turned into `} else if`):
     ```
         const mw = free && inp.analog && inp.stickY > STICK.tilt && p.dashT > 0 && !p.running;   // M1-MOV-09: moonwalk zone (analog stick in the lower half during an initial dash)
         if (!mw) p.moonT = 0;
         if (mw) {
           p.turnT = 0; p.pivotReady = false;
           if (++p.moonT >= MOONWALK_MAX) p.dashT = 0;   // the moonwalk ends with the dash
           const back = Math.sign(inp.stickX || 0) === -p.facing && Math.abs(inp.stickX || 0) > 0.25;
           if (back) p.vx = Math.max(-p.s.dash * MOONWALK_CAP, Math.min(p.s.dash * MOONWALK_CAP, p.vx - p.facing * MOONWALK_ACCEL));
           else p.vx *= 0.5;
         } else if (free && mx && p.running && dir !== p.facing) {
     ```
- Pitfall: (a) the moonwalk branch must come FIRST in the ground chain (block 4 puts it there): at (0, 1) mx is 0 and the old chain would end the dash; (b) do not touch `p.facing` or `p.dashT` (except at MOONWALK_MAX) inside it; (c) keyboard input (`inp.analog` false) keeps sliding: section 32 'Down while dashing = slide' must keep passing; analog down while RUNNING still slides (section 213 guard); (d) the CPU's input has `analog: true`, so a CPU never slides out of an initial dash either; that is intended.
- Done when: section 213's `M1-MOV-09:` TODO line passes (facing 1 throughout, no action, >= 20 units back from the furthest point; the formula gives about 60) and its guard plus section 32 keep passing. G1, G2. Phone: a curved swipe through the bottom of the touch stick does it (the test uses the touch stick).
97. [READY] M1-CPU-10b: training "DI" option (ROADMAP M1-CPU-10, part b; spec run 8c9e894; section 214)
- Lane: Benjamin (chain) | After: M1-CPU-10a (blocks 1, 3, 4 quote lines as item 9 leaves them; blocks 2, 5, 6 search lines items 8 / 9 only insert after, so they stay unique)
- Why: section 214 at 8c9e894: a training dummy (cpuMode 'stand') never DIs (the DI dice in cpuThink skip `dummy`): a 45-degree hit launches it at 45.0 whatever the player wants to practise. Measured with a scripted stick: full stick toward the attacker gives 57.7, away 32.3.
- Change (7 blocks):
  1. `view/index-01.txt`. SEARCH the training line as item 9 leaves it: `const training = { cpuMode: 'cpu', combo: 0, comboDmg: 0, lastMove: null, lc: { ok: 0, total: 0 }, speed: 1, speedAcc: 0, adv: null, tech: 'cpu' };` -> REPLACE the same line with `, di: 'cpu'` added after `tech: 'cpu'`.
  2. Same chunk. SEARCH `const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];` -> REPLACE with the original line followed by `const TRAINING_DI = ['cpu', 'none', 'in', 'out'];   // M1-CPU-10b: the training CPU's DI ('cpu' = its level's dice; in / out = full stick toward / away from the opponent)`
  3. Same chunk (HTML). SEARCH `  <button id="p-tech" class="hidden">Tech: cpu</button>` -> REPLACE with the original line followed by `  <button id="p-di" class="hidden">DI: cpu</button>`
  4. `view/index-11.txt`. SEARCH `  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-menu'],` -> REPLACE `  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-menu'],`
  5. Same chunk (startMatch). SEARCH `  show('p-cpumode', gameMode === 'training'); show('p-reset', gameMode === 'training'); show('p-pct', gameMode === 'training'); show('p-speed', gameMode === 'training'); training.speed = 1; training.speedAcc = 0;` -> REPLACE with the original line followed by `  show('p-di', gameMode === 'training'); training.di = 'cpu'; { const b = document.getElementById('p-di'); if (b) b.textContent = 'DI: cpu'; }   // M1-CPU-10b`
  6. Same chunk. SEARCH `bindTap('p-cpumode', () => {` -> REPLACE with these 6 lines followed by the original line:
     ```
     bindTap('p-di', () => {   // M1-CPU-10b
       if (gameMode !== 'training') return;
       training.di = TRAINING_DI[(TRAINING_DI.indexOf(training.di) + 1) % TRAINING_DI.length];
       const btn = document.getElementById('p-di');
       if (btn) btn.textContent = 'DI: ' + training.di;
     });
     ```
  7. `view/index-09.txt` (cpuThink). SEARCH `  if (c.onGround) M.giveUp = false;` -> REPLACE with these 2 lines (2 spaces of indent) followed by the original line:
     ```
       const tdi = gameMode === 'training' ? training.di : 'cpu';   // M1-CPU-10b: the training DI option replaces the level's DI (any cpuMode)
       if (tdi !== 'cpu' && c.diPending) { const td = Math.sign(t.x - c.x) || -c.facing; cpuStick(inp, tdi === 'in' ? td : tdi === 'out' ? -td : 0, 0); }
     ```
- Pitfall: (a) block 7 goes AFTER the existing DI block (its anchor is the line after it), so it overrides the level's DI stick; (b) `applyDI` reads `c.input` on the last hitlag update; cpuThink runs before the player loop, so nothing else is needed; (c) 'in' / 'out' are horizontal toward / away from the opponent `t`, not screen left / right.
- Done when: section 214's `M1-CPU-10b:` TODO line passes (cpuMode stand and cpu: in > none + 5 degrees, out < none - 5, none = 45.0; default 'cpu', p-di steps to 'none' with "DI: none", startMatch resets, TRAINING_DI, p-di right after p-tech). G1, G2, G4 (MENU_ITEMS), G3 (pause menu at 844x390 / 667x375: reviewer re-runs tools/browser-check.js).
98. [READY] M1-CPU-09a: the CPU avoids a covered ledge getup at level >= 7 (ROADMAP M1-CPU-09, part a; spec run 8c9e894; section 215)
- Lane: Lucas (independent) | After: none (edit sites: the `const COMBO_DI_KB` line in `view/index-08.txt` and the ledge branch of cpuThink in `view/index-09.txt`; no open or [READY] item touches them; [READY] 97 edits another cpuThink line)
- Why: section 215 at 8c9e894: cpuThink's ledge branch picks getup / roll / attack / jump uniformly at every level: with the opponent standing ready 45 units in from the ledge a level 10 CPU still got up 7 / 40 and ledge-attacked 10 / 40. ROADMAP M1-CPU-09: level >= 7 avoids covered options (roll or ledge jump when covered).
- Change (2 blocks):
  1. `view/index-08.txt`. SEARCH `const COMBO_DI_KB = 100;   // M1-CPU-05: level >= 8 CPUs combo-DI hits weaker than this KB (estimate)` -> REPLACE with the original line followed by `const LEDGE_COVER_X = 90;   // M1-CPU-09a: an actionable grounded opponent this close to the ledge corner (stage side) covers the getup (estimate)`
  2. `view/index-09.txt` (cpuThink, ledge branch, 4 spaces of indent). SEARCH `    if (c.ledgeT >= M.ledgeWait) { const opt = ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];` -> REPLACE with:
     ```
         const corner = ledgeSide(c) < 0 ? stage.x : stage.x + stage.w;   // M1-CPU-09a: the ledge corner; the stage is on the -ledgeSide(c) side
         const covered = cpuLevelNum() >= 7 && t.onGround && actionable(t) && (t.x - corner) * -ledgeSide(c) >= 0 && Math.abs(t.x - corner) < LEDGE_COVER_X;
         if (c.ledgeT >= M.ledgeWait) { const opt = covered ? ['roll', 'jump'][Math.floor(Math.random() * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];
     ```
- Pitfall: (a) keep the rest of that line's statement (the `if (opt === 'getup') ...` lines after it) unchanged; (b) `stage` and `t` are already defined at the top of cpuThink; `actionable(t)` is the existing helper (index-01); (c) level <= 6 and uncovered ledges keep the 4-way pick (the test checks both).
- Done when: section 215's `M1-CPU-09a:` TODO line passes (covered, level 10: ledgeroll + ledgejump 40 / 40; level 3 still getup / attack; uncovered level 10 uses all four). G1, G2.
91. M1-HUD-04d: moved to the pass as item 8 (spec run 8c9e894).
92. M1-HIT-04e: item 7 of this pass (verify run dc66499).
93. M1-ART-02a: moved to the pass as item 10 (spec run 8c9e894).
94. M1-ART-02b: moved to the pass as item 11 (spec run 8c9e894).
95. M1-CPU-10a: moved to the pass as item 9 (spec run 8c9e894).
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
Copy each anchor line from the view/ chunk, and end every ANCHOR block with a line `>>>>>>> ANCHOR` (your M1-MOV-09 draft used `======= ANCHOR` and CI rejected it). Skip any ID already assigned above or [READY] in the Backlog. Owner decision 34 (ROADMAP header) says which M1 items are kept; do not draft M1-MOV-05 crawl, M1-MOV-14, M1-HIT-14, M1-ATK-14, M1-ATK-16, M1-ENG-01 or M1-GRAB-05 (moved to M2 / M3).
1. M1-CPU-08b: a level >= 8 CPU shielding on a soft platform with the opponent below shield-drops (analog stick in SHIELD_DROP_Y); name the cpuThink line and give a test setup (Battlefield side platform). Not the OoS punish part (see ROADMAP M1-CPU-08 status).
2. M1-CPU-09b: a level 10 CPU ledge-dashes (drop, jump, air dodge onto the stage) when the getup is covered; reuse section 215's "covered" rule.
3. M1-CPU-04 (read its ROADMAP entry): one part, small enough for 8 SEARCH/REPLACE blocks.
4. M1-CPU-10c: training "shield + OoS option" (the dummy holds shield and answers a blocked hit with roll / spot dodge / grab), same pattern as items 9 and [READY] 97.
5. M1-CPU-06 CPU edgeguarding: one part.
(Not for Harper: M1-HIT-04c is item 5; items 8-11 are assigned; M1-HIT-04d, M1-MOV-09, M1-CPU-10b, M1-CPU-09a are [READY] 90 / 96-98; M1-DEF-04 part b and M1-EDGE-06..09 are reviewer-side tests.)
## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
