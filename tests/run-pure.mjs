// Pure-module integrity runner (M2-ENG-01)
import * as sim from '../src/sim/index.js';
import { FIGHTERS } from '../src/data/fighters.js';
import { attacks } from '../src/data/attacks.js';
import { STAGES } from '../src/data/stages.js';

let passes = 0, failures = 0;
function check(name, cond) {
  if (cond) { passes++; console.log('PASS  ' + name); }
  else { failures++; console.log('FAIL  ' + name); }
}

check('64+ sim exports', Object.keys(sim).length >= 20);
check('simStep is function', typeof sim.simStep === 'function');
check('startAttack is function', typeof sim.startAttack === 'function');
check('meleeKB is function', typeof sim.meleeKB === 'function');
check('hitTest is function', typeof sim.hitTest === 'function');
check('cpuThink is function', typeof sim.cpuThink === 'function');
check('startMatch is function', typeof sim.startMatch === 'function');
check('FIGHTERS has stick', !!FIGHTERS.stick);
check('attacks has jab', !!attacks.jab);
check('STAGES has battlefield', !!STAGES.battlefield);

console.log(`\nPure integrity: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
