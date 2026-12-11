ITEM: M1-CPU-02
CHANGELOG:
- M1-CPU-02: reactive CPU reads use delayed view only (null until reactFrames history); queue shortens for lower levels; shield-grab no longer sees live t.shielding
- TODO: M1-CPU-02: CPU only 5 updates old ... and human raises shield 60 away ... pass; guard parked 60 updates keeps passing
- Deviation: none
<<<<<<< SEARCH
  const delayed = M.delay.length >= rf ? M.delay.shift() : null;
=======
  while (M.delay.length > rf) M.delay.shift();   // M1-CPU-02: a lower level (smaller reactFrames) shortens the queue
  const delayed = M.delay.length >= rf ? M.delay.shift() : null;
>>>>>>> REPLACE
<<<<<<< SEARCH
  const view = delayed || t;   // use delayed if available, else current (own body always current)
=======
  const view = delayed;   // M1-CPU-02: reactive reads see the target as it was reactFrames ago, null until that much history exists; own body, spacing (dist / ad from t) and recovery stay live
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (c.onGround && ad < 75 && (t.shielding || (view && view.shielding) || (view && view.attackType && view.attackType.includes('special'))) && Math.random() < cpuLv().grab * 1.7) { inp.grabPressed = true; }
=======
    if (c.onGround && ad < 75 && ((view && view.shielding) || (view && view.attackType && view.attackType.includes('special'))) && Math.random() < cpuLv().grab * 1.7) { inp.grabPressed = true; }
>>>>>>> REPLACE
