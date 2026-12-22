ITEM: M2-ENG-01ag
CHANGELOG:
- START_STOCKS and TIME_LIMIT moved to src/data/const.js
- import added; local const declarations replaced by comments
- TODO: M2-ENG-01ag: golden c21057f68849d2f5; 01ad's names stay in const.js
- Deviation: none
FILE: src/data/const.js
<<<<<<< SEARCH
export const airAccel = 0.6;
=======
export const airAccel = 0.6;
export const START_STOCKS = 4;
export const TIME_LIMIT = 8 * 60 * 60;
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { START_STOCKS, TIME_LIMIT } from './src/data/const.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const START_STOCKS = 4;
=======
// M2-ENG-01ag: START_STOCKS lives in src/data/const.js
>>>>>>> REPLACE
<<<<<<< SEARCH
const TIME_LIMIT = 8 * 60 * 60;
=======
// M2-ENG-01ag: TIME_LIMIT lives in src/data/const.js
>>>>>>> REPLACE
