ITEM: M1-MOV-07b
CHANGELOG:
- Added SHIELD_DROP_Y band [0.65, 0.75] for analog shield drops (estimate, GDD deviations)
- Shield drop only when analog in band or keyboard downEdge; full analog flick = spotdodge
- TODO: section 184 M1-MOV-07b flicked straight down to (0, 1) in one update = spot dodge, no drop
- Deviation: none
<<<<<<< SEARCH
const STICK = { activeTouch: 0.12, deadzone: 0.15, move: 0.12, tilt: 0.35, smash: 0.6, cstick: 0.7, trigger: 0.3, button: 0.5, kbHalf: 0.5 };
=======
const STICK = { activeTouch: 0.12, deadzone: 0.15, move: 0.12, tilt: 0.35, smash: 0.6, cstick: 0.7, trigger: 0.3, button: 0.5, kbHalf: 0.5 };
const SHIELD_DROP_Y = [0.65, 0.75];   // M1-MOV-07b: analog shield-drop band (stickY, down = +); a flick past it = spot dodge (estimate, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (inp.downEdge) {
      // Shield drop: on a soft platform, down out of shield drops through instead of spot dodging.
      if (p.onSoft) { p.shielding = false; p.dropT = 8; p.onGround = false; p.y += 2; p.vy = 1; return; }
      startAction(p, 'spotdodge'); return;
    }
=======
    // M1-MOV-07b: shield drop = analog stick inside the SHIELD_DROP_Y band (slow press / notch) or a keyboard down press; a flick past the band = spot dodge
    const sdBand = inp.analog && inp.stickY >= SHIELD_DROP_Y[0] && inp.stickY < SHIELD_DROP_Y[1];
    if (p.onSoft && (sdBand || (inp.downEdge && !inp.analog))) { p.shielding = false; p.dropT = 8; p.onGround = false; p.y += 2; p.vy = 1; return; }
    if (inp.downEdge) { startAction(p, 'spotdodge'); return; }
>>>>>>> REPLACE
