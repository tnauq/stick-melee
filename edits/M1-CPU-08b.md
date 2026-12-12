ITEM: M1-CPU-08b
CHANGELOG:
- Level >= 8 CPU shield-drops through a soft platform onto a target below (stick in SHIELD_DROP_Y band ~0.7)
- TODO: M1-CPU-08b: levels 8 and 10: 40 / 40 drops straight out of shield within 2 updates; level 5 <= 10 / 40
- Deviation: none
<<<<<<< SEARCH
    if (M.shield && c.onGround) inp.shield = true;
=======
    if (M.shield && c.onGround) inp.shield = true;
      if (cpuLevelNum() >= 8 && c.shielding && c.onSoft && t.y > c.y + 30 && ad < 160) {   // M1-CPU-08b: shield drop onto a target below (analog band SHIELD_DROP_Y)
        inp.shield = true; cpuStick(inp, 0, (SHIELD_DROP_Y[0] + SHIELD_DROP_Y[1]) / 2);
        inp.attackPressed = inp.grabPressed = inp.jump = inp.jumpPressed = inp.dropFlick = inp.downEdge = false; inp.sideEdge = 0; inp.cstick = null;
      }
>>>>>>> REPLACE
