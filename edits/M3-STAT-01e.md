ITEM: M3-STAT-01e
CHANGELOG:
- Increment p.stats.moves[type] on successful startAttack.
- Init moves: {} in restartMatch stats.
- Sanitize and accumulate per-fighter move counts in save.
- TODO: M3-STAT-01e: move use counts stored and saved per fighter.
- Deviation: none
<<<<<<< SEARCH
  p.attackType = type;
  p.heavy = !!heavy;
=======
  p.attackType = type;
  if (p.stats && p.stats.moves) p.stats.moves[type] = (p.stats.moves[type] || 0) + 1;   // M3-STAT-01e: move use counts
  p.heavy = !!heavy;
>>>>>>> REPLACE
<<<<<<< SEARCH
  players.forEach(p => { p.stats = { kos: 0, falls: 0, sds: 0, dealt: 0, taken: 0, lcTry: 0, lcOk: 0, techTry: 0, techOk: 0 }; p.lastHitBy = -1; p.creditT = 0; p.groundT = 0; });   // M3-STAT-01c M3-STAT-01d
=======
  players.forEach(p => { p.stats = { kos: 0, falls: 0, sds: 0, dealt: 0, taken: 0, lcTry: 0, lcOk: 0, techTry: 0, techOk: 0, moves: {} }; p.lastHitBy = -1; p.creditT = 0; p.groundT = 0; });   // M3-STAT-01c M3-STAT-01d M3-STAT-01e
>>>>>>> REPLACE
<<<<<<< SEARCH
  const out = { v: 1 }; for (const k of SAVE_STATS) out[k] = clean(raw && typeof raw === 'object' ? raw[k] : null);   // M3-STAT-01b
  return out;
=======
  const out = { v: 1 }; for (const k of SAVE_STATS) out[k] = clean(raw && typeof raw === 'object' ? raw[k] : null);   // M3-STAT-01b
  out.moves = {};   // M3-STAT-01e: per fighter { move name in attacks: whole count >= 1 }
  for (const f of FIGHTER_KEYS) { out.moves[f] = {}; const src = raw && raw.moves && raw.moves[f]; if (src && typeof src === 'object') for (const k of Object.keys(src)) { const v = src[k]; if (k in attacks && typeof v === 'number' && Number.isFinite(v) && v >= 1) out.moves[f][k] = Math.floor(v); } }
  return out;
>>>>>>> REPLACE
<<<<<<< SEARCH
if (q.stocks > 0) saveData.wins[q.fighter]++; if (q.stats) { for (const k of ['kos', 'falls', 'sds', 'dealt', 'taken', 'lcTry', 'lcOk', 'techTry', 'techOk']) saveData[k][q.fighter] += Math.round(q.stats[k]); saveData.secs[q.fighter] += Math.round(matchFrames / 60); } }); writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }   // M3-STAT-01c M3-STAT-01d
=======
if (q.stocks > 0) saveData.wins[q.fighter]++; if (q.stats) { for (const k of ['kos', 'falls', 'sds', 'dealt', 'taken', 'lcTry', 'lcOk', 'techTry', 'techOk']) saveData[k][q.fighter] += Math.round(q.stats[k]); for (const k in q.stats.moves || {}) saveData.moves[q.fighter][k] = (saveData.moves[q.fighter][k] || 0) + q.stats.moves[k]; saveData.secs[q.fighter] += Math.round(matchFrames / 60); } }); writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }   // M3-STAT-01c M3-STAT-01d M3-STAT-01e
>>>>>>> REPLACE
