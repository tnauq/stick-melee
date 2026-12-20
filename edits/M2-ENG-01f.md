ITEM: M2-ENG-01f
CHANGELOG:
- Moved ITEM_FREQ and ITEM_TYPES to src/data/items.js as exported constants; imported under <script type="module">; replaced in index.html with comment
- TODO: M2-ENG-01f: hash 32fb843ecfcd235a, sections 313 / 316-320 keep passing
- Deviation: none
FILE: src/data/items.js
<<<<<<< SEARCH
=======
export const ITEM_FREQ = { off: 0, verylow: 2400, low: 1500, medium: 900, high: 600, veryhigh: 300 };   // M2-ITM-00a (exact): updates between item spawns per settings.items (estimate, GDD deviations)
export const ITEM_TYPES = { capsule: { r: 9, dmg: 6, bkb: 20, kbg: 60 } };   // M2-ITM-00a (exact name): the first item type (thrown hit; estimate); M2-ITM-02..17 add the rest
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { ITEM_FREQ, ITEM_TYPES } from './src/data/items.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const ITEM_FREQ = { off: 0, verylow: 2400, low: 1500, medium: 900, high: 600, veryhigh: 300 };   // M2-ITM-00a (exact): updates between item spawns per settings.items (estimate, GDD deviations)
const ITEM_TYPES = { capsule: { r: 9, dmg: 6, bkb: 20, kbg: 60 } };   // M2-ITM-00a (exact name): the first item type (thrown hit; estimate); M2-ITM-02..17 add the rest
=======
// M2-ENG-01f: the item data (ITEM_FREQ, ITEM_TYPES) lives in src/data/items.js
>>>>>>> REPLACE
