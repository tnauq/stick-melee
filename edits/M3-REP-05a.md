ITEM: M3-REP-05a
CHANGELOG:
- Added training savestates: 2 slots with saveState/loadState using snapshot/restore, keyboard keys T/Y/B/N, cleared on new match
- TODO: M3-REP-05a:
- Deviation: none
<<<<<<< SEARCH
function togglePause() {
  if (matchState === 'playing') { matchState = 'paused'; show('pause', true); }
  else if (matchState === 'paused') { matchState = 'playing'; show('pause', false); }
}
=======
let trainingStates = [null, null];   // M3-REP-05a (exact name): 2 training savestate slots (snapshot() objects)
const SAVESTATE_KEYS = { KeyT: ['save', 0], KeyY: ['load', 0], KeyB: ['save', 1], KeyN: ['load', 1] };   // M3-REP-05a (exact name)
function saveState(slot) {   // M3-REP-05a (exact name)
  if (gameMode !== 'training' || (matchState !== 'playing' && matchState !== 'paused')) return false;
  trainingStates[slot] = snapshot(); return true;
}
function loadState(slot) {   // M3-REP-05a (exact name): the training options and the pause state stay as they are
  const S = trainingStates[slot];
  if (!S || gameMode !== 'training' || (matchState !== 'playing' && matchState !== 'paused')) return false;
  const ms = matchState, keep = { cpuMode: training.cpuMode, speed: training.speed, tech: training.tech, di: training.di, oos: training.oos, recover: training.recover };
  restore(S); matchState = ms; Object.assign(training, keep); training.speedAcc = 0; return true;
}
function togglePause() {
  if (matchState === 'playing') { matchState = 'paused'; show('pause', true); }
  else if (matchState === 'paused') { matchState = 'playing'; show('pause', false); }
}
>>>>>>> REPLACE
<<<<<<< SEARCH
  gameMode = opts.mode || 'versus';
=======
  gameMode = opts.mode || 'versus';
  trainingStates = [null, null];   // M3-REP-05a: a new match starts with empty slots
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (e.code === 'KeyH' && !e.repeat) debugHitboxes = !debugHitboxes;
=======
  if (gameMode === 'training' && !e.repeat && SAVESTATE_KEYS[e.code]) {   // M3-REP-05a
    const [op, slot] = SAVESTATE_KEYS[e.code]; if (op === 'save') saveState(slot); else loadState(slot); return;
  }
  if (e.code === 'KeyH' && !e.repeat) debugHitboxes = !debugHitboxes;
>>>>>>> REPLACE
