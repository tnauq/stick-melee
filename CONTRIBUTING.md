# Working on Stick Melee

Everything here is plain HTML and JavaScript modules: no build step, no packages, no framework. Open the folder with any static web server and play.

```
python3 -m http.server 8000      # then http://localhost:8000
node tests/sim.js                # all tests: the real game, without a browser (a few minutes)
node tests/sim.js 391 402        # only these sections
bash tools/check.sh              # what the guard runs before every deploy
node tools/browser-check.js      # layout, touch, screens in a real browser (needs Playwright and Chromium)
```

## Where things are
| | |
|---|---|
| `index.html` | the page, its styles, and the part of the game that is not in modules yet |
| `src/sim/` | the simulation: physics, hits, specials, companions, living stages. No clock, no dice of the browser, no sine of the browser: the same match comes out the same in every engine |
| `src/fighters/`, `src/data/` | fighters, stages, items, unlocks, words: data |
| `src/modes/` | Adventure, Classic, events, targets, tournaments |
| `src/render/`, `src/audio/`, `src/ui/` | how it looks, sounds, and is operated |
| `src/net/` | online: rollback, the direct line, finding each other |
| `tools/music/` | the scores and the simulated musicians; `node tools/music/press.js <stage>` records them |
| `tests/sim.js` | the tests, in numbered sections |

## Before you change something
- **[DEV_RULES.md](DEV_RULES.md)** says how: how a fighter, a stage, an item or a recording is made, what every new name has to be careful about, and why `index.html` is only ever committed with a local git.
- **[GDD.md](GDD.md)** says what the game is and which number comes from where. **[ROADMAP.md](ROADMAP.md)** has every piece of work with its state, and the owner's decisions at the top. **[HANDOFF.md](HANDOFF.md)** is the short version for somebody who starts today.
- A change comes with a test that fails without it. Numbers of the simulation that change on purpose are changed in the GDD too.
- Everything is original: no names, pictures, sounds or characters of anybody else's game.

## Who does what
Most of the work is done by AI models that take turns: one writes the plan (ROADMAP), others build, another one checks (REVIEW.md) and writes the tests. A guard on GitHub runs the checks after every push, puts the last good version back if one fails, and publishes the page. People are welcome: open an issue, or send a pull request that passes `tools/check.sh`.

## Licence
[MIT](LICENSE). What you send in is under the same licence.
