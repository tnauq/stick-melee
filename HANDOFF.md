# Handoff: owner sessions of 2026-12-22 to 2026-12-24 (Claude, by hand, next to the automation)

For whoever continues, a person or a session. CHANGELOG.md has the details of every step ([MANUAL] entries), ROADMAP.md the status of every item, GDD.md how each part works. Everything under Done is on main; nothing is claimed or half done there. 1.0 is done; M5 has begun (owner decision 49).

## Done
- **Fighters:** Volt, Blade, Puff, Ogre, Slick, Lancer, Golem, Hook, Mimic, Twins (two bodies, one player: `mains` against `players`, DEV_RULES "Fighter kits") and Shade (these seven are won in Adventure) are new; with them the planned roster of 16 is complete; seventeen more came on 2026-12-24 (owner decision 47; Boing, Rook, Mop, Snowball, Doodle, Hive, Rikishi, Hose, Gust, Dyno, Brolly, Burrow, Strings, Ribbon, Flambé, Orbit, Magnus: written in the notation of `src/fighters/workshop.js`, companions in `src/sim/crew*.js`, everything else about them in `src/data/cast.js`), so there are 34; Stick, Brick and Zip have complete kits; six outfits each. The roster may grow now, before the module split is through (owner decision 40).
- **Items:** 34 kinds and four creatures, off by default; CPUs use them. The last fifteen are the first part of owner decision 47 (34 fighters, 36 stages, 34 items for 1.0; every draft and the reasons: `docs/concepts-1.0.md`).
- **Matches for 2 to 4**, teams, friendly fire, taking a team mate's stock.
- **Set up** on the title: character select, stage select, rule sets (stock, time, stamina, handicap, five presets, five of your own), special matches (Giant, Tiny, Invisible, Super sudden death, Slow motion, Lightning, Fixed camera, Single button).
- **Results screen** with places, statistics and victory poses.
- **Solo** on the title: Target Test (a course per fighter), Home-Run Contest, Multi-Man (7 variants), 30 events; records per fighter.
- **36 stages:** the 13 of before, and 23 living ones (owner decision 47): ground that moves, tips, tilts, breaks, floods, and hazards with a sign before each; one engine (`src/sim/living.js`), data in `src/data/living.js`, scenes in `src/render/scenes-a.js` to `-e.js`, each with recorded music of its own. Nine stages are won in Adventure, one in Adventure+.
- **Secret boss:** behind Glitch in Adventure+ Shroom waits in the Secret Forest: three fights in one (`src/modes/wood.js`); he and the stage are the prize.
- **Start screen:** the name over the whole cast in a brawl; any key, tap or button goes on.
- **Main menu** with settings, records and credits; FIGHT! starts the match beside it in one tap.
- **Replays:** every match is recorded; watch, wind, keep, name and share them. They play the same in every browser (M4-DET-04).
- **Tournaments:** 3 to 32 people and CPUs, single or double elimination, CPU matches watched or skipped.
- **Classic:** eleven stages and a boss (CPU, a floating mechanical head with a cutscene and a stage of his own), five difficulties, saved between the stages, an ending per fighter (Solo > Classic).
- **Adventure and Adventure+:** a map of fights that opens fighters, stages and hats, then the same map harder, where the two secret fighters hide (Solo > Adventure). New fighters and stages are to be won there (owner decision 42).
- **All-Star** (M5): everybody on one life, a camp with a fire and three hearts between the rounds; opens after Classic with ten fighters.
- **Replay links and clips** (M5): a replay in the address of the page; its last seconds as a film with sound or a GIF.
- **Simple controls** (M5): one button, and help on the way back; per player.
- **Unlocks:** three secret fighters (Echo, Glitch, Shroom) who have to be beaten, ten stages, 13 hats, and for every fighter two pieces of headgear and a trail of his own (Records > Unlocks); Settings opens everything at once.
- **Colours:** the specials of every fighter have a colour of their own; ordinary swings stay white.
- **Balance:** every pair of fighters is measured: at which percentage smashes take a stock, who wins between two CPUs, which throws lead into the next grab (GDD.md "The roster in numbers", `node tools/balance.js`). Between CPUs everybody wins between 28 and 74 % of the matches; Hook, Glitch, Golem, Mimic and Shade are the weakest, Zip, Volt and Brick the strongest.
- **Online:** two to four players, for themselves or in teams, straight from device to device (a CPU takes over for whoever is gone), with a list of open games, private codes, links and invitations by hand; no server of ours, no fees (owner decision 46; GDD.md "Online" and "Finding each other"). `src/net/` holds all of it. Tried over the real internet on 2026-12-24 with two of GitHub's machines (Actions, online-check, Run workflow: `tools/online-check.js`): it shows whether the free relays in `src/data/relays.js` still work; one that has gone is replaced there.
- **Watching:** up to six may look on with the code of a private game, a second behind, with everything a replay can do. The waiting screen shows the link as a QR code too.
- **Speed:** `node tools/perf.js` measures every stage, the going back of an online match and the first visit on a slowed-down machine (GDD.md "How fast it is"); trying real phones is still open.
- **Sets of games:** best of 3 or 5 with stages struck by turns: on one device, in tournaments, online. **Online** a match that drifts apart is set right by the host instead of being stopped, and sounds of a wrong guess are cut off.
- **The same match everywhere:** `.github/workflows/same-match.yml` plays three matches in Node, Chromium, Firefox and WebKit after every push that touches the game; all four agree. (`check/same-1` is a leftover branch of the first try and can be deleted.)
- **How to play:** fourteen lessons (Main menu, Learn); GDD.md "How to play".
- **Training:** the partner repeats what he was shown (three takes of up to ten seconds, U or "Show him"); GDD.md "A partner who repeats".
- **Name tags:** up to ten names with a fighter, controls and numbers of their own (Set up, under each player).
- **Around the fight:** star KOs and screen KOs, a sign before every hazard, a photo mode and help in the pause menu, a page per fighter (Records, Fighters), credits to shoot at.
- **For everybody:** dark blood, strong outlines, menus up to 150 %, words for screen readers on every button.
- **When something breaks:** the menu comes back and a report can be kept on the device (Settings, App and saves, Crash reports); nothing is sent anywhere. PRIVACY.md says so, in the game too.
- **For building fighters:** `?debug` in the address and P open an editor for poses and hitboxes.
- **An app:** the game can be installed on phones and computers, fills the screen and plays without a network.
- **Music:** a track of its own, with drums, for every stage, training, the results and the solo modes. Every stage, the menus, training, the results and the solo modes have a recorded one in a style of their own (`tools/music`, `src/audio/disc.js`; the list is in GDD.md under "Recorded music"); the match leads them. A model that listens has heard them all; the owner lets them pass for now (owner decision 48). All of it can be heard in the game: Settings, Sound, "Hear the music".
- **Sounds:** a voice per fighter, and blades, fists, electricity and kicks hit differently.
- **Stage builder** (M5-STG-01): Versus > Stage > My stages; a stage is a text of about 100 characters, so it travels in links, replays and online rooms without a server. `node tools/builder-pages.js` tries the table with real fingers.
- **Languages** (M5-L10N-01, -02): six; the code is English, `src/ui/words.js` exchanges the words on their way out, the files are in `app/lang/`. After every new text: `node tools/words.js check`; how it looks: `node tools/words-check.js de`.
- **Trailers:** two films of the 1.0 game (55 and 59 seconds), made from the real game with `tools/trailer` (film.js, then sound.js, then join.js; the first lines of each say how). The finished files are with the owner.
- **Announcer:** the browser's own voice names fighters, counts down and calls the winner; Keys screen > Announcer switches it off.
- **Bug fixed:** holding down + B while the countdown ended froze the game with Volt and Puff.

