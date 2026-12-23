PROPOSAL: M4-DET-07b
Lane: Harper | After: M4-DET-07a
Why: no ring of recent inputs + stateHash for desync dump; stateHash exists but no history or downloadable JSON on mismatch.
Change: add desyncRing array of 60 {inputs, hash} near stateHash; in simStep after stateHash push and shift; on forced mismatch (test sets a flag) build JSON with frame, 60 inputs, snapshot and trigger download via blob URL. Inputs from inState / actionInput.
Data: estimate, ring size 60 from ROADMAP M4-DET-07; no Melee source.
Pitfall: do not allocate every frame beyond the ring; keep pure, no network.
Done when: forced mismatch at known frame produces JSON with correct frame, 60 inputs matching the run, and snapshot; no NaN; existing hash tests pass.
Edit sites: view/index-15.txt near stateHash and snapshot; simStep in index-13.txt for the push. No overlap with open items.
<<<<<<< ANCHOR view/index-15.txt
function stateHash() {   // M4-DET-07a (exact name): FNV-1a over the sim fields snapshot() reads, no JSON
  hashH = 2166136261;
  hashVal(players, 's');
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-13.txt
function simStep() {
  if (matchState !== 'playing' && matchState !== 'paused') return;
>>>>>>> ANCHOR
