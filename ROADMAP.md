# Stick Melee: Roadmap to 1.0 and beyond

Owner-approved 2026-12-04 (grilling session, see the CHANGELOG `[MANUAL]` entry of the same date). This file is the long-term to-do list. It is written for the automation agents, not for human reading.

- **Owner:** the reviewer. The implementer never edits this file.
- **Flow:** each review pulls the next 3 to 5 unblocked items, in order, into `REVIEW.md` "Changes for the next implementation pass". It expands each item into an implementer spec: code anchors, exact names and "Done when" `todo()` tests in `tests/sim.js`. When an item is VERIFIED, the reviewer changes its status line here to `DONE <sha>` and moves on. The `REVIEW.md` Backlog shows only the next few items from this file.
- **Edits:** the reviewer may split, merge, reorder within a milestone, refine numbers, or add items it discovers. It must never delete an item silently: an item that is no longer wanted becomes `DROPPED <reason>`. Owner decisions recorded in "Owner decisions" below may only be changed by the owner.
- **Ordering:** milestones are done in order (M0 → M5), but an item may start early if all its `deps` are DONE and it does not conflict with the current milestone. Within a milestone, items are listed in dependency order; pick the first unblocked `TODO` item.

## Owner decisions (2026-12-04, binding)
1. **Melee fidelity:** everything competitive Melee (NTSC 1.02) relies on is in, including mechanics that came from engine quirks (wavedash, waveland, ledge-dash, shine-style jump-cancellable specials, moonwalk, ASDI, stale moves, clank/rebound, shield stun, powershield). Pure glitches (freeze glitches, Black Hole, stale-move overflow bugs) are out. Mechanics from later Smash games (rage, directional air-dodge-as-recovery, Ultimate perfect shield, Brawl tripping, 3-frame buffers, ledge trumping) are out.
2. **Architecture:** single `index.html`, no build step, no asset files, until milestone item `M2-ENG-01` (module split). That item must land before the roster exceeds 6 fighters and before any online work. The module split ships together with a harness update by the reviewer in the same cycle.
3. **Roster:** 16 fighters total. Stick, Brick and Zip exist. The 13 new ones: Volt, Blade, Hook, Puff, Twins, Shade, Ogre, Slick, Lancer, Golem, Mimic, and the secret unlocks Echo and Glitch. Weapons are allowed (sword, staff, chain, thrown blades). No guns or hitscan.
4. **Stages:** the 6 Melee tournament layouts under original names, plus 4 hazard stages (hazards toggleable). Rename "Battlefield" and "Final Destination" in everything players see.
5. **Players:** up to 4 per match, any mix of human and CPU, free-for-all or teams, with a dynamic zoom camera. A phone hosts at most 1 touch player, plus pads.
6. **Online:** rollback netcode over WebRTC. A deterministic-sim milestone comes first. Signaling runs on an owner-hosted Cloudflare Worker, with manual code exchange as the fallback. Ranked matchmaking comes after 1.0.
7. **Phone:** full control set on touch: separate Z, a C-stick swipe zone, a layout editor (move, resize, opacity), vibration, and a pad attached to the phone. Every new mechanic must be doable with touch input (see the global done-when rules).
8. **Unlocks:** cosmetics and the 2 secret fighters unlock through play, and an "Unlock all" toggle exists. All tournament stages and the 14 non-secret fighters are available from the start.
9. **CPU:** levels 1-9 like Melee, plus a level 10 "Pro" that plays like a skilled human. The current Easy, Normal and Hard map to 2, 5 and 8.
10. **Items:** about 16 original stick-themed items covering Melee's item categories, toggleable per item with a frequency setting, and Off in the Competitive preset.
11. **Single-player:** Classic (ending in an original boss), Target Test per fighter, Home-Run Contest, Multi-Man (10, 100, 3-minute, 15-minute, Endless, Cruel) and about 30 Event Matches. No Adventure mode.
12. **Release:** free, no monetization, no analytics. Crash reports are opt-in and stored on the device only. 1.0 ships as an installable PWA plus itch.io, with the trademark renames done. Steam (Electron or Tauri), the iOS and Android stores (Capacitor) and translations come after 1.0.
13. **Performance floor:** 60 fps with 4 players, items and effects on a Snapdragon 665-class Android phone in Chrome and an iPhone 11 in Safari. A low-quality setting exists.
14. **Accessibility:** colorblind-safe colors plus shape markers, a reduced-flashing mode, a text-size setting, full button remapping.
15. **Defaults the owner accepted:** 6 color alts per fighter. Saves in `localStorage`, with export/import to a file. Rule presets "Competitive" (4 stocks, 8:00, legal stages, items off, pause off) and "Casual".

