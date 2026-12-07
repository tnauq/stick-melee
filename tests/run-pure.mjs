// Pure-module integrity + behavioral runner (M2-ENG-01 - expanded further)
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
check('applyHit is function', typeof sim.applyHit === 'function');
check('staledDamage is function', typeof sim.staledDamage === 'function');
check('controlPlayer is function', typeof sim.controlPlayer === 'function');
check('updatePlayer is function', typeof sim.updatePlayer === 'function');
check('hitlagFrames is function', typeof sim.hitlagFrames === 'function');
check('applyDI is function', typeof sim.applyDI === 'function');

// Data
check('FIGHTERS has stick', !!FIGHTERS.stick);
check('stick weight 100', FIGHTERS.stick.weight === 100);
check('brick weight 125', FIGHTERS.brick.weight === 125);
check('zip weight 80', FIGHTERS.zip.weight === 80);
check('attacks has jab', !!attacks.jab);
check('jab dmg defined', attacks.jab.dmg > 0);
check('fsmash dmg > jab', attacks.fsmash.dmg > attacks.jab.dmg);
check('STAGES has battlefield', !!STAGES.battlefield);
check('nair exists', !!attacks.nair);
check('uair exists', !!attacks.uair);
check('dair exists', !!attacks.dair);

// Behavioral (basic)
const p = { hp: 0, s: { weight: 100 } };
const kb = sim.meleeKB(0, 5, 10, 50);
check('meleeKB returns number', typeof kb === 'number' && kb > 0);
check('meleeKB scales with dmg', sim.meleeKB(0, 10, 10, 50) > kb);

// More pure behavioral
const players = [
  { id: 0, x: 400, y: 400, hp: 0, s: FIGHTERS.stick, facing: 1, onGround: true, jumps: 2, kbVx: 5, kbVy: -3 },
  { id: 1, x: 450, y: 400, hp: 0, s: FIGHTERS.stick, facing: -1, onGround: true, jumps: 2 }
];
sim.startAttack(players[0], 'jab');
check('startAttack sets type', players[0].attackType === 'jab');

const kb2 = sim.meleeKB(50, 8, 20, 100);
check('meleeKB higher at higher pct', kb2 > kb);

// staledDamage basic
const stale = sim.staledDamage(players[0], 'jab', 5);
check('staledDamage returns number', typeof stale === 'number' && stale > 0);

// hitlag
const hl = sim.hitlagFrames(12);
check('hitlagFrames returns number', typeof hl === 'number' && hl >= 3);

// applyDI smoke
sim.applyDI(players[0]);
check('applyDI runs without throw', true);

console.log(`\nPure checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
