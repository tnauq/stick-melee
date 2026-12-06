// Pure-module runner targeting 10% coverage (M2-ENG-01)
import * as sim from '../src/sim/index.js';
import { FIGHTERS } from '../src/data/fighters.js';
import { attacks } from '../src/data/attacks.js';

let passes = 0, failures = 0;
function check(name, cond) {
  if (cond) { passes++; console.log('PASS  ' + name); }
  else { failures++; console.log('FAIL  ' + name); }
}

// Integrity
check('sim has many exports', Object.keys(sim).length >= 20);
check('meleeKB is function', typeof sim.meleeKB === 'function');
check('startAttack is function', typeof sim.startAttack === 'function');
check('actionable is function', typeof sim.actionable === 'function');
check('hitTest is function', typeof sim.hitTest === 'function');
check('simStep is function', typeof sim.simStep === 'function');
check('applyHit is function', typeof sim.applyHit === 'function');
check('onLand is function', typeof sim.onLand === 'function');
check('deriveState is function', typeof sim.deriveState === 'function');
check('controlPlayer is function', typeof sim.controlPlayer === 'function');

// Behavioral
const p = { hp: 0, s: { weight: 100 }, hitstop: 0, hitstun: 0, action: null, attackFrame: 0, jumpsquat: 0, ledge: false, helpless: false };
check('actionable on fresh', sim.actionable(p) === true);
p.hitstun = 5;
check('not actionable in hitstun', sim.actionable(p) === false);
p.hitstun = 0;

const kb = sim.meleeKB(0, 5, 10, 50);
check('meleeKB > 0', kb > 0);
check('meleeKB scales', sim.meleeKB(0, 10, 10, 50) > kb);

check('FIGHTERS.stick.weight === 100', FIGHTERS.stick.weight === 100);
check('FIGHTERS.brick.weight === 125', FIGHTERS.brick.weight === 125);
check('FIGHTERS.zip.weight === 80', FIGHTERS.zip.weight === 80);

check('attacks.jab exists', !!attacks.jab);
check('attacks.jab.dmg > 0', attacks.jab.dmg > 0);

// More state
check('deriveState idle', sim.deriveState(p) === 'idle');
p.onGround = false;
check('deriveState air', sim.deriveState(p) === 'air');

console.log(`\nPure checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
