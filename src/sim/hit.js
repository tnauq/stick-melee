// Stick Melee hit logic (M2-ENG-01)
export function meleeKB(dmg, victimHp, bkb, kbg, weight, mult = 1) {
  const total = victimHp + dmg;
  return ((total * (kbg / 10) + bkb * 10) * (1 / weight) * mult * 0.8);
}

export function hitlagFrames(dmg) {
  return Math.min(14, Math.floor(dmg / 3 + 3));
}

export function applyHit(attacker, victim, atk, angle, kb) {
  victim.hp += atk.dmg || 0;
  victim.hitstop = hitlagFrames(atk.dmg || 0);
  victim.hitstun = Math.floor(kb * 0.4);
  if (kb > 80) victim.tumble = true;
}

export function clearAttack(p) {
  p.attackType = null;
  p.attackFrame = 0;
  p.heavy = false;
  p.chargeMult = 1;
}
