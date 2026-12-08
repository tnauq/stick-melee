// Stick Melee movement + state (large batch M2-ENG-01)
export function deriveState(p) {
  if (p.hitstop > 0) return 'hitlag';
  if (p.action) return 'action';
  if (p.ledge) return 'ledge';
  if (p.tumble) return 'tumble';
  if (p.hitstun > 0) return 'hitstun';
  if (p.attackFrame > 0) return 'attack';
  if (p.jumpsquat > 0) return 'jumpsquat';
  if (p.helpless) return 'helpless';
  if (!p.onGround) return 'air';
  if (p.shielding) return 'shield';
  if (p.crouching) return 'crouch';
  if (p.running) return 'run';
  if (p.dashT > 0) return 'dash';
  if (Math.abs(p.vx) > 0.5) return 'walk';
  return 'idle';
}

export function controlPlayer(p, inp) {
  if (inp.left) p.vx = -5; else if (inp.right) p.vx = 5; else p.vx = 0;
}

export function onLand(p, was) {
  p.onGround = true;
  p.jumps = 2;
  p.helpless = false;
}

export function ledgeOptions(p) {
  return { getup: true, roll: true, attack: true, jump: true };
}

// Ported from dual path (proper-close 5c63156 / a6f45fc)
export function applyWalkTilt(p, stickX, walk = 5.2) {
  const tilt = Math.min(1, Math.abs(stickX || 0));
  const dir = Math.sign(stickX || 0);
  let spd = walk * (0.18 + 0.32 * tilt);
  if (p.action === 'crouch' || (p.action && p.action.type === 'crouch') || p.crouching) spd *= 0.4;
  p.vx = dir * spd;
  p.walkTilt = tilt;
  return p.vx;
}

export function jumpOutOfRunbrake(p) {
  if ((p.action === 'runbrake' || (p.action && p.action.type === 'runbrake')) && p.onGround && (p.jumps || 0) > 0) {
    p.action = null;
    p.onGround = false;
    p.jumps--;
    p.vy = (p.s && p.s.short) || -11.8;
    return true;
  }
  return false;
}

export function startDashAttack(p) {
  if (p.action === 'dash' || (p.action && p.action.type === 'dash')) {
    p.action = null;
    p.attackType = 'dashatk';
    p.attackFrame = 1;
    return true;
  }
  return false;
}
