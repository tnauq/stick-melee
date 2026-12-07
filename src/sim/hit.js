// Stick Melee hit system (refined deepen M2-ENG-01)
// Melee DI (18°), ASDI/SDI with stage-aware nudge, shield/powershield, Sakurai 361, CC, staling, KB vectors.

export const WEIGHT = 100;
export const KB_SPEED = 0.105;
export const ASDI_DIST = 3;
export const SDI_DIST = 6;
export const POWERSHIELD_FRAMES = 4;
export const SHIELD_DMG_MULT = 0.7;

export function meleeKB(pct, dmg, bkb, kbg, weight = WEIGHT) {
  return ((((pct / 10 + pct * dmg / 20) * 200 / (weight + 100) * 1.4) + 18) * kbg / 100) + bkb;
}

export function setKB(s, bkb, kbg, weight = WEIGHT) {
  return (((1 + 10 * s / 20) * (200 / (weight + 100)) * 1.4) + 18) * (kbg / 100) + bkb;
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
  const lx = (victim.kbVx || 0) / sp, ly = -(victim.kbVy || 0) / sp;
  const cross = lx * sy - ly * sx;
  const a = Math.atan2(ly, lx) + (18 * Math.PI / 180) * Math.max(-1, Math.min(1, cross));
  victim.kbVx = Math.cos(a) * sp;
  victim.kbVy = -Math.sin(a) * sp;
  victim.launch = a;
}

export function hitlagNudge(p, dx, dy, platforms = []) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 4));
  for (let i = 0; i < n; i++) {
    const nx = p.x + dx / n, ny = p.y + dy / n;
    if (platforms.some(q => q.main && nx > q.x - 20 && nx < q.x + (q.w || 0) + 20 && ny + 40 > q.y && ny - 30 < q.y + (q.depth || q.h || 20))) break;
    p.x = nx; p.y = ny;
  }
}

export function applyASDI(p, platforms = []) {
  const inp = p.input || {};
  let sx = 0, sy = 0;
  if (inp.cstickHeld) {
    sx = inp.cstickHeld.x; sy = inp.cstickHeld.y;
  } else {
    sx = inp.stickX || 0; sy = inp.stickY || 0;
    if (Math.hypot(sx, sy) <= 0.6) return;
  }
  const mag = Math.hypot(sx, sy);
  if (mag === 0) return;
  const ux = sx / mag, uy = sy / mag;
  hitlagNudge(p, ux * ASDI_DIST, p.onGround ? 0 : uy * ASDI_DIST, platforms);
  if (p.onGround && uy >= 0.6 && (p.lastKB || 0) < 80 && (p.kbVy || 0) < 0) p.kbVy = 0;
}

export function staledDamage(p, move, dmg) {
  const q = p.staleQueue || [];
  let sum = 0;
  for (let i = 0; i < q.length; i++) if (q[i] === move) sum += 0.09 - 0.01 * i;
  return dmg * (1 - sum);
}

export function pushStale(p, move) {
  p.staleQueue = [move].concat(p.staleQueue || []).slice(0, 9);
}

export function applyHit(attacker, victim, dmg, bkb, angle, kbg = 100, opts = {}) {
  if (victim.invincible > 0) {
    attacker.hitstop = Math.max(attacker.hitstop || 0, hitlagFrames(dmg));
    return;
  }
  victim.diPending = false;
  victim.dashT = 0;
  victim.running = false;
  victim.asdiPending = false;
  if (victim.shielding || (victim.shieldStun || 0) > 0) {
    const powershield = (victim.shieldAge || 0) >= 1 && (victim.shieldAge || 0) <= POWERSHIELD_FRAMES;
    if (powershield) {
      victim.powershieldT = 12;
      victim.flash = 6;
    } else {
      victim.shieldHP = (victim.shieldHP || 100) - dmg * SHIELD_DMG_MULT;
    }
    if ((victim.shieldHP || 100) <= 0) {
      // shieldBreak deferred
      return;
    }
    const shieldStun = Math.floor((dmg + 4.45) / 2.235);
    victim.shieldStun = shieldStun;
    victim.hitstop = hitlagFrames(dmg);
    attacker.hitstop = Math.max(attacker.hitstop || 0, hitlagFrames(dmg));
    const dir = Math.sign((victim.x || 0) - (attacker.x || 0)) || (attacker.facing || 1);
    victim.vx = (victim.vx || 0) + dir * Math.min(10.5, 0.284 * dmg + 1.26);
    if (attacker.onGround) attacker.vx = (attacker.vx || 0) - dir * (0.368 * dmg + 0.105);
    return;
  }
  let dealt = dmg;
  if (opts.move) {
    if (!(attacker.attackType === opts.move && attacker.staleHit)) {
      attacker.staleMult = staledDamage(attacker, opts.move, 1);
      pushStale(attacker, opts.move);
      if (attacker.attackType === opts.move) attacker.staleHit = true;
    }
    dealt = dmg * (attacker.staleMult || 1);
  }
  victim.hp = Math.min(999, (victim.hp || 0) + dealt);
  const wt = victim.s ? victim.s.weight : WEIGHT;
  let kb = opts.setKB != null ? setKB(opts.setKB, bkb, kbg, wt) : meleeKB(victim.hp, dmg, bkb, kbg, wt);
  const cc = victim.crouching && victim.onGround;
  if (cc) kb *= 2 / 3;
  victim.lastKB = kb;
  victim.lastCC = cc;
  if (angle === 361) {
    angle = !victim.onGround ? 45 : kb <= 32 ? 0 : kb >= 32.1 ? 44 : 44 * (kb - 32) / 0.1;
  }
  const rad = (angle * Math.PI) / 180;
  const dir = Math.sign((victim.x || 0) - (attacker.x || 0)) || (attacker.facing || 1);
  victim.kbVx = Math.cos(rad) * dir * kb * KB_SPEED;
  victim.kbVy = -Math.sin(rad) * kb * KB_SPEED;
  let launch = Math.atan2(-(victim.kbVy || 0), victim.kbVx || 0);
  if (victim.onGround && (victim.kbVy || 0) > 0 && kb > 80) {
    victim.kbVx *= 0.8;
    victim.kbVy *= -0.8;
    launch = Math.atan2(-victim.kbVy, victim.kbVx);
  }
  victim.vx = 0;
  victim.vy = 0;
  victim.baseLaunch = launch;
  victim.launch = launch;
  victim.hitstun = Math.floor(kb * 0.4);
  victim.tumble = kb > 80;
  victim.meteorT = (angle >= 260 && angle <= 280 && !victim.onGround) ? 7 : -1;
  victim.diPending = !(victim.onGround && (victim.kbVy || 0) >= 0);
  victim.asdiPending = true;
  victim.hitstop = hitlagFrames(dmg, !!opts.electric, cc);
  attacker.hitstop = Math.max(attacker.hitstop || 0, hitlagFrames(dmg));
  victim.facing = dir > 0 ? 1 : -1;
  victim.lastHit = true;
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

// Removed duplicate stub staledDamage to allow clean pure module import.
