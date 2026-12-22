# Handoff: owner session of 2026-12-22 (Claude, by hand, next to the automation)

For whoever continues, a person or a session. CHANGELOG.md has the details of every step ([MANUAL] entries), ROADMAP.md the status of every item, GDD.md how each part works. If this file is on main, everything below is on main too; otherwise it is on the branch `claude/owner-session-2026-12-22`, see "Landing" at the end.

## Done
- **Fighters:** Volt, Blade and Puff are new; Stick, Brick and Zip have complete kits; six outfits each. The roster is full at 6 (owner decision 2: no more until the module split M2-ENG-01 is through).
- **Items:** 16 new items and creatures, off by default; CPUs use them.
- **Matches for 2 to 4**, teams, friendly fire, taking a team mate's stock.
- **Set up** on the title: character select, stage select, rule sets (stock, time, stamina, handicap, five presets, five of your own), special matches (Giant, Tiny, Invisible, Super sudden death, Slow motion, Lightning, Fixed camera, Single button).
- **Results screen** with places, statistics and victory poses.
- **Solo** on the title: Target Test (6 courses), Home-Run Contest, Multi-Man (7 variants), 15 events; records per fighter.
- **Lava Temple**, a hazard stage.
- **Music:** a track of its own, with drums, for every stage, training, the results and the solo modes.
- **Sounds:** a voice per fighter, and blades, fists, electricity and kicks hit differently.
- **Announcer:** the browser's own voice names fighters, counts down and calls the winner; Keys screen > Announcer switches it off.
- **Bug fixed:** holding down + B while the countdown ended froze the game with Volt and Puff.

## Left
- **M2-STG-10 Floating Isles:** not started, back to TODO. The engine treats `platforms[0]` as the fixed main stage (spawns, blast zone, CPU recovery); that has to be untangled before islands can move.
- **M3-MODE-06:** 15 of the 30 events are in. The others need fighters or stages that do not exist yet.
- **M3-UI-03 main menu:** only the Solo part exists. The title is still the settings form, with Set up, Solo and Training beside FIGHT!.
- **M3-UI-05:** "Save replay" on the results screen comes with M3-REP-02.
- **Unblocked and worth doing next:** M3-REP-02 (replays), M3-UI-11 (quick match), M3-UI-12 (transitions), M2-ENG-04.
- **P-01** (fast and slow test tiers): the suite takes about 4 minutes in CI and every implementer edit pays for it.

## Good to know
- The automation's [READY] items were not touched, nor were the scheduled tasks or the reviewers' instructions. Pushes to main went out only between the automation's runs (about :40 to :10 of the hour).
- M3-ENG-01 was started before its dependency M2-ENG-01 was closed.
- `node tools/target-clear.js` proves that every Target Test course can be cleared (`--search <fighter>` finds a new clear). It is not part of the suite on purpose: a change to movement must not turn the loop red. Run it after such a change.
- `node tools/browser-check.js` walks every screen and every kind of solo mode at six screen sizes (about 5 minutes); it is not part of `check.sh`.
- Records of events hang on their number: append new events, never reorder them.

## Questions for the owner
1. May the roster grow past 6 before the module split is done?
2. Numbers marked `estimate` in the GDD (items, hazards, solo modes) are guesses; do any of them feel wrong in play?

## Landing (only if this is not on main yet)
1. Wait for a gap: about :40 to :10, never while a reviewer or implementer run is going (`gh run list`, `git log origin/main`).
2. Merge the branch into main; in CHANGELOG.md keep both sides.
3. `REVIEWER=1 bash tools/check.sh` must exit 0. Then `python3 tools/make_view.py` and commit `view/`.
4. STATE.md must still show 10 [READY] items (unless the loop changed that itself), and every SEARCH text of the open specs must still occur once.
5. ROADMAP to DONE: M3-UI-01, M2-STG-09, M2-STG-11, M2-ITM-01, M3-RULE-01 to 08, M3-UI-05, M3-STAT-02, M2-COS-03, M3-MODE-02, 04, 05, 07. Partly done: M3-AUD-02, M3-MODE-03, M3-MODE-06, M3-UI-03, M3-UI-04. Back to TODO: M2-STG-10.
