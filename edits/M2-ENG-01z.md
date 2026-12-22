ITEM: M2-ENG-01z
CHANGELOG:
- moved pure hit math (meleeKB, setKB, hitlagFrames, staledDamage, sleepFrames, buryFrames, freezeFrames, stunFrames) to src/sim/hit.js
- TODO: M2-ENG-01z: the 8 functions export function in src/sim/hit.js, its imports only from ../data/, loaded alone it gives golden 8d915f3244ea1504, the game too; index.html imports the 8 on one line and declares none; pushStale stays; a 600-update level-9 CPU match finite
- Deviation: none
FILE: src/sim/hit.js
<<<<<<< SEARCH
=======
import { WEIGHT, SLEEP_BASE, SLEEP_PER_PCT, BURY_BASE, BURY_PER_PCT, FREEZE_BASE, FREEZE_PER_PCT, STUN_BASE, STUN_PER_PCT } from '../data/const.js';
// M2-ENG-01z: the first sim module (split plan step 3): pure hit math; it reads only its imports and its arguments
export function meleeKB(pct, dmg, bkb, kbg, weight = WEIGHT) {
  return (((pct / 10 + pct * dmg / 20) * (200 / (weight + 100)) * 1.4) + 18) * (kbg / 100) + bkb;
}
export function setKB(s, bkb, kbg, weight = WEIGHT) {
  return (((1 + 10 * s / 20) * (200 / (weight + 100)) * 1.4) + 18) * (kbg / 100) + bkb;
}
export function hitlagFrames(d, electric = false, cc = false) {
  let f = Math.floor(d / 3 + 3);
  if (electric) f = Math.floor(f * 1.5);
  if (cc) f = Math.floor(f * 0.666667);
  return Math.min(20, f);
}
export function staledDamage(p, move, dmg) {
  const q = p.staleQueue || [];
  let sum = 0;
  for (let i = 0; i < q.length; i++) if (q[i] === move) sum += 0.09 - 0.01 * i;
  return dmg * (1 - sum);
}
export function sleepFrames(pct) { return Math.round(SLEEP_BASE + SLEEP_PER_PCT * pct); }
export function buryFrames(pct) { return Math.round(BURY_BASE + BURY_PER_PCT * pct); }
export function freezeFrames(pct) { return Math.round(FREEZE_BASE + FREEZE_PER_PCT * pct); }
export function stunFrames(pct) { return Math.round(STUN_BASE + STUN_PER_PCT * pct); }
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
import { ITEM_FREQ, ITEM_TYPES } from './src/data/items.js';
=======
import { ITEM_FREQ, ITEM_TYPES } from './src/data/items.js';
import { meleeKB, setKB, hitlagFrames, staledDamage, sleepFrames, buryFrames, freezeFrames, stunFrames } from './src/sim/hit.js';
>>>>>>> REPLACE
<<<<<<< SEARCH
function meleeKB(pct, dmg, bkb, kbg, weight = WEIGHT) {
  return (((pct / 10 + pct * dmg / 20) * (200 / (weight + 100)) * 1.4) + 18) * (kbg / 100) + bkb;
}
function setKB(s, bkb, kbg, weight = WEIGHT) {
  return (((1 + 10 * s / 20) * (200 / (weight + 100)) * 1.4) + 18) * (kbg / 100) + bkb;
}
function hitlagFrames(d, electric = false, cc = false) {
  let f = Math.floor(d / 3 + 3);
  if (electric) f = Math.floor(f * 1.5);
  if (cc) f = Math.floor(f * 0.666667);
  return Math.min(20, f);
}
=======
// M2-ENG-01z: meleeKB, setKB and hitlagFrames live in src/sim/hit.js
>>>>>>> REPLACE
<<<<<<< SEARCH
function staledDamage(p, move, dmg) {
  const q = p.staleQueue || [];
  let sum = 0;
  for (let i = 0; i < q.length; i++) if (q[i] === move) sum += 0.09 - 0.01 * i;
  return dmg * (1 - sum);
}
=======
// M2-ENG-01z: staledDamage lives in src/sim/hit.js
>>>>>>> REPLACE
<<<<<<< SEARCH
function sleepFrames(pct) { return Math.round(SLEEP_BASE + SLEEP_PER_PCT * pct); }
=======
// M2-ENG-01z: sleepFrames lives in src/sim/hit.js
>>>>>>> REPLACE
<<<<<<< SEARCH
function buryFrames(pct) { return Math.round(BURY_BASE + BURY_PER_PCT * pct); }
=======
// M2-ENG-01z: buryFrames lives in src/sim/hit.js
>>>>>>> REPLACE
<<<<<<< SEARCH
function freezeFrames(pct) { return Math.round(FREEZE_BASE + FREEZE_PER_PCT * pct); }
=======
// M2-ENG-01z: freezeFrames lives in src/sim/hit.js
>>>>>>> REPLACE
<<<<<<< SEARCH
function stunFrames(pct) { return Math.round(STUN_BASE + STUN_PER_PCT * pct); }
=======
// M2-ENG-01z: stunFrames lives in src/sim/hit.js
>>>>>>> REPLACE
