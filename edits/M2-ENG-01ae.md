ITEM: M2-ENG-01ae
CHANGELOG:
- Moved UPPER_ARM/FOREARM to src/data/arms.js as export const, THIGH/SHIN to src/data/legs.js.
- Added imports in index.html module script, replaced inline consts with comments.
- TODO: M2-ENG-01ae: TODO line passes (goldens match, pose/IK/hurtbox sections pass).
- Deviation: none
<<<<<<< SEARCH
  dspecial:{ wind: [130, 30],  strike: [20, 0],   far: [130, 30], farStrike: [-20, 0] },
};
=======
  dspecial:{ wind: [130, 30],  strike: [20, 0],   far: [130, 30], farStrike: [-20, 0] },
};
export const UPPER_ARM = 15, FOREARM = 14;
>>>>>>> REPLACE

<<<<<<< SEARCH
  dspecial:{ near: [60, 110], far: [50, 100], strikeNear: [5, 0], strikeFar: [-5, 0] },
};
=======
  dspecial:{ near: [60, 110], far: [50, 100], strikeNear: [5, 0], strikeFar: [-5, 0] },
};
export const THIGH = 21, SHIN = 21;
>>>>>>> REPLACE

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
