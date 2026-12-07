// Pure-module runner targeting ~120% of prior pure surface (M2-ENG-01 next Go)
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
check('exports >= 65', Object.keys(sim).length >= 65);

// chooseAttack smash edges
const gnd = { onGround: true };
check('chooseAttack smash up usmash', sim.chooseAttack(gnd, { up: true }, 'smash', true) === 'usmash');
check('chooseAttack smash down dsmash', sim.chooseAttack(gnd, { down: true }, 'smash', true) === 'dsmash');
check('chooseAttack smash none fsmash', sim.chooseAttack(gnd, {}, 'smash', true) === 'fsmash');

// sampleP1Input more fields
const samp = sim.sampleP1Input({}, 0);
check('sampleP1Input has special', 'special' in samp);
check('sampleP1Input has shield', 'shield' in samp);
check('sampleP1Input has down', 'down' in samp);
check('sampleP1Input has up', 'up' in samp);
check('sampleP1Input move 0', samp.move === 0);

// Attacks dmg exact
check('jab dmg 4', attacks.jab.dmg === 4);
check('jab2 dmg 6', attacks.jab2.dmg === 6);
check('ftilt dmg 9', attacks.ftilt.dmg === 9);
check('utilt dmg 8', attacks.utilt.dmg === 8);
check('dtilt dmg 7', attacks.dtilt.dmg === 7);
check('nair dmg 9', attacks.nair.dmg === 9);
check('fair dmg 10', attacks.fair.dmg === 10);
check('bair dmg 11', attacks.bair.dmg === 11);
check('uair dmg 9', attacks.uair.dmg === 9);
check('dair dmg 12', attacks.dair.dmg === 12);
check('fsmash dmg 16', attacks.fsmash.dmg === 16);
check('usmash dmg 15', attacks.usmash.dmg === 15);
check('dsmash dmg 15', attacks.dsmash.dmg === 15);
check('nspecial dmg 7', attacks.nspecial.dmg === 7);
check('sspecial dmg 9', attacks.sspecial.dmg === 9);
check('uspecial dmg 8', attacks.uspecial.dmg === 8);
check('dspecial dmg 11', attacks.dspecial.dmg === 11);

// FIGHTERS power / line
check('stick power 1.0', FIGHTERS.stick.power === 1.0);
check('brick power 1.12', FIGHTERS.brick.power === 1.12);
check('zip power 0.9', FIGHTERS.zip.power === 0.9);
check('stick line 3.2', FIGHTERS.stick.line === 3.2);
check('brick line 4.4', FIGHTERS.brick.line === 4.4);
check('zip line 2.6', FIGHTERS.zip.line === 2.6);

// Platforms main/soft flags
const plats = sim.getPlatforms('battlefield', 1600, 900, 10);
check('platforms has main', plats.some(p => p.main));
check('platforms has soft', plats.some(p => p.soft));
check('main not soft', plats.find(p => p.main).soft === false);

// blastZone battlefield
const bz = sim.blastZone(plats, 'battlefield', STAGES, 1);
check('blastZone BF left < 0', bz.left < 0);
check('blastZone BF right > 1600', bz.right > 1600);

// checkBlast inside keeps stocks
const blIn = { x: 500, y: 300, stocks: 2, hp: 10 };
sim.checkBlast(blIn, { left: 0, right: 1000, top: 0, bottom: 600 });
check('checkBlast inside keeps stocks', blIn.stocks === 2);
check('checkBlast inside keeps hp', blIn.hp === 10);

// meleeKB bkb edges
check('meleeKB higher bkb', sim.meleeKB(50, 10, 40, 100, 100) > sim.meleeKB(50, 10, 10, 100, 100));
check('meleeKB bkb 0 lower', sim.meleeKB(50, 10, 0, 100, 100) < sim.meleeKB(50, 10, 20, 100, 100));

// startAttack charge
const sa2 = {};
sim.startAttack(sa2, 'fsmash', true, 2.0);
check('startAttack charge 2.0', sa2.chargeMult === 2.0);
check('startAttack heavy true', sa2.heavy === true);

// onLand already ground
const ol2 = { onGround: true, jumps: 2, helpless: false };
sim.onLand(ol2);
check('onLand already ground stays', ol2.onGround === true);
check('onLand already jumps stays', ol2.jumps === 2);

// setFighter brick
const bf = {};
sim.setFighter(bf, 'brick', FIGHTERS);
check('setFighter brick weight 125', bf.s.weight === 125);
check('setFighter brick fighter', bf.fighter === 'brick');

// isCpu edges
check('isCpu slot 0 false', sim.isCpu({id:0}, true, 1, () => false) === false);
check('isCpu twoP true false', sim.isCpu({id:1}, true, 1, () => true) === false);

console.log(`\nPure-120pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
