ITEM: M2-STG-03c
CHANGELOG:
- Added Hazards toggle button on title screen next to Stage
- refreshMenu shows Hazards: On/Off from settings.hazards (absent = Off)
- bindTap toggles settings.hazards and refreshes
- Added m-hazards to MENU_ITEMS.menu
- TODO: M2-STG-03c: hazards button toggles settings.hazards, label On/Off, absent starts Off
- Deviation: none
<<<<<<< SEARCH
<div class="row"><span class="lbl">Stage</span><button id="m-stage"></button></div>
=======
<div class="row"><span class="lbl">Stage</span><button id="m-stage"></button><button id="m-hazards"></button></div>
>>>>>>> REPLACE
<<<<<<< SEARCH
  $('m-stage').textContent = (STAGES[settings.stage] || STAGES.battlefield).name;
=======
  $('m-stage').textContent = (STAGES[settings.stage] || STAGES.battlefield).name;
  $('m-hazards').textContent = 'Hazards: ' + (settings.hazards ? 'On' : 'Off');   // M2-STG-03c
>>>>>>> REPLACE
<<<<<<< SEARCH
bindTap('m-shake', () => { settings.shake = cycle([100, 50, 0], settings.shake == null ? 100 : settings.shake); });
=======
bindTap('m-shake', () => { settings.shake = cycle([100, 50, 0], settings.shake == null ? 100 : settings.shake); });
bindTap('m-hazards', () => { settings.hazards = !settings.hazards; });   // M2-STG-03c (bindTap refreshes the menu and saves)
>>>>>>> REPLACE
<<<<<<< SEARCH
  menu: ['m-p1', 'm-players', 'm-p2', 'm-lvl', 'm-stage', 'm-blood', 'm-sound', 'm-music', 'm-flash', 'm-shake', 'm-pad', 'm-controls', 'm-start', 'm-training'],
=======
  menu: ['m-p1', 'm-players', 'm-p2', 'm-lvl', 'm-stage', 'm-hazards', 'm-blood', 'm-sound', 'm-music', 'm-flash', 'm-shake', 'm-pad', 'm-controls', 'm-start', 'm-training'],
>>>>>>> REPLACE
