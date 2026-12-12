# Stick Melee Review
Reviewed commit: e17af88   Review time: 2026-12-12T00:58:00-06:00   Run: spec
Last spec run: e17af88
Health: OK (index.html 3284 lines, was 3278; script parses; `REVIEWER=1 bash tools/check.sh` OK)
Tests: 770/770 (todo 0/13 open lines)
Roadmap: M0 48/49, M1 109/129, M2 0/70, M3 0/64, M4 0/34, M5 1/17, P 0/10 (M1-TECH-07 DONE by reviewer test; M1-ART-02: part a DONE, b assigned; M1-CPU-10: a DONE, b / c assigned, d / e [READY])
DEV_RULES violations since bb636ac: none (implementer commits a1e6e1c, 7853756 only create edits/M1-ART-02a.md; 4881f34 came through apply-edits).
Backlog: 6 [READY] (99, 100, 102, 90, 101, 103).

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| M1-ART-02a (item 10) | VERIFIED 4881f34 | Diff = item 10's one block (6 lines after drawStick's body `ctx.restore()`, 4 spaces of indent instead of 2: cosmetic), presentation only, no test-only code. Section 210 TODO-PASS, promoted to check(). |
| STATE.md "Last implementer run" 7853756 | Benjamin and Harper idle | Lucas delivered M1-ART-02a (twice: a1e6e1c re-sent the same file); no edit file for item 12 (M1-CPU-10b) and no Harper draft (owner decision 30). Item 12's 7 anchors still occur once at e17af88; nothing in it changed. |
| M1-TECH-07 | DONE e17af88 (reviewer test) | New section 221 check(): Stick's held-A jab / jab2 / rapidjab lands 9 hits on a standing training CPU, 1 with SDI away on every hitlag update. No code change needed. |
| M1-CPU-03 tech-rate part | DONE e17af88 (reviewer test) | New section 222 check(): tech rate over 120 tumble landings per level 5 17 28 30 49 59 83 91 93 100 %. Left: recovery rate. |
| M1-CPU-09a test (section 215) | changed | Its covered case now uses level 9 (was 10): [READY] 101 (M1-CPU-09b) makes a covered level 10 CPU ledge-dash instead. Still TODO-FAIL at e17af88. |
| Seams / play-test | no new finding | index.html diff 8c9e894..e17af88 = M1-HUD-04d, M1-CPU-10a, M1-HIT-04c, M1-ART-02a (all verified). ART-02a's `buried` mound draws at the feet (`p.y + 34`) while [READY] 90's `buried` pose drops the body 28: they agree (sunk to the waist). The training options (10a tech in onLand, 10b DI in cpuThink, 10c OoS in the dummy branch, 10e recovery thresholds) each read one `training` field and touch different lines. Fuzz, 2P / pad fuzz, KO table pass. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-10b (item 12), M1-CPU-10c (item 15, after 12); Lucas = M1-ART-02b (item 11), M1-MOV-09 (item 13), M1-CPU-09a (item 14); Harper = drafting (see "Next for Harper"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time.
Base: e17af88 (items 11-15; every SEARCH text re-checked once with `grep -cF` at e17af88, except those quoted "as item N leaves it"). Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes), G4 / G3 for the pause-menu buttons of items 12 and 15. The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html (or from the line an earlier item of the same lane writes, said so) and occurs there once. Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. Edit sites: item 11 = applyHit's `  victim.ledge = false;` (index-05), drawStick's near-arm `drawArm(` line (index-04); item 12 = the training / TRAINING_PCTS / p-tech button lines (index-01), MENU_ITEMS / startMatch / `bindTap('p-cpumode'` (index-11), `  if (c.onGround) M.giveUp = false;` (index-09); item 13 = `const groundFriction` (index-01), the slide condition and the ground-movement chain of controlPlayer (index-06); item 14 = the COMBO_DI_KB line (index-08), the ledge branch of cpuThink (index-09); item 15 = the lines item 12 writes plus the dummy branch's `if (mode === 'shield')` line (index-09). No two items of different lanes replace the same line.
Items M1-HIT-04b (6b96b78), M1-HIT-04c (c9d5dd4), M1-HIT-04e (6478b03), M1-HUD-04d (7c751e5), M1-CPU-10a (45c959c) and M1-ART-02a (4881f34) are DONE (verified): do not resubmit them. Open this pass: items 11, 12, 13, 14, 15.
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
### 12. M1-CPU-10b: training "DI" option (ROADMAP M1-CPU-10, part b; spec run 8c9e894; section 214; moved from Backlog 97 at verify run bb636ac)
- Lane: Benjamin | After: M1-CPU-10a (landed 45c959c; all 7 anchors occur once at bb636ac)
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

