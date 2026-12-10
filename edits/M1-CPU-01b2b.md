ITEM: M1-CPU-01b2b
CHANGELOG:
- CPU drops through soft platform when target is below (neutral branch, input only via dropFlick)
- TODO: M1-CPU-01b2b: on the main stage within 120 frames and P1 hit within 600, 9 runs
- Deviation: none
<<<<<<< SEARCH
    // Punish shields with grabs; occasionally roll or spot dodge out of shield
=======
    // M1-CPU-01b2b: target below while standing on a soft platform: flick the stick down to drop through (no jump, no attack this update)
    if (c.onGround && c.onSoft && t.y > c.y + 30 && ad < 160 && !inp.jumpPressed && Math.random() < 0.1) { cpuStick(inp, 0, 1); inp.dropFlick = true; }
    // Punish shields with grabs; occasionally roll or spot dodge out of shield
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (inp.grabPressed || inp.cstick || inp.sideEdge || inp.downEdge) { /* pressed an option this frame */ }
=======
    if (inp.grabPressed || inp.cstick || inp.sideEdge || inp.downEdge || inp.dropFlick) { /* pressed an option this frame */ }
>>>>>>> REPLACE
