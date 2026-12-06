// Preload verification for pure-module harness (M2-ENG-01)
import * as sim from '../src/sim/index.js';
import * as data from '../src/data/fighters.js';

console.log('Pure-module preload OK');
console.log('sim exports:', Object.keys(sim).length);
console.log('data exports:', Object.keys(data).length);
console.log('Has simStep:', typeof sim.simStep);
console.log('Has startAttack:', typeof sim.startAttack);
console.log('Has meleeKB:', typeof sim.meleeKB);
