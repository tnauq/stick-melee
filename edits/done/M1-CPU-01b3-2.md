ITEM: M1-CPU-01b3
CHANGELOG:
- CPU offstage recovery now purely by input: holdB decrements and sets specialHeld for heavy up-B; stick rule prevents drifting under stage; double jump and wall jump via jump press; up-B via stick up + specialPressed + holdB timer.
- TODO: M1-CPU-01b3: cpuThink pure (only input/cpu writes); recovery by input (heavy/light up-B, walljump)
- Deviation: none
<<<<<<< SEARCH
  if (!c.ledge) M.ledgeWait = -1;
=======
  if (!c.ledge) M.ledgeWait = -1;
  if (M.holdB > 0) { M.holdB--; inp.specialHeld = true; }   // M1-CPU-01b3: keep B held for a heavy up-B
>>>>>>> REPLACE
<<<<<<< SEARCH
    cpuStick(inp, toStage, 0);
    if (!c.helpless && c.attackFrame === 0) {
      if (c.vy > 0 && c.jumps > 0 && c.y > stage.y - 140) { c.vy = c.s.dj; c.jumps--; c.fastFalling = false; }
=======
    const gap = ((toStage > 0 ? stage.x - BODY_HALF_W : stage.x + stage.w + BODY_HALF_W) - c.x) * toStage;   // M1-CPU-01b3: distance to the stage's side wall (< 0 = under the stage)
    const under = c.y - 30 > stage.y + (stage.depth || stage.h);   // head below the stage body's bottom
    cpuStick(inp, under && gap < 25 ? (gap < 0 ? -toStage : 0) : toStage, 0);   // next to the wall below the body: rise straight up, never drift under it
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
