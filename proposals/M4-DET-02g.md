PROPOSAL: M4-DET-02g
Lane: Harper | After: none
Why: no snapshot/restore of pure sim state; mulberry32 is a closure so its state cannot be saved for deterministic restore after a fuzz.
Change: add snapshot() returning { players sim fields, projectiles, items, matchFrames, frame, slowmo, countdown, matchState, cpuRng state, itemRng state, training }; restore(snap) applies it. Change mulberry32 to return { a } object so state is serializable. Test: snapshot at update 600 of CPU fuzz, run 300, restore, rerun same inputs: identical hash.
Data: estimate (GDD Sim / presentation coupling table; standard PRNG state save).
Pitfall: do not snapshot presentation (particles, effects, shake, screenFlash); only sim fields. rng must be pure from its a value.
Done when: the restore after 300 updates matches the continued run's state hash; existing fuzzes still pass.
Edit sites: mulberry32 (index-09), new functions near simStep or util, restartMatch clear.
<<<<<<< ANCHOR view/index-09.txt
function mulberry32(a) {
  return function() {
    a |= 0; a = a + 0x6D2B79F5 | 0;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
function cpuRng() { return mulberry32(0x9e3779b9); }   // M4-DET-01a: seeded per match
>>>>>>> ANCHOR
