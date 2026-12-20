PROPOSAL: M4-DET-03b
Lane: Benjamin | After: M4-DET-03a
Why: section 345 has a single snapshot on restartMatch; no ring, no preallocated objects, JSON not avoided for per-frame. Missing: snapshotRing array of 16, writeIndex, restoreFrom(slot).
Change: Add snapshotRing = new Array(16).fill(null); writeIndex = 0; in sim state. In restartMatch, after building snapshot, store to snapshotRing[writeIndex] = structuredClone or manual copy of players/projectiles/items/platforms/matchFrames/rngs, writeIndex = (writeIndex + 1) % 16. Add function restoreFrom(slot) that copies back from ring[slot] into current state. No JSON.
Data: estimate 16 slots (common for training savestates); p95 < 0.2 ms from node timing of 600 pairs.
Pitfall: structuredClone may not be available in all envs; use manual field copies. Don't overwrite live state mid-frame.
Done when: 600 snapshot+restore pairs with 2p + 4 items + 8 projs finish with p95 < 0.2ms in node; round-trip of section 345 succeeds from a ring slot.
Edit sites: restartMatch in view/index-12.txt (disjoint from current items); new functions near it.
<<<<<<< ANCHOR view/index-12.txt
function restartMatch() {
  matchFrames = 0; projectiles = []; items = []; itemRng = mulberry32(3); itemLastF = 0;   // M2-ENG-03a M2-ITM-00a: the same item stream every match until M4-DET-03 makes the seed a match input; M2-ITM-00h
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
let screenFlash = 0, impactT = 0, slowmo = 0, countdown = 0, lastFlashF = -999;   // lastFlashF: the frame of the last full-screen flash (M3-A11Y-02a)
>>>>>>> ANCHOR

# CI CHECK 2026-12-20T05:18:01-06:00 OK (2 anchors unique, M4-DET-03b is TODO)
