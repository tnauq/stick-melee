ITEM: M2-ENG-01m
CHANGELOG:
- Moved the CPU level tables (CPU_LEVELS .. DTC_RANGE and the CPU_LEVELS10 builder loop) into src/data/cpu.js as named exports
- Added the corresponding import under the <script type="module"> line in index.html
- Replaced the moved block in index.html with a comment pointing to the new module
- TODO: M2-ENG-01m: the CPU level tables live in src/data/cpu.js (hash b510f3da52b5f3e1)
- Deviation: none
FILE: src/data/cpu.js
<<<<<<< SEARCH
=======
export const CPU_LEVELS = [
  { name: 'Easy',   aggro: 0.5, tech: 0.15, grab: 0.04, shield: 0.5, recoverFail: 0.35, di: false },
  { name: 'Normal', aggro: 1.0, tech: 0.5,  grab: 0.15, shield: 1.0, recoverFail: 0,    di: false },
  { name: 'Hard',   aggro: 1.7, tech: 0.9,  grab: 0.3,  shield: 1.4, recoverFail: 0,    di: true },
];
export const CPU_DD = [0, 0, 0, 0, 0, 0, 0.4, 0.55, 0.7, 0.85], DD_MIN = 40, DD_COOL = 90;   // M1-CPU-04b: dash-dance dice by level, shortest window, cooldown in updates (estimates, GDD deviations)
export const CPU_ANCHORS = [
  { aggro: 0.3, tech: 0.05, grab: 0.02, shield: 0.3, recoverFail: 0.5 },
  { aggro: 0.5, tech: 0.15, grab: 0.04, shield: 0.5, recoverFail: 0.35 },
  { aggro: 1.0, tech: 0.5,  grab: 0.15, shield: 1.0, recoverFail: 0 },
  { aggro: 1.7, tech: 0.9,  grab: 0.3,  shield: 1.4, recoverFail: 0 },
  { aggro: 2.2, tech: 1.0,  grab: 0.4,  shield: 1.6, recoverFail: 0 },
];
export const CPU_LEVELS10 = [];
export const CPU_HOG = [0, 0, 0, 0, 0, 0.3, 0.45, 0.6, 0.75, 0.9], HOG_DRIFT = 12;   // M1-CPU-06a: hog dice per opponent recovery by level; updates of drift back after running off (estimates, GDD deviations)
export const CPU_DTCOMBO = [0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.9], DTC_LO = 25, DTC_HI = 50, DTC_RANGE = { stick: { stick: 50, brick: -1, zip: 75 }, brick: { stick: -1, brick: -1, zip: 40 }, zip: { stick: 50, brick: 55, zip: 75 } };   // M1-CPU-07b: down-throw follow-up dice per grab by level; target percent range (estimates, GDD deviations) M1-CPU-07c: DTC_RANGE[thrower][victim] = highest percent
for (let n = 1; n <= 10; n++) {
  const anchors = [1,2,5,8,10];
  let lo = 1, hi = 10, aLo = CPU_ANCHORS[0], aHi = CPU_ANCHORS[4];
  for (let i = 0; i < anchors.length - 1; i++) {
    if (n >= anchors[i] && n <= anchors[i+1]) {
      lo = anchors[i]; hi = anchors[i+1];
      aLo = CPU_ANCHORS[i]; aHi = CPU_ANCHORS[i+1]; break;
    }
  }
  const t = hi === lo ? 0 : (n - lo) / (hi - lo);
  const lerp = (a, b) => Math.round((a + (b - a) * t) * 1000) / 1000;
  const name = 'Lv ' + n + (n === 2 ? ' (Easy)' : n === 5 ? ' (Normal)' : n === 8 ? ' (Hard)' : '');
  const reactFrames = [40, 35, 30, 26, 22, 19, 16, 14, 12, 10][n - 1];
  CPU_LEVELS10.push({
    name, aggro: lerp(aLo.aggro, aHi.aggro), tech: lerp(aLo.tech, aHi.tech),
    grab: lerp(aLo.grab, aHi.grab), shield: lerp(aLo.shield, aHi.shield),
    recoverFail: lerp(aLo.recoverFail, aHi.recoverFail), di: Math.round(Math.max(0, (n - 3) / 7) * 1000) / 1000, reactFrames   // M1-CPU-05: di = DI chance per hit (0 at 1-3, 1 at 10)
  });
}
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
<script type="module">
=======
<script type="module">
import { CPU_LEVELS, CPU_DD, DD_MIN, DD_COOL, CPU_ANCHORS, CPU_LEVELS10, CPU_HOG, HOG_DRIFT, CPU_DTCOMBO, DTC_LO, DTC_HI, DTC_RANGE } from './src/data/cpu.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
// CPU levels
const CPU_LEVELS = [
  { name: 'Easy',   aggro: 0.5, tech: 0.15, grab: 0.04, shield: 0.5, recoverFail: 0.35, di: false },
  { name: 'Normal', aggro: 1.0, tech: 0.5,  grab: 0.15, shield: 1.0, recoverFail: 0,    di: false },
  { name: 'Hard',   aggro: 1.7, tech: 0.9,  grab: 0.3,  shield: 1.4, recoverFail: 0,    di: true },
];
const CPU_DD = [0, 0, 0, 0, 0, 0, 0.4, 0.55, 0.7, 0.85], DD_MIN = 40, DD_COOL = 90;   // M1-CPU-04b: dash-dance dice by level, shortest window, cooldown in updates (estimates, GDD deviations)
const CPU_ANCHORS = [
  { aggro: 0.3, tech: 0.05, grab: 0.02, shield: 0.3, recoverFail: 0.5 },
  { aggro: 0.5, tech: 0.15, grab: 0.04, shield: 0.5, recoverFail: 0.35 },
  { aggro: 1.0, tech: 0.5,  grab: 0.15, shield: 1.0, recoverFail: 0 },
  { aggro: 1.7, tech: 0.9,  grab: 0.3,  shield: 1.4, recoverFail: 0 },
  { aggro: 2.2, tech: 1.0,  grab: 0.4,  shield: 1.6, recoverFail: 0 },
];
const CPU_LEVELS10 = [];
const CPU_HOG = [0, 0, 0, 0, 0, 0.3, 0.45, 0.6, 0.75, 0.9], HOG_DRIFT = 12;   // M1-CPU-06a: hog dice per opponent recovery by level; updates of drift back after running off (estimates, GDD deviations)
const CPU_DTCOMBO = [0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.9], DTC_LO = 25, DTC_HI = 50, DTC_RANGE = { stick: { stick: 50, brick: -1, zip: 75 }, brick: { stick: -1, brick: -1, zip: 40 }, zip: { stick: 50, brick: 55, zip: 75 } };   // M1-CPU-07b: down-throw follow-up dice per grab by level; target percent range (estimates, GDD deviations) M1-CPU-07c: DTC_RANGE[thrower][victim] = highest percent
for (let n = 1; n <= 10; n++) {
  const anchors = [1,2,5,8,10];
  let lo = 1, hi = 10, aLo = CPU_ANCHORS[0], aHi = CPU_ANCHORS[4];
  for (let i = 0; i < anchors.length - 1; i++) {
    if (n >= anchors[i] && n <= anchors[i+1]) {
      lo = anchors[i]; hi = anchors[i+1];
      aLo = CPU_ANCHORS[i]; aHi = CPU_ANCHORS[i+1]; break;
    }
  }
  const t = hi === lo ? 0 : (n - lo) / (hi - lo);
  const lerp = (a, b) => Math.round((a + (b - a) * t) * 1000) / 1000;
  const name = 'Lv ' + n + (n === 2 ? ' (Easy)' : n === 5 ? ' (Normal)' : n === 8 ? ' (Hard)' : '');
  const reactFrames = [40, 35, 30, 26, 22, 19, 16, 14, 12, 10][n - 1];
  CPU_LEVELS10.push({
    name, aggro: lerp(aLo.aggro, aHi.aggro), tech: lerp(aLo.tech, aHi.tech),
    grab: lerp(aLo.grab, aHi.grab), shield: lerp(aLo.shield, aHi.shield),
    recoverFail: lerp(aLo.recoverFail, aHi.recoverFail), di: Math.round(Math.max(0, (n - 3) / 7) * 1000) / 1000, reactFrames   // M1-CPU-05: di = DI chance per hit (0 at 1-3, 1 at 10)
  });
}
=======
// M2-ENG-01m: the CPU level tables (CPU_LEVELS .. DTC_RANGE, CPU_LEVELS10 and the loop that builds it) live in src/data/cpu.js
>>>>>>> REPLACE
