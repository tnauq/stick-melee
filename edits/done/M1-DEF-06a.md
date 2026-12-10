ITEM: M1-DEF-06a
CHANGELOG:
- Knockdown: held |stickX| >= 0.6 starts techroll toward it (reuses existing action); else attack/special/jump/shield/up starts in-place getup. sideEdge removed.
- TODO: M1-DEF-06a: right / left held through a knockdown -> techroll dir +-1, intangible on its first frame, 40+ units, 3 fighters; touch joystick x 1 rolls right
- TODO: M1-DEF-06a (guard): no input / up / A = getup in place
- Deviation: none
<<<<<<< SEARCH
    if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.up) startAction(p, 'getup');
=======
    if (Math.abs(inp.stickX || 0) >= 0.6) startAction(p, 'techroll', { dir: Math.sign(inp.stickX) });   // M1-DEF-06a: getup roll toward the held stick (estimate: tech-roll data, GDD deviations)
    else if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.shieldPressed || inp.up) startAction(p, 'getup');
>>>>>>> REPLACE
