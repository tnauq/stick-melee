ITEM: M1-CPU-09b
CHANGELOG:
- Level 10 CPU ledge-dashes when getup is covered: drops with stick down, then double jumps and air-dodges onto stage for waveland
- TODO: M1-CPU-09b: covered level 10 does 40/40 ledge-dashes with waveland landing; level 9 never
- Deviation: none
<<<<<<< SEARCH
    if (c.ledgeT >= M.ledgeWait) { const opt = covered ? ['roll', 'jump'][Math.floor(Math.random() * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];
=======
        if (covered && cpuLevelNum() >= 10 && c.ledgeT >= 6) { cpuStick(inp, 0, 1); M.ldash = -ledgeSide(c); M.ldJ = false; M.ldT = 0; }   // M1-CPU-09b: ledge-dash: drop (stick down); the M.ldash branch below finishes it
        else if (c.ledgeT >= M.ledgeWait) { const opt = covered ? ['roll', 'jump'][Math.floor(Math.random() * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {
=======
      } else if (cpuEnabled && M.ldash && !c.ledge) {   // M1-CPU-09b: after the drop: double jump once the wall-jump window is closed, then air-dodge onto the stage
        const tw = M.ldash;   // +1 / -1 = toward the stage
        if (c.onGround || c.hitstun > 0 || ++M.ldT > 60) M.ldash = 0;
        else if (!M.ldJ) { cpuStick(inp, tw, 0); if (c.wallT === 0 && c.jumps > 0) { inp.jump = inp.jumpPressed = true; M.ldJ = true; } }
        else if (c.y + 40 < stage.y - 1 && !c.action) { cpuStick(inp, tw * 0.9, 0.45); inp.shield = true; }
        else cpuStick(inp, tw, 0);
  } else if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {
>>>>>>> REPLACE
