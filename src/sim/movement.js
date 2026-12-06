// Stick Melee movement helpers (M2-ENG-01 larger batch)
export function applyWalk(p, dir, tilt = 1) {
  const mult = tilt < 0.4 ? 0.33 : tilt < 0.75 ? 0.66 : 1.0;
  p.vx = dir * (p.s.walk || 5.2) * mult;
  p.walkTilt = tilt;
}

export function applyDash(p, dir) {
  p.vx = dir * (p.s.dash || 8.8);
  p.dashT = 0;
}

export function applyFriction(p, onGround) {
  const f = onGround ? 0.78 : 0.98;
  p.vx *= f;
  if (Math.abs(p.vx) < 0.1) p.vx = 0;
}
