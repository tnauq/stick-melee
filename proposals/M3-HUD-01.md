PROPOSAL: M3-HUD-01
Lane: Lucas | After: none
Why: ROADMAP M3-HUD-01: Settings: show damage numbers popping up on hits (off by default, on in training), HUD position (bottom/top), HUD size. Currently no such settings; damage is only the percent display.
Change: add settings.damageNumbers (boolean, default false), settings.hudPosition ('bottom'|'top'), settings.hudSize (number 50-150). In render or a new drawDamagePop, spawn small text particles on hit if enabled. Cycle buttons on title.
Data: estimate from common fighters; Melee has no pop numbers.
Pitfall: particles must not affect sim; only presentation. Do not change percent HUD logic.
Done when: with option on, a hit produces a visible number particle; position and size change the HUD layout in a browser-check or test measurement.
Edit sites: view/index-08.txt SETTINGS_DEFAULTS and sanitizeSettings; view/index-11.txt render or drawHudPanel; view/index-01.txt and index-12.txt for menu.
<<<<<<< ANCHOR view/index-08.txt
const SETTINGS_DEFAULTS = { p1: 'stick', p2: 'stick', level: 1, blood: true, sound: true, players: 1, stage: 'battlefield', padLayout: 'gc', music: 1, settingsVersion: 1, tapJump: true, inputDisplay: true, flashes: 'normal', shake: 100 };
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-11.txt
function drawHudPanel(x, y, w, p, side) {
>>>>>>> ANCHOR
