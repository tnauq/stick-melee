// Stick Melee update loop pieces (M2-ENG-01)
// Functional basic physics for pure browser testing

export function simStep() {
  // full simStep logic to be moved
}

export function update() {
  simStep();
}

export function updatePlayer(p, inp, blast) {
  if (!p || !inp) return;

  // Horizontal
  const move = inp.move || 0;
  if (Math.abs(move) > 0.1) {
    p.vx = move * (p.onGround ? 6 : 4);
    p.facing = move > 0 ? 1 : -1;
  } else if (p.onGround) {
    p.vx *= 0.8;
    if (Math.abs(p.vx) < 0.5) p.vx = 0;
  }

  // Jump
  if (inp.jumpPressed && p.onGround && (p.jumps || 0) > 0) {
    p.vy = p.s ? (p.s.short || -12) : -12;
    p.onGround = false;
    p.jumps = (p.jumps || 1) - 1;
  }

  // Gravity
  p.vy = (p.vy || 0) + (p.s ? p.s.gravity || 0.7 : 0.7);
  if (p.vy > 16) p.vy = 16;

  // Integrate
  p.x = (p.x || 0) + (p.vx || 0);
  p.y = (p.y || 0) + (p.vy || 0);

  // Ground (simple)
  const groundY = 500;
  if (p.y >= groundY && p.vy >= 0) {
    p.y = groundY;
    p.vy = 0;
    p.onGround = true;
    p.jumps = (p.s ? p.s.airJumps : 1) + 1;
  } else {
    p.onGround = false;
  }

  // Attack
  if (inp.attackPressed && !(p.attackFrame > 0)) {
    p.attackType = 'jab';
    p.attackFrame = 1;
    p.hitThisMove = false;
  }
  if (p.attackFrame > 0) {
    p.attackFrame++;
    if (p.attackFrame > 15) {
      p.attackFrame = 0;
      p.attackType = null;
    }
  }
}