### 13. M1-MOV-09: moonwalk (ROADMAP M1-MOV-09; spec run 8c9e894; section 213; reviewer decision on the slide conflict; moved from Backlog 96 at spec run e17af88)
- Lane: Lucas | After: none (all 4 SEARCH texts occur once at e17af88; edit sites: `const groundFriction = 0.78;` in `view/index-01.txt`; the slide condition and the ground-movement branch of controlPlayer in `view/index-06.txt`; no open item or other [READY] item touches these lines; all SEARCH texts once at 8c9e894)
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
### 14. M1-CPU-09a: the CPU avoids a covered ledge getup at level >= 7 (ROADMAP M1-CPU-09, part a; spec run 8c9e894; section 215; moved from Backlog 98 at spec run e17af88)
- Lane: Lucas | After: none (both SEARCH texts occur once at e17af88; edit sites: the `const COMBO_DI_KB` line in `view/index-08.txt` and the ledge branch of cpuThink in `view/index-09.txt`; no open or [READY] item touches them; [READY] 97 edits another cpuThink line)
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
- Done when: section 215's `M1-CPU-09a:` TODO line passes (covered, level 9: ledgeroll + ledgejump 40 / 40; level 3 still getup / attack; uncovered level 10 uses all four; the test now uses level 9 for the covered case because [READY] 101 will make a covered level 10 CPU ledge-dash). G1, G2.
### 15. M1-CPU-10c: training "OoS" option (ROADMAP M1-CPU-10, part c; spec run e17af88; section 216)
- Lane: Benjamin | After: M1-CPU-10b (blocks 1, 3, 4, 5 quote lines exactly as item 12 writes them; blocks 2, 6, 7 occur once at e17af88)
- Why: section 216 at e17af88: a training dummy in cpuMode 'shield' holds shield forever: after a blocked jab it still shields 20 updates after its shieldstun ends; nothing practises punishing an out-of-shield option (ROADMAP M1-CPU-10: "shield + OoS option").
- Change (7 blocks):
  1. `view/index-01.txt`. SEARCH the training line as item 12 leaves it: `const training = { cpuMode: 'cpu', combo: 0, comboDmg: 0, lastMove: null, lc: { ok: 0, total: 0 }, speed: 1, speedAcc: 0, adv: null, tech: 'cpu', di: 'cpu' };` -> REPLACE the same line with `, oos: 'none'` added after `di: 'cpu'`.
  2. Same chunk. SEARCH `const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];` -> REPLACE with the original line followed by `const TRAINING_OOS = ['none', 'grab', 'roll', 'spotdodge', 'jump'];   // M1-CPU-10c: what a shield dummy does on the first update after a shieldstun ('none' = keep shielding)`
  3. Same chunk (HTML). SEARCH the line item 12 adds: `  <button id="p-di" class="hidden">DI: cpu</button>` -> REPLACE with the original line followed by `  <button id="p-oos" class="hidden">OoS: none</button>`
  4. `view/index-11.txt`. SEARCH the MENU_ITEMS line as item 12 leaves it: `  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-menu'],` -> REPLACE `  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-oos', 'p-menu'],`
  5. Same chunk (startMatch). SEARCH the line item 12 adds: `  show('p-di', gameMode === 'training'); training.di = 'cpu'; { const b = document.getElementById('p-di'); if (b) b.textContent = 'DI: cpu'; }   // M1-CPU-10b` -> REPLACE with the original line followed by `  show('p-oos', gameMode === 'training'); training.oos = 'none'; { const b = document.getElementById('p-oos'); if (b) b.textContent = 'OoS: none'; }   // M1-CPU-10c`
  6. Same chunk. SEARCH `bindTap('p-cpumode', () => {` -> REPLACE with these 6 lines followed by the original line:
     ```
     bindTap('p-oos', () => {   // M1-CPU-10c
       if (gameMode !== 'training') return;
       training.oos = TRAINING_OOS[(TRAINING_OOS.indexOf(training.oos) + 1) % TRAINING_OOS.length];
       const btn = document.getElementById('p-oos');
       if (btn) btn.textContent = 'OoS: ' + training.oos;
     });
     ```
  7. `view/index-09.txt` (cpuThink, dummy branch, 4 spaces of indent). SEARCH `    if (mode === 'shield') inp.shield = true;` -> REPLACE with:
     ```
         if (mode === 'shield') {   // M1-CPU-10c: hold shield; the first update after a shieldstun does the OoS option once
           inp.shield = true;
           if (c.shieldStun > 0) M.oosArm = true;
           else if (M.oosArm) {
             M.oosArm = false; const d = Math.sign(t.x - c.x) || -c.facing, o = training.oos;
             if (o === 'grab') inp.grabPressed = true;
             else if (o === 'roll') { cpuStick(inp, -d, 0); inp.sideEdge = -d; }
             else if (o === 'spotdodge') { cpuStick(inp, 0, 1); inp.downEdge = true; }
             else if (o === 'jump') inp.jump = inp.jumpPressed = true;
           }
         }
     ```
