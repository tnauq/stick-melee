ITEM: M1-MOV-04
CHANGELOG:
- M1-MOV-04: pivot - reverse dash keeps old speed on frame 1, neutral next = pivotT; removed dead facing flip and translucency
- TODO: M1-MOV-04: pivot ... (fsmash facing left the whole move, slides >= 15 units right, Stick / Brick / Zip)
- Deviation: none
<<<<<<< SEARCH
      } else if (!p.running || dir !== p.facing) p.dashT = 1;
      // Basic pivot: dash flick reversed immediately gives short slide facing new dir
      if (p.dashT === 1 && inp.sideEdge && Math.sign(inp.sideEdge) === -dir) {
        p.facing = -dir;
        p.vx = dir * p.s.dash * 0.52;   // residual momentum for pivot attacks
        p.dashT = 0;
        p.pivotT = 10;   // usable window for pivot attacks
      } else {
        p.vx = dir * p.s.dash; p.facing = dir;
      }
=======
      } else if (!p.running || dir !== p.facing) { p.pivotReady = p.dashT > 0 && dir !== p.facing; p.dashT = 1; }   // M1-MOV-04: true = this dash reverses a dash
      // M1-MOV-04 pivot: on frame 1 of a reversed dash the old dash speed is kept (the new speed starts on frame 2); neutral on the next update = pivot
      if (p.pivotReady && p.dashT === 1) { p.vx = -dir * p.s.dash; p.facing = dir; }
      else { p.pivotReady = false; p.vx = dir * p.s.dash; p.facing = dir; }
>>>>>>> REPLACE
<<<<<<< SEARCH
    } else {
      p.dashT = 0; p.running = false;
    }
    if (p.turnT && ++p.turnT > TURN_FRAMES) p.turnT = 0;
=======
    } else {
      if (p.pivotReady && p.dashT === 1 && free && !mx) p.pivotT = PIVOT_FRAMES;   // M1-MOV-04: neutral right after a dash reversal = pivot (stands facing the new way; the old momentum slides)
      p.pivotReady = false; p.dashT = 0; p.running = false;
    }
    if (p.turnT && ++p.turnT > TURN_FRAMES) p.turnT = 0;
>>>>>>> REPLACE
<<<<<<< SEARCH
  if ((p.pivotT || 0) > 0 && (type === 'ftilt' || type === 'jab' || type === 'fsmash')) p.facing = -p.facing;
=======
>>>>>>> REPLACE
<<<<<<< SEARCH
  if ((p.pivotT || 0) > 3) ctx.globalAlpha = 0.6;
=======
>>>>>>> REPLACE
<<<<<<< SEARCH
const TURN_FRAMES = 11;
=======
const TURN_FRAMES = 11;
const PIVOT_FRAMES = 10;   // M1-MOV-04: pivotT after a pivot (marks pivot attacks; estimate, GDD deviations)
>>>>>>> REPLACE
