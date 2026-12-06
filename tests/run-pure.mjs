// Pure-module integrity + behavioral runner (M2-ENG-01)
import * as sim from '../src/sim/index.js';
import { FIGHTERS } from '../src/data/fighters.js';
import { attacks } from '../src/data/attacks.js';
import { STAGES } from '../src/data/stages.js';

let passes = 0, failures = 0;
function check(name, cond) {
  if (cond) { passes++; console.log('PASS  ' + name); }
  else { failures++; console.log('FAIL  ' + name); }
}

// Integrity
check('20+ sim exports', Object.keys(sim).length >= 20);
check('simStep is function', typeof sim.simStep === 'function');
check('startAttack is function', typeof sim.startAttack === 'function');
check('meleeKB is function', typeof sim.meleeKB === 'function');
check('hitTest is function', typeof sim.hitTest === 'function');
check('cpuThink is function', typeof sim.cpuThink === 'function');
check('startMatch is function', typeof sim.startMatch === 'function');

// Data
check('FIGHTERS has stick', !!FIGHTERS.stick);
check('stick weight 100', FIGHTERS.stick.weight === 100);
check('brick weight 125', FIGHTERS.brick.weight === 125);
check('zip weight 80', FIGHTERS.zip.weight === 80);
check('attacks has jab', !!attacks.jab);
check('jab dmg defined', attacks.jab.dmg > 0);
check('fsmash dmg > jab', attacks.fsmash.dmg > attacks.jab.dmg);
check('STAGES has battlefield', !!STAGES.battlefield);

// Behavioral (basic)
const p = { hp: 0, s: { weight: 100 } };
const kb = sim.meleeKB(p, 5, 10, 50);
check('meleeKB returns number', typeof kb === 'number' && kb > 0);
check('meleeKB scales with dmg', sim.meleeKB(p, 10, 10, 50) > kb);

console.log(`\nPure checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
