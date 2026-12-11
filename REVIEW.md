# Stick Melee Review
Reviewed commit: 85aac0c   Review time: 2026-12-11T10:32:07-06:00   Run: verify
Last spec run: a1d5b66
Health: OK (index.html 3166 lines, unchanged count: M1-DEF-01c 73a265f 2 lines via apply-edits; script parses; `REVIEWER=1 bash tools/check.sh` OK at 85aac0c)
Tests: 723/723 (node tests/sim.js; M1-DEF-01c 1 TODO promoted in section 194); TODO 0/7 (open items: M1-CPU-05 0/4, M1-TECH-06 0/3)
Roadmap: M0 48/49, M1 91/128, M2 0/66, M3 0/63, M4 0/34, M5 1/17, P 0/10 (STATE.md 90 + M1-DEF-01 DONE with 01c)
DEV_RULES violations since last review (f9f09b9): none. Commits: efa75e1 (edits/M1-CPU-05.md), 37be2f0 (edits/M1-CPU-05.md, edits/M1-DEF-01c.md, proposals/M1-ATK-10-2.md), 73a265f + apply/state commits; no "Other commits". Needs spec run: proposals/M1-ATK-10-2.md waits for review (CI OK); Backlog has 0 [READY] items.

## Previous items
| Item | Status | Evidence |
| --- | --- | --- |
| M1-DEF-01a | VERIFIED c30ebe9 | Diff = the 5 spec blocks exactly (KEYMAP_1P `lightShield: ['Semicolon']`, sampleP1Input `shield` / `shieldPress`, SHIELD_LIGHT_PRESS + shieldLight + shieldRadius, simStep drain x (1 - 0.94 L), drawStick size); no test-only code. Measured: Semicolon shields at press 0.3, drain 0.0168, radius 68 vs hard 42; hard / both keys 0.28. Section 192 TODOs -> check(); pass-order line dropped; ROADMAP M1-DEF-01 stays ASSIGNED (01b, 01c open). |
| M1-DEF-01b | VERIFIED c8e355b | Diff = the 5 spec blocks exactly (powershield gated on `shieldLight(victim) === 0`; shield dmg x (SHIELD_DMG_MULT + 0.2 L); shieldstun floor((dmg (1 + 2.18 L) + 4.45) / 2.235); defender (0.284 + 0.607 L) dmg + 1.26 capped 10.5; attacker 0.368 (1 - L) dmg + 0.105); no test-only code. Measured 10% light: 9 HP, 16 f, -10.17 / 0.105, no light powershield; hard guard 7 / 6 / -4.10 / 3.785 and hard powershield unchanged. Section 193 TODOs -> check(); pass-order line dropped; ROADMAP M1-DEF-01 stays ASSIGNED (01c open). |
| M1-ATK-06 | VERIFIED 4bea8b1 | Diff = the 1 spec line (stepAction `if (!g)`: bthrow flips `p.facing` when `a.t >= a.dur`); no test-only code. Measured: bthrow end facing -1, facing right during frames 1-20, victim kbVx -8; fthrow guard facing 1, kbVx 7.3. Section 188 TODO -> check(); ROADMAP DONE 4bea8b1. |
| M1-DEF-01c | VERIFIED 73a265f | Diff = the 2 spec blocks exactly (`'lightShield'` after `'shield'` in BIND_ACTIONS; `<button id="c-lightShield">` after c-shield); no test-only code. Section 194 passes (KeyO binding shields at press 0.3, Semicolon no longer, label "lightShield: KeyO"); TODO -> check(); pass-order line dropped; ROADMAP M1-DEF-01 DONE 73a265f. |
| M1-CPU-05 | REJECTED twice (reviewer side, fixed) | Both edit files (161911, 162027) copy the 3 spec blocks correctly; rejected because section 124 (M1-CPU-03) compared `di` of levels 2/5/8 with the old CPU_LEVELS booleans (0 !== false). Test fixed at 85aac0c: `di` dropped from the old-rows comparison, monotone check now `+r.di >= +rows[i - 1].di`. Trial-applied 162027 on 85aac0c: 723/723, all 4 section 189 TODOs pass (58 deg x10, level 6 0.45, combo 28.4 deg, KO 145 vs 100). Resubmit the same edit unchanged. |
| Draft `M1-TECH-06-2` (Harper) | -> item 3, proposals/done/ | Gap measured first (section 195): C-stick down + shield on KB 100 / 30 deg flies ~180 units. Draft's onLand change replaced by one applyASDI branch (in-place tech, angle < 45 estimate, no KB cap); GDD deviations row added. |
| Drafts `M1-ATK-10`, `M1-DEF-02` | CI-rejected (anchor 0 hits: lost indentation / non-existent line) | Re-listed for Harper with the open design points (Next for Harper 1-2). |
| M1-EDGE-05 | DONE a1d5b66 (emerged) | Charge held through a 30-update pause keeps its counter and fires on release; a release during the pause fires on the first update after resume (section 196 check()). |
| Seams / play-test | OK | Diff 9c7ab8b..a1d5b66 = DEF-01a only. `shieldLight` reads `p.input.shieldPress`: CPU input (`cpuBlankInput`) and 2P keymaps have none -> treated as hard (1), measured via the hard guard. Pass-level: item 1 (applyHit shield block) vs item 3 (applyASDI): a shielding victim takes no knockback, so the amsah branch never sees a blocked hit; item 3's `effects.push` / `emit` follow onLand's existing tech pattern (sim-side effects list, unchanged architecture). Item 5 (cpuThink DI stick) vs item 3: a survival-DI stick with stickY >= 0.6 on a grounded CPU is also ASDI down, so a CPU whose techT > 0 can amsah-tech: acceptable (Melee allows it), no shared line. Fuzz, RDAD-2, R634-3 pass. |

