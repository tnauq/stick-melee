PROPOSAL: M4-DET-03a
Lane: Harper | After: M4-DET-02g
Why: no snapshot/restore of the full sim state exists. matchFrames, itemLastF, cpuRng[].s, itemRng.s, players, projectiles, items, platforms motion, and training fields cannot be saved and restored for deterministic replay or rewind.
Change: add snapshot() and restore(snap) (exact names) that copy only sim fields (per GDD Sim/presentation coupling table): players' sim props, projectiles, items, platforms' motion state, matchFrames, frame, slowmo, countdown, matchState, cpuRng[i].s, itemRng.s, itemLastF, training state. Exclude presentation (particles, effects, blood, screenFlash, etc.).
Data: estimate; derived from existing mulberry32 r.s and the fields already reset in restartMatch (view/index-12.txt).
Pitfall: including presentation fields or missing itemLastF / rng.s will make the hash mismatch after restore.
Done when: snapshot at update 600 of a CPU fuzz, run 300 more, restore, replay the same 300 inputs: identical state hash. All existing checks pass.
Edit sites: new functions near mulberry32 (index-09) and restartMatch (index-12); no overlap with open items.
<<<<<<< ANCHOR view/index-09.txt
function mulberry32(a) { const r = () => { r.s = (r.s + 0x6D2B79F5) >>> 0; let t = r.s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r.s = a >>> 0; return r; }   // M4-DET-01a (exact name): small seeded PRNG, values in [0, 1); M4-DET-02g (exact field): the stream's whole state is r.s, a uint32 a snapshot can save and set back
let cpuRng = [mulberry32(1), mulberry32(2)];   // M4-DET-01a (exact name): one stream per player slot; restartMatch reseeds both
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-12.txt
function restartMatch() {
  matchFrames = 0; projectiles = []; items = []; itemRng = mulberry32(3);   // M2-ENG-03a M2-ITM-00a: the same item stream every match until M4-DET-03 makes the seed a match input
  cpuRng = [0, 1].map(() => mulberry32((Math.random() * 4294967296) >>> 0));   // M4-DET-01a: new seeds each match (the one Math.random left in the sim; M4-DET-03 makes the seed a match input)
>>>>>>> ANCHOR
