export const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];
export const TRAINING_RECOVER = ['none', 'high', 'low'];   // M1-CPU-10e: how a training CPU recovers ('none' = unchanged: a dummy does not recover)
export const TRAINING_OOS = ['none', 'grab', 'roll', 'spotdodge', 'jump'];   // M1-CPU-10c: what a shield dummy does on the first update after a shieldstun ('none' = keep shielding)
export const TRAINING_DI = ['cpu', 'none', 'in', 'out'];   // M1-CPU-10b: the training CPU's DI ('cpu' = its level's dice; in / out = full stick toward / away from the opponent)
export const TRAINING_TECH = ['cpu', 'none', 'place', 'left', 'right'];   // M1-CPU-10a: the training CPU's tech on tumble landings ('cpu' = its level's roll)
export const SAVESTATE_KEYS = { KeyT: ['save', 0], KeyY: ['load', 0], KeyB: ['save', 1], KeyN: ['load', 1] };   // M3-REP-05a (exact name)
export const KO_CALC_FRAMES = 180;   // M3-REP-05d: updates of launch the KO % calculator follows
