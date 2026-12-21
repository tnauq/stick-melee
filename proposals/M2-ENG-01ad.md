PROPOSAL: M2-ENG-01ad
Lane: Benjamin | After: none
Why: section for world constants (WORLD_W, WORLD_H, BLAST_TOP, gravity, maxFall etc.) are still inline in index.html view/index-01.txt. ROADMAP M2-ENG-01 continues the split of pure data to modules.
Change: move the base world and physics constants (WORLD_W to airAccel) into src/data/world.js or extend const.js, export them, import in index.html, replace with comment stubs.
Data: values are game-specific estimates matching Melee-like feel (gravity 0.72 etc.), no exact Melee source needed for this data move.
Pitfall: do not move functions that read live state; only pure const declarations. Keep import order so no TDZ.
Done when: the constants are exported from the module, imported, no local declarations, hash or golden matches, tests pass, page loads.
Edit sites: view/index-01.txt around the WORLD_W declarations; no overlap with current open items (hit math, binds).
<<<<<<< ANCHOR view/index-01.txt
const WORLD_W = 1600;
const WORLD_H = 900;
const BLAST_TOP = -120;
const gravity = 0.72;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
const maxFall = 14.5;
const fastFall = 18.0;
const groundFriction = 0.78;
const airFriction = 0.98;
>>>>>>> ANCHOR
