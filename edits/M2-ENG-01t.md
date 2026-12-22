ITEM: M2-ENG-01t
CHANGELOG:
- Moved MENU_ITEMS and VOL_STEPS to src/data/menus.js (export const)
- Added import in index.html, replaced originals with comments
- TODO: M2-ENG-01t:
- Deviation: none
FILE: src/data/menus.js
<<<<<<< SEARCH
=======
export const MENU_ITEMS = {
  menu: ['m-p1', 'm-players', 'm-p2', 'm-lvl', 'm-stage', 'm-hazards', 'm-items', 'm-blood', 'm-sound', 'm-music', 'm-flash', 'm-shake', 'm-pad', 'm-controls', 'm-start', 'm-training'],
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-oos', 'p-rec', 'p-menu'],
  gameOver: ['o-rematch', 'o-menu'],
  controls: ['c-set', 'c-attack', 'c-special', 'c-jump', 'c-grab', 'c-shieldT', 'c-chargeT', 'c-autoLC', 'c-paddz', 'c-save', 'c-load', 'c-quality', 'c-reset', 'c-back'],   // M1-INP-02e: the pad-bindable rows (any set) M3-A11Y-04d
};
export const VOL_STEPS = [100, 75, 50, 25, 0];   // M3-AUD-04b (exact)
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { MENU_ITEMS, VOL_STEPS } from './src/data/menus.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const MENU_ITEMS = {
  menu: ['m-p1', 'm-players', 'm-p2', 'm-lvl', 'm-stage', 'm-hazards', 'm-items', 'm-blood', 'm-sound', 'm-music', 'm-flash', 'm-shake', 'm-pad', 'm-controls', 'm-start', 'm-training'],
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-oos', 'p-rec', 'p-menu'],
  gameOver: ['o-rematch', 'o-menu'],
  controls: ['c-set', 'c-attack', 'c-special', 'c-jump', 'c-grab', 'c-shieldT', 'c-chargeT', 'c-autoLC', 'c-paddz', 'c-save', 'c-load', 'c-quality', 'c-reset', 'c-back'],   // M1-INP-02e: the pad-bindable rows (any set) M3-A11Y-04d
};
=======
// M2-ENG-01t: the menu lists (MENU_ITEMS, VOL_STEPS) live in src/data/menus.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const VOL_STEPS = [100, 75, 50, 25, 0];   // M3-AUD-04b (exact)
=======
// M2-ENG-01t: VOL_STEPS lives in src/data/menus.js
>>>>>>> REPLACE
