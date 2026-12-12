ITEM: M1-CPU-09a
CHANGELOG:
- M1-CPU-09a: level >= 7 CPU prefers roll/jump on covered ledge (LEDGE_COVER_X = 90)
- TODO: M1-CPU-09a: covered level 9: ledgeroll + ledgejump 40 / 40; level 3 still getup / attack; uncovered level 10 uses all four
- Deviation: none
<<<<<<< SEARCH
const COMBO_DI_KB = 100;   // M1-CPU-05: level >= 8 CPUs combo-DI hits weaker than this KB (estimate)
=======
const COMBO_DI_KB = 100;   // M1-CPU-05: level >= 8 CPUs combo-DI hits weaker than this KB (estimate)
const LEDGE_COVER_X = 90;   // M1-CPU-09a: an actionable grounded opponent this close to the ledge corner (stage side) covers the getup (estimate)
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (c.ledgeT >= M.ledgeWait) { const opt = ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];
      if (opt === 'getup') cpuStick(inp, -ledgeSide(c), 0); else if (opt === 'roll') { inp.shield = true; inp.shieldPressed = true; }
      else if (opt === 'attack') inp.attackPressed = true; else inp.jump = inp.jumpPressed = true; }
=======
    const corner = ledgeSide(c) < 0 ? stage.x : stage.x + stage.w;   // M1-CPU-09a: the ledge corner; the stage is on the -ledgeSide(c) side
    const covered = cpuLevelNum() >= 7 && t.onGround && actionable(t) && (t.x - corner) * -ledgeSide(c) >= 0 && Math.abs(t.x - corner) < LEDGE_COVER_X;
    if (c.ledgeT >= M.ledgeWait) { const opt = covered ? ['roll', 'jump'][Math.floor(Math.random() * 2)] : ['getup', 'roll', 'attack', 'jump'][Math.floor(Math.random() * 4)];
      if (opt === 'getup') cpuStick(inp, -ledgeSide(c), 0); else if (opt === 'roll') { inp.shield = true; inp.shieldPressed = true; }
      else if (opt === 'attack') inp.attackPressed = true; else inp.jump = inp.jumpPressed = true; }
>>>>>>> REPLACE
