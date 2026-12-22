ITEM: M2-ENG-01ad
CHANGELOG:
- Moved WORLD_W, WORLD_H, BLAST_TOP and base physics constants to src/data/const.js
- TODO: M2-ENG-01ad: TODO line passes
- Deviation: none
FILE: src/data/const.js
<<<<<<< SEARCH
export const CLANK_RANGE = 9;   // M1-ATK-09: Melee priority range (damage difference)
=======
export const CLANK_RANGE = 9;   // M1-ATK-09: Melee priority range (damage difference)
export const WORLD_W = 1600;
export const WORLD_H = 900;
export const BLAST_TOP = -120;
export const gravity = 0.72;
export const maxFall = 14.5;
export const fastFall = 18.0;
export const groundFriction = 0.78;
export const airFriction = 0.98;
export const walkSpeed = 5.2;
export const dashSpeed = 8.8;
export const fullJump = -17.2;
export const shortHop = -11.8;
export const doubleJump = -15.0;
export const airMax = 5.0;
export const airAccel = 0.6;
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { WORLD_W, WORLD_H, BLAST_TOP, gravity, maxFall, fastFall, groundFriction, airFriction, walkSpeed, dashSpeed, fullJump, shortHop, doubleJump, airMax, airAccel } from './src/data/const.js';
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
const WORLD_W = 1600;
const WORLD_H = 900;
const BLAST_TOP = -120;
const gravity = 0.72;
const maxFall = 14.5;
const fastFall = 18.0;
const groundFriction = 0.78;
=======
// M2-ENG-01ad: WORLD_W, WORLD_H, BLAST_TOP, gravity, maxFall, fastFall and groundFriction live in src/data/const.js
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
const airFriction = 0.98;
const walkSpeed = 5.2;
const dashSpeed = 8.8;
const fullJump = -17.2;
const shortHop = -11.8;
const doubleJump = -15.0;
const airMax = 5.0;
const airAccel = 0.6;
=======
// M2-ENG-01ad: airFriction, walkSpeed, dashSpeed, fullJump, shortHop, doubleJump, airMax and airAccel live in src/data/const.js
>>>>>>> REPLACE
