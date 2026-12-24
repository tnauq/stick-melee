# The release pass of 1.0.0 (ROADMAP M4-QA-01)

Done on 2026-12-24 in the owner session, on the commit that became 1.0.0. Everything here can be run again; the commands stand beside it.

| What was asked | How | Result |
|---|---|---|
| Every mode completed with a scripted run | `node tests/sim.js`: Classic (section 457), Adventure and Adventure+ (460), both bosses, Target Test with a proof for all 34 courses (437, `node tools/target-clear.js`), Home-Run Contest, Multi-Man, thirty events, fourteen lessons (498), tournaments, sets of games (512), training | 1348 checks, none failed |
| Every fighter against every fighter for a minute, items and hazards on, no crash | `node tests/slow.js cross`: 629 pairs, a fighter against himself among them, on six stages each: 3774 matches at level 9 | CROSS |
| Every stage | `node tests/slow.js soak`: three minutes with many items for each fighter, the stages in turn; `node tests/slow.js cross` meets every stage about a hundred times | no crash, every number stays one |
| Every menu at every screen size | `node tools/browser-check.js`: seven windows from 667 x 375 to 1366 x 768, the touch controls at six, menus at 150 %, arrow keys and Enter on every screen, words for screen readers on every button | nothing cut off, covered or out of reach |
| Save, export, import | `node tests/sim.js` (sections 200 to 247, 500) and the browser check | passed |
| Twenty random matches replay identically | `node tests/slow.js replays`: two to four fighters out of a hat, one of them pressing anything; recorded, written into a file, read back, played again | 1537 checksums, all the same |
| Thirty minutes online between two games | `node tests/slow.js online`: 60 ms one way, up to 25 more or less, 3 of 100 packets lost, items and hazards on | ONLINE |
| Two and three real pages online | `node tools/browser-check.js`: a match, a slow line, silence, invitations by hand, a set of games, a match that is set right, somebody who watches | passed |
| The same match in every browser | `.github/workflows/same-match.yml` after every push: Node, Chromium, Firefox, WebKit | the same to the last digit |
| The numbers of the roster | `node tests/slow.js table ko robin chains` | ROSTER |
| Speed | `node tools/perf.js` (GDD.md, "How fast it is") | within the budget on all 36 stages |
| A broken commit never reaches the players | the guard's own steps on a scratch copy whose newest commit had emptied a module | GUARD |

Not done by anybody yet: the game on real phones with four players and many items (the list is in GDD.md, "How fast it is"), and the owner's verdict on the music (M3-AUD-07).
