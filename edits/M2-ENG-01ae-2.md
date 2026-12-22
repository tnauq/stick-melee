ITEM: M2-ENG-01ae
CHANGELOG:
- Moved UPPER_ARM/FOREARM and THIGH/SHIN constants to src/data/arms.js and src/data/legs.js with imports
- TODO: M2-ENG-01ae: limb lengths in modules (goldens match)
- Deviation: none
FILE: src/data/arms.js
<<<<<<< SEARCH
  dspecial:{ wind: [130, 30],  strike: [20, 0],   far: [130, 30], farStrike: [-20, 0] },
};
=======
  dspecial:{ wind: [130, 30],  strike: [20, 0],   far: [130, 30], farStrike: [-20, 0] },
};
export const UPPER_ARM = 15, FOREARM = 14;
>>>>>>> REPLACE
FILE: src/data/legs.js
<<<<<<< SEARCH
  dspecial:{ near: [60, 110], far: [50, 100], strikeNear: [5, 0], strikeFar: [-5, 0] },
};
=======
  dspecial:{ near: [60, 110], far: [50, 100], strikeNear: [5, 0], strikeFar: [-5, 0] },
};
export const THIGH = 21, SHIN = 21;
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { UPPER_ARM, FOREARM } from './src/data/arms.js';
import { THIGH, SHIN } from './src/data/legs.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const UPPER_ARM = 15, FOREARM = 14;
=======
// M2-ENG-01ae: UPPER_ARM and FOREARM live in src/data/arms.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const THIGH = 21, SHIN = 21;
=======
// M2-ENG-01ae: THIGH and SHIN live in src/data/legs.js
>>>>>>> REPLACE
