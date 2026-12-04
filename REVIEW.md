# Stick Melee Review
Reviewed commit: a251060   Review time: 2026-12-04T07:49-06:00
Health: BROKEN (training mode freezes the game on any P1 throw, slide hit or ledge attack: TypeError in `applyHit` stops the rAF loop; versus is fine)
Tests: 240/240 (node tests/sim.js); TODO 0/17 assigned (items 1-3) + 2 backlog part-B lines. `tools/check.sh` OK (2077 lines). Versus: 5000-frame fuzz + 3000-frame pad fuzz clean, 4x20000-frame random-input play-test vs CPU (all 3 fighters, all CPU levels): no throw, no NaN, longest non-idle P1 state 65 frames.
DEV_RULES violations since last review: none. `e42015e` (+6 index.html, exactly the specified snippet) and `a251060` (+71/-5) are local-git implementer commits, no shrink (1990 -> 2010 -> 2016 -> 2077), messages match the diffs, guard-and-deploy green on all 4 pushes. `2277778`/`827cb54` are owner-requested [MANUAL] commits (fighting moves; slide/uppercut/cross) that also touched tests/ and GDD.md; accepted as owner changes. Note: `a251060` ships a dead no-op block (`if (mode !== 'cpu') { /* skip */ } else { /* continue */ }`) and its CHANGELOG admits the combo rule deviates from the spec (40-frame window).

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| 1. Joint hitboxes + capsule hurtboxes + overlay | NOT ATTEMPTED | 4th pass in a row. `footWorld/activeHitboxes/hurtCapsule/debugHitboxes` undefined, 17/17 attacks lack `hitboxes`. Split: part A (additive, no hitTest change) is item 3 below; part B is Backlog #1. |
| 2. Training mode | FAILED | Basics work and are promoted to `check()`: `gameMode` training/versus, Stand CPU dx 0.0 in 300 f, Shield CPU shields, blast-zone falls keep 3/3 stocks, lastMove utilt `{startup 4, dmg 9, hitstun 49}`, R zeroes % and spawn x. But: (a) **crash**: the training block calls `atkData(attacker)` with `attackType = null` for throws, slide and ledge attack -> `TypeError: Cannot read properties of undefined (reading 'startup')`; `loop()` never reaches `requestAnimationFrame(loop)`, so the game freezes. Measured: fthrow/bthrow/uthrow/dthrow/slide/ledgeattack all throw; random-input fuzz throws in `stand` and `cpu` modes. (b) combo counts non-combos: `recent = frame - training.lastHitFrame < 40` -> jab (hitstun 3), 8 frames after hitstun ended, jab again = combo 2. The old test passed only through that window (victim teleported onto the ground at 60% -> tumble landing cleared hitstun); test fixed (victim at 0%). (c) R during a grab leaves P1 in `hold` and P2 in `grabbed` at x 656/686; R mid-roll still slides 74 units. (d) no touch/pad way to reset (pillar 4); `p-cpumode` shows in versus where it does nothing; pause-menu Restart calls `startMatch()` and drops back to versus. (e) Shield mode forces `p2.shielding = true` every frame, including 261 of 900 frames while dizzy after a shield break. |
| 3. C-stick out of shield: roll / spot dodge | VERIFIED | `e42015e`, +6 lines exactly as specified. Right = roll dir 1, left = roll dir -1, down = spotdodge, up = nothing, held 90 f = 1 roll, C-stick without shield still fsmashes. 5 TODOs promoted to `check()`. |

