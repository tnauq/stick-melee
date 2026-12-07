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
