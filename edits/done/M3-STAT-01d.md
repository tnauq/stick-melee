ITEM: M3-STAT-01d
CHANGELOG:
- Added techTry / techOk counters for tumble landings (tech / techroll vs knockdown)
- Incremented in onLand non-training branch
- Saved with other stats
- TODO: M3-STAT-01d: tech rate counted
- Deviation: none
<<<<<<< SEARCH
const SAVE_STATS = ['played', 'wins', 'kos', 'falls', 'sds', 'dealt', 'taken', 'secs', 'lcTry', 'lcOk'];   // M3-STAT-01c
=======
const SAVE_STATS = ['played', 'wins', 'kos', 'falls', 'sds', 'dealt', 'taken', 'secs', 'lcTry', 'lcOk', 'techTry', 'techOk'];   // M3-STAT-01c M3-STAT-01d
>>>>>>> REPLACE
<<<<<<< SEARCH
  players.forEach(p => { p.stats = { kos: 0, falls: 0, sds: 0, dealt: 0, taken: 0, lcTry: 0, lcOk: 0 }; p.lastHitBy = -1; p.creditT = 0; p.groundT = 0; });   // M3-STAT-01c
=======
  players.forEach(p => { p.stats = { kos: 0, falls: 0, sds: 0, dealt: 0, taken: 0, lcTry: 0, lcOk: 0, techTry: 0, techOk: 0 }; p.lastHitBy = -1; p.creditT = 0; p.groundT = 0; });   // M3-STAT-01c M3-STAT-01d
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (p.techT > 0 || cpuTech) {
=======
        if (p.stats) p.stats.techTry++;   // M3-STAT-01d: a tumble landing (the training Tech option returned above)
        if (p.techT > 0 || cpuTech) {
          if (p.stats) p.stats.techOk++;   // M3-STAT-01d: teched (tech or tech roll)
>>>>>>> REPLACE
<<<<<<< SEARCH
if (gameMode !== 'training') { players.forEach(q => { if (isCpu(q) || !(q.fighter in saveData.played)) return; saveData.played[q.fighter]++; if (q.stocks > 0) saveData.wins[q.fighter]++; if (q.stats) { for (const k of ['kos', 'falls', 'sds', 'dealt', 'taken', 'lcTry', 'lcOk']) saveData[k][q.fighter] += Math.round(q.stats[k]); saveData.secs[q.fighter] += Math.round(matchFrames / 60); } }); writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }   // M3-STAT-01c
=======
if (gameMode !== 'training') { players.forEach(q => { if (isCpu(q) || !(q.fighter in saveData.played)) return; saveData.played[q.fighter]++; if (q.stocks > 0) saveData.wins[q.fighter]++; if (q.stats) { for (const k of ['kos', 'falls', 'sds', 'dealt', 'taken', 'lcTry', 'lcOk', 'techTry', 'techOk']) saveData[k][q.fighter] += Math.round(q.stats[k]); saveData.secs[q.fighter] += Math.round(matchFrames / 60); } }); writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }   // M3-STAT-01c M3-STAT-01d
>>>>>>> REPLACE
