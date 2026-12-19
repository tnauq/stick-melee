ITEM: M2-ITM-00h
CHANGELOG:
- Added itemLastF to track last spawn frame so schedule survives skipped matchFrames in KO slowmo / training speed
- Spawn now uses due = matchFrames - itemLastF >= every, updates itemLastF on due, then spawns if under max
- Reset itemLastF = 0 in restartMatch
- TODO: M2-ITM-00h: first capsule at 300 without a KO, by 330 with a KO at 297 / 298 / 299; section 313 keeps passing
- Deviation: none
<<<<<<< SEARCH
let items = [], itemRng = mulberry32(3);   // M2-ITM-00a (exact names): live items (sim state); their own seeded stream, reset by restartMatch
=======
let items = [], itemRng = mulberry32(3), itemLastF = 0;   // M2-ITM-00a (exact names): live items (sim state); their own seeded stream, reset by restartMatch; M2-ITM-00h: last spawn frame
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (every && matchFrames % every === 0 && items.length < ITEM_MAX) { const s = platforms[Math.floor(itemRng() * platforms.length)], keys = Object.keys(ITEM_TYPES); spawnItem(keys[Math.floor(itemRng() * keys.length)], s.x + 20 + itemRng() * (s.w - 40), s.y - 150); }
=======
  const due = every > 0 && matchFrames - itemLastF >= every; if (due) itemLastF = matchFrames;   // M2-ITM-00h (exact name itemLastF): a spawn due on a skipped update comes on the next one
  if (due && items.length < ITEM_MAX) { const s = platforms[Math.floor(itemRng() * platforms.length)], keys = Object.keys(ITEM_TYPES); spawnItem(keys[Math.floor(itemRng() * keys.length)], s.x + 20 + itemRng() * (s.w - 40), s.y - 150); }
>>>>>>> REPLACE
<<<<<<< SEARCH
  matchFrames = 0; projectiles = []; items = []; itemRng = mulberry32(3);   // M2-ENG-03a M2-ITM-00a: the same item stream every match until M4-DET-03 makes the seed a match input
=======
  matchFrames = 0; projectiles = []; items = []; itemRng = mulberry32(3); itemLastF = 0;   // M2-ENG-03a M2-ITM-00a: the same item stream every match until M4-DET-03 makes the seed a match input; M2-ITM-00h
>>>>>>> REPLACE
