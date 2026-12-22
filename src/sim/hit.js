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
