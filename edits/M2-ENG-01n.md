ITEM: M2-ENG-01n
CHANGELOG:
- Move FIRE_PAL / DARK_PAL, BLOOD_COLORS and FX_KINDS into src/data/fx.js (exported) and import them
- TODO: M2-ENG-01n: effect colour tables live in src/data/fx.js, data hash matches
- Deviation: none
FILE: src/data/fx.js
<<<<<<< SEARCH
=======
export const FIRE_PAL = ['#ff7a1a', '#ffd23f', '#fff4c2'], DARK_PAL = ['#6a2bb0', '#20103a', '#c9a0ff'];   // M1-HIT-04e: hit-spark colours of fire / darkness hits
export const BLOOD_COLORS = ['#8a0303', '#a40a0a', '#6d0202', '#b3120f'];
export const FX_KINDS = { clank: { dur: 12, color: '#fff', r: 26 }, ripple: { dur: 14, color: '#9cf', r: 36 }, rays: { dur: 16, color: '#fff', r: 60 }, star: { dur: 10, color: '#fff', r: 16 } };   // M3-ART-02a (exact name; sizes estimate, GDD deviations)
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { FIRE_PAL, DARK_PAL, BLOOD_COLORS, FX_KINDS } from './src/data/fx.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const FIRE_PAL = ['#ff7a1a', '#ffd23f', '#fff4c2'], DARK_PAL = ['#6a2bb0', '#20103a', '#c9a0ff'];   // M1-HIT-04e: hit-spark colours of fire / darkness hits
=======
// M2-ENG-01n: FIRE_PAL and DARK_PAL live in src/data/fx.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const BLOOD_COLORS = ['#8a0303', '#a40a0a', '#6d0202', '#b3120f'];
=======
// M2-ENG-01n: BLOOD_COLORS lives in src/data/fx.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const FX_KINDS = { clank: { dur: 12, color: '#fff', r: 26 }, ripple: { dur: 14, color: '#9cf', r: 36 }, rays: { dur: 16, color: '#fff', r: 60 }, star: { dur: 10, color: '#fff', r: 16 } };   // M3-ART-02a (exact name; sizes estimate, GDD deviations)
=======
// M2-ENG-01n: FX_KINDS lives in src/data/fx.js
>>>>>>> REPLACE
