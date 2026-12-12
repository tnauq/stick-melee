ITEM: M1-CPU-10b
CHANGELOG:
- Added training.di option ('cpu'/'none'/'in'/'out') for practising DI angles on the training CPU
- TODO: section 214 M1-CPU-10b: training DI option (in > none+5, out < none-5, none=45.0; p-di cycles, resets)
- Deviation: none

<<<<<<< SEARCH
const training = { cpuMode: 'cpu', combo: 0, comboDmg: 0, lastMove: null, lc: { ok: 0, total: 0 }, speed: 1, speedAcc: 0, adv: null, tech: 'cpu' };
const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];
=======
const training = { cpuMode: 'cpu', combo: 0, comboDmg: 0, lastMove: null, lc: { ok: 0, total: 0 }, speed: 1, speedAcc: 0, adv: null, tech: 'cpu', di: 'cpu' };
const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];
const TRAINING_DI = ['cpu', 'none', 'in', 'out'];   // M1-CPU-10b: the training CPU's DI ('cpu' = its level's dice; in / out = full stick toward / away from the opponent)
>>>>>>> REPLACE

<<<<<<< SEARCH
  <button id="p-tech" class="hidden">Tech: cpu</button>
  <button id="p-reset" class="hidden">Reset positions</button>
=======
  <button id="p-tech" class="hidden">Tech: cpu</button>
  <button id="p-di" class="hidden">DI: cpu</button>
  <button id="p-reset" class="hidden">Reset positions</button>
>>>>>>> REPLACE

<<<<<<< SEARCH
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-menu'],
=======
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-menu'],
>>>>>>> REPLACE

<<<<<<< SEARCH
  show('p-cpumode', gameMode === 'training'); show('p-reset', gameMode === 'training'); show('p-pct', gameMode === 'training'); show('p-speed', gameMode === 'training'); training.speed = 1; training.speedAcc = 0;
  show('p-tech', gameMode === 'training'); training.tech = 'cpu'; { const b = document.getElementById('p-tech'); if (b) b.textContent = 'Tech: cpu'; }   // M1-CPU-10a
=======
  show('p-cpumode', gameMode === 'training'); show('p-reset', gameMode === 'training'); show('p-pct', gameMode === 'training'); show('p-speed', gameMode === 'training'); training.speed = 1; training.speedAcc = 0;
  show('p-di', gameMode === 'training'); training.di = 'cpu'; { const b = document.getElementById('p-di'); if (b) b.textContent = 'DI: cpu'; }   // M1-CPU-10b
  show('p-tech', gameMode === 'training'); training.tech = 'cpu'; { const b = document.getElementById('p-tech'); if (b) b.textContent = 'Tech: cpu'; }   // M1-CPU-10a
>>>>>>> REPLACE

<<<<<<< SEARCH
bindTap('p-cpumode', () => {
  if (gameMode === 'training') {
=======
bindTap('p-di', () => {   // M1-CPU-10b
  if (gameMode !== 'training') return;
  training.di = TRAINING_DI[(TRAINING_DI.indexOf(training.di) + 1) % TRAINING_DI.length];
  const btn = document.getElementById('p-di');
  if (btn) btn.textContent = 'DI: ' + training.di;
});
bindTap('p-cpumode', () => {
  if (gameMode === 'training') {
>>>>>>> REPLACE

<<<<<<< SEARCH
  if (c.onGround) M.giveUp = false;
  if (c.action && c.action.type === 'respawn' && c.action.t >= 20) cpuStick(inp, 0, 0.5);   // M1-HIT-08: leave the respawn platform after 20 frames (stick down: drop, no drift)
=======
  if (c.onGround) M.giveUp = false;
  const tdi = gameMode === 'training' ? training.di : 'cpu';   // M1-CPU-10b: the training DI option replaces the level's DI (any cpuMode)
  if (tdi !== 'cpu' && c.diPending) { const td = Math.sign(t.x - c.x) || -c.facing; cpuStick(inp, tdi === 'in' ? td : tdi === 'out' ? -td : 0, 0); }
  if (c.action && c.action.type === 'respawn' && c.action.t >= 20) cpuStick(inp, 0, 0.5);   // M1-HIT-08: leave the respawn platform after 20 frames (stick down: drop, no drift)
>>>>>>> REPLACE
