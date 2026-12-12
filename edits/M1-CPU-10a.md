ITEM: M1-CPU-10a
CHANGELOG:
- Added training.tech option (cpu/none/place/left/right) for CPU tumble tech practice
- Added TRAINING_TECH constant, p-tech button, menu entry, startMatch reset, bindTap cycle
- In onLand tumble branch, training CPU uses the option instead of random roll (cpuTech line kept for non-training)
- TODO: M1-CPU-10a: 20/20 for each of left/right/place/none; default cpu, p-tech steps to none with label, startMatch resets, TRAINING_TECH, MENU_ITEMS.paused
- Deviation: none
<<<<<<< SEARCH
const training = { cpuMode: 'cpu', combo: 0, comboDmg: 0, lastMove: null, lc: { ok: 0, total: 0 }, speed: 1, speedAcc: 0, adv: null };
=======
const training = { cpuMode: 'cpu', combo: 0, comboDmg: 0, lastMove: null, lc: { ok: 0, total: 0 }, speed: 1, speedAcc: 0, adv: null, tech: 'cpu' };
>>>>>>> REPLACE
<<<<<<< SEARCH
const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];
=======
const TRAINING_PCTS = [0, 50, 100, 150, 200], TRAINING_SPEEDS = [1, 0.5, 0.25];
const TRAINING_TECH = ['cpu', 'none', 'place', 'left', 'right'];   // M1-CPU-10a: the training CPU's tech on tumble landings ('cpu' = its level's roll)
>>>>>>> REPLACE
<<<<<<< SEARCH
  <button id="p-cpumode" class="hidden">CPU: cpu</button>
=======
  <button id="p-cpumode" class="hidden">CPU: cpu</button>
  <button id="p-tech" class="hidden">Tech: cpu</button>
>>>>>>> REPLACE
<<<<<<< SEARCH
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-menu'],
=======
  paused: ['p-resume', 'p-restart', 'p-cpumode', 'p-reset', 'p-pct', 'p-speed', 'p-input', 'p-tech', 'p-menu'],
>>>>>>> REPLACE
<<<<<<< SEARCH
  show('p-cpumode', gameMode === 'training'); show('p-reset', gameMode === 'training'); show('p-pct', gameMode === 'training'); show('p-speed', gameMode === 'training'); training.speed = 1; training.speedAcc = 0;
=======
  show('p-cpumode', gameMode === 'training'); show('p-reset', gameMode === 'training'); show('p-pct', gameMode === 'training'); show('p-speed', gameMode === 'training'); training.speed = 1; training.speedAcc = 0;
  show('p-tech', gameMode === 'training'); training.tech = 'cpu'; { const b = document.getElementById('p-tech'); if (b) b.textContent = 'Tech: cpu'; }   // M1-CPU-10a
>>>>>>> REPLACE
<<<<<<< SEARCH
bindTap('p-cpumode', () => {
=======
bindTap('p-tech', () => {   // M1-CPU-10a
  if (gameMode !== 'training') return;
  training.tech = TRAINING_TECH[(TRAINING_TECH.indexOf(training.tech) + 1) % TRAINING_TECH.length];
  const btn = document.getElementById('p-tech');
  if (btn) btn.textContent = 'Tech: ' + training.tech;
});
bindTap('p-cpumode', () => {
>>>>>>> REPLACE
<<<<<<< SEARCH
    const cpuTech = isCpu(p) && Math.random() < cpuLv().tech * (p.cpu && p.cpu.frames > (cpuLv().reactFrames || 20) ? 1 : 0.6) * (fastApproach ? 1.3 : 1);
=======
    const cpuTech = isCpu(p) && Math.random() < cpuLv().tech * (p.cpu && p.cpu.frames > (cpuLv().reactFrames || 20) ? 1 : 0.6) * (fastApproach ? 1.3 : 1);
        const tt = gameMode === 'training' && isCpu(p) ? training.tech : 'cpu';   // M1-CPU-10a: the training Tech option replaces the roll
        if (tt !== 'cpu') {
          p.hitstun = 0; p.techT = 0;
          if (tt === 'none') { p.vx *= 0.3; startAction(p, 'knockdown'); shake = Math.max(shake, 3); return; }
          const d = tt === 'left' ? -1 : tt === 'right' ? 1 : 0;
          if (d) startAction(p, 'techroll', { dir: d }); else startAction(p, 'tech');
          emit('sfx', 'tech'); effects.push({ kind: 'ring', x: p.x, y: p.y + 30, t: 0, dur: 10, color: '#fff', r: 12 });
          return;
        }
>>>>>>> REPLACE
