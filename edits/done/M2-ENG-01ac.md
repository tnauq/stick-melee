ITEM: M2-ENG-01ac
CHANGELOG:
- Moved surfaceY, arenaForm and arenaWarn to new src/sim/stage.js (pure helpers)
- Added import in index.html module script
- Stubbed the original lines in index.html
- TODO: M2-ENG-01ac: golden 47b625d0640aeaf9 from the game and from stage.js alone
- Deviation: none
FILE: src/sim/stage.js
<<<<<<< SEARCH
=======
import { STAGES } from '../data/stages.js';
export function arenaForm(mf) { const C = STAGES.arena.cycle, per = C.base + C.form, t = mf % per; return t < C.base ? 'base' : C.forms[Math.floor(mf / per) % C.forms.length]; }   // M2-STG-05b (exact name): the active form, a pure function of matchFrames
export function arenaWarn(mf) { const C = STAGES.arena.cycle, per = C.base + C.form, t = mf % per; return (t >= C.base - C.warn && t < C.base) || t >= per - C.warn; }   // M2-STG-05b (exact name): true in the warn updates before each change
export function surfaceY(s, x) { return s.slope ? s.y + Math.max(0, Math.min(s.w, x - s.x)) * s.slope : s.y; }   // M2-STG-08b (exact name): a surface's height at x (flat: s.y)
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { surfaceY, arenaForm, arenaWarn } from './src/sim/stage.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
function arenaForm(mf) { const C = STAGES.arena.cycle, per = C.base + C.form, t = mf % per; return t < C.base ? 'base' : C.forms[Math.floor(mf / per) % C.forms.length]; }   // M2-STG-05b (exact name): the active form, a pure function of matchFrames
function arenaWarn(mf) { const C = STAGES.arena.cycle, per = C.base + C.form, t = mf % per; return (t >= C.base - C.warn && t < C.base) || t >= per - C.warn; }   // M2-STG-05b (exact name): true in the warn updates before each change
=======
// M2-ENG-01ac: arenaForm and arenaWarn live in src/sim/stage.js
>>>>>>> REPLACE
<<<<<<< SEARCH
function surfaceY(s, x) { return s.slope ? s.y + Math.max(0, Math.min(s.w, x - s.x)) * s.slope : s.y; }   // M2-STG-08b (exact name): a surface's height at x (flat: s.y)
=======
// M2-ENG-01ac: surfaceY lives in src/sim/stage.js
>>>>>>> REPLACE