## Changes for the next implementation pass (do in order)
Lanes: Benjamin = M1-CPU-05 (resubmit the 162027 edit unchanged: section 124 test fixed); Lucas = M1-TECH-06 (DEF-01c DONE 73a265f); Harper = drafting (see "Next for Harper to draft"). Items with `After: none` may be drafted in parallel; Grok (coordinator) creates every edits/ and proposals/ file, one at a time, Harper's draft first (owner decision 30a).
Base: a1d5b66 (index.html = 9c7ab8b plus M1-DEF-01a c30ebe9). Global rules for every item: G1 (every `check()`, `tools/check.sh`, the GDD tuning targets incl. the KO table section 19 and section 51, the fuzz invariants RDAD-2 / R634-3), G2 (all fuzzes). The frame-data golden file (section 75) must not change.
How to write the SEARCH texts: every SEARCH text below is quoted exactly from index.html at a1d5b66 and occurs there once (checked with `grep -cF`). Copy it from this file or the named chunk, keep the leading spaces exactly (count them), never shorten it. Edit sites: item 1 = applyHit's shield block; item 2 = BIND_ACTIONS, the controls-screen buttons; item 3 = `function applyASDI(p) {` and applyASDI's last line; item 4 = stepAction's `if (!g)` line; item 5 = CPU_LEVELS10 push, `function cpuLv`, cpuThink's DI block. No two items share a line.
Items M1-ATK-09b, M1-DEF-01a, M1-ATK-07, M1-DEF-01b (item 1) and M1-ATK-06 (item 4) are DONE (verified): do not resubmit them.

