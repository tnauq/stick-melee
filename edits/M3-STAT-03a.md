ITEM: M3-STAT-03a
CHANGELOG:
- Added vs records (wins between fighter pairs) and matches-per-stage counters to saveData.
- TODO: M3-STAT-03a: versus records and stage matches counted in saveData
- Deviation: none
<<<<<<< SEARCH
  return out;
}
let saveData = sanitizeSave(null), storageFull = false;   // M3-SAVE-01b (exact names)
=======
  const R = raw && typeof raw === 'object' ? raw : {}, num = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
  out.vs = {}; for (const f of FIGHTER_KEYS) out.vs[f] = clean(R.vs && typeof R.vs === 'object' ? R.vs[f] : null);   // M3-STAT-03a: vs[winner][loser] = wins (exact names)
  out.stages = {}; for (const k of STAGE_KEYS) out.stages[k] = num(R.stages && typeof R.stages === 'object' ? R.stages[k] : 0);   // M3-STAT-03a: matches per stage
  return out;
}
let saveData = sanitizeSave(null), storageFull = false;   // M3-SAVE-01b (exact names)
>>>>>>> REPLACE
<<<<<<< SEARCH
writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }
=======
if (players.some(q => !isCpu(q))) { const w = players.filter(q => q.stocks > 0), l = players.find(q => q.stocks <= 0); if (w.length === 1 && l && saveData.vs[w[0].fighter] && l.fighter in saveData.vs[w[0].fighter]) saveData.vs[w[0].fighter][l.fighter]++; if (currentStage in saveData.stages) saveData.stages[currentStage]++; }   /* M3-STAT-03a */ writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }
>>>>>>> REPLACE
