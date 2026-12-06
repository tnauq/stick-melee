// Stick Melee physics helpers (M2-ENG-01)
export function applyFriction(p, ground) {
  const fric = ground ? 0.78 : 0.98;
  p.vx *= fric;
  if (Math.abs(p.vx) < 0.1) p.vx = 0;
}

export function clampFall(p, maxFall, fastFall) {
  if (p.vy > maxFall) p.vy = maxFall;
  if (p.fastFalling && p.vy > fastFall) p.vy = fastFall;
}
