ITEM: M2-ENG-01s
CHANGELOG:
- Moved SAVE_KEYS, SETTINGS_DEFAULTS, SAVE_STATS, PROFILE_MAX to src/data/save.js with exports
- TODO: M2-ENG-01s: constants live in src/data/save.js, golden matches
- Deviation: none
FILE: src/data/save.js
<<<<<<< SEARCH
=======
export const SAVE_KEYS = { settings: 'sm.settings', save: 'sm.save', profiles: 'sm.profiles' };   // M3-SAVE-01a (exact); sm.save / sm.profiles are filled by later parts
export const SETTINGS_DEFAULTS = { p1: 'stick', p2: 'stick', level: 1, blood: true, sound: true, players: 1, stage: 'battlefield', padLayout: 'gc', music: 1, settingsVersion: 1, tapJump: true, inputDisplay: true, flashes: 'normal', shake: 100, quality: 'high' };   // M3-ART-04a: quality 'high' | 'low' | 'auto'
export const SAVE_STATS = ['played', 'wins', 'kos', 'falls', 'sds', 'dealt', 'taken', 'secs', 'lcTry', 'lcOk', 'techTry', 'techOk'];   // M3-STAT-01c M3-STAT-01d
export const PROFILE_MAX = 10;
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
import { Math } from './src/sim/exact.js';
=======
import { Math } from './src/sim/exact.js';
import { SAVE_KEYS, SETTINGS_DEFAULTS, SAVE_STATS, PROFILE_MAX } from './src/data/save.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const SAVE_KEYS = { settings: 'sm.settings', save: 'sm.save', profiles: 'sm.profiles' };   // M3-SAVE-01a (exact); sm.save / sm.profiles are filled by later parts
const SETTINGS_DEFAULTS = { p1: 'stick', p2: 'stick', level: 1, blood: true, sound: true, players: 1, stage: 'battlefield', padLayout: 'gc', music: 1, settingsVersion: 1, tapJump: true, inputDisplay: true, flashes: 'normal', shake: 100, quality: 'high' };   // M3-ART-04a: quality 'high' | 'low' | 'auto'
=======
// M2-ENG-01s: SAVE_KEYS and SETTINGS_DEFAULTS live in src/data/save.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const SAVE_STATS = ['played', 'wins', 'kos', 'falls', 'sds', 'dealt', 'taken', 'secs', 'lcTry', 'lcOk', 'techTry', 'techOk'];   // M3-STAT-01c M3-STAT-01d
=======
// M2-ENG-01s: SAVE_STATS lives in src/data/save.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const PROFILE_MAX = 10;
=======
// M2-ENG-01s: PROFILE_MAX lives in src/data/save.js
>>>>>>> REPLACE
