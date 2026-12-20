PROPOSAL: M4-DET-03a
Lane: Harper | After: M4-DET-02g
Why: no snapshot() or restore(snap) exists. Sim state (players fields, projectiles, items, platforms motion, matchFrames, frame, slowmo, countdown, matchState, cpuRng[i].s, itemRng.s, itemLastF, training) cannot be saved/restored for rollback or savestates. Current restartMatch hard-resets everything.
Change: add function snapshot() that returns a plain object with JSON-cloned sim-only state (players minus presentation like trail/stats if needed, but include all sim fields from GDD table; projectiles; items; platforms' x/y/vx if moving; matchFrames, frame, slowmo, countdown, matchState, itemLastF, and {s: cpuRng[i].s} for each, itemRng.s). Add restore(snap) that assigns back, re-creates rng functions from .s if needed, and resets presentation counters that must match (e.g. hitstop remaining). Call sites none yet; test injects.
Data: estimate - follow GDD "Sim / presentation coupling" table; Melee rollback uses full sim snapshot (source: libmelee / SmashWiki rollback notes, not exact numbers).
Pitfall: do not snapshot presentation-only (particles, effects, blood, screenFlash, shake visual, trail); do not call Math.random; keep rng draws bit-identical after restore by setting .s exactly.
Done when: a test snapshots at update 600 of a CPU match, runs 300 more updates with recorded inputs, restores, re-runs the same 300: state hash identical (players x/y/vx/percent/action, items, matchFrames, rng.s).
Edit sites: new functions near mulberry32 / cpuRng (view/index-09.txt) and/or near restartMatch (view/index-12.txt); no overlap with open items (items button, pad deadzone).
<<<<<<< ANCHOR view/index-09.txt
function mulberry32(a) { const r = () => { r.s = (r.s + 0x6D2B79F5) >>> 0; let t = r.s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r.s = a >>> 0; return r; }   // M4-DET-01a (exact name): small seeded PRNG, values in [0, 1); M4-DET-02g (exact field): the stream's whole state is r.s, a uint32 a snapshot can save and set back
let cpuRng = [mulberry32(1), mulberry32(2)];   // M4-DET-01a (exact name): one stream per player slot; restartMatch reseeds both
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-05.txt
let items = [], itemRng = mulberry32(3), itemLastF = 0;   // M2-ITM-00a (exact names): live items (sim state); their own seeded stream, reset by restartMatch; M2-ITM-00h: last spawn frame
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-12.txt
function restartMatch() {
  matchFrames = 0; projectiles = []; items = []; itemRng = mulberry32(3); itemLastF = 0;   // M2-ENG-03a M2-ITM-00a: the same item stream every match until M4-DET-03 makes the seed a match input; M2-ITM-00h
  cpuRng = [0, 1].map(() => mulberry32((Math.random() * 4294967296) >>> 0));   // M4-DET-01a: new seeds each match (the one Math.random left in the sim; M4-DET-03 makes the seed a match input)
>>>>>>> ANCHOR

# CI CHECK 2026-12-19T18:19:37-06:00 OK (3 anchors unique, M4-DET-03a is TODO)
# REVIEWED 2026-12-19T20:50-06:00 -> Backlog [READY] 195 (rewritten: exact snapshot key list incl. inState, touch queues, training, platforms, stageForm, suddenDeath*; restore copies snap first, keeps the player objects, setFighter after assign; one anchor (above restartMatch) instead of 3; test section 345 with a scripted P1, Crane Yard, items, hazards; the draft had no SEARCH / REPLACE blocks and left inState and the touch queues out, so a re-run would diverge)
