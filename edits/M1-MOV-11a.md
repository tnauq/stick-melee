ITEM: M1-MOV-11a
CHANGELOG:
- Fixed jumpsquat timing so jumps out of runbrake/slide/runturn/shieldrelease leave the ground on the same update as a standing jump (set to 2 in actionInput for press, removed held-jump early sets of 3 in stepAction).
- TODO: M1-MOV-11a: for Stick / Brick / Zip a jump pressed on run brake frame 1 and 6, run turnaround frame 1 and 6, slide frame 2 and shield release frame 1 leaves the ground on the same update as the standing jump: 4 / 6 / 3
- Deviation: none
<<<<<<< SEARCH
  if (a.type === 'runturn' && inp.jumpPressed) { p.facing = a.dir; p.action = null; p.jumpsquat = 1; return; }
=======
  if (a.type === 'runturn' && inp.jumpPressed) { p.facing = a.dir; p.action = null; p.jumpsquat = 2; return; }   // M1-MOV-11a: 2 = what a standing jump reaches on its press update
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (a.type === 'shieldrelease' && inp.jumpPressed && p.onGround) { p.action = null; p.jumpsquat = 1; return; }
=======
  if (a.type === 'shieldrelease' && inp.jumpPressed && p.onGround) { p.action = null; p.jumpsquat = 2; return; }
  if ((a.type === 'runbrake' || a.type === 'slide') && inp.jumpPressed && p.onGround) { p.action = null; p.jumpsquat = 2; return; }
>>>>>>> REPLACE
<<<<<<< SEARCH
      if (!p.onGround) { p.action = null; break; }   // slid off the edge: the turnaround ends, the player falls
      if (p.input && p.input.jump && p.jumps > 0) { p.action = null; p.jumpsquat = 3; break; }   // jump out of runturn
=======
      if (!p.onGround) { p.action = null; break; }   // slid off the edge: the turnaround ends, the player falls
>>>>>>> REPLACE
<<<<<<< SEARCH
      if (p.input && p.input.jump && p.jumps > 0) { p.action = null; p.jumpsquat = 3; break; }   // M1-MOV-11 jump out
      p.vx *= 0.71;   // skid residual polish (M1 residual)
=======
      p.vx *= 0.71;   // skid residual polish (M1 residual)
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'slide': {
      if (p.input && p.input.jump && p.jumps > 0 && p.onGround) { p.action = null; p.jumpsquat = 3; break; }   // jump out of slide
=======
    case 'slide': {
>>>>>>> REPLACE
