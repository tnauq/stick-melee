PROPOSAL: M4-DET-03b
Lane: Lucas | After: M4-DET-03a
Why: section 345 snapshot uses JSON.stringify per frame which is too slow for a rewind history. ROADMAP M4-DET-03 needs a preallocated ring of 16 snapshots for fast capture and restore without per-frame allocation or JSON.
Change: preallocate SNAP_RING of 16 plain objects. snapshot() field-copies the current players/items/projectiles/frame into the next slot (mod 16). restoreFromRing(slot) field-copies back. Keep the JSON path until the ring is verified.
Data: 16 slots (estimate: ~0.25 s at 60 Hz). Target p95 of 600 snapshot+restore pairs (2 players + 4 items + 8 projectiles) under 0.2 ms in node.
Pitfall: must copy field values, not share object references; do not allocate inside the hot path.
Done when: 600 snapshot + restore pairs report p95 < 0.2 ms; section 345 round-trip still passes when restored from a ring slot.
Edit sites: helpers near restartMatch (view/index-10.txt); no overlap with open M2 items.
<<<<<<< ANCHOR view/index-10.txt
function restartMatch() {
=======
function restartMatch() {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
function simStep() {
=======
function simStep() {
>>>>>>> ANCHOR
