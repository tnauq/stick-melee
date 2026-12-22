ITEM: M2-ENG-01ah
CHANGELOG:
- Moved TOUCH_BUFFER and GAME_KEYS into src/data/input.js and imported them; stubbed the original declarations.
- TODO: M2-ENG-01ah: TOUCH_BUFFER and GAME_KEYS join src/data/input.js (golden 1a16b44ab3de9922)
- Deviation: none
FILE: src/data/input.js
<<<<<<< SEARCH
export const PAD_BIND_ACTIONS = ['attack', 'special', 'jump', 'grab'];   // M1-INP-02c: pad actions a player can rebind (standard-mapping button indices)
=======
export const PAD_BIND_ACTIONS = ['attack', 'special', 'jump', 'grab'];   // M1-INP-02c: pad actions a player can rebind (standard-mapping button indices)
export const TOUCH_BUFFER = 3;
export const GAME_KEYS = new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','KeyJ','KeyZ','KeyK','KeyX','KeyL','ShiftLeft','ShiftRight','Numpad0','Numpad1','Numpad2','Numpad3','Comma','Period','Slash','Semicolon','AltLeft','AltRight']);
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { TOUCH_BUFFER, GAME_KEYS } from './src/data/input.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const TOUCH_BUFFER = 3;
=======
// M2-ENG-01ah: TOUCH_BUFFER lives in src/data/input.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const GAME_KEYS = new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','KeyJ','KeyZ','KeyK','KeyX','KeyL','ShiftLeft','ShiftRight','Numpad0','Numpad1','Numpad2','Numpad3','Comma','Period','Slash','Semicolon','AltLeft','AltRight']);
=======
// M2-ENG-01ah: GAME_KEYS lives in src/data/input.js
>>>>>>> REPLACE
