ITEM: M3-STAT-01c
CHANGELOG:
- Added secs, lcTry, lcOk to SAVE_STATS and p.stats init
- Count aerial landings with lag as lcTry, successful L-cancels as lcOk
- Add matchFrames/60 secs to saveData on showOver for human fighters
- TODO: M3-STAT-01c: play time and L-cancel rate per fighter saved
- Deviation: none
<<<<<<< SEARCH
const SAVE_STATS = ['played', 'wins', 'kos', 'falls', 'sds', 'dealt', 'taken'];   // M3-STAT-01b (exact; the save file's key order)
=======
const SAVE_STATS = ['played', 'wins', 'kos', 'falls', 'sds', 'dealt', 'taken', 'secs', 'lcTry', 'lcOk'];   // M3-STAT-01c
>>>>>>> REPLACE
<<<<<<< SEARCH
  players.forEach(p => { p.stats = { kos: 0, falls: 0, sds: 0, dealt: 0, taken: 0 }; p.lastHitBy = -1; p.creditT = 0; p.groundT = 0; });   // M3-STAT-01a (exact names)
=======
  players.forEach(p => { p.stats = { kos: 0, falls: 0, sds: 0, dealt: 0, taken: 0, lcTry: 0, lcOk: 0 }; p.lastHitBy = -1; p.creditT = 0; p.groundT = 0; });   // M3-STAT-01c
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (gameMode === 'training' && !isCpu(p)) training.lc.total++;
=======
    if (p.stats) p.stats.lcTry++;   // M3-STAT-01c: an aerial landing with landing lag
    if (gameMode === 'training' && !isCpu(p)) training.lc.total++;
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (p.lcancelT > 0) { lag = Math.ceil(lag / 2); p.flash = 6; p.lcancels = (p.lcancels || 0) + 1; if (gameMode === 'training' && !isCpu(p)) training.lc.ok++; emit('sfx', 'lcancel'); }
=======
    if (p.lcancelT > 0) { lag = Math.ceil(lag / 2); p.flash = 6; p.lcancels = (p.lcancels || 0) + 1; if (p.stats) p.stats.lcOk++; if (gameMode === 'training' && !isCpu(p)) training.lc.ok++; emit('sfx', 'lcancel'); }
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (gameMode !== 'training') { players.forEach(q => { if (isCpu(q) || !(q.fighter in saveData.played)) return; saveData.played[q.fighter]++; if (q.stocks > 0) saveData.wins[q.fighter]++; if (q.stats) for (const k of ['kos', 'falls', 'sds', 'dealt', 'taken']) saveData[k][q.fighter] += Math.round(q.stats[k]); }); writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }   // M3-SAVE-01b   // M3-STAT-01b
=======
  if (gameMode !== 'training') { players.forEach(q => { if (isCpu(q) || !(q.fighter in saveData.played)) return; saveData.played[q.fighter]++; if (q.stocks > 0) saveData.wins[q.fighter]++; if (q.stats) { for (const k of ['kos', 'falls', 'sds', 'dealt', 'taken', 'lcTry', 'lcOk']) saveData[k][q.fighter] += Math.round(q.stats[k]); saveData.secs[q.fighter] += Math.round(matchFrames / 60); } }); writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }   // M3-STAT-01c
>>>>>>> REPLACE
