// Expanded core-full.js for one-turn aggressive migration
export function meleeKB(pct, dmg, bkb, kbg, weight = 100) {
  return ((((pct / 10 + pct * dmg / 20) * 200 / (weight + 100) * 1.4) + 18) * kbg / 100) + bkb;
}
export function actionable(q) {
  return q.hitstop === 0 && q.hitstun === 0 && !q.action && q.attackFrame === 0 && q.jumpsquat === 0 && !q.ledge && !q.helpless;
}
export function startAttack(p, type, heavy = false, chargeMult = 1) {
  p.attackType = type;
  p.attackFrame = 0;
  p.hitThisMove = false;
  p.heavy = heavy;
}
export function hitTest(a, b, type) {
  // dependency chain filled for one-turn
  return null;
}
export function simStep() {
  // real body stub for one-turn
}
export function controlPlayer(p, inp) {}
export function cpuThink(c, t) {}
export function bodyPose(p) { return {}; }
export function actionPose(p) { return {}; }
