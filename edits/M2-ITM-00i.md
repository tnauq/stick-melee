ITEM: M2-ITM-00i
CHANGELOG:
- stepItems spawn schedule now counts thrown item projectiles toward ITEM_MAX
- TODO: M2-ITM-00i: one thrown capsule, items + item projectiles never above 4, 4 ground items at the end
- Deviation: none
<<<<<<< SEARCH
  if (due && items.length < ITEM_MAX) { const s = platforms[Math.floor(itemRng() * platforms.length)], keys = Object.keys(ITEM_TYPES); spawnItem(keys[Math.floor(itemRng() * keys.length)], s.x + 20 + itemRng() * (s.w - 40), s.y - 150); }
=======
  if (due && items.length + projectiles.filter(q => q.item).length < ITEM_MAX) { const s = platforms[Math.floor(itemRng() * platforms.length)], keys = Object.keys(ITEM_TYPES); spawnItem(keys[Math.floor(itemRng() * keys.length)], s.x + 20 + itemRng() * (s.w - 40), s.y - 150); }
>>>>>>> REPLACE
