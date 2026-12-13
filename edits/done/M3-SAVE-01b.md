ITEM: M3-SAVE-01b
CHANGELOG:
- sanitizeSave + saveData + writeSave for sm.save (played/wins counters per fighter, recover from corrupt)
- showOver increments for human players and appends storage full warning
- TODO: M3-SAVE-01b: save object sanitizes, counters increment on game over, storage full flagged
- Deviation: none
<<<<<<< SEARCH
// CPU levels
=======
function sanitizeSave(raw) {   // M3-SAVE-01b
  const zero = () => { const o = {}; for (const k of FIGHTER_KEYS) o[k] = 0; return o; };
  const clean = (src) => { const o = zero(); if (src && typeof src === 'object') for (const k of FIGHTER_KEYS) { const v = src[k]; o[k] = typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0; } return o; };
  if (!raw || typeof raw !== 'object') return { v: 1, played: zero(), wins: zero() };
  return { v: 1, played: clean(raw.played), wins: clean(raw.wins) };
}
let saveData = sanitizeSave(null), storageFull = false;   // M3-SAVE-01b (exact names)
try { saveData = sanitizeSave(JSON.parse(localStorage.getItem(SAVE_KEYS.save) || 'null')); } catch (e) {}
function writeSave() { try { localStorage.setItem(SAVE_KEYS.save, JSON.stringify(saveData)); storageFull = false; } catch (e) { storageFull = true; } }
// CPU levels
>>>>>>> REPLACE
<<<<<<< SEARCH
  show('over', true); show('pausebtn', false);
=======
  if (gameMode !== 'training') { players.forEach(q => { if (isCpu(q) || !(q.fighter in saveData.played)) return; saveData.played[q.fighter]++; if (q.stocks > 0) saveData.wins[q.fighter]++; }); writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }   // M3-SAVE-01b
  show('over', true); show('pausebtn', false);
>>>>>>> REPLACE
