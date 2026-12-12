ITEM: M1-CPU-10c
CHANGELOG:
- Added training.oos option ('none'/'grab'/'roll'/'spotdodge'/'jump') for practising OoS on the training shield dummy
- TODO: M1-CPU-10c: pass (grab / roll > 30 away / spotdodge / jump within 3 updates of the shieldstun's end; 'none' still shields 20 updates later; default 'none', p-oos -> 'grab' "OoS: grab", startMatch resets, TRAINING_OOS, p-oos right after p-di)
- Deviation: none
<<<<<<< SEARCH
const training = { cpuMode: 'cpu', combo: 0, comboDmg: 0, lastMove: null, lc: { ok: 0, total: 0 }, speed: 1, speedAcc: 0, adv: null, tech: 'cpu', di: 'cpu' };
=======
const training = { cpuMode: 'cpu', combo: 0, comboDmg: 0, lastMove: null, lc: { ok: 0, total: 0 }, speed: 1, speedAcc: 0, adv: null, tech: 'cpu', di: 'cpu', oos: 'none' };
>>>>>>> REPLACE
<<<<<<< SEARCH
const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];
=======
const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];
const TRAINING_OOS = ['none', 'grab', 'roll', 'spotdodge', 'jump'];   // M1-CPU-10c: what a shield dummy does on the first update after a shieldstun ('none' = keep shielding)
>>>>>>> REPLACE
<<<<<<< SEARCH
  <button id="p-di" class="hidden">DI: cpu</button>
=======
  <button id="p-di" class="hidden">DI: cpu</button>
  <button id="p-oos" class="hidden">OoS: none</button>
>>>>>>> REPLACE
<<<<<<< SEARCH
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-menu'],
=======
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-di', 'p-oos', 'p-menu'],
>>>>>>> REPLACE
<<<<<<< SEARCH
  show('p-di', gameMode === 'training'); training.di = 'cpu'; { const b = document.getElementById('p-di'); if (b) b.textContent = 'DI: cpu'; }   // M1-CPU-10b
=======
  show('p-di', gameMode === 'training'); training.di = 'cpu'; { const b = document.getElementById('p-di'); if (b) b.textContent = 'DI: cpu'; }   // M1-CPU-10b
  show('p-oos', gameMode === 'training'); training.oos = 'none'; { const b = document.getElementById('p-oos'); if (b) b.textContent = 'OoS: none'; }   // M1-CPU-10c
>>>>>>> REPLACE
<<<<<<< SEARCH
bindTap('p-cpumode', () => {
=======
bindTap('p-oos', () => {   // M1-CPU-10c
  if (gameMode !== 'training') return;
  training.oos = TRAINING_OOS[(TRAINING_OOS.indexOf(training.oos) + 1) % TRAINING_OOS.length];
  const btn = document.getElementById('p-oos');
  if (btn) btn.textContent = 'OoS: ' + training.oos;
});
bindTap('p-cpumode', () => {
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (mode === 'shield') inp.shield = true;
=======
        if (mode === 'shield') {   // M1-CPU-10c: hold shield; the first update after a shieldstun does the OoS option once
          inp.shield = true;
          if (c.shieldStun > 0) M.oosArm = true;
          else if (M.oosArm) {
            M.oosArm = false; const d = Math.sign(t.x - c.x) || -c.facing, o = training.oos;
            if (o === 'grab') inp.grabPressed = true;
            else if (o === 'roll') { cpuStick(inp, -d, 0); inp.sideEdge = -d; }
            else if (o === 'spotdodge') { cpuStick(inp, 0, 1); inp.downEdge = true; }
            else if (o === 'jump') inp.jump = inp.jumpPressed = true;
          }
        }
>>>>>>> REPLACE