## Changes for the next implementation pass (do in order)
### 1. Training-mode freeze in `applyHit` (BLOCKER)
- Why: in `function applyHit`, the training block runs `const atk = atkData(attacker);`, but throws (`stepAction`, `a.type === 'throw'`), the slide hit (`case 'slide'`, `SLIDE_HIT`) and the ledge attack call `applyHit` with `attacker.attackType === null`. `attacks[null]` is undefined -> TypeError -> the rAF loop dies. Reproduce: Training, Z next to the CPU, hold right.
- Change: replace the 6 lines of the training block from `const recent = frame - training.lastHitFrame < 40;` through the `training.lastMove = ...` line with:
  ```js
    if (victim.hitstun > 0) training.combo++;
    else training.combo = 1;
    const live = attacker.attackFrame > 0 && attacks[attacker.attackType];
    const atk = live ? atkData(attacker) : null;
    const name = live ? attacker.attackType : (attacker.action ? (attacker.action.kind || attacker.action.type) : 'hit');
    training.lastMove = { type: name, startup: atk ? atk.startup : 0, active: atk ? atk.active : 0, recovery: atk ? atk.recovery : 0, dmg: dmg, kb: kb, hitstun: Math.floor(kb * 0.4) };
  ```
  (`victim.hitstun` is still the pre-hit value there; it is overwritten later at `victim.hitstun = Math.floor(kb * 0.4);`.) This also fixes the combo rule (2b). Then remove the now-unused pieces: `, lastHitFrame: 0` in the `training` object; in `update()` restore `if (p.hitstun > 0) p.hitstun--;` (drop `hitstunBefore`); delete the empty `// 'cpu' falls through ...` / `if (mode !== 'cpu') { ... } else { ... }` block. Verified on a scratch copy: 240/240, all "Item 1" TODOs pass.
- Done when (section 30b TODO lines "Item 1"): training fthrow / slide / ledge attack don't throw and set `lastMove.type` to `fthrow` / `slide` / `ledgeattack`; training fuzz (5 CPU modes x 5000 frames + render + random R) has no throw, no NaN, 3 stocks each, state `playing`; 240/240 still pass.

### 2. Training correctness: reset, pause-menu buttons, shield CPU
- Why: measured in "Previous items" 2(b)-(e). Search strings: `e.code === 'KeyR' && gameMode === 'training'`, `bindTap('p-restart'`, `<button id="p-cpumode">`, `p2.shielding = true;` inside `if (gameMode === 'training')`.
- Change:
  - Add above `function togglePause()`:
    ```js
    // Training: put both players back at spawn, 0%, with no action, grab, attack or shield in progress.
    function trainingReset() {
      players.forEach(p => { p.action = null; p.grabInfo = null; p.pending = null; p.helpless = false; p.shielding = false; p.shieldHP = 60;
        p.intangible = 0; p.hitstop = 0; p.attackType = null; p.heavy = false; p.chargeMult = 1; p.jumpsquat = 0; });
      resetPositions();
      training.combo = 0;
    }
    ```
  - KeyR handler body becomes `trainingReset(); return;` (replaces the `players.forEach(...)` + `resetPositions();` lines).
  - HTML: `<button id="p-cpumode" class="hidden">CPU: cpu</button>` and, after it, `<button id="p-reset" class="hidden">Reset positions</button>`.
  - `startMatch`: right after `gameMode = opts.mode || 'versus';` add `show('p-cpumode', gameMode === 'training'); show('p-reset', gameMode === 'training');`.
  - `bindTap('p-restart', () => startMatch({ mode: gameMode }));` and add `bindTap('p-reset', () => { if (gameMode === 'training') { trainingReset(); togglePause(); } });`.
  - Shield mode: replace `p2.shielding = true;` with `if (!p2.action && p2.shieldHP > 0) p2.shielding = true;` (keep `p2.input.shield = true;`).
- Done when (section 30b TODO lines "Item 2"): jab, hitstun ends, +5 f, jab = combo 1; R during a grab -> no `hold`/`grabbed`, players 200+ apart; R mid-roll -> x within 2 of spawn 30 f later; `p-cpumode` and `p-reset` hidden in versus, shown in training; tapping `p-reset` while paused -> both 0%, P1 at spawn, state `playing`; tapping `p-restart` in training keeps `gameMode === 'training'`; Shield CPU has 0 frames with `shielding` during an action over 900 f.

