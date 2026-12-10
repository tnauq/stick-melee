ITEM: M1-CPU-01b3
CHANGELOG:
- cpuThink recovery branch now only writes c.input and c.cpu (double-jump via jump press, wall-jump via jump press, up-B via specialPressed + holdB for heavy)
- TODO: M1-CPU-01b3: no class of cpuThink call changes anything but c.input / c.cpu
- Deviation: none
<<<<<<< SEARCH
  if (!c.ledge) M.ledgeWait = -1;
=======
  if (!c.ledge) M.ledgeWait = -1;
  if (M.holdB > 0) { M.holdB--; inp.specialHeld = true; }   // M1-CPU-01b3: keep B held for a heavy up-B
>>>>>>> REPLACE
<<<<<<< SEARCH
        if (!c.helpless && c.attackFrame === 0) {
          if (c.vy > 0 && c.jumps > 0 && c.y > stage.y - 140) { c.vy = c.s.dj; c.jumps--; c.fastFalling = false; }
=======
        if (!c.helpless && c.attackFrame === 0 && !c.pending) {
          if (c.vy > 0 && c.jumps > 0 && c.y > stage.y - 140) { inp.jump = inp.jumpPressed = true; }   // controlPlayer double-jumps (vy = s.dj, jumps--)
>>>>>>> REPLACE
<<<<<<< SEARCH
        wallJump(c);
=======
        inp.jump = inp.jumpPressed = true;   // controlPlayer kicks off the wall (wallT > 0)
>>>>>>> REPLACE
<<<<<<< SEARCH
        else { c.facing = toStage; startAttack(c, 'uspecial', c.y > stage.y + 60); }
=======
        else { cpuStick(inp, toStage * 0.6, -0.8); inp.specialPressed = true; M.holdB = c.y > stage.y + 60 ? HEAVY_HOLD : 0; inp.specialHeld = M.holdB > 0; }   // up + B toward the stage (B-reverse turns it on the press); held HEAVY_HOLD updates = heavy
>>>>>>> REPLACE
