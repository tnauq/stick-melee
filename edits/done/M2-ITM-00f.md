ITEM: M2-ITM-00f
CHANGELOG:
- Added m-items button to Stage row, cycles settings.items via ITEM_FREQ, updates label in refreshMenu, inserted into MENU_ITEMS.menu.
- TODO: M2-ITM-00f: Items button present, cycles Off/Very low/Low/Medium/High/Very high, label matches; m-hazards still works.
- Deviation: none
<<<<<<< SEARCH
  <div class="row"><span class="lbl">Stage</span><button id="m-stage"></button><button id="m-hazards"></button></div>
=======
  <div class="row"><span class="lbl">Stage</span><button id="m-stage"></button><button id="m-hazards"></button><button id="m-items"></button></div>
>>>>>>> REPLACE
<<<<<<< SEARCH
  $('m-hazards').textContent = 'Hazards: ' + (settings.hazards ? 'On' : 'Off');   // M2-STG-03c
=======
  $('m-hazards').textContent = 'Hazards: ' + (settings.hazards ? 'On' : 'Off');   // M2-STG-03c
  $('m-items').textContent = 'Items: ' + ({ off: 'Off', verylow: 'Very low', low: 'Low', medium: 'Medium', high: 'High', veryhigh: 'Very high' }[settings.items] || 'Off');   // M2-ITM-00f
>>>>>>> REPLACE
<<<<<<< SEARCH
  menu: ['m-p1', 'm-players', 'm-p2', 'm-lvl', 'm-stage', 'm-hazards', 'm-blood', 'm-sound', 'm-music', 'm-flash', 'm-shake', 'm-pad', 'm-controls', 'm-start', 'm-training'],
=======
  menu: ['m-p1', 'm-players', 'm-p2', 'm-lvl', 'm-stage', 'm-hazards', 'm-items', 'm-blood', 'm-sound', 'm-music', 'm-flash', 'm-shake', 'm-pad', 'm-controls', 'm-start', 'm-training'],
>>>>>>> REPLACE
<<<<<<< SEARCH
bindTap('m-hazards', () => { settings.hazards = !settings.hazards; });   // M2-STG-03c (bindTap refreshes the menu and saves)
=======
bindTap('m-hazards', () => { settings.hazards = !settings.hazards; });   // M2-STG-03c (bindTap refreshes the menu and saves)
bindTap('m-items', () => { settings.items = cycle(Object.keys(ITEM_FREQ), settings.items || 'off'); });   // M2-ITM-00f
>>>>>>> REPLACE
