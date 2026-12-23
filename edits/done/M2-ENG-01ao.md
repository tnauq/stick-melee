ITEM: M2-ENG-01ao
CHANGELOG:
- Moved HUD_FACE to new src/data/hud.js and added import
- TODO: M2-ENG-01ao: HUD_FACE in src/data/hud.js golden 4f0a34c705121e65
- Deviation: none
FILE: src/data/hud.js
<<<<<<< SEARCH
=======
// HUD presentation data (M2-ENG-01ao). No imports.
export const HUD_FACE = '"Avenir Next Condensed", "Roboto Condensed", sans-serif-condensed, "Arial Narrow", "Helvetica Neue", Arial, sans-serif';
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
import { Math } from './src/sim/exact.js';
=======
import { Math } from './src/sim/exact.js';
import { HUD_FACE } from './src/data/hud.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const HUD_FACE = '"Avenir Next Condensed", "Roboto Condensed", sans-serif-condensed, "Arial Narrow", "Helvetica Neue", Arial, sans-serif';
=======
// M2-ENG-01ao: HUD_FACE lives in src/data/hud.js
>>>>>>> REPLACE
