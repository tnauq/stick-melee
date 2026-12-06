// Expanded pure module integrity test (M2-ENG-01)
import { pureReady } from './modular-boot.js';

pureReady.then(async ({ sim, data }) => {
  const checks = [];
  checks.push(['sim exports > 20', Object.keys(sim).length > 20]);
  checks.push(['FIGHTERS has stick', !!data.FIGHTERS?.stick]);
  checks.push(['FIGHTERS has brick', !!data.FIGHTERS?.brick]);
  checks.push(['FIGHTERS has zip', !!data.FIGHTERS?.zip]);
  checks.push(['meleeKB is function', typeof sim.meleeKB === 'function']);
  checks.push(['hitTest is function', typeof sim.hitTest === 'function']);
  checks.push(['startAttack is function', typeof sim.startAttack === 'function']);
  checks.push(['cpuThink is function', typeof sim.cpuThink === 'function']);
  checks.push(['simStep is function', typeof sim.simStep === 'function']);
  checks.push(['startMatch is function', typeof sim.startMatch === 'function']);
  const kb = sim.meleeKB ? sim.meleeKB(50, 10, 20, 50, 100) : 0;
  checks.push(['meleeKB returns number', typeof kb === 'number' && kb > 0]);

  let passed = 0;
  checks.forEach(([name, ok]) => {
    if (ok) { passed++; console.log('PASS', name); }
    else console.log('FAIL', name);
  });
  console.log(`\n${passed}/${checks.length} pure integrity checks passed`);
  process.exit(passed === checks.length ? 0 : 1);
}).catch(err => {
  console.error('Pure load failed:', err);
  process.exit(1);
});
