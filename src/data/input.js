export const KEYMAP_BRAWLHALLA = {
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  up: ['KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
  jump: ['Space'],
  attack: ['KeyJ'],
  special: ['KeyK'],
  shield: ['KeyL'],
  grab: ['KeyH'],
  lightShield: ['Semicolon'],
  cUp: ['Numpad8'],
  cLeft: ['Numpad4'],
  cRight: ['Numpad6'],
  cDown: ['Numpad2'],
  mod: ['AltLeft']
};
export const KEYMAP_MELEE = {
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  up: ['KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
  jump: ['KeyI'],
  attack: ['KeyJ'],
  special: ['KeyK', 'KeyX'],
  shield: ['KeyL', 'ShiftLeft', 'ShiftRight'],
  grab: ['KeyZ'],
  lightShield: ['Semicolon'],
  cUp: ['Numpad8'],
  cLeft: ['Numpad4'],
  cRight: ['Numpad6'],
  cDown: ['Numpad2'],
  mod: ['AltLeft']
};
export const KEYMAP_1P = KEYMAP_BRAWLHALLA; // default for first-time PC players
export const KEYMAPS_2P = [ // P1 has jump
  { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], jump: ['KeyI'], attack: ['KeyJ'], special: ['KeyK', 'KeyX'], shield: ['KeyL', 'ShiftLeft'], grab: ['KeyZ'], mod: ['AltLeft'] },
  { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], attack: ['Numpad1', 'Comma'], special: ['Numpad2', 'Period'],
    shield: ['Numpad3', 'Slash', 'ShiftRight'], grab: ['Numpad0', 'Semicolon'], mod: ['AltRight'] }
];
export const PAD_LAYOUTS = {
  gc:     { name: 'Classic', attack: [0], special: [2], jump: [1, 3], grab: [5] },   // Melee: A attack, B (left face) special, X/Y jump
  modern: { name: 'A/B swap', attack: [0], special: [1], jump: [2, 3], grab: [5] },   // most modern pads: right face button = special
};
export const BIND_ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'shield', 'lightShield', 'grab', 'cUp', 'cLeft', 'cRight', 'cDown', 'mod'];
export const BIND_SETS = ['1p', '2p0', '2p1', 'pad'], BIND_SET_NAMES = { '1p': '1P keyboard', '2p0': 'P1 (2P)', '2p1': 'P2 (2P)', pad: 'Pad' };
export const PAD_BIND_ACTIONS = ['attack', 'special', 'jump', 'grab'];   // M1-INP-02c: pad actions a player can rebind (standard-mapping button indices)
export const NO_KEYS = Object.fromEntries(BIND_ACTIONS.concat(Object.keys(KEYMAP_1P)).map(a => [a, []]));   // M3-ENG-01: a third or fourth person has a pad only
export const TOUCH_BUFFER = 3;
export const GAME_KEYS = new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','KeyJ','KeyZ','KeyK','KeyX','KeyL','KeyH','Space','ShiftLeft','ShiftRight','Numpad0','Numpad1','Numpad2','Numpad3','Comma','Period','Slash','Semicolon','AltLeft','AltRight']);
