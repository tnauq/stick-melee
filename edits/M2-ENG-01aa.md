ITEM: M2-ENG-01aa
CHANGELOG:
- moved BIND_ACTIONS, BIND_SETS, BIND_SET_NAMES, PAD_BIND_ACTIONS to src/data/input.js
- TODO: M2-ENG-01aa: the binding lists join src/data/input.js
- Deviation: none
FILE: src/data/input.js
<<<<<<< SEARCH
  modern: { name: 'A/B swap', attack: [0], special: [1], jump: [2, 3], grab: [5] },   // most modern pads: right face button = special
};
=======
  modern: { name: 'A/B swap', attack: [0], special: [1], jump: [2, 3], grab: [5] },   // most modern pads: right face button = special
};
export const BIND_ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'shield', 'lightShield', 'grab', 'cUp', 'cLeft', 'cRight', 'cDown', 'mod'];
export const BIND_SETS = ['1p', '2p0', '2p1', 'pad'], BIND_SET_NAMES = { '1p': '1P keyboard', '2p0': 'P1 (2P)', '2p1': 'P2 (2P)', pad: 'Pad' };
export const PAD_BIND_ACTIONS = ['attack', 'special', 'jump', 'grab'];   // M1-INP-02c: pad actions a player can rebind (standard-mapping button indices)
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { BIND_ACTIONS, BIND_SETS, BIND_SET_NAMES, PAD_BIND_ACTIONS } from './src/data/input.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const BIND_ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'shield', 'lightShield', 'grab', 'cUp', 'cLeft', 'cRight', 'cDown', 'mod'];
=======
// M2-ENG-01aa: BIND_ACTIONS lives in src/data/input.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const BIND_SETS = ['1p', '2p0', '2p1', 'pad'], BIND_SET_NAMES = { '1p': '1P keyboard', '2p0': 'P1 (2P)', '2p1': 'P2 (2P)', pad: 'Pad' }; let bindSet = '1p', bindCapture = null, controlsOpen = false;
=======
let bindSet = '1p', bindCapture = null, controlsOpen = false;   // M2-ENG-01aa: BIND_SETS and BIND_SET_NAMES live in src/data/input.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const PAD_BIND_ACTIONS = ['attack', 'special', 'jump', 'grab'];   // M1-INP-02c: pad actions a player can rebind (standard-mapping button indices)
=======
// M2-ENG-01aa: PAD_BIND_ACTIONS lives in src/data/input.js
>>>>>>> REPLACE
