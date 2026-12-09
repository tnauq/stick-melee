ITEM: M1-ATK-12
CHANGELOG:
- Lock special direction on press frame via pending.lock {up,down,move}
- B-reverse window on P.t 2-3 after increment: turn facing only (no vx change) on back stick > STICK.tilt
- chooseAttack B branch reads locked direction instead of live stick
- TODO: M1-ATK-12: (expect both lines TODO-PASS)
- Deviation: none
<<<<<<< SEARCH
    if (inp.specialPressed && !inp.attackPressed && inp.stickX && Math.sign(inp.stickX) === -p.facing && Math.abs(inp.stickX) > 0.35) p.facing = -p.facing;   // basic B-reverse
    p.pending = { kind: inp.specialPressed && !inp.attackPressed ? 'B' : 'A', t: 0, dash: p.onGround && Math.abs(p.vx) > DASH_ATK_SPEED, flick: !!inp.smashFlick && inp.attackPressed };
=======
    if (inp.specialPressed && !inp.attackPressed && inp.stickX && Math.sign(inp.stickX) === -p.facing && Math.abs(inp.stickX) > 0.35) p.facing = -p.facing;   // basic B-reverse
    p.pending = { kind: inp.specialPressed && !inp.attackPressed ? 'B' : 'A', t: 0, lock: { up: !!inp.up, down: !!inp.down, move: inp.move || 0 }, dash: p.onGround && Math.abs(p.vx) > DASH_ATK_SPEED, flick: !!inp.smashFlick && inp.attackPressed };
>>>>>>> REPLACE
<<<<<<< SEARCH
    const P = p.pending;
    P.t++;
=======
    const P = p.pending;
    P.t++;
    // M1-ATK-12 B-reverse: P.t is 1 on the press frame, so 2-3 = the 2 frames after it. Turn only (vx unchanged).
    if (P.kind === 'B' && !P.rev && P.t >= 2 && P.t <= 3 && inp.stickX && Math.sign(inp.stickX) === -p.facing && Math.abs(inp.stickX) > STICK.tilt) { p.facing = -p.facing; P.rev = true; }
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (kind === 'B') {
    if (inp.up) return ['uspecial', heavy];
    if (inp.down) return ['dspecial', heavy];
    if (side) { p.facing = Math.sign(mx); return ['sspecial', heavy]; } // side-B can turn you around
    return ['nspecial', heavy];
  }
=======
  if (kind === 'B') {
    const L = (p.pending && p.pending.lock) || { up: inp.up, down: inp.down, move: mx };   // M1-ATK-12: press-frame direction
    if (L.up) return ['uspecial', heavy];
    if (L.down) return ['dspecial', heavy];
    if (L.move) { p.facing = Math.sign(L.move); return ['sspecial', heavy]; } // side-B can turn you around
    return ['nspecial', heavy];
  }
>>>>>>> REPLACE
