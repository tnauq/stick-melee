# Handoff: owner session of 2026-12-22 (Claude, by hand, next to the automation)

Written 08:55 Central, in case the session stops at its usage limit. CHANGELOG.md has the details of every step ([MANUAL] entries); ROADMAP.md has the status of every item.

## Live on main
- Fighters: Volt, Blade and Puff are new; Stick, Brick and Zip have complete kits. Six outfits each. The roster is full at 6 (owner decision 2: no more until the module split M2-ENG-01 is through).
- 16 new items and creatures (off by default), CPUs use them.
- Matches for 3 or 4 (title button "Fighters"), teams in the engine.

## On the branch `claude/owner-session-2026-12-22`, not on main yet
Main was left alone while the 08:34 spec run was working. In this order:
1. `ee44c88` character select, stage select, rule sets and teams, results screen with victory poses. Full check green, browser check green.
2. `cfedb5f` **bug fix that is worth landing soon:** holding down + B while the countdown ends freezes the game with Volt and Puff (they are live). Full check green.
3. Solo modes: Target Test (6 courses), Home-Run Contest, Multi-Man (7 variants), Solo screen, records. Sections 411-413 and the browser check are green; the full suite had 3 failures, all three fixed afterwards but the suite not run again since.
4. Lava Temple (M2-STG-09): lava, breakable pillars, CPU escape and the 3D scene work in screenshots. **No checks written yet**, full suite not run.

### How to land it
1. Wait for a gap: about :40 to :10 of an hour, and never while a reviewer or implementer run is going (`gh run list`, `git log origin/main`).
2. `git checkout main && git pull && git merge --no-ff claude/owner-session-2026-12-22` (or cherry-pick 1 and 2 only). CHANGELOG conflicts: keep both sides.
3. `REVIEWER=1 bash tools/check.sh` must exit 0; `node tools/browser-check.js` for the screens.
4. `python3 tools/make_view.py` and commit `view/`.
5. The [READY] backlog must still say 10 in STATE.md, and every SEARCH text of the open specs must still occur once.
6. ROADMAP, set to DONE: M3-UI-01, M2-STG-11, M2-ITM-01, M3-RULE-01 to 08, M3-UI-05, M3-STAT-02, M2-COS-03 (all `ee44c88`); M3-MODE-02, 04, 05 and the solo part of M3-UI-03 and M3-UI-04 (solo commit).

## Left
- M2-STG-09 Lava Temple: write its checks (cycle is a pure function of the frame; the lava never takes a stock at 0 % and 150 %; pillars break after 30 damage and return after 1,200 updates; nothing moves with hazards off; a level 9 CPU gets back from 100 of 108 spots below the lip), GDD row, CHANGELOG.
- M2-STG-10 Floating Isles: claimed, not started. Put it back to TODO if nobody continues. The engine treats `platforms[0]` as the fixed main stage (spawns, blast zone, CPU recovery), so moving islands need that untangled first.
- Next in line, unblocked: M3-MODE-06 events, M3-MODE-07 special modes, M3-UI-11 quick play, M3-AUD-01 to 03, M3-REP-02 replays.

## Good to know
- The automation's 10 [READY] items were not touched, nor the scheduled tasks or the reviewers' instructions.
- M3-ENG-01 was started before its dependency M2-ENG-01 was closed.
- `node tools/target-clear.js` proves that every Target Test course can be cleared (`--search <fighter>` finds a new clear). It is not part of the suite on purpose, so a change to movement never turns the loop red.
- Question for the owner: may the roster grow past 6 before the module split is done?
