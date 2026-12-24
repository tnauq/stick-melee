# The release pass of 1.0.0 (ROADMAP M4-QA-01)

Done on 2026-12-24 in the owner session, on the commit that became 1.0.0. Everything here can be run again; the commands stand beside it.

| What was asked | How | Result |
|---|---|---|
| Every mode completed with a scripted run | `node tests/sim.js`: Classic with its boss and the endings (sections 457, 458), Adventure and Adventure+ (460), the boss in the forest (488), Target Test (437) with a proof for all 34 courses (`node tools/target-clear.js`), Home-Run Contest (435), Multi-Man (436), events (440), special matches (439), fourteen lessons (498), tournaments (452) and sets of games (511), training | 1348 checks, none failed |
| Every fighter against every fighter for a minute, items and hazards on, no crash | `node tests/slow.js cross --all`: all 595 pairs, a fighter against himself among them, at level 9 | 21420 matches, every pair on every stage: no crash, every number stays one (without `--all`: 3570 matches, six stages for each pair, six minutes) |
| Every stage | `node tests/slow.js soak`: three minutes with many items for each fighter, the stages in turn; `node tests/slow.js cross --all` meets every stage 595 times | no crash, every number stays one |
| Every menu at every screen size | `node tools/browser-check.js`: seven windows from 667 x 375 to 1366 x 625, the touch controls at six, menus at 150 %, arrow keys and Enter on every screen, words for screen readers on every button | nothing cut off, covered or out of reach |
| Save, export, import | `node tests/sim.js` (sections 250, 255, 260, 321, 500) | passed |
| Twenty random matches replay identically | `node tests/slow.js replays`: two to four fighters out of a hat, one of them pressing anything; recorded, written into a file, read back, played again | 1537 checksums, all the same |
| Thirty minutes online between two games | `node tests/slow.js online`: 60 ms one way, up to 25 more or less, 3 of 100 packets lost, items and hazards on | 900 checksums, all the same; the match went back and was played again 23788 times, at most six updates |
| Somebody who taps whatever he sees | `node tools/curious.js` (since 1.0.1): random taps in a real page, first of all on what has been tapped least, matches cut short, with four different save files | found four things that broke in 1.0.0 (below); 1.0.1: 0 faults in 40,000 taps |
| The zip for itch.io | unpacked, on a plain static server, in a frame like theirs | no file missing, no error; a match with its music |
| Two and three real pages online | `node tools/browser-check.js`: a match, a slow line, silence, invitations by hand, a set of games, a match that is set right, somebody who watches | passed |
| The same match in every browser | `.github/workflows/same-match.yml` after every push: Node, Chromium, Firefox, WebKit | the same to the last digit |
| The numbers of the roster | `node tests/slow.js table ko robin chains` | everybody wins between 28 and 74 % of 198 matches; a strong attack forward takes a stock at 93 % in the middle, never under 50 or over 160; no throw leads into the next for ever |
| Speed | `node tools/perf.js` (GDD.md, "How fast it is") | within the budget on all 36 stages |
| A broken commit never reaches the players | the guard's own steps on a scratch copy whose newest commit had emptied a module | the check stopped it after 6 seconds, the newest good version came back with a commit of its own after 7 minutes |

**What 1.0.0 had missed, repaired in 1.0.1 on the same day:** the unlocks page broke once a stage had been won or everything was open; a tournament with double elimination and a number of entrants that is no power of two broke at its draw; training broke at the first hit by a hazard; the second page of the help broke in the Home-Run Contest; on windows less than 520 px high the style sheet hid every explaining line. The checks above had opened every screen, but with a fresh save and eight entrants, and had looked for what is cut off, not for what is missing. Section 519 opens every screen with six kinds of save and plays tournaments of thirteen sizes; `tools/curious.js` taps on.

Not done by anybody yet: the game on real phones with four players and many items (the list is in GDD.md, "How fast it is"), and the owner's verdict on the music (M3-AUD-07).
