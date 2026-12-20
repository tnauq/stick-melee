export const KEYMAP_1P = { left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], jump: ['KeyI'],
  attack: ['KeyJ'], special: ['KeyK', 'KeyX'], shield: ['KeyL', 'ShiftLeft', 'ShiftRight'], grab: ['KeyZ'], lightShield: ['Semicolon'],
  cUp: ['Numpad8'], cLeft: ['Numpad4'], cRight: ['Numpad6'], cDown: ['Numpad2'], mod: ['AltLeft'] };
export const KEYMAPS_2P = [ // P1 has jump
  { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], jump: ['KeyI'], attack: ['KeyJ'], special: ['KeyK', 'KeyX'], shield: ['KeyL', 'ShiftLeft'], grab: ['KeyZ'], mod: ['AltLeft'] },
  { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], attack: ['Numpad1', 'Comma'], special: ['Numpad2', 'Period'],
    shield: ['Numpad3', 'Slash', 'ShiftRight'], grab: ['Numpad0', 'Semicolon'], mod: ['AltRight'] }
];
export const PAD_LAYOUTS = {
  gc:     { name: 'Classic', attack: [0], special: [2], jump: [1, 3], grab: [5] },   // Melee: A attack, B (left face) special, X/Y jump
  modern: { name: 'A/B swap', attack: [0], special: [1], jump: [2, 3], grab: [5] },   // most modern pads: right face button = special
};
