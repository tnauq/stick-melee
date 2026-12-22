# Handoff: owner session of 2026-12-22 (Claude, by hand, next to the automation)

For whoever continues, a person or a session. CHANGELOG.md has the details of every step ([MANUAL] entries), ROADMAP.md the status of every item, GDD.md how each part works. Everything below is on main since 2026-12-22, about 15:50; the session pauses there and the automation goes on alone. Nothing is claimed or half done on main.

## Done
- **Fighters:** Volt, Blade and Puff are new; Stick, Brick and Zip have complete kits; six outfits each. The roster may grow now, before the module split is through (owner decision 40).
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
- **Unblocked and worth doing next:** M3-REP-01 to 03 (replays, plan below), then the main menu M3-UI-03 with M3-UI-02 (settings), M3-UI-11 (quick match), M3-UI-12 (transitions) and M3-UI-07 (credits), since those screens need a home; M2-ENG-04.
- **P-01** (fast and slow test tiers): the suite takes about 4 minutes in CI and every implementer edit pays for it.

## Good to know
- The automation's [READY] items were not touched, nor were the scheduled tasks or the reviewers' instructions. Pushes to main went out only between the automation's runs (about :40 to :10 of the hour).
- M3-ENG-01 was started before its dependency M2-ENG-01 was closed.
- `node tools/target-clear.js` proves that every Target Test course can be cleared (`--search <fighter>` finds a new clear). It is not part of the suite on purpose: a change to movement must not turn the loop red. Run it after such a change.
- `node tools/browser-check.js` walks every screen and every kind of solo mode at six screen sizes (about 5 minutes); it is not part of `check.sh`.
- Records of events hang on their number: append new events, never reorder them.

## Plan for the replays (M3-REP-01 to 03; thought through, no code yet)
- Record per person and update what `sampleP1Input` returns, nothing for CPUs: their dice come from the seeds `restartMatch` draws, so keep those seeds, in order (the tie rematch in `timeUp` draws new ones).
- Round the sticks to 1/80 where they are sampled, so that the live match and the replay see the same numbers. Store only changes, as bytes; the limit is 200 KB for 8 minutes and 4 people.
- Start data: mode, `lineup.slots` or the classic pair, `rules` with its handicaps, stage, countdown, and the settings the simulation reads itself: `hazards`, `items`, `cpuLevel`, `players`, `chargeToggle`, `autoLCancel`. Put the player's own settings back afterwards and never save the replay's.
- A fingerprint of the match every few seconds shows by itself when a replay comes from an older version and starts to differ; no version number to maintain.
- Seek: `snapshot()` every 600 updates, then simulate on with `PRESENT.on = false`. A replay must not count for statistics, records or the automatic handicap (`showOver`, `showSolo`).

## Questions for the owner
1. The roster may grow past 6 before the module split is done: answered, yes (owner decision 40).
2. Numbers marked `estimate` in the GDD (items, hazards, solo modes) are guesses: the owner will go through them later.
3. New: the owner's notes for later are in GDD.md "Future scope". Adventure mode, more stages and secrets need his ideas first.
