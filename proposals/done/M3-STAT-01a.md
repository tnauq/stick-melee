PROPOSAL: M3-STAT-01a
Lane: Benjamin | After: none
Why: saveData currently only tracks played and wins per fighter (M3-SAVE-01b, incremented in showOver). ROADMAP M3-STAT-01 wants per-fighter KOs, falls, self-destructs, damage dealt/taken. The sim knows the last hitter (lastHit or similar in applyHit / players) but does not count them at game over.
Change: Extend sanitizeSave / saveData with kos: {}, falls: {}, sd: {}, dmgDealt: {}, dmgTaken: {} (zeroed per FIGHTER_KEYS). In showOver, after the played/wins increment, also count: if a player has stocks <=0, determine cause (blast zone vs last hitter if not self). Add lastHitter field on players if missing (set in applyHit). Count at game over only.
Data: estimate; structure mirrors played/wins.
Pitfall: do not count training mode (already skipped); ensure last hitter is cleared on respawn.
Done when: after a match where P1 KOs P2, saveData.kos.stick (or whatever) is 1, played incremented; self-destruct counted in sd not kos.
Edit sites: sanitizeSave / writeSave / showOver in index-08.txt and index-12.txt.
<<<<<<< ANCHOR view/index-08.txt
function sanitizeSave(raw) {   // M3-SAVE-01b
  const zero = () => { const o = {}; for (const k of FIGHTER_KEYS) o[k] = 0; return o; };
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-12.txt
  if (gameMode !== 'training') { players.forEach(q => { if (isCpu(q) || !(q.fighter in saveData.played)) return; saveData.played[q.fighter]++; if (q.stocks > 0) saveData.wins[q.fighter]++; }); writeSave(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)'; }   // M3-SAVE-01b
>>>>>>> ANCHOR

# CI CHECK 2026-12-13T14:15:50-06:00 OK (2 anchors unique, M3-STAT-01a is TODO)
# REVIEWED 2026-12-13T14:34-06:00 -> items 54-56 (rewritten: credit kept in the sim (lastHitBy / creditT, ROADMAP M3-RULE-08 rule), counted at the stock loss, pummel credited; split into a = p.stats, b = saveData, c = play time + L-cancel rate; sections 262 / 263 / 265)