- Pitfall: (a) block 7's last line `    }` is followed by the unchanged `    else if (mode === 'jump') ...` line: that is valid (`} else if`), do not add or drop a brace; (b) the roll goes AWAY from the opponent (`-d`); (c) cpuThink runs before the shieldstun countdown of the same update, so `c.shieldStun > 0` arms it and the first update that reads 0 fires it; nothing else is needed; (d) only cpuMode 'shield' uses it (the section 216 guard checks a 'stand' dummy).
- Done when: section 216's `M1-CPU-10c:` TODO line passes (grab / roll > 30 away / spotdodge / jump within 3 updates of the shieldstun's end; 'none' still shields 20 updates later; default 'none', p-oos -> 'grab' "OoS: grab", startMatch resets, TRAINING_OOS, p-oos right after p-di) and its guard keeps passing. G1, G2, G3 / G4 (pause menu: reviewer re-runs tools/browser-check.js).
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
**[READY] count: 6** (99, 100, 102, 101, 103 new at spec run e17af88; 90 from spec run e60b00a; 96 / 98 moved into Lucas's lane this run. Order for freshness (31b): 99, 100, 102 and 90 overlap no open lane line; 101 needs item 14's line, 103 needs items 12 and 15's lines, so they go last.)
99. [READY] M1-CPU-08b: a level >= 8 CPU shield-drops through a soft platform onto a target below (ROADMAP M1-CPU-08, part b; spec run e17af88; section 217)
- Lane: Lucas (independent) | After: none (edit site: the neutral branch's `    if (M.shield && c.onGround) inp.shield = true;` line in `view/index-09.txt`, once at e17af88; no open item or other [READY] item touches it)
- Why: section 217 at e17af88: a CPU shielding on the Battlefield left platform with the opponent 40-79 units across on the stage below leaves the platform straight out of its shield within 2 updates in only 3-4 / 40 trials at levels 5, 8 and 10 (the random 10% drop flick). ROADMAP M1-CPU-08: shield drop on platforms at level >= 8 (Melee: a soft down press in shield on a platform drops through).
- Change (1 block, `view/index-09.txt`, cpuThink neutral branch, 4 spaces of indent). SEARCH `    if (M.shield && c.onGround) inp.shield = true;` -> REPLACE with the original line followed by:
  ```
      if (cpuLevelNum() >= 8 && c.shielding && c.onSoft && t.y > c.y + 30 && ad < 160) {   // M1-CPU-08b: shield drop onto a target below (analog band SHIELD_DROP_Y)
        inp.shield = true; cpuStick(inp, 0, (SHIELD_DROP_Y[0] + SHIELD_DROP_Y[1]) / 2);
        inp.attackPressed = inp.grabPressed = inp.jump = inp.jumpPressed = inp.dropFlick = inp.downEdge = false; inp.sideEdge = 0; inp.cstick = null;
      }
  ```
- Pitfall: (a) the stick must stay inside SHIELD_DROP_Y (0.65-0.75): 0.7; a stick of 1 is a spot dodge; (b) clear every other press of this update (the grab / roll / attack dice above may have set one) or controlPlayer takes that option first; (c) `ad` and `t` are the branch's existing variables; the branch already requires shieldStun 0.
- Done when: section 217's `M1-CPU-08b:` TODO line passes (levels 8 and 10: 40 / 40 drops straight out of shield within 2 updates) and its guard (level 5 <= 10 / 40) keeps passing. G1, G2.
100. [READY] M1-CPU-04a: the CPU L-cancels by level (ROADMAP M1-CPU-04, part a; spec run e17af88; section 218)
- Lane: Lucas (independent) | After: none (edit sites: `function cpuLv()` in `view/index-08.txt` and cpuThink's last line `  inp.shieldPressed = ...` in `view/index-09.txt`, both once at e17af88; no open item touches them; [READY] 101 inserts at another line)
- Why: section 218 at e17af88: a CPU never presses shield during an aerial (the neutral branch needs attackFrame 0), so it never L-cancels: 0 / 100 dairs landing with lag at every level. ROADMAP M1-CPU-04: L-cancel rate 50 / 75 / 95 / 99% at levels 7 / 8 / 9 / 10.
- Change (2 blocks):
  1. `view/index-08.txt`. SEARCH `function cpuLv() { return CPU_LEVELS10[cpuLevelNum() - 1]; }` -> REPLACE with the original line followed by `const CPU_LCANCEL = [0, 0, 0, 0, 0, 0, 0.5, 0.75, 0.95, 0.99];   // M1-CPU-04a: L-cancel chance per aerial by level (ROADMAP M1-CPU-04)`
  2. `view/index-09.txt` (the last line of cpuThink, 2 spaces of indent). SEARCH `  inp.shieldPressed = inp.shieldPressed || (inp.shield && !M.prevShield); M.prevShield = inp.shield;` -> REPLACE with these 5 lines followed by the original line:
     ```
       if (cpuEnabled && !dummy && c.attackFrame > 0 && c.attackAir && !c.onGround) {   // M1-CPU-04a: one L-cancel dice per aerial; one shield press when the feet will reach a platform top within about 4 updates
         if (M.lcFor !== c.attackType) { M.lcFor = c.attackType; M.lcGo = cpuLevelNum() >= 7 && Math.random() < CPU_LCANCEL[cpuLevelNum() - 1]; }
         const fall = c.vy + c.kbVy, feet = c.y + 40;
         if (M.lcGo && fall > 0 && platforms.some(pl => c.x > pl.x - 4 && c.x < pl.x + pl.w + 4 && pl.y >= feet && pl.y - feet <= fall * 4)) { inp.shield = true; M.lcGo = false; }
       } else M.lcFor = null;
     ```
- Pitfall: (a) `cpuLevelNum() >= 7 &&` before `Math.random()` keeps levels 1-6 from drawing a random number (their seeded tests stay identical); (b) press once (`M.lcGo = false`): a second press after the aerial ends would be an air dodge; (c) the original last line must stay last: it turns `inp.shield` into `shieldPressed`, which sets `lcancelT` in controlPlayer.
- Done when: section 218's `M1-CPU-04a:` TODO line passes (100 dairs: level 5 0, level 7 35-65, level 8 60-90, level 9 >= 85, level 10 >= 95; no air dodge, no aerial cut short; CPU_LCANCEL). G1, G2, and the CPU damage check (section 200) keeps passing.
102. [READY] M1-CPU-10d: training CPU mode "dashdance" (ROADMAP M1-CPU-10, part d "fox-trot"; spec run e17af88; section 220)
- Lane: Lucas (independent) | After: none (edit sites: the dummy branch's `else if (mode === 'attack')` line in `view/index-09.txt` and the `const modes = [...]` line of `bindTap('p-cpumode'` in `view/index-11.txt`, both once at e17af88; item 15 replaces the `if (mode === 'shield')` line two lines above, which stays a different line)
- Why: section 220 at e17af88: the training CPU modes are stand / shield / jump / attack / cpu; none dash-dances, so a player cannot practise punishing a dash dance (ROADMAP M1-CPU-10: "fox-trot").
- Change (2 blocks):
  1. `view/index-09.txt` (cpuThink, dummy branch, 4 spaces of indent). SEARCH `    else if (mode === 'attack') { if (c.attackFrame === 0 && c.onGround && c.animT % 40 === 0) inp.attackPressed = true; }` -> REPLACE with the original line followed by `    else if (mode === 'dashdance') { if (c.onGround) cpuStick(inp, Math.floor(M.frames / 10) % 2 ? -1 : 1, 0); }   // M1-CPU-10d: full stick right 10 updates, left 10 (fox-trot / dash-dance practice)`
  2. `view/index-11.txt`. SEARCH `    const modes = ['stand', 'shield', 'jump', 'attack', 'cpu'];` -> REPLACE `    const modes = ['stand', 'shield', 'jump', 'attack', 'dashdance', 'cpu'];`
- Pitfall: (a) full stick (+-1), not 0.5: below STICK.smash it walks; (b) `M.frames` is the CPU's update counter (already incremented at the top of cpuThink): do not add a new counter; (c) 'dashdance' is a dummy mode (`dummy` is true for every cpuMode except 'cpu'), so it never DIs or recovers: intended.
- Done when: section 220's `M1-CPU-10d:` TODO line passes (>= 8 turns in 120 updates, initial dash on >= 70% of them, never running, within 80 units of the start; p-cpumode attack -> dashdance "CPU: dashdance" -> cpu). G1, G2.
96. M1-MOV-09: moved to the pass as item 13 (spec run e17af88).
97. M1-CPU-10b: moved to the pass as item 12 (verify run bb636ac).
98. M1-CPU-09a: moved to the pass as item 14 (spec run e17af88).
91. M1-HUD-04d: moved to the pass as item 8 (spec run 8c9e894).
92. M1-HIT-04e: item 7 of this pass (verify run dc66499).
93. M1-ART-02a: moved to the pass as item 10 (spec run 8c9e894).
94. M1-ART-02b: moved to the pass as item 11 (spec run 8c9e894).
95. M1-CPU-10a: moved to the pass as item 9 (spec run 8c9e894).
90. [READY] M1-HIT-04d: bury hits (ROADMAP M1-HIT-04, part d; spec run e60b00a; section 208)
- Lane: Lucas or Benjamin | After: none (M1-HIT-04c landed; every SEARCH text re-checked once at e17af88; it inserts next to the same unchanged lines as M1-HIT-04c did: `respawn:` in ACTIONS, the `sleepFrames` line, applyHit's crouch-cancel comment, actionInput's knockdown line, actionPose's `case 'shieldbreak': {`; plus stepAction's `case 'respawn':` line; all once at e60b00a)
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
101. [READY] M1-CPU-09b: a level 10 CPU ledge-dashes when the getup is covered (ROADMAP M1-CPU-09, part b; spec run e17af88; section 219)
- Lane: Lucas (chain) | After: M1-CPU-09a (block 1 quotes the line item 14 writes; block 2's SEARCH occurs once at e17af88; no other item touches either)
- Why: section 219 at e17af88: with the opponent standing ready 45 units in from the ledge, a level 10 CPU always leaves by a ledge action (getup 10, attack 10, jump 12, roll 8 of 40); ROADMAP M1-CPU-09: level 10 uses ledge-dash. Measured with a scripted input: drop (stick down), double jump once `wallT` is 0 (Stick's wall jump would fire first while it is > 0 and kick it away), air dodge at (0.9 x toward, 0.45) once the feet are above the stage top: it wavelands onto the stage in 40 / 40.
- Change (2 blocks, `view/index-09.txt`, cpuThink):
  1. Ledge branch (4 spaces of indent). SEARCH the line as item 14 leaves it: `    if (c.ledgeT >= M.ledgeWait) { const opt = covered ? ['roll', 'jump'][Math.floor(Math.random() * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];` -> REPLACE with these 2 lines:
     ```
         if (covered && cpuLevelNum() >= 10 && c.ledgeT >= 6) { cpuStick(inp, 0, 1); M.ldash = -ledgeSide(c); M.ldJ = false; M.ldT = 0; }   // M1-CPU-09b: ledge-dash: drop (stick down); the M.ldash branch below finishes it
         else if (c.ledgeT >= M.ledgeWait) { const opt = covered ? ['roll', 'jump'][Math.floor(Math.random() * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];
     ```
  2. SEARCH `  } else if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {` -> REPLACE with these 7 lines followed by the original line:
     ```
       } else if (cpuEnabled && M.ldash && !c.ledge) {   // M1-CPU-09b: after the drop: double jump once the wall-jump window is closed, then air-dodge onto the stage
         const tw = M.ldash;   // +1 / -1 = toward the stage
         if (c.onGround || c.hitstun > 0 || ++M.ldT > 60) M.ldash = 0;
         else if (!M.ldJ) { cpuStick(inp, tw, 0); if (c.wallT === 0 && c.jumps > 0) { inp.jump = inp.jumpPressed = true; M.ldJ = true; } }
         else if (c.y + 40 < stage.y - 1 && !c.action) { cpuStick(inp, tw * 0.9, 0.45); inp.shield = true; }
         else cpuStick(inp, tw, 0);
     ```
- Pitfall: (a) block 2 goes BEFORE the recovery branch (that is its anchor) so the recovery code never runs during a ledge-dash; (b) the drop is the stick DOWN (`inp.down`), not away: away drifts off the stage; (c) the rest of the ledge statement (`if (opt === 'getup') ...` lines) stays unchanged; (d) `covered` and `stage` are the existing variables (item 14 defines `covered` inside the ledge branch); (e) level 9 keeps item 14's roll / jump (the section 215 test now uses level 9).
- Done when: section 219's `M1-CPU-09b:` TODO line passes (covered level 10: 40 / 40 ledge-dashes, a waveland `landing` on the stage within 60 updates of leaving the ledge; level 9 never) and section 215 keeps passing. G1, G2.
103. [READY] M1-CPU-10e: training "Recover" option, high / low (ROADMAP M1-CPU-10, part e; spec run e17af88; section 223)
- Lane: Benjamin (chain) | After: M1-CPU-10c (blocks 1-4 quote lines exactly as items 12 and 15 write them; blocks 5-8 occur once at e17af88)
- Why: section 223 at e17af88: a standing training dummy 100 units off the ledge never recovers (falls 600 below the stage); a cpuMode 'cpu' training CPU always recovers the same way (double jump at once, peak 138 above the stage top). ROADMAP M1-CPU-10: "recover high / low".
- Change (8 blocks):
  1. `view/index-01.txt`. SEARCH these 2 lines (the training line as items 12 and 15 leave it, and the unchanged line after it):
     ```
     const training = { cpuMode: 'cpu', combo: 0, comboDmg: 0, lastMove: null, lc: { ok: 0, total: 0 }, speed: 1, speedAcc: 0, adv: null, tech: 'cpu', di: 'cpu', oos: 'none' };
     const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];
     ```
     -> REPLACE with the same 2 lines, `, recover: 'none'` added after `oos: 'none'` in the first, followed by `const TRAINING_RECOVER = ['none', 'high', 'low'];   // M1-CPU-10e: how a training CPU recovers ('none' = unchanged: a dummy does not recover)`
  2. Same chunk (HTML). SEARCH `  <button id="p-oos" class="hidden">OoS: none</button>` (item 15) -> REPLACE with the original line followed by `  <button id="p-rec" class="hidden">Recover: none</button>`
  3. `view/index-11.txt`. SEARCH the MENU_ITEMS line as item 15 leaves it: `  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-oos', 'p-menu'],` -> REPLACE with `'p-rec'` added right after `'p-oos'`.
  4. Same chunk. SEARCH item 15's startMatch line `  show('p-oos', gameMode === 'training'); training.oos = 'none'; { const b = document.getElementById('p-oos'); if (b) b.textContent = 'OoS: none'; }   // M1-CPU-10c` -> REPLACE with the original line followed by `  show('p-rec', gameMode === 'training'); training.recover = 'none'; { const b = document.getElementById('p-rec'); if (b) b.textContent = 'Recover: none'; }   // M1-CPU-10e`
  5. Same chunk. SEARCH `bindTap('p-cpumode', () => {` -> REPLACE with a `bindTap('p-rec', ...)` block of 6 lines exactly like item 15's `p-oos` one (TRAINING_RECOVER, training.recover, text 'Recover: ' + training.recover, comment `// M1-CPU-10e`) followed by the original line.
  6. `view/index-09.txt` (cpuThink). SEARCH `  if (dummy) {` -> REPLACE `  if (dummy && !(cpuOffstage && training.recover !== 'none')) {   // M1-CPU-10e: a training dummy offstage recovers when the Recover option is set`
  7. Same chunk (recovery branch, 6 spaces of indent). SEARCH `      if (c.vy > 0 && c.jumps > 0 && c.y > stage.y - 140) { inp.jump = inp.jumpPressed = true; }   // controlPlayer double-jumps (vy = s.dj, jumps--)` -> REPLACE with these 2 lines:
     ```
           const rh = gameMode === 'training' ? training.recover : 'none', djY = rh === 'low' ? stage.y + 60 : rh === 'high' ? -Infinity : stage.y - 140, upY = rh === 'low' ? stage.y + 60 : stage.y - 60;   // M1-CPU-10e: high = double jump at once; low = wait 60 below the stage top
           if (c.vy > 0 && c.jumps > 0 && c.y > djY) { inp.jump = inp.jumpPressed = true; }   // controlPlayer double-jumps (vy = s.dj, jumps--)
     ```
  8. Same chunk. SEARCH these 2 lines:
     ```
           else if (c.vy > 1 && c.jumps === 0 && c.y > stage.y - 60 && !M.giveUp) {
             if (Math.random() < cpuLv().recoverFail) M.giveUp = true;   // Easy CPU sometimes misses its recovery
     ```
     -> REPLACE with:
     ```
           else if (c.vy > 1 && c.jumps === 0 && c.y > upY && !M.giveUp) {
             if (rh === 'none' && Math.random() < cpuLv().recoverFail) M.giveUp = true;   // Easy CPU sometimes misses its recovery (M1-CPU-10e: never with a Recover option)
     ```
- Pitfall: (a) block 7's `const` line is the first statement of the `if (!c.helpless ...) {` block, so `upY` is in scope for block 8; (b) with 'none' (and outside training) every threshold is the old one and the dice runs as before; (c) block 6 must keep `cpuOffstage` (defined two lines above it), so a dummy on the stage still does its cpuMode.
- Done when: section 223's `M1-CPU-10e:` TODO line passes (cpuMode stand and cpu, 100 / 160 off: high lands on the stage, never > 20 below, peak >= 100 above; low >= 60 below first, then the stage or the ledge; default 'none', p-rec -> 'high' "Recover: high", startMatch resets, TRAINING_RECOVER, p-rec right after p-oos) and its guard (default: the dummy falls). G1, G2, G3 / G4 (pause menu).
88. M1-EDGE-05: DONE a1d5b66 (emerged; section 196 check()).
87. M1-DEF-01c: item 2 of this pass (spec run a1d5b66).
85. M1-ATK-02: DONE 71c262d (parts a-c; rapid-jab finisher left for M2 fighter kits).
86. M1-DEF-06 part c: item 2 of this pass (spec run ec8cd9a). Was: Melee lying time (lie until an input; auto getup after a maximum) together with a CPU knockdown choice in cpuThink's action branch (today the CPU gives no input in knockdown, so a longer lying time would leave it down: both must land in one item).
84. CPU platform play (after item 1): the CPU never jumps UP to a platform target either (its jump dice need `ad > 70` and aim at nothing); candidate for M1-CPU-07 / the reaction-time draft.
81. Golden frame data (section 75): regenerated at spec run 523e338, FRAMEDATA_EXPECTED emptied.

## Next for Harper to draft (in order)
Copy each anchor line from the view/ chunk, and end every ANCHOR block with a line `>>>>>>> ANCHOR`. Skip any ID already assigned above or [READY] in the Backlog. Owner decision 34 (ROADMAP header) says which M1 items are kept; do not draft M1-MOV-05 crawl, M1-MOV-14, M1-HIT-14, M1-ATK-14, M1-ATK-16, M1-ENG-01 or M1-GRAB-05 (moved to M2 / M3).
1. M1-CPU-06a: CPU ledge hog at level >= 6 (read ROADMAP M1-CPU-06): when the opponent is offstage below the stage top and the CPU is on the stage, it goes to the near ledge and grabs it. Name the cpuThink lines and how the CPU reaches the ledge from the stage (run off + fall, or a drop); give a test setup (FD, opponent in up-B below the ledge).
2. M1-CPU-04b: dash-dance in neutral (level >= 7). Measured at e17af88: a CPU facing a passive opponent spends only 14 of 1200 updates 100-200 units away (it closes in and stays close), so the draft must first say when the CPU holds that range instead of approaching (and how it still attacks a passive opponent). Reuse [READY] 102's stick pattern.
3. M1-CPU-04c: wavedash out of shield when the shield is pressured (level >= 8): jump out of shield, then air dodge down-sideways.
4. M1-CPU-07a: one tech-chase rule (level 10): after the opponent's knockdown / tech, wait reactFrames and move to where it ends up.
5. M1-INP-02 part 3: pad bindings in `settings.bindings` (one action set per pad layout) and `m-controls` in MENU_ITEMS.menu.
(Not for Harper: items 11-15 are assigned; M1-HIT-04d, M1-CPU-08b, -04a, -10d, -09b, -10e are [READY] 90 / 99-103; M1-TECH-07 and the M1-CPU-03 tech rate are reviewer tests (done); M1-DEF-04 part b and M1-EDGE-06..09 are reviewer-side tests.)
## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