## Left
- **The release** (M4-REL-04, -05): 1.0.0 to 1.0.3 are out (tags and releases on GitHub); a new VERSION in `src/data/const.js` with its notes in PATCHNOTES.md makes the next one; the deploy tags it by itself and makes a GitHub release with the zip for itch.io. The upload there is the owner's: the zip is on the release page (`bash tools/package.sh` writes it too), `node tools/page-pictures.js` the pictures, `release/itch.md` has the text and every field.
- **The second look at the music** (M5-AUD-01, owner decision 48): judged against a stack of popular references ("is it similar enough?"), not with marks out of ten; the item says how. To change a piece: its score is `tools/music/songs/<stage>.js`; `node tools/music/press.js <stage>` (needs ffmpeg) writes the files; raise `v` in `src/data/discs.js`. A model that can hear is asked through the side branch `listen/tracks`: a push of `ask.json` (the questions) and the mp3 files it names starts a workflow there that sends them with the owner's key (the secret `OPENAI_API_KEY`); the answers are in the run's log, about 6 cents each. That branch is never merged.
- **Sounds for the blows** (M3-AUD-01) and calls for a KO: a kit from 2026-12-22 that the owner has not heard is on the branch `claude/owner-session-2026-12-22d`. The 16 scores there are out of date: the recordings took their place, CPU's hardstyle is one of them.
- **The code:** `index.html` is markup, styles and one call; the game is in modules under `src/` (GDD.md "Architecture" has the map, DEV_RULES "Modules" the rules). The match (`src/sim/match.js`) runs without a page: `import` it in Node and call `setLineup`, `restartMatch`, `simStep`. After moving or adding code: `node --expose-internals tools/names.js` finds a name that is used and not imported (check.sh runs it).
- **Loading:** the page that players get is index.html plus what `tools/preload.js` writes into its head at the deploy: the list of modules and `tools/rescue.js`, which starts anew when a part is lost.
- **M4-REL-01:** `sw.js` was tried in Chromium only; if a phone ever shows an old or broken page, `index.html?fresh` clears it.
- **P-01** (fast and slow test tiers): the sections run side by side now (tests/parts.js), yet the whole check still takes about 5 minutes on GitHub's machine and every implementer edit pays for it; under a minute was the goal. The slow part exists (`node tests/slow.js`: the numbers of the whole roster, and the release pass of M4-QA-01: replays, everybody against everybody, half an hour online; about an hour on two cores) but nothing runs it by itself.
- **Real phones and real networks:** nobody has yet played it with four people and many items on a phone, or online over two mobile networks. Online play has no relay of its own (owner decision 46: no fees), so some pairs of networks cannot be joined; the game says so then. Of six runs between two of GitHub's machines on 2026-12-24 five connected; in the sixth one machine sat behind a strict network (a symmetric NAT). A relay with a free allowance would close that gap, but somebody has to sign up for it: the owner's choice; it is one more entry beside `STUNS` in `src/data/relays.js` and `src/net/link.js`.
- **The words on GitHub:** the description of the repository (page of the repo, the gear beside About) still names the games it was inspired by; only the owner can change it.
- **People, not CPUs:** the balance numbers come from CPUs that play every fighter the same way. What the owner feels in his hands counts more; one line of numbers per move in `src/fighters/<key>.js` is all it takes to change it.

