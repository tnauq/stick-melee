// Pure-module runner targeting ~110% coverage (M2-ENG-01 next ~10%)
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
check('exports >= 51', Object.keys(sim).length >= 51);

// More chooseAttack edges
const airSmash = { onGround: false };
check('chooseAttack air smash still aerial', sim.chooseAttack(airSmash, { up: true }, 'smash', true) === 'uair');
const gndSmash = { onGround: true };
check('chooseAttack ground smash utilt', sim.chooseAttack(gndSmash, { up: true }, 'smash', true) === 'utilt');

// More sampleP1Input fields
const s = sim.sampleP1Input({}, 1);
check('sampleP1Input attack false', s.attack === false);
check('sampleP1Input special false', s.special === false);
check('sampleP1Input shield false', s.shield === false);
check('sampleP1Input down false', s.down === false);
check('sampleP1Input up false', s.up === false);

// More attacks dmg
check('jab dmg 5', attacks.jab.dmg === 5);
check('jab2 dmg 6', attacks.jab2.dmg === 6);
check('ftilt dmg 9', attacks.ftilt.dmg === 9);
check('utilt dmg 8', attacks.utilt.dmg === 8);
check('dtilt dmg 8', attacks.dtilt.dmg === 8);
check('nair dmg 8', attacks.nair.dmg === 8);
check('fair dmg 10', attacks.fair.dmg === 10);
check('bair dmg 11', attacks.bair.dmg === 11);
check('uair dmg 9', attacks.uair.dmg === 9);
check('dair dmg 12', attacks.dair.dmg === 12);
check('fsmash dmg 18', attacks.fsmash.dmg === 18);
check('usmash dmg 16', attacks.usmash.dmg === 16);
check('dsmash dmg 15', attacks.dsmash.dmg === 15);

// More FIGHTERS power
check('stick power 1.0', FIGHTERS.stick.power === 1.0);
check('brick power 1.12', FIGHTERS.brick.power === 1.12);
check('zip power 0.9', FIGHTERS.zip.power === 0.9);
check('stick line 3.2', FIGHTERS.stick.line === 3.2);
check('brick line 4.6', FIGHTERS.brick.line === 4.6);
check('zip line 2.6', FIGHTERS.zip.line === 2.6);

// More platforms main soft false
const bf = sim.getPlatforms('battlefield', 1600, 900, 10);
check('bf main soft false', bf.find(p => p.main).soft === false);
check('bf soft main false', bf.filter(p => p.soft).every(p => !p.main));

// More blastZone battlefield
const bz = sim.blastZone(bf, 'battlefield', STAGES, 1);
check('bf blast left number', typeof bz.left === 'number');
check('bf blast bottom number', typeof bz.bottom === 'number');

// More checkBlast inside multi
const inside = { x: 500, y: 300, stocks: 3, hp: 0 };
const b = { left: 0, right: 1000, top: 0, bottom: 600 };
check('checkBlast inside keeps stocks', sim.checkBlast(inside, b) === false && inside.stocks === 3);

// More meleeKB bkb edges
const lowBkb = sim.meleeKB(50, 10, 10, 100, 100);
const highBkb = sim.meleeKB(50, 10, 40, 100, 100);
check('meleeKB higher bkb higher', highBkb > lowBkb);

// More startAttack charge
const ch = {};
sim.startAttack(ch, 'fsmash', false, 1.8);
check('startAttack chargeMult 1.8', ch.chargeMult === 1.8);
check('startAttack not heavy', ch.heavy === false);

// More onLand already ground
const already = { onGround: true, jumps: 2, helpless: false };
sim.onLand(already, false);
check('onLand already ground keeps', already.onGround === true && already.jumps === 2);

// More setFighter brick
const br = {};
sim.setFighter(br, 'brick', FIGHTERS);
check('setFighter brick name', br.s.name === 'Brick');
check('setFighter brick weight 125', br.s.weight === 125);

// More isCpu edges
check('isCpu false twoP', sim.isCpu({id:1}, true, 1, () => true) === false);
check('isCpu false disabled', sim.isCpu({id:1}, false, 1, () => false) === false);

console.log(`\nPure-110pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
