ITEM: M2-ENG-01i
CHANGELOG:
- Moved KEYMAP_1P, KEYMAPS_2P and PAD_LAYOUTS into src/data/input.js (export const)
- Added import { KEYMAP_1P, KEYMAPS_2P, PAD_LAYOUTS } from './src/data/input.js'; under the module script
- Replaced the inline definitions with comments
- TODO: M2-ENG-01i: section 339 passes (bundled, every name export const, the import line, none declared in index.html, data hash ee4e72e75d06b706, 600-update CPU match finite)
- Deviation: none

FILE: src/data/input.js
<<<<<<< SEARCH
=======
export const KEYMAP_1P = { left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], jump: ['KeyI'],
  attack: ['KeyJ'], special: ['KeyK', 'KeyX'], shield: ['KeyL', 'ShiftLeft', 'ShiftRight'], grab: ['KeyZ'], lightShield: ['Semicolon'],
  cUp: ['Numpad8'], cLeft: ['Numpad4'], cRight: ['Numpad6'], cDown: ['Numpad2'], mod: ['AltLeft'] };
export const KEYMAPS_2P = [ // P1 has jump
  { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], jump: ['KeyI'], attack: ['KeyJ'], special: ['KeyK', 'KeyX'], shield: ['KeyL', 'ShiftLeft'], grab: ['KeyZ'], mod: ['AltLeft'] },
  { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], attack: ['Numpad1', 'Comma'], special: ['Numpad2', 'Period'],
    shield: ['Numpad3', 'Slash', 'ShiftRight'], grab: ['Numpad0', 'Semicolon'], mod: ['AltRight'] }
];
export const PAD_LAYOUTS = {
  gc:     { name: 'Classic', attack: [0], special: [2], jump: [1, 3], grab: [5] },   // Melee: A attack, B (left face) special, X/Y jump
  modern: { name: 'A/B swap', attack: [0], special: [1], jump: [2, 3], grab: [5] },   // most modern pads: right face button = special
};
>>>>>>> REPLACE

FILE: index.html
<<<<<<< SEARCH
<script type="module">
import { GROUND_STANCE, AIR_LEGS } from './src/data/legs.js';
=======
<script type="module">
import { GROUND_STANCE, AIR_LEGS } from './src/data/legs.js';
import { KEYMAP_1P, KEYMAPS_2P, PAD_LAYOUTS } from './src/data/input.js';
>>>>>>> REPLACE

<<<<<<< SEARCH
const KEYMAP_1P = { left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], jump: ['KeyI'],
  attack: ['KeyJ'], special: ['KeyK', 'KeyX'], shield: ['KeyL', 'ShiftLeft', 'ShiftRight'], grab: ['KeyZ'], lightShield: ['Semicolon'],
  cUp: ['Numpad8'], cLeft: ['Numpad4'], cRight: ['Numpad6'], cDown: ['Numpad2'], mod: ['AltLeft'] };
const KEYMAPS_2P = [ // P1 has jump
  { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], jump: ['KeyI'], attack: ['KeyJ'], special: ['KeyK', 'KeyX'], shield: ['KeyL', 'ShiftLeft'], grab: ['KeyZ'], mod: ['AltLeft'] },
  { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], attack: ['Numpad1', 'Comma'], special: ['Numpad2', 'Period'],
    shield: ['Numpad3', 'Slash', 'ShiftRight'], grab: ['Numpad0', 'Semicolon'], mod: ['AltRight'] }
];
=======
// M2-ENG-01i: the keyboard maps (KEYMAP_1P, KEYMAPS_2P) live in src/data/input.js
>>>>>>> REPLACE

<<<<<<< SEARCH
const PAD_LAYOUTS = {
  gc:     { name: 'Classic', attack: [0], special: [2], jump: [1, 3], grab: [5] },   // Melee: A attack, B (left face) special, X/Y jump
  modern: { name: 'A/B swap', attack: [0], special: [1], jump: [2, 3], grab: [5] },   // most modern pads: right face button = special
};
=======
// M2-ENG-01i: PAD_LAYOUTS lives in src/data/input.js
>>>>>>> REPLACE
