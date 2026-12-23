PROPOSAL: M4-DET-07b
Lane: Harper | After: M4-DET-07a
Why: no ring of recent inputs and stateHashes for desync diagnosis; on mismatch no downloadable dump of last 60 frames (owner decision 12: no upload).
Change: keep last 60 updates' inputs (from inState) and stateHash in a ring buffer; on forced mismatch build downloadable JSON {frame, ring, snap: snapshot()} via blob URL. Inputs read from inState (written by sampleP1Input / actionInput).
Data: estimate 60 (common desync window size).
Pitfall: ring must not affect determinism; only allocate/push when needed or always but pure.
Done when: test forces desync at known frame, gets JSON with prior inputs and pre-mismatch snapshot.
Edit sites: update or simStep (view/index-11.txt or index-12.txt), snapshot already in index-14.txt.
<<<<<<< ANCHOR view/index-14.txt
function snapshot() {   // M4-DET-03a (exact name): the sim state as plain data (no presentation)
  const O = {
=======
function snapshot() {   // M4-DET-03a (exact name): the sim state as plain data (no presentation)
  const O = {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-11.txt
function update() {
  if (matchState !== 'playing') return;
  simStep();
=======
function update() {
  if (matchState !== 'playing') return;
  simStep();
>>>>>>> ANCHOR
