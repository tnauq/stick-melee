PROPOSAL: M4-DET-07b
Lane: Benjamin | After: none
Why: M4-DET-07 needs a desync dump: currently no ring of last 60 inputs + stateHash, no downloadable JSON on mismatch. stateHash (M4-DET-07a) is the prereq.
Change: Add a ring buffer (last 60) of {frame, inputs, stateHash, snapshot} in simStep or update. On forced mismatch (test injects different input at known frame), build JSON {frame, ring, preSnapshot} and trigger download (blob URL, no upload).
Data: estimate 60 updates from typical netplay rollback window; Melee has no exact desync dump but similar debug rings exist in community tools.
Pitfall: do not mutate live state when dumping; snapshot() must be pure; ring must wrap without growing unbounded.
Done when: a test forces desync at frame 100, JSON downloads with exact 60 prior inputs and matching stateHash; no network calls.
Edit sites: src/sim/ (new ring in simStep or dedicated dump.js), index.html download helper (presentation only). No overlap with open items.
<<<<<<< ANCHOR view/index-11.txt
function simStep() {
  // M2-ENG-01 pure path: this is the dual fallback
  if (typeof pureSimStep === 'function') return pureSimStep();
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/src-sim-hit-01.txt
export function meleeKB(percent, damage, weight, knockbackGrowth, baseKnockback, setKnockback) {
  // Melee formula (SmashWiki)
>>>>>>> ANCHOR
