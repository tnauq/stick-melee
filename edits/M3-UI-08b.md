ITEM: M3-UI-08b
CHANGELOG:
- pad stick deadzone setting settings.padDeadzone (10-30% steps), KEYS button, sanitize, sampleP1Input uses it
- TODO: M3-UI-08b: section 330 TODO line passes (padDeadzone 0.1/0.15/0.2/0.25/0.3, worn stick at 0.18 walks with default, stops with 0.2)
- Deviation: none
<<<<<<< SEARCH
  if (typeof raw.touchDeadzone === 'number' && raw.touchDeadzone >= 0 && raw.touchDeadzone <= 0.4) out.touchDeadzone = raw.touchDeadzone;
=======
  if (typeof raw.touchDeadzone === 'number' && raw.touchDeadzone >= 0 && raw.touchDeadzone <= 0.4) out.touchDeadzone = raw.touchDeadzone;
  if (typeof raw.padDeadzone === 'number' && raw.padDeadzone >= 0.05 && raw.padDeadzone <= 0.4) out.padDeadzone = Math.round(raw.padDeadzone * 100) / 100;   // M3-UI-08b (exact name; absent = STICK.deadzone)
>>>>>>> REPLACE
<<<<<<< SEARCH
      const dz = STICK.deadzone;
=======
      const dz = settings.padDeadzone ?? STICK.deadzone;   // M3-UI-08b
>>>>>>> REPLACE
<<<<<<< SEARCH
<button id="c-autoLC"></button></div>
=======
<button id="c-autoLC"></button><button id="c-paddz" style="min-width:0"></button></div>
>>>>>>> REPLACE
<<<<<<< SEARCH
  $('c-quality').textContent = 'Quality: ' +
=======
  $('c-paddz').textContent = 'Deadzone: ' + Math.round((settings.padDeadzone ?? STICK.deadzone) * 100) + '%';   // M3-UI-08b
  $('c-quality').textContent = 'Quality: ' +
>>>>>>> REPLACE
<<<<<<< SEARCH
bindTap('c-quality', () => { settings.quality = cycle(['high', 'low', 'auto'], settings.quality); resize(); refreshControls(); });   // M3-ART-04b
=======
bindTap('c-quality', () => { settings.quality = cycle(['high', 'low', 'auto'], settings.quality); resize(); refreshControls(); });   // M3-ART-04b
bindTap('c-paddz', () => { settings.padDeadzone = cycle([0.1, 0.15, 0.2, 0.25, 0.3], settings.padDeadzone ?? STICK.deadzone); refreshControls(); });   // M3-UI-08b
>>>>>>> REPLACE
<<<<<<< SEARCH
'c-autoLC', 'c-save'
=======
'c-autoLC', 'c-paddz', 'c-save'
>>>>>>> REPLACE
