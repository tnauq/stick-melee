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

## Owner decisions (2026-12-08, binding; recorded by the owner session)
24. **The 2026-12-06..08 commits** (`tnauq`, tagged [IMPLEMENT] / [OWNER] / [AUDIT]) were the implementer, prompted directly by the owner. The reverts at reviews a45eca0 and 435a4a5 are confirmed. From now on the implementer works only from REVIEW.md (DEV_RULES rule 11).
25. **ASSUME-GOOD items count toward 1.0** (M1-TOUCH-05/06/08, M1-PERF-01..04, M1-EDGE-19/20). Where the reviewer can check one automatically (headless sim, fake touch events, frame-time budget in node, Chromium if available), it writes that test; the item then stays DONE only while the test passes. Items with no automatic check stay DONE as they are.
26. **Guard workflow restored** (`guard-and-deploy.yml`, 2026-12-08); workflows that edit `index.html`, `tests/`, `ROADMAP.md` or `CHANGELOG.md` are removed and must not come back.

## Owner decisions (2026-12-09, binding; given by the owner in the reviewer session)
27. **Sensible estimates where no Melee data exists.** For every value marked [verify] or "Melee frame data not found", the reviewer first searches public sources (SmashWiki per-character frame-data pages, the community frame-data spreadsheets, Smashboards frame-data threads). If no source gives the value, the reviewer picks a sensible estimate (from the closest move or fighter that does have data, keeping Melee's proportions), writes the test on it, and lists it in the GDD "Deviations from Melee" table marked `estimate` so it can be replaced later. An item is no longer BLOCKED only because data is missing. No pirated game copies are used; extracting data from a disc the owner owns is allowed.

28. **No idle lanes.** Every implementer lane (Benjamin, Harper, Lucas) gets work in every pass. A blocked item is flagged (`BLOCKED <reason>` here, listed in REVIEW.md) and its lane gets the next unblocked item instead (any later item whose deps are DONE, from a later milestone if needed). If the only candidates share edit sites with another lane's item, the reviewer assigns one anyway with `After:` that item rather than leaving the lane empty.

## Owner decisions (2026-12-09 evening, binding; given by the owner in an owner session)
29. **Reviewer budget.** The reviewer's usage limit is the pipeline's bottleneck (it runs out before the implementer), so:
    a. **Harper drafts specs.** The implementer's Harper lane drafts specs for upcoming TODO roadmap items as new files `proposals/<ID>.md` (format and rules: `proposals/README.md`; at most 3 waiting). The `state` workflow checks every draft (anchors unique and in the named view/ chunk, item TODO and not yet assigned) and rejects bad ones. The reviewer checks each passing draft against the code and Melee data, fixes it, writes its TODO tests and then assigns it or puts it in the Backlog as [READY], moving the draft to `proposals/done/`; or rejects it to `proposals/rejected/` with the reason. A draft is never implemented before it is assigned in REVIEW.md. This amends decision 28: Harper's lane is drafting, so it counts as busy; implementation items go to Benjamin (dependent chain) and Lucas (independent items). Harper gets an implementation item only when the draft queue is full.
    b. **Two reviewer runs.** An hourly *verify* run (cheaper model) verifies landed items, promotes their TODO tests, fixes rejected edit files' specs when the fix is small, and refills empty lanes only from [READY] items; it never writes a new spec from scratch. A *spec* run every 4 hours (strongest model) reviews drafts, writes new specs and tests, and checks the seams between lanes and any architectural drift since its last run.
    c. **Bigger batches.** Each spec run assigns about 4 hours of work: Benjamin up to 3 chained items, Lucas 2-3 independent items.
    d. **Backlog cap.** At most 3 [READY] items in the REVIEW.md Backlog beyond the assigned ones; no speculative specs past that.
    e. **STATE.md first.** `STATE.md` (generated by `tools/state.py` in CI after every push) is the reviewer's starting point: tests, lanes, commits since the last review, backlog, drafts. Its "Work needed: NO" line means the run can stop at once. Its `state:` commits are not violations.

## Owner decisions (2026-12-10, binding; given by the owner in an owner session)
30. **Every lane delivers every implementer run.** No Grok run ends with a lane that produced nothing (sharpens decision 28; Harper made one draft in the first 14 runs after decision 29).
    a. **Harper: one new draft every run** in `proposals/`, the next item from REVIEW.md's "Next for Harper to draft" not already drafted (else any TODO item whose deps are DONE). The draft is created **first**, before any `edits/` file, so a retry or a long item can't crowd it out.
    b. **Benjamin and Lucas: their open item every run** (an edit file, or a `SKIPPED <ID>` note with the reason). A lane with no open item drafts a spec in `proposals/` that run instead, a different item from Harper's.
    c. **Draft cap 6** (was 3): about one spec run's worth of drafts (4 hourly runs) plus slack. Decision 29d's cap on [READY] Backlog items is unchanged; the spec run takes the best drafts and leaves the rest waiting.
    d. **STATE.md checks it.** `tools/state.py` reads the last implementer run (its submission commits within 40 minutes) and reports any lane that delivered nothing, or too few drafts, as "Work needed: YES: lane(s) idle in the last implementer run". The reviewer lists it under Seams and, if a lane is starved, refills it (verify run: from [READY] or by taking a CI-passing draft when the fix is small; spec run: as usual).

## Owner decisions (2026-12-11, binding; given by the owner in a spec-reviewer session)
31. **Deeper [READY] Backlog: 10** (raised from 6 by the owner on 2026-12-13; originally replaced decision 29d's cap of 3; the owner may raise it again). Schedule from 2026-12-13: spec runs every 6 hours (02:30, 08:30, 14:30, 20:30 Central), verify runs hourly at :30 in the other hours, implementer hourly with a daily cap (decision 35).
    a. **Top off every spec run.** Each spec run fills the lanes first, then writes [READY] items (spec + TODO tests; reviewed drafts first, else the next unblocked TODO items) up to 10 every run (owner, 2026-12-11 evening: no per-run cap, so the lanes never run dry when implementation goes fast; 2026-12-13: 10, so 6 hours of implementer runs never empty it). Never more than 10. If fewer than 10 unblocked items exist, the REVIEW.md header says why ("Backlog short: <why>").
    b. **Order for freshness.** [READY] specs quote exact index.html lines, which go stale as other items land. The Backlog lists first the items whose edit sites overlap no open lane item; items touching lines an open item changes go last.
    c. **Re-check before handing out.** The verify run, before moving a [READY] item into a lane, re-checks every anchor with `grep -cF` (exactly 1) and runs `node tests/sim.js` to confirm the item's TODO lines still fail (guards pass). A small reviewer-side fix (an anchor changed by a landed item) is made on the spot; otherwise the item is marked "Needs spec run" and the next [READY] item is taken.

## Owner decisions (2026-12-11 afternoon, binding; given by the owner in a spec-reviewer session)
32. **Design decisions that unblock the Backlog.**
    a. **M1-EDGE-12: test hits after every player has stepped** (Melee order): every player steps first, then one pass tests all hitboxes against everyone's updated hurtboxes and applies them (with M1-ATK-10's queue). Timing tests that move by one update are re-baselined by the reviewer.
    b. **M1-HIT-05: keep "away from the attacker centre" as the default** and defer per-hitbox `flip` overrides to the M2 fighter kits that need one. No change now.
    c. **M1-CPU-03 damage rule: seed-robust test.** 16 fixed seeds x 3600 updates per level; no level more than 10% below the level beneath it; level 10 >= 1.3x level 1.
    d. **Sliding off the edge ends a grounded-only action** (knockdown, getup, getup attack, jab reset, tech, techroll, roll, spot dodge, landing lag, shield release) and the player falls normally, able to act (Melee edge cancel). Item M1-EDGE-21.

## Owner decisions (2026-12-11 evening, binding; given by the owner in a spec-reviewer session)
33. **Reviewer decides small design points.** When a blocker or open design point concerns how one mechanic works (numbers, edge cases, Melee details, test method), the reviewer takes its own recommended option, records it in the item's status and the GDD "Deviations from Melee" table, and moves on: no owner question. Only big-picture questions (scope, milestones, roster, stages, modes, architecture, platforms, monetization, anything that changes an earlier owner decision) go to the owner under "Needs owner".

## Owner decisions (2026-12-11 night, binding; given by the owner in a spec-reviewer session)
34. **Every remaining M1 item is either completed in M1 or moved out.** Asked item by item:
    a. **Complete in M1:** M1-MOV-09 moonwalk (the reviewer settles the slide conflict, decision 33), M1-MOV-13 air jumps with falling heights (tested on a stand-in fighter), M1-DEF-04 part b (out-of-shield table as tests), M1-HIT-04 all parts (sleep, stun, freeze, bury as generic effects; fire / darkness visuals), M1-TECH-07 (SDI out of multi-hits with a dummy move), M1-CPU-03 rest, M1-CPU-04, -06, -07 (system + Stick / Brick / Zip tables), -08, -09, -10, M1-INP-02 rest (pad bindings, light shield / modifier / taunt, pad navigation, menu entry), M1-ENG-02 part 2 (one state family per pass), M1-EDGE-06..09 (unblocked: tested in the pre-installed headless Chromium with fake pad / touch events; this replaces decision 23's wait for these four), M1-HUD-04 input display (built from `p.input`, no longer waits for M3-REP-05), M1-ART-01 (audit + missing poses; crawl's pose moves with crawl), M1-ART-02 (each status visual right after its M1-HIT-04 part), and the in-progress M1-CPU-01, M1-EDGE-12, M1-EDGE-16, M1-ART-03.
    b. **Moved to M2:** the crawl part of M1-MOV-05 and M1-MOV-14 (one item, with the Slick / Shade kits), M1-HIT-14 reflectors / absorbers, M1-ATK-14 landing hitboxes, M1-ATK-16 charge storage (each with the first fighter or projectile that needs it), M1-ENG-01's CONST grouping (folded into M2-ENG-01, the module split).
    c. **Moved to M3:** M1-GRAB-05 thrown players hit bystanders (with 4-player matches).
    The moved M1 entries are marked `DROPPED for M1 (owner decision 34: moved to <ID>)`; their work lives in the new entries.

## Owner decisions (2026-12-13, binding; given by the owner in an owner session)
35. **Implementer daily cap: 16 items** (Chicago calendar day), to spread Grok's weekly budget evenly. The Grok implementer runs hourly, makes at most one edit file per lane per run, and creates no files once STATE.md's "Implementer items today" line reaches the cap. `tools/state.py` (`DAILY_CAP`) counts today's `[IMPLEMENT]` CHANGELOG entries. Only the owner changes the cap. Reviewers keep the lanes and the [READY] Backlog full regardless (decision 31); a capped implementer is not an idle lane.

## Owner decisions (2026-12-13 late morning, binding; given by the owner in an owner session)
36. **Attack-button latency (M0-INPUT-03): Melee where the input allows it.** Wherever the controls can express it, A and B behave as in Melee: the move starts on the update of the press, tilt vs smash is picked by stick speed (flick) or the C-stick at that moment, and holding A only charges a smash that has already started (no light-to-heavy conversion, no wait). Where Melee's input cannot be reproduced (expected: touch, where flicking a virtual stick is unreliable), the reviewer picks the most sensible option (for touch, keeping tap = light / hold = heavy with a wind-up pose drawn from the first update of the wait is the suggested default) and records it in the GDD "Deviations from Melee" table. This replaces the M0-INPUT-03 owner question; the reviewer may split the work into parts.

## Owner decisions (2026-12-15 evening, binding; given by the owner in a spec-reviewer session)
37. **Module split through the edit pipeline.** M2-ENG-01 keeps owner decision 2 (native ES modules, no build step). The edit pipeline is extended so an edit file may target a `src/` file: the owner (or a session the owner asks to) changes `.github/workflows/apply-edits.yml` as a [MANUAL] commit; the reviewer extends `tools/apply_edits.py`, `tools/make_view.py`, `tools/check.sh` and the harness in the same cycle. Until that lands, work that does not need the split goes into index.html first.

38. **License MIT; an optional supporter cosmetic on Steam** (amends decision 12 for the Steam version only). The code is MIT (`LICENSE`, copyright tnauq). The Steam version (post-1.0, M5-REL-01) may sell one optional cosmetic for about $5 as a way to support the game: purely visual, no gameplay effect, no ads, no analytics. The web, PWA and itch.io versions stay free with no purchases. Accepted consequence of MIT: the cosmetic's code is open, so anyone can unlock it in a fork; it is a "support the game" purchase, not copy protection.

## Owner decisions (2026-12-16, binding; given by the owner in a spec-reviewer session)
39. **The game keeps its name "Stick Melee".** "Melee" is an ordinary word; the public name stays for 1.0 (web, PWA, itch.io) and after. M4-LEGAL-01 still removes every other Nintendo mark from player-facing text (Smash, Nintendo, GameCube, Battlefield, Final Destination, character names), and the README keeps its "inspired by Super Smash Bros. Melee, not affiliated with Nintendo" line.

## Owner decisions (2026-12-22, binding; given by the owner in an owner session)
40. **The roster may pass 6 before the module split is done** (amends decision 2, which still holds for online work: there the split comes first). M2-FTR items no longer wait for M2-ENG-01; their own `deps` stand, and M2-ENG-01 keeps its place in the queue.
41. **Adventure mode is wanted after all** (amends decision 11), as future scope after 1.0: M5-MODE-02 is open again, blocked until the owner has said what it is. The owner's other notes of that day are in GDD.md "Future scope": wishes, not work for the lanes until an item in this file says so.

## Owner decisions (2026-12-23, binding; given by the owner in an owner session)
42. **Adventure mode is a map of fights** (settles decision 41): a series of fights against the CPU, worked through over time, that opens fighters and stages for good; no side-scrolling levels. **Adventure+** opens after it: the same map, harder, and it is where the secrets come from. Everything that was open on 2026-12-23 stays open; the fighters and stages still to come start closed and are won on the map (amends decision 8: "14 non-secret fighters are available from the start" holds for the seven that exist).
43. **The last boss is CPU** (replaces the pencil of M3-BOSS-01): a floating computer whose face started from the Aztec Sun Stone and is, since the owner's second request of 2026-12-23, a fully mechanical Olmec head that blends into its hall (no green text). He is part of the background until he breaks out of it in a short cutscene, and he fights on a stage of his own whose dangers are green liquid from burst pipes and live wires. Item M3-BOSS-02.
44. **Adventure+ ends with a secret boss**: Shroom, in the Secret Forest. Beating him opens the stage and Shroom himself as a fighter. Psychedelic through and through; his down special is a cloud of spores; the rest of him is left to the session that builds him. His music sounds like Shpongle (an original piece, nothing copied). Items M2-FTR-SHROOM, M2-CPU-SHROOM, M2-STG-12, M3-BOSS-03.
45. **Music**: every stage gets music of its own that fits its theme, one after the other; CPU fights to one of the hardstyle themes of 2026-12-22. Because the one who composes cannot hear, a model that can listens to the tracks and says what it hears; the owner sets the access up. Items M3-AUD-06, M3-AUD-07. (Recorded sound files are allowed for this, amends architecture rule 2; they are loaded when a stage needs them, never at the start.)
46. **Online without a server of our own and without fees** (amends decision 6): matches run from player to player (WebRTC, rollback). There is a server browser, and whoever opens a game is its server. Open games are found through free public message relays (several at once, none of them ours), private ones by a short code; an invite text that is passed on by hand works when no relay does. No Cloudflare Worker, no TURN relay, nothing that the owner has to host, pay for or sign up to: two networks that cannot reach each other directly are told so. Online work does not wait for the module split any more (amends decisions 2 and 40): its code lives in files of its own (`src/net/`). Items M4-NET-01 to -03, -05 to -07, -10 to -13.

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
status: DONE 543924b (verified review 5f44953: section 158, 489 / 439 / 389 / 89 frames at 0 / 50 / 100 / 450%, 20 taps -60, held -3; verified 2026-12-09 against SmashWiki "Stun (effect)": (400 - p) + 90, minimum 90, mashing -3 frames per input in games after 64; Melee-specific mash value not separately stated, recorded as such in the GDD deviation table; CPU mash waits for M1-CPU)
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
status: DONE 0e893ed (part a getup / roll / attack 0e893ed, verified review 4d5235b, section 159: 34 / 49 / 54 frames below 100%, 59 / 79 / 69 at 100%+, intangible 1-30 / 1-34 / 1-21 and 1-55 / 1-62 / 1-53, attack hits 25-34 / 57-59 with set KB 90; part b ledge jump 350de54, verified review e1474ae. Fox values for every fighter (GDD deviation row, estimate) until per-fighter tables exist)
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
status: DONE (reviewer audit at f24cd33, owner approved 2026-12-13: numbers in GDD "Input latency audit", tool tools/latency-check.js; follow-up M0-INPUT-03)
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

### M0-INPUT-03 Nothing is drawn while a button attack waits for light / heavy
status: DONE 737da3e (spec run 3800224: parts a d086816, b c3947e2, c 354b3bc, e 737da3e; part d = reviewer re-measure with `node tools/latency-check.js` at 3800224: keyboard / touch / pad attack and special change the picture on update 1 for tap and hold (was 3 / 8), GDD latency table updated) Earlier: ASSIGNED c188536 (verify run 5b77197: part e DONE 737da3e; open: part d, reviewer latency re-measure) Earlier: (spec run c188536: part e = REVIEW item 67 (Lucas, section 278, from Backlog 131); part c DONE 354b3bc (verify run 41fb640); part d = reviewer latency re-measure after 62) Earlier: ASSIGNED 14baf7e (spec run 30ee13b: part c = REVIEW item 62 open; part e = Backlog 131 [READY]: endAttack clears the B-reverse window p.bRevT (seam finding, section 278); part d = reviewer latency re-measure after 62) Earlier: ASSIGNED 14baf7e (verify run d2dc634: part a DONE d086816, part b DONE c3947e2; open: c = REVIEW item 62, d = reviewer latency re-measure) (spec run 14baf7e: part a = REVIEW item 59 (Benjamin, section 268): keyboard / pad ground A starts on the press, a held A freezes a started smash at its chargeFrame and charges; part b = item 60 (Benjamin, after 59, section 269): keyboard / pad aerials and specials start on the press, never heavy, B-reverse kept; part c = item 62 (Lucas, section 270): the touch wait draws the smash wind-up from update 1; CPU inputs keep the hold rule (GDD deviations rows "Attack button ..."); part d = reviewer: re-run tools/latency-check.js and update the GDD latency table after 59-62. Harness: tests before section 268 press A / B through the touch buttons. Harper's draft M0-INPUT-03c rejected (it re-described part a).) Earlier: TODO (reviewer plan at spec run 98b8490, owner decision 36: part a = keyboard / pad ground A starts on the press update: a smash flick (pending.flick) or the C-stick starts the smash at once and holding A charges it, else the tilt / jab / dash attack starts at once (no HEAVY_HOLD wait); part b = keyboard / pad aerials and specials start on the press (heavy aerials / heavy specials stay touch-only); part c = touch keeps tap = light / hold = heavy and draws a wind-up pose from the first update of the wait; part d = tools/latency-check.js and the GDD latency table re-measured. Next for Harper: draft part a with the list of tests that hold A to get a heavy (grep `holdFrames` / `groundA(`) Earlier: TODO (owner decision 36, 2026-12-13: Melee behaviour wherever the input allows it, reviewer's choice where it doesn't; ready to spec)
area: input   deps: M0-INPUT-01   size: S
why: M0-INPUT-01 measured the first visible change of an attack or special button at update 3 for a 2-update tap and update 8 when held (budget 1): the move is chosen on release or at HEAVY_HOLD = 8, and nothing is drawn while it waits.
spec: Choose one: (a) draw a wind-up pose from the first update of the wait, keeping frame data as it is; (b) start the light attack on the press and turn it into the heavy one if still held (changes combat timing); (c) accept the delay and record it under GDD deviations.
done when: the owner's choice is applied; for (a) or (b), tools/latency-check.js shows update 1 for the attack and special paths.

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
status: DONE 339f2da (part b M1-MOV-02b verified review 17be435: up-smash out of run brake, section 181; part a DONE 226f87b, verified spec run ec8cd9a: per-fighter runbrake / runturn dur 18/22/15 and 20/24/18 (estimate), shield and grab out of run brake, section 178. Crouch from run: with M1-MOV-05)
area: move   deps: M1-MOV-01   size: M
why: Missing states. In Melee, releasing the stick during run gives a run brake (skid, Fox 18 frames [verify]). Reversing gives a run turnaround (slower, with its own frames). From both you can jump, shield, or crouch (crouch from run is immediate).
spec: States `runbrake` (per-fighter frames, can act with jump, shield, upsmash, grab), `runturn`. Crouch from run cancels into `crouch`. The jump and shield cancels are what make "run → shield → wavedash" work.
done when: tests for the frame lengths and the actionable windows. A run brake into jump is possible on frame 1.

### M1-MOV-03 Walk speeds by stick tilt
status: DONE 41816c1 (part b: keyboard half-tilt modifier "mod" AltLeft / AltRight, STICK.kbHalf 0.5, verified review 5ebfdc2; part a DONE 9d8ca90, verified review 1b4856e)
area: move   deps: M0-INPUT-02   size: S
why: Melee walks at 3 speeds depending on stick deflection (slow/mid/fast) [verify thresholds]. Keyboard walking is always full walk.
spec: `walk` speed = fighter walk × {0.33, 0.66, 1.0} by the `STICK` bands. Keyboard: A/D = full walk; holding a "modifier" key (default `Left Alt`, remappable) = half tilt for walk and tilts.
done when: tests at deflections 0.3/0.5/0.75 give the 3 speeds.
phone: radius of the touch stick.

### M1-MOV-04 Smash turn, tilt turn, pivot
status: DONE 06125c2 (pivot verified review 32315b9, section 183: pivotT PIVOT_FRAMES 10, fsmash slides right 24.3 / 20.2 / 28.7 units Stick / Brick / Zip; tilt turn DONE 582a7d7, verified review 993c207, section 119; smash-turn dash timing left for a later part)
area: move   deps: M1-MOV-01   size: S
why: Melee: a small tilt the other way turns you without moving (tilt turn). A flick the other way at standstill starts a dash (smash turn). A pivot is a 1-frame dash reversal that leaves you standing (allows pivot ftilt/fsmash). `pivot` already appears 6 times in the code: check what it does.
spec: `turn` state (Melee: 11 frames for every character, SmashWiki "Turn"; no walking until it ends, most moves allowed; a pivot = the 1 standing frame of a dash reversal, Melee window 1 frame). A tilt input during turn's first frame = tilt in the new direction. Pivot = a dash flick reversed on the frame the dash starts, giving `standing` facing the new direction with dash momentum (slide).
done when: tests: pivot fsmash moves ≥ 15 units in the old direction while facing the new one.

### M1-MOV-05 Crouch, crawl, crouch-walk exclusion
status: DROPPED for M1 (owner decision 34b: squat / stand-up part a DONE 90e4695 (section 180); the crawl part moved to M2-MECH-01)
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
status: DONE fc23992 (verified review 32e89e8; shield-drop band part b = item 2 of spec run df5712c, section 184: SHIELD_DROP_Y [0.65, 0.75) estimate; platform-drop part DONE 74090b3, verified review 8b8265c, section 132)
area: move   deps: M0-INPUT-02   size: S
why: Ours: down on a soft platform drops through. Melee: a down flick past the platform-drop threshold drops through. Holding down slowly crouches. Shield drop = shield + a down input inside a specific angle and speed window [verify] (the "axe method" and "notch" on GCC). Ours exists (`shield + down`), with an unmeasured window.
spec: Platform drop needs a stick velocity above `STICK.platformDropFlick` within 2 frames. Holding down slowly = crouch on the platform. Shield drop window = Melee notch angles. Keyboard: shield + down = shield drop. Down tapped twice quickly = platform drop.
done when: tests for the slow-down crouch (no drop), a flick drop, shield drop, and a keyboard double-tap drop.
phone: a downward swipe on the stick drops. Holding the stick down slowly crouches. Holding S plus a slow down swipe (into the SHIELD_DROP_Y band) = shield drop; a fast full swipe = spot dodge (spec run df5712c).

### M1-MOV-08 Waveland
status: DONE 3e05f0a
area: move   deps: M0-DEF-04   size: S
why: Melee: an air dodge diagonally onto a platform (rising through it, or falling onto it) lands with wavedash momentum and 10 frames of landing lag. Air dodging down through a soft platform from above can land on it. Check that ours works on soft platforms.
spec: Air dodge collision with soft platforms: an air dodge moving downward or at a sideways angle onto a soft platform lands on it. An air dodge into a platform from below while moving upward passes through.
done when: tests on all 3 battlefield platforms: a diagonal-down air dodge from 30 above lands and slides ≥ 20 units.

### M1-MOV-09 Moonwalk
status: DONE 1c02335 (Lucas, REVIEW item 13, was [READY] Backlog 96, spec run 8c9e894, section 213. Reviewer decision (owner decision 33) on the slide conflict: an ANALOG stick in the lower zone (stickY > STICK.tilt) during an initial dash is the moonwalk zone: no slide, the dash does not end, facing kept; keyboard down while dashing and analog down while RUNNING still slide (section 32 / 213 guards). Harper's draft proposals/rejected/20261212-021633-M1-MOV-09.md failed CI (ANCHOR markers).) Owner decision 34a: complete in M1.
area: move   deps: M1-MOV-01   size: S
why: A Melee technique: during an initial dash, rotating the stick through the bottom to the other side keeps backward momentum while facing forward. It is owner-approved (competitive tech), low priority.
spec: During `dash`, if the stick moves from the dash direction through down to the opposite side without crossing neutral, apply backward acceleration while keeping the dash pose and facing. The speed is capped by the fighter's dash speed × 0.5.
done when: a scripted stick-rotation test moves the player ≥ 20 units backward while `facing` is unchanged.
phone: a curved swipe on the stick through the bottom.

### M1-MOV-10 Ledge drop, ledge hop, ledge-dash
status: DONE 2026-12-05 (owner session: section 126 ledge-dash lands with ledge intangibility left; passes today)
area: ledge   deps: M0-LEDGE-01, M1-MOV-08   size: M
why: Melee ledge options include dropping (down or away), dropping and double-jumping back (ledge hop, for an aerial onto the stage), and ledge-dashing (drop, jump, air dodge onto the stage with invincibility still active from the ledge grab).
spec: Ledge drop keeps ledge invincibility frames if any remain. The jump can be input from frame 1 after the drop. An air dodge onto the stage wavelands. The invincibility carried over is visible in the debug overlay (blue capsule).
done when: a scripted ledge-dash (drop, jump on frame 1, air dodge diagonally toward the stage on frame 2) lands on the stage with ≥ 5 frames of intangibility left.
phone: a down flick, then jump, then S toward the stage within 3 frames. This is hard on touch, and there is no macro (the owner wants real Melee techniques). The jump button (M1-TOUCH-04) and the layout editor (M1-TOUCH-05) make it practical.

### M1-MOV-11 Jumps out of states
status: DONE 786902d (part a 786902d, sections 114 / 162 / 171; part b closed without code at spec run 9c7ab8b: section 191 measures squat, crouch, stand-up, tilt turn, initial dash, dash-back and pivot = full jumpsquat for Stick / Brick / Zip, rebound takes no jump; draft proposals/rejected/*M1-MOV-11.md: the "turn" / "dash" actions it patched do not exist)
area: move   deps: M1-MOV-02   size: S
why: Melee allows jump-cancelling from: run, run brake, shield (jump out of shield), dash (jump from initial dash), crouch (whether directly or only after standing up [verify]), turnaround. Landing lag cannot be jump-cancelled.
spec: A table of states and whether jump cancels them. The implementer checks each state with the table. Shield jump takes jumpsquat normally.
done when: one test per row of the table.

### M1-MOV-12 Ceilings and ceiling tech
status: DONE 8cdff78
area: tech   deps: M1-HIT-02   size: S
why: Melee allows teching a ceiling (stage underside) when launched upward into it. Our stage underside (depth 130) only stops the player.
spec: `ceiltech` action (like walltech, hold the player at the ceiling, 18 frames). Same timing as the wall tech: shield within `TECH_WINDOW` before contact. A non-tech bounces (ceiling bounce at half speed, see M1-HIT-02).
done when: tests: tech within 20 frames → `ceiltech`. A press 30 frames early does not tech. No tech → bounce downward with |vy| ≥ 40% of the incoming speed.

## M1 attacks

### M1-ATK-01 Tilts vs smashes by stick speed (C-stick independent)
status: DONE 6040e77 (verified review 634a977, section 125; note: a flick smash starts when A is released or after HEAVY_HOLD, like every A press)
area: atk   deps: M0-INPUT-02   size: M
why: Owner decision: the tap = light, hold = heavy model stays, and Melee's flick-to-smash is added on top: a stick flick past `STICK.smashFlick` in 2 frames plus A = smash (charge by holding A), so pad players can play the Melee way.
spec: A flick + A within 2 frames = smash in that direction. Slow tilt + A = tilt. A hold of A still charges a smash as now. C-stick smashes unchanged. Keyboard: the direction pressed in the same frame as A counts as a flick.
done when: tests with the analog pad stub: a flick fsmash, a slow ftilt, a flick upsmash, a flick downsmash. The hold-to-charge path still works.
phone: a quick swipe on the stick plus A = smash. Hold A = charge (current behaviour kept).

### M1-ATK-02 Jab combos and rapid jab
status: DONE 71c262d (part a d792440 jab 1 -> jab 2, section 173; part b 8040265 Brick jab 3, section 175; part c 71c262d rapid jab Stick / Zip (held A loops, cycle 3 / 2), verified spec run ec8cd9a, section 176. Rapid-jab finisher (F1: 3 dmg, 40/90, 45 deg) left for M2-FTR kits. Window = estimate, GDD deviations)
area: atk   deps: M0-ATK-03   size: M
why: Melee jab: A, A, A for a 1-2-3 combo for most characters (some have rapid jab when held). Ours: jab is one hit.
spec: `jab2` and `jab3` attacks, each started by an A press during the previous jab's window (frames 4-12 [verify]). Holding A after jab2 = `rapidjab` (multi-hit, from M0-ATK-03) for fighters that have it (Stick: jab, jab, rapid; Brick: jab, jab, finisher; Zip: rapid).
done when: tests: A pressed 3 times in time does 3 different moves. The rapid jab hits every 3 frames while A is held, ending 6 frames after release.

### M1-ATK-03 Dash attack, dash cancel options
status: DONE 14aeda8 (JC up-smash + C-stick up in jumpsquat, kbTapJump; verified spec run 3f4c89c, section 168 promoted; dash-attack route DONE 6e37b33, section 115; JC grab route checked at eaef2d9; JC up-smash re-specified at af870ac after 1 rejection: keyboard up-key tap-jump then A stays an up-tilt, new input field kbTapJump)
area: atk   deps: M1-MOV-01   size: S
why: Melee: A during initial dash = dash attack. During run = dash attack. A smash during initial dash = an upsmash/fsmash out of dash [verify: fsmash out of dash is possible only after a dash-dance flick]. Jump-cancelled upsmash (JC upsmash) out of run.
spec: Implement the routing table: initial dash + A = dash attack. Run + up-flick-A = JC upsmash (jump then upsmash on jumpsquat frame 1). Run + shield then A = JC grab.
done when: a test per route.

### M1-ATK-04 Autocancel windows on aerials
status: DONE 6a2f6d9 (AC_EARLY { nair 2, fair 2, bair 2, uair 2, dair 3 } estimate + late `autocancel` checked in onLand; heavy +7; verified at eaef2d9)
area: atk   deps: M0-ATK-01   size: S
why: Melee aerials have windows (often the start and end) where landing causes only 4 frames of normal landing lag (autocancel). This is core to short-hop pressure.
spec: Per aerial `autocancel: [[0, a], [b, end]]`. Landing inside a window = 4 frames of lag, not the aerial's landing lag.
done when: the golden table lists the windows. A test lands nair inside and outside the window.

### M1-ATK-05 Aerial interruptibility (IASA)
status: DONE d4c1fae (field and interrupt; per-move values come with the M2 kits)
area: atk   deps: -   size: S
why: Melee moves have IASA (interruptible as soon as) frames: after which any action can cancel the rest of the animation. Our moves only end at `startup+active+recovery`.
spec: `iasa` field per move. After that frame, any jump, dodge or attack input ends the move. Default = end of the animation.
done when: the golden table includes IASA. A test interrupts fair at its IASA frame with a double jump.

### M1-ATK-06 Throw directions, throw facing and grab-reversal
status: DONE 4bea8b1 (verified verify run f9f09b9, section 188 promoted; bthrow turns the thrower at the end of the throw action, estimate. Grab-reversal DROPPED: no Melee rule found; depends on each fighter's grab box, M2 kits)
area: grab   deps: M0-GRAB-03   size: S
why: Melee bthrow turns the thrower. Throw directions are relative to facing. A grab reversal (opponent behind you) is possible with certain timing [verify].
spec: bthrow turns the thrower after the throw. Throw angle tables match Melee conventions.
done when: tests for throw angles after a bthrow and the thrower's facing.

### M1-ATK-07 Smash attack charge and release from any frame
status: DONE a3b4da0
area: atk   deps: M0-ATK-02   size: S
why: In Melee the charge freezes on a specific frame of the smash (hold frame). Release happens on the frame A is released (or the max). Our charge starts before startup. Check whether the startup frames count during the charge.
spec: `chargeFrame` per smash = the frame the animation freezes on during charge. Startup before `chargeFrame` plays normally. After release, the remaining startup plays.
done when: a test shows that fsmash released after 20 frames of charge hits at `chargeFrame + 20 + (startup - chargeFrame)`.

### M1-ATK-08 Item-throw-capable A (stub for M2 items)
status: DONE c3f376e (stub; the item-use / item-throw branches come with M2 items)
area: atk   deps: -   size: S
why: In Melee, A while holding an item uses or throws it, and Z throws it. Smash inputs throw it hard. Prepare the input routing before items exist so items don't need to rework attack routing.
spec: `atkRoute(p)` function that decides between move, item use and item throw. For now it always returns a move.
done when: the route function exists and all attack tests pass through it.

### M1-ATK-09 Clank and rebound
status: DONE a279fff (part b verified verify run 618e0c4; part a DONE 18d6dbc, verified spec run 9c7ab8b; item 4 of spec run df5712c, section 186: SmashWiki "Rebound": ceil(0.559 x (dmg + 10)) frames after the stronger hit's hitlag; split at spec run 14ea395 into M1-ATK-09a (rebound action + pose) and M1-ATK-09b (clankCheck, After 09a): no edit file in 4 implementer runs)
area: hit   deps: M0-ATK-04   size: M
why: Melee: grounded hitboxes that overlap each other on the same frame with a damage difference ≤ 9 both "clank": both attacks end, and both players go into a rebound animation (character-specific lag). If the difference is > 9, the stronger one continues and the weaker one stops. Aerial hitboxes pass through other attacks (no clank).
spec: Hitbox-vs-hitbox test each frame between grounded attackers. Clank = both get `rebound` action (frames by damage [verify]), plus a spark VFX and a clank SFX. > 9 = the weaker one rebounds, the stronger one continues and can hit. Air hitboxes never clank.
done when: tests: two jabs at point-blank clank (both rebound). A jab vs fsmash: jab rebounds, fsmash hits. A grounded fsmash vs an aerial: no clank, both can hit (trade).

### M1-ATK-10 Trades
status: DONE dd59664 (verified spec run 707a773: hits queued (queueHit / hitEvents) in the per-player loop and applied after it; section 197 check(). Hit testing still inside the loop: M1-EDGE-12 follows)
area: hit   deps: M1-ATK-09   size: S
why: When two hitboxes hit two hurtboxes on the same frame (no clank), both players take hits ("trade"). Check that the order of `applyHit` calls doesn't let player 0 win ties.
spec: Collect all hits for a frame first, then apply them all. With 4 players this needs a "hit events" list per frame.
done when: a test with symmetric fairs on the same frame: both players take damage on that frame, independent of index order.

### M1-ATK-11 Stale moves and freshness bonus
status: DONE eb6e746 (connect-time fix 650ee38, M1-ATK-11b)
area: hit   deps: M0-HIT-01   size: M
why: Missing. Melee: a 9-entry queue per player of the moves that **hit** (not whiffed, not shielded? [verify: hitting shields also stales in Melee]). Damage is reduced by 0.09, ..., 0.01 per occurrence of the move by queue position. A move not in the queue gets ×1.05. KB uses the staled damage. The queue resets on stock loss [verify].
spec: `p.staleQueue` (exact). The reduction applies to damage before the KB calculation. Throws and pummels count.
done when: tests: 9 fsmashes in a row vs a sandbag: damage goes 16.8, 15.36, ... as per the formula. A fresh move after 9 other moves = ×1.05. The KO targets in the GDD are measured with a fresh move (the test harness clears the queue).

### M1-ATK-11b Stale queue entry at connect time, one per move use (found at review eb6e746)
status: DONE 650ee38
area: hit   deps: M1-ATK-11   size: S
why: eb6e746 defers the queue push to the natural end of the move (`pendingStale`). Measured: a nair that hits and lands mid-move leaves the queue empty, and the leftover entry is pushed later at the end of an unrelated whiffed jab; an fsmash that connects right before its user is KO'd reappears in the queue after the KO (the KO clear runs before the deferred push).
spec: The entry is pushed on the update the move first connects (one entry per use of a move: later hit groups of the same use push nothing and deal the same multiplier as the first). No deferred state survives the move.
done when: section 94 TODO lines "M1-ATK-11b" (nair queued at its hit, nothing added by a whiffed jab; KO'd user's queue empty) pass; the two-group guard (one entry, both hits fresh) and the M1-ATK-11 checks still pass.

### M1-ATK-12 Reverse aerials and B-reversal
status: DONE a8ef874 (B-reverse: special direction locked on the press frame in `p.pending.lock`, back flick on P.t 2-3 turns only; verified review 24fde3b, section 157 promoted. Reverse aerials = existing bair routing. Owner 2026-12-08: no wavebounce)
area: atk   deps: -   size: S
why: Melee: a B special in the air can be turned around by flicking backward on the first frames (B-reverse), which also reverses momentum (Brawl added wavebounce; Melee only has the turnaround [verify]). Back air needs the stick back.
spec: For specials: the stick backward within 2 frames of starting a special turns the player around. In the air, reverse horizontal momentum? Melee: turning only [verify]. Implement turning only.
done when: a test turns neutral-B around with a backward flick on frame 1.

### M1-ATK-13 Double-jump cancel (DJC) for specific fighters
status: DONE 3725f73 (bbcf00b + fix R993-2 3725f73, verified review 634a977: sections 121 and 145)
area: atk   deps: M0-MOV-02   size: S
why: In Melee, characters with "DJC" (Ness, Yoshi, Peach [verify]) can cancel their double jump's rise with an aerial, giving very low aerials. One new fighter (Puff or Twins) gets it. `djCancel` already exists in our code: check what it does.
spec: Per-fighter flag `djc: true`. An aerial during the double jump cancels the rest of the jump's vertical momentum.
done when: test: a DJC fighter's fair 1 frame after a double jump stays within 10 units of its height. A non-DJC fighter rises ≥ 40.

## M1 defense

### M1-DEF-01 Analog shield (light vs hard)
status: DONE 73a265f (M1-DEF-01c DONE 73a265f, verified verify run 85aac0c, section 194 promoted; M1-DEF-01a DONE c30ebe9, verified spec run a1d5b66, section 192 promoted; M1-DEF-01b DONE c8e355b, verified verify run f9f09b9, section 193 promoted; spec run 9c7ab8b, data: SmashWiki "Shield" Melee section + ssbm_utils on_hit.rs, GDD deviations row; split: M1-DEF-01a light key + drain + radius (Lucas, section 192), M1-DEF-01b shield damage / shieldstun / pushback / no light powershield (Lucas, After 01a, section 193), M1-DEF-01c remappable key (Backlog [READY], section 194); Harper drafts M1-DEF-01 / -2 CI-rejected for anchors)
area: def   deps: M0-DEF-01   size: M
why: Melee shields scale with trigger pressure: a light shield is bigger (covers more), drains slower, takes more pushback, and the shield takes more damage per hit [verify]. Keyboard and digital triggers produce a hard shield.
spec: `p.shieldPress` 0.3-1.0 from analog triggers. Shield radius, drain and pushback lerp between the light and hard ends. Keyboard: Shift = hard shield. A second shield key (`;` by default, remappable) = light shield.
done when: tests at press 0.3 and 1.0: radius, drain per frame and pushback differ in the Melee direction.
phone: the S button is hard. Long-press-and-slide-down on S (a vertical slider) gives light shield. This needs M1-TOUCH-05 for space.

### M1-DEF-02 Shield tilting and shield pokes
status: DONE b10c795 (part a 6ec5efa: shieldCentre / shieldPoked; part b b10c795: analog tilt SHIELD_TILT 0.4 x (42 - radius), keyboard never tilts; verified spec run 707a773, section 198 check(); its tilt test re-driven by a stubbed pad)
area: def   deps: M1-DEF-01   size: S
why: In Melee, moving the stick while shielding moves the bubble in that direction, covering a poke. A shrunken shield exposes parts of the hurtbox (shield poke). The shield bubble already shrinks; check that a hitbox can hit a hurtbox outside the bubble.
spec: The shield bubble centre is offset by the stick direction × 0.4 × (max radius − current radius) [verify]. A hit is blocked only if its hitbox circle overlaps the bubble. Otherwise it hits the hurtbox (shield poke).
done when: tests: a 10-HP shield gets poked by a hitbox at head height. Tilting up blocks it.
phone: stick direction while holding S.

### M1-DEF-03 Powershield
status: DONE 721d12b (code; committed under an M1-HIT-11 title, see review 717728e)
area: def   deps: M0-DEF-02   size: S
why: Melee: shielding within the first 4 frames [verify] of a hit (the frames after pressing shield) = powershield: no shield damage, no pushback [verify], and projectiles are reflected. Requires a digital press (hard).
spec: `p.shieldStart` frame counter. A hit within frames 1-4 of shield = powershield: 0 shield damage, half shieldstun [verify], a flash and a distinct SFX. Projectiles reflect (M2).
done when: tests: a hit on frame 2 of shield = powershield. A hit on frame 6 = normal block.
phone: S tap timing.

### M1-DEF-04 Out-of-shield options complete
status: DONE 6cf8881 (part b = reviewer tests: section 257 measures the 10 out-of-shield options against the GDD table at spec run 6cf8881) Earlier: TODO (part a DONE a4eabb1, verified review 9c6b095: only up + A / up + B / Z / C-stick up interrupt jumpsquat, section 170 (dep M1-MOV-11 part a DONE 786902d covers the shield-release jump); part b = the OoS table as reviewer tests after M1-ATK-03, measured in REVIEW.md Backlog 82)
area: def   deps: M1-MOV-11   size: S
why: Melee shield can be cancelled into: jump (then any aerial, upsmash or up-B via jump-cancel), grab, roll, spot dodge, shield drop. Shield can't be cancelled into normal attacks directly.
spec: Write a table of shield exits and frame costs (shield release 15 frames [verify]). Up-B and upsmash out of shield both come through jumpsquat cancels.
done when: tests per option: frames from the end of shieldstun to the first active frame of each OoS option match the table.

### M1-DEF-05 Shield release lag
status: DONE f30ddbf
area: def   deps: -   size: S
why: Melee: letting go of the shield has 15 frames of release lag [verify]. Ours probably releases immediately.
spec: `shieldrelease` action, 15 frames, actionable only by jump? [verify: jump out of shield release]. Grab, roll and spot dodge are not possible from release.
done when: tests: an attack input on frame 1 after letting go of the shield comes out on frame 16.

### M1-DEF-06 Tech chase options and tech-in-place
status: DONE 50067ba (part a DONE a74f38f: getup roll, section 174. part b DONE 87d921f: getupattack, section 177. Part c M1-DEF-06c (Lucas; draft proposals/done/M1-DEF-06c-2.md): knockdown dur 180 (estimate) + CPU picks getup / roll toward / roll away / getup attack at 6% per frame from lying frame 10, section 179)
area: def   deps: -   size: S
why: Melee: tech in place (no direction), tech roll left/right, a missed tech (knockdown) leads to getup, getup attack, roll left/right. Check that each has Melee timing, and that "hold a direction to tech roll" works on keyboard for both players.
spec: Frame data per fighter. Missed tech: knockdown with a bounce frame ("missed tech bounce", vulnerable). The knocked-down player stays down for up to 180 frames [verify] if they don't act, then gets up automatically.
done when: tests per option. Auto getup after the max.

### M1-DEF-07 Ground bounce
status: DONE 717728e
area: hit   deps: M1-HIT-02   size: S
why: In Melee, a tumbling player who hits the ground with downward velocity above a threshold bounces (vertical speed reversed at a reduced value) if they don't tech. Spikes onto the stage cause this bounce.
spec (corrected 2026-12-05 from SmashWiki "Meteor smash"): in Melee only a GROUNDED player meteored with tumble knockback (> 80) bounces off the floor, with 20% less knockback; a meteor on an airborne player does not bounce when they land (missed tech as usual). Weaker grounded meteors keep the victim on the ground.
done when: a grounded player meteored at 80% (13% dmg) rises ≥ 30 units; a weak grounded meteor does not lift; an airborne meteor does not bounce (section 108).

## M1 hit mechanics

### M1-HIT-01 Crouch cancel complete
status: DONE 90e4695 (met by M0-HIT-04 + M1-MOV-05a 90e4695: CC = p.crouching = squat / crouch; ASDI down keeps kb < 80 grounded; checks section 182, spec run df5712c)
area: hit   deps: M0-HIT-04   size: S
why: Crouch cancel exists (2/3 KB). Melee crouch cancel requires the victim to be in `squat` or `crouch`, and the hit still applies hitlag. The "weak hits can't lift you" part is covered by M0-HIT-04.
spec: Tie CC to the squat/crouch states from M1-MOV-05. A crouch-cancelled hit with resulting kb < 80 keeps the victim grounded (no tumble, no lift).
done when: tests: CC at kb 100 = 66.7, tumble false. At kb 130 = 86.7, tumble true.

### M1-HIT-02 Wall bounce and ceiling bounce
status: DONE bfad055 (wall part earlier, ceiling bfad055)
area: hit   deps: -   size: S
why: In the current Backlog (item 2). A tumbling player who hits a wall without teching rebounds. Melee: the rebound reverses the component into the wall at half speed? [verify]
spec: Wall contact in tumble with no tech: kbVx = −kbVx × 0.5, vx = −vx × 0.5. The player stays in tumble. Same for the ceiling with the vertical component.
done when: tests on both walls of both stages: a 120-KB horizontal launch bounces back with |vx| between 40% and 60% of the incoming speed.

### M1-HIT-03 Meteor cancel
status: DONE fdad7b5
area: hit   deps: M0-HIT-08   size: S
why: Melee: after a meteor smash (angle in the meteor band), the victim can cancel the downward momentum with a jump or up-B after an 8-frame lockout from the end of hitlag [verify]. Pressing too early locks out for another 40 frames [verify].
spec: `meteor: true` hitbox flag set by angle. After the lockout, a jump or up-B input cancels kbVy and kbVx and performs the action. An early press (during the lockout) = 40 frames of no cancel.
done when: tests: a jump 8 frames after hitlag = cancel. A jump on frame 3 then again on frame 10 = no cancel.

### M1-HIT-04 Hitbox types: electric, fire, sleep, freeze, bury, stun
status: DONE debb53a (part a M1-HIT-04a DONE 4cf90ce; part b M1-HIT-04b DONE 6b96b78 (verified spec run 8c9e894, section 204); part c M1-HIT-04c freeze DONE c9d5dd4 (verified at 1014e4b, section 205); part d M1-HIT-04d bury DONE debb53a (verified at verify run 3766ab6, section 208); part e M1-HIT-04e DONE 6478b03 (verified spec run 8c9e894, section 209); darkness/fire are visual only. All timers logged estimates, GDD deviations; owner decisions 27, 33, 34a)
area: hit   deps: M0-HIT-02   size: M
why: The new fighters need effects: electric (Volt, ×1.5 hitlag), fire (visual only), sleep (Puff's rest: knocks out to sleep if the victim doesn't get KO'd? [verify: that's sing]; we use sleep as a status from a dedicated move), freeze (ice block, Twins), bury (Golem down-B), stun (paralysis, Shade?).
spec: `effect` field per hitbox: 'normal' | 'electric' | 'fire' | 'sleep' | 'freeze' | 'bury' | 'stun' | 'darkness'. Each has a status timer formula and a pose. Mashing reduces sleep, freeze, bury and stun. Each status has a distinct visual effect.
done when: tests per effect: the status lasts the formula's frames at 0% and 100%, mashing reduces it, and the victim is actionable after.

### M1-HIT-05 Hitbox angle flipping (reverse hit)
status: DROPPED for M1 (owner decision 32b, 2026-12-11: the default stays "away from the attacker centre", which already sends the dsmash back circle backward; per-hitbox `flip` overrides come with the M2 fighter kits that need one. Draft rejected at spec run d7a0cbf)
area: hit   deps: -   size: S
why: Melee hitboxes send toward the attacker's facing by default, but some hit in the direction from the hitbox centre to the victim ("auto-link" or "reverse hit" rules). Our angles are "relative to away from attacker".
spec: Per hitbox `flip`: 'facing' (default), 'away' (direction from the attacker's centre), 'reverse' (toward the attacker). The dsmash back circle uses 'away' so both sides hit outward.
done when: test: dsmash sends a target behind the attacker backward.

### M1-HIT-06 Invulnerable vs intangible
status: DONE d1f95ee (follow-up R854 in pass 85452f3: invincible players cannot be grabbed, trainingReset clears invincible)
area: hit   deps: -   size: S
why: Melee distinguishes intangible (hitboxes pass through, no hitlag) and invincible (hit connects, attacker gets hitlag, victim takes nothing). Respawn and ledge grabs are invincible; rolls and dodges are intangible [verify per case]. Ours has only `intangible`.
spec: `p.invincible` separate from `p.intangible`. Invincible victims cause attacker hitlag, a spark, and no damage. Debug overlay colours: blue = intangible, green = invincible.
done when: tests: attacking a respawning player gives the attacker hitlag. Attacking a rolling one gives none.

### M1-HIT-07 Hitlag shake and SDI window rules
status: DONE ec2be19 (hitlag shake `hitlagShake(p)`, verified review 92d34ed, section 165; the SDI-window part of the title is M0-HIT-06, DONE)
area: hit   deps: M0-HIT-06   size: S
why: In Melee the victim visibly shakes during hitlag (stronger for bigger hits), which is how players know when to SDI. Pillar 3 needs it.
spec: A render offset during hitlag (presentation only): amplitude by damage, horizontal shake for most hits. Nothing in the sim changes.
done when: a render test shows a non-zero offset during hitlag and zero after.

### M1-HIT-08 Respawn platform
status: DONE df85700
area: rules   deps: M1-HIT-06   size: S
why: Ours: a respawn gives 90 frames of intangibility at the spawn point. Melee: the player appears on a floating platform above the stage, invincible, and can stay up to ~5 seconds [verify]. Moving off or attacking leaves the platform. Invincibility lasts 120 frames after leaving.
spec: `respawn` action with a drawn platform. Any input (except a pause) leaves. Max 300 frames. Then 120 frames of invincibility (not intangibility).
done when: tests: the max time on the platform, the leave-on-input behaviour, and the invincibility frames.

## M1 grabs

### M1-GRAB-01 Grab release (ground and air)
status: DONE f13479b (air release `airrelease` f13479b, verified review bdd281c, section 163; ground release b997444, verified review 85452f3)
area: grab   deps: M0-GRAB-01   size: S
why: Melee: escaping a grab normally = grab release: both players pushed apart, the victim in a ground release (both actionable shortly after) or, if the grabber is near the edge, the victim ends up in the air (air release). Ours: a `release` action of 14 frames, probably ground only.
spec: Ground release (SmashWiki "Grab release"): both players 29 frames of lag, pushed apart, no frame advantage. Air release: if the victim's position after release is off the stage, the victim is airborne with a fixed upward velocity and can act.
done when: tests for both cases near the edge and at the centre.

### M1-GRAB-02 Jump-cancel grab and shield grab
status: DONE 3725f73 (993c207 + fix R993-1 3725f73: JC grab keeps the run momentum, slides 6; verified review 634a977, sections 122 and 145)
area: grab   deps: M1-ATK-03   size: S
why: Melee: a grab input during jumpsquat = a standing grab (JC grab), used to grab out of run without a dash grab. A grab from shield = shield grab (a standing grab from the shield state, the best OoS option).
spec: Grab input during jumpsquat cancels the jump into `grab`. Shield + A already grabs. Check its frame timing.
done when: test: run, jump, Z on jumpsquat frame 1 = standing grab (not a dash grab).

### M1-GRAB-03 Grab vs grab, grab immunity, regrab
status: DONE 3789185 (same-frame grabs = lower port, verified review 85452f3. Regrab: Melee has NO regrab immunity (SmashWiki "Chain grab": the 70-frame protection began in Smash 4; owner decision 1), measured by section 190 check() at spec run 14ea395: regrab right after a dthrow and after a grab release works. Draft M1-GRAB-03-2 (20-frame immunity) rejected)
area: grab   deps: -   size: S
why: Melee: two simultaneous grabs = both grab, and the result is a grab clank (both pushed back). A player who escaped a grab can't be regrabbed for a few frames? [verify]
spec (corrected 2026-12-05, SmashWiki "Port"): Melee has no grab clank: same-frame mutual grabs go to the lower port. After a grab release, grab immunity [verify].
done when: tests for a simultaneous grab and for a regrab after release.

### M1-GRAB-04 Pummel speed and pummel damage per fighter
status: DONE d3f3767 (flat 3% per pummel, 24 frames, measured by section 114; pummels are not in the frame-data golden file because they are not attacks)
area: grab   deps: M0-GRAB-03   size: S
why: Pummel = 2 damage every 16 frames for everyone. Melee varies (fast weak pummels, slow strong ones).
spec (corrected 2026-12-05, SmashWiki "Pummel"): in Melee every pummel deals 3% and most last 24 frames, so no per-fighter variety: 3% / 24 frames for all. Stale-move counting of pummels (review 85452f3, SmashWiki "Pummel": "all pummels deal 3%", pummels are used "to restore moves from stale-move negation"): pummels enter the stale queue, their own damage stays a flat 3%.
done when: the golden table includes pummels.

### M1-GRAB-05 Throws at 4 players hit bystanders
status: DROPPED for M1 (owner decision 34c: moved to M3-ENG-07, with 4-player matches)
area: grab   deps: M0-GRAB-03, M3-ENG-01   size: S
why: In free-for-all, a thrown player who hits a bystander damages them. Melee: the thrown victim has a hitbox during the throw [verify].
spec: The thrown body gets a hitbox (dmg = 0.5 × throw damage) for 10 frames after release, hitting anyone except the thrower and the victim.
done when: a 3-player test: a forward throw into a bystander damages them.

## M1 techniques (cross-cutting)

### M1-TECH-01 Wavedash out of shield and out of jumpsquat on all fighters
status: DONE 2026-12-05 (owner session: section 122 wavedashes every fighter from a stand, out of shield and out of a run; passes today)
area: tech   deps: M0-DEF-04, M1-MOV-11   size: S
why: Make sure the standard wavedash chain (jumpsquat → air dodge before leaving the ground = wavedash) works from shield, from run and from dash.
spec: An air dodge input on the jumpsquat frames is buffered to the first airborne frame (Melee behaviour: the air dodge can only start on airborne frame 1). The player's height is under the air dodge's landing threshold, so it immediately lands with momentum.
done when: tests per fighter and per start state: wavedash distance ≥ the fighter's minimum (by traction).
phone: flick up (jump) and press S in the next 3 frames while holding a diagonal-down direction. Hard on touch: allow "jump button + S" (M1-TOUCH-04).

### M1-TECH-02 Shine-style jump-cancellable special
status: DONE 290fc4b
area: tech   deps: M1-MOV-11   size: S
why: Owner approved multishine-style techniques. The reflector move of Volt (M2) must be jump-cancellable on its frame 4 [verify Fox shine: jump-cancel from frame 4]. Build the generic flag first.
spec: Per-move `jumpCancel: [fromFrame, toFrame]`. A jump input inside the window cancels into jumpsquat.
done when: a dummy test move with `jumpCancel: [4, 999]` can be cancelled into jumpsquat on frame 4. Multishine with a 1-frame-perfect script hits 5+ times per second.

### M1-TECH-03 Edge-cancel and ledge-cancel
status: DONE 3b995f4 (edge cancel; ledge-cancel of specials comes with the M2 kits)
area: tech   deps: -   size: S
why: Melee: an aerial landing on the stage edge where the character slides off cancels the landing lag (edge cancel). Some specials can slide off ledges and cancel too.
spec: When a landing-lag state starts on a platform and the player's momentum carries them off the edge, the landing lag ends and the player is airborne (actionable).
done when: test: a fair landed at the edge with outward momentum ends landing lag when leaving the platform.

### M1-TECH-04 Platform cancel and platform fall-through aerials
status: DONE 3e05f0a
area: tech   deps: M1-MOV-07   size: S
why: Melee: holding down during an aerial landing on a soft platform passes through (no landing). Fast-falling through platforms needs down held.
spec: Down held past `STICK.platformDrop` while falling = pass through soft platforms. Not on the main stage.
done when: tests: falling with down held passes through a soft platform. Neutral lands.

### M1-TECH-05 Ledge stall and planking (rules-limited)
status: DONE 53f3b79 (p.ledgeGrabs; the limit itself is M3-RULE-05)
area: tech   deps: M0-LEDGE-01   size: S
why: Melee allows ledge stalling (grab, drop, regrab with invincibility each time). Tournament rule sets limit ledge grabs to 60 in timeouts [verify: LGL rule]. Needed for Competitive presets.
spec: Count ledge grabs per player per match (`p.ledgeGrabs`). The rule set's LGL decides a timeout tiebreak (M3-RULE-05).
done when: the counter is right in a scripted ledge-stall test.

### M1-TECH-06 Crouch-cancel, ASDI down, amsah tech
status: DONE 6cc7ab9 (verified verify run c4378c6, tests promoted; was: ASSIGNED a1d5b66 (Lucas, section 195; draft proposals/done/M1-TECH-06-2.md corrected: measured at a1d5b66 KB 100 / 30 deg with C-stick down + shield flies ~180 units; fix = in-place tech in applyASDI when the DI'd launch angle < AMSAH_MAX_ANGLE 45 (estimate, GDD deviations); crouch cancel and ASDI down below KB 80 already exist (M1-HIT-01)))
area: tech   deps: M0-HIT-06, M1-HIT-01   size: S
why: Melee "amsah tech": ASDI down on a hit plus a tech input = a grounded tech that cancels the launch at low KB. It exists as a consequence of ASDI and teching. Verify it emerges.
spec: No new code if the earlier items are right. Write a test: a 100-KB hit at a 30° angle on a grounded player who holds down (ASDI) and presses shield before the hit: the player techs in place on the ground.
done when: the test passes. If not, the fix goes here.

### M1-TECH-07 Hitlag-based techniques: SDI through, SDI out of multi-hits
status: DONE e17af88 (reviewer test, spec run e17af88, section 221: Stick's held-A jab / jab2 / rapidjab lands 9 hits on a standing training CPU without SDI and 1 with SDI away on every hitlag update; already true at HEAD, no code change)
area: tech   deps: M0-HIT-06, M0-ATK-03   size: S
why: Multi-hit moves (rapid jab, drill dair) give SDI chances on every hit, which is how players escape them. Verify that SDI applies on each hit's hitlag.
spec: A test with a dummy 5-hit move and an SDI flick per hitlag frame: the victim escapes before the last hit.
done when: the test passes.

## M1 CPU

### M1-CPU-01 CPU controller refactor (any slot, any fighter)
status: DONE 72bb174 (all 3 done-when parts checked at spec run 0ee7808: slot-0 CPU plays (section 137 / 3951), no players[1] / p2 in cpuThink, and the slot mirror section 243: a level 9 CPU in slot 0 deals 1170 damage / 12 KOs vs 1158 / 14 from slot 1). Earlier: ASSIGNED 6a14c3b (Benjamin: M1-CPU-01b4 DONE 72bb174, verified verify run d1d38b2 (respawn leave by input, section 152 promoted); part 2b complete, whole-item done-when (CPU in slot 0, grep for players[1] / p2) not yet checked: spec run; M1-CPU-01b2b DONE 94852fc, verified review 9c6b095 (drop through a soft platform by input, section 172), M1-CPU-01b3 DONE 7bdaa5f, verified spec run 6a14c3b (recovery by input, cpuThink pure, section 152 promoted), then M1-CPU-01b4 (respawn leave by input); M1-CPU-01b2 DONE 4af7302, verified spec run af870ac (neutral branch by input, take-offs through jumpsquat); M1-CPU-01b1b DONE e293ec3; M1-CPU-01b1a2 DONE 56a0ac8; M1-CPU-01b1a1 DONE c3278bf; part 2b = b1a1, b1a2, b1b, b2, b3, b4; parts 1, 2a verified earlier)
area: cpu   deps: M0-CPU-01   size: L
why: The CPU code hard-codes `p2`, `players[1]` and `p.id === 1`. 4-player matches need a CPU in any slot against any target.
spec: `cpuThink(p, world)` writes only `p.input`. It never sets velocity, state or timers directly (today some CPU code writes `grabInfo.timer` and `input.jumpPressed`; the timer write becomes mash inputs). Per-slot `p.cpu = { level, mode, target, memory }`. Target selection: the nearest opponent, with a bias toward the highest-% one at level ≥ 7.
done when: tests: a CPU in slot 0 vs a human in slot 1 plays (10+ attacks in 1800 frames). Grep finds no `players[1]` or `p2` in the CPU code. All existing CPU tests pass with the CPU in either slot.

### M1-CPU-02 Reaction time model
status: DONE 27d0454 (verified verify run bcc3bdd; section 185 promoted to check())
area: cpu   deps: M1-CPU-01   size: M
why: The CPU reads the true state immediately. A human reacts to a visible change in about 15-25 frames. Level 1 should react in about 40, level 9 in about 12, level 10 in about 10 with "reads" (predictions from habits).
spec: The CPU sees a delayed copy of the world (`world snapshot` from `reactFrames` ago) for reactive decisions (shielding, punishing, teching reads). It uses current state only for its own body (to avoid self-SDs). `reactFrames` by level: 40, 35, 30, 26, 22, 19, 16, 14, 12, 10.
done when: test: the CPU's shield response to a fsmash comes ≥ `reactFrames` after the smash starts, measured per level.

### M1-CPU-03 CPU levels 1-9 + 10 (Pro) with Easy/Normal/Hard mapping
status: DONE 634a977 (recovery rate checked at spec run 0ee7808, section 244: 57 60 78 88 100 100 100 100 100 100 %, monotonic within 5 points; damage (section 200) and tech rate (section 222) done earlier; no implementer change needed). Earlier: TODO (table, mapping, menu verified 634a977, section 124. Damage part DONE as a check() at spec run d7a0cbf under owner decision 32c (section 200: 16 seeds, <= 10% dips, L10 >= 1.3x L1; measured 3163 3074 3499 3848 4101 4050 4200 4529 4377 4570). Tech-rate part DONE as a check() at spec run e17af88 (section 222: 120 tumble landings per level, 5 17 28 30 49 59 83 91 93 100 %). Left: recovery rate monotonic (reviewer measurement next spec run). Draft rejected at spec run d7a0cbf)
area: cpu   deps: M1-CPU-02   size: M
why: Owner decision 9.
spec: `CPU_LEVELS` becomes 10 entries with tuned fields (aggro, tech, grab, shield, recoverFail, di, sdi, reactFrames, techSkill, edgeguard, comboDepth). Settings migrate: Easy → 2, Normal → 5, Hard → 8. The title shows "CPU Lv 1-10". Existing tests that use Easy/Normal/Hard use levels 2/5/8.
done when: monotonic tests: for each of tech rate, recovery rate and damage dealt per minute vs an idle player, level n+1 ≥ level n (with a tolerance of 5%).

### M1-CPU-04 CPU uses movement tech (level ≥ 7)
status: DONE 52a6cfd (parts: a 3624950 L-cancel rate by level, section 218; b 0d15853 dash-dance at the edge of range, section 227; c 52a6cfd wavedash out of shield after a blocked hit, section 225, verified at spec run 048518d: level 10 27 / 40, level 8 12 / 40, level 5 0)
area: cpu   deps: M1-MOV-01, M1-TECH-01   size: M
why: A Pro-level CPU must dash-dance in neutral, wavedash out of shield, and L-cancel.
spec: Level ≥ 7: L-cancel rate 50/75/95/99% for levels 7/8/9/10. Dash-dance at the edge of the opponent's range. Wavedash OoS when shield is pressured at level ≥ 8.
done when: tests: the L-cancel rate over 100 aerials by level. Dash-dance frames in neutral > 20% of frames at level 10.

### M1-CPU-05 CPU DI and SDI by level
status: DONE 3aee9bf (verified verify run c4378c6, tests promoted; was: ASSIGNED 14ea395 (Benjamin item 6, section 189: survival DI chance max(0, (level - 3) / 7), combo DI at level >= 8 for KB < 100. SDI out of multi-hits split off: no multi-hit move exists yet, it comes with M1-TECH-07 / the M2 kits))
area: cpu   deps: M0-HIT-05, M0-HIT-06   size: S
why: Only Hard DIs today.
spec: Survival DI (perpendicular, toward the stage centre/up) with probability by level (0 for 1-3, rising to 1.0 at 10). Combo DI (away from the follow-up) at level ≥ 8. SDI out of multi-hits at level ≥ 6.
done when: test: the KO % vs a level-10 CPU is ≥ 10 points higher than vs level 1 for fsmash.

### M1-CPU-06 CPU edgeguarding
status: DONE a196380 (part a M1-CPU-06a ledge hog b416ba3 (section 224, also measures the SD rate); part b M1-CPU-06b offstage fair / bair c71d5f4 (section 228); part c M1-CPU-06c stand and punish the getup / roll a196380 (section 229, verified at verify run 0df3eb2; the wait lasts only while the hanging target is intangible + 8 updates, owner decision 33)) (after M1-CPU-01: CPU controller in any slot)
area: cpu   deps: M1-CPU-01   size: M
why: The CPU only recovers. It doesn't edgeguard. At level ≥ 6 it should: hog the ledge (grab the ledge when the opponent is recovering low), jump out with an aerial, or wait for a ledge getup punish.
spec: Edgeguard options with weights by level: ledge hog, offstage fair/bair, stand and punish the getup. Never goes offstage below the stage depth without a double jump left (no self-destructs: SD rate < 2% at level ≥ 5).
done when: tests: a level 9 CPU hogs the ledge against an up-B recovery 50% of the time or more. SD rate measured over 50 edgeguard attempts.

### M1-CPU-07 CPU combos and tech chases
status: DONE 8c5bfe6 (parts a 9a66903, b 9d17443, c 8c5bfe6 DTC_RANGE per thrower / victim, verified at spec run 0ee7808, section 239 promoted). Earlier: ASSIGNED 048518d (part a M1-CPU-07a tech chase DONE 9a66903 (section 233); part b M1-CPU-07b Stick dthrow -> short-hop nair DONE 9d17443 (verified at verify run 4be40be, section 235). Reviewer decision (owner decision 33): the done-when range is 25-50 % instead of 30-60 %: measured at 9a7e996, from 55 % a Stick dthrow victim lands in knockdown with its hitstun cleared, so no true combo exists there (the tech chase covers it). Part c M1-CPU-07c per-thrower / per-victim tables DTC_RANGE (Stick / Brick / Zip, measured at spec run 048518d) = Benjamin, REVIEW item 31, section 239, Harper's draft) (after M1-CPU-01: CPU controller in any slot)
area: cpu   deps: M1-CPU-02   size: M
why: The CPU doesn't follow up after a hit. A level 10 CPU should do simple combos (dthrow → aerial), and tech chase (wait, react to the tech option, punish).
spec: A combo table per fighter: (starter, % range, follow-up). Tech chase: on a knockdown, wait at the predicted position and react to the option with reactFrames.
done when: tests: a level-10 Stick CPU lands a 2+ hit true combo after a dthrow at 30-60% in ≥ 30% of attempts. Tech chase success ≥ 40% at level 10.

### M1-CPU-08 CPU shield behaviour and OoS punishes
status: DONE 6a56274 (part c M1-CPU-08c out-of-shield grab verified at verify run 650f8d9, section 253, with the stand-in; the real fsmash target is rechecked with the M2 frame-data kits) Earlier: ASSIGNED 7bcc32a (spec run 0ee7808, reviewer decision under owner decision 33 (test method): no Stick move is unsafe on shield today, so the punish logic is tested with a stand-in: a level 8 CPU blocks a move made unsafe for the test (its recovery raised so the attacker has >= 15 frames left after shieldstun at grab range) and punishes it out of shield >= 70 % of 20 trials; the real fsmash target returns with the M2 frame-data kits. Next for Harper: M1-CPU-08c.) Earlier: ASSIGNED 7bcc32a (part b M1-CPU-08b level >= 8 shield drop on soft platforms DONE 286a549 (verified at verify run dff0eeb, section 217). Spec run 8c9e894 measured: no Stick move is punishable out of shield today: after a blocked jab / ftilt / utilt the attacker has 0 / 3 / 5 frames left (grab hits on frame 7), and after a blocked fsmash / usmash / dsmash (8-10 frames left) shield pushback leaves the two 61-95 units apart (grab reach 54; a jump-OoS aerial does not reach). The fsmash target in 'done when' needs longer Melee-like smash recovery or another OoS option first: revisit with the frame-data audit / M2 kits. The level >= 8 shield drop on platforms may be drafted alone as M1-CPU-08b. Draft proposals/rejected/M1-CPU-08.md.) (after M1-CPU-01: CPU controller in any slot)
area: cpu   deps: M1-DEF-04   size: S
why: The CPU shields by chance. It doesn't punish a shielded unsafe move.
spec: After shieldstun, if the opponent's move has more remaining frames than the CPU's fastest OoS option, punish with it (level ≥ 5). Shield drop on platforms at level ≥ 8.
done when: test: blocking a Stick fsmash, a level-8 CPU punishes it with an OoS option ≥ 70% of the time.

### M1-CPU-09 CPU ledge options by level
status: DONE 6af14c5 (parts verified: a c9478a3 section 215; b 6af14c5 level 10 ledge-dash when covered 40/40, verified at spec run 9a7e996, section 219) (after M1-CPU-01: CPU controller in any slot)
area: cpu   deps: M1-MOV-10   size: S
why: CPU ledge options are uniform random after a random wait.
spec: Level ≥ 7: avoid options that the opponent covers (if the opponent stands at the ledge with a ready attack, choose roll or ledge jump). Level 10 uses ledge-dash.
done when: a test with an opponent "covering" the getup: a level 10 CPU chooses getup < 20%.

### M1-CPU-10 CPU training modes extension
status: DONE 7ba7e2d (parts a-f all verified: a 45c959c, b f4edc2d, c d292777, d a80ef9a, e dd8c6db, f 7ba7e2d; sections 211, 214, 216, 220, 223, 226)
area: cpu   deps: M1-CPU-01   size: S
why: The training CPU modes are stand, shield, jump, attack, cpu. Melee practice needs more: "DI in, DI out, random tech, tech in place, tech left, tech right, shield + OoS option, fox-trot, run away, recover high/low".
spec: Pause-menu training options split into CPU behaviour, DI behaviour, tech behaviour, and shield options. Each is a separate cycle button.
done when: tests per option: e.g. tech left = 100% tech left in 20 trials.

## M1 input

### M1-INP-01 Input buffer policy
status: DONE 5fdd24d (keyboard: no buffer, section 120; touch: 3-frame A / B buffer, section 120)
area: input   deps: -   size: S
why: Melee has no general input buffer (the exceptions are specific, e.g. jump input during jumpsquat [verify the full list]). Inputs pressed during lag are lost. Check how `pending` and `attackQueued` behave: if they buffer more than Melee, it changes feel.
spec: Write down every buffer we have (touch `attackQueued`, `pending`, etc.). Keep only Melee buffers. Touch buffers stay (owner: phone must be playable), but limited to 3 frames and only for touch.
done when: a test: on keyboard, A pressed during the last 3 frames of landing lag does nothing. On touch it comes out on the first actionable frame.

### M1-INP-02 Full button remapping
status: DONE 4e333e4 (M1-INP-02e Controls-screen Pad set verified at spec run 0ee7808, section 238 promoted. Reviewer decision (owner decision 33): the taunt binding comes with the taunt action in M3-ART-06 (no taunt exists in M1); pad Start stays button 9 (owner has no pad, decision 2026-12-08).) Earlier: ASSIGNED 048518d (spec run 048518d: M1-INP-02c DONE d181910 (section 236, verified at verify run 0df3eb2); M1-INP-02d DONE f67a829 (item 33, section 237, verified at verify run 9cb8e40); M1-INP-02e the Controls screen's Pad set with pad-button capture = Lucas, item 34, section 238, Harper's draft; left after these: modifier / taunt bindings (no taunt action exists). Earlier: part 1 DONE 0d1d63c: activeKeymap / bindingConflicts / settings.bindings, section 136; part 2 DONE 2cebb50: keyboard Controls screen `#controls` / `m-controls`, section 154 (not yet in MENU_ITEMS.menu); left: pad bindings, light shield / modifier / taunt actions, pad navigation inside the Controls screen + m-controls in MENU_ITEMS. Spec run 9a7e996: M1-INP-02c pad button bindings (settings.bindings.pad, activePadMap) = [READY] Backlog 113, section 236; M1-INP-02d analog pad trigger light shield = [READY] Backlog 114, section 237; M1-INP-02e Controls-screen pad capture = Next for Harper; the pad navigation of the Controls screen (MENU_ITEMS.controls) and m-controls in MENU_ITEMS.menu exist at 9a7e996; taunt waits for a taunt action (none exists))
area: input   deps: -   size: M
why: Backlog item 1 and owner decision 14.
spec: A "Controls" screen per input type (keyboard per player, pad per slot). "Press a button" capture for each action (jump, A, B, shield, grab, light shield, modifier, start, C-stick up/down/left/right on keyboard, taunt). Conflicts are flagged. Reset to defaults. Stored in `settings.bindings`.
done when: tests: remapping jump to `KeyI` makes `KeyI` jump and `KeyW` not jump. A conflict shows a warning. Persisted after reload.

### M1-INP-03 Tap jump toggle
status: DONE 634a977 (verified review 634a977: section 127; menu toggle comes with M1-INP-02)
area: input   deps: -   size: S
why: Melee always has tap jump (up on the stick = jump). Many players turn it off in later games. On phone the stick flick up is the only jump, unless a jump button is added (M1-TOUCH-04).
spec: `settings.tapJump[slot]` on/off (on by default). Off = stick up does not jump, so up-tilts and up-B are easier.
done when: test: with tap jump off, stick up + A = utilt with no jump.

### M1-INP-04 C-stick on keyboard
status: DONE 6158211 (verified review 89b40b1, section 128: numpad 8/4/6/2 = P1 C-stick in 1-player; deviation: the numpad, not the arrows, because the arrows move P1 in 1-player; held-key ASDI is M1-TOUCH-03b)
area: input   deps: M1-INP-02   size: S
why: The C-stick is a gamepad-only input. Keyboard players can't do C-stick aerials or C-stick smashes.
spec: `I/J/K/L` would conflict with the current J (A), K (B) and L (shield). Defaults: the arrow keys are P1's C-stick in 1-player matches; in 2-player matches (where P2 uses the arrows) P1's C-stick is numpad 8/4/6/2. Remappable (M1-INP-02).
done when: test: the C-stick key gives an fsmash with no stick input.

### M1-INP-05 Gamepad hot-swap and slot assignment
status: DROPPED (owner 2026-12-08: no gamepad and will not get one)
area: pad   deps: M1-CPU-01   size: S
why: The first pad = P1, the second = P2. With 4 players we need a per-slot assignment: press Start on a pad to join a slot.
spec: A "press Start to join" flow on the character select screen (M3-UI-01). Pads keep their slot through disconnect/reconnect within a match (paused on disconnect, Melee-like "controller unplugged" pause).
done when: tests: unplugging a pad mid-match pauses the game. Replugging resumes control of the same slot.

### M1-INP-06 GameCube adapter mappings
status: DROPPED (owner 2026-12-08: no gamepad and will not get one)
area: pad   deps: -   size: M
why: Melee players use GameCube controllers through adapters (Mayflash, the official Nintendo adapter in PC mode). Their browser mappings are non-standard (axes on unusual indices, triggers as axes from −1 to 1).
spec: A mapping table by gamepad id string for the common adapters (Mayflash "MAYFLASH GameCube Controller Adapter", "Nintendo Co., Ltd. Wii U GameCube Adapter", and the 8BitDo GameCube variants [verify ids]). Calibrated stick ranges (GameCube sticks reach ~0.8, so the full-range scale must be applied). A calibration screen as a fallback.
done when: tests with stub gamepad ids: each mapping's A, B, X, Y, Z, L, R, analog triggers, stick and C-stick land in the right inputs.

### M1-INP-07 Gamepad rumble
status: DROPPED (owner 2026-12-08: no gamepad and will not get one)
area: pad   deps: -   size: S
why: Melee has rumble on hits. Pads in browsers support `vibrationActuator.playEffect('dual-rumble')`.
spec: Rumble on taking a hit (strength by KB), on a shield break and on a KO. `settings.rumble[slot]` on/off (on by default).
done when: a test stubbing `vibrationActuator` counts calls with the expected magnitudes.

## M1 touch

### M1-TOUCH-01 Touch control audit at 4 phone sizes
status: DONE f88db67 (review 3520e42: .btn box-sizing: border-box; tools/browser-check.js with CDP safe-area insets 47 / 47 / 21: every touch button, the joystick, #czone and #pausebtn inside the safe area at 844x390, 667x375, 932x430, 915x412, 1024x768, 1180x820, no overlaps; now a browser-check failure. Before: safe-area part: viewport-fit=cover and env(safe-area-inset-*) on #ui / #czone / #pausebtn exist since the 12-06 batch; measured at 5f44953 with CDP safe-area insets 47 / 47 / 21: #attack and #zbtn reach 6 px into the right inset at all 6 sizes because .btn is 80 px wide (content-box border) in 74 px grid columns; tools/browser-check.js TODO line "M1-TOUCH-01:". no longer blocked: tools/browser-check.js checks every touch control inside the viewport and non-overlapping at 844x390, 667x375, 932x430, 915x412, 1024x768, 1180x820 since review 634a977, all pass; left: safe-area insets via env(safe-area-inset-*) and viewport-fit=cover; the 3-row button grid now covers the right Battlefield platform at 667x375)
area: touch   deps: -   size: S
why: Only 844x390 and 667x375 are checked. Common sizes also include 932x430 (iPhone Pro Max), 915x412 (Android), 1024x768 (tablet landscape) and 1180x820 (iPad). Notches and home indicators take space (safe areas).
spec: Add these sizes to browser-check. Use CSS `env(safe-area-inset-*)` for the button positions.
done when: browser-check passes at 6 sizes, with every touch button inside the safe area.

### M1-TOUCH-02 Separate Z (grab) button
status: DONE 55d98f2 (verified review 634a977: section 127; tools/browser-check.js touch part: inside the viewport, no overlap, at 6 sizes)
area: touch   deps: M1-TOUCH-01   size: S
why: Owner decision 7. Grab on touch is S + A. Shield-grab is fine, but a standing grab while not shielding, and a JC grab, need their own button.
spec: A "Z" button next to S. It obeys all grab rules (standing grab, dash grab, JC grab, item throw later).
done when: browser-check: the Z button is visible and inside the viewport at all sizes. A tap test grabs.

### M1-TOUCH-03 C-stick swipe zone
status: DONE 877ced9 (part 1 a6c9761 swipe = one C-stick flick, section 131; part 2 877ced9 held swipe / numpad = held C-stick for ASDI, section 150; verified review 8b8265c)
area: touch   deps: M1-TOUCH-01   size: M
why: Owner decision 7. Touch players can't do C-stick smashes, C-stick aerials or C-stick ASDI.
spec: A swipe area (default: the right of the screen above the A/B buttons, semi-transparent). A swipe in a direction = a C-stick flick in that direction for 1 frame (re-armed by lifting). Its size and position are editable (M1-TOUCH-05).
done when: tests: a right swipe on the ground = fsmash. In the air = fair. On the last hitlag frame = ASDI.

### M1-TOUCH-04 Jump button
status: DONE 55d98f2 (verified review 634a977: section 127, short hop 91 / full hop 197)
area: touch   deps: M1-TOUCH-01   size: S
why: Flicking up to jump makes short hops and wavedashes hard on touch, and conflicts with up-tilts.
spec: An optional "J" button. With it on, tap jump on the touch stick can be turned off. Tap = short hop if released before the end of jumpsquat (Melee behaviour).
done when: tests: a 2-frame tap = short hop, holding = full hop.

### M1-TOUCH-05 Touch layout editor
status: DONE [ASSUME-GOOD] 2026-12-08 (owner: assume good until a real-device issue)
area: touch   deps: M1-TOUCH-02, M1-TOUCH-03, M1-TOUCH-04   size: L
why: Owner decision 7: move, resize and opacity.
spec: An editor screen from Settings → Controls → Touch layout. Drag each control (stick, A, B, S, Z, J, C-zone, pause), pinch or slider to resize (60%-160%), opacity slider (20%-100%), "reset to default". Saved per screen aspect ratio class (phone, tablet). Controls can't overlap or leave the safe area.
done when: browser-check: drag the A button 100 px, reload, it's still there. An overlap is rejected.

### M1-TOUCH-06 Haptics
status: DONE [ASSUME-GOOD] 2026-12-08 (owner: assume good until a real-device issue)
area: touch   deps: -   size: S
why: Owner decision 7: vibration. `navigator.vibrate` works on Android Chrome. iOS Safari doesn't support it [verify for iOS 18+].
spec: Vibrate on button presses (5 ms, optional), on taking hits (strength → length 10-40 ms), on a KO (80 ms). `settings.haptics` on/off. Feature-detect.
done when: a test stubbing `navigator.vibrate` counts calls.

### M1-TOUCH-07 Touch stick: floating vs fixed, deadzone, dash radius
status: DONE 3596e10 (verified review 89b40b1, section 131: settings.touchRadius 30-80, touchDeadzone 0-0.4, touchStick fixed / floating; the sliders come with the M1-INP-02 part 2 Controls screen)
area: touch   deps: M0-INPUT-02   size: S
why: The touch stick is fixed. Many mobile fighters use a floating stick (it centres where the thumb lands).
spec: `settings.touchStick` fixed / floating. Floating: the centre is where the touch starts inside the left half of the screen. Stick radius, deadzone and dash threshold sliders, mapped to the `STICK` table.
done when: browser-check: the floating stick centres where the touch starts.

### M1-TOUCH-08 Pad attached to a phone
status: DONE [ASSUME-GOOD] 2026-12-08 (owner: assume good until a real-device issue)
area: touch   deps: -   size: S
why: Owner decision 7. The touch UI hides while a pad is connected; check this on Android Chrome with a Bluetooth pad (the Gamepad API needs a button press to expose the pad).
spec: Show a "Press any button on your controller" hint when a touch device has no pad connected but the user picks "Controller" in settings.
done when: browser-check with a stub pad on a touch emulation hides the touch UI and shows it again on disconnect.

## M1 engineering and performance

### M1-PERF-01 Perf harness
status: DONE [ASSUME-GOOD] 2026-12-08 (owner: assume good until a real-device issue)
area: perf   deps: M0-RENDER-01   size: M
why: G7 needs a measurable budget. The floor devices (Snapdragon 665, iPhone 11) are not available to the agents.
spec: `tools/perf.js` (Playwright): runs a scripted 4-player match (or 2-player until 4P exists) with CPU throttling ×4 (as a proxy for the floor device) at 844x390. Records per-frame sim time and render time (from `performance.now` hooks the game exposes in a debug flag), 95th percentile. Fails when sim p95 > 2 ms or render p95 > 8 ms.
done when: the harness runs in CI and in `tools/check.sh` when Playwright is installed. Baseline numbers in the GDD.

### M1-PERF-02 Allocation-free hot path
status: DONE [ASSUME-GOOD] 2026-12-08 (owner: assume good until a real-device issue)
area: perf   deps: M1-PERF-01   size: M
why: Per-frame allocations in `update` and `render` cause GC pauses (visible as stutters on phones).
spec: Object pools for particles, blood, decals and trails. Reused arrays for hitboxes and hurtboxes. No closures created per frame in hot loops.
done when: the allocation counter from M0-RENDER-01 shows < 50 allocations per frame in steady state.

### M1-PERF-03 Render caching
status: DONE [ASSUME-GOOD] 2026-12-08 (owner: assume good until a real-device issue)
area: perf   deps: M1-PERF-01   size: S
why: Stage geometry, background and HUD frames that don't change are redrawn every frame.
spec: Draw the stage and background to an offscreen canvas once per stage and resize. HUD numbers redraw only when they change.
done when: draw calls per frame drop by ≥ 30% from the baseline.

### M1-PERF-04 Blood decal cap
status: DONE [ASSUME-GOOD] 2026-12-08 (owner: assume good until a real-device issue; decals already capped)
area: perf   deps: M1-PERF-02   size: S
why: Decals accumulate until reset. A long match could build thousands.
spec: Cap decals at 400. Bake old ones into the stage cache canvas (M1-PERF-03) instead of dropping them, so they stay visible.
done when: a 36,000-frame fuzz run keeps decals ≤ 400 with no visible loss.

### M1-ENG-01 Constants table and units doc
status: DROPPED for M1 (owner decision 34b: units section written in GDD.md 2026-12-05; the CONST grouping / no-inline-literal part is folded into M2-ENG-01)
area: eng   deps: M0-HIT-03   size: S
why: Physics constants are spread out (top-level constants, `FIGHTERS`, `ACTIONS`, inline literals).
spec: Group the global constants in one `CONST` object. Each fighter's stats in `FIGHTERS` reference documented fields. Write a units section in the GDD (world units, frames, degrees).
done when: grep finds no inline physics literal in `update()` except 0, 1 and −1.

### M1-ENG-02 State machine table
status: DONE 2331301 (verify run 41fb640: M1-ENG-02f verified, all state families done; spec run c188536: M1-ENG-02e DONE d2225c8 (REVIEW item 51, section 259); open: M1-ENG-02f = REVIEW item 61, Lucas; M1-ENG-02 is DONE when item 61 is verified) Earlier: ASSIGNED 30ee13b (spec run 30ee13b: M1-ENG-02e = REVIEW item 51 respecified with a 5th block: DTC_RANGE stick.brick / brick.stick / brick.brick = -1, the down-throw follow-ups the Melee landing rule breaks (measured); section 239 follows the table in the code; Lucas. 02f = item 61 open) Earlier: ASSIGNED 14baf7e (verify run d2dc634: M1-ENG-02e HELD, needs spec run: M1-CPU-07c fails with its spec, BS 4/12 and SB 6/12; 02f open) Earlier: ASSIGNED 14baf7e (spec run 14baf7e: hit family M1-ENG-02e = REVIEW item 51 respecified (Lucas, section 259; the M1-CPU-07b / 07c checks now count a hit in the landing lag of a hitstun landing as a combo); ledge family M1-ENG-02f = item 61 (Lucas, section 267: endLedge(p), ledgeT reset); grab family M1-ENG-02g: no code needed, releaseGrab is the exit and all 4 invariants hold, guard section 271. M1-ENG-02 is DONE when items 51 and 61 are verified; then M2-ENG-01 opens (reviewer harness step first).) Earlier: ASSIGNED 98b8490 (HELD, needs spec run: the edit broke M1-CPU-07b / 07c at eca8ae9; M1-ENG-02e = REVIEW item 51, Lucas, section 259: endHitstun(p), landing in non-tumble hitstun above LAND_CANCEL_SPEED 2.63 ends it (SmashWiki Hitstun); after it: ledge / grab families, one per pass) Earlier: TODO (M1-ENG-02d DONE 391345c, verify run at 1b01fbb, section 252; Harper drafts M1-ENG-02e, the hit family, next) Earlier: TODO (M1-ENG-02c DONE 31375db, verify run at 5200829: endAttack(p), section 251; Harper drafts M1-ENG-02d, the defense family, next) Earlier: ASSIGNED 1887e79 (open: 42 = M1-ENG-02c, Lucas, section 251. M1-ENG-02b DONE c6af681; part 2 by family, reviewer plan: each family gets an exit function and its invariants in the fuzz; the guard invariants (state in STATES, no ledge on the ground, no shield with an attack / action / in the air, no jumpsquat in the air, ...) all hold at 0ee7808, section 242 check. M1-ENG-02b movement family exit at the end of simStep = Lucas, REVIEW item 37, section 242 TODO; M1-ENG-02c attack family endAttack(p) = REVIEW item 42, section 251; then defense / hit / ledge / grab families, one per pass (Harper drafts M1-ENG-02d next).) Earlier: TODO (part 1 DONE 08172bd: STATES + deriveState + p.state at the end of simStep, verified review 08172bd, section 148; part 2 next: one state family authoritative per pass, starting with movement) Owner decision 34a: complete in M1.
area: eng   deps: -   size: L
why: Player states are spread across flags (`action`, `attackType`, `ledge`, `helpless`, `hitstun`, `tumble`, `jumpsquat`, `pending`, `shielding`...). Adding 13 fighters on top of flags will produce impossible combinations.
spec: A single `p.state` (exact) string from a documented list, with entry/exit functions and a transition table that lists which inputs each state accepts. Flags that remain must be derived or orthogonal (timers, counters). Migrate incrementally: one family of states per pass (movement, attacks, defense, hit, ledge, grab).
done when: a test asserts every frame that `p.state` is in the list, and a "no impossible flag combinations" invariant check (e.g. not `ledge && onGround`, not `shielding && attackType`) runs in the fuzz.

### M1-ENG-03 Event bus for presentation
status: DONE 4000953 (verified at review 4000953: section 90 promoted, strengthened with a forced KO)
area: eng   deps: M0-SIM-01   size: M
why: The sim calls SFX, particles and shake directly. Determinism and replays need the sim to emit events and presentation to consume them.
spec: `emit(type, data)` from the sim into a per-frame event list. Presentation (`SFX`, particles, blood, shake, flash, rumble, haptics) subscribes and runs after `update()`. The sim never reads presentation state.
done when: grep finds no `SFX.`, `spawnParticles`, `spawnBlood` or `MUSIC.` calls inside `update()` and its callees. A test runs the sim with presentation disabled and gets identical state.

### M1-TEST-01 Scenario DSL for tests
status: DONE 2026-12-05 (owner session: `scenario()` helper in tests/sim.js; 12 existing tests in sections 103-136 use it with byte-identical output on HEAD and on the scratch build)
area: test   deps: -   size: M
why: `tests/sim.js` is 2,100 lines of hand-built setups. Hundreds of new items need short, readable setups.
spec: A helper `scenario({ stage, p: [{ fighter, x, y, hp, state }], frames: [inputs per frame] })` returning a trace. Used for all new tests.
done when: 10 existing tests are rewritten with it, unchanged results.

### M1-TEST-02 Long-run soak test
status: DONE 2026-12-05 (owner session: section 122 soak test, 2 x 18,000 frames, passes today)
area: test   deps: -   size: S
why: Fuzz runs 5000 frames. Leaks and slow drift show up over longer runs.
spec: A 10-minute (36,000-frame) CPU-vs-CPU match on each stage with rendering. It checks memory (array lengths of particles, blood, decals, trails, events) stays bounded, and that no player ever ends up in an impossible state.
done when: the test runs in < 60 s headless and passes.

## M1 edge cases (bug hunt)
Each item is a scenario the reviewer turns into a test first. If the test passes at HEAD, mark the item `DONE <sha> (no bug)`. If it fails, the implementer fixes it. These are the places where "it works" usually turns out not to.

### M1-EDGE-01 Simultaneous KOs
status: DONE 9a358b2
area: rules   deps: -   size: S
spec: Both players cross a blast zone on the same frame on their last stock. Melee: the player who was hit... [verify]: a "simultaneous KO" leads to sudden death. Our current code: whoever is processed first loses. Expected: a draw handled as sudden death (Casual) or a tiebreak (M3-RULE-02).
done when: a scripted double-KO gives sudden death or the tiebreak, independent of slot order.

### M1-EDGE-02 Both players grab the same ledge on the same frame
status: DONE 2026-12-05 (owner session: section 111 measures it and passes today; kept as a regression check)
area: ledge   deps: -   size: S
spec: Expected: the lower slot index wins? Melee: [verify] port priority. Document the rule (port priority is Melee-accurate) and test it. With 4 players and rollback, it must be deterministic.
done when: a scripted test gives the same winner every run.

### M1-EDGE-03 Grab at the blast zone and throws offstage
status: DONE 2026-12-05 (owner session: section 111 measures it and passes today; kept as a regression check)
area: grab   deps: -   size: S
spec: A player grabs an opponent while both are on the ledge-edge with the victim's body past the edge. A back throw sends the victim offstage; a victim whose position after release is below the stage surface must not get stuck inside the stage body (walls since `2b3e990`).
done when: tests: no player ends up inside the stage body after any throw at either edge on any stage.

### M1-EDGE-04 Shield break offstage and on a platform edge
status: DONE 2026-12-05 (owner session: section 111 measures it and passes today; kept as a regression check)
area: def   deps: -   size: S
spec: A shield break launches the player upward. Offstage (a shield break from an attack while shielding on a soft platform near its edge) the dizzy player may fall to their death: that's Melee-accurate. Check that the dizzy state doesn't freeze in mid-air and that the player still falls.
done when: test: a shield break on a platform edge with the player displaced off it: the player falls and the dizzy continues on landing.

### M1-EDGE-05 Pause during hitlag, charge and grab
status: DONE a1d5b66 (emerged; measured spec run a1d5b66: charge held through a 30-update pause keeps its counter and fires on the release update, a release during the pause fires on the first update after resume, section 196; pause during hitlag section 111)
area: menu   deps: -   size: S
spec: Pausing during hitlag, smash charge, a grab hold, a ledge hang, or the countdown must resume exactly where it left off. Pausing must not let the player release a charge input without it counting (input edges across pause).
done when: tests: the state hash before pause = the state hash after resume (with no frames advanced); a charge held through the pause and released after resume fires on the release frame.

### M1-EDGE-06 Tab hidden and rAF throttling
status: DONE e44fc76 (local part, verified at spec run 9a7e996, section 232: visibilitychange pauses a playing match, lastTime reset, 0 updates on the first frame back; the online part belongs to M4 netplay items)
area: eng   deps: M0-SIM-03   size: S
spec: When the tab is hidden, rAF stops. On return, the accumulator could hold seconds of time. Expected: auto-pause when hidden (local matches), no catch-up burst. Online (M4): hiding the tab must not stall the remote player; show a warning and keep sending inputs from a timer at reduced fidelity, or disconnect after 10 s.
done when: browser-check: hide the page for 5 s, show it again: the game is paused and no more than 4 updates ran on return.

### M1-EDGE-07 Window resize and orientation change mid-match
status: DONE 74448ec (reviewer test, spec run 74448ec, section 230: the state after 600 updates of a CPU match is identical with and without 10 resize events on both stages; the world is WORLD_W x WORLD_H constants, so no code change. Re-check when M2-STG-00 adds moving platforms: the resize handler rebuilds `platforms`)
area: ui   deps: -   size: S
spec: `resize` calls `getPlatforms()` on every resize (`window.addEventListener('resize', () => { platforms = getPlatforms(); })`). If platforms ever depend on time or motion (M2 stages), recalculating on resize would teleport them. Also: the sim must not depend on the window size at all.
done when: test: the state hash after 600 frames is identical with and without 10 resize events in between.

### M1-EDGE-08 Gamepad disconnect mid-input
status: DONE 74448ec (reviewer test, spec run 74448ec, section 231: a stub pad removed mid-hold (stick + shoulder buttons, shielding) releases every input on the next update; no code change. The match-pause part depended on M1-INP-05, DROPPED)
area: pad   deps: -   size: S
spec: A pad disconnected while holding shield, charge or a direction: inputs must release (not stay stuck down). With M1-INP-05, the match pauses.
done when: test with a stub pad removed mid-hold: on the next frame the player's inputs are all released.

### M1-EDGE-09 Multi-touch conflicts
status: DONE 74448ec (reviewer test, spec run 74448ec, section 234: a synthetic multi-touch sequence on the real touch elements (stick + A + B, A-to-B slide, six fingers, touchcancel on the stick, B and the C-stick) leaves every touch input and P1's input released; no code change)
area: touch   deps: -   size: S
spec: Holding the stick while tapping A and B at once, sliding a finger from A to B, a third finger, a touch starting on a button and ending on the stick area, `touchcancel` (e.g. a notification arriving). No stuck button, no ghost input.
done when: browser-check with synthetic multi-touch sequences: after all fingers are lifted, every touch input is false.

### M1-EDGE-10 Rematch state leaks
status: DONE 2380b66
area: rules   deps: -   size: S
spec: After a match: start a rematch and compare every player field with a freshly started match (same settings). Known risks: `staleQueue`, `ledgeGrabs`, `wallJumped`, decals, slowmo, duck timers, `cpuLedgeWait`, training stats.
done when: test: the state hash at frame 0 of a rematch equals that of a fresh start.

### M1-EDGE-11 Settings change mid-pause
status: DONE c08f068 (fxRandom for particles / blood / decals / shakes / noise; verified review 8b8265c, section 130)
area: menu   deps: -   size: S
spec: Changing fighter, stage or rules must be impossible mid-match (only from the menu). Changing audio, video and control settings from the pause menu (M3-UI-02) must apply immediately with no effect on the sim.
done when: tests: a sim hash is unaffected by changing audio/video settings mid-pause.

### M1-EDGE-12 Hit on the frame a move ends or an action starts
status: DONE 7e7797a (verified verify run 130f1f9: hitCircleList + hitSnap, one hit pass after all players step; section 201 passing; was ASSIGNED Benjamin, REVIEW item 1, from Harper's draft M1-EDGE-12-2: hitbox snapshot in the loop, one hit pass after it, stepAction hits queued; section 201 (roll / spot-dodge windows identical for both slots). Ledge-grab and landing rows: re-measure after it lands)
area: hit   deps: -   size: S
spec: Order-of-operations bugs: a hit arriving on the same frame the victim starts a roll (intangible from frame 4: the hit should land), the same frame a ledge grab happens (the grab gives intangibility next frame? or this frame? [verify]), the same frame a player lands (landing lag vs hitstun).
done when: a table of each case with the expected Melee outcome and a test per row.
finding (owner session 2026-12-05): slot order shifts timed windows by a frame. A roll (intangible 4-16) hit by a jab from the other slot: P1 rolling is hit on roll frames 3 and 17+, P2 rolling on frames 3-4 and 18+ (P2's action timer has not advanced yet when P1's hitbox is tested, because hits are applied inside the per-player loop). Same root cause as M1-ATK-10 (P1 wins ties): fix both with one hit pass after every player has stepped, then re-measure the frame-data golden file.

### M1-EDGE-13 Zero-damage and zero-KB hits
status: DONE 2026-12-05 (owner session: section 102 fuzz passes today; kept as a regression check)
area: hit   deps: -   size: S
spec: Moves or items with 0 damage (wind boxes, some throws' first frames) or 0 KB must not divide by zero, must not create NaN angles, and must not set tumble.
done when: fuzz with a dummy 0-damage/0-KB move added: no NaN.

### M1-EDGE-14 Extreme percent
status: DONE 7d80480
area: hit   deps: -   size: S
spec: At 999% (cap percent at 999 as in Melee), knockback is huge. Check that the victim leaves the blast zone without tunnelling through a wall (stage body) on the way (swept collision for high speeds) and that hitlag doesn't overflow.
done when: tests: at 999% a jab into a wall is a wall bounce or KO, never passing through the stage body; percent never exceeds 999.

### M1-EDGE-15 High-speed tunnelling through platforms
status: DONE fe48bf1
area: move   deps: -   size: S
spec: A player falling at max fast-fall speed + KB (e.g. a spike at 300%) may pass through thin soft platforms (12 units) or the main surface (18 units). Use swept collision (segment vs platform top) for landings.
done when: test: a spike at 300% onto Proving Grounds' main surface lands or bounces, never ends below it.

### M1-EDGE-16 CPU stuck states
status: DONE af56027 (spec run 0ee7808, section 245: 0 / 100 CPU-vs-CPU matches stuck, every stage in STAGE_KEYS (battlefield, fd), 9 pairings, levels 1-10). Earlier: ASSIGNED af56027 (CPU-vs-CPU stuck detector, section 137, comes with [READY] item 50; the P2-CPU detector in section 114 passes today)
area: cpu   deps: M1-CPU-01   size: S
spec: A CPU that doesn't act for 600 frames while not in hitstun, not dead and not in training "stand" mode is stuck. Run 100 seeded CPU-vs-CPU matches and detect it.
done when: 0 stuck CPUs in 100 matches on every stage.

### M1-EDGE-17 Input on the countdown and after GAME
status: DONE 2026-12-05 (owner session: section 111 measures it and passes today; kept as a regression check)
area: rules   deps: -   size: S
spec: Inputs during the 3-2-1 countdown must not move or attack (Melee: they don't), but holding shield or charge buttons on GO must register as presses only if pressed after GO? Melee: holding a button through GO counts as held [verify]. After GAME!, no further damage or KOs count.
done when: tests for both.

### M1-EDGE-18 Respawn on an occupied platform
status: DONE 2e8b91c
area: rules   deps: M1-HIT-08   size: S
spec: Two players KO'd close together respawn on the same frame: their respawn points must differ (4 respawn points per stage). A respawn point occupied by a living player in the way: the respawn platform still appears (players can overlap).
done when: test: two simultaneous respawns get different positions.

### M1-EDGE-19 Long press on phone UI (context menus, text selection, zoom)
status: DONE [ASSUME-GOOD] 2026-12-08 (owner: assume good until a real-device issue)
area: touch   deps: -   size: S
spec: Long-pressing a touch button on iOS Safari can open the text selection loupe or a context menu; double tap can zoom. CSS `user-select: none`, `-webkit-touch-callout: none`, `touch-action: none` on the game area, and the viewport `user-scalable=no` (or equivalent handling) must be present.
done when: browser-check asserts the CSS properties on every touch control and the canvas.

### M1-EDGE-20 Audio after the phone locks or a call interrupts
status: DONE [ASSUME-GOOD] 2026-12-08 (owner: assume good until a real-device issue)
area: audio   deps: -   size: S
spec: iOS suspends AudioContexts on lock or a call. On return, the context must resume on the next user gesture, and the music must not burst-play queued notes.
done when: a test stubbing an AudioContext `suspended` → `running` transition schedules no notes in the past.

## M1 animation and readability (pillar 3)


### M1-EDGE-21 Sliding off the edge ends a grounded-only action
status: DONE e9ef191
area: hit   deps: -   size: S
why: found at spec run d7a0cbf while checking M1-ATK-10's rejections: a player lying in knockdown at the edge with leftover knockback slides off and falls the whole way in 'knockdown' (a CPU starts a techroll in mid-air), unable to act, and loses a stock. Only 'landing' and 'shieldrelease' end when the player leaves the ground today.
spec: owner decision 32d: leaving the ground ends knockdown, getup, getupattack, jabreset, tech, techroll, roll, spotdodge, landing, shieldrelease; the player falls normally (jumps kept, not helpless).
done when: section 199: each of these pushed off the edge has no action 3 updates later and keeps its air jump; the level-2 CPU case too; M1-ATK-10's KO check passes with M1-ATK-10 applied.
### M1-ART-01 Pose set for every new movement state
status: DONE 603d480 (M1-ART-01b turn and moonwalk poses, verified at verify run cc13fc6, section 76: nearest other state 12.5 / 16.2 units, 0 shared pairs) Earlier: ASSIGNED 0ee7808 (audit at spec run 0ee7808, section 76 now samples initialdash, run, pivot, squat, standup (80 states, 0 shared); only the standing tilt turn (= idle, 0.9 units) and the moonwalk (= squat, 0.9) lack a pose: M1-ART-01b = Lucas, REVIEW item 38, section 76 TODO. Reviewer decision (owner decision 33): meteor cancel is a jump / up-B and keeps those poses; there is no ground-bounce mechanic in the game (a missed tech is knockdown, sampled); crawl moved to M2-MECH-01 (owner decision 34b).) Earlier: TODO (Harper's draft M1-ART-01a rejected at spec run 048518d: section 76 already samples 75 states incl. runbrake / runturn / slide / teeter with 0 shared poses; a redraft must first add the unsampled states (turn `p.turnT`, pivot `p.pivotT`, moonwalk `p.moonT`, initial dash vs run, waveland landing slide) to section 76 and give poses only to those that collide; poses ship with each state's item: run turnaround (item 37), ceiling tech (item 38), teeter (item 13) are in their specs and section 76 checks them; squat / crawl / run brake / moonwalk / respawn-platform poses wait for those blocked items) Owner decision 34a: complete in M1 (audit, missing poses for existing states, moonwalk with M1-MOV-09); crawl pose moves with M2-MECH-01.
area: art   deps: M1-MOV-01..12   size: M
spec: Distinct poses for: initial dash (leaning, one leg up), run (cycle), run brake (heels dug in, body leaning back), run turnaround, turn, squat, crawl, teeter (arms windmilling), shield release, rebound (arms thrown back), waveland slide, moonwalk (feet sliding backward), ceiling tech, ground bounce, meteor cancel (a jump with a dip), respawn platform stand.
done when: the pose distinctness test (M0-TEST-02) covers each new state with no new collisions.

### M1-ART-02 Status effect visuals
status: DONE 90c0da7 (part a 4881f34, verified at spec run e17af88, section 210; part b 90c0da7, verified at verify run dcdab20, section 212; shapes per owner 2026-12-08, no Melee reference data)
area: art   deps: M1-HIT-04   size: S
spec: Sleep (floating Z's, eyes closed if the head has eyes: a closed-line), freeze (an ice block outline around the body, light blue), bury (body drawn half below the ground line with dirt marks), stun (sparks orbiting the head), electric hit (body flashes with a skeleton-style outline for 4 frames, a Melee reference). All with colourblind-safe shapes, not colour only.
done when: render tests per status.

### M1-ART-03 Shield visual: tilt, light shield, powershield
status: DONE a84e799 (verified verify run 130f1f9: alpha x (1 - 0.5 x shieldLight), section 203 passing; powershield part DONE 89b40b1, section 139; tilt drawn by M1-DEF-02b b10c795; light-shield part = Lucas, REVIEW item 3, section 203: alpha x (1 - 0.5 x shieldLight))
area: art   deps: M1-DEF-01..03   size: S
spec: The bubble moves with the tilt, is larger and more transparent for a light shield, flashes white with a ring on a powershield.
done when: render tests.

### M1-ART-04 Hitlag freeze and impact frames
status: DONE 1b52185 (verified review 89b40b1, section 134: IMPACT_KB 120, impactT 2, settings.reduceFlash also drops the KO flash; the hitlag victim shake is M1-HIT-07; the menu toggle comes with the M3 accessibility UI)
area: vfx   deps: M1-HIT-07   size: S
spec: During hitlag both players hold their pose (already true?), the victim shakes (M1-HIT-07), and strong hits (kb > 120) get a 2-frame impact frame (a high-contrast flash of the two players only, respecting reduced-flashing settings).
done when: render tests: impact frame appears only above the KB threshold and not in reduced-flashing mode.

### M1-ART-05 Directional influence indicator in training
status: DONE fd6e818 (verified review 89b40b1, section 135: diShowT 60, grey dashed baseLaunch and yellow launch lines)
area: hud   deps: M0-HIT-05   size: S
spec: In training, show the launch line (where the victim would fly with no DI) and the actual DI'd line for 60 frames after a hit, for learning DI.
done when: training render test shows two lines after a hit with DI.

## M1 HUD and game feel

### M1-HUD-01 Percent counter Melee behaviour
status: DONE 98e87af (verified review 89b40b1, section 129: p.hpShown rolls up over 6 updates in simStep, presentation only)
area: hud   deps: -   size: S
spec: Melee's percent shakes on hit (exists), changes colour gradually from white to yellow to red to dark red (exists in steps), and shows decimals? Melee shows integers. Also add the "percent rolls up" animation when damage is taken (counting up over 6 frames) as presentation only.
done when: a render test of the count-up.

### M1-HUD-02 Countdown and GO
status: DONE dad0a6d (verified review 89b40b1, section 138: goFlash counted in simStep, numbers and GO! scale in; announcer = M3-AUD-03)
area: hud   deps: -   size: S
spec: Large "3, 2, 1, GO!" text with a scale-in animation, an SFX per number (exists), and the announcer later (M3-AUD-03).
done when: render test of each number's frame.

### M1-HUD-03 Timer display
status: DONE 4ea3c04 (verified review 89b40b1, section 129: TIME_LIMIT 8:00, matchFrames, fmtClock mm:ss.cc, red pulse in the last 600 frames; what 0:00 does is M3-RULE-02)
area: hud   deps: M3-RULE-02   size: S
spec: A timer at the top centre (mm:ss.cc as in Melee), red and pulsing in the last 10 s.
done when: render test.

### M1-HUD-04 Training panel expansion
status: DONE 7c751e5 (part 4 M1-HUD-04d input display toggle + stick box verified at 1014e4b, section 207; part 1 DONE 902b2e4: percent setter + speed, section 133; part 2 DONE 8b8265c: combo damage, section 151; part 3 DONE 7b351fb: frame advantage `Adv: +N`, section 153; all parts done) Owner decision 34a: the input display is built from `p.input` now, without M3-REP-05.
area: hud   deps: -   size: S
spec: Training panel adds: damage of the last combo, frame advantage, the CPU's percent setter (set to any percent from the pause menu), the speed setting (×0.25, ×0.5, ×1: presentation slow-down of the whole sim, local only), and the input display toggle.
done when: tests for the percent setter and the speed setting.

## M1 extra mechanics found while writing M2 kits
The kit sheets in Appendix F need these mechanics. Each must work before the first fighter that uses it.

### M1-HIT-09 Hitbox interpolation (no skipping)
status: DONE 36516c2
area: hit   deps: -   size: M
why: Fast swings (Blade's fair, Lancer's dsmash, Zip's side-B) move a hitbox circle 30+ units per frame. Testing only the circle's current position skips targets between frames. Melee interpolates hitboxes between frames (each active hitbox is a capsule from its last position to its current one [verify]).
spec: `activeHitboxes` returns capsules (previous centre → current centre, radius r) from the second active frame onward. `hitTest` uses capsule vs capsule.
done when: test: a dummy hitbox moving 60 units per frame past a target hits it; a slow move's reach stays within ±2 of its current value (all reach tests unchanged).

### M1-HIT-10 Grounded-only and aerial-only hitboxes
status: DONE d504f91
area: hit   deps: -   size: S
why: Some hitboxes only hit grounded targets (Golem's head slam bury) or only aerial ones (anti-air hits). Rest's hitbox and some throws need special targeting.
spec: Hitbox `targets: 'all'|'ground'|'air'`.
done when: tests for each flag.

### M1-HIT-11 Fixed knockback (set knockback)
status: DONE 2425be7
area: hit   deps: M0-HIT-01   size: S
why: Melee has "weight-dependent set knockback" (wdsk): a fixed knockback regardless of percent, used for shine, multi-hit links and spikes. Volt's shine (80/0 fixed) and every multi-hit move's linking hits need it.
spec: Hitbox `setKB: n` replaces the percent part of the formula: KB = ((((10 × setKB / 20) + 10) / 10 × ... [verify the Melee wdsk formula]). The kit sheets' "0/0" multi-hit entries are setKB small values that hold the victim in place.
done when: tests: a setKB hit gives the same KB at 0% and 150%; it still depends on weight.

### M1-HIT-12 Command grabs and hitbox-triggered grabs
status: DONE fb6fb75
area: grab   deps: M0-GRAB-02   size: M
why: Ogre's side-B and up-B, Mimic's inhale and Hook's tether are grabs started by a hitbox, not by the grab button. They beat shields and can't be teched.
spec: Hitbox `grab: { action: 'chokeslam'|'inhale'|... }`: on contact with a non-intangible target, start the grab action for both players. Grab immunity rules (M1-GRAB-03) apply.
done when: test: a dummy command grab beats shield and starts its action.

### M1-HIT-13 Armor and super armor
status: DONE 88c2702 (threshold compared with the staled damage dealt)
area: hit   deps: M0-HIT-02   size: S
why: Brick's fsmash armor (frames 4-9, threshold 12) and Mimic's stone (up to 25) need an armor system. Melee has no general armor except a few moves (Bowser's ... [verify]); the owner allows it as fighter design.
spec: Per move `armor: { frames: [a, b], threshold: n }` (super armor if threshold is Infinity). Armored hits deal damage and hitlag but no knockback or hitstun. Hits over the threshold apply normally.
done when: tests at threshold − 1 and threshold + 1.

### M1-HIT-14 Reflectors and absorbers
status: DROPPED for M1 (owner decision 34b: moved to M2-MECH-02, with the first projectile)
area: hit   deps: M2-ENG-03   size: S
why: Volt's shine reflects; Glitch's bucket absorbs; powershield reflects.
spec: Per move `reflect: { frames, mult, speedMult }` and `absorb: { frames, max }`. A reflected projectile changes owner and direction, damage × mult (max ×2.5 total after repeated reflections).
done when: tests: one reflection, two reflections (capped), one absorb.

### M1-ATK-14 Landing hitboxes
status: DROPPED for M1 (owner decision 34b: moved to M2-MECH-03, with the first fighter that has a landing hit)
area: atk   deps: M0-ATK-01   size: S
why: Some aerials have a hitbox on landing (Melee's Peach dair landing hit, Ice Climbers' dair). Puff's dair and Mimic's stone need it.
spec: Per aerial `landingHit: { dmg, bkb, kbg, angle, r }` active on the first landing-lag frame.
done when: test: landing during the aerial triggers the hitbox once.

### M1-ATK-15 Turnaround moves and moves that change facing
status: DONE f1488c5
area: atk   deps: -   size: S
why: Blade's bair turns Blade around (Marth bair). Some smashes hit behind first. Each needs a `turn` frame.
spec: Per move `turnOn: frame`: facing flips on that frame. Hitbox dx values after the flip use the new facing.
done when: test: Blade bair leaves Blade facing the other way.

### M1-ATK-16 Charge storage for specials
status: DROPPED for M1 (owner decision 34b: moved to M2-MECH-04, with the first special that stores charge)
area: atk   deps: -   size: S
why: Hook's hook toss, Golem's punch and Shade's needles store charge across actions (Samus/DK/Sheik).
spec: Per special `charge: { max, store: true, cancel: ['shield', 'jump', 'roll'] }`. The stored level is part of the player's sim state (for determinism) and shown as a small meter or an effect on the fighter.
done when: test: charge to 50%, cancel with shield, later release fires at 50%.

### M1-MOV-13 Multiple air jumps with decreasing heights
status: DONE 0af98af (section 206: `airJumpHeights` + `airJumpVel(p)`, stand-in fighter; owner decision 34a)
area: move   deps: M0-MOV-02   size: S
why: Puff and Mimic have 5 air jumps, each lower than the previous.
spec: Per fighter `airJumpHeights: [h1, h2, ...]`.
done when: test: Puff's 5 jumps rise by the listed heights ±2 units.

### M1-MOV-14 Crawl and low profile states for new fighters
status: DROPPED for M1 (owner decision 34b: moved to M2-MECH-01, with the Slick / Shade kits)
area: move   deps: M1-MOV-05   size: S
why: Crawlers (Slick, Shade) duck under high attacks like the current crouch (the haymaker low-profile rule). The `isLowProfile` rule should come from the hurtbox shape, not a state name list.
spec: Low profile = the hurtbox capsule's top is below a threshold height (from the GDD: the haymaker fist height). Remove state-name checks.
done when: tests: crawling Slick ducks the haymaker; a standing one doesn't.

### M1-GRAB-06 Grab escapes and mash visuals
status: DONE 0d7cfdd (struggle shake per mash press, `p.struggleT` 6 frames; verified review 24fde3b, section 156 promoted; touch mash section 130)
area: grab   deps: M0-GRAB-01   size: S
spec: While grabbed, mashing makes the victim visibly struggle (a shake per mash input). Touch: tapping any button or wiggling the stick mashes.
done when: render test shows the shake per mash; a touch mash reduces the grab timer like a key mash.

## M2 tooling

### M2-ENG-06 Fighter data validation
status: DONE 7d45cb8 ([MANUAL] owner session 2026-12-22: kitErrors() in src/sim/kit.js, section 391)
area: test   deps: M2-ENG-02   size: S
why: 16 kit files with hundreds of numbers: a typo (a negative active frame, an angle of 3600, a missing pose) should fail fast.
spec: A schema check run by the harness: every required move exists, frames are positive integers, active ranges are inside the total, angles in 0-360 or 361, hitbox radii 2-80, every state has a pose.
done when: a scratch kit with an error fails with a readable message naming the file, move and field.

### M2-ENG-07 Pose and hitbox editor (debug tool)
status: TODO
area: eng   deps: M2-ENG-02   size: L
why: The `P` key pose viewer exists. Building 13 kits by editing numbers blind is slow. An in-browser editor (debug flag only) helps the implementer and the owner.
spec: Debug-only screen: pick a fighter and move, scrub frames, see the pose and hitboxes, drag joints and hitbox circles, and export the changed values as a JSON snippet to paste into the kit file. It never writes files itself.
done when: browser-check opens the editor with the debug flag; it's unreachable without the flag.

### M2-ENG-08 Move list generator
status: DONE 9583920 ([MANUAL] owner session 2026-12-22: sections 401-403)
area: docs   deps: M2-ENG-02   size: S
spec: A tool script generating the README's fighter tables and M4-DOC-02's in-game move list from the kit files, so docs never drift from the data.
done when: the generated README tables match the kit files in a test.

## M4 networking extras

### M4-NET-11 Network condition simulator (debug)
status: DONE e8a0dda ([MANUAL] owner session 2026-12-23: section 495)
area: net   deps: M4-NET-01   size: S
spec: A debug setting that adds artificial latency, jitter and packet loss to the local transport, for testing rollback in the browser without two machines.
done when: with 100 ms of added latency, the measured round trip in the connection display rises by 100 ± 10 ms.

### M4-NET-12 Rollback visual smoothing
status: DONE e8a0dda ([MANUAL] owner session 2026-12-23: sections 495 and 497)
area: net   deps: M4-NET-01   size: M
why: Rollbacks make characters teleport visually when a prediction was wrong.
spec: Presentation-only smoothing: when a player's rendered position jumps by more than 8 units after a rollback, the renderer blends from the old drawn position to the new one over 3 frames. The sim is unaffected. Hits and KOs are never delayed visually.
done when: render test: a forced rollback with a 40-unit correction draws intermediate positions; the sim hash is unchanged.

### M4-NET-13 Online input display and connection stats
status: DONE e8a0dda ([MANUAL] owner session 2026-12-23: src/net/echo.js, section 495)
area: net   deps: M4-NET-06   size: S
spec: An optional overlay: ping, rollback frames per second, the largest rollback in the last 10 s, packet loss %, and the remote player's input display.
done when: browser-check shows the overlay with a simulated network.

---

# M2: Content (fighters, stages, items, cosmetics)

## M2 engineering prerequisites

### M2-ENG-01 Module split (owner decision 2)
status: ASSIGNED b0e0abe (spec run b0e0abe: Benjamin = ak (247, section 472: spec fixed, the first call of getPlatforms runs before `let matchFrames`; golden re-measured after the Secret Forest); Lucas = ar (250, section 475), as (251, section 476); [READY]: am (232), u (206), at (253), au (256, section 489), av (257, section 490), aw (258, section 491)) Earlier: ASSIGNED 7f302bd (verify run f327cd0: part s DONE ed4a07c (section 354 promoted); Lucas = M3-REP-05f; Earlier verify run 4fe10b5: part af DONE 4b7b4f3 (section 370 promoted); spec run 7f302bd: part aq DONE dfcc401 (section 449 promoted); Lucas = af (220, section 370), s (204, section 354); Benjamin = ak (247, section 472, after M2-STG-07d); [READY]: am (232), u (206), ar (250, GROUND_ONLY_ACTIONS, section 475), as (251, VERSION, section 476), at (253, TOUR_KEY, after s, section 478)) Earlier: ASSIGNED cf72a06 (verify run cf72a06: part ao DONE b6d38c3 (section 410 promoted); Lucas = aq) Earlier: ASSIGNED b45e28f (verify run b45e28f: aq edit rejected once (01x/01af guards required SPECIAL_COLOR in index.html; fixed in tests), aq retry Lucas, ao Benjamin; Earlier: ASSIGNED ab00f16 (verify run ab00f16: part ap DONE b6d85a2 (section 448 promoted); Lucas = aq) Earlier: ASSIGNED 93e1506 (verify run 93e1506: part aj DONE 103a7c2 (section 375 promoted); Lucas = ap) Earlier: ASSIGNED 70ea893 (verify run 70ea893: part ai DONE 931e193, ap moved to Lucas; spec run 31b0448: part an DONE c466c3f (section 409 promoted); Lucas = ai (224), aj (228); ap, aq, ao, am, af, s, u still [READY]; ak next for Harper) Earlier: ASSIGNED a3e4c31 (spec run a3e4c31: Lucas = an (236, section 409), ai (224, section 374), aj (228, section 375); new parts ap (TRAVEL -> menus.js; Backlog 244, section 448) and aq (SPECIAL_COLOR, WIRE_COL -> fx.js; Backlog 245, section 449) [READY]; ao, am, af, s, u still [READY]; ak next for Harper) Earlier: ASSIGNED 1b1d529 (verify run 1b1d529: part ah DONE 18f749f (section 373 promoted); Lucas = an (236); ao etc. still [READY]) Earlier: ASSIGNED 72b749b (spec run 72b749b: part al DONE 31c9f1d (section 381 promoted); part ah (223, section 373) rejected 4 times by a tools/check.sh bug (the item-ID regex `(-[0-9]+[a-z]?)?` cut "M2-ENG-01ah" to "M2-ENG", which matched 01al's entry: "already has an [IMPLEMENT] entry"), regex fixed to `[a-z]*`, ah stays with Lucas unchanged; Lucas = ah (223), an (236, section 409); ao (237) still [READY]) Earlier: ASSIGNED 973327c (spec run 973327c: part ae DONE 64795b8 (section 369 promoted); Lucas = al (231, section 381), ah (223, section 373); new parts an (STUCK -> cpu-dice.js; Backlog 236, section 409) and ao (HUD_FACE -> new src/data/hud.js; Backlog 237, section 410) [READY]; ak (getPlatforms into src/sim/stage.js) next for Harper, after 230 / 234 / 235) Earlier: ASSIGNED 1cd0d30 (verify run c75e88d: part ac DONE 792142a (section 372 promoted); verify run 3714c0e: part ag DONE 1123026 (section 371 promoted); spec run 1cd0d30: part ad DONE 1263f27 (section 368 promoted); Lucas = ag (221), ac (222), ae (219); new parts al (SNAP_RING, MAX_STEPS_PER_FRAME -> const.js, SAVESTATE_KEYS -> training.js; Backlog 231, section 381) and am (VIEW -> stages.js; Backlog 232, section 382) [READY]; ak (getPlatforms with arguments into src/sim/stage.js) next for Harper) Earlier: ASSIGNED a3ef1e4 (verify run 06eb88f: part t DONE e710da2; spec run: part o DONE 4961186 (REVIEW item 200, section 350 promoted); Lucas = t (205), ad (218); new parts ac (src/sim/stage.js: surfaceY, arenaForm, arenaWarn, loaded alone by its test; section 372; replaces Harper's CI-rejected draft), ah (TOUCH_BUFFER, GAME_KEYS -> input.js, 373), ai (IMPACT_KB, MAX_DECALS -> fx.js, 374), aj (STATES, SPECIAL_MOVES -> actions.js, 375) = Backlog 222-224 / 228 [READY]; s, u, ae, af, ag still [READY]; part ak (getPlatforms(stageKey, mf) into stage.js) next for Harper) Earlier: ASSIGNED dfcdfa2 (verify run d130825: part ab DONE bada5b8 (REVIEW item 213, section 363 promoted); spec run: part y DONE 9eb9396 (REVIEW item 210, section 360 promoted); Benjamin = ab (213) -> z (211) -> o (200); Lucas = aa (212); new parts ad (world size + base physics -> const.js, section 368), ae (limb lengths -> arms.js / legs.js, 369), af (REACH, STEP_IN, JAB_END, SLIDE_HIT, KO_CREDIT_* -> moves.js, 370), ag (START_STOCKS, TIME_LIMIT -> const.js, After ad, 371) = Backlog 218-221 [READY]; s, t, u = Backlog 204-206 [READY]; ac (src/sim/stage.js) next for Harper) Earlier: ASSIGNED acb70b7 (verify run: parts r DONE f4c71a4 and w DONE 7ceea92 (sections 353 / 358 promoted); Benjamin = x (209) -> y (210); Earlier ff8895e: part v DONE 181dd1d (section 357 promoted); spec run: parts n DONE f2ed7cd and p DONE ecca275 (REVIEW items 194 / 201, sections 344 / 351 promoted); Benjamin = v (207) -> w (208); Lucas = r (203); parts o, s, t, u, x, y = Backlog 200 / 204-206 / 209 / 210 [READY]; new parts z (src/sim/hit.js: meleeKB, setKB, hitlagFrames, staledDamage and the 4 status-length functions, the first sim module (split step 3), loaded alone by its test; After w; section 361), aa (BIND_ACTIONS, BIND_SETS / BIND_SET_NAMES, PAD_BIND_ACTIONS -> src/data/input.js; section 362), ab (MOONWALK_*, STAGE_DEPTH / BODY_HALF_W, WALL_BOUNCE, SLOPE_SNAP, SQUAT / STANDUP_FRAMES, HEAVY_HOLD, DJ_CANCEL -> const.js under MELEE_SCALE; After v; section 363) = Backlog 211-213 [READY]; part ac (src/sim/stage.js) next for Harper) Earlier: ASSIGNED c913f62 (spec run: part k DONE 5e7c891 (REVIEW item 191, section 341 promoted); Benjamin = parts l (192) -> n (194) -> p (201); parts o, r, s, t, u = Backlog 200 / 203-206 [READY]; new parts v / w / x / y (owner decision 34b: the scalar physics constants into src/data/const.js: v = MELEE_SCALE, KB line, AMSAH_MAX_ANGLE, LAND_CANCEL_SPEED; w = sleep / bury / freeze / stun lengths; x = shield / defence line .. ROLL_DIST; y = PROJ_*, POWERSHIELD_REFLECT, DASH_ATK_SPEED, LEDGE_ line, CLANK_RANGE) = Backlog 207-210 [READY], sections 357-360, goldens at c913f62; part z (first sim module src/sim/hit.js, split step 3) next for Harper) Earlier: ASSIGNED e9e702a (verify run: part m DONE 458e412 / 281d2dd (REVIEW item 193, section 343 promoted); part k = Backlog 191, Benjamin, open) Earlier: ASSIGNED 0124956 (spec run: part i DONE e14fdd3 (REVIEW item 189, section 339 promoted); Benjamin = part j (190) -> new part q (202: RUNTURN_FRAMES / TURN_FRAMES / PIVOT_FRAMES / ACTIONS -> src/data/actions.js, section 352) -> part m (193); parts k, l, n = Backlog 191 / 192 / 194 [READY]; new parts o (CPU dice -> cpu-dice.js, section 350), p (STICK / SHIELD_DROP_Y -> thresholds.js, 351), r (item constants -> items.js, 353), s (save keys / defaults -> save.js, 354), t (MENU_ITEMS / VOL_STEPS -> menus.js, 355), u (RESPAWN_POINTS -> stages.js, 356) = Backlog 200 / 201 / 203-206 [READY]; part v (CONST grouping, owner decision 34b) next for Harper) Earlier: ASSIGNED 03011ce (spec run: part d DONE c59f47b (REVIEW item 182, section 333 promoted; attacks in src/data/attacks.js); open: parts e / f = items 183 / 184 and part g = item 187 (Benjamin chain e -> f -> g); part c = item 181 (Lucas, open: its edit file was deleted by the implementer before CI ran); parts h-n = Backlog 188-194 [READY] (188 / 194 rewritten for chunk drift)) Earlier: ASSIGNED 0adb5f6 (spec run: parts d / e / f = REVIEW items 182 -> 183 -> 184 (Benjamin chain); part c = item 181 (Lucas, open); g / h = Backlog 187 / 188 [READY]; new parts i-n = Backlog 189-194 [READY]: KEYMAP_1P / KEYMAPS_2P / PAD_LAYOUTS -> src/data/input.js, AIR_LANDING_LAG / AC_EARLY / THROWS -> moves.js, the TRAINING_ lists -> training.js, MUSIC_VOLS / MUSIC_NAMES / SONGS -> songs.js, the CPU level tables -> cpu.js, FIRE_PAL / DARK_PAL / BLOOD_COLORS / FX_KINDS -> fx.js (sections 339-344, goldens at 0adb5f6)) Earlier: ASSIGNED a16d0fb (verify run: part c = Backlog 181 -> Lucas (open); parts d-h = Backlog 182-184, 187, 188 [READY]) Earlier: ASSIGNED 7ed4387 (verify run: part b DONE 6bd16d0 (section 331 promoted; STAGES in src/data/stages.js); parts c-f = Backlog 181-184, g / h = 187 / 188 [READY]) Earlier: ASSIGNED cd67605 (spec run: part b = REVIEW item 180 (Lucas, open); parts c-f = Backlog 181-184 [READY]; new parts g (ARM_POSES / ATTACK_ARMS -> src/data/arms.js) and h (GROUND_STANCE / AIR_LEGS -> src/data/legs.js) = Backlog 187 / 188 [READY], section 338, goldens 720ae921443f980a / b642d4f2d7e25f7d at cd67605) Earlier: ASSIGNED f740146 (spec run: part a DONE dc55658; part b = REVIEW item 180 (Lucas, section 331): STAGES -> src/data/stages.js, the first module; parts c-f = Backlog 181-184 [READY] (FIGHTERS, attacks, HITBOXES, ITEM_FREQ / ITEM_TYPES into src/data/, sections 332-335, each guarded by a sha1 golden of the table data at f740146); part g (pose tables) next for Harper; then split plan steps 3-5) Earlier: ASSIGNED e3212a1 (verify run: part a DONE dc55658 verified, module script; next parts wait on deploy workflow) Earlier:  ASSIGNED c7e0e2c (spec run c7e0e2c: step 1 (reviewer) DONE in this review: tools/game-source.js bundles the inline script + imported src/ modules for the harness and check.sh (strict mode for a module page), check.sh rules for src/ (one inline <script>, every module imported and exporting, module parse, line counts index.html + src/), tools/page-server.js for browser-check, DEV_RULES "Modules"; part a = REVIEW item 175 (Lucas, section 326): `<script>` -> `<script type="module">`; part b (first data module, e.g. src/data/stages.js) no longer blocked: owner-approved [MANUAL] commit 2026-12-18 makes guard-and-deploy.yml deploy src/ and restore index.html + src/ together; latency-check.js needs a module-form rewrite before its next audit) Earlier: TODO (owner decision 37 pipeline change landed 2026-12-15 [MANUAL]: edit files may target src/*.js with FILE: lines; apply_edits.py, make_view.py, check.sh and its pre-commit hook handle src/. Left for the reviewer when assigning: tests/sim.js loading the modules, check.sh's "no module script" rule and an emptied-module check; guard-and-deploy still restores only index.html (M4-REL-06). Needs M1-ENG-02 DONE first.) Was: BLOCKED on the pipeline change (spec run deca1ce)
area: eng   deps: M1-ENG-02, M1-ENG-03   size: XL
why: At 16 fighters the single file will pass 10,000 lines. Edits by unique-snippet search will collide, and the blanking risk grows with file size. The owner ruled: split before the roster passes 6 and before online work, with a harness update by the reviewer in the same cycle.
spec: Native ES modules with no build step: `index.html` loads `src/main.js` via `<script type="module">`. Suggested layout: `src/sim/` (physics, states, hit, grab, ledge, cpu), `src/data/` (fighters/*.js, stages/*.js, items/*.js, attacks.js), `src/render/`, `src/audio/`, `src/input/`, `src/ui/`. The sim modules import nothing from render, audio or ui. The harness imports `src/sim/` directly in Node (ESM) instead of evaluating `index.html`. `tools/check.sh` is rewritten for the new layout: each module parses, no module is empty, the total line count doesn't shrink > 10%, and every core export exists. The guard workflow restores the whole `src/` tree, not only `index.html`. The Pages deploy includes `src/`. DEV_RULES rule zero extends to every file under `src/`.
done when: the game in the browser is byte-for-byte behaviour-identical (the replay of a recorded 3600-frame input file produces the same final state hash before and after the split). The harness runs from the modules. `check.sh` catches an emptied module.
also (owner decision 34b, from M1-ENG-01): group the global physics constants in one `CONST` object (or a `src/data/const.js` module) with no inline physics literals; fighter stats in `FIGHTERS` reference documented fields; the GDD units section stays the reference.
split plan for the reviewer: (1) reviewer updates the harness to load both forms; (2) implementer moves data tables; (3) sim; (4) render/audio/ui; (5) reviewer removes the single-file path from the harness.

### M2-ENG-02 Fighter data format
status: DONE 7d45cb8 ([MANUAL] owner session 2026-12-22: src/sim/kit.js, src/sim/specials.js, section 390, DEV_RULES "Fighter kits". Differences from the spec: moves inherit from the shared table field by field, merged live, so Stick / Brick / Zip stay in src/data/fighters.js with golden frame data unchanged; resolveKit() gives the complete kit)
area: eng   deps: M2-ENG-01   size: L
why: `FIGHTERS[key].moves` overrides only a few fields of a shared attacks table. New fighters each need a full kit: every move's frames, hitboxes per frame, poses per frame, special-move behaviour code, and per-fighter actions.
spec: One file per fighter exporting `{ id, name, stats, actions, moves, specials, poses, look, cpu, alts }`. `moves[type]` is complete (no implicit inheritance except an explicit `extends: 'stick'`). Hitboxes may vary by frame: `hitboxes: [{ frames: [a, b], circles: [...] }]`. Specials can have a `behaviour` function with hooks (`onStart`, `onFrame`, `onHit`, `onLand`, `onEnd`) that only touch the player's own state and emit events. Pose keyframes: joint angles per frame range, interpolated.
done when: Stick, Brick and Zip are converted with no change to the golden frame data (M0-TEST-01) and KO tests.

### M2-ENG-03 Projectile system
status: DONE c22cf3d (verify run 2026-12-17: parts a-f all verified, last part f c22cf3d (REVIEW item 80, section 297); `absorbable` comes with M2-MECH-02) Earlier: ASSIGNED 80a6eb8 (verify run 2026-12-17: part e DONE 45ed384 (REVIEW item 79, section 295); spec run: part c DONE 277a88a (REVIEW item 74, section 289); part d DONE 3c7cb52 (REVIEW item 78, section 294; verify run 2026-12-17), part e = item 79 (from Backlog 145), part f = item 80 (from Backlog 149), all Benjamin) Earlier: ASSIGNED 0f7e491 (spec run: part c = item 74 (Benjamin); part d = item 78 (Benjamin, moved from Backlog 144, section 294); part e = Backlog 145 [READY]; part f = Backlog 149 [READY]: projectile vs melee hitbox (projectileClashes, CLANK_RANGE; attacker unaffected; section 297)) Earlier: ASSIGNED 3800224 (spec run: part a DONE 2dd3705 (REVIEW item 71, section 281); part b DONE d26a6e0 (REVIEW item 73, section 283); part c = item 74 (Benjamin; Harper's draft rewritten: projectileClanks by CLANK_RANGE, powershield reflect x POWERSHIELD_REFLECT 0.5, section 289); part d = Backlog 144 [READY] ground destroy / stop / bounce, section 294; part e = Backlog 145 [READY] flags clanks / reflectable / pierce, section 295; absorbable comes with M2-MECH-02) Earlier: ASSIGNED aa352e1 (verify run: part a = REVIEW item 71, Benjamin) Earlier: TODO (spec run 30ee13b: part a = Backlog 134 [READY], projectiles / spawnProjectile / stepProjectiles / PROJ_MAX 32, section 281; part b = Backlog 135 [READY], projectileHits with a stand-in attacker projHitter (no owner hitlag / pushback), section 283; part c = clank + powershield reflect: next for Harper) Earlier: TODO Note (spec run 54f7f28, seam check): projGround tests `platforms`, so a ground 'stop' projectile resting on a moving platform is not carried by stepPlatforms; no projectile uses 'stop' yet: fix with the first fighter whose projectile stops on the ground.
area: eng   deps: M0-ATK-03  (M2-ENG-01 dropped at spec run deca1ce: the projectile core goes into index.html first; next for Harper as M2-ENG-03a)   size: L
why: Volt, Shade, Hook, Mimic, Glitch and several items need projectiles. None exist.
spec: `projectiles[]` in the sim state with: owner, position, velocity, gravity, lifetime, hitbox circle(s), damage/KB fields, flags (`reflectable`, `absorbable`, `clanks`, `pierce`, `destroyOnHit`, `ground: 'stop'|'bounce'|'destroy'`). Projectiles clank with other projectiles and with hitboxes by Melee rules [verify]. Reflection (by reflector moves or powershield) flips the owner and the velocity and multiplies damage by the reflector's factor. A cap of 32 live projectiles.
done when: tests: a dummy projectile travels, hits, gets blocked, gets powershield-reflected, clanks with another projectile, and is destroyed at its lifetime end. Fuzz with projectiles stays clean.

### M2-ENG-03g A 'stop' projectile rides the moving platform it rests on (seam finding, spec run 54f7f28)
status: DONE 4535ebb (spec run b2f9833: verified, section 306 promoted to check()) Earlier: ASSIGNED 9d1dc32 (verify run: REVIEW item 93, Lucas; spec run 0520478: Backlog 160 [READY], section 306)
area: eng   deps: M2-ENG-03, M2-STG-00   size: S
why: projGround catches a 'stop' projectile on a platform's top, but stepPlatforms moves only players: on Crane Yard's girder a resting projectile stays behind and falls, and on a rising platform it falls through.
spec: stepPlatforms carries every 'stop' projectile with vx 0 whose bottom is on the platform's top before the move and that overlaps its x-span, by the platform's dx / dy.
done when: section 306: a resting 'stop' projectile keeps its offset on a sliding and on a rising / sinking platform for 900 updates.

### M2-ENG-04 Multi-body fighters (puppet)
status: DONE feaace9 (section 481)
area: eng   deps: M2-ENG-02, M1-CPU-01   size: L
why: Twins is two bodies controlled together (Ice Climbers). One body is the leader, the other the partner, AI-driven to copy the leader's inputs with a delay.
spec: A player can own a secondary body (`p.partner`) with its own hurtbox, percent, KB, state. It copies the leader's inputs with a 2-frame delay [verify Nana's delay] when close, and uses simple AI when separated (desync). If the partner is KO'd, the stock is not lost. If the leader is KO'd, the stock is lost and the partner disappears. Hitting either body counts for that body only.
done when: tests: the partner copies a jump 2 frames later. The partner's KO doesn't change stocks. Grabbing the partner leaves the leader free.

### M2-ENG-05 Transformations and stance changes
status: DONE 4c991a0 ([MANUAL] owner session 2026-12-22: addOverride / dropOverride, section 394)
area: eng   deps: M2-ENG-02   size: M
why: Glitch and Mimic change their kits during a match (Mimic copies a neutral-B; Glitch randomises properties).
spec: A per-player `kitOverrides` layer that can replace a move or a stat temporarily, with a lifetime (stock, hit, duration). The renderer reads the override's pose.
done when: test: a dummy override replaces nspecial for 600 frames then reverts.

### M2-ENG-09 Weapons and held-object rendering
status: DONE 4c991a0 ([MANUAL] owner session 2026-12-22: kit `weapon`, joint 'weapon', sword and staff drawing; endpoint = circle centre within 0.01, section 398)
area: art   deps: M2-ENG-02   size: M
why: Owner decision 3 allows weapons (sword, staff, chain, thrown blades). The renderer draws only lines and circles for bodies.
spec: A `weapon` definition per fighter: type, length, attachment joint (hand), angle offset, render style (line + tip shape). The weapon's tip and blade can carry hitboxes that follow the drawn weapon (as hand hitboxes follow the arm). Swing trails drawn along the weapon's tip path (white for A, pink for B, as now).
done when: render test: a weapon endpoint matches the hitbox circle centre on active frames within 2 units.

## M2 mechanics moved from M1 (owner decision 34b)

### M2-MECH-01 Crawl and low-profile states (from M1-MOV-05 crawl part and M1-MOV-14)
status: DONE 6a6909e (part c verified verify run d130825, section 364 promoted; parts a DONE f2b415d, b DONE 84473c2) Earlier: ASSIGNED dfcdfa2 (spec run: part c = REVIEW item 214) Earlier: TODO (spec run ff8895e: part b DONE 84473c2 (REVIEW item 198, section 348 promoted); parts a and b done; part c (the crawl pose: isCrawling(p), GROUND_STANCE.crawl { near 16, far -16, drop 24 }, feet swing +-10, body tilt 24 / head -36, estimates in GDD deviations "Crawl"; section 364) = Backlog 214 [READY]; with c the item is complete) Earlier: ASSIGNED c913f62 (verify run 77edfc9: part a DONE f2b415d, section 347 promoted; part b = item 198 open, Lucas) (spec run: part a = REVIEW item 197, Lucas, UNBLOCKED: its 2nd edit broke only M1-TECH-01, whose >= 60 counted the down + side creep after the wavedash landing; the test now measures the slide at the end of the landing (>= 40, run >= 60, Zip > Stick > Brick), spec unchanged; part b = item 198 After 197) Earlier: ASSIGNED 0124956 (spec run: part a = REVIEW item 197, Lucas, open (its first edit file was rejected by CI for its CHANGELOG bullet format only); part b = item 198, Lucas, After: M2-MECH-01a; part c (crawl pose) next for Harper) Earlier: ASSIGNED 81e1eb4 (verify run: part a = REVIEW item 197, Lucas, section 347) Earlier: TODO (spec run 03011ce: part a = Backlog 197 [READY], section 347: FIGHTERS `crawl` (units per update, absent = none); without it down + a side crouches in place (Melee has no crawl; the 0.35 x walk creep of M1-MOV-05 goes); part b = Backlog 198 [READY], section 348: state 'crawl' after 'crouch'; part c (crawl pose) next for Harper; Melee data: no Melee character crawls, crawl speed is an estimate (GDD deviations "Crawl"))
area: move   deps: M1-MOV-05   size: S
why: Some Melee characters crawl when holding diagonal-down; low-profile states duck high hits. Needed by Slick and Shade.
spec: Per-fighter `crawl` flag and crawl speed; a crawl state with its own pose; crawl keeps the crouch hurtbox (isLowProfile). Built with the first crawl fighter's kit.
done when: tests for the crawl speed of a crawl fighter, no crawl for the others, and a high hit passing over a crawling fighter.

### M2-MECH-02 Reflectors and absorbers (from M1-HIT-14)
status: DONE dd18cb4 ([MANUAL] 2026-12-22: both parts were verified on 2026-12-18; only this line was left open) Earlier: ASSIGNED b2f9833 (spec run: part a DONE 6b313db (REVIEW item 92, section 303 promoted); part b DONE dd18cb4 (REVIEW item 97, section 304 promoted, verify run 2026-12-18); the roadmap item is complete) Earlier: ASSIGNED 9d1dc32 (verify run: part a = REVIEW item 92, Benjamin; spec run 0520478: part a = Backlog 157 [READY], section 303: hitbox `reflect: <factor>` in projectileClashes (Harper's draft, rewritten: hitbox contact, not hurtbox); part b = Backlog 158 [READY], section 304: `absorb: <factor>` + projectile `absorbable`, heal by dmg x factor (estimate 1.0)) Earlier: TODO
area: hit   deps: M2-ENG-03   size: S
why: See M1-HIT-14: projectiles need reflect / absorb hitboxes.
spec: As M1-HIT-14, built with the first projectile.
done when: as M1-HIT-14.

### M2-MECH-03 Landing hitboxes (from M1-ATK-14)
status: DONE b8a8439 (verified verify run abe8352: section 322 promoted; with landingHit 1 hit of 7 %, lag 26; without 0 hits) Earlier: ASSIGNED f740146 (spec run: part a = REVIEW item 167, Lucas, unchanged) Earlier: ASSIGNED e3212a1 (verify run: part a = REVIEW item 167, Lucas) Earlier:  TODO (spec run 4022b72: part a = Backlog 167 [READY], section 322: data field attacks[aerial].landingHit, one hit on a landing-lag landing; the first fighter with a landing hit sets the data) Earlier: TODO
area: atk   deps: M0-ATK-01   size: S
why: See M1-ATK-14: some aerials have a hitbox on landing.
spec: As M1-ATK-14, built with the first fighter that has a landing hit.
done when: as M1-ATK-14.

### M2-MECH-04 Charge storage for specials (from M1-ATK-16)
status: DONE 0552d8e Earlier: ASSIGNED ff8895e (spec run: part a = REVIEW item 199, Lucas, After: none, section 349 (from Backlog 199); part b (stored-charge glow) next for Harper once a is DONE) Earlier: TODO (spec run 0124956: part a = Backlog 199 [READY], written by the reviewer after 3 CI-rejected drafts: move data `charge: { max, store: true }` + chargeFrame, `p.storedCharge`, chargeStoreStart(); shield / jump / leaving the ground / full charge store, B fires; mult 1 + CHARGE_BONUS x level / max (estimate, GDD deviations "Charge storage"); section 349; part b (stored-charge glow) next for Harper) Earlier: TODO (spec run 0adb5f6: Harper's draft M2-MECH-04a rejected: it reuses the touch-only `P.charging` path (keyboard / pad B starts on the press) and assumes a shield cancel that does not exist; redraft = Next for Harper 1)
area: atk   deps: -   size: S
why: See M1-ATK-16: chargeable specials keep their charge when cancelled.
spec: As M1-ATK-16, built with the first special that stores charge.
done when: as M1-ATK-16.

## M2 existing fighters: complete their kits

### M2-FTR-STICK Stick: complete kit
status: DONE 4c991a0 ([MANUAL] owner session 2026-12-22: src/fighters/stick.js, section 395; every move used in the 10-minute soak, section 399)
area: fighter   deps: M2-ENG-02   size: L
why: Stick uses the base table with 3 unique arm poses at most. A full Melee-style character has about 30 distinct moves: jab 1/2/3, 3 tilts, dash attack, 3 smashes, 5 aerials, 4 specials (ground and air versions), grab, dash grab, pummel, 4 throws, 2 getup attacks, 2 ledge attacks, and 1 taunt (Melee has one per character).
spec: Stick is the all-rounder (Mario-like). Kit:
- jab: 2-2-4 rapid. ftilt: angled up/mid/down variants (stick angle). utilt: uppercut (current). dtilt: leg sweep (current).
- dash attack: sliding kick. fsmash: haymaker (angled up/down variants). usmash: headbutt arc. dsmash: split kick both sides.
- nair: sex-kick (strong early hitbox frames 3-6, weak late 7-25). fair: overhead hammer fist, meteor sweet spot at frames 8-9 on the fist. bair: back kick (fast, strong). uair: scissor kick. dair: drill stomp (multi-hit ×4 then a finisher).
- neutral-B: palm burst (current). side-B: lunging strike (current, can reverse). up-B: rising uppercut with a sweet spot on frame 4 (multi-hit while rising). down-B: shockwave on the ground, stomp in the air (current).
- throws: fthrow toss, bthrow spin, uthrow launch, dthrow combo throw (current).
- taunt: a stick-figure flex pose (D-pad up on pad; on keyboard `T`; on touch: none or a hidden swipe).
Every move gets frame data that fits Stick's archetype (mid-speed, no extremes). Each move has a distinct pose (G5).
done when: the golden table has every move. KO targets in the GDD hold. Pose test passes. CPU uses every move at least once in a 10-minute soak.

### M2-FTR-BRICK Brick: complete kit (heavy)
status: DONE 4c991a0 ([MANUAL] owner session 2026-12-22: src/fighters/brick.js, armour and fortress, section 396)
area: fighter   deps: M2-FTR-STICK   size: L
why: Brick has 3 unique moves.
spec: Bowser/DK-like heavy without a carry throw (Golem has that). Slower everything (+2-4 frames startup), bigger damage (+20-30%), super armor on the fsmash startup frames 4-9 (absorbs hits under 12 damage without flinching: `armor: { frames, threshold }`, a new hitbox-receiver property). Fortress up-B (spinning on the ground, rises in the air). Shoulder charge side-B (current), ground pound down-B (current). Taunt: chest beat.
done when: armor tests (a jab during fsmash frames 4-9 doesn't interrupt it, a 15-damage hit does). Golden table complete. KO targets hold.

### M2-FTR-ZIP Zip: complete kit (light/fast)
status: DONE 4c991a0 ([MANUAL] owner session 2026-12-22: src/fighters/zip.js, knee, dash slash, flip kick, section 397)
area: fighter   deps: M2-FTR-STICK   size: L
why: Zip has 3 unique moves.
spec: Captain Falcon-meets-Sheik light fast character. A fast jab (rapid), fast tilts, a "knee" fair with a 2-frame sweet spot (frames 14-15 [verify Falcon's knee]) that's a strong KO move and weak otherwise. Up-B: a spinning rise (current), which grabs the ledge from far. Side-B: a fast dash-slash that goes through people (intangible frames 4-8). Down-B: a flip kick that bounces off the opponent (jumps again, like Falcon kick in air). Taunt: scarf flick.
done when: knee sweet spot test (frames 14-15 = 22 damage, others = 6). Golden table complete.

## M2 new fighters
Every new fighter item follows the same pattern and includes, in its done when: a golden table row for every move; KO-target tests for its fsmash, usmash and best aerial (ranges set by the reviewer from the archetype); pose test; CPU uses every special in a 10-minute soak; 6 alts (M2-COS-01); a distinct head or silhouette visible at 1/4 size (a 120 px test render where pixel-diff between any two fighters' idle poses is > 20%); a README fighter row; phone playability (all specials doable on touch). Weights are Melee-style numbers (Stick = 100).

### M2-FTR-VOLT Volt (fast-faller, reflector, darts)
status: DONE 7d45cb8 ([MANUAL] owner session 2026-12-22: src/fighters/volt.js, sections 390-392, 41 golden entries; numbers and changes from the design sheet in GDD "Deviations from Melee"; idle silhouettes differ from every other fighter by 21 % or more; 6 alts stay with M2-COS-01, his CPU with M2-CPU-VOLT)
area: fighter   deps: M2-ENG-03, M1-TECH-02, M1-HIT-04   size: XL
why: The spacie archetype (Fox/Falco): the most technical fighter in Melee and the reference for movement tech.
spec: Weight 75. Gravity 1.4× Stick, fast-fall 1.5×, jumpsquat 3, initial dash 11, traction low. Electric look: lightning-bolt zigzag lines on the body, spiky hair (3 strokes).
- neutral-B: dart throw. A thin projectile, 3 damage, no hitstun (Fox laser style) when thrown in the air on the way down; on the ground a slower stronger dart (Falco laser style, 3 damage and flinch). Rapid when tapped.
- side-B: "Bolt dash": a fast horizontal dash that hits once (Fox illusion); can be short-cancelled with a second B within frames 5-15.
- up-B: "Charge up": 40 frames of charge (hitbox: electric multi-hit around the body), then a fast launch in any of 16 stick directions (Fox fire). Helpless after.
- down-B: "Shine": a reflector bubble on frame 1 (intangible frame 1 [verify Fox shine]), hitbox on frame 1 (5 damage, low fixed knockback, electric, angle 361 or horizontal), jump-cancellable from frame 4 (M1-TECH-02). Reflects projectiles ×1.5. In the air it stalls the fall slightly.
- aerials: nair (sex kick), fair (multi-hit kicks ×5), bair (fast kick, KO move), uair (2-hit flip kick, strong second hit), dair (drill, multi-hit, can be shined out of on landing).
- throws: uthrow is the combo starter at low %, dthrow chaingrab-able on Stick at low % (allowed: chaingrabs are Melee).
- smashes: usmash is a fast strong KO move (frame 7), dsmash fast split kick.
done when: the general list plus: multishine with a scripted 1-frame-perfect input gives ≥ 5 shines per 60 frames; a shine reflects a dart at ×1.5 damage; waveshine (shine → jump → air dodge into the ground) moves ≥ 30 units after the shine; up-B travels in all 16 directions.

### M2-FTR-BLADE Blade (sword, tipper)
status: DONE 4c991a0 ([MANUAL] owner session 2026-12-22: src/fighters/blade.js, sections 398-400, 41 golden entries; 6 alts come with M2-COS-01)
area: fighter   deps: M2-ENG-09, M0-ATK-04   size: XL
why: The swordsman archetype (Marth). Disjointed hitboxes (the sword hits without the body being hittable there) and a sweet spot at the tip.
spec: Weight 87. Long, moderately floaty jump, good traction. Look: a straight sword (length 60) in the lead hand, a cape line from the neck.
- Every sword move: the tip circle is the sweet spot ("tipper", ×1.3-1.5 damage and stronger KB), circles closer to the hilt are sour. The sword has no hurtbox (disjoint).
- neutral-B: "Shield breaker": a chargeable sword thrust (up to 60 frames charge), massive shield damage (×3) [verify Marth's shield breaker].
- side-B: "Dancing blade": a 4-hit combo, each hit's direction chosen by the stick (up, side, down), Melee timing windows.
- up-B: "Rising slash": a fast rising sword arc, intangible frames 1-4 [verify Marth's up-B], helpless after; ledge snap from the sword's tip.
- down-B: "Counter": frames 5-25 counter window [verify]. If hit during the window, intangible and a counter slash with ×1.2 the received damage (minimum 7).
- Key moves: fsmash (tipper KO at ~70% on Stick at the ledge), fair (fast arc, the core spacing tool), dtilt (fast low poke, a tipper pops opponents up), up-tilt (a large arc, anti-air).
- grab range: long. Dthrow and fthrow are Marth-like chaingrab tools on fast-fallers.
done when: the general list plus: tipper vs sour test on fsmash, fair and dtilt (the tip circle wins when both overlap); the counter test (hit during the window = counter attack, outside = hit taken); a sword hitbox hits a target while Blade's hurtbox capsule is 40+ units away from the target's hitbox (disjoint test).

### M2-FTR-HOOK Hook (chain tether, tether grab)
status: DONE 2f75b6e (section 469, golden frame data, course cleared in 12.13 s)
area: fighter   deps: M2-ENG-09, M2-ENG-03   size: XL
why: The tether archetype (Samus/Link/Young Link): a grab that reaches far but is slow, and a tether recovery that grabs the ledge from a distance.
spec: Weight 104. Floaty, slow fall, good air speed. Look: a chain coiled on the shoulder, a hooked hand.
- grab: a chain throw reaching 140 units (frames 15-25 active [verify Samus tether grab timing]), with big whiff lag (60 frames total). Dash grab longer still.
- tether recovery: an air grab input (Z or air shield + A? Melee: Z in the air = tether for tether characters) near the ledge attaches the chain; the player hangs from it, then reels up onto the ledge. The tether can't hit through a player hogging the ledge.
- neutral-B: "Hook toss": a chargeable thrown hook (projectile), charge stored across uses (Samus charge shot style), max charge KOs at ~100%.
- side-B: "Chain lash": a medium-range whip, multi-hit, ends with a pull toward Hook.
- up-B: "Spin climb": a spinning rise with multi-hit (Samus screw attack style) + the tether for the final reach.
- down-B: "Anchor drop": drops a bomb-like anchor projectile under itself, it explodes after 60 frames or on contact; in the air it gives a small upward bounce (bomb jump).
- zair: a tether aerial attack (Z in the air hits with the chain, a poke).
done when: the general list plus: the tether grab reaches 140 units; tether recovery succeeds from 120 units below and 100 out; a hogged ledge rejects the tether; the stored charge persists across 10 uses; a bomb jump gains ≥ 20 units height.

### M2-FTR-PUFF Puff (floaty, 5 jumps, Rest)
status: DONE 9583920 ([MANUAL] owner session 2026-12-22: sections 401-403)
area: fighter   deps: M1-HIT-04   size: XL
why: The Jigglypuff archetype: extreme air mobility, very light, and a frame-1 KO move.
spec: Weight 60. The lowest gravity, high air speed and air acceleration, 5 air jumps, each lower than the last. Look: a round body (large head circle with no separate head), short limbs.
- down-B: "Rest": hitbox on frame 1 only, at the body (very small radius), 20 damage, huge KB (KOs at ~40% at centre), angle 90 [verify Rest]. Puff then sleeps for about 240 frames, completely punishable.
- neutral-B: "Roll out": a chargeable rolling attack on the ground and in the air.
- side-B: "Pound": a short-range forward hit that also moves forward in the air (recovery tool), shield damage high.
- up-B: "Sing": puts nearby grounded opponents to sleep (sleep status from M1-HIT-04); no vertical gain (Puff recovers with jumps).
- aerials: bair (the key wall of pain move, fast, good KB), fair (a 2-foot kick), nair (sex kick), uair (a weak swipe), dair (a multi-hit drill).
- the wall of pain: Puff's jumps + bair let it carry opponents offstage. The CPU at level ≥ 8 does it.
- shield break: Puff's shield break sends it flying off the top (KO) — Melee behaviour [verify]. Implement only if M0-DEF-01 confirms; else a normal shield break.
done when: the general list plus: Rest's hitbox is active on frame 1 only and KOs Stick at centre at ≤ 45%; 5 air jumps measured with decreasing heights; Sing puts a grounded opponent to sleep for the status formula's frames.

### M2-FTR-TWINS Twins (two-body puppet)
status: DONE feaace9 (section 481, golden frame data, course cleared in 15.32 s)
area: fighter   deps: M2-ENG-04   size: XL
why: The Ice Climbers archetype: two bodies controlled together, desync techniques, wobbling.
spec: Weight 88 each. Mid-speed, low jumps, poor air speed. Look: two small stick figures, one with a pointed hood (leader), one with a round hood (partner), in matching alts.
- The partner copies inputs with a 2-frame delay (M2-ENG-04). Desyncs happen when the partner is in a different state (hitstun, landing lag, grabbed) and the leader acts: the partner does the queued action later. Desyncs are a technique, not a bug.
- neutral-B: "Ice shot": a sliding ice projectile on the ground, a short arc in the air. Damage only: the freeze effect belongs to down-B.
- side-B: "Spin": both twins spin with hammers, horizontal travel in the air (recovery), multi-hit.
- up-B: "Rope climb": the leader throws the partner up, then the partner pulls the leader. Only works with both twins; without the partner, a weak jump.
- down-B: "Frost": a small freeze hitbox around the body (freeze status from M1-HIT-04).
- grabs: the partner can pummel or attack a grabbed opponent. Wobbling (the leader pummels while the partner's attack keeps the victim in hitlag) is possible. The owner accepted all competitive Melee tech, but tournaments banned wobbling: add a rule option `wobbleLimit` (Competitive: victim breaks free after 4 pummels in a row with no other action [verify the old tournament wording]).
- Losing the partner (KO) makes Twins much weaker (weak recovery, half damage combos).
done when: the general list plus: desync test (shield the leader during the partner's landing lag, the partner's queued aerial comes out later); wobbling test (a scripted wobble keeps the victim grabbed ≥ 600 frames with the rule off; with the rule on the victim is released after 4 pummels); the up-B without the partner gains < 30 units height.

### M2-FTR-SHADE Shade (ninja, needles, chain, teleport)
status: DONE 2f75b6e (section 468, golden frame data, course cleared in 11.15 s)
area: fighter   deps: M2-ENG-03, M2-ENG-09   size: XL
why: The Sheik archetype: fast tilts, strong frame data, a fast fair, a chaingrab-like dthrow, a teleport recovery.
spec: Weight 90. Mid-fast. Look: a wrapped face (a line across the head), a long scarf tail behind.
- neutral-B: "Needles": charge stores up to 6 needles (charge persists, cancelable by shield or jump). Release throws a fan of needles (projectiles, 2 damage each, small flinch).
- side-B: "Chain": a whip chain in the facing direction, steerable with the stick for 30 frames. Weak, but tethers the ledge.
- up-B: "Vanish": an explosion that hits around the body, then disappears for 18 frames, then reappears up to 140 units away in the stick direction. Helpless.
- down-B: "Smoke step" (there is no Zelda to transform into): a fast intangible step backward (frames 1-10) that leaves a smoke puff with a small hitbox at the starting point.
- dthrow: a combo throw that leads into tech chases (low KB, specific angle).
- fair: a fast double-hand chop, autocancels in short hop, the primary tool.
- ftilt: a fast multi-press kick (can be repeated rapidly, like Sheik's ftilt), a combo tool on fast-fallers.
done when: the general list plus: needle charge persists across actions (charge 3, shield, release later = 3 needles); vanish reappears at the stick direction within ±10° and ±10 units; dthrow leads into a missed-tech situation on a level 1 CPU at 30-60%.

### M2-FTR-OGRE Ogre (slow powerhouse)
status: DONE 83525a5 ([MANUAL] owner session 2026-12-22, second part: src/fighters/ogre.js, section 454, 41 golden entries; idle silhouettes differ from every other fighter by 33 % or more, six outfits, a Target Test course with its clear; numbers in GDD "Deviations from Melee")
area: fighter   deps: M2-ENG-02   size: XL
why: The Ganondorf archetype: very slow, very strong, bad recovery, strong spikes.
spec: Weight 109. Fast fall, slow ground speed, short dash, high traction. Look: a thick body, a horned head (2 short spikes), a wide stance.
- neutral-B: "Crushing punch": a huge slow punch (frame 60 [verify Warlock Punch]), 30 damage, KOs at ~40% at the ledge, reverse with B-reverse for more damage.
- side-B: "Choke dash": a lunging command grab; on hit it slams the opponent (grounded: into the ground; aerial: carries both downward and can self-destruct both — Melee Gerudo Dragon carry behaviour applies on the ground only [verify]).
- up-B: "Dark climb": a slow rising command grab (grabs anyone touched during the rise and pummels with electric hits), little height.
- down-B: "Stomp kick": a ground diagonal kick, and in the air a steep diving kick that spikes (spike, not meteor).
- dair: a strong spike with both feet (meteor-cancellable? The owner's meteor rule from M1-HIT-03 decides: this one is a spike, not cancellable).
- uair: a big arcing kick, KO at ~110%.
- fair: a big hammer punch, KO at ~90%.
done when: the general list plus: the crushing punch KOs Stick at the ledge at ≤ 45%; dair angle is a spike (not cancellable in tests); recovery from 150 out and 100 below fails, from 100 out and 50 below succeeds.

### M2-FTR-SLICK Slick (low traction, misfire)
status: DONE ab91cf3 ([MANUAL] owner session 2026-12-23: src/fighters/slick.js, section 461; won at place b7 of Adventure, owner decision 42)
area: fighter   deps: M0-DEF-04   size: XL
why: The Luigi archetype: the longest wavedash, slippery movement, a random strong side-B, a strong close-range up-B.
spec: Weight 100. The lowest traction (wavedash ≈ 2× Stick's), slow dash, floaty, high jump. Look: a tall thin figure with a cap brim on the head.
- neutral-B: "Spark ball": a slow-travelling projectile that bounces once.
- side-B: "Missile": a chargeable horizontal launch of the whole body (hits on contact); 1 in 8 is a misfire (much faster, stronger, longer). Misfire chance uses the sim's seeded RNG (M4-DET-01 once it exists; until then `Math.random` is allowed, marked for migration).
- up-B: "Super jump punch": a frame-1-ish sweet spot at the start (frame 9 [verify Luigi's up-B sweet spot]) that KOs at ~80% with a fire effect; sour after that does 1 damage.
- down-B: "Spin": a multi-hit tornado, mashing B rises (a recovery tool).
- taunt: a stomp that hits (Luigi's taunt meteor), 1 damage. Taunts with hitboxes are allowed only for Slick.
- crawl: Slick crawls when holding down-forward (M1-MOV-05).
done when: the general list plus: wavedash distance ≥ 1.8× Stick's; misfire rate 1/8 ± 2% over 2000 seeded trials; the up-B sweet spot frame does ≥ 20 damage and the sour hit 1.

### M2-FTR-LANCER Lancer (staff, disjoint, counter)
status: DONE 895b529 (section 465, golden frame data, course cleared in 10.55 s)
area: fighter   deps: M2-ENG-09, M2-FTR-BLADE   size: XL
why: A second weapon fighter with a different shape (a long staff held in the middle, with hitboxes on both ends): it differs from Blade by having its sweet spot at the **base** (Roy style), and spinning both-end attacks.
spec: Weight 95. Fast fall, high traction. Look: a staff of length 90 held across the body.
- Sweet spots near Lancer's hands (Roy: strong at the hilt), sour at the ends. Disjointed both ends.
- neutral-B: "Charge strike": a chargeable staff slam (frame 1 hit when released at max = huge KB).
- side-B: "Staff combo": 4-hit combo like Blade's but with different angles (more launchers).
- up-B: "Pole vault": plants the staff and vaults upward; the staff's planted end is a hitbox; the vault direction follows the stick.
- down-B: "Counter": a stronger counter (×1.5 received damage, minimum 8) with a shorter window than Blade's.
- dsmash: a spinning staff hitting both sides twice.
done when: the general list plus: the base vs tip test is the reverse of Blade's (the inner circle wins and is stronger); the vault follows the stick ±20°; the counter multiplier is 1.5.

### M2-FTR-GOLEM Golem (super heavy, cargo throw)
status: DONE 8ff6876 (section 466, golden frame data, course cleared in 13.80 s)
area: fighter   deps: M2-ENG-02   size: XL
why: The DK/Bowser archetype: the heaviest, a carry throw ("cargo"), the biggest hurtbox, chaingrab vulnerability.
spec: Weight 114. Very slow ground movement but a long dash. Big body (hurtbox radius 18 vs 14). Look: a big rectangular torso drawn as a hollow box, small head.
- fthrow: "Cargo": Golem lifts the victim and can walk, jump (one jump) and then throw in any direction (4 cargo throws). If Golem walks off the stage holding cargo and doesn't throw, both fall (cargo suicide: Golem dies first? Melee: DK dies first, his stock is lost first [verify]).
- neutral-B: "Wind-up punch": a chargeable punch, the charge is stored (can be cancelled by shield), max charge KOs at ~45% at centre.
- side-B: "Head slam": buries grounded opponents (bury status from M1-HIT-04), spikes aerial ones.
- up-B: "Spinning arms": a horizontal-travel spin with little height (DK's up-B), multi-hit, good horizontal recovery.
- down-B: "Ground slap": repeated ground slaps while mashing B, each one hitting grounded opponents and popping them up.
- Super armor: none (Brick has it). Golem is the combo-food: big, heavy, falls fast.
done when: the general list plus: cargo walk and jump are possible and the 4 cargo throws work; the stored punch charge persists across shield cancel; the bury status lasts as per M1-HIT-04; Golem's hurtbox radius is 18.

### M2-FTR-MIMIC Mimic (copy ability, multi-jumper)
status: DONE 74d20be (section 470, golden frame data, course cleared in 14.25 s)
area: fighter   deps: M2-ENG-05, M2-ENG-03   size: XL
why: The Kirby archetype: multiple jumps, inhale to copy an opponent's neutral-B.
spec: Weight 70. 5 air jumps (each lower), floaty, slow fall, slow air speed. Look: a round body like Puff but with a single antenna (a line with a dot).
- neutral-B: "Inhale": a short-range suction hitbox; on catch, the victim is held inside (grabbed state, mashable). Then down = swallow (copy the victim's neutral-B as a `kitOverride` until Mimic gets hit with ≥ 30 damage in one hit, or taunts to discard), or a spit (a star projectile).
- side-B: "Hammer": a heavy hammer swing on the ground and a spinning hammer in the air.
- up-B: "Final cutter": rises, then drops with a downward blade, and a shockwave projectile on landing.
- down-B: "Stone": becomes a stone (not intangible: super armor up to 25 damage), falls fast, hits on the way down.
- Copy abilities: each fighter's neutral-B must have a Mimic version (same behaviour, Mimic's pose).
done when: the general list plus: a copy test against each fighter's neutral-B (13 + 3 fighters, Mimic copying Mimic gives nothing); a ≥ 30 damage hit removes the copy; stone super armor test (24 damage doesn't interrupt it, 26 does).

### M2-FTR-ECHO Echo (secret: Stick clone, Dr. Mario style)
status: DONE b73ff24 ([MANUAL] owner session 2026-12-22, second part: src/fighters/echo.js, `extends: 'stick'`, section 455 compares him with Stick field by field; opened in Adventure+ since 2026-12-23, or by 100 matches as Stick and a won challenge)
area: fighter   deps: M2-FTR-STICK, M3-UNL-01   size: L
why: Owner decision 8: a secret unlockable clone.
spec: `extends: 'stick'` with: stronger smashes (+15% kbg), stronger fair and bair, slower air speed (−10%), worse recovery (up-B rises 70% as high), a different neutral-B (a bouncing pill-like projectile). Look: Stick's round head with a head mirror (a small circle at the forehead) and a long coat line.
- Unlock (owner decision 42): beat him at the hidden place of Adventure+, or play 100 versus matches as Stick and win the challenge.
done when: the general list plus: the move data differs from Stick only in the listed fields (a diff test against Stick's golden rows).

### M2-FTR-SHROOM Shroom (secret: the boss of the Secret Forest)
status: DONE 75b4b8a (section 486)
area: fighter   deps: M2-ENG-02, M2-ENG-05   size: L
why: Owner decision 44.
spec: A mushroom on two legs, psychedelic in everything he does. Down special: a cloud of spores that hangs in the air and does something strange to whoever stands in it. A kit of his own otherwise, no other fighter's moves. Closed and on no list until he has been beaten at the end of Adventure+.
done when: the tests every fighter has (kit, numbers, course cleared, 36 of 36 recoveries), and a line in the balance tables.

### M2-CPU-SHROOM His CPU
status: DONE 75b4b8a (section 486)
area: cpu   deps: M2-FTR-SHROOM   size: S
spec: Uses the cloud where it helps him, follows up on whoever comes out of it, gets back to the stage.
done when: level 9 wins between 25 and 75 % against the roster and gets back from 36 of 36 places.

### M2-FTR-GLITCH Glitch (secret: Game & Watch style)
status: DONE bd53c0e ([MANUAL] owner session 2026-12-23: src/fighters/glitch.js, src/render/glitch.js, section 462; won at place x2 of Adventure+)
area: fighter   deps: M2-ENG-05, all other fighters' kits   size: XL
why: Owner decision 8: the second secret unlock. Mr. Game & Watch: flat 2D animation with no transitions (snap poses), light, and a random hammer.
spec: Weight 60. Looks: a pure black silhouette with no lines, drawn in "frames" (no interpolation between poses, every pose snaps). Moves borrow ideas from other fighters but with odd frame data:
- side-B: "Judgement": a hammer with a number 1-9 (seeded RNG), each with its own effect: 1 = self-damage, 5 = electric, 6 = fire, 7 = heals Glitch 4%, 8 = sleep, 9 = a huge KO hit (full table in Appendix F16). Brawl's trip effect is out (owner decision 1).
- down-B: "Bucket": absorbs 3 projectiles, then releases them as one big hit.
- neutral-B: "Chef": tosses sausages (arcing small projectiles).
- up-B: "Trampoline": a high vertical rise that is **not** helpless (Game & Watch can act after up-B in Melee [verify]).
- No L-cancel on several aerials (Melee G&W's nair, bair, uair can't be L-cancelled [verify]): `noLCancel: true` flag.
- Unlock (owner decision 42): the last secret of Adventure+, behind The Author; as a second way: clear Target Test with every non-secret fighter.
done when: the general list plus: Judgement values 1-9 each appear in 900 seeded trials with frequency 1/9 ± 3%; the bucket absorbs 3 projectiles then fires; `noLCancel` aerials have equal landing lag with or without the L-cancel press.

## M2 balance and roster-wide items

### M2-BAL-01 Roster weight and speed table
status: DONE e7404fd (GDD.md "The roster in numbers", section 482)
area: fighter   deps: all M2-FTR items   size: S
why: With 16 fighters the archetypes must stay distinct.
spec: A GDD table: weight, gravity, fall speed, fast-fall speed, jumpsquat, dash speed, run speed, initial dash, air speed, air accel, traction, jump heights, air jumps, for each fighter. The reviewer checks each new fighter against this table.
done when: the table exists. A test asserts every fighter's stats match the table.

### M2-BAL-02 Roster-wide KO table and tier sanity
status: DONE e7404fd (tests/ko-table.json, section 482)
area: fighter   deps: M2-BAL-01   size: M
why: Low time-to-kill (pillar 2) must hold for every fighter, while heavies and lights still differ.
spec: For every pair (attacker × victim, 16 × 16 = 256), measure the fsmash and usmash KO % against a recovering level 9 CPU at centre (Battlefield-layout stage). The table goes in the GDD. Targets: median fsmash KO across all pairs 90-110% (like the current Stick target), no pair under 50% (except Ogre's crushing punch and Puff's Rest, which use their own targets), no pair over 160%.
done when: a check test computes the matrix (it can run in a separate "slow tests" mode under 3 minutes). The GDD table matches.

### M2-BAL-03 CPU vs CPU round robin
status: DONE e7404fd (tests/roundrobin.json, section 482)
area: fighter   deps: M2-BAL-02, M1-CPU-03   size: M
why: A rough balance signal, and a crash finder.
spec: All 120 unique fighter pairs, level 9 vs level 9, 3 matches per pair per stage (on 2 stages), stock 4. Record win rates. Any fighter with a total win rate < 25% or > 75% is a balance finding for the reviewer.
done when: the result table is written to `tests/roundrobin.json` and summarised in REVIEW.md.

### M2-BAL-04 Matchup-specific chaingrabs and infinites audit
status: DONE e7404fd (tools/balance.js chains, section 482)
area: fighter   deps: M2-BAL-03   size: M
why: Melee has chaingrabs (Marth on spacies, Ice Climbers on everyone). Infinite chaingrabs at every percent are anti-fun. The owner accepted Melee chaingrabs; infinites from bugs are out (glitches).
spec: For each pair: a scripted throw → regrab loop. A chain that works from 0% to 150%+ is an "infinite" finding and gets fixed by tuning throw KB, unless it's Twins' wobble (a rule option).
done when: a list of chains by pair and percent range in the GDD.

## M2 stages
Owner decision 4: the 6 Melee tournament layouts under original names, plus 4 hazard stages. Each stage item's done when includes: platform geometry within ±2% of the reference proportions (scaled to our world); blast zones in the stage file; a music track (M3-AUD-02); Hard CPU recovers from ≥ 100/108 spots below the lip (as the current stage-body test); browser-check renders at all sizes; the perf budget (G7); a stage-select thumbnail rendered from the geometry. Stage geometry lives in a data file per stage (M2-ENG-01 layout).

### M2-STG-00 Stage system: per-stage blast zones, camera bounds, spawn points, ledges
status: DONE 30a8626 (verify run aa352e1: part e verified, section 284; parts a-e all DONE; hazards / music / background come with the stages that need them) Earlier: ASSIGNED c188536 (verify run 5b77197: part d DONE cff77d8; open: part e = REVIEW item 69) Earlier: (spec run c188536: part b DONE 65c9671 (item 65, section 276); part c DONE 7abf61f (verify run 41fb640); open: part d = item 68 (after 66), part e = item 69 (after 68), all Benjamin; M2-STG-00 is DONE when 66, 68 and 69 are verified) Earlier: ASSIGNED 30ee13b (verify run 063a3a3: part a DONE 7917709; spec run 30ee13b: part a = REVIEW item 64, part b = item 65 (Harper's draft reviewed: 4 spawns, per-stage respawns), part c = item 66 (moving platform, matchFrames sine path, stepPlatforms), all Benjamin, sections 274 / 276 / 277; part d = Backlog 136 [READY] (main.ledges, section 282), part e = Backlog 137 [READY] (camera bounds stageView(), section 284); hazards / music / background come with the stages that need them) Earlier: ASSIGNED d2dc634 (verify run: part a = REVIEW item 64, Benjamin, section 274, after item 63) Earlier: TODO (spec run deca1ce: done inside index.html ahead of M2-ENG-01, see deps; part a = Backlog 129 [READY], section 274: geometry from STAGES[id].main / .plats; part b = per-stage spawns / respawns, part c = a moving platform + dummy-stage fuzz: next for Harper)
area: stage   deps: -  (was M2-ENG-01; reviewer, spec run deca1ce: owner decision 2 needs the split only before the roster passes 6 and before online work, and the split waits on the edit pipeline, see REVIEW "Needs owner")   size: L
why: Blast zones are global constants. The camera is fixed. Every stage needs its own blast zones, camera bounds, 4 spawn points, 4 respawn points, ledge definitions (which edges are grabbable), and moving or changing parts.
spec: A stage file format: `{ id, name, main: { x, y, w, depth, ledges: [L, R] }, platforms: [{ x, y, w, soft, motion? }], blast: { left, right, top, bottom }, camera: { left, right, top, bottom }, spawns[4], respawns[4], hazards[], music, background }`. `motion` is a deterministic function of frame number only (for M4). Walls of the main body can be sloped or vertical; ledges only at the top corners.
done when: Battlefield and FD are converted with no test changes. A dummy stage with a moving platform runs in the fuzz.

### M2-STG-01 Rename Battlefield and Final Destination
status: DONE f1b4dfc
area: legal   deps: -  (was M2-STG-00: the names already live in STAGES[id].name)   size: S
why: Owner decisions 4 and 13: no Nintendo trademarks in player-facing text.
spec: Battlefield → "Proving Grounds", Final Destination → "Last Stand" (placeholder names, the reviewer may pick others that aren't trademarks of anyone [check]). Internal ids may stay `battlefield` and `fd`. Settings migration keeps saved choices.
done when: grep of the rendered DOM and canvas text (browser-check) finds no "Battlefield" or "Final Dest". Saved `settings.stage` still loads.

### M2-STG-02 "Story Heights" (Yoshi's Story layout)
status: DONE 2b2b0ab ([MANUAL] 2026-12-22: both parts were verified on 2026-12-18; only this line was left open) Earlier: ASSIGNED b2f9833 (verify run 2026-12-18: part b DONE 2b2b0ab (REVIEW item 98, section 300 promoted); the roadmap item is complete) Earlier: ASSIGNED 3e8b061 (verify run 3e8b061: part a DONE 08f4747; part b = Backlog 154 [READY]) Earlier: ASSIGNED 80a6eb8 (spec run 54f7f28: part b = Backlog 154 [READY], section 300: Randall as item 66 sine motion data, a 4th soft platform beside the right edge, estimate; Harper's waypoint draft rewritten) Earlier: ASSIGNED 80a6eb8 (spec run: part a = REVIEW item 82 (Lucas, from Backlog 142, section 290); part b (Randall) = next for Harper) Earlier: TODO (spec run 3800224: part a = Backlog 142 [READY], section 290: flat Melee Yoshi's Story layout as STAGES.storyheights; done-when refined: Melee's blast zones give usmash -7 % (140 -> 130 %), so the test asks <= 0.95 x battlefield and fsmash below it; part b = Randall (Next for Harper 2); slopes after M2-STG-08) Earlier: TODO
area: stage   deps: M2-STG-00   size: M
why: A legal Melee stage: a small main stage with slanted edges, 3 platforms (the top one smaller), and a low ceiling blast zone, so up-KOs come early.
spec: Main width ≈ 0.78× Battlefield's [verify ratio], slanted ends (slopes on the main surface near the edges, so the walls are not vertical: needs slope physics, see M2-STG-08). A cloud platform? Melee's Randall the cloud moves under the right edge on a timer: include a moving cloud platform (deterministic loop). Blast zones: smaller top and sides.
done when: the general stage list plus: the cloud's position is a pure function of frame; usmash KO % on Story Heights is ≥ 15% lower than on Proving Grounds.

### M2-STG-03 "Dream Fields" (Dream Land layout)
status: DONE 83a2916 ([MANUAL] 2026-12-22: all three parts were verified on 2026-12-18; only this line was left open) Earlier: ASSIGNED b2f9833 (verify run 2026-12-18: part b DONE 5aa9f59 (REVIEW item 94, section 293 promoted); part c DONE 83a2916 (REVIEW item 95, section 296 promoted); the roadmap item is complete) Earlier: ASSIGNED 3800224 (verify run 2026-12-17: part a DONE 16e0c9b (section 286). Spec run: part a = REVIEW item 77 (Lucas, section 286); part b = Backlog 146 [READY] wind behind settings.hazards, section 293; part c = Backlog 147 [READY] the title "Hazards" button, section 296) Earlier: TODO (spec run c188536: part a = Backlog 139 [READY], section 286: the layout as STAGES.dreamfields data (Melee Dream Land numbers, SmashWiki); done-when refined: Melee's blast zones give usmash +14 % (measured 140 -> 160 %), so the test asks usmash >= 1.1 x battlefield, fsmash >= battlefield; part b = wind behind settings.hazards (Next for Harper 4))
area: stage   deps: M2-STG-00   size: M
why: A legal Melee stage: big, high platforms, and the biggest blast zones (long matches). A wind hazard (Whispy blowing) is a non-competitive toggle.
spec: Main ≈ 1.1× Battlefield, platforms higher than Battlefield's, blast zones about 25% larger. Optional wind (stage hazards toggle): every 20 s a 4 s wind pushes everyone 1.2 units per frame horizontally.
done when: the general list plus: hazards off = no wind ever. The KO % is ≥ 15% higher than on Proving Grounds.

### M2-STG-04 "Fountain Steps" (Fountain of Dreams layout)
status: DONE 3a121c3 (verify run: part b DONE 3a121c3; verify run 9d1369f: part a DONE f48ada1; spec run 0520478: part a = REVIEW item 90, part b = item 91 (Benjamin chain, from Backlog 140 / 148)) Earlier: TODO (spec run 3800224: part a = Backlog 140 [READY], section 287; part b = Backlog 148 [READY], section 292: side platforms dy 86.8 +- 43.4 on a 600-update sine, phases 0 / PI (motion.phase), estimate; done-when "pushed onto the main stage" cannot arise: they never reach it) Earlier: TODO (spec run c188536: part a = Backlog 140 [READY], section 287: the layout as STAGES.fountain data, side platforms still at an estimated height; part b = rising / sinking side platforms with item 66's motion plus a phase (Next for Harper 3))
area: stage   deps: M2-STG-00   size: M
why: A legal Melee stage with moving side platforms (they rise and sink on a timer) and an underside lip that makes recovery awkward.
spec: Main ≈ Battlefield width, sloped underside (the stage body is a wedge, which changes wall and underside behaviour: needs M2-STG-08). The 2 side platforms move up and down independently on deterministic timers (and can sink into the stage). The top platform is fixed.
done when: the general list plus: platform positions are a pure function of frame; a player standing on a sinking platform is pushed onto the main stage, not into it.

### M2-STG-05 "Arena Shift" (Pokémon Stadium layout, transformations)
status: DONE 0b1eac1 (spec run 7f302bd: part d verified, REVIEW item 235, section 408 promoted; every done-when holds: the cycle is pure in matchFrames (307), a vanishing part drops its riders (307 / 408), the rock form's rock has walls (408)) Earlier: ASSIGNED cf72a06 (verify run cf72a06: part d = Benjamin, REVIEW item 235) Earlier: TODO (spec run 973327c: part d = Backlog 235 [READY], section 408: STAGES.arena.bodies = one rock { dx 120, dy 90, w 140, depth 90, ledges [false, false], form 'rock' }, getPlatforms filters bodies by form (estimate, GDD deviations); Harper's draft M2-STG-05d rewritten; after d, open: slopes on form geometry (needs sloped solid bodies, M2-STG-08)) Earlier: TODO (spec run 4022b72: part c DONE 76e7af3 (REVIEW item 101, section 307 promoted); parts a-c done; left: part d = the forms' walls / solid parts, after M2-STG-08c (several solid bodies)) Earlier: ASSIGNED 63dcef5 (verify run 63dcef5: part c = REVIEW item 101 (Lucas, from Backlog 161, section 307)) Earlier: ASSIGNED d6af291 (spec run b2f9833: part c = Backlog 161 [READY], section 307: plats entries tagged form base / fire / grass / rock / water, getPlatforms keeps the current form (stageForm), stepPlatforms rebuilds on a change; all 4 forms as soft platforms (estimate, GDD deviations); Harper's draft proposals/done/M2-STG-05c.md rewritten (fire only, invented numbers, no rebuild); part d = rock-form walls and other solid parts, after M2-STG-08) Earlier: ASSIGNED d6af291 (verify run 9d1369f: part b DONE edbe90b; verify run d6af291: part a DONE bca9ba8 (section 291 promoted); part b = REVIEW item 88 (Lucas, from Backlog 155, section 301)) Earlier: ASSIGNED 73c47dc (part a = item 87) Earlier: TODO (spec run 54f7f28: part b = Backlog 155 [READY], section 301: arenaForm / arenaWarn clock (base 3600, form 1800, warn 180, estimate) and the tremor; Harper's draft rejected (invented geometry); part c = one form's geometry (Next for Harper 4)) Earlier: TODO (spec run 3800224: part a = Backlog 143 [READY], section 291: the base form as STAGES.arena; parts b-d = the transformation cycle and forms (Next for Harper 3)) Earlier: TODO
area: stage   deps: M2-STG-00   size: L
why: A legal Melee stage with a flat main and 2 platforms, which transforms into 4 variants (fire, water, rock, grass) with walls, slopes and different platforms, every ~60 s.
spec: The base form plus 4 transforms, each with its own geometry list. Transitions: 3 s of shaking, then the new geometry. Players standing on a part that disappears fall. A "No transforms" option (the base form only) is in the Competitive preset? Tournaments used transforms [verify Melee rulesets]: Competitive keeps transforms on.
done when: the general list plus: the transform cycle is a pure function of frame; a player standing on a vanishing part falls; walls in the rock form stop players like the main body's walls.

### M2-STG-06 Hazard stage "Crane Yard"
status: DONE eb82152 (part a 27ca1a6, part b eb82152)
area: stage   deps: M2-STG-00   size: L
why: Owner decision 4: 4 hazard stages. A construction yard: a crane carries a girder platform across the stage on a loop, and a wrecking ball swings through the middle every 30 s (hazard, hits for 18 damage and strong KB).
spec: Moving girder platform (soft). Wrecking ball hitbox along a deterministic pendulum. Hazards off = no wrecking ball, the girder still moves.
done when: the general list plus: the wrecking ball deals 18 damage and its path is a pure function of frame.

### M2-STG-07 Hazard stage "Train Top"
status: DONE 2013b28 (part d: verify run c5a6cf2, section 471 promoted; swapX + motion.swap 1500 + q.warn; parts e, f DONE e671e8c) Earlier: ASSIGNED 7f302bd (spec run 7f302bd: part d = REVIEW item 246, Benjamin, section 471: motion.swap 1500 on both side cars, swapX(q, mf), q.warn; with hazards on only (estimate, GDD deviations); written by the reviewer from the design of spec run 31b0448 after 3 CI rejections of M2-STG-07d-3) Earlier: ASSIGNED 4085625 (spec run 31b0448: Harper's draft M2-STG-07d-2 rejected: flipping the drift phase by pi each 1500 updates only reverses the 40-unit drift, the cars never change order; the design to draft is in proposals/rejected/20261223-025400-M2-STG-07d-2.md: swapX(q, mf), slide out 1380..1439, swap at 1440, slide in 1440..1499, q.warn 60 updates before) Earlier: ASSIGNED 4085625 (verify run 4085625: parts e and f DONE e671e8c (section 411 / 412 promoted; 07e alone makes the CPU reach and hit a player on a side car, hp 34 / 69, so item 239's spec was not needed; part d still open) Earlier: ASSIGNED 72b749b (spec run 72b749b: part b DONE e5ebe05 (section 380 promoted), part c DONE ed2c807 (section 407 promoted); seam finding (play-test): cpuThink treats only platforms[0] as the stage, so a level 9 CPU on the track rides it to its death (0 of 6 drop spots survived) and never reaches a player on a side car (0 damage in 600 updates; 0 KOs in 24000 CPU updates on Train Top); new part e = REVIEW item 238 (Benjamin, section 411: cpuBody(c), the nearest main non-track body, is the CPU's stage; airborne under its bottom = offstage; a CPU on a track jumps off), part f = item 239 (Benjamin, After e, section 412: run and full-hop across a gap to a target on another body); part d (the cars change order) redraft for Harper (draft M2-STG-07d rejected: no blocks, its 1380 / 1500 numbers contradict its own slide timing, no rule for how a swap combines with part c's motion)) Earlier: ASSIGNED 973327c (spec run 973327c: part a DONE ee37768 (section 379 promoted, its "cars still" relaxed to within 40 for part c); Benjamin = b (230, section 380), then c (234, section 407: the side cars drift as solid bodies with motion { ax 40, ay 0, period 1500 }, phase 0 / pi; riders and ledge-hangers move with them; Harper's draft M2-STG-07c-2 rewritten); part d = the cars change order every 25 s without moving platforms[0] (Next for Harper 1)) Earlier: ASSIGNED 1cd0d30 (spec run 1cd0d30: part a = REVIEW item 229, Benjamin, After M2-STG-08e, section 379: STAGES.traintop, middle car = main body w 420, cars w 300 / 360 as bodies dx -360 / 480, 60-unit gaps, blast as Proving Grounds (estimate, GDD deviations); Harper's draft CI-rejected and replaced; part b = Backlog 230 [READY], section 380: the track as a 4th body (dx -1600, dy -230, w 3600, no ledges, track 20, moved in stepPlatforms) and camera; part c = cars change order every 25 s (Next for Harper 1)) Earlier: TODO (spec run b2f9833: Harper's draft M2-STG-07a rejected: cars at dy 0 coincide with the track, and players spawn on the main body (the track). Train cars are solid bodies with ledges (Big Blue); getPlatforms has one solid body (platforms[0]), so several solid bodies come first: deps + M2-STG-08) Earlier: TODO [MANUAL] 7d45cb8: the 3D scene `traintop` exists, cars and track included.
area: stage   deps: M2-STG-00, M2-STG-08 (several solid bodies; spec run b2f9833)   size: L
why: A scrolling stage like Melee's Big Blue/Mute City: fighters on top of moving train cars; the ground below is a fast-scrolling track that carries players off-screen (deadly).
spec: 3 train cars of different lengths, gaps between them. Every 25 s the cars change order (the back one moves forward). The track below scrolls at 20 units per frame and carries anyone touching it into the left blast zone.
done when: the general list plus: car positions are a pure function of frame; touching the track carries the player to the left blast zone within 90 frames unless they jump.

### M2-STG-08 Slopes and non-rectangular stage bodies
status: ASSIGNED 1cd0d30 (verify run c75e88d: part e DONE 55689e7 (section 367 promoted); spec run 1cd0d30: part e = REVIEW item 217, Benjamin, After none, section 367) Earlier: ASSIGNED 17fc41c (verify run 17fc41c: part c DONE 85cc277 (section 366 promoted); spec run: part c = REVIEW item 216, Lucas, After: none, section 366; part e = Backlog 217 [READY], After 216) Earlier: ASSIGNED dfcdfa2 (spec run: Harper's M2-STG-08c draft reviewed -> Backlog 216 [READY], section 366: S.bodies [{ dx, dy, w, depth, ledges }] add solid bodies after platforms[0] (which stays the main body for blastZone / spawns / respawn / CPU), p.ledgeBody (exact), ledgeSide by that body, ledge jump / getup to its top, edge-hog per body; new part e = Backlog 217 [READY], After c, section 367: roll edge stop by p.onPlat, wall-tech jump direction from the teched wall (seam finding); still open after c-e: sloped solid bodies and "knockback into a 60 degree wall" (done-when)) Earlier: ASSIGNED 81e1eb4 (verify run: part d DONE 4c4706b (REVIEW item 196, section 346 promoted); part c (several solid bodies) next for Harper) Earlier: ASSIGNED 03011ce (spec run: part d = REVIEW item 196, Lucas, section 346, from Backlog; part c (several solid bodies) next for Harper) Earlier: ASSIGNED 0adb5f6 (spec run: part b DONE 1e91ce7 (REVIEW item 173, section 324 promoted); part d = Backlog 196 [READY], seam finding: stepPlatforms carries resting items / stop projectiles on a moving slope via surfaceY, projGround + 0.01 (section 346); part c (several solid bodies) next for Harper) Earlier: ASSIGNED a16d0fb (verify run: part b = Backlog 173 -> Benjamin (open, section 324)) Earlier: ASSIGNED bee53f1 (verify run bee53f1: part a DONE 923cd63 (REVIEW item 107, section 314 promoted); spec run 4022b72: part a was REVIEW item 107, Lucas, section 314: soft platforms with `slope`, SLOPE_SNAP 8; part b = Backlog 173 [READY], section 324: surfaceY for projectiles / items; part c = several solid bodies with walls and ledges (Next for Harper 1); then sloped solid bodies and wall knockback (done-when "knockback into a 60 degree wall")) Earlier: TODO
area: stage   deps: M2-STG-00   size: L
why: Story Heights, Fountain Steps and Arena Shift need slopes and non-vertical walls. The current collision handles axis-aligned rectangles only.
spec: Stage surfaces as polylines with ground, wall and ceiling segments by angle (ground ≤ 50° from horizontal). Players walk along slopes (velocity follows the slope). Landing on slopes uses the slope normal for tech and knockdown. Ledges stay at specific corners.
done when: tests: walking up a 20° slope gains height. Knockback into a 60° wall behaves as a wall (tech/bounce). Fuzz on a sloped stage stays clean.

### M2-STG-09 Hazard stage "Lava Temple"
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 438)
area: stage   deps: M2-STG-08   size: L
why: A rising lava hazard like Melee's Brinstar: lava rises in cycles and damages anyone who touches it (12 damage, a fixed upward launch).
spec: A stage with breakable pillars (the Brinstar pillars that can be destroyed) and rising lava every 40 s. Lava is a hitbox with a fixed KB that pops players upward (not a KO).
done when: the general list plus: the lava cycle is a pure function of frame; lava never KOs directly (a test at 0% and 150%); pillars break after 30 damage and respawn after 20 s.

### M2-STG-10 Hazard stage "Floating Isles"
status: DONE 927078f ([MANUAL] owner session 2026-12-23: STAGES.isles, five sets of islands, section 463; won at place b8 of Adventure)
area: stage   deps: M2-STG-08   size: L
why: A stage with no main stage after a timer (Melee Poké Floats style): a series of floating islands scroll by, one set every 30 s.
spec: 5 island configurations in a fixed order, each scrolling in, staying 20 s, then scrolling out. Hazards off = the first configuration stays forever.
done when: the general list plus: configurations change on a frame-pure schedule; spawn points always land on an island.

### M2-STG-12 Secret Forest
status: DONE 75b4b8a (section 487)
area: stage   deps: M2-STG-01, M2-ENG-08   size: L
why: Owner decision 44.
spec: A clearing at night in a forest of giant glowing mushrooms, won by beating Shroom at the end of Adventure+ and closed until then. Caps of mushrooms as platforms; with hazards on, some of them throw up whoever lands on them. Everything breathes and changes its colours slowly; nothing flashes (at most one change of brightness in a second), and with reduced flashes the colours stand still.
done when: as for every stage (M2 stages): blast zones, a CPU that gets back, all sizes, the hazard's warning, a picture on the stage select once it is open.

### M2-STG-11 Stage select screen and legal stage list
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 432; pictures, legal stars, Random)
area: menu   deps: M2-STG-02..10, M3-UI-01   size: M
why: The title's stage button cycles 2 stages. With 10 a grid with thumbnails is needed, plus "Random" (from a chosen list), plus a legality flag per stage for Competitive.
spec: A grid of stage thumbnails (rendered from geometry), a legal-stage marker, Random (random among selected or legal ones), a hazards toggle (per stage). Gamepad and touch navigable. Fits at 667x375.
done when: browser-check: all 10 stages selectable at all sizes; Random picks only legal stages in Competitive.

## M2 items (owner decision 10)

### M2-ITM-00 Item system
status: DONE 6d9f4fe ([MANUAL] 2026-12-23: parts a to i are verified and their tests promoted, sections 313, 316-320, 327, 328 and 337; only this line was left open) Earlier: ASSIGNED 81e1eb4 (verify run dd3ec02: part z DONE 8a61ca9 (section 361 promoted); part aa DONE f0670ca; part h DONE 0cd33f4 (section 338 `M2-ENG-01h:` promoted); parts i-n = Backlog 189-194, open) Earlier: ASSIGNED 16e9b68 (verify run: part g DONE fb739fb (section 338 promoted); part h = item 188, Benjamin, open) Earlier: ASSIGNED b38ab35 (verify run: part f DONE 6b6693c (section 335 promoted); part g DONE 9c571f1 (section 327 promoted); remaining parts per Backlog) Earlier: ASSIGNED 6ee4f9e (verify run: part f DONE 5bdd0df (section 320 promoted); part g = item 176, Benjamin, open) Earlier: ASSIGNED 7ed4387 (verify run: part i DONE 6d9f4fe (section 337 promoted); part f = item 172, Benjamin, open) Earlier: ASSIGNED 56e22f1 (verify run: part h DONE 9eb1148 (section 328 promoted); part e DONE 0915702 (section 319 promoted); open: part h = item 177, part i = item 186, Benjamin) Earlier: ASSIGNED cd67605 (spec run: part d DONE 08563ff (section 318 promoted); part e = REVIEW item 171 (Benjamin, open); part h = item 177 (Benjamin, After 00e, from Backlog); new part i = item 186 (Benjamin, After 00h; seam finding: a thrown item in `projectiles` is not counted toward ITEM_MAX, so a rest / catch with 4 items out loses it; section 337); parts f, g = Backlog 172 / 176 [READY]) Earlier: ASSIGNED abe8352 (verify run: part c DONE c7013ea (section 317 promoted); parts d, e open, Benjamin) Earlier: ASSIGNED f740146 (spec run: part c = REVIEW item 169, part d = item 170 (After 169), part e = item 171 (After 170), all Benjamin; parts f, g, h = Backlog 172 / 176 / 177 [READY]; seam check: items 169-171 / 177 / M2-ENG-01f edit disjoint lines) Earlier: ASSIGNED e3212a1 (verify run: part b DONE 83347ff verified; part c = REVIEW item 169, Benjamin) Earlier:  ASSIGNED c7e0e2c (spec run c7e0e2c: part b = REVIEW item 168, Benjamin, section 316; parts c-f = Backlog 169-172 [READY]; new part g = Backlog 176 [READY] (a resting item rides a moving platform, section 327, seam finding); new part h = Backlog 177 [READY] (spawn schedule survives skipped updates: itemLastF, section 328, seam finding)) Earlier: ASSIGNED 4022b72 (spec run 4022b72: part a = REVIEW item 106, Lucas, section 313: items / ITEM_FREQ / ITEM_TYPES.capsule / spawnItem / stepItems / itemRng; parts b-f = Backlog 168-172 [READY]: pickup (316), throw as a projectile (317), catch (318), 20 s despawn + blink (319), title Items button (320); estimates in GDD deviations "Items: system") Earlier: TODO
area: item   deps: M2-ENG-03, M1-ATK-08   size: XL
why: No items exist.
spec: Items are sim entities: `{ type, x, y, vx, vy, holder, state, timer }`. Spawning: a frame-based schedule from the rule set's item frequency (None/Very Low/Low/Medium/High/Very High) and the per-item toggles, using the seeded RNG. Spawn points: random positions above stage surfaces. Pickup: A near an item while grounded (or an aerial pickup with Z in the air [verify Melee: air catch with A]). Holding: the item is drawn in the hand. Throwing: Z or a smash input throws it in 4 directions (soft or hard by the smash vs tilt input). A thrown item is a projectile (M2-ENG-03) with item-specific properties. Item catching: A or Z at the right time catches a thrown item. Items despawn after 20 s on the ground (blinking for the last 3 s).
done when: tests: an item spawns on a frame-pure schedule; pickup, throw (4 directions, soft/hard), catch, despawn. Items off = nothing ever spawns (Competitive preset). Fuzz with items at Very High stays clean.

### M2-ITM-01 Item settings screen
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 432; the items screen)
area: menu   deps: M2-ITM-00, M3-UI-01   size: M
why: Owner decision 10: per-item toggles and a frequency setting.
spec: A grid of all items with on/off toggles, "all on", "all off", the frequency slider. Gamepad and touch navigable. Stored in the rule set (M3-RULE-01).
done when: browser-check at all sizes. The setting persists.

### Item list (M2-ITM-02 to M2-ITM-17, 16 items)
Each item below is a separate roadmap item. Shared done when: spawn, pickup, use or throw, a damage test, a pose for holding it, an SFX and a visual effect, distinct silhouette (G5), and a fuzz run with only that item at Very High.

#### M2-ITM-02 Crate (container)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00   size: S
spec: A heavy box that can be thrown (slow, 12 damage). Breaking it (with attacks, 15 HP, or a hard throw) releases 1-3 random items. 1/12 chance it explodes when broken (Melee crate behaviour [verify]).
done when: shared list plus: break releases items; the explosion chance is 1/12 ± 3% over 1200 seeded trials.

#### M2-ITM-03 Capsule (small container)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00   size: S
spec: A small throwable that opens on landing or contact, releasing one item. 1/8 chance it explodes [verify].
done when: shared list.

#### M2-ITM-04 Bat (melee weapon, home-run bat)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00   size: S
spec: While held, A moves use the bat (swing reach +40). The bat's fsmash is a huge KO move (KOs at ~20% [verify Melee home-run bat]) with a long startup. Throwing it does 8 damage. Used by the Home-Run Contest (M3-MODE-04).
done when: shared list plus: bat fsmash KOs Stick at centre at ≤ 30%.

#### M2-ITM-05 Beam sword (melee weapon, long reach)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00, M2-ENG-09   size: S
spec: A glowing blade item: A moves become sword swings with reach +60 and +4 damage. Its length grows with the strength of the swing (tilt/smash).
done when: shared list.

#### M2-ITM-06 Fan (melee weapon, fast weak)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00   size: S
spec: A fan that makes A attacks very fast (startup 2) and very weak (2 damage) with high shield damage. Melee's fan infinites were a known issue: limit to 4 hits in a row on a shielding opponent, then the shield pushback separates them.
done when: shared list plus: the 4-hit shield limit test.

#### M2-ITM-07 Bomb (throwable explosive)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00   size: S
spec: A bob-omb-style bomb that explodes on hard contact (20 damage, a large radius, strong KB). If left on the ground for 6 s it starts walking and explodes on anyone it touches, or after another 5 s.
done when: shared list plus: the walk timer and the explosion on contact.

#### M2-ITM-08 Motion mine (trap)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00   size: S
spec: A throwable that sticks to surfaces, arms after 60 frames, and explodes when any player (including the thrower) comes within 30 units (18 damage).
done when: shared list plus: arming delay and the trigger radius.

#### M2-ITM-09 Slingshot (shooter, no guns)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00, M2-ENG-03   size: S
spec: Shoots pebbles (3 damage, flinch) with A, 12 shots. A shot is a projectile with gravity (not hitscan). Empty: throw it (4 damage).
done when: shared list plus: shot count and pebble arc.

#### M2-ITM-10 Shell (bouncing projectile)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00, M2-ENG-03   size: S
spec: Thrown, it slides along the ground and bounces off walls, hitting anyone repeatedly (7 damage). Jumping on it stops it (Melee green shell behaviour).
done when: shared list plus: the wall bounce and the stomp stop.

#### M2-ITM-11 Food (healing)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00   size: S
spec: Several small food items that heal 5-15% on pickup (picked up by walking over, or A). Not throwable.
done when: shared list plus: heal amount; percent never below 0.

#### M2-ITM-12 Heart (big heal)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00   size: S
spec: Heals 100%. Rare (spawn weight 1/4 of normal).
done when: shared list.

#### M2-ITM-13 Star (invincibility)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00, M1-HIT-06   size: S
spec: Bounces around the stage. Touching it = 10 s of invincibility (rainbow body colour cycle, plus a pattern for colourblind players), with no other change.
done when: shared list plus: 600 frames of invincibility; attacks hit the invincible player with hitlag only.

#### M2-ITM-14 Growth mushroom (size up)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00   size: M
spec: The player grows ×1.5 for 15 s: hurtbox and hitboxes ×1.5, damage ×1.2, weight ×1.5, speed ×0.9. A hit by another mushroom while big reverts it.
done when: shared list plus: the scale factor on hurtbox and hitboxes; the timer.

#### M2-ITM-15 Shrink mushroom (size down)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-14   size: S
spec: The player shrinks ×0.6 for 15 s: damage ×0.7, weight ×0.6. Touching it makes the toucher small. Hit by a growth mushroom = normal again.
done when: shared list.

#### M2-ITM-16 Feather (extra jumps)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00   size: S
spec: Held passively, it gives 3 extra air jumps until it's thrown or used up.
done when: shared list plus: the jump count.

#### M2-ITM-17 Warp ball (assist summon)
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: item   deps: M2-ITM-00   size: M
spec: The Poké Ball archetype: thrown, it opens on landing and releases one of 4 creature hazards that act for 6-10 s: a fire spitter (stationary, shoots fireballs), a bouncer (bounces around and hits), a freezer (a slow homing freeze cloud), a sleeper (a sleep aura). Each creature is attributed to the thrower and never hits the thrower or their team.
done when: shared list plus: each creature's behaviour with a frame-pure decision path; it never hits its owner.

### M2-ITM-18 Item balance and CPU item use
status: DONE df0315f ([MANUAL] owner session 2026-12-22: sections 404, 405)
area: cpu   deps: all M2-ITM items, M1-CPU-01   size: M
why: CPUs must pick up and use items or they will be easy to beat in item matches.
spec: CPU level ≥ 3 picks up items within 200 units, uses weapons, throws throwables at the opponent, avoids mines and walking bombs, goes for heals at > 80%.
done when: tests per item category: CPU picks up and uses it in ≥ 60% of scripted spawns at level 9.

## M2 cosmetics

### M2-COS-01 6 colour alts per fighter
status: DONE 9583920 ([MANUAL] owner session 2026-12-22: sections 401-403)
area: art   deps: M2-ENG-02   size: M
why: Owner decision 15.
spec: Each fighter has 6 alts: a body colour, a line colour, and an accessory colour (scarf, cape, sword...). Alts must keep the player-colour readability (the player indicator above the head and the team colour outline stay). Choose them on the character select screen with a button (X/Y on pad, a tap on touch).
done when: browser-check: each alt renders and is distinguishable from the others (pixel diff > 10%); two players with the same fighter can't pick the same alt in a match (the second one gets the next free alt).

### M2-COS-02 Unlockable cosmetics
status: DONE e7404fd (src/render/hats-own.js, trails in src/data/glow.js, section 483)
area: art   deps: M2-COS-01, M3-UNL-01   size: M
why: Owner decision 8: cosmetics unlock through play.
spec: Per fighter: 2 hats/headgear and 1 trail colour set unlockable (examples: a crown, a bandana, a halo; trails gold, ice, shadow). Cosmetic only (no hitbox changes).
done when: the unlock conditions exist in the unlock table (M3-UNL-01) and the items render.

### M2-COS-03 Victory poses and results screen per fighter
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 433)
area: art   deps: M2-ENG-02   size: M
why: The game over screen shows text only. Melee shows the winner's victory pose.
spec: Each fighter has 3 victory poses (picked by the button held at the result: A/B/none). The results screen shows the winner's pose, then stats (M3-STAT-02).
done when: browser-check: each fighter's poses render on the results screen.

## M2 per-fighter CPU behaviour
The generic CPU (M1-CPU-*) plays every fighter badly in fighter-specific ways. Each fighter gets one CPU item, done after the fighter's kit item. Shared done when: in a 10-minute level-9 soak vs a level-9 Stick, the CPU uses each special at least 5 times; its self-destruct rate is < 2%; it recovers from ≥ 100/108 spots below the lip on Proving Grounds (as the current stage-body test), using the fighter's real recovery.

### M2-CPU-STICK Stick CPU
status: DONE 4c991a0 ([MANUAL] owner session 2026-12-22: section 399)
area: cpu   deps: M2-FTR-STICK, M1-CPU-07   size: S
spec: Combo routes: dthrow → uair (0-40%), dthrow → fair (40-80%), up-tilt chains on fast-fallers. Edgeguard with fair meteor (frames 8-9) at level ≥ 8.
done when: the shared list plus: fair meteor attempts against a recovering opponent at level 9 ≥ 20% of edgeguards.

### M2-CPU-BRICK Brick CPU
status: DONE 4c991a0 ([MANUAL] owner session 2026-12-22: section 399)
area: cpu   deps: M2-FTR-BRICK   size: S
spec: Uses fsmash armor to trade through jabs (start fsmash when the opponent is in jab range). Fortress up-B out of shield.
done when: the shared list plus: armored fsmash through a jab in ≥ 50% of scripted jab pressure situations at level 9.

### M2-CPU-ZIP Zip CPU
status: DONE 4c991a0 ([MANUAL] owner session 2026-12-22: section 399)
area: cpu   deps: M2-FTR-ZIP   size: S
spec: Goes for the knee (fair sweet spot) as a KO move at > 70%; uses side-B to pass through and punish shields.
done when: the shared list plus: knee sweet spot hits ≥ 30% of fair hits at level 9 when the opponent is above 70%.

### M2-CPU-VOLT Volt CPU
status: DONE 4c991a0 ([MANUAL] owner session 2026-12-22: section 399)
area: cpu   deps: M2-FTR-VOLT, M1-CPU-04   size: M
spec: Short-hop dart pressure at range, shine out of shield at level ≥ 7, waveshine combos at level ≥ 9, multishine never (it's a style trick, not a strong option), up-B angled to the ledge (not to the stage top) when recovering low.
done when: the shared list plus: shine OoS in ≥ 40% of blocked-attack situations at level 9.

### M2-CPU-BLADE Blade CPU
status: DONE 4c991a0 ([MANUAL] owner session 2026-12-22: section 399)
area: cpu   deps: M2-FTR-BLADE   size: S
spec: Spaces fair at tipper range (keeps the opponent at the sword tip distance), uses counter on reads (only when the opponent is mid-startup), chaingrabs fast-fallers with fthrow at level ≥ 8.
done when: the shared list plus: ≥ 40% of Blade's fair hits at level 9 are tippers.

### M2-CPU-HOOK Hook CPU
status: DONE 2f75b6e (chain used in 22 of 30 low recoveries, recovers 36 of 36)
area: cpu   deps: M2-FTR-HOOK   size: S
spec: Charges neutral-B at a distance, uses the tether to recover low, avoids tether grab at close range (too slow) except as a punish.
done when: the shared list plus: the tether is used in ≥ 50% of low recoveries.

### M2-CPU-PUFF Puff CPU
status: DONE 9583920 ([MANUAL] owner session 2026-12-22: sections 401-403)
area: cpu   deps: M2-FTR-PUFF   size: S
spec: Bair walls, Rest only as a confirmed punish (after an uthrow or out of a dair at low %) or a read at level 10; never Rest whiffs below level 5.
done when: the shared list plus: Rest whiff rate (no hit) ≤ 20% at level 9.

### M2-CPU-TWINS Twins CPU
status: DONE feaace9 (waits for the one who is cut off, wobbles from level 9 where the rule allows it, recovers 36 of 36)
area: cpu   deps: M2-FTR-TWINS   size: M
spec: Keeps the partner close (stops pressing forward when the partner is separated), desync-based mixups at level 10, wobble only when the rule allows it and level ≥ 9.
done when: the shared list plus: the partner is within 60 units ≥ 80% of the time at level 9.

### M2-CPU-SHADE Shade CPU
status: DONE 2f75b6e (every special in the 10-minute soak, no self-destruct in 20 minutes, recovers 36 of 36)
area: cpu   deps: M2-FTR-SHADE   size: S
spec: Stores needles at a distance, dthrow tech chases, vanish recovery aimed at the ledge or high depending on the opponent's position.
done when: the shared list plus: tech chase regrabs after dthrow ≥ 30% at level 9.

### M2-CPU-OGRE Ogre CPU
status: DONE 83525a5 ([MANUAL] owner session 2026-12-22, second part: section 454 lands the crushing punch on a broken shield in 22 of 24 cases, section 399 the shared list; the punch is left out of its "every special 5+ times", because he keeps it for somebody who cannot move and for the edge)
area: cpu   deps: M2-FTR-OGRE   size: S
spec: Crushing punch only as an edge punish or on a shield-broken opponent (never in neutral below level 3, where it's funny), dair spikes on recovering opponents, slow approach with jab and dtilt.
done when: the shared list plus: crushing punch lands ≥ 80% on shield-broken opponents.

### M2-CPU-SLICK Slick CPU
status: DONE ab91cf3 ([MANUAL] owner session 2026-12-23: section 461)
area: cpu   deps: M2-FTR-SLICK   size: S
spec: Wavedash approach at level ≥ 7 (Slick's long wavedash is its movement), up-B out of shield as a KO punish.
done when: the shared list plus: up-B OoS sweet spot hits at level 9 ≥ 50% of attempts.

### M2-CPU-LANCER Lancer CPU
status: DONE 895b529 (every special in the 10-minute soak, recovers 36 of 36)
area: cpu   deps: M2-FTR-LANCER   size: S
spec: Close-range pressure to land base sweet spots, counter on reads, pole vault recovery toward the ledge.
done when: the shared list plus: ≥ 40% of hits are sweet spots at level 9.

### M2-CPU-GOLEM Golem CPU
status: DONE 8ff6876 (every special in the 10-minute soak, recovers 36 of 36)
area: cpu   deps: M2-FTR-GOLEM   size: S
spec: Cargo throw routes toward the closest blast zone, stores punch charge whenever safe, recovers horizontally with up-B (never tries to recover from below the stage depth).
done when: the shared list plus: cargo throws are aimed toward the nearest blast zone in ≥ 80% of cases.

### M2-CPU-MIMIC Mimic CPU
status: DONE 74d20be (copies in 28 of 28 matches at level 9, breathes in from level 5, recovers 36 of 36)
area: cpu   deps: M2-FTR-MIMIC   size: S
spec: Inhales and copies at level ≥ 5, uses the copied ability as its main projectile, stone only as a landing mixup.
done when: the shared list plus: copies an ability in ≥ 60% of matches at level 9.

### M2-CPU-ECHO Echo CPU
status: DONE b73ff24 ([MANUAL] owner session 2026-12-22, second part: section 399, the shared list)
area: cpu   deps: M2-FTR-ECHO, M2-CPU-STICK   size: S
spec: Stick's CPU with more smash usage and a lower recovery threshold.
done when: the shared list.

### M2-CPU-GLITCH Glitch CPU
status: DONE bd53c0e ([MANUAL] owner session 2026-12-23: section 462)
area: cpu   deps: M2-FTR-GLITCH   size: S
spec: Bucket against projectile users, Judgement at mid range, no L-cancel attempts on its no-L-cancel aerials.
done when: the shared list plus: the bucket is used against ≥ 50% of incoming projectiles at level 9.

## M2 per-fighter art and sound
Each fighter's look is specified in its kit item. These items are the polish passes that come after the kit works.

### M2-ART-FTR-01 Silhouette test at small sizes
status: DONE e7404fd (tools/browser-check.js: all 120 pairs in three poses, 30 px tall; the closest pair differs by 22 %)
area: art   deps: all M2-FTR items   size: M
why: On a 667x375 phone with the camera zoomed out for 4 players, fighters are about 30 px tall. They must still be told apart.
spec: A Playwright test renders each fighter's idle, run and an attack pose at 30 px height in black on white. Pairwise pixel difference must be > 15% for every pair. Fighters failing it get a stronger accessory (bigger head shape, longer weapon, thicker lines).
done when: the test passes for all 120 pairs.

### M2-ART-FTR-02 Per-fighter trail and special colours
status: DONE e7404fd (src/data/glow.js, section 483)
area: art   deps: all M2-FTR items   size: S
why: A moves have white trails, B moves pink. With 16 fighters, B colours can differ per fighter while staying distinct from A trails (pillar 3).
spec: Each fighter has a B-move colour (from a set of 16 that are all far from white). A trails stay white for everyone.
done when: a colour distance test (each B colour vs white ΔE > 30).

### M2-ART-FTR-03 Weapon swing readability
status: DONE 4c991a0 ([MANUAL] owner session 2026-12-22: section 400)
area: art   deps: M2-ENG-09   size: S
spec: Sword, staff and chain swings draw an arc trail along the weapon tip for active frames only (so players can learn the active window from the visual), and a lighter, thinner arc for startup frames.
done when: render tests for active vs startup trails.

## M2 tuning targets for the new fighters
The reviewer adds these as GDD tuning targets when each fighter lands (measured like the current KO targets: fresh move, centre stage, vs a recovering level-9 Stick).

| Fighter | fsmash KO % | usmash KO % | Signature move target |
|---|---|---|---|
| Volt | 95-115 | 90-110 (strong usmash) | shine: 5 dmg, combo starter; uair KO 120-140 |
| Blade | tipper 70-90, sour 140+ | 120-150 | fair tipper KO at ledge 100-120 |
| Hook | 110-130 | 130-160 | full-charge neutral-B 90-110 |
| Puff | 110-130 | 130-160 | Rest 35-50 at centre |
| Twins (both hit) | 95-115 | 110-140 | 1 twin only: +30% KO % |
| Shade | 100-120 | 120-140 | fair never KOs below 160 |
| Ogre | 70-90 | 100-120 | crushing punch 35-50 at the ledge |
| Slick | 105-125 | 120-140 | up-B sweet spot 75-95 |
| Lancer | base 80-100, tip 130+ | 110-130 | counter on a 16% fsmash: KO at 90-110 |
| Golem | 80-100 | 110-130 | full punch 40-55 at centre |
| Mimic | 110-130 | 130-150 | hammer (ground) 85-105 |
| Echo | 85-100 | 125-145 | fair 110-130 |
| Glitch | 100-120 | 120-140 | Judgement 9: 20-35 |
These are starting ranges for the low time-to-kill pillar (Stick's fsmash target is 90-110). The reviewer may tune them once M2-BAL-02 gives the full matrix, but heavier, slower fighters always KO earlier with their smashes than light, fast ones.

---

# M3: Modes, 4 players, rule sets, meta systems

## M3 engine: N players

### M3-ENG-01 Generalise to N players (up to 4)
status: DONE d67bc6d ([MANUAL] owner session 2026-12-22: section 406; started before M2-ENG-01 closed, see CHANGELOG; body push does not exist in the game and was not added; handicap = M3-RULE-07)
area: eng   deps: M1-CPU-01, M1-ATK-10, M2-ENG-01   size: XL
why: Owner decision 5. The code assumes 2 players: `players[0]`/`players[1]`, `p1`/`p2`, `op` = the other player, `isTwoP()`, the HUD for 2, spawn points for 2, game over "P1 WINS!".
spec: `players` has 1-4 entries (plus partner bodies). Every pairwise check (hits, grabs, ledge occupancy, body push) loops over all pairs in a fixed order (by slot index, for determinism). "The opponent" becomes "the target" for CPUs and the "nearest" for things like throws. Per-slot: type (human keyboard 1/2, pad n, touch, CPU, off), fighter, alt, team, handicap. Body push between overlapping players is pairwise.
done when: a 4-player fuzz (5000 frames, all CPUs, rendering) is clean (it becomes a G2 check); a 3-player match ends correctly when 2 are out; hit order is independent of slot order (the trade test with 4 players).

### M3-ENG-02 Dynamic camera
status: DONE d67bc6d ([MANUAL] owner session 2026-12-22: src/render/camera.js, sections 379 and 406; margins and closest zoom differ from the spec on purpose, see FOLLOW)
area: eng   deps: M3-ENG-01, M2-STG-00   size: L
why: The camera is fixed (`VIEW`). With 4 players and bigger stages, the camera must zoom and pan to keep everyone in view (Melee style), within the stage's camera bounds.
spec: The camera target = the bounding box of all living players (plus a margin of 120 units, and a minimum view size of 900×506). Smoothed (critically damped, 8 frames). Clamped to the stage's camera bounds. Offscreen players get a magnifier bubble at the edge (Melee style), showing them at small scale with an arrow. The camera is presentation only: the sim never reads it (determinism).
done when: tests: with players far apart the view contains all of them; the magnifier appears for a player outside the view; the sim state hash is identical with the camera disabled.
phone: at 667x375 the minimum view size keeps fighters at least 28 px tall (measured in browser-check).

### M3-ENG-03 HUD for 4 players
status: DONE d67bc6d ([MANUAL] owner session 2026-12-22: section 406 and browser-check; plates at the top, name instead of an icon; stamina HP comes with M3-RULE-03)
area: hud   deps: M3-ENG-01   size: M
why: The HUD shows 2 percents and stocks.
spec: 4 HUD slots along the bottom, each with fighter icon, percent (colour by damage), stocks (icons up to 5, then "×n"), player tag or "CPU n", team colour. Touch layout leaves the HUD visible (no overlap with touch buttons at all sizes). Stamina mode shows HP instead of percent.
done when: browser-check at all 6 sizes with 4 players: no HUD element overlaps a touch control or another HUD element.

### M3-ENG-04 Player indicators and team colours
status: DONE d67bc6d ([MANUAL] owner session 2026-12-22: section 406)
area: hud   deps: M3-ENG-01, M3-A11Y-01   size: S
why: With 4 players and alts, players need a "P1"/"CPU" marker above the head and team outlines.
spec: A small triangle with the player number above each fighter (colour from the colourblind-safe palette plus a shape per slot: circle, square, triangle, diamond). In teams, outline colour = team colour.
done when: render test: every player has an indicator; shapes differ per slot.

### M3-ENG-07 Thrown players hit bystanders (from M1-GRAB-05, owner decision 34c)
status: DONE d67bc6d ([MANUAL] owner session 2026-12-22: section 406)
area: grab   deps: M0-GRAB-03, M3-ENG-01   size: S
why: See M1-GRAB-05: in free-for-all a thrown player who hits a bystander damages them.
spec: As M1-GRAB-05 (thrown body hitbox, 0.5 x throw damage, 10 frames after release, hits anyone but the thrower and the victim; logged estimate).
done when: a 3-player test: a thrown player flying into a bystander damages it; the thrower is never hit.

## M3 menus

### M3-UI-01 Character select screen
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 432; Set up on the title)
area: menu   deps: M3-ENG-01, M0-UI-01   size: XL
why: The title holds every setting in rows, which does not scale to 16 fighters × 4 slots.
spec: A Melee-style flow: Title → Mode select → Character select (4 slot panels, a fighter grid with icons, per-slot: type, alt, team, handicap, CPU level) → Stage select (M2-STG-11) → Match. Each human controls a cursor (pad stick, keyboard arrows/WASD, touch: tap). Pads join by pressing Start (M1-INP-05). "Random" fighter. Locked fighters show "?" (M3-UNL-01). Back goes back one screen. On phone: 1 touch cursor, slots for CPUs are set by tapping their panels.
done when: browser-check: the full flow at all sizes on touch, keyboard, and stub pads; 4 pads each pick a different fighter; settings persist between matches ("Rematch" keeps choices).

### M3-UI-02 Settings screen
status: DONE 7a1ca05 ([MANUAL] owner session 2026-12-22, second part: src/ui/home.js SETTING_TABS, section 444; a new setting adds its row there)
area: menu   deps: M3-UI-01   size: L
why: Settings are on the title. With controls, touch layout, audio, video, accessibility, gameplay and data settings, a dedicated screen with tabs is needed.
spec: Tabs: Controls (M1-INP-02, M1-TOUCH-05, rumble, haptics, tap jump), Audio (master, music, SFX, announcer, UI sounds), Video (quality, blood, screen shake, flashes, particles, show hitboxes in training), Accessibility (M3-A11Y), Gameplay (default rules, pause behaviour), Data (export/import, reset, unlock all). Each setting has a short description line.
done when: browser-check: every setting reachable and changeable by touch, keyboard and pad at all sizes; every setting persists (G8).

### M3-UI-03 Main menu and mode select
status: DONE 7a1ca05 ([MANUAL] owner session 2026-12-22, second part: section 444; Replays bcf13fa; Tournament 1ae0bf7; entries for unlocks and online come with those items) Earlier: TODO (part a DONE b626ee5: the Solo screen and Events, sections 437 and 440; left: the main menu itself)
area: menu   deps: M3-UI-01   size: M
why: The title is a settings form with FIGHT!.
spec: Main menu: Versus, Solo (Classic, Target Test, Home-Run, Multi-Man, Events), Training, Online (M4), Records/Stats, Replays, Settings, Unlocks/Collection, Credits. Big buttons, 1 column on phones, pad navigable. Title music.
done when: browser-check: each entry opens its screen at all sizes.

### M3-UI-04 Pause menu per mode
status: TODO (part a DONE b626ee5: pause off asks for a second press, section 433; part b DONE b626ee5: Retry and Quit for the solo modes, section 435; left: training options in the pause menu follow M1-CPU-10) Earlier: TODO
area: menu   deps: M3-UI-02, M3-RULE-01   size: S
why: Pause buttons depend on the mode (training has extras). Competitive presets disable pause (owner decision 15: Melee tournament rule) unless "Pause: on" in the rule set.
spec: Pause availability from the rule set. In Competitive with pause off, Start does nothing during a match (the touch II button is hidden). Training pause gets the training options (M1-CPU-10). Single-player modes get Retry and Quit.
done when: tests: Competitive preset, Start does nothing; Casual, it pauses.

### M3-UI-05 Results screen
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 433; Save replay bcf13fa)
area: menu   deps: M2-COS-03, M3-STAT-02   size: M
why: Game over shows "P1 WINS!" and 2 buttons.
spec: The winner's victory pose (M2-COS-03), placings for all players, per-player stats (KOs, falls, SDs, damage given/taken, longest combo, L-cancel %, tech %), Rematch / Change characters / Change stage / Menu / Save replay (M3-REP-02).
done when: browser-check at all sizes; stats match the match log in a scripted match.

### M3-UI-06 Onboarding and tutorial
status: ASSIGNED [MANUAL] owner session 2026-12-23, fifth part (not for the lanes, not for drafts)
area: menu   deps: M3-UI-03   size: L
why: Melee has no tutorial, and new players never discover L-cancelling, wavedashing or teching. A phone audience especially needs help.
spec: A "How to play" mode: a short interactive lesson series in training mode with prompts and checks: move, jump (short hop vs full hop), attacks (light/heavy/charge), specials, shield and dodges, grabs and throws, recovery and the ledge, then an advanced series: L-cancel, tech, DI, wavedash, dash-dance, shield drop, edgeguarding. Each lesson has success detection (e.g. "do 3 L-cancels"), and works on touch, keyboard and pad with the right button names shown for the current input.
done when: each lesson's success detection is tested with a scripted input; browser-check renders the prompts at all sizes; touch button names appear when the last input was touch.

### M3-UI-07 Credits and about
status: TODO (part a DONE 7a1ca05: the Credits screen, section 444; left: the build sha, which needs a step in the deploy workflow)
area: menu   deps: M3-UI-03   size: S
spec: Credits (the owner, the agents, libraries if any), a short "inspired by Super Smash Bros. Melee and Stick Arena; not affiliated with Nintendo" disclaimer (legal, see M4-LEGAL), version and build sha.
done when: the screen exists with the build sha from a constant updated at deploy.

## M3 rule sets

### M3-RULE-01 Rule set object and presets
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: src/sim/rules.js, sections 431 and 432)
area: rules   deps: M3-ENG-01   size: M
why: Owner decision 15: Competitive (4 stocks, 8:00, legal stages, items off, pause off) and Casual presets, plus custom rule sets.
spec: `ruleset = { mode: 'stock'|'time'|'stamina'|'coin', stocks, time, stamina HP, teams, friendlyFire, items (frequency + per-item toggles), stageList, hazards, pause, ledgeGrabLimit, wobbleLimit, handicap: 'off'|'on'|'auto', sdPenalty, launchRate, damageRatio, suddenDeath }`. Presets Competitive and Casual, plus up to 5 user-saved custom rule sets. The Competitive preset is locked (copy to edit).
done when: tests: each preset's values; a custom rule set saves and loads; the match reads only from the rule set (no other global decides stocks or time).

### M3-RULE-02 Stock and time limits, tiebreaks
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 431)
area: rules   deps: M3-RULE-01   size: S
why: Matches are stock-only with 3 stocks.
spec: Stocks 1-99, time limit off/1-99 min. When time runs out in a stock match: the most stocks wins, then the lowest percent; a tie goes to sudden death (M3-RULE-04) in Casual, and to the tournament tiebreak in Competitive (stocks, then percent, then... [verify: the Melee ruleset uses a 1-stock rematch on the same stage]).
done when: tests for each tiebreak path.

### M3-RULE-03 Time mode and stamina mode
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 431)
area: rules   deps: M3-RULE-01   size: M
why: Melee has Time (score = KOs − falls − SDs) and Stamina (HP counts down; at 0 the fighter is out, Melee 1.02 has stamina [verify]).
spec: Time mode: players respawn without limit; score per player; the KO credit goes to the last player who hit the victim within 8 s [verify]. Stamina: HP starts at the rule value (default 150), damage lowers it, knockback uses a fixed percent (Melee: knockback uses the damage taken as percent? [verify]), at 0 HP the player is KO'd.
done when: tests: time-mode scoring with credits; a self-destruct = −1; stamina 0 = out.

### M3-RULE-04 Sudden death
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 431)
area: rules   deps: M3-RULE-02   size: S
spec: Tied players restart at 300%, other players are removed. After 30 s, bombs fall from the sky (bomb items, M2-ITM-07, at increasing rates).
done when: test: a tie at time-out gives a sudden death with 300% on both; bombs start at 30 s.

### M3-RULE-05 Ledge-grab limit and other Competitive rules
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 431)
area: rules   deps: M1-TECH-05, M3-RULE-02   size: S
why: Tournament rules have a ledge-grab limit (if the game goes to time and a player grabbed the ledge more than 60 times, they lose).
spec: `ledgeGrabLimit` (off / 30-120, Competitive 60). At time-out the counts decide first, before stocks and percent. The HUD in training shows the count.
done when: test: at time-out the player with 61 grabs loses despite more stocks.

### M3-RULE-06 Teams and friendly fire
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: engine d67bc6d, screen section 432)
area: rules   deps: M3-ENG-01, M3-ENG-04   size: M
why: Melee doubles.
spec: 2 or more teams (red, blue, green, with colourblind shapes). Friendly fire on/off (Competitive doubles: on). With friendly fire off, teammates' hitboxes pass through each other. Stock sharing: a KO'd player with no stocks can take one of a teammate's stocks by pressing Start (Melee behaviour [verify the exact input]).
done when: tests: friendly fire off = no damage between teammates; stock steal works; the match ends when one team remains.

### M3-RULE-07 Handicap, damage ratio, launch rate
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 431)
area: rules   deps: M3-RULE-01   size: S
spec: Handicap 1-9 per player (Melee: it changes damage dealt and taken [verify the formula]). Damage ratio 0.5-2.0 (all damage). Launch rate 0.5-2.0 (all KB). Handicap "auto" adjusts after each match by the result.
done when: tests: damage ratio 2.0 doubles the damage of a jab; launch rate 0.5 halves KB; auto handicap changes after a loss.

### M3-RULE-08 Self-destruct penalty and KO credit
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 431)
area: rules   deps: M3-RULE-03   size: S
spec: KO credit = the last player whose hit put the victim in hitstun/tumble, valid until the victim lands and acts for 60 frames or 8 s pass. SD penalty in time mode: −1 (Melee) or −2 (option).
done when: tests per case.

## M3 single-player modes (owner decision 11)

### M3-MODE-01 Classic mode
status: DONE e654380 ([MANUAL] owner session 2026-12-22, second part: src/modes/classic.js, src/ui/classic.js, sections 457 and 458; the order of the stages and all numbers in GDD "Deviations from Melee")
area: mode   deps: M3-ENG-01, M3-RULE-01, M2 fighters ≥ 8, M3-BOSS-01   size: XL
why: Owner decision 11.
spec: A series of 10 stages: 5 single matches against random fighters on random stages (1-2 stocks), 1 team match (you + a CPU ally vs 2), 1 giant match (opponent with the growth mushroom effect), 1 "metal" match (a heavy, non-flinching opponent: weight ×2, a metal look), 1 Target Test bonus stage, 1 Multi-Man stage (10 opponents), then the boss (M3-BOSS-01). Difficulty 1-5 sets CPU levels. Stocks continue across stages (Melee). Score by time, damage and bonuses (no damage, quick KO, etc.; about 20 named bonuses with point values). Continues cost score.
done when: a scripted run (with an "instant win" debug flag) completes all 10 stages; scores and bonuses are computed; high scores per fighter saved.

### M3-BOSS-01 Classic boss: "The Hand"
status: DONE e654380 ([MANUAL] owner session 2026-12-22, second part: a giant pencil instead of a hand; replaced by CPU on 2026-12-23, M3-BOSS-02; stage `page` stays)
area: mode   deps: M2-ENG-03, M3-ENG-01   size: XL
why: Owner decision 11: Classic ends with an original boss (like Master Hand).
spec: A giant floating stick-figure hand (drawn with lines, 4× fighter scale) with HP (300 at difficulty 3, scaled), not KO-able by knockback (stamina-only). 10 attacks with clear tells (≥ 30 frames of telegraph for each): slap, punch, poke (multi-hit), grab and squeeze, finger gun (projectile bullets drawn as stars, not a gun: owner said no guns → "finger flick" shooting stars), crush from above, sweep, drill, laser line (a telegraphed vertical line), clap (if difficulty ≥ 4, a second hand appears at 50% HP). Deterministic attack selection from a seeded RNG.
done when: tests: every attack has a ≥ 30 frame telegraph; the boss can be defeated by a scripted attacker; every attack is avoidable (a scripted dodge path exists for each).

### M3-BOSS-02 The last boss: CPU
status: DONE 4f6d670 (first version a10edf9; since the owner's second request a fully mechanical Olmec head in 3D: src/render/olmec.js, src/render/boss.js, src/modes/boss.js, stage `mainframe` with leaksAt in src/sim/stage.js, sections 457, 464, 467; the entrance runs outside the match, see GDD)
area: mode   deps: M3-BOSS-01, M3-MODE-01, M5-MODE-02   size: XL
why: Owner decision 43: the end of Classic and of Adventure is a floating computer named CPU, not a pencil.
spec: A head as large as the pencil was, health instead of a percentage, nothing launches it. The face: a fully mechanical Olmec head after the owner's picture (dark steel plates with seams, heavy brows, glowing red eyes, a broad nose, thick lips, gears), in the colours and the light of its stage; no green text anywhere (second request of 2026-12-23; the first version followed the Sun Stone). The first time he is met he is a relief in the back wall; he cracks loose and floats forward in a cutscene of a few seconds that any button skips. A stage of its own: pipes that burst and let a green liquid out, live wires; both with warnings of at least 30 updates. At least ten attacks, each with a warning of at least 30 updates and a way past it; a second phase at half health.
done when: the tests of M3-BOSS-01 hold for him (warnings, every attack avoidable, a scripted attacker wins); the cutscene can be skipped, never moves the match clock and a replay or a snapshot plays through it exactly; the hazards warn for at least 30 updates and leave standing room at all times.

### M3-BOSS-03 The secret boss: Shroom
status: DONE 75b4b8a (section 488)
area: mode   deps: M2-FTR-SHROOM, M2-STG-12, M5-MODE-02   size: L
why: Owner decision 44.
spec: The last place of Adventure+, behind Glitch, unseen until Glitch is beaten there. Not a match like the others: Shroom as a boss with more than a fighter's means. Winning opens Secret Forest and Shroom.
done when: the place appears and opens as said, the fight can be won and lost, every attack only the boss has warns for at least 30 updates and can be avoided, a scripted attacker wins, both unlocks happen once.

### M3-MODE-02 Target Test (per fighter)
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: framework and the courses of the six fighters, section 437; clears proved by tools/target-clear.js, tests/clears.json)
area: mode   deps: M2 fighter items, M2-STG-00   size: XL
why: Owner decision 11.
spec: One stage layout per fighter (16 layouts), each designed around that fighter's movement and specials (e.g. Volt's uses the shine and up-B angles, Hook's tether points, Puff's 5 jumps). 10 targets per layout. Timer counts up. Best time saved per fighter. Each layout must be clearable: the reviewer writes a scripted clear (an input file) for each.
done when: per fighter: the scripted clear finishes; the layout has 10 targets; the best time is saved.

### M3-MODE-03 Target Test layouts (16, one item each)
Done in b626ee5 (2026-12-22): Stick, Brick, Zip, Volt, Blade, Puff (src/modes/targets.js). The rest comes with each fighter; until then a fighter without a course gets Stick's.
Each is one item `M3-TT-<fighter>` (status TODO, deps M3-MODE-02 and that fighter, size M). The design brief per layout:
- **Stick**: an all-round course: platforms, a wall jump section, a drop through a soft platform.
- **Brick**: targets behind breakable walls (armor moves), a heavy-fall section.
- **Zip**: a long horizontal course rewarding dash speed and the side-B pass-through.
- **Volt**: tight vertical shafts using up-B angles, a target only reachable by shine-stalling.
- **Blade**: targets at sword-tip range across gaps (disjoint reach).
- **Hook**: tether points on walls to swing between.
- **Puff**: a tall open sky with targets spread for 5 jumps and Pound.
- **Twins**: targets that need both twins (two targets hit on the same frame).
- **Shade**: needles at long-range targets, vanish through walls.
- **Ogre**: a short course with heavy targets (need 2 hits each).
- **Slick**: long slides and a misfire-only gap (the misfire is seeded so the scripted clear has a known seed).
- **Lancer**: pole-vault gaps.
- **Golem**: carry a crate (cargo) to break a target.
- **Mimic**: copy a target's "ability" (a special target that grants a neutral-B).
- **Echo**: Stick's course mirrored, harder.
- **Glitch**: a course of platforms that blink on and off on a timer.
done when: each layout's scripted clear passes; every target is reachable (the reviewer's clear proves it).

### M3-MODE-04 Home-Run Contest
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 435)
area: mode   deps: M2-ITM-04   size: L
why: Owner decision 11.
spec: A short platform with a sandbag (a non-attacking dummy, weight 100, no DI) and a bat (M2-ITM-04). 10 seconds to damage it, then launch it to the right. The stage extends far to the right (distance markers every 100 m equivalent). Distance in metres (a fixed conversion), records per fighter. A barrier keeps the sandbag on the platform until the time is up [verify Melee: a barrier on the platform edge]. The camera follows the sandbag after the launch.
done when: tests: the barrier holds until 10 s; distance is computed from the landing x; records saved per fighter.

### M3-MODE-05 Multi-Man (6 variants)
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 436)
area: mode   deps: M3-ENG-01, M1-CPU-03   size: L
why: Owner decision 11.
spec: Wire-frame-style enemies (drawn as dotted outlines), weak (1-hit KO-able at low % with low weight), with simple AI, up to 3 on screen at once. Variants: 10-Man, 100-Man, 3-Minute (KO as many as possible), 15-Minute, Endless (until KO'd), Cruel (enemies are strong, 0 weight-ish KB, the player is easy to KO; Melee Cruel Melee). Records per fighter per variant.
done when: tests: 10-Man ends after 10 KOs; 3-Minute ends at 10,800 frames; at most 3 enemies at once; records saved.

### M3-MODE-06 Event Matches (30, one item each)
status: DONE feaace9 (all 30 events: section 440)
area: mode   deps: M3-RULE-01, M3-ENG-01   size: L (framework)
spec (framework): an event = a rule set + a fixed fighter/stage/opponents + a goal condition (KO n enemies, survive t seconds, protect an ally, hit a target, finish under t, without taking damage...) + an unlock (M3-UNL-01). Events unlock in tiers of 5 by clearing the previous tier. Best time/score per event saved.
done when: framework tests: a dummy event with a "survive 5 s" goal clears; a failing condition ends it.

Each event is `M3-EVT-nn` (status TODO, deps the framework and the named content, size S-M):
1. **First Steps**: Stick vs a level 1 CPU Brick, 1 stock, on Proving Grounds.
2. **Short Hops Only**: as any fighter, KO a CPU using only aerials (ground attacks deal 0 damage).
3. **Ledge Lessons**: Brick vs 3 CPUs trying to recover; KO all 3 by edgeguarding in 60 s.
4. **Tech or Die**: a CPU Zip that only combos you; survive 60 s at 50% start (teching required).
5. **Lightning Round**: Volt vs Volt, 1 stock, 1 minute, items off.
6. **Sword Dance**: Blade vs Lancer and Blade on Last Stand.
7. **Chain Gang**: Hook, KO 2 enemies who stay near the ledge using only the tether and throws.
8. **Lullaby**: Puff vs 4 Golems in stamina mode (100 HP each), Rest is the only KO move allowed.
9. **Better Together**: Twins, the partner must survive the whole match (it fails if the partner is KO'd).
10. **Smoke and Needles**: Shade, KO 10 Multi-Man enemies with needles only.
11. **The Big One**: Ogre vs a giant (growth mushroom) Ogre.
12. **Slip Up**: Slick on Story Heights; the stage is icy (traction ×0.5 for everyone).
13. **Vault the Gap**: Lancer, reach the top platform of a vertical stage within 20 s, avoiding 2 CPUs.
14. **Heavy Cargo**: Golem, carry a crate across Train Top to the front car.
15. **Copycat**: Mimic vs one of each fighter (4 at a time); copy 5 different abilities before 3 minutes.
16. **Bomb Squad**: everyone, items on (bombs and motion mines only, Very High), on Crane Yard.
17. **Star Power**: a star appears every 10 s; win a 3-stock match vs 3 CPUs.
18. **Lava Floor**: on Lava Temple with lava 2× more often; survive 90 s vs 2 CPUs.
19. **Sky High**: Floating Isles, 2 stocks vs Puff and Mimic (the floaties).
20. **Shield Breaker**: as Blade, break 3 CPU shields within 60 s.
21. **Counter Culture**: Lancer and Blade counters only (other attacks do 0 damage) vs Zip.
22. **Arena Champion**: Arena Shift, 3 stocks, vs 3 level 9 CPUs.
23. **Home Defence**: protect a level 1 ally CPU Stick (it must not lose a stock) from 2 CPUs.
24. **Metal Mayhem**: vs a metal Brick (weight ×2) on Last Stand.
25. **Tiny Titans**: everyone is shrunk; time mode 2 minutes, win on score.
26. **Echoes**: Echo vs Stick vs Echo vs Stick (unlocks after Echo).
27. **Glitch in the System**: Glitch, 1 stock, every Judgement must be a 9 to KO (seeded hammer).
28. **Wall of Pain**: Puff, KO Volt off the side using only bairs (other moves 0 damage).
29. **Cruel World**: survive 60 s in Cruel Multi-Man.
30. **The Final Test**: your choice of fighter vs all 16 fighters, 1 stock each, 2 at a time, level 9-10.
done when (each): the event is clearable with the reviewer's scripted run, and the fail condition triggers in a scripted fail.

## M3 unlocks, saves, records

### M3-UNL-01 Unlock system and table
status: DONE b73ff24 ([MANUAL] owner session 2026-12-22, second part: src/data/unlocks.js, Records > Unlocks, the challenge, "Open everything" in the settings, section 456; the conditions that need Classic come with M3-MODE-01, Glitch's row with M2-FTR-GLITCH)
area: save   deps: M3-SAVE-01   size: M
why: Owner decision 8: cosmetics and the 2 secret fighters unlock through play; "Unlock all" exists; legal stages and the 14 non-secret fighters are open from the start.
spec: A data table of unlocks: `{ id, kind: 'fighter'|'cosmetic'|'event'|'stage', condition, reward }`. Conditions are counters in the save (matches played per fighter, Classic clears per fighter and difficulty, Target Test clears, Home-Run distance, Multi-Man records, event clears, KOs, total play time). When a condition is met, the reward unlocks at the end of the match with a "New challenger" fight for secret fighters (Melee style: you fight Echo/Glitch, and they unlock only if you win; retry is available in the Collection screen). "Unlock all" in Settings → Data unlocks everything and marks it (no achievements tracking difference).
Echo: 20 versus matches with Stick, or a Classic clear with Stick. Glitch: Target Test clears with all 14 non-secret fighters, or 100 versus matches. Cosmetics: about 3 per fighter (M2-COS-02), with conditions like "100 KOs with X", "Classic on 4+ with X", "Home-Run 300 m with X".
done when: tests: each condition triggers its unlock at the threshold and not one below; the new-challenger fight works; Unlock all unlocks every row.

### M3-SAVE-01 Save file and profiles
status: ASSIGNED [MANUAL] owner session 2026-12-23, fifth part (what is left, applying a profile, comes with M3-UI-10; not for the lanes, not for drafts) Earlier: ASSIGNED 11bb796 (verify run 11bb796: part c DONE e502844 (REVIEW item 165, section 321 promoted); left: applying a profile waits for M3-UI-01, debounced writes) Earlier: ASSIGNED bee53f1 (verify run bee53f1: part c = REVIEW item 165, Lucas) Earlier: TODO (spec run 4022b72: part c = Backlog 165 [READY], section 321: sanitizeProfiles / profiles / writeProfiles in sm.profiles, importSave reloads; applying a profile waits for M3-UI-01) Earlier: TODO (spec run 0520478: Harper's draft M3-SAVE-01c rejected: writeSave runs once per game over, so debouncing it changes nothing, and a v1 -> v2 migration needs a real v2 change; debounce belongs to saveSettings (written on every menu tap) and the migration to the first part that changes the save format (profiles)) Earlier: TODO (part a M3-SAVE-01a DONE 09f3375, section 250; part b M3-SAVE-01b DONE 7d57b97, section 258: saveData, played / won per fighter, storage-full warning; left: profiles, debounced writes, further sm.save contents)
area: save   deps: M0-SAVE-01   size: M
why: Only `stickMeleeSettings` exists. Unlocks, records, stats, replays and named player profiles need a save format.
spec: `localStorage` keys: `sm.settings`, `sm.save` (unlocks, records, counters), `sm.profiles` (named tags: up to 10, each with bindings, touch layout, preferred fighter). Replays in IndexedDB (M3-REP-01). Versioned with migrations. Writes are debounced and wrapped in try/catch (Safari private mode). A "storage full" warning if a write fails.
done when: tests: migrate a v1 save; recover from a corrupted key without losing other keys; a profile's bindings are applied when it's selected on the character select screen.

### M3-SAVE-02 Export / import save
status: DONE e838022 (verify run at d756ae7) Was: ASSIGNED 98b8490 (M3-SAVE-02b = REVIEW item 52, Lucas, section 260: Save file / Load file on the KEYS screen; Harper's draft reviewed) Earlier: TODO (M3-SAVE-02a DONE cd3e404, verify run at 1b01fbb, section 255; part b = the file buttons, Next for Harper)
area: save   deps: M3-SAVE-01   size: S
why: Owner decision 15: export/import to a file (local storage is per browser, and PWA vs browser are separate storage on iOS [verify]).
spec: Export a JSON file (settings, save, profiles; replays optional as a separate file). Import validates the file and asks before overwriting.
done when: browser-check: export, clear storage, import, all data back.

### M3-STAT-01 Records and stats
status: ASSIGNED [MANUAL] owner session 2026-12-23, fifth part (what is left, records per profile, comes with M3-UI-10; not for the lanes, not for drafts) Earlier: TODO (Records screen and best scores per mode DONE 7a1ca05, section 444; left: per profile, with M3-UI-10) Earlier: ASSIGNED 3800224 (spec run: part d DONE 3c9ec10 (REVIEW item 72, section 280); part e DONE 4d143df (REVIEW item 75, section 285); left: records per mode and the Records screen (after M3-UI-02)) Earlier: ASSIGNED aa352e1 (verify run: part d = REVIEW item 72, Lucas) Earlier: TODO (spec run 30ee13b: part d = Backlog 133 [READY], techTry / techOk, section 280; part e = Backlog 138 [READY], move use counts saveData.moves, section 285; left: records per mode and the Records screen (after M3-UI-02)) Earlier: TODO (part a DONE c701103, section 262; part b DONE f8bad15, section 263; part c M3-STAT-01c DONE b6dd103, verified verify run at d429d94, section 265; left: tech rate, most-used move, records per mode, the Records screen (after M3-UI-02))
area: stats   deps: M3-SAVE-01   size: M
why: Melee's Data screen: per-fighter usage, KOs, falls, etc.
spec: Lifetime stats per fighter and per profile: matches, wins, KOs, falls, SDs, damage dealt/taken, play time, L-cancel rate, tech rate, most-used move. Records per mode. A Records screen.
done when: tests: a scripted match updates every stat by the expected amounts.

### M3-STAT-02 Match stats
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 433)
area: stats   deps: M3-ENG-01   size: M
why: The results screen needs per-match stats.
spec: Per player: KOs (by victim), falls, SDs, damage given/received, highest damage, longest combo (true combos, the training combo counter's logic), L-cancel %, techs/missed techs, ledge grabs, shield time, move usage. Collected from sim events (M1-ENG-03), not render.
done when: a scripted match gives exact numbers.

## M3 replays

### M3-REP-01 Input replay recording
status: DONE bcf13fa ([MANUAL] owner session 2026-12-22, second part: section 450; 148 KB for 8 minutes of 4 shaky pads)
area: replay   deps: M4-DET-05   size: L
why: Melee has no replays, but Slippi made them essential. Deterministic replays need only the initial state (settings, seed, fighters, stage) and every player's input per frame.
spec: Record per frame: each player's input (compact: bitfield + quantised sticks at 1/80 resolution, Melee-like). Store in IndexedDB with metadata (date, fighters, stage, result, duration). A 8-minute 4-player replay should be < 200 KB.
done when: a recorded match replays to an identical final state hash; size test < 200 KB for 8 minutes × 4 players.

### M3-REP-02 Replay browser and playback controls
status: DONE bcf13fa ([MANUAL] owner session 2026-12-22, second part: section 450, browser-check works every control by touch and mouse at six sizes)
area: replay   deps: M3-REP-01   size: M
spec: A Replays screen: list with filters (fighter, stage, date), play, delete, rename, export file, import file. Playback: pause, frame advance, ×0.25/×0.5/×1/×2 speed, seek (by re-simulating from the start or from periodic snapshots), show inputs overlay, hitbox overlay, free camera.
done when: browser-check: each control works on touch and pad; seeking to frame 3000 shows the same state as playing to it.

### M3-REP-03 Replay version compatibility
status: DONE bcf13fa ([MANUAL] owner session 2026-12-22, second part: section 450. Built differently: no build sha and no version number, a checksum of the match every 2 s shows whether and from when on a replay differs, so harmless updates raise no warning)
area: replay   deps: M3-REP-01   size: S
why: Any sim change breaks old replays (the same inputs give different results).
spec: Each replay stores the build sha and a sim version number. Old replays show "made with an older version: may not play correctly". Optional: keep the last N sim versions loadable (only after M2-ENG-01, since modules can be versioned). M5 may revisit this.
done when: a replay from a different sim version shows the warning.

### M3-REP-04 Training: record and play back a dummy sequence
status: ASSIGNED [MANUAL] owner session 2026-12-23, fifth part (not for the lanes, not for drafts)
area: mode   deps: M3-REP-01, M1-CPU-10   size: M
why: Training needs "record the CPU's actions and replay them" to practise against a specific option (standard in modern fighting games).
spec: In training: record up to 10 s of inputs on the CPU slot (you control it during recording), then the CPU plays it back in a loop or at random from 3 slots.
done when: tests: a recorded sequence replays identically in a loop.

### M3-REP-05 Training: frame advance, savestates, overlays
status: ASSIGNED f327cd0 (verify run f327cd0: part f = REVIEW item 248, Lucas) Earlier: TODO (spec run 7f302bd: part e needs no work: the frame-advantage readout exists since M1-HUD-04c (training.adv, "Adv: +N"), and section 153 already checks it on a shielded jab and ftilt (its done-when: "frame advantage on a blocked jab matches the computed value"); part f = Backlog 248 [READY], section 473: pause button p-boxes for the hitbox view; after f every part is done) Earlier: TODO (spec run 31b0448: part d DONE 4d255b1 (section 413 promoted; its crossing test fixed: a training dummy KO'd inside one update respawns at 0% before the loop saw it); parts a-d DONE; left: part e = the frame-advantage overlay after a blocked or hit move ("+3", "-12"; done when: frame advantage on a blocked jab matches the computed value), part f = the hitbox overlay in the training pause menu (the H key exists): both next for Harper) Earlier: ASSIGNED 4085625 (verify run 4085625: part d = REVIEW item 240, Benjamin) Earlier: TODO (spec run 72b749b: part d = Backlog 240 [READY], section 413: koCalc(v, dir, dmg, dealt, bkb, angle, kbg, sk, wt) by driftPath over KO_CALC_FRAMES 180 with the launch frame's ground friction (kx * 0.8), binary search 0..999, training.lastMove.ko and `KO <n>%` on the training HUD; model within 4% of the real sim (measured); Harper's draft rewritten) Earlier: ASSIGNED 1cd0d30 (spec run 1cd0d30: part c DONE 44d7d2f (section 378 promoted); parts a-c DONE; part d = the KO % calculator (Next for Harper 3); left after d: per ROADMAP spec) Earlier: ASSIGNED 17fc41c (verify run 17fc41c: part b DONE 05530f5 (section 377 promoted); verify run 06eb88f: part a DONE 8241697; spec run: parts a / b / c = REVIEW items 225-227, Benjamin chain, sections 376-378: savestates saveState / loadState in trainingStates (2 slots, SAVESTATE_KEYS T / Y / B / N), pause buttons p-save / p-load (touch / pad path), frame advance stepFrame() by KeyF / p-step; the input display (M1-HUD-04d), the H hitbox overlay and the frame-advantage readout (training.adv) exist already; part d = the KO % calculator, next for Harper; the hitbox overlay in the training menu is part e) Earlier: TODO
area: mode   deps: M4-DET-03   size: M
spec: Training pause → frame advance (one frame per button press), savestate and loadstate (2 slots, uses the snapshot system from M4-DET-03), an input display (both players), a frame-data overlay showing frame advantage after a blocked or hit move ("+3", "−12"), a hitbox overlay (existing H key, also in the training menu), the KO % calculator (the percent at which the last move would have KO'd from this position).
done when: tests: frame advance moves exactly one frame; loadstate restores an identical hash; frame advantage on a blocked jab matches the computed value.

## M3 accessibility (owner decision 14)

### M3-A11Y-01 Colourblind-safe palette and shapes
status: TODO (part a DONE d67bc6d: the four colours and shapes, section 406; left: blood colour option, high-contrast outlines)
area: a11y   deps: M0-A11Y-01, M3-ENG-04   size: M
spec: Player colours from a colourblind-safe 4-colour palette (e.g. Okabe-Ito based: blue, orange, green, pink), each paired with a shape marker (circle, square, triangle, diamond) above the head and in the HUD. Team colours too. Blood colour option (red, dark, off). A "high contrast" setting draws fighter outlines thicker with a dark border.
done when: a colour-difference test under 3 simulated colour-vision types gives ΔE > 20 between every pair of player colours.

### M3-A11Y-02 Reduced flashing and screen shake
status: DONE 9341b1e (M3-A11Y-02a 2bdb868, M3-A11Y-02b 9341b1e, both verified; sections 240 / 241)
area: a11y   deps: M1-ENG-03   size: S
spec: `settings.flashes` (normal / reduced / off): reduced limits full-screen flashes to 3 per second and their brightness to 30%; off disables KO flashes and the white L-cancel flash (replaced by an outline). `settings.shake` 0-100%.
done when: tests: in reduced mode no more than 3 flash events per 60 frames reach the renderer; shake 0 = zero camera offset.

### M3-A11Y-03 Text size and UI scale
status: TODO (spec run b0e0abe: part a = Backlog 260 [READY], section 493: settings.uiScale, applyUiScale(), --ui on the two .overlay button rules, n-ui after n-hsize (Harper's CI-rejected draft 20261224-002044-M3-A11Y-03a rewritten); part b = the other menu text rules and the phone media rules, next for Harper) Earlier: TODO (spec run 7f302bd: Harper's draft proposals/rejected/20261223-205000-M3-A11Y-03.md rejected: no blocks, no measurement; redraft as part a only, see the rejection) Earlier: TODO
area: a11y   deps: M3-UI-02   size: S
spec: UI scale 80%-150% for menus and HUD. Every screen must still fit at 667x375 at 150% (scrolling allowed in menus, not in the HUD).
done when: browser-check at 150% at all sizes: no overlap, menus scroll.

### M3-A11Y-04 Hold-to-toggle and simplified inputs
status: DONE 8bda2e4 (part d, KEYS screen buttons, verified at verify run 1802bd2, section 254) Earlier: TODO (parts a DONE 6433e72, b DONE 6d590c9, c DONE c19f178 verify run at c9c7c36; left: no menu row sets shieldToggle / chargeToggle / autoLCancel, so a player cannot turn them on; needs a spec)
area: a11y   deps: M1-INP-02   size: S
spec: Options: shield toggle (tap to shield, tap again to release) instead of hold; charge-hold replaced by a toggle; "auto L-cancel" (marked as non-competitive; disabled in Competitive and online ranked). These help players with motor impairments.
done when: tests: with toggle shield, one tap holds the shield for 120 frames.

### M3-A11Y-05 Screen reader basics for menus
status: TODO
area: a11y   deps: M3-UI-01   size: S
spec: Menus use real buttons with labels (already HTML). Add `aria-label`s, focus order, and live-region announcements of the current selection. The game canvas is not screen-readable (accepted).
done when: an axe-core run in browser-check finds no critical issues on menu screens [axe available offline only if bundled: if not, a manual checklist test for labels].

## M3 audio

### M3-AUD-01 SFX per fighter and per move type
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: src/data/voices.js, section 442)
area: audio   deps: M1-ENG-03, M2 fighters   size: L
why: SFX are generic (`SFX.hit`, `SFX.jump`). 16 fighters need distinct jump, landing, attack whoosh, special, KO-scream-like and hit sounds, still synthesized (no audio files until after M2-ENG-01, then still optional).
spec: Per fighter a "voice" parameter set for the synth (pitch range, waveform, noise mix). Per move category a sound (whoosh light/heavy, sword swing, electric zap, fire, sleep, freeze). Sword hits sound different from punches.
done when: a test checks that each fighter's jump SFX parameters differ (no two identical).

### M3-AUD-02 Music for every stage and mode
status: ASSIGNED [MANUAL] owner session 2026-12-23, fifth part (what is left: recorded music for the title, training, the results and the three solo modes; not for the lanes, not for drafts) Earlier: TODO (part a DONE b626ee5: 14 tracks in src/data/tracks.js, section 441: nine stages, training, results, Target Test, Home-Run, Multi-Man; left: menu, character select, Classic, boss, credits, with their screens)
area: audio   deps: M2 stages   size: L
why: 3 songs exist (16-step loops). 10 stages + menus + modes need tracks, and 16-step loops repeat every few seconds.
spec: A longer song format: sections (A, B, bridge), 64-256 steps, a drum channel (noise-based kick/snare/hat), bass, lead, and a pad. Tracks: 10 stages, title, menu, character select, results, Classic, boss, Target Test, Home-Run, Multi-Man, training (calm), credits. Each has its own key and tempo.
done when: tests: each track ≥ 64 steps, ≥ 6 pitches, a drum channel; no two tracks share the same bass line.

### M3-AUD-03 Announcer
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: section 443)
area: audio   deps: M3-AUD-01   size: M
why: Melee's announcer ("3, 2, 1, GO!", fighter names, "GAME!"). No audio files: use the Web Speech API (`speechSynthesis`) if available, else synthesized tones.
spec: Countdown, GO, GAME, fighter name on select, the winner's name, "New record", "Sudden death". `settings.announcer` on/off. Speech is presentation only (no timing impact on the sim).
done when: a stubbed `speechSynthesis` receives the expected phrases in a scripted match.

### M3-AUD-04 Single AudioContext and mixer
status: DONE 7a1ca05 ([MANUAL] owner session 2026-12-22, second part: part c = master, effects, music and announcer volume in the settings, section 444) Earlier: TODO (part a M3-AUD-04a DONE 7739219, section 256; part b M3-AUD-04b DONE b3e0e66, verified verify run at d429d94, section 261: title m-sound cycles the SFX bus VOL_STEPS; part c = master / voice / music sliders on the settings screen, after M3-UI-02)
area: audio   deps: M0-AUDIO-01   size: S
why: 2 AudioContexts (SFX + music) can fail on iOS. A mixer with master/music/SFX/announcer buses is cleaner.
spec: One AudioContext with 4 gain buses. Unlock inside a user gesture (as now). Volume sliders 0-100 per bus.
done when: tests: only one context created in a full session; each bus's gain follows its slider.

## M3 art and effects

### M3-ART-01 Stage backgrounds
status: TODO (part a DONE 7a10756: a 3D scene for every stage, src/render/scenes.js, section 379; low quality shows the flat stage; left: the time a frame takes (G7) measured on every stage)
area: art   deps: M2 stages, M1-PERF-03   size: L
why: Backgrounds are plain. Each stage needs a themed background drawn with lines and simple shapes (cached, parallax layers).
spec: 2-3 parallax layers per stage (sky gradient, far shapes, near shapes), animated lightly (clouds, lights) as presentation. Low-quality mode = a flat colour.
done when: perf budget holds on every stage (G7); low quality shows no parallax.

### M3-ART-02 Hit sparks and effect library
status: DONE e3317ac (verified at the 22:00 verify run c1dfe7c: part a 42a87c5, section 264; part b e3317ac, section 266. Left: tipper and counter effects with the M2 fighters that have them; electric / fire / sleep / freeze / bury visuals are M1-ART-02 / M1-HIT-04e) Earlier: TODO
area: vfx   deps: M1-ENG-03   size: M
why: Particles exist but there are no move-specific effects.
spec: Effects by hit type: normal (white star), strong (bigger with rays), electric (zigzags), fire (orange flicker), sleep (Z's), freeze (an ice block outline), bury, shield hit (bubble ripple), clank (a crossed spark), powershield (a bright ring), tipper (a blue spark), counter (a flash). Each is short (≤ 20 frames) and drawn with lines.
done when: render tests: each effect type appears on its event.

### M3-ART-03 KO effects, star KO, screen KO
status: TODO (spec run b0e0abe: part a = Backlog 259 [READY], section 492: koKind(p) blast / star / screen in the koblast fx, stock loss unchanged; part b = drawing the star and screen KO, next for Harper) Earlier: TODO
area: vfx   deps: M3-ENG-02   size: S
why: Melee has 3 KO types by direction: side/bottom blast (a coloured explosion at the blast zone), star KO (flying into the background with a twinkle, top only), screen KO (hitting the camera, top only).
spec: Top KO: 75% star KO, 25% screen KO (seeded; presentation, but the choice must not change sim timing: the stock is lost on the blast-zone frame in all cases).
done when: test: the stock loss frame is identical for all 3 KO types.

### M3-ART-04 Low-quality mode
status: DONE 3b40c02 (part b; verify run 63dcef5, section 275 promoted) Earlier: ASSIGNED b2f9833 (spec run: part b = REVIEW item 99 (Lucas, from Backlog 130, section 275)) Earlier: ASSIGNED 80a6eb8 (verify run 0a50a3c: part a DONE d684ce8) (spec run: part a = REVIEW item 81 (Lucas, from Backlog 127, section 272); part b = Backlog 130 [READY]) Earlier: TODO (spec run deca1ce: part b = Backlog 130 [READY], section 275: KEYS-screen c-quality button, qualityTick / auto p95 > 15 ms -> low, 600 frames < 10 ms -> high) (spec run 14baf7e: part a = [READY] Backlog 127, section 272: settings.quality, low = particles x 0.25, no trails, no blood, dpr 1; done-when refined (owner decision 33) to per-effect measures instead of a draw-call ratio; part b = KEYS-screen button + auto switching, next for Harper) Earlier: TODO
area: perf   deps: M1-PERF-01   size: S
why: Owner decision 13.
spec: `settings.quality` high/low/auto. Low: no blood, no trails, particles ×0.25, no parallax, no decal baking, `dpr` capped at 1. Auto switches to low when the p95 frame time > 15 ms for 2 s, and back to high when < 10 ms for 10 s.
done when: tests: low quality draws ≥ 40% fewer draw calls; auto switches under throttle.

### M3-ART-05 Character select art
status: TODO
area: art   deps: M3-UI-01, all fighters   size: M
spec: Each fighter has an icon (head silhouette) and a portrait (a bigger pose), rendered from their pose data at load and cached.
done when: browser-check: 16 icons render, none identical.

### M3-ART-06 Taunts
status: DONE 4c991a0 ([MANUAL] owner session 2026-12-22: T or D-pad up, one taunt per fighter, section 400; new fighters bring theirs)
area: art   deps: M2 fighters   size: M
why: Melee has one taunt per fighter (D-pad up).
spec: One taunt per fighter (45-90 frames, cancelable by nothing, punishable). Input: D-pad up on pad, `T` on keyboard, a hidden touch gesture (two-finger tap) or none on touch.
done when: test: each fighter's taunt plays with a distinct pose.

## M3 more modes and extras

### M3-MODE-07 Special Melee (match modifiers)
status: DONE b626ee5 ([MANUAL] owner session 2026-12-22: rule 'special', section 439; the +1 / -1 popups are left out)
area: mode   deps: M3-RULE-01, M2-ITM-14, M2-ITM-15   size: L
why: Melee's Special Melee is a set of fun modifiers. It was left out of the owner's single-player list, but it is a versus mode and fits the "Casual" side. Each variant is a rule set flag, so they can also be combined in custom rules.
spec: Variants: Giant (everyone grown, M2-ITM-14 effect for the whole match), Tiny, Invisible (fighters drawn only during hits and hitlag, plus a faint outline every 2 s), Stamina (M3-RULE-03), Super Sudden Death (everyone at 300%, bombs falling from the start), Slow-mo (the sim runs at ×0.5 speed as a presentation slow-down of the whole match: local only, not online), Lightning (×1.5 speed: local only), Fixed Camera (no zoom), Single Button (A does everything, as in Melee's Single Button Melee), Score Display (+1/−1 popups). Melee's Camera Mode is left out.
done when: each variant's rule flag has a test showing its effect; Slow-mo and Lightning are disabled online.

### M3-MODE-08 Collection: fighter bios and records gallery
status: TODO
area: menu   deps: M3-UNL-01, M3-ART-05   size: M
why: Melee's trophies are a big part of its single-player appeal. A smaller version: a gallery screen with each fighter's bio, a pose viewer (rotate through every pose, a debug viewer exists on `P`), unlocked cosmetics, and the player's records with that fighter.
spec: A Collection screen from the main menu. Locked entries show silhouettes with their unlock condition hint.
done when: browser-check: the screen at all sizes; a locked entry shows its hint.

### M3-MODE-09 Classic endings and credits run
status: TODO (part a DONE e654380: an ending per fighter, section 458; left: the pose sequence and the credits run with targets)
area: mode   deps: M3-MODE-01   size: M
spec: After clearing Classic: a short ending scene per fighter (a 5 s pose sequence with text), then a credits run where the credits are targets you can shoot (Melee style), with a score.
done when: each fighter has an ending; the credits targets register hits.

### M3-UI-08 Controller test and calibration screen
status: ASSIGNED 0adb5f6 (spec run: part c = REVIEW item 185, Lucas, section 336) Earlier: ASSIGNED a16d0fb (verify run: part b DONE 3f75936 (section 330 promoted); part c = Backlog 185 [READY]) Earlier: ASSIGNED cd67605 (spec run: part b = REVIEW item 179 (Lucas, from Backlog, section 330); part c = Backlog 185 [READY]) Earlier: ASSIGNED f740146 (spec run: part a DONE c0e2061 (REVIEW item 166); part b = Backlog 179 [READY]; part c = Backlog 185 [READY]: keyTestText() / c-keytest keyboard tester (section 336)) Earlier: ASSIGNED 11bb796 (spec run c7e0e2c: part a = REVIEW item 166 open; part b = Backlog 179 [READY]: settings.padDeadzone + c-paddz (section 330); part c = keyboard tester (Next for Harper 4)) Earlier: ASSIGNED 11bb796 (verify run 11bb796: part a = REVIEW item 166, Lucas, section 323) Earlier: TODO (spec run 4022b72: part a = Backlog 166 [READY], section 323: padTestText() in c-padtest on the KEYS screen; part b = deadzone / calibration controls and the keyboard tester (Next for Harper 3)) Earlier: TODO
area: menu   deps: M1-INP-06   size: S
spec: Shows every connected pad's buttons and axes live, with the current mapping applied (which game action each one does), the stick's raw and calibrated positions, and deadzone and calibration controls. Also a keyboard tester.
done when: browser-check with a stub pad shows live values.

### M3-UI-09 Sound test
status: DONE cb11a81 ([MANUAL] owner session 2026-12-23, fourth part: src/ui/jukebox.js, section 494; open from the start instead of after Classic, so that the owner can judge the music)
area: menu   deps: M3-AUD-02   size: S
spec: A screen listing every music track and SFX with play buttons (unlocked by clearing Classic once, Melee style).
done when: every track in `SONGS` appears and plays.

### M3-UI-10 Name tags
status: ASSIGNED [MANUAL] owner session 2026-12-23, fifth part (not for the lanes, not for drafts)
area: menu   deps: M3-SAVE-01   size: S
spec: Named tags (up to 8 characters, on-screen keyboard for pads and touch) selected per slot on the character select screen. The tag shows above the fighter in place of "P1". Profiles (M3-SAVE-01) link to tags.
done when: a tag entered with a stub pad appears above the fighter.

### M3-UI-11 Quick-play from the title
status: DONE 7a1ca05 ([MANUAL] owner session 2026-12-22, second part: FIGHT! on the main menu, Random after the last stage, section 444)
area: menu   deps: M3-UI-01   size: S
why: The current title has a one-tap FIGHT!. After M3-UI-01 the flow is longer. Phone players want a quick match.
spec: A "Quick match" button on the main menu: last used fighter, a random legal stage, vs a CPU at the last used level. One tap from the main menu into a match.
done when: browser-check: Quick match starts a match in one tap with the last settings.

### M3-UI-12 Loading and transitions
status: DONE 7a1ca05 ([MANUAL] owner session 2026-12-22, second part: wipe(), section 444)
area: ui   deps: M3-UI-01   size: S
spec: Screen transitions (a 10-frame wipe), presentation only, skippable by any input. Respect reduced motion (`prefers-reduced-motion`: instant transitions).
done when: render test of the transition; with reduced motion, none.

---

# Appendix A: Glossary for agents
Short definitions of Melee terms used in this file. Values are Melee NTSC 1.02 unless noted.

- **Airdodge**: a dodge in the air; intangible for some frames, moves in the stick direction, leaves the player helpless.
- **Autocancel**: landing during certain frames of an aerial (usually the start or the end) gives only the normal 4-frame landing instead of the aerial's landing lag.
- **ASDI (automatic smash DI)**: a small automatic position shift on the last frame of hitlag in the held direction (the C-stick has priority).
- **Bair, fair, nair, uair, dair**: back, forward, neutral, up and down aerials.
- **B-reverse**: turning around at the start of a special by flicking the stick backward.
- **Chaingrab**: repeated grab → throw → regrab, possible when the throw leaves the opponent unable to act before the regrab.
- **Clank**: two attacks hitting each other and cancelling (see M1-ATK-09).
- **Crouch cancel (CC)**: taking a hit while crouching reduces knockback to 2/3.
- **Dash-dance**: alternating initial dashes left and right to bait and space.
- **Desync (Ice Climbers)**: making the two climbers do different actions on purpose.
- **DI (directional influence)**: holding the stick at the end of hitlag to change the launch angle by up to 18°.
- **Disjoint**: a hitbox (usually a weapon) with no hurtbox where it is, so it beats attacks that touch it.
- **Edge-hog**: holding the ledge so the recovering opponent can't grab it.
- **Edgeguard**: preventing a recovering opponent from getting back to the stage.
- **Fast-fall**: pressing down at or after the peak of a jump to fall faster.
- **Frame advantage**: how many frames earlier one player can act after an exchange (e.g. after a blocked attack).
- **Helpless (special fall)**: after most up-Bs and air dodges, the player can only drift until landing or grabbing the ledge.
- **Hitlag (hitstop)**: the freeze both players get when a hit connects.
- **Hitstun**: the time after hitlag in which the victim can't act (except DI'd movement and, for tumble, teching on landing).
- **Hurtbox / hitbox**: where a player can be hit / where an attack hits.
- **IASA**: "interruptible as soon as": the frame after which the rest of an animation can be cancelled by any action.
- **Initial dash**: the first few frames of a dash, during which reversing starts a new dash (dash-dance).
- **Intangible / invincible**: intangible = attacks pass through with no hitlag; invincible = attacks connect (hitlag for the attacker) but do nothing to the victim.
- **Jab reset**: hitting a knocked-down player with a weak hit forces them to stand up with no invincibility.
- **JC (jump-cancel)**: cancelling something into jumpsquat, then doing an action from jumpsquat (JC grab, JC upsmash).
- **Jumpsquat**: the frames between pressing jump and leaving the ground.
- **L-cancel**: pressing shield in the 7 frames before landing an aerial halves its landing lag.
- **Ledge-dash**: drop from the ledge, double jump, air dodge onto the stage, keeping ledge invincibility.
- **Meteor smash vs spike**: both send downward. A meteor (angle around 270°) can be meteor-cancelled with a jump or up-B after a lockout; a spike can't.
- **Moonwalk**: sliding backward while appearing to dash forward, by rolling the stick through the bottom during a dash.
- **Multishine**: repeated jump-cancelled shines (Fox/Falco's down-B) on the ground.
- **OoS (out of shield)**: an action started from shield (jump, grab, up-B via jump, upsmash via jump, wavedash).
- **Pivot**: reversing a dash on its first frame to stand facing the other way, keeping momentum.
- **Powershield**: shielding right as a hit arrives: no shield damage, reflects projectiles.
- **Port priority**: when two players do the same thing on the same frame, the lower controller port wins (e.g. ledge grabs).
- **Rebound**: the recoil animation after a clank.
- **Rest**: Jigglypuff's frame-1 KO move followed by a long sleep.
- **Sakurai angle (361)**: a special angle that sends grounded low-KB victims horizontally and others at about 44°.
- **SD (self-destruct)**: losing a stock with no opponent's hit responsible.
- **SDI (smash DI)**: flicking the stick during hitlag to shift position, once per new flick.
- **Shield drop**: dropping through a soft platform directly from shield.
- **Shield poke**: hitting a part of the body not covered by a shrunken shield.
- **Shieldstun**: the frames a shielding player can't act after blocking a hit.
- **Shine**: Fox/Falco's reflector down-B, active on frame 1, jump-cancellable from frame 4. Volt's version is in M2-FTR-VOLT.
- **Short hop / full hop**: releasing jump before / holding it through the end of jumpsquat.
- **Staling (stale moves)**: repeating a move reduces its damage (9-move queue).
- **Tech / tech roll**: pressing shield just before hitting the ground, a wall or a ceiling in tumble to recover instantly.
- **Tech chase**: following a knocked-down or teching opponent to punish their option.
- **Teeter**: the balancing animation at the edge of a platform when walking slowly into it.
- **Tether**: a grab-like attack that can also grab the ledge from a distance.
- **Tipper**: the sweet spot at the tip of a sword (Marth).
- **Tumble**: the spinning state after a hit with KB > 80; the victim can tech on landing or act after hitstun with an aerial or jump.
- **Wavedash**: an air dodge diagonally into the ground right after jumping, which slides the player.
- **Waveland**: an air dodge onto a platform or the stage from the air, landing with a slide.
- **Wobbling**: an Ice Climbers infinite grab using pummel and the partner's attacks (often banned).

---

# M4: Determinism, online, release 1.0

## M4 determinism (prerequisite for rollback, replays and savestates)

### M4-DET-01 Seeded RNG in the sim
status: DONE 8fd964b (verify run: part d DONE 8fd964b; spec run 0520478: part c DONE 4f2a4c7 (section 299 line promoted); part d = REVIEW item 89 (Lucas, from Backlog 153)) Earlier: ASSIGNED 3e8b061 (verify run 3e8b061: parts a e2014e9, b DONE 64ff56b; c = REVIEW item 85; d = Backlog 153 [READY]) Earlier: ASSIGNED 54f7f28 (verify run 0a50a3c: part a DONE e2014e9) (spec run: parts a-c = REVIEW items 83 -> 84 -> 85 (Benjamin chain); part a's edit was correct, rejected only by seed-bound tests (sections 172 / 200, fixed; section 224 guard fixed after measuring a-d on a scratch copy), resubmit unchanged; d = Backlog 153 [READY]) Earlier: ASSIGNED a21f3d1 (verify run 2026-12-17: part a = REVIEW item 83 (Benjamin, from Backlog 150, section 298); b-d stay Backlog 151-153) Earlier: TODO (spec run 80a6eb8: Harper's M4-DET-01a draft (5 CI rejections) taken over: parts a-d = Backlog 150-153 [READY], sections 298 / 299: mulberry32 / cpuRng[slot] / cpuRand(p) seeded at restartMatch; a = onLand, cpuOosGrab, wall / ceiling tech; b-d = cpuThink's 34 Math.random calls in 3 x 8 pieces; d measures two runs with extra Math.random draws ending equal. world.rng for non-CPU draws comes with the first non-CPU sim draw (Slick misfire, items)) Earlier: TODO (spec run 14baf7e: unblocked now that the M1 CPU items are done; next for Harper as M4-DET-01a: per-slot seeded CPU streams cpuRng[slot] / cpuRand(c)) Earlier: TODO (draft proposals/rejected/M4-DET-01a.md rejected at spec run 6cf8881: all 30 `Math.random` calls in the sim are CPU dice, so a stream for 'non-CPU draws' changes nothing; the item needs per-slot CPU streams, split by cpuThink region, and starts after the M1 CPU items)
area: eng   deps: M0-SIM-01, M1-ENG-03   size: M
why: The sim uses `Math.random()` for CPU decisions, tech direction, ledge waits, throw choices, Slick's misfire, Glitch's hammer, item spawns. Two machines would diverge immediately.
spec: A small fast PRNG (e.g. xoshiro128** or a 32-bit splitmix/mulberry32) with its state in the sim state (`world.rng`). Every sim random draw uses it, in a fixed order. CPUs get their own stream per slot (`world.cpuRng[slot]`) so adding a CPU doesn't change human-relevant draws. Presentation (particles, blood, shake) uses a separate unseeded RNG and is never read by the sim.
done when: grep finds no `Math.random` in sim modules; two runs with the same seed and inputs give identical state hashes for 36,000 frames; changing the presentation RNG doesn't change the hash.

### M4-DET-02 Separate sim state from presentation state
status: ASSIGNED c802c77 (verify run: part g DONE ae5e89f (REVIEW item 178, section 329 promoted); the snapshot itself is M4-DET-03) Earlier: ASSIGNED f740146 (spec run: part f DONE a90e169 (REVIEW item 174, section 315 promoted); part g = REVIEW item 178, Lucas) Earlier: ASSIGNED 11bb796 (spec run c7e0e2c: part f = REVIEW item 174 open; part g = Backlog 178 [READY]: mulberry32 keeps its state in r.s (section 329); the snapshot itself is M4-DET-03 (Next for Harper 2)) Earlier: ASSIGNED 11bb796 (verify run 11bb796: part e DONE cca0283 (REVIEW item 105, section 312 promoted); part f = REVIEW item 174, Benjamin, section 315) Earlier: ASSIGNED 4022b72 (spec run 4022b72: part b DONE 75b22b5 (item 102, section 309 promoted); part c = REVIEW item 103, part d = item 104 (presentation ages particles / effects / shake via emit('age'), section 311), part e = item 105 (screenFlash / impactT via emit('flash'), section 312), all Benjamin; part f = Backlog 174 [READY] (hudShake / hpShown / blood, section 315, with the guard: presentation on = off after a 3000-update fuzz, true already); part g = snapshot / restore (Next for Harper 2)) Earlier: ASSIGNED 63dcef5 (verify run 63dcef5: part a DONE 8c10f53 (section 308 promoted); part b = REVIEW item 102 (Benjamin, from Backlog 163, section 309)) Earlier: ASSIGNED a56f525 (verify run a56f525: part a = REVIEW item 100 (Benjamin, from Backlog 162, section 308)) Earlier: TODO (spec run b2f9833: part a = Backlog 162 [READY], section 308: the 6 sim writes of `shake` become emit('shake', n); part b = Backlog 163 [READY], section 309: the sim's ring / shock / koblast effects.push -> emit('fx'); part c = Backlog 164 [READY], section 310: the specials' effects; part d = stepping particles / effects / shake out of simStep into presentation (Next for Harper); then the world / snapshot split) Earlier: TODO
area: eng   deps: M0-SIM-01, M1-ENG-03, M4-DET-01   size: L
why: Player objects mix sim fields (x, vx, hitstun) and presentation fields (trail, flash, hudShake, animT for drawing). Snapshots for rollback must copy only the sim state, and quickly.
spec: `world` = all sim state (players' sim fields, projectiles, items, stage timers, rng, frame counter, match state). Presentation keeps its own state keyed by player slot. A documented list of sim fields per player. Presentation reads `world`, never writes it.
done when: tests: `snapshot(world)` / `restore(world, snap)` round-trip to an identical hash; a fuzz with presentation fully disabled gives the same hash as with it enabled.

### M4-DET-03 Fast snapshot and restore
status: DONE c042387 (verify run: part c verified, REVIEW item 241, section 445 promoted) Earlier: ASSIGNED a3e4c31 (spec run a3e4c31: new part c = REVIEW item 241 (Benjamin, After: M3-REP-05d), section 445; seam finding of the owner landing b626ee5 / 7a1ca05: snapshotRing() / restoreFrom() carry neither solo.S nor rules / winSide, snapshot() / restore() not rules / winSide, and timeUp() replaces rules mid-match; parts a / b stay DONE) Earlier: DONE dd0fe88 (spec run a3ef1e4: part b verified (REVIEW item 215, section 365 promoted; its speed bar now compares medians, ring <= 0.75 x the JSON path); part a DONE 57ec2b1; the throttled-device 0.2 ms p95 of the done-when is measured with the perf harness M4-PERF) Earlier: ASSIGNED 0246877 (verify run: 215 moved to Lucas, section 365 TODO-FAIL, anchor once) Earlier: ASSIGNED dfcdfa2 (spec run: Harper's M4-DET-03b draft reviewed -> Backlog 215 [READY], section 365: SNAP_RING 16, snapRing, copyInto, snapshotRing(), restoreFrom(i), no JSON, speed <= 0.5 x the JSON path in the same run (node); the throttled-device 0.2 ms check comes with the perf harness M4-PERF) Earlier: ASSIGNED e9c831e (part a DONE 57ec2b1 (REVIEW item 195, section 345 promoted); spec run: part a = REVIEW item 195, Lucas, After: none, section 345; part b next for Harper once 195 is DONE) Earlier: TODO (spec run 0adb5f6: part a = Backlog 195 [READY]: snapshot() / restore(snap) as plain JSON copies of the whole sim state, Harper's draft rewritten, section 345 (it also checks M4-DET-02's round-trip done-when); part b = the fast preallocated ring of 16 (this item's done-when), next for Harper)
area: perf   deps: M4-DET-02   size: M
why: Rollback re-simulates up to ~8 frames per rendered frame. Saving state each frame must cost < 0.2 ms on the floor device.
spec: Snapshots into preallocated typed arrays or flat objects (no deep cloning with JSON). A ring buffer of 16 snapshots. Measure with the perf harness.
done when: perf test: snapshot + restore p95 < 0.2 ms at 4 players with items on the throttled reference.

### M4-DET-04 Cross-engine float determinism
status: DONE 3c8af2e ([MANUAL] owner session 2026-12-22, second part: src/sim/exact.js, section 451; the game's own sin, cos, tan, atan, atan2, acos, hypot, exp, log and pow. browser-check compares a match of ten minutes in every engine it finds; so far Chromium and Node agree, Firefox and Safari are not installed here)
area: eng   deps: M4-DET-02   size: L
why: IEEE-754 + − × ÷ and `Math.sqrt` are exact in every JS engine, but `Math.sin`, `Math.cos`, `Math.atan2`, `Math.pow`, `Math.exp` and `Math.hypot` are not guaranteed to give identical bits across V8 (Chrome), JavaScriptCore (Safari) and SpiderMonkey (Firefox). Knockback angles, DI and launch vectors use trig.
spec: Replace every transcendental function in the sim with deterministic versions: lookup tables for sin/cos by integer tenth-degree (3600 entries generated by a fixed polynomial, not by `Math.sin` at load), an `atan2` by a fixed polynomial approximation, and `pow` replaced by multiplication (the formulas only need integer powers). Angles in the sim are stored as integers (tenths of a degree). Optionally quantise positions to 1/256 unit each frame to stop drift from accumulating.
done when: a test computes 100,000 hit vectors and compares them with a golden file generated once (`tests/det_golden.json`); browser-check runs the same 36,000-frame seeded match in Chromium, WebKit and Firefox (Playwright engines) and gets the same final hash.

### M4-DET-05 Determinism contract in DEV_RULES
status: TODO (part a DONE e8a0dda: the rules in DEV_RULES.md, "The same match everywhere"; left: a grep in tools/check.sh)
area: docs   deps: M4-DET-01..04   size: S
why: G6 must be enforceable: a single `Math.random` slipped into the sim breaks online play silently.
spec: DEV_RULES section "Determinism" listing the banned calls in sim modules (Math.random, Date, performance.now, Math.sin/cos/tan/atan/atan2/pow/exp/log/hypot, `for...in` over objects whose key order could differ, `Set`/`Map` iteration where insertion order depends on timing, `sort` with a non-total comparator). `tools/check.sh` greps sim modules for them.
done when: `check.sh` fails on a scratch commit adding `Math.random()` to a sim module.

### M4-DET-06 Determinism check in CI
status: TODO
area: test   deps: M4-DET-04   size: S
spec: On every push: run 3 seeded matches (2P, 4P with items, a hazard stage) for 10,800 frames each in Node and in the Playwright browsers available, and compare final hashes against each other.
done when: the check runs in the guard workflow and fails on a desync.

### M4-DET-07 Desync detection and reporting
status: TODO (spec run 7f302bd: part b = Backlog 252 [READY], section 477: DESYNC_N 60, desync ring, desyncCheck(f, h), desyncFile(d); the dump's snapshot is the state at the report, the 60 inputs lead up to it (estimate of the reviewer, owner decision 33)) Earlier: PART a DONE fc744ca (stateHash(), verified at ae7adea; part b = the desync dump, still to spec). ASSIGNED a3e4c31 (spec run a3e4c31: part a = REVIEW item 233 (Benjamin, After: M4-DET-03c), section 383, its spec and test now also hash rules and winSide (and solo.S); part b = the desync dump, next for Harper) Earlier: TODO (spec run 1cd0d30: part a = Backlog 233 [READY], section 383: stateHash() (exact), FNV-1a over 32-bit words of the snapshot() data walked in place; part b = the desync dump (Next for Harper 4)) Earlier: TODO
area: net   deps: M4-DET-02   size: S
spec: A cheap state hash (FNV-1a or xxhash32 over the sim fields, in fixed order) computed every frame in debug, every 30 frames online. On a desync, both peers dump the last 60 frames of inputs and the snapshot before the desync into a downloadable file (for debugging only, stored on the device, never uploaded: owner decision 12).
done when: a forced desync in a test produces a dump with the right frame number.

## M4 online (owner decision 6)

### M4-NET-01 Rollback core (GGPO-style)
status: DONE e8a0dda ([MANUAL] owner session 2026-12-23: src/net/rollback.js, section 495)
area: net   deps: M4-DET-03, M4-DET-04   size: XL
why: Rollback is the standard for fighting games and what Slippi uses for Melee.
spec: A pure function `advance(world, inputsForFrame)`. The netcode keeps: confirmed inputs per player per frame, predicted inputs (repeat the last confirmed input), the snapshot ring. When a remote input arrives for a past frame and differs from the prediction, restore the snapshot of that frame and re-simulate to the present with corrected inputs. Max rollback 8 frames (configurable 7-10); beyond that the local sim waits (time sync). Local input delay setting 0-6 frames (default 2, Slippi's default [verify]). Presentation events (SFX, particles) from rolled-back frames must not double-fire: events are tagged by frame and deduped; sounds that were played for a mispredicted event are not cancelled (accepted, as in other rollback games).
done when: tests in Node with a simulated network (latency 0-150 ms, jitter 20 ms, 2% packet loss): both peers end with identical hashes after 10,800 frames; the rollback count and the max rollback depth are reported; with 0 latency there are no rollbacks.

### M4-NET-02 Time sync and frame advantage balancing
status: DONE e8a0dda ([MANUAL] owner session 2026-12-23: sections 495 and 497, two pages in tools/browser-check.js)
area: net   deps: M4-NET-01   size: M
why: If one peer runs ahead, it rolls back constantly. Peers must stay in step by slowing the leader slightly.
spec: Each peer sends its frame number with inputs. If local is ahead of remote by more than 1 frame on average over 60 frames, skip a render-frame advance (stall 1 frame) every N frames until balanced. Never stall more than 1 frame per 10.
done when: test: with one peer's clock 1% fast, frame difference stays within ±2 over 10 minutes.

### M4-NET-03 Transport: WebRTC data channels
status: DONE e8a0dda ([MANUAL] owner session 2026-12-23: src/net/link.js and seal.js, section 497)
area: net   deps: M4-NET-01   size: L
spec: An `RTCPeerConnection` with an unordered, unreliable data channel (`ordered: false, maxRetransmits: 0`) for inputs, and a reliable ordered channel for match setup and chat-free control messages (ready, settings, rematch, disconnect). Inputs are sent redundantly: each packet carries the last 8 unacknowledged frames of input (compact encoding, M3-REP-01's format). STUN: public servers (e.g. `stun:stun.l.google.com:19302` [verify current]). TURN: optional, configured by the owner (Cloudflare Calls TURN or self-hosted), off by default; if a connection fails without TURN, show "Direct connection failed: your network blocks peer-to-peer" with a link to help.
done when: browser-check: two Playwright pages on the same machine connect via a local signaling stub and play 3600 frames with matching hashes.

### M4-NET-04 Signaling server (Cloudflare Worker, owner-hosted)
status: DROPPED by owner decision 46 (no server of our own: open games are found through free public relays, src/net/)
area: net   deps: M4-NET-03   size: L
why: Owner decision 6.
spec: A Worker in a separate folder of this repo (`server/signal/`), with a Durable Object per room. API: create room (returns a 4-6 letter code, case-insensitive, no ambiguous letters), join room by code, exchange SDP offers/answers and ICE candidates over a WebSocket, rooms expire after 10 minutes idle. No accounts, no logs of IPs beyond what Cloudflare keeps (owner decision 12: no analytics). Rate limit: 30 room creations per IP per hour. Deploy instructions in the README (the owner deploys with `wrangler`); the game reads the Worker URL from a constant, with an override in Settings → Online for self-hosters.
done when: unit tests for the Worker with Miniflare (if available offline; otherwise a Node mock of the Durable Object API); browser-check: two pages pair through a local instance of the Worker.

### M4-NET-05 Manual code exchange fallback
status: DONE e8a0dda ([MANUAL] owner session 2026-12-23: an invitation and an answer passed on by hand, about 100 letters each; sections 496 and 497)
area: net   deps: M4-NET-03   size: M
why: Owner decision 6: works with no server.
spec: Host clicks "Create invite": the game builds an SDP offer (with ICE candidates gathered, waiting up to 3 s), compresses it (deflate via `CompressionStream` + base64url), and shows it as text and a QR code. The guest pastes or scans it, the game creates an answer shown the same way, the host pastes it back. The texts should be ≤ 600 characters [verify realistic SDP size after stripping].
done when: browser-check: two pages connect by passing the strings between them; the strings fit in 600 characters for a typical offer.

### M4-NET-06 Online lobby UI
status: DONE e8a0dda ([MANUAL] owner session 2026-12-23: a list of open games through public relays (owner decision 46), private games with a code of five letters or a link, and the lobby; src/net/hall.js, src/ui/online.js, section 496)
area: menu   deps: M4-NET-04, M4-NET-05, M3-UI-01   size: L
spec: Online menu: Host (shows the room code, a copy button, a QR code), Join (enter code), Manual connection, Settings (input delay, max rollback, the signaling URL, TURN settings). After connecting: a shared character select (each player sees the other's cursor), rule set chosen by the host (Competitive by default), stage select by the host or by stage striking (M4-NET-08). Connection quality display (ping, rollback frames). A rematch flow keeps the connection. Disconnect handling: if no packets for 3 s, show "waiting", after 10 s end the match with "connection lost" (no winner recorded).
done when: browser-check: the full flow with two pages and the local signaling server; a forced disconnect shows "waiting" then "connection lost".

### M4-NET-07 Online rule restrictions
status: DONE e8a0dda ([MANUAL] owner session 2026-12-23: onlineRules in src/net/lobby.js, section 496)
area: net   deps: M4-NET-06   size: S
spec: Online: no pause (Start opens a "surrender?" prompt after holding 2 s), no slowdown on KO (M0-SIM-02 already made it presentation-only), no auto L-cancel or accessibility input assists that change gameplay (the presentation ones stay), items allowed only if both agree, max 2 players in 1.0 (4-player online is M5-NET-02).
done when: tests: the online rule set has pause off and assists off regardless of local settings.

### M4-NET-08 Stage striking
status: TODO
area: net   deps: M4-NET-06, M2-STG-11   size: S
why: Competitive online needs a fair stage choice: players alternately strike stages from the legal list until one remains (game 1), then the loser picks (later games) from stages not banned by the winner.
spec: The standard Melee ruleset flow [verify current: strike 1-2-1 from 5 starters for game 1; winner bans 1 (or 2), loser picks]. Best-of-3 and best-of-5 sets online and locally.
done when: tests: the strike order and the set logic for Bo3/Bo5.

### M4-NET-09 Spectating (stretch for 1.0)
status: TODO
area: net   deps: M4-NET-03   size: M
spec: A third peer can join a room as a spectator and receive both players' confirmed inputs (a delay of 60 frames), simulating locally. No effect on players' latency (the host relays inputs; players never wait for the spectator).
done when: browser-check: a 3rd page spectates and ends with the same hash.

### M4-NET-10 Online on phones
status: ASSIGNED [MANUAL] owner session 2026-12-23, fifth part (part a DONE e8a0dda: hall, lobby, ping and numbers on request, lost and gone; left: a QR code for the link, the performance numbers for the GDD)
area: net   deps: M4-NET-06   size: M
why: Pillar 4. Phones on mobile data have higher, more variable latency. The rollback re-simulation cost must fit the floor device.
spec: Perf test: 8 frames of rollback re-simulation (2 players) per rendered frame on the throttled reference stays under 8 ms. Phone UI for codes: a big code display, a paste button, QR code scanning via `BarcodeDetector` if supported (else manual).
done when: perf numbers in the GDD; browser-check of the online screens at phone sizes.

## M4 performance and quality gates

### M4-PERF-01 Full-load perf certification
status: TODO
area: perf   deps: M3-ENG-01, M2-ITM-00, M3-ART-04   size: M
why: Owner decision 13.
spec: The perf harness runs the worst case (4 players, Very High items, the heaviest stage, all effects on) at high quality and at low quality on the throttled reference. High may exceed the budget; low must meet it. The owner checks on real devices once (a manual checklist in the GDD: Snapdragon 665-class Android Chrome, iPhone 11 Safari).
done when: harness numbers in the GDD; the owner checklist recorded as done in CHANGELOG `[MANUAL]`.

### M4-PERF-02 Load time and size budget
status: TODO
area: perf   deps: M2-ENG-01   size: S
spec: First load < 1 MB transferred (no assets, so this should be easy), time to title < 2 s on a throttled "Fast 3G" profile in Playwright.
done when: browser-check measures both.

### M4-QA-01 Release test pass
status: TODO
area: test   deps: all M0-M3 items DONE   size: L
spec: A release checklist run by the reviewer: every mode completed with a scripted run; every fighter vs every fighter for 1 minute (CPU 9 vs 9) on every stage with no crash; every menu at every screen size on every input type; save, export, import; replays of 20 random matches replay identically; online 2-page test for 30 minutes.
done when: the checklist in REVIEW.md is all VERIFIED.

## M4 release (owner decision 12)

### M4-LEGAL-01 Trademark and naming pass
status: TODO (verify run aa352e1: part a DONE 56e3340, section 279; part b settled by owner decision 39; left: README / itch page / manifest wording at release) Earlier: ASSIGNED 5b77197 (verify run: part a = REVIEW item 70, Lucas) Earlier: TODO (spec run 30ee13b: part a = Backlog 132 [READY], section 279: pad layout 'GameCube' -> 'Classic', page title without 'Low TTK'; part b = the game's public name: settled by owner decision 39 (keep "Stick Melee"); left after part a: the README / itch page / manifest wording at release) Earlier: TODO
area: legal   deps: M2-STG-01   size: M
why: Owner decision 13: rename everything trademarked in player-facing text before any public release. The game's name "Stick Melee" contains "Melee", which is a common word but strongly associated with the Nintendo game; "Super Smash Bros." appears in the README.
spec: List every player-facing string (title, menus, README, page `<title>`, manifest name, itch page) that names Nintendo products, characters or stages. Replace them with original names. The README may say "inspired by Super Smash Bros. Melee" with a "not affiliated with or endorsed by Nintendo" line (descriptive use), but the game itself doesn't use the marks. Decide the game's public name: keeping "Stick Melee" is the owner's call (the reviewer writes the options; this item is BLOCKED on an owner decision once reached).
done when: a grep-based test over the built page text and README finds no "Smash", "Nintendo", "Battlefield", "Final Destination", "Fox", "Falco", "Marth", "Jigglypuff", "Pokémon" or other listed names except in the disclaimer line.

### M4-LEGAL-02 License and credits
status: DONE (owner decision 38: MIT; LICENSE added in the owner session of 2026-12-15; the credits-screen line comes with M3-UI-07)
area: legal   deps: -   size: S
why: The repo has no license file [verify]. Releasing on itch.io without a license leaves rights unclear for contributors and players.
spec: The owner picks a license (BLOCKED on an owner decision; the reviewer lists options: MIT, GPL-3.0, all rights reserved). Add `LICENSE` and a credits screen entry (M3-UI-07).
done when: the file exists.

### M4-REL-01 PWA: manifest, icons, service worker
status: DONE 8daf191 ([MANUAL] owner session 2026-12-22, second part: app/, sw.js, section 453; browser-check pulls the plug, reloads and plays. Built differently: no list of files and no version to look after, the newest files are asked for at every start, so there is no "Update available")
area: release   deps: M2-ENG-01   size: M
spec: `manifest.webmanifest` (name, short name, icons 192/512 and maskable, `display: fullscreen`, `orientation: landscape`, theme colours), icons drawn as SVG and rasterised at build... no build step: provide hand-written SVG icons plus PNGs generated once by a tool script (`tools/icons.js`, reviewer-owned) and committed. A service worker that precaches every module and the page, with a version string; on a new version it shows "Update available: restart" instead of updating mid-match. iOS meta tags (`apple-mobile-web-app-capable`, status bar style, touch icon).
done when: Lighthouse PWA checks pass (or the equivalent installability criteria in Playwright: manifest valid, service worker controls the page, offline reload works); offline test: load, go offline, reload, play a match.

### M4-REL-02 Fullscreen and orientation
status: DONE 8daf191 ([MANUAL] owner session 2026-12-22, second part: Settings > App and saves and the corner of the main menu, section 453; left: the "rotate your phone" overlay, the menus and the game fit a portrait phone as they are)
area: release   deps: M4-REL-01   size: S
why: On phones the browser UI takes space; landscape is required.
spec: A fullscreen button on the title (Fullscreen API where supported; on iOS Safari, which doesn't support element fullscreen for non-video [verify], show "Add to Home Screen" instructions instead). Lock orientation to landscape when in fullscreen (`screen.orientation.lock` where supported). In portrait, show a "rotate your phone" overlay and pause.
done when: browser-check with a portrait viewport shows the overlay; landscape hides it.

### M4-REL-03 Crash reporting (opt-in, local only)
status: TODO
area: release   deps: M3-UI-02   size: S
why: Owner decision 12.
spec: `window.onerror` and `unhandledrejection` handlers record the error, the build sha, the last 600 frames of inputs and the snapshot ring (if available) into IndexedDB (max 5 reports). Settings → Data → "Crash reports": view, export as a file (the player can send it manually), delete. Opt-in: off by default; the first crash shows a prompt asking to keep reports.
done when: a forced error in a test creates a report only when opted in.

### M4-REL-04 itch.io release
status: TODO
area: release   deps: M4-REL-01, M4-LEGAL-01, M4-LEGAL-02   size: M
spec: A zip of the static site (the reviewer writes `tools/package.sh` producing `dist/stick-melee-<version>.zip`) uploaded as an HTML5 game (`index.html` at the zip root, viewport 1280×720, fullscreen button enabled, mobile-friendly flag). The itch page text (description, controls, screenshots generated by Playwright) lives in `release/itch.md`. The upload itself is done by the owner (needs their account) or by `butler` with an API key the owner provides (never committed).
done when: the zip runs from a local static server with no 404s; `release/itch.md` exists; the owner confirms the upload (CHANGELOG `[MANUAL]`).

### M4-REL-05 Versioning and changelog for players
status: TODO (part a DONE ab83ce5; left: PATCHNOTES.md (player-facing) and the v1.0.0 tag are reviewer / owner work at release) Earlier: TODO
area: release   deps: -   size: S
spec: Semantic version in a constant (`VERSION`), shown on the title. A player-facing `PATCHNOTES.md` (short, by version) separate from the agent CHANGELOG. The deploy workflow tags releases `v1.0.0` etc.
done when: the title shows the version; the tag exists for 1.0.

### M4-REL-06 GitHub Pages hardening
status: TODO
area: release   deps: M2-ENG-01   size: S
why: The guard workflow restores only `index.html`. After the module split, the guard must check and restore the whole site, and deploy only checked builds.
spec: The guard runs the full `check.sh` (all modules, all `check()` tests, the determinism check). On failure it restores the last passing commit's entire `src/` and `index.html`. Deploys only on success.
done when: a scratch push that empties a module is restored by the guard (test on a fork or with the workflow's dry-run mode).

### M4-REL-07 Store-readiness groundwork (no store release in 1.0)
status: TODO
area: release   deps: M4-REL-01   size: S
spec: Keep the code free of things stores reject later: no `eval` or `new Function` in the game (the test harness may use them), no remote code loading, a privacy statement page (no data collected; local storage only; WebRTC exposes your IP to your opponent — must be stated).
done when: grep finds no `eval`/`new Function` in `src/`; a `PRIVACY.md` exists and is linked from Settings.

---

# M5: After 1.0
Written in full now so nothing is lost, but no M5 item is assigned before 1.0 ships unless the owner says so.

### M5-NET-01 Ranked matchmaking
status: TODO
area: net   deps: M4-NET-06   size: XL
why: Owner decision 6: ranked comes after 1.0.
spec: Needs identity (an anonymous key pair generated on the device, the public key as the player ID, an optional display name), a matchmaking queue on the Worker (Durable Object per region), a rating system (Glicko-2), anti-cheat basics (both peers report the result signed with their keys; a mismatch = no rating change; the replay hash is exchanged so disputes can be checked). Seasons, a leaderboard page. Privacy: the public leaderboard shows only display names; the owner must publish a privacy policy covering the IDs (owner decision 12 still says no analytics).
done when: Worker tests for queue and rating updates; two pages matched by the queue; a falsified result (mismatched reports) changes no ratings.

### M5-NET-02 4-player online
status: TODO
area: net   deps: M4-NET-01, M3-ENG-01   size: L
spec: Mesh of peers (each peer sends inputs to all others) for up to 4. The rollback depth is driven by the slowest link. The host chooses rules. A player dropping out is replaced by a level 5 CPU (deterministically: from the next confirmed frame all peers run the CPU for that slot).
done when: a 4-page Playwright test with simulated latency ends with matching hashes; a dropout becomes a CPU on all peers on the same frame.

### M5-NET-03 Online doubles with teams
status: TODO
area: net   deps: M5-NET-02, M3-RULE-06   size: S
done when: a 2v2 online test.

### M5-NET-04 Replay sharing links
status: TODO
area: replay   deps: M3-REP-01   size: M
spec: Encode a short replay into a URL fragment (compressed inputs; works for ~1-minute clips) so a player can share a clip without a server. Longer replays as files only.
done when: a 60-second 2P replay fits in a URL under 8 KB and plays when opened.

### M5-REL-01 Steam release (Electron or Tauri)
status: TODO
area: release   deps: 1.0   size: XL
spec: Choose Tauri (smaller) or Electron (more consistent Chromium) — the reviewer writes a comparison, the owner decides. Steam needs: a Steamworks partner account (owner, $100 fee), store page assets, Steam Input support (or keep the web Gamepad API: test with Steam Input on and off), achievements (optional; would need mapping the unlock system), Steam Cloud for the save file, Steam Deck verification (1280×800, controller-only menus, text size ≥ 9 px at that resolution).
done when: a packaged build runs on Windows, Linux and the Steam Deck with pads only; the owner completes the store process.

### M5-REL-01b Steam supporter cosmetic (owner decision 38)
status: TODO
area: release   deps: M5-REL-01, M2-COS-01   size: M
why: Owner decision 38: the Steam version offers one optional paid cosmetic (about $5) to support the game.
spec: One Steam DLC (Steamworks, through the M5-REL-01 wrapper) that unlocks a supporter cosmetic set (for example an extra colour alt per fighter and a supporter badge on the HUD name tag). Purely visual: the sim never reads it (G6). Ownership is checked through Steamworks at start and cached in the save; offline play keeps it. The web, PWA and itch.io builds hide the option entirely. The "Unlock all" toggle (decision 8) does not unlock it on Steam. No ads, no analytics.
done when: the cosmetic is absent from the web build; on Steam it is offered only to non-owners; a test shows the sim state hash is identical with and without it.

### M5-REL-02 iOS and Android app stores (Capacitor)
status: TODO
area: release   deps: 1.0, M4-REL-07   size: XL
spec: Capacitor wrapper, native haptics plugin (replacing `navigator.vibrate`, which iOS lacks), safe-area handling, an app icon set, store listings, privacy labels ("no data collected", but WebRTC peer IP exposure must be disclosed), App Store review notes (the game is free with no IAP). Apple requires a developer account ($99/year, owner); Google Play $25 once (owner).
done when: TestFlight and Play internal testing builds install and run a match with touch and with a Bluetooth pad.

### M5-L10N-01 Translation framework
status: TODO
area: ui   deps: M3-UI-02   size: L
spec: Every player-facing string goes through `t('key')` with an English base file. Language picker in Settings. Text expansion: every screen must fit with strings 40% longer (German) at all sizes. Right-to-left support is out of scope unless the owner asks.
done when: a pseudo-locale (every string wrapped and lengthened by 40%) passes browser-check at all sizes.

### M5-L10N-02 First translations
status: TODO
area: ui   deps: M5-L10N-01   size: M
spec: Spanish, Portuguese (Brazil), French, German, Japanese (the largest Melee and mobile communities [verify]). Japanese needs a font fallback check in canvas text.
done when: each language file covers 100% of keys; browser-check renders each at all sizes.

### M5-FTR-01 Post-launch fighters
status: TODO
area: fighter   deps: 1.0   size: XL each
spec: Candidate archetypes not covered by the 16: a stance-switcher (Zelda/Sheik transform), a pikmin-style summoner, a trap/zone fighter with a placed turret (no guns: a crossbow trap that fires bolts with travel time), a grappler with command grabs and no projectiles, a fighter with a "momentum" meter. The reviewer writes them as items when the owner asks for more fighters.
done when: the owner picks which to build.

### M5-STG-01 Stage builder
status: TODO
area: stage   deps: M2-STG-08   size: XL
spec: An in-game editor: place the main stage (polylines), platforms, ledges, spawns, blast zones; save locally; share as a URL fragment (compact geometry). Custom stages are never legal in Competitive.
done when: a built stage can be saved, loaded, played, and shared via URL.

### M5-MODE-01 Tournament mode (local brackets)
status: DONE 1ae0bf7 ([MANUAL] owner session 2026-12-22, second part: src/modes/bracket.js, src/ui/cup.js, section 452; left: striking stages by hand)
area: mode   deps: M3-RULE-01, M4-NET-08   size: L
spec: Up to 32 entrants (human names or CPUs), single or double elimination, Bo3/Bo5 with stage striking, results saved. CPU-vs-CPU matches can be simulated instantly (no rendering) or watched.
done when: a 16-CPU double-elimination bracket completes in simulate mode.

### M5-MODE-02 Adventure and Adventure+
status: DONE d0c0b38 ([MANUAL] owner session 2026-12-23: src/modes/adventure.js, src/ui/adventure.js, section 460; left: co-op)
area: mode   deps: M3-MODE-01, M3-UNL-01   size: L
spec (owner decision 42): a map of fights against the CPU on three pages of a sketchbook. A place = opponents, a stage, a twist, a goal, a par for the third star; a win is kept (`saveData.adv`) and opens the places behind it. Adventure+ (`saveData.advp`) = the same map, harder, with a hidden place. New fighters and stages are won at a place: a row in `UNLOCKS` with `['adv', '<place>', 1]`.
done when: every place can be reached and won in a scripted walk; the rewards open; a lost fight costs nothing.

### M5-MODE-03 All-Star mode
status: TODO
area: mode   deps: M3-MODE-01   size: M
spec: Melee's All-Star: fight every fighter in sequence with limited healing between rounds (3 heart items for the whole run). Unlocked by clearing Classic with 10 fighters.
done when: a scripted run completes; the healing count is enforced.

### M5-A11Y-01 One-button and assisted modes
status: TODO
area: a11y   deps: M3-A11Y-04   size: L
spec: A "simple controls" mode for younger or new players: one attack button with context moves, auto-recovery assist (non-competitive). Never available online or in Competitive.
done when: tests: simple controls produce a full match vs CPU; the mode is disabled in online and Competitive presets.

### M5-SOC-01 Clips and GIF export
status: TODO
area: replay   deps: M3-REP-02   size: M
spec: From a replay, export a clip as WebM (MediaRecorder on the canvas) or GIF (a small encoder written in JS, since there are no dependencies) at 30 fps, up to 15 s.
done when: an exported clip of a scripted replay has the right frame count and plays.

### M5-ENG-01 Sim in a Web Worker
status: TODO
area: perf   deps: M4-DET-02   size: L
spec: Move the sim (and the rollback loop) into a Worker so render-thread stalls (GC, layout) don't delay input processing. Presentation receives world snapshots via transferable buffers.
done when: perf harness: sim timing unaffected by a forced 30 ms render stall.

### M5-ENG-02 WebGL renderer (optional)
status: TODO
area: perf   deps: M1-PERF-01   size: XL
spec: If the canvas 2D renderer can't hold 60 fps at high quality on the floor device after M3-ART-04, add a WebGL line renderer (instanced quads for lines and circles). Only if measurements require it.
done when: the reviewer has measured the need; then a renderer with pixel-diff < 5% from the 2D one.

---

# P: Pipeline and process items (any milestone)
These items improve the agent pipeline itself. The reviewer may assign one at any time when the pipeline is the bottleneck, at most 1 per review. P items change reviewer-owned files (tests, tools, docs) unless noted, so the reviewer does them itself rather than assigning them to the implementer.

### P-01 Fast and slow test tiers
status: TODO (part of it DONE e7404fd, [MANUAL] owner session 2026-12-23: the sections run in parallel processes, tests/parts.js, and the slow part is `node tests/slow.js`; left: the fast part under 60 s on the CI runner, which needs about 4:50 for the whole check, and a nightly run of the slow part)
area: test   deps: -   size: M
why: `node tests/sim.js` runs everything every commit. With hundreds of new tests (the 256-pair KO matrix, round robins, soak tests), one run will take many minutes and slow every pass.
spec: Split into `tests/sim.js` (fast tier, < 60 s, run by `check.sh`) and `tests/slow.js` (matrix, round robin, soak, determinism across engines: run by the reviewer each review and by the guard workflow nightly). Tests are tagged with a tier.
done when: the fast tier runs under 60 s on the CI runner; the slow tier runs and reports.

### P-02 Test file split by area
status: TODO
area: test   deps: P-01   size: M
why: `tests/sim.js` is 2,100 lines; with M1-M3 it will exceed 10,000. The reviewer edits it by search and replace and risks the same blanking problem the implementer had.
spec: `tests/` becomes a folder of files by area (`move.js`, `hit.js`, `ledge.js`, `cpu.js`, `ui.js`, `fighters/<name>.js`...) with a shared harness module. `tools/check.sh` guards these files too (no file emptied, total line count doesn't shrink > 10%).
done when: the same number of checks passes after the split.

### P-03 Roadmap progress report
status: TODO
area: docs   deps: -   size: S
why: The owner reads summaries via an agent. The roadmap needs a machine-readable progress count.
spec: `tools/roadmap.js` parses ROADMAP.md and prints counts by milestone and status (TODO / ASSIGNED / DONE / DROPPED / BLOCKED) and the next 5 unblocked items. The reviewer pastes its one-line output into each REVIEW.md header ("Roadmap: M0 12/34 done, M1 0/96, ...").
done when: the script runs and its output matches a manual count on the current file.

### P-04 Dependency checker
status: TODO
area: docs   deps: P-03   size: S
spec: `tools/roadmap.js --check` fails if an item lists a dependency ID that doesn't exist, if there's a dependency cycle, or if an ASSIGNED item has a dependency that isn't DONE.
done when: the check passes on this file and fails on a scratch copy with a cycle.

### P-05 Implementer pass sizing feedback
status: TODO
area: docs   deps: -   size: S
why: The reviewer assigns 3-5 items, but the implementer's pass sometimes finishes early or overruns. Sizes in this file are guesses.
spec: After each review, the reviewer records in a small table at the bottom of REVIEW.md (or in `tests/passlog.json`): items assigned, sizes, items completed, TODO pass rate. Over time, adjust how many items are assigned per pass by the observed throughput.
done when: the log has 5 entries and the reviewer's assignment count follows it.

### P-06 Visual regression screenshots
status: TODO
area: test   deps: -   size: M
why: Pillar 3 and the art items need visual checks that numbers can't give. A golden screenshot set catches unintended visual changes.
spec: Playwright renders a fixed set of scenes (each fighter's key poses, each stage, each menu at 2 sizes) from deterministic states and compares them with committed PNGs (pixel diff threshold 1%). The reviewer updates the goldens when a visual change is intended.
done when: the test runs in the slow tier; an intentional pose change shows up as a diff.

### P-07 Owner play-test checklist
status: TODO
area: docs   deps: -   size: S
why: Some things only a human can judge (feel, fun, readability on a real phone). The owner plays occasionally.
spec: `PLAYTEST.md` (reviewer-owned): a short checklist per milestone of things the owner should try on a real phone and with a pad (e.g. "dash-dance feels responsive", "you can tell Shade from Stick at a glance"), with a place to write results. The reviewer converts the owner's notes into roadmap items.
done when: the file exists with the M0-M1 checklist.

### P-08 Reviewer budget protection
status: TODO
area: docs   deps: P-01, P-03   size: S
why: The reviewer is usage-limited, the implementer is not. Reading a 50,000-word roadmap every hour would burn the reviewer's budget.
spec: The reviewer reads only: the next 10 unblocked items (via `tools/roadmap.js --next 10`), the items it marks DONE, and the "Owner decisions" section. It never reads the whole file in one run unless the owner asks for a re-plan.
done when: the reviewer prompt and GDD process rule 7 say so (done in the commit that added this roadmap).

### P-09 Implementer CHANGELOG quality check
status: TODO
area: test   deps: -   size: S
spec: `tools/check.sh` (reviewer-owned) rejects an `[IMPLEMENT]` CHANGELOG entry that lacks a TODO line quote or a measured number, and rejects vague words listed in GDD rule 6 ("snappier", "polish", "improved", "better").
done when: a scratch entry with "polish" fails the check.

### P-10 Guard workflow covers ROADMAP.md
status: TODO
area: eng   deps: -   size: S
spec: `tools/check.sh` fails if ROADMAP.md shrinks by more than 10% compared with the previous commit (the same anti-blanking rule as index.html), unless the commit message contains `[ROADMAP-REPLAN]` (owner-approved re-plans only).
done when: a scratch commit emptying ROADMAP.md fails the check.

---

# Owner decisions still needed (items BLOCKED on these)
The reviewer must not decide these. When an item reaches one, mark it `BLOCKED owner:<question>` and list it in REVIEW.md under a heading "Needs owner".
1. **Public game name** (M4-LEGAL-01): keep "Stick Melee" or rename before release.
2. **License** (M4-LEGAL-02): MIT, GPL-3.0, or all rights reserved.
3. **TURN server** (M4-NET-03): pay for TURN (Cloudflare or another provider) so players behind strict NATs can connect, or accept that some players can't play online.
4. **Signaling deployment** (M4-NET-04): the Cloudflare account and the Worker's domain.
5. **itch.io account and upload** (M4-REL-04).
6. **Stage names and fighter names** (M2-STG-01 and every M2-FTR item): the placeholder names stand unless the owner changes them. The reviewer may suggest alternatives.
7. **Whether Competitive keeps Arena Shift transformations on** (M2-STG-05): the default here is on (Melee tournaments [verify]).
8. **Wobbling rule default** (M2-FTR-TWINS): the default here is Competitive: limited; Casual: unlimited.
9. **Steam: Tauri vs Electron** (M5-REL-01).
10. **Ranked privacy policy** (M5-NET-01).

---

# Risk register
| Risk | Where | Mitigation in this roadmap |
|---|---|---|
| index.html (or modules) blanked by a bad edit | all | DEV_RULES rule zero, `check.sh`, the guard workflow; M4-REL-06 extends the guard to `src/`; P-10 to ROADMAP.md |
| The state model collapses under 13 new fighters (flag soup) | M2 | M1-ENG-02 state machine before M2-ENG-02 |
| Determinism retrofitted too late | M4 | G6 from M4-DET-05 on; M0-SIM-01/02 and M1-ENG-03 move presentation out of the sim early; M4-DET-01..06 before any net item |
| Phone performance with 4 players | M3-M4 | M1-PERF-01 harness from M1, G7 for every item, M3-ART-04 low quality, M4-PERF-01 certification |
| Touch controls can't do advanced tech | M1 | M1-TOUCH-02..07 (Z, C-zone, jump button, editor); every mechanic item has a phone line; the owner accepts some techniques being harder on touch |
| Test runtime grows until passes stall | all | P-01 test tiers, P-02 split |
| Reviewer budget exhausted by large files | all | P-08 |
| Trademark complaints | M4 | M2-STG-01, M4-LEGAL-01 before any public release beyond the current GitHub Pages site |
| Floating-point desyncs across browsers | M4 | M4-DET-04 deterministic trig, cross-engine hash test |
| WebRTC fails on strict NATs | M4 | M4-NET-03 optional TURN, a clear error message, owner decision 3 above |
| Item and hazard randomness breaking replays | M2-M3 | All randomness from the seeded sim RNG (M4-DET-01); until then, every new random draw is marked `// RNG-MIGRATE` so M4-DET-01 can find it |
| Melee values marked [verify] being wrong | all | The reviewer checks each [verify] value against a frame-data source before writing its test; values it can't confirm become owner questions or are recorded as deviations |
| Scope (16 fighters is a lot) | M2 | Each fighter is independent after M2-ENG-02..05; the owner can drop fighters (status DROPPED) without breaking dependencies, except Echo (needs Stick) and Glitch (needs the projectile and override systems) |

## M3 and M4 small items not listed elsewhere

### M3-UI-13 Pause camera (photo mode)
status: TODO
area: ui   deps: M3-ENG-02   size: S
spec: Melee's pause camera rotates and zooms in 3D. Ours is 2D: in Casual, while paused, zoom and pan with the stick, hide the HUD with a button, and a "save screenshot" button (canvas `toBlob` → download). Disabled online.
done when: browser-check: pan and zoom change the view; the screenshot downloads a PNG.

### M3-UI-14 Start screen
status: DONE 86287a7 (src/ui/start.js, section 484)
area: ui   deps: M3-UI-03   size: S
why: The owner wants a start screen before the main menu (2026-12-23).
spec: The page opens with the name of the game, large, over a brawl: the two fighters picked last run into each other in front of the rest of the cast; fighters still to be won are shadows, secret ones are missing. "Tap to start", "Press any key" or "Press any button", whatever fits the device; any of them opens the main menu, Escape or B there goes back. The page shows the name while it loads. Reduced motion and the shake setting hold here too.
done when: tests: the page opens closed-menu, every kind of input opens it once; browser-check: name and words are whole at six sizes, the figures are drawn, one tap opens the menu.

### M3-HUD-01 Damage display options
status: ASSIGNED b0e0abe (spec run b0e0abe: part c = REVIEW item 249, part d = REVIEW item 255, Benjamin after M2-ENG-01ak) Earlier: TODO (spec run 7f302bd: part c = Backlog 249 [READY], section 474: settings.hudPos 'bottom' mirrors the plates (hudPlace), Settings > Picture n-hud; part d (HUD size 80..130 %) next for Harper) Earlier: PART a DONE c988e84 (verify run ab00f16, section 446 promoted); PART b DONE 3804960 (verify run b45e28f, section 447 promoted). Earlier: PART a ASSIGNED ae7adea (Backlog 242, Benjamin). TODO (spec run a3e4c31: part a = Backlog 242 [READY], section 446: the damage popup (sim event dmgnum, effect, settings.dmgNumbers absent = training only / true / false); part b = Backlog 243 [READY], After 242, section 447: the n-dmg button in Settings > Picture; part c (HUD position bottom / top, HUD size) next for Harper) Earlier: TODO
area: hud   deps: M3-ENG-03   size: S
spec: Settings: show damage numbers popping up on hits (off by default, on in training), HUD position (bottom/top), HUD size.
done when: tests for each option.

### M3-AUD-05 Dynamic music intensity
status: DONE cb11a81 ([MANUAL] owner session 2026-12-23: a last stock, the last 30 s, sudden death or a boss at half his health bring two bars of rush and then the climax of the recording: musicHeat, sections 485 and 494; the tempo stays, the parts join on the beat)
area: audio   deps: M3-AUD-02   size: S
spec: When any player is on their last stock (or the last 30 s of a timed match), the stage track switches to an intensified section (adds a drum layer, +6 bpm). Melee does a "last stock" speed-up on some tracks? [verify] (Melee speeds up the music at the timer's last minute in some modes.)
done when: a test detects the drum layer after the trigger.

### M3-AUD-06 Recorded music, and the first two pieces
status: DONE cb11a81 ([MANUAL] owner session 2026-12-23: tools/music, src/audio/disc.js, section 485 and mainframe 86287a7; the Secret Forest cb11a81)
area: audio   deps: M3-AUD-02   size: L
why: Owner decision 45: what a phone can compute while it runs a fight is not enough for music like this.
spec: `tools/music/` renders a score into parts (intro, groove, break ...), masters them and writes `app/music/<stage>/<part>.mp3`; the player loads them when the stage is chosen, joins them without a gap, and lets the match pick the next part (M3-AUD-05); until they are there, or without a network, the old track plays. First pieces: hardstyle for CPU's stage `mainframe`; a psychedelic, slow one for Secret Forest.
done when: tests: parts follow each other on the beat, the end of a match pulls the climax in, a missing file falls back to the old track; the first load of the page is not larger.

### M3-AUD-07 Music of its own for every stage
status: ASSIGNED [MANUAL] owner session 2026-12-23, fourth part (all thirteen stages have their piece, cb11a81, mixed once more ea7ae0d after a model that listens had heard every finished file; left: the owner listens (Settings, Sound, Hear the music) and agrees or says what to change; not for the lanes, not for drafts)
area: audio   deps: M3-AUD-06   size: XL
why: Owner decision 45.
spec: One piece per stage, in a style that fits its theme, no two in the same style. Each is played to a model that can listen (a GitHub workflow on a side branch with the owner's key), corrected by what it says and by measurements (tempo, loudness, balance), and shown to the owner.
done when: every stage plays its own recorded piece and the owner has agreed to it.

### M3-ART-07 Hazard telegraphs
status: TODO
area: art   deps: M2-STG-06..10   size: S
spec: Every stage hazard has a ≥ 60-frame visual telegraph (lava starts bubbling, the wrecking ball's chain creaks with a sound and a shadow, train cars flash before switching), so hazards are readable (pillar 3).
done when: render tests detect the telegraph ≥ 60 frames before each hazard's first active frame.

### M3-STAT-03 Versus records matrix
status: DONE 7a1ca05 ([MANUAL] owner session 2026-12-22, second part: wins against each fighter and most played stages on the Records screen, section 444) Earlier: ASSIGNED 80a6eb8 (spec run: part a DONE 66961b0 (REVIEW item 76, section 288); part b = the matrix on the Records screen, after M3-UI-02) Earlier: ASSIGNED 3800224 (spec run: part a = REVIEW item 76 (Lucas, section 288); part b = the matrix on the Records screen, after M3-UI-02) Earlier: TODO (spec run c188536: part a = Backlog 141 [READY], section 288: saveData.vs[winner][loser] and saveData.stages[stage], counted at match end; part b = the matrix on the Records screen, after M3-UI-02)
area: stats   deps: M3-STAT-01   size: S
spec: Melee's "Vs. Records": a matrix of wins between each pair of fighters (and between profiles), win rates, the most-played stages.
done when: a scripted set of 5 matches gives the right matrix.

### M4-DOC-01 README for 1.0
status: TODO
area: docs   deps: M4-LEGAL-01   size: S
spec: Rewrite the player-facing README for 1.0: what the game is, how to play on phone, keyboard and pad, a short move guide link (the in-game tutorial), online play instructions (room codes and manual codes), how to install the PWA, the disclaimer, credits, and the license. Developer notes move to a `CONTRIBUTING.md` (the agents' process, the tests).
done when: README has no Nintendo trademarks except in the disclaimer (the M4-LEGAL-01 test covers it); every section exists.

### M4-DOC-02 In-game help
status: TODO
area: ui   deps: M3-UI-06   size: S
spec: A "Help" screen reachable from pause: the control layout for the current input type (drawn from the bindings, M1-INP-02), the move list of the current fighter (generated from its kit file: input → move name), and the current rules.
done when: browser-check: the move list for each fighter matches its kit file's move names.

---

# Appendix B: Stage reference geometry
Melee stage dimensions in Melee units, for the reviewer to scale into our world (our current Battlefield main is 720 wide, so the scale is 720 / Battlefield's main width). Every number here is [verify]: the reviewer checks against a stage-data source before writing the M2-STG test.

| Stage (our name) | Main stage x-extent | Platforms (height above main, extent) | Blast zones (left, right, top, bottom) |
|---|---|---|---|
| Battlefield (Proving Grounds) | −68.4 to 68.4 | side: 27.2 high, −57.6 to −20 and 20 to 57.6; top: 54.4 high, −18.8 to 18.8 | −224, 224, 200, −108.8 |
| Final Destination (Last Stand) | −85.6 to 85.6 | none | −246, 246, 188, −140 |
| Yoshi's Story (Story Heights) | −56 to 56 (sloped ends) | side: 23.5 high; top: 42 high; Randall cloud below the right edge | −175.7, 173.6, 168, −91 |
| Dream Land (Dream Fields) | −77.3 to 77.3 | side: 30.2 high; top: 51.4 high | −255, 255, 250, −123 |
| Fountain of Dreams (Fountain Steps) | −63.4 to 63.4 | side: moving 0-25 high; top: 42.8 high | −198.8, 198.8, 202.5, −146.3 |
| Pokémon Stadium (Arena Shift) | −87.8 to 87.8 | two: 25 high, about −55 to −25 and 25 to 55 | −230, 230, 180, −111 |

Conversion check: at the current scale (720 / 136.8 ≈ 5.26 our units per Melee unit), Battlefield's blast zones would be ±1178 horizontally from the stage centre. Our world is 1600 wide with the blast zone 200 outside each side (±1000 from centre), so our blast zones are tighter than Melee's (one reason KOs come early: the low time-to-kill pillar). The reviewer must decide, in M2-STG-00, whether to keep our tighter blast zones as a deliberate deviation (record it in the GDD deviations table) and scale every stage's blast zones by the same ratio, so relative stage differences (Dream Land big, Yoshi's small) are kept.

---

# Appendix C: Test catalog by milestone
New harness sections the reviewer will need. Section numbers continue from the current last section (55).
- **M0**: frame-data golden file (M0-TEST-01), pose distinctness (M0-TEST-02), formula checks for hitlag, KB order, launch decay, hitstun/tumble, DI, SDI/ASDI, shield values, shieldstun, defensive frame data, grab timer, ledge timings, jumpsquat, fast-fall rules, settings sanitising.
- **M1**: movement states (dash-dance, run brake, pivot, teeter, platform drop, waveland, moonwalk, ledge-dash), attack routing (flick smashes, jab combos, IASA, autocancel), clank and trades, staling, defensive options (light shield, tilt, powershield, OoS table, shield release), hit effects, meteor cancel, wall/ceiling/ground bounce, respawn, grab release, CPU monotonicity by level, CPU behaviour per option, input remapping, touch controls at 6 sizes, perf harness, state invariants, event bus purity, the edge-case list (M1-EDGE-01..20).
- **M2**: module split equivalence (replay hash), fighter data format equivalence, projectiles, puppet, overrides, weapons, per-fighter kit tests (16 sections), per-fighter CPU tests, stage geometry and hazards (10 sections), items (17 sections), alts, KO matrix (slow tier), round robin (slow tier), silhouettes (slow tier).
- **M3**: 4-player fuzz (a new G2 fuzz), camera, HUD layout, character select flow, rule sets, modes (Classic, boss, Target Test ×16, Home-Run, Multi-Man ×6, events ×30, Special Melee), unlocks, saves and migrations, replays, training tools, accessibility, audio.
- **M4**: determinism (same-engine and cross-engine), snapshot speed, rollback with a simulated network, time sync, WebRTC two-page, signaling, manual codes, lobby flow, stage striking, PWA offline, legal text grep, package zip.

---

# Appendix D: Critical path
The longest dependency chain to 1.0, which sets the minimum number of passes no matter how many items are done in parallel:
M0-SIM-01 → M1-ENG-03 (event bus) → M1-ENG-02 (state machine) → M2-ENG-01 (module split) → M2-ENG-02 (fighter format) → M2-ENG-03 (projectiles) → fighter kits (13, each independent) → M3-ENG-01 (N players) → M3-UI-01 (character select) → M3 modes → M4-DET-01..04 (determinism) → M4-NET-01 (rollback) → M4-NET-03/04/05 (transport, signaling, manual codes) → M4-NET-06 (lobby) → M4-QA-01 → M4-REL-04 (itch.io).
Items off the critical path (most of M0 and M1 mechanics, stages, items, art, audio, accessibility) should fill passes while critical-path items wait on review. The reviewer should prefer a critical-path item whenever one is unblocked.

---

# Appendix E: How the reviewer turns an item into a REVIEW.md spec (worked example)
Roadmap item `M1-MOV-06 Teeter on the ledge` becomes, in REVIEW.md:

```
### 1. Teeter at platform edges (ROADMAP M1-MOV-06)
- Why: Melee teeter; at <HEAD sha> a slow walk off the battlefield edge falls off (measured: walking at 0.4 deflection from 30 units inside the edge leaves the platform on frame 21).
- Change:
  - `STICK` table (search `const STICK`): use `STICK.walkMid` (exact) as the teeter threshold.
  - In the ground movement code (search `<unique snippet of the walk branch>`): if grounded, |move| < STICK.walkMid, and the next x would be past the platform's edge, clamp x to edge − 2 (facing side), set `p.teeter = true` (exact).
  - Pose: `teeter` (arms out, body leaning back over the edge), in the pose switch (search `case 'idle':`).
- Pitfall: soft platforms are platforms too; the clamp must use the platform the player stands on, not `platforms[0]`.
- Done when: section 56, 3 TODO lines: slow walk stays 120 frames on both edges of all 4 battlefield platforms and both fd edges; fast walk (0.9) falls; pose differs from idle by > 3 units on 2+ joints.
```
Then in ROADMAP.md: `status: ASSIGNED <review sha>`. After verification: `status: DONE <implement sha>`.

---

# Appendix F: Kit sheets (design targets)
These tables are design targets for each fighter's complete kit, used by the M2-FTR items. They are **our** values (not Melee data), chosen so each archetype feels like its Melee counterpart. The reviewer may tune numbers when KO targets or the round robin call for it, and records each change in the GDD.

Column key:
- **St**: first active frame.
- **Act**: active frames.
- **Tot**: total frames (IASA for aerials, or the end of the move).
- **Dmg**: damage, fresh, uncharged.
- **BKB/KBG**: base knockback and knockback growth.
- **Ang**: launch angle.
- **LL**: landing lag (aerials), then the L-cancelled value.

Specials are described in the M2-FTR items; here only their key numbers are listed. Stick's numbers anchor everything: the current `attacks` table is the starting point.

## F1 Stick (all-rounder, weight 100)
| Move | St | Act | Tot | Dmg | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab1 / jab2 | 2 / 3 | 2 / 2 | 16 / 18 | 3 / 3 | 10/50 | 361 | jab2 within frames 4-14 of jab1 |
| rapid jab | 3 | 1 per 3 f | - | 1 each | 5/30 | 361 | finisher 3 dmg, 40/90, 45° |
| ftilt (up/mid/down) | 5 | 3 | 26 | 9/9/10 | 20/100 | 40/30/20 | angled by the stick |
| utilt | 5 | 4 | 28 | 9 | 30/110 | 85 | uppercut |
| dtilt | 4 | 3 | 22 | 8 | 20/70 | 20 | leg sweep, pops up at low % |
| dash attack | 6 | 6 | 36 | 9 / 6 late | 30/60 | 45 / 60 | sliding kick |
| fsmash | 12 | 3 | 42 | 16 | 30/120 | 40 | angled up/down ±10° |
| usmash | 9 | 5 | 40 | 14 | 35/140 | 85 | headbutt arc |
| dsmash | 6 | 3+3 | 46 | 12 / 10 | 30/95 | 20 / 25 | front then back |
| nair | 3 | 4 strong + 18 weak | 38 | 12 / 7 | 15/90 | 55 / 40 | LL 15 / 7 |
| fair | 12 | 4 | 40 | 14 | 20/105 | 35 | the fist on frames 12-13 = meteor 280°; LL 20 / 10 |
| bair | 6 | 8 | 30 | 12 / 9 | 20/100 | 35 | LL 15 / 7 |
| uair | 5 | 6 | 32 | 11 | 25/125 | 85 | LL 15 / 7 |
| dair | 10 | 4 hits + 1 | 44 | 2×4 + 5 | 0/0, then 30/100 | 361 / 270 | drill; LL 22 / 11 |
| grab / dash grab | 7 / 11 | 2 / 2 | 30 / 40 | - | - | - | - |
| pummel | 4 | 1 | 24 | 3 | - | - | - |
| fthrow / bthrow / uthrow / dthrow | - | - | 30-40 | 8 / 10 / 7 / 6 | 60/70, 60/80, 70/60, 50/50 | 45 / 135 / 90 / 70 | dthrow = combo throw |
| nspecial (palm burst) | 9 | 3 | 36 | 10 | 20/80 | 40 | current |
| sspecial (lunge) | 7 | 4 | 40 | 12 | 25/80 | 30 | current; can reverse |
| uspecial (rising uppercut) | 4 | 3 hits + 1 | 50 then helpless | 3×3 + 5 | 40/60 | 80 | sweet spot on frame 4: 8 dmg |
| dspecial (shock / stomp) | 6 | 8 | 40 | 9 | 15/70 | 35 ground / 270 air | current |

## F2 Brick (heavy with armor, weight 125)
| Move | St | Act | Tot | Dmg | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab1 / jab2 / jab3 | 4 / 5 / 6 | 2 / 2 / 3 | 20 / 22 / 34 | 4 / 4 / 9 | 20/80 (jab3) | 361 / 361 / 40 | 3-hit, no rapid |
| ftilt | 8 | 4 | 32 | 13 | 25/105 | 35 | |
| utilt | 8 | 5 | 34 | 12 | 35/110 | 85 | |
| dtilt | 7 | 4 | 30 | 11 | 25/80 | 25 | |
| dash attack | 9 | 8 | 44 | 13 | 35/70 | 45 | |
| fsmash | 11 | 4 | 52 | 19 | 30/115 | 40 | current; armor frames 4-9, threshold 12 |
| usmash | 12 | 6 | 50 | 18 | 40/120 | 90 | two-handed overhead clap |
| dsmash | 9 | 4 | 50 | 16 | 35/100 | 25 | both sides at once |
| nair | 6 | 10 | 44 | 13 | 20/95 | 50 | LL 22 / 11 |
| fair | 14 | 4 | 48 | 17 | 25/110 | 270 at frames 14-15 (spike, not cancellable), else 40 | LL 28 / 14 |
| bair | 8 | 5 | 38 | 15 | 25/100 | 35 | LL 20 / 10 |
| uair | 8 | 6 | 40 | 14 | 30/120 | 85 | LL 20 / 10 |
| dair | 16 | 6 | 54 | 16 | 30/90 | 270 (spike) | LL 30 / 15 |
| grab / dash grab | 9 / 13 | 2 / 2 | 34 / 46 | - | - | - | |
| pummel | 6 | 1 | 28 | 4 | - | - | |
| throws | - | - | 40-50 | 12 / 14 / 10 / 8 | 70/80 | 45 / 135 / 90 / 80 | bthrow KO at 150% at the ledge |
| nspecial (fire breath stand-in: "steam burst") | 12 | 30 multi | 60 | 1 per 4 f | 0/0 | 361 | close-range multi-hit stream |
| sspecial (shoulder charge) | 10 | 5 | 50 | 15 | 35/85 | 30 | current |
| uspecial (fortress) | 5 | 20 multi | 60 then helpless | 2 per 5 f | 10/30 | 80 | ground: spins in place; air: rises 90 |
| dspecial (ground pound) | 8 | 6 | 54 | 13 | 30/80 | 35 / 270 | current, shockR 115 |

## F3 Zip (light, fast, weight 80)
| Move | St | Act | Tot | Dmg | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab1 / jab2 | 2 / 2 | 2 / 2 | 14 / 14 | 2 / 2 | 5/40 | 361 | |
| rapid jab | 3 | 1 per 2 f | - | 1 each | 5/25 | 361 | |
| ftilt | 4 | 3 | 22 | 8 | 15/100 | 35 | |
| utilt | 4 | 4 | 24 | 7 | 30/100 | 90 | |
| dtilt | 3 | 3 | 20 | 7 | 20/70 | 20 | |
| dash attack | 5 | 6 | 30 | 8 | 30/60 | 50 | |
| fsmash | 9 | 3 | 38 | 14 | 25/115 | 40 | |
| usmash | 5 | 4 | 36 | 11 | 30/150 | 85 | current |
| dsmash | 5 | 3+3 | 38 | 11 / 9 | 25/95 | 20 | |
| nair | 3 | 3 strong + 14 weak | 32 | 10 / 6 | 15/90 | 50 | LL 12 / 6 |
| fair (the "knee") | 14 | 2 sweet, then 4 sour | 40 | 22 / 6 | 20/100 sweet, 10/50 sour | 361 sweet, 45 sour | sweet spot frames 14-15; LL 18 / 9 |
| bair | 5 | 5 | 28 | 10 | 20/100 | 35 | LL 12 / 6 |
| uair | 4 | 6 | 28 | 9 | 25/120 | 85 | LL 12 / 6 |
| dair | 8 | 4 | 36 | 12 | 20/90 | 270 (meteor) | LL 18 / 9 |
| grab / dash grab | 6 / 10 | 2 / 2 | 28 / 38 | - | - | - | |
| pummel | 3 | 1 | 18 | 1 | - | - | |
| throws | - | - | 26-34 | 6 / 8 / 5 / 4 | 50/60 | 45 / 135 / 90 / 70 | uthrow = combo throw |
| nspecial (two-palm push) | 6 | 3 | 22 | 6 | 20/60 | 40 | current |
| sspecial (dash slash) | 8 | 6 | 40 | 9 | 25/70 | 40 | intangible frames 4-8, passes through |
| uspecial (spin rise) | 3 | 10 multi | 50 then helpless | 1 per 3 f + 4 | 30/60 | 80 | current, rise 21 |
| dspecial (flip kick) | 10 | 8 | 44 | 10 | 30/70 | 45 | on hit in the air: bounces up and can jump again |

## F4 Volt (fast-faller, weight 75)
| Move | St | Act | Tot | Dmg | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab1 / jab2 | 2 / 2 | 2 / 2 | 16 / 18 | 4 / 4 | 0/100 | 361 | |
| rapid jab | 3 | 1 per 2 f | - | 1 each | 5/30 | 361 | |
| ftilt | 5 | 3 | 26 | 9 | 10/100 | 361 | |
| utilt | 5 | 6 | 24 | 12 | 30/120 | 100 | an overhead kick: hits behind first |
| dtilt | 7 | 3 | 26 | 10 | 20/120 | 80 | pops up for combos |
| dash attack | 4 | 14 | 40 | 7 / 5 | 30/40 | 75 | |
| fsmash | 12 | 6 | 40 | 15 | 20/90 | 361 | |
| usmash | 7 | 10 | 42 | 18 / 13 | 30/112 | 80 | a KO move, KOs at 90-110% |
| dsmash | 6 | 3 | 48 | 15 | 20/80 | 25 | both sides |
| nair | 4 | 4 strong + 25 weak | 49 | 12 / 9 | 10/100 | 361 | LL 15 / 7 |
| fair | 6 | 5 hits (6,11,16,21,26) | 52 | 3+3+3+2+2 | 0/100 last 10/100 | 361 | LL 22 / 11 |
| bair | 4 | 15 | 38 | 15 / 9 | 10/100 | 361 | a KO move; LL 20 / 10 |
| uair | 8 / 11 | 2 / 4 | 38 | 5 then 13 | 0/0 then 30/110 | 80 | 2 hits; LL 18 / 9 |
| dair | 5 | 6 hits (every 3 f) | 49 | 2 each | 0/0 | 290 | the drill; LL 18 / 9 |
| grab / dash grab | 7 / 11 | 2 / 2 | 30 / 40 | - | - | - | |
| pummel | 3 | 1 | 24 | 3 | - | - | |
| fthrow / bthrow / uthrow / dthrow | - | - | 30-40 | 7 / 6 / 5 / 6 | 60/50, 70/60, 30/100, 40/50 | 45 / 135 / 90 / 270 (downward, bounces) | uthrow and dthrow combo starters |
| nspecial (dart) | 9 | projectile | 30 (air), 45 (ground) | 3 | 0/0 air, 10/30 ground | 361 | air darts cause no hitstun |
| sspecial (bolt dash) | 17 | 4 | 60 | 7 | 30/60 | 45 | shortened with B on frames 5-15 |
| uspecial (charge up) | 43 launch | 30 | ~70 then helpless | 2 per 5 f charging, 14 launch | 50/50 | 80 | 16 directions |
| dspecial (shine) | 1 | 1 | ~36 (jump-cancellable from 4) | 5 | 80/0 (fixed) | 361 | reflects ×1.5; electric |

## F5 Blade (sword, weight 87). Each sword move has sweet (tip) / sour (blade) values
| Move | St | Act | Tot | Dmg tip / sour | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab1 / jab2 | 4 / 4 | 3 / 3 | 20 / 24 | 6 / 4 | 0/50 | 361 | |
| ftilt | 7 | 4 | 36 | 13 / 9 | 20/90 | 361 | |
| utilt | 6 | 8 | 38 | 13 / 9 | 50/90 | 90 | a large arc, anti-air |
| dtilt | 7 | 2 | 26 | 12 / 8 | 30/50 | 30 | the tipper pops up |
| dash attack | 12 | 6 | 50 | 14 / 10 | 50/50 | 50 | |
| fsmash | 10 | 4 | 50 | 20 / 15 | 30/85 | 361 | the tipper KOs at 70-90% |
| usmash | 13 | 6 | 50 | 17 / 13 | 30/80 | 90 | |
| dsmash | 5 / 21 | 4 / 4 | 64 | 16 / 10, back 20 / 13 | 30/70 | 30 | front then back |
| nair | 6 / 15 | 2 / 6 | 42 | 8 / 6, then 13 / 9 | 0/100 | 361 | 2 swings; LL 15 / 7 |
| fair | 4 | 4 | 28 | 14 / 10 | 0/90 | 361 | the core move; LL 7 / 4 (autocancel late) |
| bair | 6 | 4 | 30 | 14 / 10 | 0/90 | 361 | turns Blade around; LL 15 / 7 |
| uair | 5 | 6 | 32 | 14 / 10 | 30/80 | 90 | LL 15 / 7 |
| dair | 6 | 4 | 40 | 15 (meteor at the tip) / 11 | 20/80 | 270 tip, 361 sour | LL 32 / 16 |
| grab / dash grab | 7 / 11 | 2 / 2 | 32 / 42 | - | - | - | long reach |
| pummel | 7 | 1 | 28 | 3 | - | - | |
| throws | - | - | 32-44 | 4 / 4 / 4 / 5 | 40/40 (fthrow), 70/70 others | 45 / 135 / 90 / 80 | fthrow chaingrabs fast-fallers |
| nspecial (shield breaker) | 16 (+ up to 60 charge) | 6 | 52 | 7-24 by charge | 40/90 | 361 | shield damage ×3 |
| sspecial (dancing blade) | 6 per hit | 4 hits | 4 × ~20 | 3 / 4 / 5 / 6 | 0/0 then 40/80 last | by the stick | 4-hit combo |
| uspecial (rising slash) | 5 | 6 | ~50 then helpless | 10 | 50/70 | 75 | intangible 1-4 |
| dspecial (counter) | 5 window to 25 | - | 50 | ×1.2 (min 7) | 60/80 | 45 | |

## F6 Hook (tether, weight 104)
| Move | St | Act | Tot | Dmg | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab1 / jab2 | 3 / 4 | 2 / 2 | 18 / 26 | 3 / 6 | 10/60 | 361 / 40 | |
| ftilt | 6 | 4 | 28 | 10 | 20/100 | 361 | angled |
| utilt | 8 | 10 | 40 | 12 | 40/90 | 90 | the chain swings overhead |
| dtilt | 9 | 4 | 32 | 12 | 40/60 | 80 | pops up |
| dash attack | 6 | 12 | 42 | 11 | 40/60 | 45 | |
| fsmash | 15 | 4 | 46 | 15 | 25/100 | 361 | chain swing, reach 90 |
| usmash | 12 | 5 hits | 54 | 3×4 + 5 | 0/0 then 40/120 | 90 | multi-hit arc |
| dsmash | 8 | 4 | 46 | 12 | 30/80 | 25 | both sides |
| nair | 5 | 15 multi | 40 | 3 × 3 | 0/100 | 361 | spin; LL 15 / 7 |
| fair | 8 | 6 (3 hits) | 44 | 4 + 4 + 6 | 0/100 then 40/80 | 361 | LL 18 / 9 |
| bair | 9 | 4 | 32 | 14 | 20/100 | 361 | a strong kick, KO move; LL 18 / 9 |
| uair | 6 | 18 (multi) | 44 | 2 × 5 | 0/0 then 20/150 | 90 | LL 20 / 10 |
| dair | 17 | 4 | 48 | 14 | 20/85 | 270 (meteor) | LL 25 / 12 |
| zair (tether poke) | 6 | 6 | 34 | 5 | 20/50 | 361 | reach 120; also grabs the ledge |
| grab (tether) / dash grab | 15 / 18 | 10 / 10 | 60 / 70 | - | - | - | reach 140 |
| pummel | 6 | 1 | 26 | 3 | - | - | |
| throws | - | - | 40-50 | 9 / 10 / 9 / 5 | 60/60 | 45 / 135 / 90 / 75 | |
| nspecial (hook toss) | 15 (charge up to 120) | projectile | 40 | 5-25 by charge | 20/80 | 361 | charge stored |
| sspecial (chain lash) | 12 | 10 multi | 50 | 2×4 + 4 | 0/0 then pull | toward Hook | |
| uspecial (spin climb) | 4 | 30 multi | then helpless | 1 per 4 f + 4 | 30/60 | 80 | |
| dspecial (anchor drop) | 12 | projectile | 30 | 6 | 40/40 | 75 | bomb jump in the air |

## F7 Puff (floaty, weight 60)
| Move | St | Act | Tot | Dmg | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab1 / jab2 | 4 / 4 | 3 / 3 | 18 / 18 | 3 / 3 | 10/50 | 361 | |
| ftilt | 6 | 6 | 30 | 10 | 10/100 | 361 | |
| utilt | 9 | 12 | 34 | 9 | 30/100 | 90 | |
| dtilt | 8 | 3 | 30 | 10 | 20/80 | 30 | |
| dash attack | 6 | 18 | 46 | 12 / 6 | 30/70 | 45 | |
| fsmash | 14 | 6 | 50 | 16 | 25/110 | 361 | |
| usmash | 15 | 6 | 56 | 15 | 30/110 | 90 | |
| dsmash | 10 | 6 | 46 | 12 | 30/70 | 30 | |
| nair | 6 | 3 strong + 18 weak | 42 | 11 / 9 | 10/100 | 361 | LL 15 / 7 |
| fair | 6 | 6 | 38 | 10 + 10 | 0/100 | 361 | 2 feet; LL 18 / 9 |
| bair | 9 | 5 | 30 | 13 | 10/100 | 361 | the wall of pain move; LL 18 / 9 |
| uair | 8 | 4 | 32 | 9 | 20/110 | 90 | LL 15 / 7 |
| dair | 9 | 20 multi | 48 | 2 × 6 | 0/0 then 20/100 | 270 | LL 25 / 12 |
| grab / dash grab | 7 / 11 | 2 / 2 | 30 / 40 | - | - | - | |
| pummel | 4 | 1 | 24 | 2 | - | - | |
| throws | - | - | 30-40 | 10 / 10 / 10 / 6 | 60/70 | 45 / 135 / 90 / 80 | uthrow → Rest |
| nspecial (roll out) | 10 + charge to 60 | rolling | ~100 | 6-18 by speed | 30/80 | 45 | |
| sspecial (pound) | 12 | 6 | 40 | 12 | 40/70 | 45 | shield damage ×2; air: forward travel |
| uspecial (sing) | 20 | 60 | 120 | 0 | - | - | sleep on grounded targets in radius 70 |
| dspecial (Rest) | 1 | 1 | 1 + 240 sleep | 20 | 60/100 | 90 | hitbox radius 8 at the body |

## F8 Twins (puppet, weight 88 each). Damage per twin; both hit = double
| Move | St | Act | Tot | Dmg | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab1 / jab2 | 3 / 3 | 2 / 2 | 18 / 20 | 3 / 3 | 10/50 | 361 | |
| ftilt | 7 | 3 | 28 | 8 | 20/90 | 361 | hammer swipe |
| utilt | 7 | 6 | 32 | 8 | 30/100 | 90 | |
| dtilt | 6 | 2 | 22 | 6 | 30/50 | 80 | pops up |
| dash attack | 7 | 8 | 40 | 8 | 30/60 | 45 | |
| fsmash | 14 | 4 | 48 | 13 | 25/105 | 361 | |
| usmash | 10 | 8 | 48 | 12 | 30/110 | 90 | |
| dsmash | 7 | 4 | 46 | 11 | 30/80 | 25 | both sides |
| nair | 5 | 20 | 40 | 9 | 10/90 | 361 | LL 15 / 7 |
| fair | 15 | 4 | 46 | 12 (meteor at the hammer head) | 20/90 | 270 / 361 | LL 25 / 12 |
| bair | 8 | 4 | 30 | 9 | 10/100 | 361 | LL 15 / 7 |
| uair | 8 | 6 | 34 | 10 | 30/100 | 90 | LL 18 / 9 |
| dair | 10 | 6 | 40 | 9 | 20/80 | 290 | LL 18 / 9 |
| grab / dash grab | 7 / 11 | 2 / 2 | 30 / 40 | - | - | - | the leader grabs |
| pummel | 6 | 1 | 26 | 2 | - | - | the partner can attack the held victim |
| throws | - | - | 30-50 | 8 / 8 / 7 / 7 | 60/70 | 45 / 135 / 90 / 80 | dthrow → partner follow-up |
| nspecial (ice shot) | 10 | projectile | 40 | 3 | 10/50 | 361 | |
| sspecial (spin) | 6 | 30 multi | 50 | 1 per 4 f + 3 | 20/60 | 45 | air travel 120 |
| uspecial (rope climb) | 10 | 20 | then helpless | 4 | 40/60 | 80 | needs the partner |
| dspecial (frost) | 8 | 10 | 40 | 6 | 0/0 | 361 | freeze status |

## F9 Shade (ninja, weight 90)
| Move | St | Act | Tot | Dmg | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab1 / jab2 | 2 / 2 | 2 / 2 | 16 / 16 | 4 / 4 | 0/50 | 361 | |
| rapid jab | 3 | 1 per 2 f | - | 1 each | 5/30 | 361 | |
| ftilt | 5 | 3 | 24 | 8 | 30/60 | 70 | repeatable from frame 18; combos fast-fallers |
| utilt | 6 | 10 | 40 | 10 | 30/90 | 90 | |
| dtilt | 5 | 3 | 24 | 8 | 30/70 | 80 | |
| dash attack | 6 | 6 | 40 | 10 | 40/50 | 45 | |
| fsmash | 12 | 3+3 | 46 | 9 + 12 | 0/0 then 30/100 | 361 | 2 hits |
| usmash | 11 | 4 | 46 | 15 | 30/110 | 90 | |
| dsmash | 6 | 4 | 40 | 12 | 30/80 | 25 | |
| nair | 3 | 3 strong + 20 weak | 40 | 12 / 7 | 10/100 | 361 | LL 15 / 7 |
| fair | 5 | 4 | 36 | 11 | 20/70 | 361 | autocancels in a short hop; LL 15 / 7 |
| bair | 5 | 8 | 34 | 12 / 8 | 10/100 | 361 | LL 15 / 7 |
| uair | 6 | 12 | 36 | 11 | 20/110 | 90 | LL 15 / 7 |
| dair | 15 | 30 | 60 | 13 | 20/80 | 290 | a dive kick; LL 32 / 16 |
| grab / dash grab | 6 / 10 | 2 / 2 | 28 / 38 | - | - | - | |
| pummel | 3 | 1 | 22 | 2 | - | - | |
| throws | - | - | 30-40 | 8 / 7 / 6 / 5 | 60/50, 60/60, 40/80, 50/40 | 45 / 135 / 90 / 80 | dthrow → tech chase |
| nspecial (needles) | 10 release | projectile × stored | 34 | 2 each (max 6) | 0/30 | 361 | |
| sspecial (chain) | 15 | 30 steerable | 60 | 1 per 4 f + 4 | 0/0 then 30/60 | 361 | tethers the ledge |
| uspecial (vanish) | 4 | 8 | 18 invisible + 20 | 12 | 40/60 | 80 | reappears 140 away |
| dspecial (smoke step) | 1 | 4 at the start point | 30 | 6 | 30/40 | 45 | intangible 1-10 |

## F10 Ogre (powerhouse, weight 109)
| Move | St | Act | Tot | Dmg | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab1 | 5 | 3 | 30 | 7 | 30/60 | 40 | single jab |
| ftilt | 9 | 4 | 36 | 13 | 30/100 | 361 | |
| utilt | 25 | 10 | 70 | 24 | 30/110 | 90 | a slow giant stomp |
| dtilt | 9 | 3 | 36 | 14 | 30/80 | 45 | |
| dash attack | 7 | 8 | 44 | 14 | 40/60 | 45 | shoulder |
| fsmash | 19 | 4 | 60 | 24 | 30/105 | 361 | |
| usmash | 22 | 10 | 64 | 22 | 30/100 | 90 | |
| dsmash | 6 / 18 | 3 / 3 | 58 | 14 / 18 | 30/90 | 30 | both sides |
| nair | 6 / 16 | 3 / 4 | 46 | 9 / 12 | 10/100 | 361 | 2 kicks; LL 20 / 10 |
| fair | 13 | 3 | 48 | 19 | 20/100 | 361 | LL 25 / 12 |
| bair | 8 | 4 | 38 | 16 | 20/100 | 361 | LL 25 / 12 |
| uair | 8 | 6 | 42 | 15 | 30/110 | 90 | LL 20 / 10 |
| dair | 16 | 4 | 52 | 17 | 20/100 | 270 (spike, not cancellable) | LL 25 / 12 |
| grab / dash grab | 9 / 13 | 2 / 2 | 34 / 48 | - | - | - | |
| pummel | 8 | 1 | 30 | 4 | - | - | |
| throws | - | - | 40-56 | 10 / 12 / 12 / 7 | 70/80 | 45 / 135 / 90 / 80 | |
| nspecial (crushing punch) | 60 | 3 | 100 | 30 (36 reversed) | 40/90 | 361 | |
| sspecial (choke dash) | 16 | 20 | 60 | 12 | 60/40 | slam | command grab |
| uspecial (dark climb) | 13 | 20 | then helpless | 2 per 4 f + 6 | 0/0 then 40/60 | 80 | grabs on contact |
| dspecial (stomp kick) | 16 | 14 | 62 | 14 | 30/80 | 40 ground / 300 air | air: spike dive |

## F11 Slick (low traction, weight 100)
| Move | St | Act | Tot | Dmg | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab1 / jab2 | 3 / 3 | 2 / 2 | 18 / 20 | 3 / 4 | 10/50 | 361 | |
| ftilt | 5 | 4 | 28 | 9 | 20/100 | 361 | angled |
| utilt | 6 | 6 | 30 | 9 | 30/110 | 90 | |
| dtilt | 5 | 3 | 24 | 10 | 30/70 | 270 low (puts grounded foes in a knockdown) | |
| dash attack | 6 | 8 | 40 | 9 | 30/60 | 45 | |
| fsmash | 12 | 4 | 42 | 15 | 25/115 | 361 | |
| usmash | 9 | 5 | 42 | 14 | 30/120 | 90 | |
| dsmash | 5 | 3+3 | 44 | 14 / 10 | 25/90 | 20 | |
| nair | 3 | 4 strong + 22 weak | 44 | 15 / 9 | 10/100 | 361 | LL 15 / 7 |
| fair | 8 | 4 | 32 | 14 | 20/100 | 361 | LL 15 / 7 |
| bair | 6 | 4 | 32 | 13 | 20/100 | 361 | LL 15 / 7 |
| uair | 5 | 5 | 32 | 12 | 25/120 | 90 | LL 15 / 7 |
| dair | 10 | 3 | 38 | 10 | 20/80 | 280 (meteor at the heel, sweet frames 10-11) | LL 20 / 10 |
| grab / dash grab | 7 / 11 | 2 / 2 | 30 / 40 | - | - | - | |
| pummel | 4 | 1 | 24 | 3 | - | - | |
| throws | - | - | 30-40 | 8 / 10 / 7 / 6 | 60/70 | 45 / 135 / 90 / 75 | |
| nspecial (spark ball) | 18 | projectile | 52 | 6 | 20/50 | 361 | slow, bounces once |
| sspecial (missile) | 20 + charge to 60 | travel | 60-80 | 7-17 by charge, misfire 25 | 40/60, misfire 60/80 | 361 | misfire 1/8 |
| uspecial (super jump punch) | 9 | 1 sweet + 20 sour | then helpless | 25 sweet / 1 sour | 50/90 sweet | 80 | fire effect on the sweet spot |
| dspecial (spin) | 8 | 40 multi | 60 | 1 per 4 f + 5 | 30/60 | 361 | mash B to rise |

## F12 Lancer (staff, weight 95). Base (inner) / tip (outer) values
| Move | St | Act | Tot | Dmg base / tip | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab1 / jab2 | 4 / 4 | 3 / 3 | 20 / 24 | 6 / 4 | 0/50 | 361 | |
| ftilt | 7 | 4 | 34 | 13 / 9 | 20/90 | 361 | |
| utilt | 6 | 8 | 36 | 12 / 9 | 50/80 | 90 | |
| dtilt | 7 | 3 | 28 | 11 / 8 | 30/50 | 30 | |
| dash attack | 10 | 6 | 46 | 13 / 9 | 50/50 | 50 | |
| fsmash | 13 | 4 | 52 | 22 / 14 | 30/90 | 361 | |
| usmash | 12 | 6 | 50 | 18 / 13 | 30/90 | 90 | |
| dsmash | 6 / 14 / 22 / 30 | 3 each | 60 | 5 × 3 + 12 / 9 | 0/0 then 30/80 | 30 | spinning both ends twice |
| nair | 6 / 15 | 2 / 6 | 42 | 9 / 7, then 14 / 10 | 0/100 | 361 | LL 15 / 7 |
| fair | 5 | 4 | 30 | 14 / 10 | 0/90 | 361 | LL 10 / 5 |
| bair | 6 | 4 | 32 | 14 / 10 | 0/90 | 361 | LL 15 / 7 |
| uair | 5 | 6 | 32 | 14 / 10 | 30/80 | 90 | LL 15 / 7 |
| dair | 8 | 4 | 40 | 15 / 11 | 20/80 | 270 at the base (meteor) | LL 30 / 15 |
| grab / dash grab | 7 / 11 | 2 / 2 | 32 / 42 | - | - | - | |
| pummel | 7 | 1 | 28 | 3 | - | - | |
| throws | - | - | 32-44 | 5 / 6 / 6 / 7 | 60/60 | 45 / 135 / 90 / 80 | |
| nspecial (charge strike) | 20 + charge to 90 | 4 | 60 | 8-36 by charge | 40/90 | 361 | |
| sspecial (staff combo) | 6 per hit | 4 hits | 4 × ~20 | 3 / 4 / 5 / 7 | 0/0 then 50/80 last | by the stick | more launchers than Blade |
| uspecial (pole vault) | 8 | 10 | then helpless | 9 (the planted end) | 40/70 | 80 | follows the stick ±20° |
| dspecial (counter) | 7 window to 22 | - | 50 | ×1.5 (min 8) | 60/90 | 45 | |

## F13 Golem (super heavy, weight 114)
| Move | St | Act | Tot | Dmg | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab1 / jab2 | 5 / 5 | 3 / 3 | 26 / 28 | 5 / 6 | 20/60 | 361 | |
| ftilt | 8 | 4 | 34 | 13 | 25/100 | 361 | |
| utilt | 8 | 6 | 40 | 12 | 40/100 | 90 | |
| dtilt | 7 | 4 | 32 | 12 | 40/60 | 80 | pops up |
| dash attack | 8 | 10 | 48 | 13 | 40/60 | 45 | |
| fsmash | 18 | 4 | 58 | 22 | 30/100 | 361 | |
| usmash | 16 | 6 | 56 | 20 | 30/100 | 90 | |
| dsmash | 9 | 4 | 52 | 18 | 30/80 | 30 | |
| nair | 7 | 12 | 48 | 13 | 20/90 | 361 | LL 22 / 11 |
| fair | 22 | 4 | 60 | 18 (meteor at the fists) | 20/90 | 270 / 361 | LL 30 / 15 |
| bair | 7 | 8 | 40 | 14 | 20/100 | 361 | LL 20 / 10 |
| uair | 10 | 8 | 42 | 15 | 30/100 | 90 | LL 22 / 11 |
| dair | 16 | 6 | 56 | 16 | 20/90 | 270 (meteor) | LL 30 / 15 |
| grab / dash grab | 9 / 13 | 2 / 2 | 34 / 48 | - | - | - | |
| pummel | 8 | 1 | 30 | 4 | - | - | |
| throws | - | - | 40-56 | cargo 10 / bthrow 12 / uthrow 10 / dthrow 7 | 70/70 | 45 / 135 / 90 / 80 | cargo: 4 directions |
| nspecial (wind-up punch) | 10 + charge to 110 (stored) | 4 | 60 | 10-28 by charge | 40/100 | 361 | |
| sspecial (head slam) | 14 | 6 | 50 | 10 | 40/40 | bury / 270 air | |
| uspecial (spinning arms) | 8 | 40 multi | then helpless | 2 per 5 f + 4 | 20/60 | 45 | horizontal travel 160 |
| dspecial (ground slap) | 10 | 4 per slap | per slap 20 | 6 each | 30/40 | 90 | mash B to repeat |

## F14 Mimic (copy ability, weight 70)
| Move | St | Act | Tot | Dmg | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab1 / jab2 | 3 / 3 | 2 / 2 | 18 / 18 | 3 / 3 | 10/50 | 361 | |
| rapid jab | 3 | 1 per 3 f | - | 1 each | 5/30 | 361 | |
| ftilt | 5 | 4 | 28 | 9 | 20/90 | 361 | angled |
| utilt | 4 | 5 | 26 | 8 | 30/100 | 90 | |
| dtilt | 4 | 3 | 22 | 7 | 20/60 | 30 | |
| dash attack | 6 | 20 multi | 48 | 1 per 3 f + 4 | 0/0 then 40/40 | 45 | |
| fsmash | 15 | 4 | 46 | 15 | 25/110 | 361 | |
| usmash | 12 | 6 | 46 | 15 | 30/110 | 90 | |
| dsmash | 6 | 12 | 46 | 12 | 30/80 | 30 | |
| nair | 6 | 20 | 44 | 10 | 10/90 | 361 | LL 15 / 7 |
| fair | 8 | 3 hits | 46 | 3 + 3 + 5 | 0/0 then 30/80 | 361 | LL 18 / 9 |
| bair | 6 | 6 | 34 | 12 | 10/100 | 361 | LL 15 / 7 |
| uair | 6 | 6 | 30 | 10 | 25/110 | 90 | LL 15 / 7 |
| dair | 10 | 6 hits | 46 | 2 × 6 | 0/0 then 10/80 | 270 | LL 22 / 11 |
| grab / dash grab | 7 / 11 | 2 / 2 | 30 / 40 | - | - | - | short reach |
| pummel | 5 | 1 | 24 | 3 | - | - | |
| throws | - | - | 30-60 | 8 / 9 / 10 / 1 × 10 | 60/70 | 45 / 135 / 90 / 80 | uthrow: jump and slam |
| nspecial (inhale) | 8 | 20 | 50 | 0 (or copied move) | - | - | swallow: copy |
| sspecial (hammer) | 16 | 4 | 56 | 18 ground / 12 air | 30/100 | 361 | |
| uspecial (final cutter) | 10 | rise + fall | then helpless | 6 + 4 + 4 + projectile 4 | 40/60 | 80 / 270 | |
| dspecial (stone) | 6 | while falling | 30 + release 20 | 14 | 40/80 | 361 | super armor up to 25 dmg |

## F15 Echo (secret clone of Stick, weight 100)
Same as F1 except:
- fsmash 18 dmg (kbg 135)
- usmash 16 (kbg 150)
- fair 16 (no meteor)
- bair 14 (kbg 110)
- nspecial: a bouncing pill (projectile, 5 dmg, bounces 3 times)
- uspecial: rises 70% of Stick's
- air speed 0.9× Stick's

## F16 Glitch (secret, weight 60). Snap poses, no interpolation
| Move | St | Act | Tot | Dmg | BKB/KBG | Ang | Notes |
|---|---|---|---|---|---|---|---|
| jab (rapid) | 3 | 1 per 3 f | - | 1 each | 5/30 | 361 | |
| ftilt | 8 | 6 | 34 | 12 | 20/100 | 361 | |
| utilt | 6 | 6 | 30 | 10 | 30/110 | 90 | |
| dtilt | 6 | 3 | 24 | 10 | 30/70 | 30 | |
| dash attack | 6 | 10 | 40 | 9 | 30/60 | 45 | |
| fsmash | 12 | 4 | 48 | 18 | 25/110 | 361 | |
| usmash | 14 | 4 | 48 | 17 | 30/110 | 90 | |
| dsmash | 10 | 4 | 48 | 16 | 30/80 | 30 | |
| nair | 6 | 3 hits | 42 | 4 + 4 + 6 | 0/0 then 20/90 | 361 | LL 20, no L-cancel |
| fair | 12 | 6 | 50 | 15 | 20/100 | 361 | LL 25 / 12 |
| bair | 8 | 12 multi | 46 | 2 × 4 + 4 | 0/0 then 20/90 | 361 | LL 20, no L-cancel |
| uair | 8 | 20 (wind) | 50 | 0 (pushes up) | - | 90 | LL 20, no L-cancel |
| dair | 12 | 20 | 60 | 14 (meteor at the start) | 20/80 | 270 | LL 30 / 15 |
| grab / dash grab | 7 / 11 | 2 / 2 | 30 / 40 | - | - | - | |
| pummel | 5 | 1 | 26 | 3 | - | - | |
| throws | - | - | 30-40 | 8 / 9 / 8 / 6 | 60/70 | 45 / 135 / 90 / 80 | |
| nspecial (chef) | 12 | projectiles | 36 | 3 each | 10/40 | 361 | |
| sspecial (judgement) | 18 | 3 | 50 | 1-9: 2 / 4 / 6 / 8 / 10 / 12 / 14 / 16 / 32 | by number | by number | 1 self-hits; 5 electric; 6 fire; 7 heal 4%; 8 sleep; 9 KO |
| uspecial (trampoline) | 6 | rise | 50, not helpless | 0 | - | - | can act after |
| dspecial (bucket) | 2 | while held | - | release 3 × absorbed | 40/100 | 361 | absorbs 3 projectiles |