### 3. Hurtbox capsules + debug overlay (hitbox rewrite part A: additive only, `hitTest` unchanged)
- Why: the full hitbox rewrite was skipped 4 passes running. Part A adds the geometry and the overlay without touching `hitTest`, so no existing check can break.
- Change: insert above the line `// ---------- Poses for actions (rolls, dodges, grabs, throws, techs, ledge, charging) ----------`:
  ```js
  // ---------- Hurtboxes (debug overlay only; hitTest does not use them yet) ----------
  let debugHitboxes = false;
  function footWorld(p) { return feetWorld(p)[0]; }
  // Capsule from the feet midpoint (x1, y1) to the head centre (x2, y2), radius 14. Follows crouch / slide (leg.drop) and body tilt.
  function hurtCapsule(p) {
    const bp = bodyPose(p), th = bp.tilt * Math.PI / 180, drop = p.leg ? p.leg.drop : 0;
    const ft = p.leg ? feetWorld(p) : [{ x: p.x, y: p.y + 40 }, { x: p.x, y: p.y + 40 }];
    return { x1: (ft[0].x + ft[1].x) / 2, y1: (ft[0].y + ft[1].y) / 2,
             x2: p.x - bp.headY * Math.sin(th), y2: p.y + drop + bp.headY * Math.cos(th), r: 14 };
  }
  function circleHitsCapsule(cx, cy, cr, c) {
    const dx = c.x2 - c.x1, dy = c.y2 - c.y1, L2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((cx - c.x1) * dx + (cy - c.y1) * dy) / L2));
    const ex = c.x1 + t * dx - cx, ey = c.y1 + t * dy - cy;
    return ex * ex + ey * ey <= (cr + c.r) * (cr + c.r);
  }
  function drawHurtboxes() {
    players.forEach(p => {
      if (p.stocks <= 0) return;
      const c = hurtCapsule(p);
      ctx.save(); ctx.globalAlpha = 0.45; ctx.lineCap = 'round';
      ctx.strokeStyle = isIntangible(p) ? '#3399ff' : '#ffdd33'; ctx.lineWidth = c.r * 2;
      ctx.beginPath(); ctx.moveTo(c.x1, c.y1); ctx.lineTo(c.x2, c.y2); ctx.stroke();
      ctx.restore();
    });
  }
  ```
  In `render()`, right after `players.forEach(p => { if (p.stocks > 0) { drawStick(p); drawHandFx(p); } });` add `if (debugHitboxes) drawHurtboxes();`. In the keydown handler, before the `KeyP` line, add `if (e.code === 'KeyH' && !e.repeat) debugHitboxes = !debugHitboxes;`. Verified on a scratch copy: 6/6 part-A TODOs, 240/240.
- Done when (section 29a TODO lines): `footWorld(p)` equals `feetWorld(p)[0]`; standing capsule y1 = feet midpoint +-3, length 70-100 (measured 91.5), r 10-18; crouching lowers the top by 20+ (measured 32); `circleHitsCapsule` misses 10 units outside and hits at the head-top and body-side edges; KeyH toggles false -> true -> false; render with the overlay on, one player rolling and one attacking, doesn't throw.

## Backlog (not this pass, in priority order)
1. Hitbox rewrite part B: `attacks[t].hitboxes` for all 17 attacks, `activeHitboxes(p)`, `hitTest` = any active circle hits `hurtCapsule(b)`; the overlay also draws hitboxes red. Must keep every reach, KO, haymaker-vs-crouch, slide and uppercut check (section 29 "Part B" TODO lines).
2. Local 2-player: second human on keyboard (arrows + numpad) or a second gamepad; the CPU becomes optional.
3. Second stage: Final Destination-style (no platforms) with a stage pick on the title screen. Blast zones and camera per stage.
4. Unique movesets: at least 2 different specials and 1 different smash per fighter.
5. Ledge rules from Melee: hang limit, slower getup options above 100%, ledge-hog test.
6. Wall/ceiling techs and wall jumps on the main stage sides.
7. Music: a short synthesized loop per stage, separate volume from SFX.
8. Gamepad menu navigation (stick/D-pad + A on the title-screen options and the pause menu) and key/button remapping.
9. Split `index.html` into modules **only** together with a harness update by the reviewer in the same cycle.

## Rules for the implementer
- Read DEV_RULES.md first, especially rule zero: change index.html only with local `git commit` + `git push`, never a GitHub file API. Targeted edits only, never rewrite whole files.
- Run `bash tools/check.sh` before every commit and `bash tools/check.sh --after-push` after every push; if it fails, commit nothing.
- One commit per item, only when complete; the message must describe the actual diff. Do the items in order: item 1 is a blocker.
- An item is complete when its TODO lines in `node tests/sim.js | grep TODO` say TODO-PASS. Quote that output in your CHANGELOG entry.
- Don't edit tests/, tools/, REVIEW.md, GDD.md or DEV_RULES.md. Prepend to CHANGELOG.md, never rewrite it; put your entry directly under the `# Stick Melee Changelog` title line, starting with `## <ISO time> [IMPLEMENT] <sha> <title>`.
