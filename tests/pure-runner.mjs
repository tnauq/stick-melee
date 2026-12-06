// Aggressive pure-module runner (continuing)
import { pureBoot } from './pure-boot.mjs';

const ctx = await pureBoot();
const { sim, globals, FIGHTERS, attacks } = ctx;

let passes = 0, failures = 0;
function check(name, cond) {
  if (cond) { passes++; console.log('PASS  ' + name); }
  else { failures++; console.log('FAIL  ' + name); }
}

// Core function presence
check('simStep present', typeof sim.simStep === 'function');
check('startAttack present', typeof sim.startAttack === 'function');
check('meleeKB present', typeof sim.meleeKB === 'function');
check('actionable present', typeof sim.actionable === 'function');
check('hitTest present', typeof sim.hitTest === 'function');
check('cpuThink present', typeof sim.cpuThink === 'function');

// Basic behavior with supplied globals
const p = globals.players[0];
check('actionable on fresh player', sim.actionable(p) === true);
const kb = sim.meleeKB(p, 5, 10, 50);
check('meleeKB returns number', typeof kb === 'number');
check('meleeKB scales with dmg', sim.meleeKB(p, 15, 10, 50) > kb);

try {
  sim.startAttack(p, 'jab');
  check('startAttack(jab) no throw', true);
} catch (e) {
  check('startAttack(jab) no throw', false);
}

try {
  sim.hitTest(p, globals.players[1], attacks.jab);
  check('hitTest no throw', true);
} catch (e) {
  check('hitTest no throw', false);
}

console.log(`\nPure runner: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