### 1. M1-DEF-01b: light shield on hit (ROADMAP M1-DEF-01, part b)
- Lane: Lucas | After: none (M1-DEF-01a DONE c30ebe9: `shieldLight` exists; edit sites = applyHit's shield block only, no other item of this pass touches it)
- Why: section 193 at 9c7ab8b: a blocked 10% hit costs 7 shield HP, 6 frames of shieldstun, pushes the defender 4.10 and the attacker 3.785 whatever the press, and a light shield powershields. Melee (same sources, L as in item 2): shield damage x (0.7 + 0.2 L); shieldstun (dmg x (0.45 + 0.975 L) + 2) x 200 / 201; defender pushback dmg x (0.09 + 0.195 L) + 0.4; attacker dmg x 0.07 (1 - L) + 0.02; only a digital press powershields. In our units (today's hard formulas times the same factors) a blocked 10% hit on the lightest shield: 9 HP, 16 frames, defender 10.17, attacker 0.105.
- Change (5 blocks, all `view/index-05.txt`, applyHit's shield block):
  1. SEARCH `    const powershield = victim.shieldAge >= 1 && victim.shieldAge <= POWERSHIELD_FRAMES;` -> `    const powershield = shieldLight(victim) === 0 && victim.shieldAge >= 1 && victim.shieldAge <= POWERSHIELD_FRAMES;   // M1-DEF-01b: only a hard (digital) press powershields`
  2. SEARCH `    else victim.shieldHP -= dmg * SHIELD_DMG_MULT;   // Melee: blocked hits damage the shield, not your %` -> the same line with `dmg * SHIELD_DMG_MULT` replaced by `dmg * (SHIELD_DMG_MULT + 0.2 * shieldLight(victim))`.
  3. SEARCH `    const shieldStun = Math.floor((dmg + 4.45) / 2.235);` -> `    const shieldStun = Math.floor((dmg * (1 + 2.18 * shieldLight(victim)) + 4.45) / 2.235);   // M1-DEF-01b: light shields take more shieldstun`
  4. SEARCH `    victim.vx += dir * Math.min(10.5, 0.284 * dmg + 1.26);` -> `    victim.vx += dir * Math.min(10.5, (0.284 + 0.607 * shieldLight(victim)) * dmg + 1.26);`
  5. SEARCH `    if (attacker.onGround) attacker.vx -= dir * (0.368 * dmg + 0.105);` -> `    if (attacker.onGround) attacker.vx -= dir * (0.368 * (1 - shieldLight(victim)) * dmg + 0.105);`
- Pitfall: (a) at L = 0 every formula must give exactly today's numbers (the guard checks 7 / 6 / 4.10 / 3.785 and the hard powershield); (b) read the press from the VICTIM (`shieldLight(victim)`), never the attacker; (c) keep `Math.floor` and the 10.5 cap where they are.
- Done when: section 193's three `M1-DEF-01b:` TODO lines pass (9 HP + 16 frames; 10.17 / 0.105; no light powershield); both `M1-DEF-01b (guard)` checks and section 66 keep passing; the shieldstun tables of earlier sections unchanged. G1, G2.

### 2. M1-DEF-01c: the light shield key is remappable (ROADMAP M1-DEF-01, part c)
- Lane: Lucas | After: none (M1-DEF-01a DONE; edit sites BIND_ACTIONS (`view/index-05.txt`) and the controls-screen HTML (`view/index-01.txt`), no other item of this pass touches them)
- Why: section 194 at 9c7ab8b: the Controls screen binds only the actions in `BIND_ACTIONS`, one `<button id="c-<action>">` each; since M1-DEF-01a the light key exists only as KEYMAP_1P's default (measured at a1d5b66: label "", no button, KeyO does not shield).
- Change (2 blocks): (1) `view/index-05.txt`. SEARCH `const BIND_ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'shield', 'grab', 'cUp', 'cLeft', 'cRight', 'cDown', 'mod'];` -> the same line with `'lightShield', ` inserted right after `'shield', `. (2) HTML (`view/index-01.txt`, the controls screen). SEARCH `    <button id="c-special"></button><button id="c-shield"></button><button id="c-grab"></button>` -> the same line with `<button id="c-lightShield"></button>` inserted right after `<button id="c-shield"></button>`.
- Pitfall: nothing else: activeKeymap, bindingConflicts, refreshControls, sanitizeSettings and the tap handlers all loop over `BIND_ACTIONS` already; the 2P sets simply show `lightShield: -`.
- Done when: section 194 `M1-DEF-01c: with the 1P binding lightShield = KeyO ...` passes. G1, G2.

### 3. M1-TECH-06: amsah tech (ROADMAP M1-TECH-06)
- Lane: Lucas | After: none (edit sites: the line `function applyASDI(p) {` and applyASDI's last line, `view/index-05.txt`; checked with grep: no other item of this pass touches applyASDI)
- Why: section 195 at a1d5b66: a standing victim hit with KB 100 at 30 deg (12%, hitlag 7) who holds C-stick down (ASDI down) and presses shield during hitlag flies ~180 units (kbVx -10.75, kbVy -7.76) and only techs when it lands; applyASDI grounds a hit only when `p.lastKB < 80`. Melee "amsah tech" (SmashWiki "Tech" / "ASDI"; dignitas.gg "The Amsah Tech"): ASDI down + a tech input on a low-angle hit techs on the spot, at any knockback; it does not work on upward hits. Threshold 45 deg of the DI'd launch (estimate, GDD deviations row "Amsah tech").
- Change (2 blocks, both `view/index-05.txt`):
  1. SEARCH `function applyASDI(p) {` -> REPLACE with the new line `const AMSAH_MAX_ANGLE = 45;   // M1-TECH-06: amsah tech works below this launch angle (deg, estimate)` followed by the original line `function applyASDI(p) {`.
  2. SEARCH `  if (p.onGround && uy >= 0.6 && p.lastKB < 80 && p.kbVy < 0) p.kbVy = 0;` -> REPLACE with that line unchanged, then these lines:
     ```
       if (p.onGround && uy >= 0.6 && p.tumble && p.techT > 0 && Math.atan2(-p.kbVy, Math.abs(p.kbVx)) * 180 / Math.PI < AMSAH_MAX_ANGLE) {   // M1-TECH-06: amsah tech
         p.kbVx = 0; p.kbVy = 0; p.vx = 0; p.vy = 0; p.tumble = false; p.hitstun = 0; p.techT = 0;
         const dir = Math.sign((p.input && p.input.move) || 0);
         if (dir) startAction(p, 'techroll', { dir }); else startAction(p, 'tech');
         emit('sfx', 'tech');
         effects.push({ kind: 'ring', x: p.x, y: p.y + 30, t: 0, dur: 10, color: '#fff', r: 12 });
       }
     ```
- Pitfall: (a) put it in applyASDI, NOT in onLand: the victim must never leave the ground (onLand only runs after a flight); applyASDI runs on the last hitlag update, after applyDI, so `kbVx` / `kbVy` are already the DI'd launch; (b) screen y points down: an upward launch has `kbVy < 0`, so the angle is `atan2(-kbVy, |kbVx|)` (30 deg launch = +30); (c) keep the existing `lastKB < 80` line unchanged above the new block (non-tumble hits); (d) `p.techT` is set by the shield press in controlPlayer, which already runs during hitlag: do not add a new input.
- Done when: section 195's three `M1-TECH-06:` TODO lines pass (C-stick down + shield, stick down + shield, KB 140: tech the update after hitlag, grounded, within 10 units); its three `M1-TECH-06 (guard)` checks (no ASDI, no tech input, 60-deg launch: still launched) and section 182 (crouch cancel) keep passing. G1, G2; G4/G3: no new input (tech = shield, ASDI = stick / C-stick, both have pad and touch paths).

### 4. M1-ATK-06: back throw turns the thrower (ROADMAP M1-ATK-06)
- Lane: Benjamin | After: none (M1-ATK-07 is DONE a3b4da0; edit site = one line in stepAction, no other item of this pass touches it). Benjamin: this 1-block item has waited 3 implementer runs with no edit file: submit it first this run.
- Why: section 188 at 14ea395: after a bthrow (thrower facing right) the victim flies left (kbVx -8) but the thrower still faces right when the throw ends. ROADMAP M1-ATK-06: bthrow turns the thrower (estimate, GDD deviations). Grab-reversal is dropped from this item (no Melee rule found; it depends on each fighter's grab box, M2 kits).
- Change (1 block): `view/index-07.txt` (stepAction, case `'hold': case 'pummel': case 'throw'`). SEARCH `      if (!g) { if (a.type !== 'throw') p.action = null; break; }` -> REPLACE `      if (!g) { if (a.type !== 'throw') p.action = null; else if (a.kind === 'bthrow' && a.t >= a.dur) p.facing = -p.facing; break; }   // M1-ATK-06: a bthrow turns the thrower when the throw action ends (estimate)`
- Pitfall: (a) flip once, on the throw action's last update (`a.t >= a.dur`; after release `grabInfo` is null, so the throw's remaining updates run through this `if (!g)` line), NOT at the release line: the rest of the bthrow would be drawn mirrored and `applyHit` must still see the old facing; (b) fthrow / uthrow / dthrow keep their facing.
- Done when: section 188 `M1-ATK-06: a bthrow ... the thrower faces left once the throw action ends (and right during frames 1-20)` passes; the check() fthrow guard keeps passing; throw frame data (section 75 golden) unchanged. G1, G2.

### 5. M1-CPU-05: CPU DI by level (ROADMAP M1-CPU-05)
- Lane: Benjamin | After: M1-ATK-06 (chain order only). M1-CPU-02 (DONE 27d0454) changed the `const delayed` / `const view` lines just above the DI block; the new DI block reads no `view`, and no Lucas item touches cpuThink.
- Why: section 189 at 14ea395: `cpuLv().di` is true only at level >= 7 and the stick goes to (away from the target, -0.7), almost parallel to a 40-degree launch: fsmash at 100% leaves a level-10 CPU at 38.4 deg (applyDI rotates by 18 x cross(launch, stick)), so the "DI" lowers the KO % (95 vs 100 without DI). Level 6 never DIs. Measured with the launch turned +18 deg at the end of hitlag (what survival DI does): the fsmash KO % of section 19 goes from 100 to 145.
- Change (3 blocks):
  1. `view/index-08.txt` (CPU_LEVELS10). SEARCH `    recoverFail: lerp(aLo.recoverFail, aHi.recoverFail), di: n >= 7, reactFrames` -> REPLACE `    recoverFail: lerp(aLo.recoverFail, aHi.recoverFail), di: Math.round(Math.max(0, (n - 3) / 7) * 1000) / 1000, reactFrames   // M1-CPU-05: di = DI chance per hit (0 at 1-3, 1 at 10)`
  2. Same chunk. SEARCH `function cpuLv() { return CPU_LEVELS10[cpuLevelNum() - 1]; }` -> REPLACE that line unchanged plus `const COMBO_DI_KB = 100;   // M1-CPU-05: level >= 8 CPUs combo-DI hits weaker than this KB (estimate)`
  3. `view/index-09.txt` (cpuThink). SEARCH the 4 lines from `  if (!dummy && cpuEnabled && cpuLv().di && c.hitstun > 0) {` to its closing `  }` (the lines with `const away = ...` and `cpuStick(inp, away, -0.7);` in between) -> REPLACE with the new DI block:
     - one decision per hit, kept in `M.diMode`: `if (!c.diPending) M.diMode = null; else if (!dummy && cpuEnabled && M.diMode == null) M.diMode = Math.random() < cpuLv().di ? (cpuLevelNum() >= 8 && c.lastKB < COMBO_DI_KB ? 'combo' : 'survival') : 'none';` (`c.diPending` is true from the hit until applyDI reads the stick on the last hitlag update; `c.lastKB` is the hit's KB)
     - then, only `if (!dummy && cpuEnabled && (M.diMode === 'survival' || M.diMode === 'combo'))`: with `const sp = Math.hypot(c.kbVx, c.kbVy) || 1, ux = c.kbVx / sp, uy = c.kbVy / sp;` (launch direction, screen y down):
       combo: `cpuStick(inp, Math.sign(c.kbVx) || 1, 0);` (straight away along the launch's horizontal direction)
       survival: `const toC = stage.x + stage.w / 2 > c.x ? 1 : -1; let px = -uy, py = ux; if (Math.sign(px) !== toC) { px = uy; py = -ux; } cpuStick(inp, px, py);` (perpendicular to the launch, toward the stage centre)
- Pitfall: (a) roll the dice once per hit (the `M.diMode` latch), not every update: a per-update roll gives ~100% DI at level 4; (b) use the CPU's own launch vector `c.kbVx` / `c.kbVy` and the stage centre, not `view` or `t` (the DI direction needs no reaction delay: it is the CPU's own hit); (c) keep `!dummy && cpuEnabled` (training dummies and tests with the CPU switched off must not DI: section 19's KO table hits a CPU that is off during hitlag); (d) the stick is screen-y-down: `py` negative = up.
- Done when: section 189: `level 10 ... survival DI every time (58 deg)`, `level 6 ... survival DI in 25-65%`, `level 10 ... at 20% (KB 93 < 100): combo DI (28.4 deg)` and `fsmash ... KOs a level-10 CPU that DIs at >= 10 points more than the no-DI KO %` pass; the check() level-1 guard keeps passing; section 19 KO table unchanged; section 124 CPU-level checks (monotone rows: `di` is now a number) and the CPU fuzz pass. G1, G2.
- Verify run 85aac0c: rejected twice (161911, 162027) only because section 124 compared the boolean `di`; test fixed, the edit as written passes. Resubmit unchanged.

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
**[READY] count: 0** (spec run a1d5b66: the [READY] item went into Lucas's lane; Lucas 3 + Benjamin 2 open items are this pass's ~4 hours)
88. M1-EDGE-05: DONE a1d5b66 (emerged; section 196 check()).
87. M1-DEF-01c: item 2 of this pass (spec run a1d5b66).
85. M1-ATK-02: DONE 71c262d (parts a-c; rapid-jab finisher left for M2 fighter kits).
86. M1-DEF-06 part c: item 2 of this pass (spec run ec8cd9a). Was: Melee lying time (lie until an input; auto getup after a maximum) together with a CPU knockdown choice in cpuThink's action branch (today the CPU gives no input in knockdown, so a longer lying time would leave it down: both must land in one item).
84. CPU platform play (after item 1): the CPU never jumps UP to a platform target either (its jump dice need `ad > 70` and aim at nothing); candidate for M1-CPU-07 / the reaction-time draft.
81. Golden frame data (section 75): regenerated at spec run 523e338, FRAMEDATA_EXPECTED emptied.

## Next for Harper to draft (in order)
Harper's last two drafts were CI-rejected for anchors: M1-DEF-02 lost leading spaces (since [MANUAL] 0d709f9 CI repairs that), M1-ATK-10 quoted a line that does not exist: copy each anchor line from the view/ chunk.
1. M1-DEF-02 shield tilting and shield pokes (re-draft; M1-DEF-01a landed, 01b is item 1). Settle in the draft: (a) the sim bubble centre (drawStick draws it at `p.y - 18 + leg.drop`, but `leg.drop` is presentation: use a sim-only centre) and its tilt offset (ROADMAP: stick x 0.4 x (max radius - current radius), estimate); (b) keyboard: a held direction in shield rolls / spot-dodges / jumps today, so say which input tilts (analog stick below the roll threshold; keyboard maybe none); (c) where the hitbox-vs-bubble test goes: simStep's hit loop (`const ci = hitCircle(p, op, p.attackType);`, view/index-09.txt) before applyHit, which today blocks every hit on a shielding victim (`if (victim.shielding || victim.shieldStun > 0) {`).
2. M1-ATK-10 trades (re-draft; M1-ATK-09b is DONE). Read the M1-EDGE-12 finding in ROADMAP; say how the frame-data golden (section 75) and the KO table (section 19) stay unchanged or which values move.
3. M1-HIT-05 hitbox angle flipping (Backlog 73 lists what applyHit does today).
4. M1-CPU-03 CPU levels: the monotone damage-per-minute done-when (read its ROADMAP status for what is done).
5. M1-ENG-02 part 2: one state family (movement) authoritative in `p.state` (read its ROADMAP status).
(Reviewer-side, not for Harper: M1-DEF-04 part b, the out-of-shield table as tests, Backlog 82.)

## Rules for the implementer
- Read edits/README.md, proposals/README.md and DEV_RULES.md ("Mobile path", "Lanes", "Draft specs") first. Read index.html through view/MAP.md and its chunks. Change index.html only by creating edits/<ID>.md files on main; never write an existing file.
- Every lane delivers every run (owner decision 30): first one new Harper draft in proposals/, then Benjamin's and Lucas's open items (edit file or SKIPPED note); a lane with no open item drafts a different spec in proposals/ instead.
- One edit file per item, dependent items only after the item they depend on; Grok creates the files one at a time. Never implement a draft from proposals/: only items assigned above.
- Don't edit tests/, tools/, REVIEW.md, GDD.md, DEV_RULES.md, ROADMAP.md, CHANGELOG.md, STATE.md, view/ or .github/. Never add code only so a test reads a value; if a test looks wrong, say so in a CHANGELOG bullet of the edit file.
