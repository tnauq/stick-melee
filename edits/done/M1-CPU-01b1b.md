ITEM: M1-CPU-01b1b
CHANGELOG:
- CPU ledge options, hold/grabbed, recovery drift and give-up now by input only (M.giveUp, cpuStick, no direct body writes or startAction in those branches)
- ledgeOptions no longer has CPU branch; cpuLedgeWait removed from simStep
- TODO: M1-CPU-01b1b: no s1-class change in 500+ calls; ledgeOptions without isCpu(, simStep without cpuLedgeWait
- Deviation: none
<<<<<<< SEARCH
  if (c.onGround) c.giveUp = false;
=======
  if (c.onGround) M.giveUp = false;
>>>>>>> REPLACE
<<<<<<< SEARCH
    c.input.stickX = toStage; c.input.move = toStage;
    if (toStage > 0 && c.vx < c.s.airMax) c.vx = Math.min(c.s.airMax, c.vx + c.s.airAccel);
    if (toStage < 0 && c.vx > -c.s.airMax) c.vx = Math.max(-c.s.airMax, c.vx - c.s.airAccel);
=======
    cpuStick(inp, toStage, 0);
>>>>>>> REPLACE
<<<<<<< SEARCH
      else if (c.s.wallJump && c.jumps === 0 && c.wallT > 0 && !c.wallJumped && c.y > stage.y + 20 && !c.giveUp) {
        wallJump(c);
      }
      else if (c.vy > 1 && c.jumps === 0 && c.y > stage.y - 60 && !c.giveUp) {
        if (Math.random() < cpuLv().recoverFail) c.giveUp = true;   // Easy CPU sometimes misses its recovery
=======
      else if (c.s.wallJump && c.jumps === 0 && c.wallT > 0 && !c.wallJumped && c.y > stage.y + 20 && !M.giveUp) {
        wallJump(c);
      }
      else if (c.vy > 1 && c.jumps === 0 && c.y > stage.y - 60 && !M.giveUp) {
        if (Math.random() < cpuLv().recoverFail) M.giveUp = true;   // Easy CPU sometimes misses its recovery
>>>>>>> REPLACE
<<<<<<< SEARCH
  } else if (cpuEnabled && c.action) {
    // CPU during actions: throw after a short hold, mash out of grabs
    const a = c.action;
    if (a.type === 'hold' && a.t > 15 + Math.floor(Math.random() * 25)) startAction(c, 'throw', { kind: ['fthrow', 'bthrow', 'uthrow', 'dthrow'][Math.floor(Math.random() * 4)] });
    if (a.type === 'grabbed' && Math.random() < 0.25) { const h = players[a.by]; if (h.grabInfo) h.grabInfo.timer -= 6; }
=======
  } else if (cpuEnabled && c.ledge && !c.action) {
    if (M.ledgeWait < 0) M.ledgeWait = 10 + Math.floor(Math.random() * 30);
    if (c.ledgeT >= M.ledgeWait) { const opt = ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];
      if (opt === 'getup') cpuStick(inp, -ledgeSide(c), 0); else if (opt === 'roll') { inp.shield = true; inp.shieldPressed = true; }
      else if (opt === 'attack') inp.attackPressed = true; else inp.jump = inp.jumpPressed = true; }
  } else if (cpuEnabled && c.action) {
    // CPU during actions: throw after a short hold (stick direction), mash out of grabs (A press)
    const a = c.action;
    if (a.type === 'hold' && a.t > 15 + Math.floor(Math.random() * 25)) { const k = Math.floor(Math.random() * 4); if (k === 0) cpuStick(inp, c.facing, 0); else if (k === 1) cpuStick(inp, -c.facing, 0); else if (k === 2) cpuStick(inp, 0, -1); else cpuStick(inp, 0, 1); }
    if (a.type === 'grabbed' && Math.random() < 0.25) inp.attackPressed = true;
>>>>>>> REPLACE
<<<<<<< SEARCH
  else if (isCpu(p)) {
    if (p.ledgeT >= p.cpuLedgeWait) opt = ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];
  } else if (p.ledgeT >= 6) {
=======
  else if (p.ledgeT >= 6) {
>>>>>>> REPLACE
<<<<<<< SEARCH
        p.cpuLedgeWait = 10 + Math.floor(Math.random() * 30);
        p.intangible = LEDGE_INV;   // Melee: 7-frame catch + 30 frames on every grab
=======
        p.intangible = LEDGE_INV;   // Melee: 7-frame catch + 30 frames on every grab
>>>>>>> REPLACE
