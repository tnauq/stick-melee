ITEM: M1-HIT-07
CHANGELOG:
- Add hitlagShake(p) presentation function above drawStick: returns alternating sideways offset min(6, 1.5 + lastKB/40) only if hitstop>0 and hitstun>0.
- Wire +hitlagShake(p) into shakeX in drawStick.
- TODO: M1-HIT-07: passes (victim figure offset non-zero on hitlag frames after applyHit; attacker and grabbed no shake)
- Deviation: none
<<<<<<< SEARCH
function drawStick(p) {
=======
// M1-HIT-07: a player in hitlag after being hit shakes sideways (presentation only); harder hits shake more
function hitlagShake(p) {
  if (!(p.hitstop > 0 && p.hitstun > 0)) return 0;
  const amp = Math.min(6, 1.5 + (p.lastKB || 0) / 40);
  return (p.hitstop % 2 ? 1 : -1) * amp;
}
function drawStick(p) {
>>>>>>> REPLACE
<<<<<<< SEARCH
  const shakeX = (p.pending && p.pending.charging ? (fxRandom() - 0.5) * 2.5 * Math.min(1, p.pending.c / CHARGE_MAX) : 0) + (p.struggleT > 0 ? (fxRandom() - 0.5) * 4 : 0);
=======
  const shakeX = (p.pending && p.pending.charging ? (fxRandom() - 0.5) * 2.5 * Math.min(1, p.pending.c / CHARGE_MAX) : 0) + (p.struggleT > 0 ? (fxRandom() - 0.5) * 4 : 0) + hitlagShake(p);
>>>>>>> REPLACE
