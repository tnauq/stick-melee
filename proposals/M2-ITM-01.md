PROPOSAL: M2-ITM-01
Lane: Harper | After: none
Why: Title has m-items button and settings.items sets spawn frequency via ITEM_FREQ, but no per-type enable (no settings.itemOn object keyed by ITEM_TYPES), and no dedicated navigable items screen; all types always eligible when frequency >0. Gap: cannot disable a type independently.
Change: add settings.itemOn = {} (default every key true) in SETTINGS_DEFAULTS and sanitizeSettings (boolean per known key, missing=true). New #items overlay screen with frequency cycle button + one toggle button per ITEM_TYPES key (pad/touch navigable like #controls). m-items opens it. In stepItems spawn, skip types where settings.itemOn[type] === false. 
Data: estimate (Melee item menu has toggles + frequency; no exact numbers needed for UI).
Pitfall: if itemOn absent or empty, treat all as on so existing tests stay green; do not change ITEM_FREQ values.
Done when: opening items screen from title, toggling a type off, then 1000 updates spawn zero of that type but frequency still controls rate of other types; pad can navigate the screen. G3/G4.
Edit sites: view/index-01.txt HTML for new overlay + button wiring; view/index-08.txt SETTINGS_DEFAULTS + sanitizeSettings; view/index-05.txt stepItems spawn filter; view/index-13.txt for open/refresh functions. No overlap with current open items (legs move, slope carry).
<<<<<<< ANCHOR view/index-01.txt
  <div class="row"><span class="lbl">Stage</span><button id="m-stage"></button><button id="m-hazards"></button><button id="m-items"></button></div>
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-05.txt
  if (due && items.length + projectiles.filter(q => q.item).length < ITEM_MAX) { const s = platforms[Math.floor(itemRng() * platforms.length)], keys = Object.keys(ITEM_TYPES); spawnItem(keys[Math.floor(itemRng() * keys.length)], s.x + 20 + itemRng() * (s.w - 40), s.y - 150); }
>>>>>>> ANCHOR

# CI CHECK 2026-12-20T06:19:07-06:00 OK (2 anchors unique, M2-ITM-01 is TODO)
