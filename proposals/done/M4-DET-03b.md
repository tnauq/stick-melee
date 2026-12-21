PROPOSAL: M4-DET-03b
Lane: Harper | After: M4-DET-03a
Why: snapshot() / restore() (view/index-10.txt) use JSON.parse(JSON.stringify) every call; 600 pairs at 2p + 4 items + 8 projectiles is slow (p95 > 0.2 ms). ROADMAP M4-DET-03 proper wants a ring of 16 preallocated snapshots, no JSON per frame, restore from any slot.
Change: add a ring of 16 plain objects (pre-filled with the shape of snapshot()), a write index, snapshotRing() that copies fields into the next slot (no JSON), restoreFrom(slot). Keep the existing snapshot/restore for compatibility; the ring is the fast path. Copy only sim fields (players without s, projectiles, items, platforms, stageForm, matchFrames, frame, slowmo, countdown, matchState, suddenDeath*, cpuRng.s, itemRng.s, itemLastF, training, inState, touchQ).
Data: estimate 16 slots (enough for 0.25 s at 60 fps without overwrite); copy is field-by-field Object.assign / array map, no JSON.
Pitfall: do not write presentation fields (particles, effects, blood, shake, screenFlash); do not allocate inside the hot path after the first fill; restore must setFighter after assigning player fields.
Done when: 600 snapshotRing + restoreFrom pairs (2 players, 4 items, 8 projectiles) have p95 < 0.2 ms in node; section 345's round-trip hashes match when restored from a ring slot; existing snapshot/restore still pass.
Edit sites: snapshot / restore in view/index-10.txt (after M4-DET-03a). No overlap with open items.
<<<<<<< ANCHOR view/index-10.txt
function snapshot() {   // M4-DET-03a (exact name): the sim state as plain data (no presentation)
  const O = {
    players: players.map(p => { const { s, ...o } = p; return o; }),
    projectiles, items, platforms, stageForm, matchFrames, frame, slowmo, countdown, matchState, suddenDeathOn, suddenDeathMsgT,
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-10.txt
function restore(snap) {   // M4-DET-03a (exact name): sets the sim back to a snapshot
  const S = JSON.parse(JSON.stringify(snap));
  players.forEach((p, i) => { for (const k of Object.keys(p)) delete p[k]; Object.assign(p, S.players[i]); setFighter(p, p.fighter); });
>>>>>>> ANCHOR

# CI CHECK 2026-12-21T12:16:49-06:00 OK (2 anchors unique, M4-DET-03b is TODO)
# REVIEWED 2026-12-21T14:34-06:00 -> Backlog 215 [READY] (rewritten: exact copyInto / snapshotRing / restoreFrom rules in 1 block; p95 measured relative to the JSON path in the same run instead of an absolute 0.2 ms; test section 365 also checks no JSON, no aliasing, slot reuse)
