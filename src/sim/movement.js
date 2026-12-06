// Stick Melee movement helpers (M2-ENG-01)
export function applyWalk(p, dir, tilt, walkSpeed) {
  const band = tilt < 0.4 ? 0.33 : tilt < 0.75 ? 0.66 : 1.0;
  p.vx = dir * walkSpeed * band;
  p.walkTilt = band;
}

export function applyDash(p, dir, dashSpeed) {
  p.vx = dir * dashSpeed;
  p.facing = dir;
  p.dashT = 1;
  p.running = true;
}

export function moonwalk(p, inp, dashSpeed) {
  if (p.dashT > 1 && inp.stickY > 0.35 && Math.sign(inp.stickX || 0) === -p.facing) {
    const back = -p.facing;
    p.vx += back * 1.35;
    if (Math.abs(p.vx) > dashSpeed * 0.55) p.vx = Math.sign(p.vx) * dashSpeed * 0.55;
  }
}
