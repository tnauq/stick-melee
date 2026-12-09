ITEM: M1-MOV-03b
CHANGELOG:
- Keyboard half-tilt modifier (default AltLeft / AltRight) halves stickX/Y for walk and tilts via STICK.kbHalf, disables dash and tap-jump while held.
- Added mod to KEYMAP_1P, KEYMAPS_2P, BIND_ACTIONS, Controls button, GAME_KEYS, and kbHalf: 0.5 to STICK.
- TODO: M1-MOV-03b: Left Alt + D = 2/3 walk within 0.02 for Stick/Brick/Zip, no dash/run; Alt + W stays grounded with input.up true; mod in BIND_ACTIONS with defaults.
- Deviation: none
<<<<<<< SEARCH
const STICK = { activeTouch: 0.12, deadzone: 0.15, move: 0.12, tilt: 0.35, smash: 0.6, cstick: 0.7, trigger: 0.3, button: 0.5 };
=======
const STICK = { activeTouch: 0.12, deadzone: 0.15, move: 0.12, tilt: 0.35, smash: 0.6, cstick: 0.7, trigger: 0.3, button: 0.5, kbHalf: 0.5 };
>>>>>>> REPLACE
<<<<<<< SEARCH
  cUp: ['Numpad8'], cLeft: ['Numpad4'], cRight: ['Numpad6'], cDown: ['Numpad2'] };
=======
  cUp: ['Numpad8'], cLeft: ['Numpad4'], cRight: ['Numpad6'], cDown: ['Numpad2'], mod: ['AltLeft'] };
>>>>>>> REPLACE
<<<<<<< SEARCH
  { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], jump: ['KeyI'], attack: ['KeyJ'], special: ['KeyK', 'KeyX'], shield: ['KeyL', 'ShiftLeft'], grab: ['KeyZ'] },
=======
  { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], jump: ['KeyI'], attack: ['KeyJ'], special: ['KeyK', 'KeyX'], shield: ['KeyL', 'ShiftLeft'], grab: ['KeyZ'], mod: ['AltLeft'] },
>>>>>>> REPLACE
<<<<<<< SEARCH
    shield: ['Numpad3', 'Slash', 'ShiftRight'], grab: ['Numpad0', 'Semicolon'] }
=======
    shield: ['Numpad3', 'Slash', 'ShiftRight'], grab: ['Numpad0', 'Semicolon'], mod: ['AltRight'] }
>>>>>>> REPLACE
<<<<<<< SEARCH
const BIND_ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'shield', 'grab', 'cUp', 'cLeft', 'cRight', 'cDown'];
=======
const BIND_ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'shield', 'grab', 'cUp', 'cLeft', 'cRight', 'cDown', 'mod'];
>>>>>>> REPLACE
<<<<<<< SEARCH
  let stickY = analog ? joyDy : ky;
=======
  let stickY = analog ? joyDy : ky;
  const halfTilt = !analog && any(KM.mod || []);   // M1-MOV-03b: keyboard modifier = half tilt (middle walk, no dash, no tap-jump)
  if (halfTilt) { stickX *= STICK.kbHalf; stickY *= STICK.kbHalf; }
>>>>>>> REPLACE
<<<<<<< SEARCH
    dash: analog ? Math.abs(stickX) > STICK.smash : S.kbDash,
=======
    dash: analog ? Math.abs(stickX) > STICK.smash : S.kbDash && !halfTilt,
>>>>>>> REPLACE
<<<<<<< SEARCH
  const tapJump = settings.tapJump !== false; const jump = (tapJump && (analog ? stickY < -STICK.smash : ky < 0)) || gpJump || !!T.jump || any(KM.jump || []);
=======
  const tapJump = settings.tapJump !== false; const jump = (tapJump && (analog ? stickY < -STICK.smash : ky < 0 && !halfTilt)) || gpJump || !!T.jump || any(KM.jump || []);
>>>>>>> REPLACE
<<<<<<< SEARCH
    <button id="c-cUp"></button><button id="c-cLeft"></button><button id="c-cRight"></button><button id="c-cDown"></button>
=======
    <button id="c-cUp"></button><button id="c-cLeft"></button><button id="c-cRight"></button><button id="c-cDown"></button><button id="c-mod"></button>
>>>>>>> REPLACE
<<<<<<< SEARCH
const GAME_KEYS = new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','KeyJ','KeyZ','KeyK','KeyX','KeyL','ShiftLeft','ShiftRight','Numpad0','Numpad1','Numpad2','Numpad3','Comma','Period','Slash','Semicolon']);
=======
const GAME_KEYS = new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','KeyJ','KeyZ','KeyK','KeyX','KeyL','ShiftLeft','ShiftRight','Numpad0','Numpad1','Numpad2','Numpad3','Comma','Period','Slash','Semicolon','AltLeft','AltRight']);
>>>>>>> REPLACE
