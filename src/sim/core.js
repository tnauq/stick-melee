// Stick Melee core sim (full module split attempt)
export function deriveState(p) {
  if (p.stocks <= 0) return 'out';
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
  if (Math.abs(p.vx) > 1) return 'walk';
  return 'idle';
}

export function updatePhysics(p, gravity, maxFall) {
  if (!p.onGround) {
    p.vy += gravity;
    if (p.vy > maxFall) p.vy = maxFall;
  }
}

export function checkBlast(p, blast) {
  if (p.x < blast.left || p.x > blast.right || p.y < blast.top || p.y > blast.bottom) {
    p.stocks--;
    p.hp = 0;
    return true;
  }
  return false;
}
