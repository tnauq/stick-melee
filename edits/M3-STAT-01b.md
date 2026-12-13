ITEM: M3-STAT-01b
CHANGELOG:
- Added SAVE_STATS keys and extended sanitizeSave to clean kos/falls/sds/dealt/taken
- showOver adds rounded match stats from p.stats to lifetime saveData
- TODO: M3-STAT-01b: lifetime KOs / falls / SDs / damage per fighter in saveData
- Deviation: none
<<<<<<< SEARCH
function sanitizeSave(raw) {   // M3-SAVE-01b
=======
const SAVE_STATS = ['played', 'wins', 'kos', 'falls', 'sds', 'dealt', 'taken'];   // M3-STAT-01b (exact; the save file's key order)
function sanitizeSave(raw) {   // M3-SAVE-01b
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (!raw || typeof raw !== 'object') return { v: 1, played: zero(), wins: zero() };
  return { v: 1, played: clean(raw.played), wins: clean(raw.wins) };
=======
  const out = { v: 1 }; for (const k of SAVE_STATS) out[k] = clean(raw && typeof raw === 'object' ? raw[k] : null);   // M3-STAT-01b
  return out;
>>>>>>> REPLACE
<<<<<<< SEARCH
saveData.played[q.fighter]++; if (q.stocks > 0) saveData.wins[q.fighter]++;
=======
saveData.played[q.fighter]++; if (q.stocks > 0) saveData.wins[q.fighter]++; if (q.stats) for (const k of ['kos', 'falls', 'sds', 'dealt', 'taken']) saveData[k][q.fighter] += Math.round(q.stats[k]);   // M3-STAT-01b
>>>>>>> REPLACE
