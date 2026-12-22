ITEM: M4-DET-07b
Why: After stateHash (233), no desync dump exists. On mismatch we need a downloadable JSON of the last 60 updates' inputs + stateHash + snapshot, no upload.
Change: Add a ring buffer of 60 {inputs, stateHash} updated each frame. On forced mismatch (test injects), build JSON with frame, the 60, snapshot() before, and trigger download. Inputs from inState / actionInput.
Data: estimate 60 updates (1s at 60fps), JSON structure {frame, history, snap}.
Pitfall: do not upload anything; ring must not affect sim state; snapshot before the mismatch frame.
Done when: test can force desync at known frame and get the JSON containing the prior 60 inputs/hashes. Section TODO-PASS.
Edit sites: index.html (ring, mismatch handler, download), possibly src/sim for stateHash if needed.
ANCHOR from view/index-11.txt:
function simStep() {
  stepPlatforms();
  stepWind();

ANCHOR from view/index-13.txt:
function snapshot() {   // M4-DET-03a (exact name): the sim state as plain data (no presentation)
  const O = {
    players: players.map(p => { const { s, ...o } = p; return o; }),
