ITEM: M1-MOV-09
CHANGELOG:
- M1-MOV-09: moonwalk zone for analog stick below tilt during initial dash; constants MOONWALK_ACCEL/CAP/MAX; slide skipped for analog initial-dash down; dead moonwalk block removed; moonwalk branch first in ground chain
- TODO: M1-MOV-09: facing 1 throughout, no action, >= 20 units back from the furthest point
- Deviation: none
<<<<<<< SEARCH
const groundFriction = 0.78;
=======
const groundFriction = 0.78;
const MOONWALK_ACCEL = 1.5, MOONWALK_CAP = 0.5, MOONWALK_MAX = 20;   // M1-MOV-09: backward accel per update, top speed x dash, longest moonwalk in updates (estimate, GDD deviations "Moonwalk")
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (inp.downEdge && p.onGround && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && Math.abs(p.vx) >= p.s.dash * 0.7) {
=======
  if (inp.downEdge && p.onGround && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && Math.abs(p.vx) >= p.s.dash * 0.7 && !(inp.analog && p.dashT > 0 && !p.running)) {   // M1-MOV-09: an analog down during an initial dash is a moonwalk, not a slide
>>>>>>> REPLACE
<<<<<<< SEARCH
      // Moonwalk (M1-MOV-09): during initial dash, stick through down to opposite applies backward accel, keeps facing
      if (p.dashT > 1 && inp.stickY > 0.35 && Math.sign(inp.stickX || 0) === -p.facing && Math.abs(inp.stickX || 0) > 0.25) {
        const backDir = -p.facing;
        p.vx += backDir * 1.35;   // stronger moonwalk accel
        if (Math.abs(p.vx) > p.s.dash * 0.55) p.vx = Math.sign(p.vx) * p.s.dash * 0.55;
      }
=======
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (free && mx && p.running && dir !== p.facing) {
=======
    const mw = free && inp.analog && inp.down && p.dashT > 0 && !p.running;   // M1-MOV-09: moonwalk zone (analog stick in the lower half during an initial dash)
    if (!mw) p.moonT = 0;
    if (mw) {
      p.turnT = 0; p.pivotReady = false;
      if (++p.moonT >= MOONWALK_MAX) p.dashT = 0;   // the moonwalk ends with the dash
      const back = Math.sign(inp.stickX || 0) === -p.facing && Math.abs(inp.stickX || 0) > 0.25;
      if (back) p.vx = Math.max(-p.s.dash * MOONWALK_CAP, Math.min(p.s.dash * MOONWALK_CAP, p.vx - p.facing * MOONWALK_ACCEL));
      else p.vx *= 0.5;
    } else if (free && mx && p.running && dir !== p.facing) {
>>>>>>> REPLACE
