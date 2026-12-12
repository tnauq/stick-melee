ITEM: M1-CPU-10e
CHANGELOG:
- Added training.recover option ('none'/'high'/'low') for practising high/low recoveries on the training CPU
- Dummy offstage recovers when option set; high double-jumps immediately, low waits until 60 below stage top
- TODO: section 223 M1-CPU-10e: training Recover option (high lands never >20 below peak >=100 above; low >=60 below first; default none, p-rec cycles, resets)
- Deviation: none
<<<<<<< SEARCH
const training = { cpuMode: 'cpu', combo: 0, comboDmg: 0, lastMove: null, lc: { ok: 0, total: 0 }, speed: 1, speedAcc: 0, adv: null, tech: 'cpu', di: 'cpu', oos: 'none' };
const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];
=======
const training = { cpuMode: 'cpu', combo: 0, comboDmg: 0, lastMove: null, lc: { ok: 0, total: 0 }, speed: 1, speedAcc: 0, adv: null, tech: 'cpu', di: 'cpu', oos: 'none', recover: 'none' };
const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];
const TRAINING_RECOVER = ['none', 'high', 'low'];   // M1-CPU-10e: how a training CPU recovers ('none' = unchanged: a dummy does not recover)
>>>>>>> REPLACE
<<<<<<< SEARCH
  <button id="p-oos" class="hidden">OoS: none</button>
=======
  <button id="p-oos" class="hidden">OoS: none</button>
  <button id="p-rec" class="hidden">Recover: none</button>
>>>>>>> REPLACE
<<<<<<< SEARCH
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-oos', 'p-menu'],
=======
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-oos', 'p-rec', 'p-menu'],
>>>>>>> REPLACE
<<<<<<< SEARCH
  show('p-oos', gameMode === 'training'); training.oos = 'none'; { const b = document.getElementById('p-oos'); if (b) b.textContent = 'OoS: none'; }   // M1-CPU-10c
=======
  show('p-oos', gameMode === 'training'); training.oos = 'none'; { const b = document.getElementById('p-oos'); if (b) b.textContent = 'OoS: none'; }   // M1-CPU-10c
  show('p-rec', gameMode === 'training'); training.recover = 'none'; { const b = document.getElementById('p-rec'); if (b) b.textContent = 'Recover: none'; }   // M1-CPU-10e
>>>>>>> REPLACE
<<<<<<< SEARCH
bindTap('p-cpumode', () => {
=======
bindTap('p-rec', () => {   // M1-CPU-10e
  if (gameMode !== 'training') return;
  training.recover = TRAINING_RECOVER[(TRAINING_RECOVER.indexOf(training.recover) + 1) % TRAINING_RECOVER.length];
  const btn = document.getElementById('p-rec');
  if (btn) btn.textContent = 'Recover: ' + training.recover;
});
bindTap('p-cpumode', () => {
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (dummy) {
=======
  if (dummy && !(cpuOffstage && training.recover !== 'none')) {   // M1-CPU-10e: a training dummy offstage recovers when the Recover option is set
>>>>>>> REPLACE
<<<<<<< SEARCH
      if (c.vy > 0 && c.jumps > 0 && c.y > stage.y - 140) { inp.jump = inp.jumpPressed = true; }   // controlPlayer double-jumps (vy = s.dj, jumps--)
=======
      const rh = gameMode === 'training' ? training.recover : 'none', djY = rh === 'low' ? stage.y + 60 : rh === 'high' ? -Infinity : stage.y - 140, upY = rh === 'low' ? stage.y + 60 : stage.y - 60;   // M1-CPU-10e: high = double jump at once; low = wait 60 below the stage top
      if (c.vy > 0 && c.jumps > 0 && c.y > djY) { inp.jump = inp.jumpPressed = true; }   // controlPlayer double-jumps (vy = s.dj, jumps--)
>>>>>>> REPLACE
<<<<<<< SEARCH
      else if (c.vy > 1 && c.jumps === 0 && c.y > stage.y - 60 && !M.giveUp) {
        if (Math.random() < cpuLv().recoverFail) M.giveUp = true;   // Easy CPU sometimes misses its recovery
=======
      else if (c.vy > 1 && c.jumps === 0 && c.y > upY && !M.giveUp) {
        if (rh === 'none' && Math.random() < cpuLv().recoverFail) M.giveUp = true;   // Easy CPU sometimes misses its recovery (M1-CPU-10e: never with a Recover option)
>>>>>>> REPLACE
