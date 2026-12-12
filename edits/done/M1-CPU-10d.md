ITEM: M1-CPU-10d
CHANGELOG:
- Added training CPU mode "dashdance" for fox-trot / dash-dance practice
- TODO: section 220 M1-CPU-10d: >= 8 turns in 120 updates, initial dash on >= 70% of them, never running, within 80 units of the start; p-cpumode attack -> dashdance "CPU: dashdance" -> cpu
- Deviation: none
<<<<<<< SEARCH
    else if (mode === 'attack') { if (c.attackFrame === 0 && c.onGround && c.animT % 40 === 0) inp.attackPressed = true; }
=======
    else if (mode === 'attack') { if (c.attackFrame === 0 && c.onGround && c.animT % 40 === 0) inp.attackPressed = true; }
    else if (mode === 'dashdance') { if (c.onGround) cpuStick(inp, Math.floor(M.frames / 10) % 2 ? -1 : 1, 0); }   // M1-CPU-10d: full stick right 10 updates, left 10 (fox-trot / dash-dance practice)
>>>>>>> REPLACE
<<<<<<< SEARCH
    const modes = ['stand', 'shield', 'jump', 'attack', 'cpu'];
=======
    const modes = ['stand', 'shield', 'jump', 'attack', 'dashdance', 'cpu'];
>>>>>>> REPLACE
