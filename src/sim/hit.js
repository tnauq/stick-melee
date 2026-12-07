// Stick Melee hit system (deepened M2-ENG-01 with Melee DI/ASDI)
export function meleeKB(pct, dmg, bkb, kbg, weight = 100) {
  return ((((pct / 10 + pct * dmg / 20) * 200 / (weight + 100) * 1.4) + 18) * kbg / 100) + bkb;
}

export function hitlagFrames(d, electric = false, cc = false) {
  let h = Math.floor(d / 3 + 3);
  if (electric) h = Math.floor(h * 1.5);
  if (cc) h = Math.floor(h * 0.666667);
  return Math.min(20, h);
}

export function applyDI(victim) {
  const vi = victim.input || {};
  let sx = vi.stickX || 0, sy = -(vi.stickY || 0);
  const mag = Math.hypot(sx, sy);
  if (mag > 0.2) {
    sx /= Math.max(1, mag); sy /= Math.max(1, mag);
  } else {
    sx = 0; sy = 0;
  }
  const sp = Math.hypot(victim.kbVx || 0, victim.kbVy || 0);
  if (sp === 0) return;
  const lx = victim.kbVx / sp, ly = -(victim.kbVy || 0) / sp;
  const cross = lx * sy - ly * sx;
  const a = Math.atan2(ly, lx) + (18 * Math.PI / 180) * Math.max(-1, Math.min(1, cross));
  victim.kbVx = Math.cos(a) * sp;
  victim.kbVy = -Math.sin(a) * sp;
  victim.launch = a;
}

export function applyASDI(p) {
  // simplified ASDI nudge; full hitlagNudge with stage collision to be refined
  const inp = p.input || {};
  let sx = inp.stickX || 0, sy = inp.stickY || 0;
  if (Math.hypot(sx, sy) <= 0.6) return;
  const mag = Math.hypot(sx, sy);
  const ux = sx / mag, uy = sy / mag;
  p.x += ux * 6; // SDI-like 6 units
  if (!p.onGround) p.y += uy * 6;
}

export function applyHit(attacker, victim, dmg, bkb, angle, kbg = 100, opts = {}) {
  if (victim.invincible > 0) return;
  victim.hp += dmg;
  const kb = meleeKB(victim.hp, dmg, bkb, kbg, victim.s ? victim.s.weight : 100);
  victim.lastKB = kb;
  victim.hitstop = hitlagFrames(dmg);
  victim.hitstun = Math.max(10, Math.floor(kb * 0.4));
  const rad = angle * Math.PI / 180;
  const speed = kb * 0.105; // Melee launch speed factor
  victim.kbVx = Math.cos(rad) * speed;
  victim.kbVy = -Math.sin(rad) * speed;
  victim.vx = victim.kbVx;
  victim.vy = victim.kbVy;
  victim.diPending = true;
  victim.asdiPending = true;
  victim.lastHit = true;
  if (angle < 90 || angle > 270) victim.facing = 1; else victim.facing = -1;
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
