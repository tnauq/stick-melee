// Pure-module runner targeting ~110% of prior pure surface (M2-ENG-01 next Go)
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
check('exports >= 60', Object.keys(sim).length >= 60);
check('chooseAttack fn', typeof sim.chooseAttack === 'function');
check('sampleP1Input fn', typeof sim.sampleP1Input === 'function');

// chooseAttack air/ground
const airP = { onGround: false };
check('chooseAttack air up uair', sim.chooseAttack(airP, { up: true }, 'atk', false) === 'uair');
check('chooseAttack air down dair', sim.chooseAttack(airP, { down: true }, 'atk', false) === 'dair');
check('chooseAttack air none nair', sim.chooseAttack(airP, {}, 'atk', false) === 'nair');
const gndP = { onGround: true };
check('chooseAttack ground up utilt', sim.chooseAttack(gndP, { up: true }, 'atk', false) === 'utilt');
check('chooseAttack ground down dtilt', sim.chooseAttack(gndP, { down: true }, 'atk', false) === 'dtilt');
check('chooseAttack ground none jab', sim.chooseAttack(gndP, {}, 'atk', false) === 'jab');

// sampleP1Input stub
const samp = sim.sampleP1Input({}, 0);
check('sampleP1Input returns object', typeof samp === 'object');
check('sampleP1Input has move', 'move' in samp);
check('sampleP1Input has jump', 'jump' in samp);
check('sampleP1Input has attack', 'attack' in samp);

// Attacks recovery completeness
check('jab recovery 4', attacks.jab.recovery === 4);
check('jab2 recovery 5', attacks.jab2.recovery === 5);
check('ftilt recovery 8', attacks.ftilt.recovery === 8);
check('utilt recovery 9', attacks.utilt.recovery === 9);
check('dtilt recovery 7', attacks.dtilt.recovery === 7);
check('nair recovery 8', attacks.nair.recovery === 8);
check('fair recovery 10', attacks.fair.recovery === 10);
check('bair recovery 12', attacks.bair.recovery === 12);
check('uair recovery 9', attacks.uair.recovery === 9);
check('dair recovery 14', attacks.dair.recovery === 14);
check('fsmash recovery 16', attacks.fsmash.recovery === 16);
check('usmash recovery 14', attacks.usmash.recovery === 14);
check('dsmash recovery 15', attacks.dsmash.recovery === 15);

// FIGHTERS spotdodge durations
check('stick spotdodge 27', FIGHTERS.stick.actions.spotdodge.dur === 27);
check('brick spotdodge 32', FIGHTERS.brick.actions.spotdodge.dur === 32);
check('zip spotdodge 25', FIGHTERS.zip.actions.spotdodge.dur === 25);

// Platforms soft width
const plats = sim.getPlatforms('battlefield', 1600, 900, 10);
const soft = plats.filter(p => p.soft);
check('soft platforms width > 0', soft.every(s => s.w > 0));
check('soft platforms count 3', soft.length === 3);

// blastZone scale
const bz = sim.blastZone(plats, 'battlefield', STAGES, 1);
check('blastZone right > left', bz.right > bz.left);
check('blastZone bottom > top', bz.bottom > bz.top);

// checkBlast top/bottom
const blT = { x: 500, y: -10, stocks: 2, hp: 20 };
sim.checkBlast(blT, { left: 0, right: 1000, top: 0, bottom: 600 });
check('checkBlast top decrements', blT.stocks === 1);
const blB = { x: 500, y: 700, stocks: 2, hp: 20 };
sim.checkBlast(blB, { left: 0, right: 1000, top: 0, bottom: 600 });
check('checkBlast bottom decrements', blB.stocks === 1);

// meleeKB weight edges
check('meleeKB high weight lower', sim.meleeKB(50, 10, 20, 100, 150) < sim.meleeKB(50, 10, 20, 100, 50));
check('meleeKB weight 0 high', sim.meleeKB(50, 10, 20, 100, 0) > sim.meleeKB(50, 10, 20, 100, 100));

// startAttack defaults
const sa = {};
sim.startAttack(sa, 'jab');
check('startAttack default heavy false', sa.heavy === false);
check('startAttack default charge 1', sa.chargeMult === 1);
check('startAttack sets type', sa.attackType === 'jab');

// onLand from air
const ol = { onGround: false, jumps: 0, helpless: true };
sim.onLand(ol);
check('onLand from air onGround', ol.onGround === true);
check('onLand from air jumps 2', ol.jumps === 2);
check('onLand from air helpless false', ol.helpless === false);

// setFighter zip
const zf = {};
sim.setFighter(zf, 'zip', FIGHTERS);
check('setFighter zip weight 85', zf.s.weight === 85);
check('setFighter zip fighter', zf.fighter === 'zip');

console.log(`\nPure-110pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