## Owner decisions (2026-12-05, binding; recorded by the owner session)
16. **Melee-accurate by default.** Where the game differs from Melee and no owner decision says otherwise, the Melee behaviour wins. This replaces the GDD's "low time-to-kill" pillar: KO percents move to Melee-like values and the GDD tuning targets are re-derived by measurement (item M0-HIT-09).
17. **KO scale = full Melee:** Melee launch speed and decay (scaled 5.26 ours per Melee unit), Melee blast zones per stage (Appendix B, same scale), Melee air friction (only without sideways input or in hitstun). One bundled item: M0-HIT-09.
18. **Smash charge:** up to 60 frames like Melee (was 40), x1.367 at full, auto-release at the end.
19. **Melee angle 361** for jab, forward tilt and neutral air (so they combo like Melee's).
20. **Stocks:** 4 (Melee) as the default for versus play, not only in the Competitive preset.
21. **Respawn:** Melee respawn platform, 120 frames of invincibility after leaving (M1-HIT-08, after M1-HIT-06).
22. **Wall jump per fighter** like Melee (only some characters): Stick and Zip can wall-jump, Brick can't. A tumbling CPU may wall-jump (Melee allows acting out of tumble); bundled into M0-HIT-09 because it moves the KO-order measurement.
23. **Later decisions:** the M4/M5 owner questions ("Owner decisions still needed" 1-5, 9, 10) stay open until those milestones; nothing before M4 waits on them. M0 browser items (M0-INPUT-01, M0-UI-01) wait for a session with package installs allowed (Playwright).

## 1.0 definition
1.0 = M0 + M1 + M2 + M3 + M4 all DONE or explicitly DROPPED by the owner. M5 is post-1.0.

## Item schema
```
### <ID> <title>
status: TODO | ASSIGNED <review sha> | DONE <sha> | DROPPED <reason> | BLOCKED <on what>
area: <tag>   deps: <IDs or ->   size: S | M | L | XL (rough guide only, not a limit; split XL items when assigning)
why: <the gap, with the Melee reference or the measured current behaviour>
spec: <behaviour with numbers. Names are suggestions unless marked (exact)>
done when: <measurable checks the reviewer turns into todo() tests>
phone: <how it is done on touch, when it has an input>
```
Area tags: `audit` `move` `atk` `def` `hit` `grab` `ledge` `tech` `cpu` `input` `touch` `pad` `ui` `hud` `menu` `mode` `rules` `stage` `fighter` `item` `art` `vfx` `audio` `save` `replay` `stats` `a11y` `perf` `eng` `test` `net` `release` `legal` `docs`.

Sizes: S is less than an hour of implementer time. M fills most of one pass. L is one full pass. XL is more than one pass and is split by the reviewer when assigned. The owner said sizes are not hard limits.

## Global done-when rules (apply to every item, the reviewer adds them to each spec)
- G1 **No regression:** every `check()` passes, `tools/check.sh` passes, all GDD tuning targets hold.
- G2 **Fuzz:** the 5000-frame fuzz, the training fuzz, the gamepad fuzz and the 2P fuzz show no crash and no NaN. Once 4 players exist (M3-ENG-01), a 4-player fuzz is added and applies too.
- G3 **Phone:** every new player-facing input has a touch path that works at 844x390 and 667x375 in `tools/browser-check.js`. Every new menu or screen fits both sizes with no element outside the viewport.
- G4 **Pad:** every new input has a gamepad path in both pad layouts, and every new menu is navigable with stick or D-pad plus A/B.
- G5 **Readability (pillar 3):** every new state or move has a distinct pose. The reviewer's pose test (from M0-TEST-02) shows no two states sharing an identical joint set unless listed as intentional.
- G6 **Determinism (from M4-DET-05 on):** no new `Math.random`, `Date.now`, `performance.now` or unordered iteration in the sim path. The determinism check (`M4-DET-06`) passes.
- G7 **Perf (from M1-PERF-01 on):** the perf harness frame-time budget holds (sim ≤ 2 ms, render ≤ 8 ms per frame at 4 players on the reference throttle).
- G8 **Settings:** every new setting persists in `settings`, survives a reload, has a sane default, and is listed in the settings export (M3-SAVE-02 once that exists).
- G9 **Docs:** a finished item that changes the design updates the GDD "Systems" list and tuning targets in the same review. README player-facing text is updated by the implementer in the item's commit (README is not reviewer-owned).

## Reference values (Melee NTSC 1.02; the reviewer verifies any value marked [verify] against a frame-data source before writing a test)
- Frame rate 60. Knockback: `((((p/10 + p*d/20) * 200/(w+100) * 1.4) + 18) * kbg/100) + bkb`, where p = percent **after** the hit's damage and d = (staled) damage.
- Hitstun = `floor(kb * 0.4)`. Tumble when kb > 80 (hitstun ≥ 32). Launch speed = kb * 0.03, decaying 0.051 per frame along the launch vector.
- Hitlag (both players) = `floor(floor(floor(d/3 + 3) * e) * c)`, capped at 20 frames; e = 1.5 for electric and c = 0.666667 for a crouch-cancelling victim, both applied to the **victim only** (verified 2026-12-05 against SmashWiki "Hitlag"). Shielded hits use the same formula.
- Shieldstun = `floor((d + 4.45) / 2.235)` at a full shield press (verified 2026-12-05, SmashWiki "Shieldstun" and the Smashboards calculator thread; a lighter analog shield adds more). Shield 60 HP, regen 0.07/frame, drain 0.28/frame at full press.
- DI: up to 18° perpendicular. SDI: flick per hitlag frame. ASDI: 3 units on the last hitlag frame (C-stick has priority).
- Stale moves: a 9-move queue; each occurrence of the move at queue positions 1-9 removes 0.09, 0.08, ..., 0.01 of its damage. A move not in the queue gets ×1.05 (freshness bonus).
- Clank: a ground hitbox vs a ground hitbox with damage difference ≤ 9 cancels both attacks (rebound). Aerials never clank, and ground-vs-air hitboxes pass through each other ("transcendent" in practice).
- Respawn: on a platform, intangible until 120 frames after leaving it. The platform holds for about 5 s [verify].
- Ledge: grab invincibility depends on airtime [verify]. Melee has no ledge-trump. A player on the ledge blocks others' grabs (edge-hog).

---

# M0: Fidelity audit of what is already built
Every system the GDD lists as "implemented" is assumed incomplete until it is measured against Melee. Each audit item has two parts: **measure** the current behaviour with a harness test, and **fix** any difference unless the GDD records a deliberate deviation. A deliberate deviation must be written into the GDD "Deviations from Melee" section (created by M0-DOC-01) with its reason. The low time-to-kill pillar is the usual reason; it allows changes to knockback numbers only, not to mechanics.

### M0-DOC-01 GDD "Deviations from Melee" section
status: DONE [MANUAL] 2026-12-05 owner session (GDD "Deviations from Melee" table, 22 rows; later M0 items add/close rows)
area: docs   deps: -   size: S
why: The current deviations are scattered or undocumented: 3 stocks vs Melee's 4, shield regen 0.12 vs 0.07, respawn invincibility 90 vs 120, hitstop capped at 14, jab KB, a light/heavy button model instead of tilt/smash by stick speed. With no list, an audit cannot tell bugs from choices.
spec: Add a GDD section with a table (mechanic, Melee value, our value, reason, owner-approved yes/no). Fill it with every difference found by M0 items as they land. The light/heavy hold model (tap = light, hold 8 frames = heavy) is owner-approved, and smashes by stick speed are added on top by M1-INP-03. The low time-to-kill KB targets are owner-approved.
done when: the section exists. Every later M0 item either fixes its difference or adds a row.

### M0-TEST-01 Frame-data dump and golden table
status: DONE [MANUAL] 2026-12-05 owner session (tests section 75 + tests/framedata.json, 111 entries: 37 reachable move variants x 3 fighters incl. charged smashes, heavy aerials/specials, ground/air specials, landing lag normal + L-cancel; a 1-frame nair startup change fails with an 18-line readable diff; FRAMEDATA_EXPECTED for assigned changes, GDD process rule 9). Throws, autocancel and per-fighter actions join the table with M0-GRAB-03, M1-ATK-04 and M0-DEF-03.
area: test   deps: -   size: M
why: No single place shows each move's real frame data as executed (startup, active frames, IASA, landing lag, autocancel window). The `attacks` table is input data, while `atkData` and fighter overrides change it at runtime.
spec: A harness function `frameDataOf(fighter, move, heavy)` drives a player through the move and records: first active frame, last active frame, total frames until actionable, hitboxes per active frame (joint, offset, radius), damage, bkb, kbg, angle, landing lag (aerials, both L-cancelled and not) and autocancel windows (once M1-ATK-04 exists). Write the results to `tests/framedata.json`, committed by the reviewer as a golden file. A check fails when any value changes without the golden file being updated in the same review.
done when: the golden file covers every move × 3 fighters × light/heavy. Changing one startup value in a scratch copy makes the check fail with a readable diff.

### M0-TEST-02 Pose distinctness test (pillar 3)
status: DONE [MANUAL] 2026-12-05 owner session (tests section 76: 58 states, 11 joints, 3-unit rule; found falling = fastfall = helpless, fixed by M0-ART-01)
area: test   deps: -   size: M
why: Pillar 3 ("every state has a distinct pose") is not measured anywhere.
spec: For every state (each `ACTIONS` key, each attack type at its first active frame, idle, walk, dash, run, crouch, jumpsquat, rising, falling, fast-fall, helpless, tumble, ledge hang, shield, dizzy, grabbed, held), sample the joint positions the renderer draws (head, neck, hip, elbows, hands, knees, feet) relative to the hip and normalised by facing. Two states are "identical" if every joint is within 3 units. Keep an allow-list of intentional pairs (e.g. tech/walltech share a pose by spec).
done when: the test lists all pairs within 3 units. Every pair not on the allow-list is a TODO-FAIL until fixed. After M0 the allow-list is frozen except by review.

### M0-HIT-01 Damage is applied before knockback is computed
status: DONE 0d66a98 (already Melee order: `victim.hp += dmg` precedes `meleeKB`; locked by check in tests section 60)
area: hit   deps: -   size: S
why: In Melee the knockback formula uses the victim's percent after the hit's damage is added. Check the order in `applyHit` (the line that adds `dmg` to `victim.hp` versus the call to `meleeKB`).
spec: Measure KB for a 16-damage hit at 0%. Melee order gives p = 16. If our order uses p = 0, swap it, then re-tune the KO targets through kbg only, keeping the GDD tuning table's ranges.
done when: a test computes the expected KB from the formula with post-damage percent and matches `victim.lastKB` within 0.01. All GDD KO targets still pass.

### M0-HIT-02 Hitlag formula
status: DONE 1da3099 (base formula c3c204f; nested floors for electric/CC 1da3099; checks in tests section 62)
area: hit   deps: -   size: S
why: The code uses `min(14, floor(dmg/3)+3)` for the victim and `max(..., min(10, floor(dmg/3)+2))` for the attacker. Melee: both get `floor(d/3 + 3)`, capped at 20; ×1.5 for electric and ×0.666667 for crouch cancel apply to the victim only (verified 2026-12-05).
spec: One function `hitlagFrames(dmg, opts)` used for both players. Hits on a shield use the same formula. Add an `electric` hitbox flag (used later by Volt).
done when: a 30-damage hit gives 13 frames to both players. A 9-damage hit gives 6. An electric 9-damage hit gives the victim 9 and the attacker 6. A crouch-cancelled 9-damage hit gives the victim 4. A 60-damage hit gives 20 (cap). A blocked hit gives the formula value to both.

### M0-HIT-03 Launch speed decay and launch vector
status: DONE 0d66a98 (decay already linear along the vector, check in section 61; scale 5.26 ours per Melee unit and the KB_SPEED/KB_DECAY deviations are in the GDD table)
area: hit   deps: -   size: S
why: Melee launch speed is kb × 0.03 world units per frame in Melee units, decaying 0.051 per frame. Our world is 1600 wide versus Melee stage scales, so units differ. The audit must record our scale factor, then check that the decay is linear (not multiplicative) and runs along the vector.
spec: Measure `kbVx`/`kbVy` over 60 frames after a 100-KB hit at 45°. The decay must be a constant subtraction along the vector until zero, and gravity acts separately on `vy`. Write the conversion factor (our units per Melee unit) into the GDD.
done when: a test shows a linear decrease in |kb vector| per frame, with a constant step within 1%. The factor is in the GDD.

### M0-HIT-04 Hitstun and tumble thresholds
status: DONE e2483c7 (extra CC hitstun halving removed; checks in section 67; `kbVy = 0` for CC KB < 60 stays as the ASDI-down stand-in until M0-HIT-06)
area: hit   deps: M0-HIT-01   size: S
why: `hitstun = floor(kb * 0.4)` matches Melee, but the tumble threshold (kb > 80) and its interaction with crouch cancel (`cc && kb < 60` halves hitstun) must be checked against Melee. In Melee, crouch cancel multiplies KB by 2/3 before the threshold. It does not halve hitstun separately.
spec: Remove the separate halving if Melee has none. Hitstun follows from the reduced KB. The tumble flag is set iff the final kb > 80. Ground hits with kb < 80 that send the victim downward do not lift them (Melee "can't be launched downward when grounded"; it slides).
done when: tests at kb 79/81 show tumble false/true. A crouch-cancelled 90-KB hit gives kb 60, no tumble, hitstun 24.

### M0-HIT-05 DI correctness
status: DONE 862be91 (verified at review 4db19d1: section 70 promoted: CC 45 deg kb 40.3 with down held stays grounded (kbVy 0, 0 airborne frames), grounded 0 deg + stick up kbVy 0 / no rise, launch undeflected 45 deg right after applyHit; DI rotates the current vector on the last hitlag frame; launch / baseLaunch kept. Last-frame read 97daeb3)
area: hit   deps: -   size: S
why: The DI is "victim-only, up to 18 degrees". Melee DI uses the stick position on the **last frame of hitlag**, perpendicular component only, and an 18° maximum at full perpendicular deflection. It does not apply to hits that cause no tumble? [verify: Melee DI applies to all knockback.]
spec: Test a 45° launch with the stick held at 90° to the launch versus parallel. Perpendicular gives a ±18° change, parallel gives 0°, a half-perpendicular deflection scales by sin². Stick reading uses the hitlag's last frame, not the hit frame.
done when: a test with the stick changed during hitlag (wrong direction on frame 1, right direction on the last frame) gets the last-frame DI.

### M0-HIT-06 SDI and ASDI
status: DONE f18fa77 (SDI / ASDI f9d65d6; collision-checked via hitlagNudge f18fa77, section 140 promoted)
area: hit   deps: M0-HIT-02   size: M
why: SDI exists at 6 units per flick. Melee SDI is about 6 units [verify: 6 Melee units → convert with M0-HIT-03's factor] per qualifying stick input (a new direction past the deadzone). ASDI (an automatic 3 units in the held direction on the last hitlag frame, C-stick overriding the control stick) is missing.
spec: Add ASDI: on the last hitlag frame, move the victim 3 Melee units (converted) in the C-stick direction if the C-stick is out of deadzone, else in the control stick direction. ASDI down on the ground into a crouch-cancelled hit keeps the victim grounded (the "ASDI down" technique).
done when: tests show 3-unit ASDI with the control stick, C-stick priority over it, and ASDI down keeping a grounded victim on the ground for a 70-KB hit.
phone: the stick's position on the last hitlag frame is the ASDI input. There is no C-stick on touch until M1-TOUCH-03.

### M0-HIT-07 Sakurai angle and angle conventions
status: DONE fd0148e (grounded kb <= 32 -> 0, >= 32.1 -> 44, airborne 45; checks in section 71; no move converted yet)
area: hit   deps: -   size: S
why: Melee's 361 angle means 0° for grounded victims with kb ≤ 32 and 44° at kb ≥ 32.1 (linear in between), and 45° in the air (verified 2026-12-05, SmashWiki "Sakurai angle"). Several of our moves use 40-45°, which may stand in for it.
spec: Support `angle: 361` in `applyHit`. Document the angle conventions (relative to attacker facing, 0 = horizontal away, 90 = up, 270 = down). Convert jab, ftilt and nair to 361 if the GDD says they should combo like Melee's.
done when: a test shows a 361 hit on a grounded victim at low KB launching at 0°, and in the air at 44°.

### M0-HIT-07b Angle 361 on jab, ftilt and nair (owner decision 19)
status: DONE bbe9ae8 (verified at review 4000953: section 99 promoted)
area: hit   deps: M0-HIT-07   size: S
why: Owner 2026-12-05: these moves should combo like Melee's.
spec: `angle: 361` on attacks.jab / ftilt / nair.
done when: section 99 passes; golden file regenerated by the reviewer.

### M0-HIT-08 Meteor vs spike
status: DONE bace7a1 (GDD deviations row: dair and air dspecial at 270 are meteors by angle, no meteor cancel yet; check in section 64)
area: hit   deps: -   size: S
why: Melee: launch angles between 260° and 280° [verify] are meteor smashes, which can be meteor-cancelled with a jump or up-B after hitstun-based lockout (8 frames [verify]). Other downward angles are spikes, which cannot be cancelled. `dair` at 270 and `dspecial` at 270 exist with no meteor-cancel rule.
spec: Covered by the mechanic item M1-HIT-03. This audit only records which moves are meteors and confirms that, at HEAD, a jump during dair hitstun does nothing.
done when: a table in the GDD lists every downward-angle move as meteor or spike.

### M0-HIT-09 Melee KO scale: launch speed, decay, blast zones, air friction (owner decision 17)
status: DONE 6b591ff (verified at review 4000953: sections 51, 84, 101 promoted; KO table fsmash 100/110, charged 65, usmash 140, Brick fsmash 60, Zip usmash 100, weight order 55/65/70)
area: hit   deps: M0-HIT-03   size: L
why: Owner decision 2026-12-05: full Melee KO scale. Scratch measurement by the owner session (05:50) with Melee launch speed (KB x 0.03 x 5.26 = 0.158), decay (0.051 x 5.26 = 0.268), Melee blast zones (libmelee `stages.BLASTZONES`: Battlefield (-224, 224, 200, -108.8), Final Destination (-246, 246, 188, -140), x 5.26 around the stage centre / top) and Melee air friction: KOs come EARLIER, not later: fsmash 85/90% (bf/fd), charged 55%, usmash 95%, Brick fsmash 60%, Zip usmash 130%, and the weight order breaks (Zip 85 / Stick 85 / Brick 75). Our move knockback (kbg) was tuned for the old, slower launch speed. Check by hand: with Melee physics a horizontal hit needs about 186 KB to KO from the centre of Final Destination (SmashWiki "Knockback" table: 172.5 DI'd down .. 204.75 DI'd away); our fsmash (16 dmg, 30/120) reaches 186 at about 89%, a Mario-like fsmash (17 dmg, kbg ~100) at about 107%. So Melee-like KO percents need the move knockback retuned too; the current 90-110% fsmash target is already close to Melee. Scaling every kbg by 0.8 in the scratch copy gave fsmash 110/120%, usmash ~130%, but Brick still died first (100% vs Stick 110%): the KO-by-weight measurement (a recovering Hard CPU) is dominated by Brick's weaker recovery, not by weight.
spec: see M0-HIT-09a-09d.
done when: 09a-09d done.

### M0-HIT-09a Melee launch physics and blast zones (verified values)
status: DONE 6b591ff (verified at review 4000953: sections 51, 84, 101 promoted; KO table fsmash 100/110, charged 65, usmash 140, Brick fsmash 60, Zip usmash 100, weight order 55/65/70)
area: hit   deps: M0-HIT-03   size: M
spec: `MELEE_SCALE = 5.26`; `KB_SPEED = 0.03 * MELEE_SCALE`, `KB_DECAY = 0.051 * MELEE_SCALE`; per-stage `blast` from libmelee BLASTZONES (Battlefield -224/224/200/-108.8, FD -246/246/188/-140) converted around the main platform's centre and top, used by the KO check instead of the world-edge test. Camera unchanged (off-screen indicator later, M3-CAM).
done when: a physics-fidelity test: a 361 hit with KB 205 from FD centre on a weight-100 victim with no DI KOs, KB 170 doesn't (SmashWiki: ~186 needed with no DI).

### M0-HIT-09b Melee air friction and the stage lip
status: DONE 6b591ff (verified at review 4000953: sections 51, 84, 101 promoted; KO table fsmash 100/110, charged 65, usmash 140, Brick fsmash 60, Zip usmash 100, weight order 55/65/70)
area: move   deps: M0-HIT-09a   size: S
spec: air friction only without sideways input or in hitstun (section 84 [BACKLOG] line). Owner-session trace (2026-12-05 06:15) of the section 51 lip check ("rising past the lip from x edge - 12, 70 below, vy -11, holding toward the stage, lands on top"): at HEAD the player only lands because of a wall bug: the wall test reconstructs the previous x as `px = p.x - (p.vx + p.kbVx)` AFTER `vx` was multiplied by air friction, so `px` is off by up to 2% of vx and a player drifting into the wall at -9.4 passes through it into the stage body and is snapped on top. With Melee air friction (no friction while holding) `px` is exact, the wall stops the player correctly, the jump's apex is 31 units below the top (it never rises past the lip) and the player ends up under the stage. Fix: save the real previous position before the move (`const px0 = p.x;` above `p.x += p.vx + p.kbVx;`) and use it in the wall test; rewrite the lip check to a jump that really clears the lip (e.g. vy -15 from 70 below) and lands, plus one that doesn't clear it and must not end inside the body (wall stop, then ledge grab or fall).
done when: the wall can't be passed through with any drift speed (a sweep of vx 0-6 into both walls); the rewritten lip checks pass; section 84 air-friction line passes.

### M0-HIT-09c Kit knockback retune to Melee reference moves (reference table approved by the owner 2026-12-05)
status: DONE 6b591ff (verified at review 4000953: sections 51, 84, 101 promoted; KO table fsmash 100/110, charged 65, usmash 140, Brick fsmash 60, Zip usmash 100, weight order 55/65/70)
area: hit   deps: M0-HIT-09a, M0-HIT-09b   size: M
why: Melee physics with our old kbg values KO too early (see M0-HIT-09). Owner pre-approved a Melee reference table (2026-12-05).
spec: Each fighter mirrors a Melee archetype; move values (fresh damage after fighter `power`, BKB, KBG) come from the Melee analog's hitbox tables on SmashWiki:
| Ours | Melee analog | Dmg | BKB | KBG | Angle |
|---|---|---|---|---|---|
| Stick fsmash | Mario fsmash, angled forward, hitbox 0 | 18 | 25 | 95 | keep 40 |
| Stick usmash | Mario usmash | 15 | 32 | 97 | keep 85 |
| Stick ftilt | Mario ftilt, angled forward | 9 | 6 | 100 | 361 (owner decision 19) |
| Stick utilt | Mario utilt, hitbox 1 | 8 | 26 | 122 | keep 85 |
| Stick nair | Mario nair, clean | 12 | 20 | 100 | 361 |
| Stick bair | Mario bair, clean | 11 | 10 | 100 | keep 35 (Melee: Sakurai angle) |
| Stick fair | Mario bair-like (Mario's fair is a 280-degree meteor, a separate kit decision) | 12 | 10 | 100 | keep 35 |
| Stick uair | Mario uair | 11 | 0 | 100 | keep 85 |
| Brick fsmash | Bowser fsmash (24%, 30/100, Sakurai angle) | 24 after power 1.12 (override dmg 21) | 30 | 100 | keep 40 |
| Zip usmash | Fox usmash, clean (18%, 30/112, 80) | 18 after power 0.9 (override dmg 20) | 30 | 112 | 80 |
Other moves (jab, dtilt, dash attack, dsmash, dair, specials, throws) keep their values until their kit items (M2-FTR) give them analogs.
Owner-session scratch measurement with 09a + air friction + this table (vs a recovering Hard CPU): Stick fsmash KO 100% (bf) / 110% (fd), charged 65%, usmash 140%, Brick fsmash 60%, Zip usmash 100% (SmashWiki: Fox's usmash KOs most characters at 75-90%), weight order still recovery-dominated (09d).
done when: the table is in the attacks table / fighter overrides; new GDD tuning targets from the re-measurement (fsmash 95-115%, charged 55-75%, usmash 125-155%, Brick fsmash 50-70%, Zip usmash 85-110%, jab never KOs); the older damage-literal checks (section 2 pinned damage, unique-move damage, ftilt by fighter) read the table instead of literals; the frame-data golden file regenerated.

### M0-HIT-09d KO-by-weight measurement and CPU tumble wall jump
status: DONE 6b591ff (verified at review 4000953: sections 51, 84, 101 promoted; KO table fsmash 100/110, charged 65, usmash 140, Brick fsmash 60, Zip usmash 100, weight order 55/65/70)
area: test   deps: M0-HIT-09c   size: S
spec: Measure the weight order with a pure launch (victim not recovering, or the same recovery for all) so it reflects weight, not recovery quality; keep the recovering-CPU KO test for the "KO vs recovering CPU" targets. Then drop `&& !p2.tumble` from the CPU wall-jump branch (owner decision 22) and re-measure.
done when: weight order Zip < Stick < Brick under a pure launch; CPU tumble wall jump on; recovering-CPU targets re-recorded.

### M0-HIT-09e Launched bodies never pass through the stage side at the lip (found at review 4000953)
status: DONE e5c59b4
area: hit   deps: M0-HIT-09b   size: S
why: At 4000953 the M0-HIT-09b corner push-out skips players in hitstun (`p.hitstun <= 0`). A tumbling victim launched sideways with its feet 0-35 below the top surface crosses the wall line inside the landing band (no wall stop there), then sinks below the band while inside the body and flies through the solid stage: 28 of 720 launches, up to 423 units deep (section 141). Melee: the ECB collides with the stage side.
spec: The push-out applies to every airborne player, hitstun or not: a body below the landing band and inside the body's x range is put on the nearer wall line and its velocity into the stage is zeroed.
done when: section 141: 0 of 720 launches end more than 1 unit inside the body; the wall stop + bounce guard and every check (sections 51, 53, 140, the KO table) still pass.

### M0-DEF-01a Shield regen and shield damage
status: DONE 0f01717 (regen 0.07, SHIELD_DMG_MULT 0.7; checks in section 66)
area: def   deps: -   size: S
why: Split from M0-DEF-01 (2026-12-05). Melee (full press, verified against the SSBM technical data page): 60 HP, drain 0.28/frame, regen 0.07/frame, a blocked hit removes 0.7 x its damage, reset to 30 HP after a break. Ours: regen 0.12, a blocked hit removes 1.0 x damage; 60 / 0.28 / 30 already match.
spec: `SHIELD_REGEN` 0.07; new constant `SHIELD_DMG_MULT = 0.7` used where `applyHit` subtracts shield HP. The analog (light shield) multipliers come with M1-DEF-01.
done when: measured regen 0.07/frame, a blocked 10% hit removes 7 HP, drain stays 0.28.

### M0-DEF-01b Shield break stun
status: TODO (2026-12-05 search: SmashWiki "Stun (effect)" confirms (400 - p) + 90 for Smash 64 and Melee and 4 frames per mash input in Smash 64, but gives no Melee shield-break mash value; still [verify])
area: def   deps: M0-DEF-01a   size: S
why: Split from M0-DEF-01 (2026-12-05). Melee: the broken shield launches the player upward and stuns for `(400 - percent) + 90` frames (SmashWiki "Stun"), shortened by mashing [verify the frames per input]. Ours: a fixed 180-frame `shieldbreak` action, `vy = -9`.
spec: Stun length from the Melee formula, mash reduces it (same input rule as grab escape), CPU mash by level (M1-CPU). After the stun, shield HP 30 (already).
done when: tests measure the stun at 0% / 50% / 100% without mashing (490 / 440 / 390 frames), mashing shortens it, HP 30 afterwards.

### M0-DEF-02a Shieldstun
status: DONE b64d95c (shieldstun floor((d + 4.45) / 2.235); check in section 63)
area: def   deps: M0-HIT-02   size: S
why: Split from M0-DEF-02 (2026-12-05). Ours: `Math.min(20, Math.max(5, Math.floor(dmg * 0.6)))` in `applyHit`. Melee: `floor((d + 4.45) / 2.235)` (verified).
spec: Use the Melee formula (full-press shield; the analog bonus comes with M1-DEF-01).
done when: the defender is locked for shield hitlag + shieldstun: d = 5/12/20 give 4/7/10 frames of shieldstun (8/14/19 total with hitlag).

### M0-DEF-02b Shield pushback
status: DONE 565d6c3 (section 89: defender 12.2 / 21.2 / 31.5 units for 5 / 12 / 20%, attacker 8.8 / 20.5 / 33.9)
area: def   deps: M0-DEF-02a   size: S
why: Split from M0-DEF-02 (2026-12-05). Ours: a constant `victim.vx += dir * 2.5` on the defender, nothing on the attacker. Melee pushback grows with damage and shield analog, and grounded attackers are pushed back too [verify].
spec: Defender pushback = Melee formula converted with the GDD scale (5.26 ours per Melee unit). An attacker hitting a shield with a grounded move is pushed back too [verify].
done when: pushback grows with damage for d = 5/12/20, and a grounded attacker is pushed away from the shield.

### M0-DEF-03 Roll, spot dodge and air dodge frame data
status: DONE 73166d8 (verified at review 859151f: section 85 promoted: Stick roll 31 (4-19) / spot 27 (2-18), Zip 31 / 22 (2-15), Brick 34 / 32 (3-20), air dodge 49 (4-29), roll 74 units)
area: def   deps: -   size: S
why: Ours: roll 22 frames (intangible 4-16), spot dodge 22 (2-16), air dodge 30 (4-20). Melee varies by character, and for Fox: roll 4-19 of 35 [verify], spot dodge 2-15 of 22 [verify], air dodge 4-29 of 49 [verify]. Ours are much shorter, which makes defensive options too safe or too punishable in different ways.
spec: Add per-fighter frame data in `FIGHTERS[key].actions` overriding `ACTIONS`. Set Stick to a Melee mid-cast average. Brick gets longer, slower rolls, Zip shorter ones.
done when: the frame data table in the golden file includes per-fighter actions. The GDD lists each fighter's roll, spot dodge and air dodge timings.

### M0-DEF-04 Air dodge momentum and helplessness
status: DONE 8aa86e1 (wavedash by traction 42d4a65; slide contact stop restored 8aa86e1, section 140; the Melee impulse value (3.1 x multiplier) is still [verify], ours stays 9.5)
area: def   deps: -   size: S
why: Melee air dodge: a fixed impulse in the stick direction (3.1 × air dodge multiplier [verify]), speed decays at 0.9 per frame [verify], and the player is helpless afterwards with 10 frames of landing lag. A neutral air dodge has no movement. Wavedash distance depends on traction.
spec: Measure the current impulse, decay and landing lag. Match Melee proportions in our units. Landing from an air dodge without wavedashing = 10 frames of lag.
done when: a test shows the wavedash distance on each fighter, ordered by traction (Slick longest once added, Zip > Stick > Brick).

### M0-GRAB-01 Grab timer and mash
status: DONE 44116d5 (hold 76 + 1.6 x percent; checks in section 65; the 5%-step rounding and CPU mash rate are left for M1-CPU)
area: grab   deps: -   size: S
why: Our grab hold timer = `90 + hp*0.7`, mash 6 per input for the CPU. Melee's grab escape timer = `76 + 1.6 × percent` frames, read in 5% steps, and each mash input (a new button or stick direction) removes 6 frames (checked 2026-12-05 against M2K's formula and schmooblidon's mash-out notes on Smashboards; the `1.7 × percent + 90` figure is Brawl's). Ours is `90 + 0.7 × percent`: too long at low percent, far too short at high percent.
spec: Use the Melee formula. Every new direction or button press reduces the timer by the Melee amount, for humans and CPUs alike. The CPU mash rate depends on level (M1-CPU).
done when: tests: the timer at 0%/100% = 76/236 frames with no mashing. 10 mash inputs reduce it by 60.

### M0-GRAB-02 Grab range, grab frame data, dash grab
status: DONE 55da166 (verified at review 65a6a14: section 80 promoted: ACTIONS.dashgrab 40 frames, catches at 62 on frame 11-12; standing grab guard unchanged; own pose (section 76). Grab-as-joint-hitbox for debugHitboxes left for later)
area: grab   deps: -   size: S
why: The grab is a 30-frame action. Melee standing grab: active frames 7-8, total 30 [verify]. Dash grab: active 11-12, total 40 [verify]. We have no dash grab: a grab while dashing uses the standing grab.
spec: Add the `dashgrab` action (longer reach, more end lag). Make the grab hitbox a joint hitbox from the hand like other hitboxes, so `debugHitboxes` shows it.
done when: frame data and reach tests for grab and dash grab. A missed dash grab is punishable for 25+ frames.

### M0-GRAB-03 Throws as real hitboxes
status: DONE 8682b23 (verified at review 65a6a14: section 79 promoted: override fthrow { dmg 20, release 12 } releases on frame 12 for 20%; all 4 THROWS release 8; golden file unchanged. Throws as real hitboxes (grab-as-hitbox, per-throw hitbox circles) left for M1)
area: grab   deps: -   size: S
why: Throws apply knockback directly. In Melee a throw's knockback uses the thrower's weight-independent values with the victim's weight [verify], and some throws have hitboxes that hit other players (relevant at 4 players).
spec: Give each throw bkb/kbg/angle/dmg in the attacks table (`fthrow`, `bthrow`, `uthrow`, `dthrow`) so the frame-data dump includes them and fighters can override them. A throw's release frame is per throw.
done when: the golden table includes throws. Fighter overrides work for throws (tested by a dummy override).

### M0-LEDGE-01 Ledge grab box and invincibility
status: DONE 859151f (verified at review 859151f: section 87 promoted: 37 intangible frames on every grab, regrab after 29; the ledge-grab-limit rule part moves to M3-RULE-05)
area: ledge   deps: -   size: S
why: Ours: 30 frames of intangibility on the first grab per airtime. Melee: ledge invincibility length depends on fighter and airtime [verify]. Melee allows regrabbing for invincibility without our "first grab per airtime" limit (planking was handled by tournament rules, the ledge-grab limit). Our rule is from later games.
spec: Use Melee behaviour: invincibility on every grab, for a duration matching Melee [verify]. The anti-planking measure moves to the rule set (M3-RULE-05 ledge-grab limit) as an option.
done when: tests: regrab gives invincibility again. The ledge-grab-limit rule exists in the Competitive preset.

### M0-LEDGE-02 Ledge options frame data
status: TODO
area: ledge   deps: -   size: S
why: Ours: getup 30 frames (intangible 1-26), roll 40 (1-32), attack 40 (1-22), +20 frames at 100%+. Melee: < 100% and ≥ 100% have different animations with different intangibility [verify].
spec: Match Melee proportions. Add ledge drop → jump (ledge hop) and ledge-dash, both covered as techniques in M1-LEDGE.
done when: the golden frame-data table includes all 8 ledge options (4 options × 2 percent bands).

### M0-MOV-01 Jumpsquat, short hop, full hop
status: DONE 5f30827 (verified at review 859151f: jumpsquat 4/3/6, takeoff on update jumpsquat + 1 (3101808), hop read on the last squat frame (5f30827); section 82 promoted)
area: move   deps: -   size: S
why: Melee jumpsquat varies by character (Fox 3, Marth 4, Bowser 8 [verify]). Short hop vs full hop is decided by whether the jump button is still held on the last jumpsquat frame. Check whether ours uses that rule or a hop timer (`hopT`).
spec: Per-fighter `jumpsquat`: Stick 4, Zip 3, Brick 6. Hop height is decided on the last frame of jumpsquat.
done when: tests for each fighter: jumpsquat length, plus "release on the last frame = short hop, hold through = full hop".

### M0-MOV-02 Double jump count and air movement
status: DONE f30bffa for M0-MOV-02b (verified at review 4db19d1: airJumps 3 -> 3 double jumps, landing restores 4; section 84 promoted); fast fall = M0-MOV-02a DONE; air friction = M0-MOV-02c folded into M0-HIT-09 (M0-HIT-09b)
area: move   deps: -   size: S
why: `p.jumps = 2` counts the ground jump. Melee: 1 midair jump for most fighters, more for floaties (Puff 5). Air acceleration and max speed are per fighter, and air friction applies only without stick input [verify].
spec: Per-fighter `airJumps` (Stick 1, Brick 1, Zip 1, Puff 5 later). Air friction is applied only when the stick is neutral. Check fast-fall rules: Melee allows fast-fall only once vertical velocity ≤ 0, and the stick must be pressed down past a threshold on that frame.
done when: tests for fast-fall timing (it cannot start while rising), air friction only at neutral, and per-fighter jump count.

### M0-MOV-03 Dash, run, turn, initial dash
status: DONE [MANUAL] 2026-12-05 owner session (GDD deviations row "Ground movement")
area: move   deps: -   size: M
why: We have "dash" and "walk". Melee has walk (slow/mid/fast by stick tilt), initial dash (a fixed number of frames during which you can dash-dance), run, run brake, run turnaround, crouch out of run, and smash turn vs tilt turn. Dash-dance is the backbone of Melee neutral.
spec: Covered as mechanics by M1-MOV-01..05. This audit records current behaviour: is there an initial dash window, can the player reverse during it, how long does run brake last.
done when: the audit report (in the GDD deviations table) has a row for each of the states listed.

### M0-MOV-04 Wall jump per fighter (owner decision 22)
status: DONE b436774 (verified at review 4000953: section 53 promoted)
area: move   deps: -   size: S
why: Melee: only some characters can wall-jump. Owner 2026-12-05: Stick and Zip can, Brick can't.
spec: `FIGHTERS[key].wallJump` boolean checked by every wall-jump path (player, CPU, walltech jump).
done when: section 53 TODO line passes; CPU recovery checks unchanged.

### M0-ATK-01 Landing lag per aerial, L-cancel
status: DONE ad91fee (verified at review 590135f: section 81 promoted to check(); override nair 30 / L-cancel 15 / heavy 36, fair 22; frame-data golden file unchanged)
area: atk   deps: -   size: S
why: The L-cancel window of 7 frames matches Melee. Melee landing lag is per aerial and per fighter (e.g. Fox nair 15/7 [verify]). It halves when L-cancelled. Check whether ours is per aerial.
spec: `landingLag` field per aerial and per fighter. L-cancel halves it (floor). Add the autocancel windows (M1-ATK-04).
done when: the golden table includes landing lag (normal and L-cancelled) for each aerial and fighter.

### M0-ATK-02 Charge smash multiplier
status: DONE 51fb0a2 (CHARGE_MAX 60, CHARGE_HOLD 0; section 98: full charge fires on update 68 at x1.367, 30-update release x1.141)
area: atk   deps: -   size: S
why: Ours: max 40 frames, 1.367× damage. Melee: charge holds for up to 60 frames, damage multiplier up to 1.3671 [verify], and KB grows through damage only. Release is automatic at the end.
spec: Charge max 60 frames (the GDD may keep 40 as a deliberate deviation; low time-to-kill is a valid reason). Record the decision in the deviations table.
done when: a deviations row or a changed test.

### M0-ATK-03 Hit-once-per-move rule and multi-hit moves
status: DONE 19b1af8 (verified at review 65a6a14: section 78 promoted to check(): rehit [6, 9] hits a pinned victim 3x for 6%; every current move still hits once; frame-data golden file unchanged)
area: atk   deps: -   size: S
why: `hitThisMove` marks one hit per move. Melee moves can have multiple hitboxes with different IDs, so multi-hit moves (drills, jab combos) can hit several times. Hitboxes of the same move group share one hit per victim.
spec: Replace `hitThisMove` with a per-victim hit record keyed by hitbox group, reset per "hit group" frame list (`attacks[t].rehit: [frames]`). Needed for multi-hit moves of the new fighters.
done when: a dummy multi-hit move with 3 groups hits 3 times. Every current move still hits exactly once (all KO targets unchanged).

### M0-ATK-04 Hitbox priority within a move
status: DONE 376a149 (hitCircle + atkData(p, hb); section 88)
area: atk   deps: M0-ATK-03   size: S
why: When several circles of the same move overlap a victim on the same frame, Melee uses the lowest hitbox ID (sweet spot vs sour spot). Ours: "any active circle" with one shared set of damage values.
spec: Each hitbox circle may carry its own dmg/bkb/kbg/angle (defaults to the move's). On overlap the lowest-index circle wins. This enables sweetspots (Blade's tipper, M2-FTR-BLADE).
done when: a dummy move with sweet and sour circles hits with the sweet values when both overlap, and the sour ones otherwise.

### M0-CPU-01 CPU decision audit
status: DONE [MANUAL] 2026-12-05 owner session (GDD "CPU audit": no reaction model, per-frame dice on true distance, option table, hard-coded P2 list; report kept in the GDD instead of REVIEW.md because REVIEW.md is overwritten every review)
area: cpu   deps: -   size: M
why: The CPU is a single block with `p2` hard-coded (`p.id === 1` checks, `players[1]`). It reads true positions and state with no reaction delay. It picks throws and ledge options uniformly at random. It is not deterministic.
spec: Write an audit report (in REVIEW.md findings) covering reaction time (frames between a player's attack starting and the CPU's response), the option distribution, and every hard-coded `p2`. This report drives M1-CPU-01 (refactor) and M1-CPU-02 (reaction model).
done when: the report exists with measured reaction times at each level.

### M0-INPUT-01 Input latency audit
status: TODO
area: input   deps: -   size: S
why: Input is sampled once per frame in `sampleP1Input`, but key events, touch events and gamepad polling happen at different times. Gamepad polling in rAF and a separate fixed-step loop can add a frame.
spec: Measure, in browser-check with synthetic events, the frames from input to first visible change for keyboard, touch and pad. The target is ≤ 1 sim frame plus 1 render frame.
done when: the measured numbers are in the GDD. Any path over budget gets a follow-up item.

### M0-INPUT-02 Analog stick ranges
status: DONE faeb2d0 (verified at review 859151f: STICK table 4db19d1, non-input literals restored faeb2d0; section 83 promoted)
area: input   deps: -   size: S
why: Melee uses an 80-unit stick range with specific thresholds: walk ranges, dash at 0.8 (0.8125 [verify]), tilt vs smash, the crouch threshold, the platform drop threshold, and the "hard press" for shield drop. Ours: deadzone 0.15 and dash at 0.6 on touch.
spec: Write a single `STICK` constant table (deadzone, walkSlow, walkMid, walkFast, dash, crouch, platformDrop, tiltMax, smashFlick) used by every stick read. Keyboard maps to full values. Touch maps its radius to the same table.
done when: grep finds no literal stick threshold outside `STICK`. Tests read the thresholds by name.

### M0-UI-01 Title screen audit at phone sizes
status: DONE 51fb0a2 (reviewer audit in Chromium: the title holds 10 rows at a 31 px pitch, last row bottom 354 of 375 px at 667x375 and of 390 at 844x390: 0 more rows fit at 667x375. Any new title row is blocked until M3-UI-01 (character select) or a two-column title layout)
area: ui   deps: -   size: S
why: The title already holds 10 rows. Adding stocks, time, items, team and per-player selection will overflow at 375 px high.
spec: Measure how many more rows fit at 667x375. This decides whether M3-UI-01 (a character select screen) is a blocker for M1 settings. Record the result.
done when: the number is in REVIEW.md. Any new title row before M3-UI-01 is blocked if there is no space.

### M0-RENDER-01 Render audit: draw calls and allocations
status: DONE [MANUAL] 2026-12-05 owner session (GDD "Render / allocation baseline": 871 canvas calls/frame, 129 with blood off; render ~2 KB/frame)
area: perf   deps: -   size: S
why: `render()` and particles allocate per frame (`blood.push`, particle objects, trail arrays). At 4 players with items this will drop frames on the floor device.
spec: Count allocations per frame (objects/arrays created in `render` and in `update`) with a harness hook. Record draw calls (save/restore, beginPath, stroke) per frame.
done when: numbers in the GDD. This is the baseline for M1-PERF-01.

### M0-AUDIO-01 Audio scheduling audit
status: DONE 0b4902a (check section 72: 36,000 frames, every source stopped, 5.6 playing at once in both halves, peak ~15; 2 AudioContexts noted for the iOS question)
area: audio   deps: -   size: S
why: SFX and music use separate AudioContexts. On iOS Safari, having more than 1 context can fail or play silently [verify]. Spamming hits creates many nodes.
spec: Measure the maximum simultaneous oscillators during a fuzz run. Check that nodes are disconnected after use (no leak over 10 minutes).
done when: the node count is stable over a 36,000-frame run (± 5%).

### M0-SAVE-01 Settings robustness
status: DONE 51e6d2a (SETTINGS_DEFAULTS + sanitizeSettings, settingsVersion 1; checks in section 69)
area: save   deps: -   size: S
why: `Object.assign(settings, JSON.parse(localStorage...))` accepts any keys and types. An old or corrupted save can put invalid values in (e.g. `level: 7`, `stage: 'old'`).
spec: A `sanitizeSettings()` with per-key validation and a default for each. Add a `settingsVersion` field and migrations.
done when: tests load corrupted JSON, unknown keys, wrong types and out-of-range values: the game starts with defaults for the bad keys and no crash.

### M0-SIM-01 Hidden render-in-sim coupling
status: DONE [MANUAL] 2026-12-05 owner session (GDD "Sim / presentation coupling" table)
area: eng   deps: -   size: S
why: Particles and blood are spawned from `update()` with `Math.random()`. Shake and flash timers live in the sim. This blocks determinism (M4) and makes replays diverge.
spec: List every place `update()` calls into presentation (`spawnParticles`, `spawnBlood`, `SFX.*`, `MUSIC.*`, `hudShake`, `screenFlash`, `slowmo`). Classify each as sim-relevant (e.g. slowmo changes the sim tick rate) or presentation-only.
done when: the list is in the GDD under "Architecture". M4-DET-02 uses it.

### M0-SIM-02 Slow-motion on KO affects the sim
status: DONE 5684ad4 (alternate-frame sim freeze while slowmo > 0, loop() always one update per 16.7 ms; checks in section 68)
area: eng   deps: M0-SIM-01   size: S
why: KO slow motion: if it slows `update()` itself, inputs at that moment are processed differently. In online play the two peers would disagree on timing.
spec: Slow motion must be a presentation effect: the sim keeps running at full speed and the renderer interpolates or freezes the frame visually. If the sim is slowed, convert it to a "hitlag-style freeze for N frames" that is part of the sim state, so it stays deterministic.
done when: a test shows the frames until both players are actionable after a KO are identical with presentation on or off.

### M0-SIM-03 Fixed timestep under load
status: DONE a54d7b7 (MAX_STEPS_PER_FRAME 4, backlog dropped; check in section 73)
area: eng   deps: -   size: S
why: When a frame takes longer than 16.7 ms, the accumulator loop may run several `update()` calls in one rAF ("spiral of death" if uncapped) or drop time.
spec: Cap at 4 sim steps per rAF. If the cap is hit, the game slows down instead of skipping. Record the policy in the GDD. Online (M4) will need a different policy.
done when: a browser-check run with a throttled CPU (4×) shows no more than 4 updates per rAF and no stutter loop.

### M0-ART-01 Distinct poses for fast-fall and helpless (found by M0-TEST-02)
status: DONE 8dcf8db (ARM_POSES / AIR_LEGS helpless + fastfall; tests section 76 check; review 7394cf4 also measured a real fast fall (down tap at the peak) and a real up-B into helpless: 27 / 38 units from the falling pose)
area: art   deps: M0-TEST-02   size: S
why: The pose test (section 76) finds falling, fast-falling and helpless (special fall) drawn with identical joints (all 11 within 3 units). Melee has a distinct special-fall animation, and a fast-fall should read at a glance (pillar 3).
spec: New `ARM_POSES.helpless` (arms straight up, limp) and `ARM_POSES.fastfall`, new `AIR_LEGS.helpless` (legs dangling) and `AIR_LEGS.fastfall` (knees tucked), used by `armTarget` / `legTarget` before the generic airborne jump/fall pose.
done when: the section 76 TODO line passes (no pose pair outside `POSE_SAME_OK`); all checks, including the frame-data golden file, still pass.

### M0-A11Y-01 Colour audit
status: DONE [MANUAL] 2026-12-05 owner session (GDD "Colour audit": contrast + Machado CVD delta-E table)
area: a11y   deps: -   size: S
why: P1 #33ccff and P2 #ff5a5a. Red/cyan is fine for most types of colour blindness, but blood (red) and P2 (red) collide, and 4 players will need 4 safe colours.
spec: Measure contrast against the background and between player colours with a colour-blindness simulation (deuteranopia, protanopia, tritanopia) in a test helper. Record the results.
done when: a table in the GDD. This input feeds M3-A11Y-01.

---

# M1: Melee core complete
The goal: a Melee player picks up Stick and finds every competitive technique where they expect it, with the right timing. Every item has a touch path (G3).

## M1 movement

### M1-MOV-01 Initial dash and dash-dance
status: DONE d69fa39 (initial dash, dash-dance, run, run turnaround `runturn`; follow-ups RD69 at review d69fa39: run state survives airtime / actions / hits, the turnaround continues in the air, TurnRun -> Run)
area: move   deps: M0-MOV-03, M0-INPUT-02   size: M
why: Melee neutral is built on dash-dancing: during the initial dash (Fox 11 frames, Marth 15 [verify]) a flick the other way starts a new initial dash in the opposite direction with no turnaround.
spec: New ground states `dash` (initial dash, per-fighter `initialDash` frames, fixed speed curve: an impulse on frame 1 up to the fighter's `dash` speed) and `run` (after the initial dash if the stick is still held past `STICK.dash`). A flick opposite during `dash` = new `dash` the other way, so it can be repeated indefinitely. Stick 10 frames, Zip 11, Brick 13 (Melee Mario / Fox / Bowser, SmashWiki "Dash"; corrected 2026-12-05).
done when: tests: alternating flicks every 8 frames for 120 frames keep the player within ±40 units of the start, always in `dash` state. A reversal after frame 10 for Stick does a run turnaround instead.
phone: stick past `STICK.dash` (touch radius mapped). Quick left-right swipes dash-dance.

### M1-MOV-02 Run, run brake, run turnaround
status: TODO (blocked: Melee frame data not found in the 2026-12-05 owner-session research; needs a source before a [READY] spec. The `runturn` state exists since d69fa39 (M1-MOV-01) with a placeholder RUNTURN_FRAMES 20 for every fighter; this item sets the per-fighter values and adds the run brake)
area: move   deps: M1-MOV-01   size: M
why: Missing states. In Melee, releasing the stick during run gives a run brake (skid, Fox 18 frames [verify]). Reversing gives a run turnaround (slower, with its own frames). From both you can jump, shield, or crouch (crouch from run is immediate).
spec: States `runbrake` (per-fighter frames, can act with jump, shield, upsmash, grab), `runturn`. Crouch from run cancels into `crouch`. The jump and shield cancels are what make "run → shield → wavedash" work.
done when: tests for the frame lengths and the actionable windows. A run brake into jump is possible on frame 1.

### M1-MOV-03 Walk speeds by stick tilt
status: TODO (blocked: Melee frame data not found in the 2026-12-05 owner-session research; needs a source before a [READY] spec)
area: move   deps: M0-INPUT-02   size: S
why: Melee walks at 3 speeds depending on stick deflection (slow/mid/fast) [verify thresholds]. Keyboard walking is always full walk.
spec: `walk` speed = fighter walk × {0.33, 0.66, 1.0} by the `STICK` bands. Keyboard: A/D = full walk; holding a "modifier" key (default `Left Alt`, remappable) = half tilt for walk and tilts.
done when: tests at deflections 0.3/0.5/0.75 give the 3 speeds.
phone: radius of the touch stick.

### M1-MOV-04 Smash turn, tilt turn, pivot
status: TODO (tilt turn DONE 582a7d7, verified review 993c207, tests section 119; pivot and smash-turn dash timing still open)
area: move   deps: M1-MOV-01   size: S
why: Melee: a small tilt the other way turns you without moving (tilt turn). A flick the other way at standstill starts a dash (smash turn). A pivot is a 1-frame dash reversal that leaves you standing (allows pivot ftilt/fsmash). `pivot` already appears 6 times in the code: check what it does.
spec: `turn` state (Melee: 11 frames for every character, SmashWiki "Turn"; no walking until it ends, most moves allowed; a pivot = the 1 standing frame of a dash reversal, Melee window 1 frame). A tilt input during turn's first frame = tilt in the new direction. Pivot = a dash flick reversed on the frame the dash starts, giving `standing` facing the new direction with dash momentum (slide).
done when: tests: pivot fsmash moves ≥ 15 units in the old direction while facing the new one.

### M1-MOV-05 Crouch, crawl, crouch-walk exclusion
status: TODO (blocked: Melee frame data not found in the 2026-12-05 owner-session research; needs a source before a [READY] spec)
area: move   deps: -   size: S
why: Melee crouch has an entry animation (squat), a held crouch and a stand-up animation (crouch-cancel works from the first frame). Some characters crawl (Luigi, Samus [verify]) when holding diagonal-down.
spec: States `squat` (entry, 3 frames [verify]), `crouch`, `standup`. Per-fighter `crawl` flag (Slick and Shade get crawl).
done when: tests for the entry length, crouch-cancel active on the first entry frame, and the crawl speed for crawl fighters.

### M1-MOV-06 Teeter on the ledge
status: DONE 7e2318b
area: move   deps: -   size: S
why: Melee: walking slowly to the edge stops you there in a teeter animation. Walking off requires a stronger tilt or a dash. That is how players "stand at the edge" safely.
spec: If grounded, near the main or soft platform edge (within 4 units), and the walk speed band is slow or mid, stop at the edge in a `teeter` pose. Fast walk, dash and run go off the edge.
done when: tests: a slow walk to the edge stays on the stage for 120 frames, a fast walk falls off. The pose is distinct (G5).

### M1-MOV-07 Platform drop and shield drop windows
status: TODO (platform-drop part DONE 74090b3: dropFlick = analog flick to 0.6875 within 2 frames of leaving the tilt zone, or a keyboard double tap within 15 frames; holding down crouches; verified review 8b8265c, section 132. Left: the shield-drop notch window [verify])
area: move   deps: M0-INPUT-02   size: S
why: Ours: down on a soft platform drops through. Melee: a down flick past the platform-drop threshold drops through. Holding down slowly crouches. Shield drop = shield + a down input inside a specific angle and speed window [verify] (the "axe method" and "notch" on GCC). Ours exists (`shield + down`), with an unmeasured window.
spec: Platform drop needs a stick velocity above `STICK.platformDropFlick` within 2 frames. Holding down slowly = crouch on the platform. Shield drop window = Melee notch angles. Keyboard: shield + down = shield drop. Down tapped twice quickly = platform drop.
done when: tests for the slow-down crouch (no drop), a flick drop, shield drop, and a keyboard double-tap drop.
phone: a downward swipe on the stick drops. Holding the stick down slowly crouches. Holding S plus a down swipe = shield drop.

### M1-MOV-08 Waveland
status: DONE 3e05f0a
area: move   deps: M0-DEF-04   size: S
why: Melee: an air dodge diagonally onto a platform (rising through it, or falling onto it) lands with wavedash momentum and 10 frames of landing lag. Air dodging down through a soft platform from above can land on it. Check that ours works on soft platforms.
spec: Air dodge collision with soft platforms: an air dodge moving downward or at a sideways angle onto a soft platform lands on it. An air dodge into a platform from below while moving upward passes through.
done when: tests on all 3 battlefield platforms: a diagonal-down air dodge from 30 above lands and slides ≥ 20 units.

### M1-MOV-09 Moonwalk
status: DONE 755fe09 (moonwalk functional complete)