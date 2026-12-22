ITEM: M3-REP-05b
CHANGELOG:
- Added p-save and p-load buttons to the pause menu for training savestates (slot 0)
- Updated MENU_ITEMS.paused to include them
- show() them only in training mode from startMatch
- bindTap to saveState(0)/loadState(0) then togglePause to resume
- TODO: M3-REP-05b: p-save / p-load exist, shown in training, save then resume, load then resume; MENU_ITEMS golden ignores them
- Deviation: none
FILE: index.html
<<<<<<< SEARCH
  <button id="p-reset" class="hidden">Reset positions</button>
=======
  <button id="p-reset" class="hidden">Reset positions</button>
  <button id="p-save" class="hidden">Save state</button>
  <button id="p-load" class="hidden">Load state</button>
>>>>>>> REPLACE
FILE: src/data/menus.js
<<<<<<< SEARCH
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-oos', 'p-rec', 'p-menu'],
=======
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-save', 'p-load', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-oos', 'p-rec', 'p-menu'],
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
  trainingStates = [null, null];   // M3-REP-05a: a new match starts with empty slots
=======
  trainingStates = [null, null];   // M3-REP-05a: a new match starts with empty slots
  show('p-save', gameMode === 'training'); show('p-load', gameMode === 'training');   // M3-REP-05b
>>>>>>> REPLACE
<<<<<<< SEARCH
bindTap('p-menu', () => openMenu());
=======
bindTap('p-save', () => { if (saveState(0)) togglePause(); });   // M3-REP-05b: slot 0, then resume
bindTap('p-load', () => { if (loadState(0)) togglePause(); });   // M3-REP-05b
bindTap('p-menu', () => openMenu());
>>>>>>> REPLACE
