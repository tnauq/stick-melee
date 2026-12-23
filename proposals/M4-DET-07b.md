PROPOSAL: M4-DET-07b
Lane: Benjamin | After: none
Why: no ring of recent inputs + stateHash for desync dump; stateHash exists but no last-60 buffer or downloadable JSON on mismatch (owner decision 12, no upload).
Change: add desyncRing array of {frame, inputs, hash, snap} length 60; on forced mismatch (test sets a flag or corrupts a field) call buildDesyncDump() that creates a Blob of JSON with frame, the 60 entries, and snapshot before, then trigger download via a temporary <a> link. Inputs read from inState / actionInput each update.
Data: estimate 60 updates (1 second at 60fps) as a practical desync window; source: typical rollback debug buffers.
Pitfall: do not upload anything; keep the dump local only. Do not allocate per frame outside the ring reuse.
Done when: a test forces a desync at frame 100, the download JSON contains the matching frame number and a snapshot whose stateHash matches the recorded one, and no network call occurs.
Edit sites: snapshot / stateHash area in view/index-15.txt (no open item touches the hash functions).
<<<<<<< ANCHOR view/index-15.txt
function snapshot() {   // M4-DET-03a (exact name): the sim state as plain data (no presentation)
  const O = {
    players: players.map(p => { const { s, ...o } = p; return o; }),
    projectiles, items, platforms, stageForm, matchFrames, frame, slowmo, countdown, matchState, suddenDeathOn, suddenDeathMsgT,
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-15.txt
function stateHash() {
  hashH = 2166136261;
  hashVal(players, 's');
  hashVal(projectiles); hashVal(items); hashVal(platforms);
>>>>>>> ANCHOR