## Good to know
- **The automation is paused** since 2026-12-23, 23:30, with the owner's yes: the two scheduled reviewers ("Stick Melee verify reviewer", "Stick Melee spec reviewer") are switched off, not deleted, and Grok, the implementer, was paused by the owner himself. Its sixteen open items were finished by hand (CHANGELOG 2026-12-24). To take it up again: switch both reviewers on, start Grok; the reviewers' instructions are as they were. What is left for them to build is M5 in ROADMAP.md (after 1.0) and the P items; GitHub's own workflows (guard-and-deploy, state, same-match) never stopped.
- `node tools/target-clear.js` proves that every Target Test course can be cleared (`--search <fighter>` finds a new clear). It is not part of the suite on purpose: a change to movement must not turn the loop red. Run it after such a change.
- `node tools/curious.js` taps whatever it sees, in a real page, until something breaks (1.0.1; it found four faults that every other check had missed).
- `node tools/browser-check.js` walks every screen and every kind of solo mode at seven screen sizes, plays online between three pages, and compares the outfits (up to half an hour on two cores); it is not part of `check.sh`. `node tools/perf.js` wants the machine for itself.
- Records of events hang on their number: append new events, never reorder them.

## Questions for the owner
1. Numbers marked `estimate` in the GDD (items, hazards, solo modes) are guesses: the owner will go through them later.
2. New: the owner's notes for later are in GDD.md "Future scope". Adventure mode is settled and built (decision 42); more stages and secrets are open to his ideas.
