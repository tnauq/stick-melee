// Stick Melee hit system (large batch M2-ENG-01)
export function meleeKB(pct, dmg, bkb, kbg, weight = 100) {
  return ((((pct / 10 + pct * dmg / 20) * 200 / (weight + 100) * 1.4) + 18) * kbg / 100) + bkb;
}

export function hitlagFrames(d, electric = false, cc = false) {
  let h = Math.floor(Math.floor(d / 3 + 3));
  if (electric) h = Math.floor(h * 1.5);
  if (cc) h = Math.floor(h * 0.666667);
  return Math.min(20, h);
}

export function applyHit(attacker, victim, dmg, bkb, angle, kbg = 100, opts = {}) {
  victim.hp += dmg;
  const kb = meleeKB(victim.hp, dmg, bkb, kbg, victim.s ? victim.s.weight : 100);
  victim.lastKB = kb;
  victim.hitstop = hitlagFrames(dmg);
  victim.hitstun = Math.max(10, Math.floor(kb / 5));
  victim.vx = Math.cos(angle * Math.PI / 180) * kb * 0.1;
  victim.vy = -Math.sin(angle * Math.PI / 180) * kb * 0.1;
  if (angle < 90 || angle > 270) victim.facing = 1; else victim.facing = -1;
  victim.lastHit = true;
  // full DI, hitstop, knockback application to be completed
}

export function hitTest(a, b, type) {
  return null;
}

export function startAttack(p, type, heavy = false, chargeMult = 1) {
  p.attackType = type;
  p.attackFrame = 0;
  p.hitThisMove = false;
  p.heavy = heavy;
  p.chargeMult = chargeMult;
}

export function staledDamage(p, move, dmg) {
  return dmg;
}
