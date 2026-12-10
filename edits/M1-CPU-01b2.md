ITEM: M1-CPU-01b2
CHANGELOG:
- cpuThink neutral branch: facing write replaced by jumpHold decrement for full hop
- movement: direct c.vx replaced by cpuStick (dash/walk/turn; back-pedal removed)
- jump: direct c.vy replaced by jump button + M.jumpHold for jumpsquat
- grab/OoS/smash: direct startAction/startAttack replaced by input presses (grabPressed, shield+edge, cstick)
- normals: startAttack replaced by stick + attackPressed (chooseAttack selects)
- TODO: M1-CPU-01b2: no neu-class change in 1000+ calls; 10+ take-offs, 0 without jumpsquat
- Deviation: none
<<<<<<< SEARCH
    if (c.onGround) c.facing = dir;
=======
    if (M.jumpHold > 0) { M.jumpHold--; inp.jump = true; }
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (ad > 190 || offstageThreat || recovering || deepOff) {
      c.vx = dir * c.s.dash * 0.95 * (offstageThreat || recovering || deepOff ? 1.05 : 1); // M1-CPU-02 edgeguard *1.05
    } else if (ad > 70) {   // close in to attack range (was 130: the CPU parked at ~120 units and never attacked)
      c.vx = dir * c.s.walk * 1.1;
    } else if (ad < 55) {
      c.vx = -dir * c.s.walk * 0.85;
    } else {
      c.vx *= 0.65;
    }
=======
    if (ad > 190 || offstageThreat || recovering || deepOff) cpuStick(inp, dir, 0);
    else if (ad > 70) cpuStick(inp, dir * 0.5, 0);   // walk (below STICK.smash: no dash; below 0.8: teeters at edges)
    else if (c.onGround && c.facing !== dir) cpuStick(inp, dir * 0.5, 0);   // turn toward the target
>>>>>>> REPLACE
<<<<<<< SEARCH
      c.vy = Math.random() < 0.55 ? c.s.short : c.s.full;
=======
      const full = Math.random() >= 0.55; inp.jump = inp.jumpPressed = true; M.jumpHold = full ? c.s.jumpsquat + 2 : 0;
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (c.onGround && ad < 75 && (t.shielding || (view && view.shielding) || (view && view.attackType && view.attackType.includes('special'))) && Math.random() < cpuLv().grab * 1.7) { c.facing = dir; startAction(c, 'grab'); }
    else if (c.shielding && Math.random() < 0.03) startAction(c, Math.random() < 0.5 ? 'spotdodge' : 'roll', { dir: Math.random() < 0.5 ? -1 : 1 });
    else if (c.onGround && ad < 75 && Math.random() < 0.006) startAttack(c, ['fsmash', 'usmash', 'dsmash'][Math.floor(Math.random() * 3)], false, 1 + Math.random() * CHARGE_BONUS);
    if (c.action) { /* started an action this frame */ }
=======
    if (c.onGround && ad < 75 && (t.shielding || (view && view.shielding) || (view && view.attackType && view.attackType.includes('special'))) && Math.random() < cpuLv().grab * 1.7) { inp.grabPressed = true; }
    else if (c.shielding && Math.random() < 0.03) { inp.shield = true; if (Math.random() < 0.5) { cpuStick(inp, 0, 1); inp.downEdge = true; } else { const d = Math.random() < 0.5 ? -1 : 1; cpuStick(inp, d, 0); inp.sideEdge = d; } }
    else if (c.onGround && ad < 75 && !c.shielding && Math.random() < 0.006) { const k = Math.floor(Math.random() * 3); inp.cstick = k === 0 ? { x: dir, y: 0 } : k === 1 ? { x: 0, y: -1 } : { x: 0, y: 1 }; }
    if (inp.grabPressed || inp.cstick || inp.sideEdge || inp.downEdge) { /* pressed an option this frame */ }
>>>>>>> REPLACE
<<<<<<< SEARCH
      startAttack(c, atk);
=======
      if (atk === 'ftilt' || atk === 'fair') cpuStick(inp, c.facing * 0.5, 0);
      else if (atk === 'uair') cpuStick(inp, 0, -0.5);
      else cpuStick(inp, 0, 0);   // jab / nair
      inp.attackPressed = true;
>>>>>>> REPLACE
