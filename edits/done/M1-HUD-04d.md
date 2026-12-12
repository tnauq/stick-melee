ITEM: M1-HUD-04d
CHANGELOG:
- Added inputDisplay setting (default true) and sanitize support.
- Added p-input pause menu button, MENU_ITEMS, startMatch show and bindTap toggle for training input display.
- Wrapped training HUD input line in if (settings.inputDisplay) and added stick position box (4x4 dot).
- TODO: section 207's M1-HUD-04d: TODO line passes (default on: "In:" text and the dot at (40, 168) with the stick right; p-input turns both off, label "Inputs: off", and on again; sanitizeSettings keeps a boolean, default true; p-input right after p-speed in MENU_ITEMS.paused); the other M1-HUD-04 checks keep passing.
- Deviation: none
<<<<<<< SEARCH
const SETTINGS_DEFAULTS = { p1: 'stick', p2: 'stick', level: 1, blood: true, sound: true, players: 1, stage: 'battlefield', padLayout: 'gc', music: 1, settingsVersion: 1, tapJump: true };
=======
const SETTINGS_DEFAULTS = { p1: 'stick', p2: 'stick', level: 1, blood: true, sound: true, players: 1, stage: 'battlefield', padLayout: 'gc', music: 1, settingsVersion: 1, tapJump: true, inputDisplay: true };
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (typeof raw.tapJump === 'boolean') out.tapJump = raw.tapJump;
=======
  if (typeof raw.tapJump === 'boolean') out.tapJump = raw.tapJump;
  if (typeof raw.inputDisplay === 'boolean') out.inputDisplay = raw.inputDisplay;   // M1-HUD-04d
>>>>>>> REPLACE
<<<<<<< SEARCH
  <button id="p-speed" class="hidden">Speed: x1</button>
=======
  <button id="p-speed" class="hidden">Speed: x1</button>
  <button id="p-input" class="hidden">Inputs: on</button>
>>>>>>> REPLACE
<<<<<<< SEARCH
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-menu'],
=======
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-menu'],
>>>>>>> REPLACE
<<<<<<< SEARCH
  show('p-cpumode', gameMode === 'training'); show('p-reset', gameMode === 'training'); show('p-pct', gameMode === 'training'); show('p-speed', gameMode === 'training'); training.speed = 1; training.speedAcc = 0;
=======
  show('p-cpumode', gameMode === 'training'); show('p-reset', gameMode === 'training'); show('p-pct', gameMode === 'training'); show('p-speed', gameMode === 'training'); training.speed = 1; training.speedAcc = 0;
  show('p-input', gameMode === 'training'); { const b = document.getElementById('p-input'); if (b) b.textContent = 'Inputs: ' + (settings.inputDisplay ? 'on' : 'off'); }   // M1-HUD-04d
>>>>>>> REPLACE
<<<<<<< SEARCH
bindTap('p-cpumode', () => {
=======
bindTap('p-input', () => {   // M1-HUD-04d: training input display on / off (bindTap saves the settings)
  settings.inputDisplay = !settings.inputDisplay;
  const btn = document.getElementById('p-input');
  if (btn) btn.textContent = 'Inputs: ' + (settings.inputDisplay ? 'on' : 'off');
});
bindTap('p-cpumode', () => {
>>>>>>> REPLACE
<<<<<<< SEARCH
    const hum = players.find(p => !isCpu(p)) || players[0];
=======
    if (settings.inputDisplay) {   // M1-HUD-04d
    const hum = players.find(p => !isCpu(p)) || players[0];
>>>>>>> REPLACE
<<<<<<< SEARCH
    ctx.fillText(`In: ${stick} ${btns||'-'}${extra}`, 12, 146);
=======
    ctx.fillText(`In: ${stick} ${btns||'-'}${extra}`, 12, 146);
        ctx.strokeStyle = '#fff'; ctx.strokeRect(12, 154, 32, 32);   // M1-HUD-04d: stick box; the dot is the stick position
        ctx.fillRect(28 + (ii.stickX || 0) * 14 - 2, 170 + (ii.stickY || 0) * 14 - 2, 4, 4);
        }
>>>>>>> REPLACE
