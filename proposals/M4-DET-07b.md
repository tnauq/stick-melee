PROPOSAL: M4-DET-07b
Lane: Benjamin | After: M4-DET-07a
Why: After stateHash, need desync dump ring of last 60 inputs and hashes, downloadable JSON on mismatch without upload.
Change: Ring buffer in update, generate JSON with frame, ring, snapshot on desync.
Data: estimate 60 as ROADMAP.
Pitfall: client-side only, no network.
Done when: forced desync yields correct JSON.
Edit sites: update and stateHash.
<<<<<<< ANCHOR view/index-13.txt
function update() { const live = matchState === 'playing'; simStep(); if (!live) return;
>>>>>>> ANCHOR
