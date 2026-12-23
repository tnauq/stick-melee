// How the CPU chooses moves (ROADMAP M2-CPU-*): shared numbers by level 1-10 and the input of every move. A fighter's own habits are its kit's `cpu` (DEV_RULES "Fighter kits").
export const CPU_EYE = [0, 0.05, 0.1, 0.15, 0.18, 0.35, 0.5, 0.75, 0.9, 0.97];   // chance that an attack is a chosen one (a move that will connect); else the old blind jab / forward tilt / aerial
export const CPU_COMBO = [0, 0, 0, 0, 0, 0.1, 0.2, 0.3, 0.7, 0.85];   // chance per hit that it follows its victim while the hitstun lasts
export const CPU_OUT = [0, 0, 0, 0.1, 0.2, 0.3, 0.45, 0.55, 0.65, 0.75];   // chance per blocked hit of the kit's own answer out of shield (`cpu.oos`)
export const CPU_READ = [0, 0, 0, 0, 0, 0.05, 0.12, 0.2, 0.3, 0.4];   // chance per enemy attack that a counter is ready for it (`cpu.b` rules with foe 'startup')
export const CPU_FETCH = [0, 0, 0.35, 0.5, 0.6, 0.7, 0.8, 0.88, 0.95, 1], FETCH_X = 200;   // M2-ITM-18: chance per item that it goes and gets it; how far it looks
// [stick x (1 = where it faces), stick y, button: a = A, c = C-stick, b = B]
export const CPU_PRESS = {
  jab: [0, 0, 'a'], ftilt: [0.5, 0, 'a'], utilt: [0, -0.5, 'a'], dtilt: [0, 0.5, 'a'], dashatk: [1, 0, 'a'], fsmash: [1, 0, 'c'], usmash: [0, -1, 'c'], dsmash: [0, 1, 'c'],
  'ftilt:up': [0.5, -0.4, 'a'], 'ftilt:down': [0.5, 0.4, 'a'], 'fsmash:up': [0.8, -0.6, 'c'], 'fsmash:down': [0.8, 0.6, 'c'],   // the angled versions, for kits that have them
  nair: [0, 0, 'a'], fair: [1, 0, 'c'], bair: [-1, 0, 'c'], uair: [0, -1, 'c'], dair: [0, 1, 'c'], nspecial: [0, 0, 'b'], sspecial: [1, 0, 'b'], uspecial: [0, -1, 'b'], dspecial: [0, 1, 'b'],
  'nspecial:go': [0, 0, 'b'],   // a punch that is wound up already (Golem)
};
export const CPU_GROUND = ['jab', 'ftilt', 'ftilt:up', 'ftilt:down', 'fsmash:up', 'fsmash:down', 'utilt', 'dtilt', 'fsmash', 'usmash', 'dsmash'], CPU_AIR = ['nair', 'fair', 'bair', 'uair', 'dair'];
