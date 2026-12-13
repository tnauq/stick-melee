ITEM: M3-STAT-01b
CHANGELOG:
- Added SAVE_STATS constant and updated sanitizeSave to persist kos, falls, sds, dealt, taken from q.stats
- showOver now accumulates match stats into saveData for human players
- TODO: M3-STAT-01b: sanitizeSave loads old saves with zeros for new keys; showOver adds rounded stats after match
- Deviation: none
<<<<<<< SEARCH
function sanitizeSave(raw) {   // M3-SAVE-01b
  const zero = () => { const o = {}; for (const k of FIGHTER_KEYS) o[k] = 0; return o; };
=======
const SAVE_STATS = ['played', 'wins', 'kos', 'falls', 'sds', 'dealt', 'taken'];   // M3-STAT-01b (exact; the save file's key order)
function sanitizeSave(raw) {   // M3-SAVE-01b
  const zero = () => { const o = {}; for (const k of FIGHTER_KEYS) o[k] = 0; return o; };
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (!raw || typeof raw !== 'object') return { v: 1, played: zero(), wins: zero() };
  return { v: 1, played: clean(raw.played), wins: clean(raw.wins) };
=======
  const out = { v: 1 }; for (const k of SAVE_STATS) out[k] = clean(raw && typeof raw === 'object' ? raw[k] : null);   // M3-STAT-01b
  return out;
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (gameMode !== 'training') { players.forEach(q => { if (isCpu(q) || !(q.fighter in saveData.played)) return; saveData.played[q.fighter]++; if (q.stocks > 0) saveData.wins[q.fighter]++; }); writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }   // M3-SAVE-01b
=======
  if (gameMode !== 'training') { players.forEach(q => { if (isCpu(q) || !(q.fighter in saveData.played)) return; saveData.played[q.fighter]++; if (q.stocks > 0) saveData.wins[q.fighter]++; if (q.stats) for (const k of ['kos', 'falls', 'sds', 'dealt', 'taken']) saveData[k][q.fighter] += Math.round(q.stats[k]); }); writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }   // M3-SAVE-01b   // M3-STAT-01b
>>>>>>> REPLACE
