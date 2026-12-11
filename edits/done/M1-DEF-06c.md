ITEM: M1-DEF-06c
CHANGELOG:
- Extended knockdown duration to 180 frames (lie until input or auto-getup)
- CPU now chooses getup/roll/getupattack after frame 10 with 6% chance per frame
- TODO: M1-DEF-06c: no input -> 179 +-1 updates lying then getup; A on 150 -> getupattack; 200 CPU: <=2 auto, mean wait 12-60, balanced choices
- Deviation: none
<<<<<<< SEARCH
  walltech:    { dur: 18, inv: [0, 14] },
  knockdown:   { dur: 30 },
  shieldrelease: { dur: 15 },
=======
  walltech:    { dur: 18, inv: [0, 14] },
  knockdown:   { dur: 180 },   // M1-DEF-06c: lie until an input, auto getup after 180 (estimate, GDD deviations)
  shieldrelease: { dur: 15 },
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (a.type === 'hold' && a.t > 15 + Math.floor(Math.random() * 25)) { const k = Math.floor(Math.random() * 4); if (k === 0) cpuStick(inp, c.facing, 0); else if (k === 1) cpuStick(inp, -c.facing, 0); else if (k === 2) cpuStick(inp, 0, -1); else cpuStick(inp, 0, 1); }
    if (a.type === 'grabbed' && Math.random() < 0.25) inp.attackPressed = true;
=======
    if (a.type === 'hold' && a.t > 15 + Math.floor(Math.random() * 25)) { const k = Math.floor(Math.random() * 4); if (k === 0) cpuStick(inp, c.facing, 0); else if (k === 1) cpuStick(inp, -c.facing, 0); else if (k === 2) cpuStick(inp, 0, -1); else cpuStick(inp, 0, 1); }
    if (a.type === 'grabbed' && Math.random() < 0.25) inp.attackPressed = true;
        if (a.type === 'knockdown' && a.t >= 10 && Math.random() < 0.06) {   // M1-DEF-06c: lie a little, then getup / roll toward / roll away / getup attack
          const k = Math.floor(Math.random() * 4);
          if (k === 0) cpuStick(inp, 0, -1); else if (k === 1) cpuStick(inp, c.facing, 0); else if (k === 2) cpuStick(inp, -c.facing, 0); else inp.attackPressed = true;
        }
>>>>>>> REPLACE
