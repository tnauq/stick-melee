ITEM: M2-ENG-01k
CHANGELOG:
- Moved the five TRAINING_ option lists (TRAINING_PCTS/SPEEDS, RECOVER, OOS, DI, TECH) into new src/data/training.js as exported constants
- Added import of the six names under the module script tag in index.html
- Replaced the original declarations in index.html with a comment
- TODO: section 341 M2-ENG-01k TODO-PASS (hash a107191c1492151b, training boots with cpuMode 'stand')
- Deviation: none
FILE: src/data/training.js
<<<<<<< SEARCH
=======
export const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];
export const TRAINING_RECOVER = ['none', 'high', 'low'];   // M1-CPU-10e: how a training CPU recovers ('none' = unchanged: a dummy does not recover)
export const TRAINING_OOS = ['none', 'grab', 'roll', 'spotdodge', 'jump'];   // M1-CPU-10c: what a shield dummy does on the first update after a shieldstun ('none' = keep shielding)
export const TRAINING_DI = ['cpu', 'none', 'in', 'out'];   // M1-CPU-10b: the training CPU's DI ('cpu' = its level's dice; in / out = full stick toward / away from the opponent)
export const TRAINING_TECH = ['cpu', 'none', 'place', 'left', 'right'];   // M1-CPU-10a: the training CPU's tech on tumble landings ('cpu' = its level's roll)
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
import { CPU_LEVELS, CPU_DD, DD_MIN, DD_COOL, CPU_ANCHORS, CPU_LEVELS10, CPU_HOG, HOG_DRIFT, CPU_DTCOMBO, DTC_LO, DTC_HI, DTC_RANGE } from './src/data/cpu.js';
=======
<script type="module">
import { TRAINING_PCTS, TRAINING_SPEEDS, TRAINING_RECOVER, TRAINING_OOS, TRAINING_DI, TRAINING_TECH } from './src/data/training.js';
import { CPU_LEVELS, CPU_DD, DD_MIN, DD_COOL, CPU_ANCHORS, CPU_LEVELS10, CPU_HOG, HOG_DRIFT, CPU_DTCOMBO, DTC_LO, DTC_HI, DTC_RANGE } from './src/data/cpu.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];
const TRAINING_RECOVER = ['none', 'high', 'low'];   // M1-CPU-10e: how a training CPU recovers ('none' = unchanged: a dummy does not recover)
const TRAINING_OOS = ['none', 'grab', 'roll', 'spotdodge', 'jump'];   // M1-CPU-10c: what a shield dummy does on the first update after a shieldstun ('none' = keep shielding)
const TRAINING_DI = ['cpu', 'none', 'in', 'out'];   // M1-CPU-10b: the training CPU's DI ('cpu' = its level's dice; in / out = full stick toward / away from the opponent)
const TRAINING_TECH = ['cpu', 'none', 'place', 'left', 'right'];   // M1-CPU-10a: the training CPU's tech on tumble landings ('cpu' = its level's roll)
=======
// M2-ENG-01k: the TRAINING_ option lists live in src/data/training.js
>>>>>>> REPLACE
