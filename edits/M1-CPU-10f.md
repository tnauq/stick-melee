ITEM: M1-CPU-10f
CHANGELOG:
- Added training CPU mode "runaway" that dashes away from the player and stops 60 short of the stage edge
- TODO: M1-CPU-10f: training CPU mode "runaway" (section 226)
- Deviation: none
<<<<<<< SEARCH
    else if (mode === 'jump') { if (c.onGround) inp.jump = inp.jumpPressed = true; }
=======
    else if (mode === 'jump') { if (c.onGround) inp.jump = inp.jumpPressed = true; }
    else if (mode === 'runaway') { if (c.onGround) { const away = Math.sign(c.x - t.x) || 1, room = away > 0 ? stage.x + stage.w - c.x : c.x - stage.x; cpuStick(inp, room > 60 ? away : 0, 0); } }   // M1-CPU-10f: dash away from the player; stop 60 short of the stage edge
>>>>>>> REPLACE
<<<<<<< SEARCH
    const modes = ['stand', 'shield', 'jump', 'attack', 'dashdance', 'cpu'];
=======
    const modes = ['stand', 'shield', 'jump', 'attack', 'dashdance', 'cpu', 'runaway'];
>>>>>>> REPLACE
