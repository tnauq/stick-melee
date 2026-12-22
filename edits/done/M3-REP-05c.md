ITEM: M3-REP-05c
CHANGELOG:
- Added training frame step: stepFrame() runs one update while paused, KeyF, p-step button
- TODO: M3-REP-05c: TODO line passes
- Deviation: none
FILE: index.html
<<<<<<< SEARCH
  <button id="p-load" class="hidden">Load state</button>
=======
  <button id="p-load" class="hidden">Load state</button>
  <button id="p-step" class="hidden">Frame step</button>
>>>>>>> REPLACE
FILE: src/data/menus.js
<<<<<<< SEARCH
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-save', 'p-load', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-oos', 'p-rec', 'p-menu'],
=======
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-save', 'p-load', 'p-step', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-oos', 'p-rec', 'p-menu'],
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
  show('p-save', gameMode === 'training'); show('p-load', gameMode === 'training');   // M3-REP-05b
=======
  show('p-save', gameMode === 'training'); show('p-load', gameMode === 'training');   // M3-REP-05b
  show('p-step', gameMode === 'training');   // M3-REP-05c
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
function togglePause() {
=======
function stepFrame() {   // M3-REP-05c (exact name): training frame advance: exactly one sim update while paused
  if (gameMode !== 'training' || matchState !== 'paused') return false;
  const sp = training.speed; training.speed = 1; matchState = 'playing';
  update();
  training.speed = sp; if (matchState === 'playing') matchState = 'paused';
  show('pause', false); return true;   // the match stays paused; the menu hides so the step can be seen (Escape / the pause button resume)
}
function togglePause() {
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
  if (e.code === 'KeyH' && !e.repeat) debugHitboxes = !debugHitboxes;
=======
  if (e.code === 'KeyF' && gameMode === 'training' && matchState === 'paused') { stepFrame(); return; }   // M3-REP-05c
  if (e.code === 'KeyH' && !e.repeat) debugHitboxes = !debugHitboxes;
>>>>>>> REPLACE
FILE: index.html
<<<<<<< SEARCH
bindTap('p-menu', () => openMenu());
=======
bindTap('p-step', () => stepFrame());   // M3-REP-05c: one update, stays paused
bindTap('p-menu', () => openMenu());
>>>>>>> REPLACE
