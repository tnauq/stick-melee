// Pure-module runner targeting ~50% coverage (M2-ENG-01 next ~10%)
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
check('exports >= 48', Object.keys(sim).length >= 48);
check('isCpu fn', typeof sim.isCpu === 'function');
check('setFighter fn', typeof sim.setFighter === 'function');
check('chooseAttack fn', typeof sim.chooseAttack === 'function');

// applyHit now sets hitstop
const vic = { hp: 0, s: { weight: 100 }, lastKB: 0, hitstop: 0 };
sim.applyHit({}, vic, 9, 20, 45, 100);
check('applyHit sets hitstop from hitlag', vic.hitstop === sim.hitlagFrames(9));
check('applyHit hitstop > 0', vic.hitstop > 0);

// isCpu
const cpuP = { id: 1 };
const humanP = { id: 0 };
check('isCpu true for cpu slot', sim.isCpu(cpuP, true, 1, () => false) === true);
check('isCpu false for human', sim.isCpu(humanP, true, 1, () => false) === false);
check('isCpu false if twoP', sim.isCpu(cpuP, true, 1, () => true) === false);
check('isCpu false if disabled', sim.isCpu(cpuP, false, 1, () => false) === false);

// setFighter
const f = {};
sim.setFighter(f, 'brick', FIGHTERS);
check('setFighter sets key', f.fighter === 'brick');
check('setFighter sets s', f.s === FIGHTERS.brick);
check('setFighter weight', f.s.weight === 125);

// chooseAttack
const inpUp = { up: true };
const inpDown = { down: true };
const inpNone = {};
check('chooseAttack up utilt', sim.chooseAttack({}, inpUp, 'tilt', false) === 'utilt');
check('chooseAttack down dtilt', sim.chooseAttack({}, inpDown, 'tilt', false) === 'dtilt');
check('chooseAttack none jab', sim.chooseAttack({}, inpNone, 'tilt', false) === 'jab');

// More FIGHTERS details
check('stick slideFriction 0.92', FIGHTERS.stick.slideFriction === 0.92);
check('brick slideFriction 0.86', FIGHTERS.brick.slideFriction === 0.86);
check('zip slideFriction 0.96', FIGHTERS.zip.slideFriction === 0.96);
check('stick head 15', FIGHTERS.stick.head === 15);
check('brick head 17', FIGHTERS.brick.head === 17);
check('zip head 13', FIGHTERS.zip.head === 13);
check('stick look round', FIGHTERS.stick.look === 'round');
check('brick look square', FIGHTERS.brick.look === 'square');
check('zip look scarf', FIGHTERS.zip.look === 'scarf');
check('stick airAccel 0.6', FIGHTERS.stick.airAccel === 0.6);
check('zip airAccel 0.78', FIGHTERS.zip.airAccel === 0.78);
check('brick airAccel 0.48', FIGHTERS.brick.airAccel === 0.48);

// STAGES names
check('battlefield name', STAGES.battlefield.name === 'Battlefield');
check('fd name', STAGES.fd.name === 'Final Dest.');

// More platforms properties
const plats = sim.getPlatforms('battlefield', 1280, 720, 10);
check('platforms have x/y/w/h', plats.every(p => 'x' in p && 'y' in p && 'w' in p && 'h' in p));
check('platforms main has depth', plats.find(p => p.main).depth === 10);
check('platforms soft exist', plats.filter(p => p.soft).length === 3);

// More hitlag exact
check('hitlag 6 is 5', sim.hitlagFrames(6) === 5);
check('hitlag 9 is 6', sim.hitlagFrames(9) === 6);
check('hitlag 12 is 7', sim.hitlagFrames(12) === 7);
check('hitlag electric 6', sim.hitlagFrames(6, true) === 7);
check('hitlag cc 9', sim.hitlagFrames(9, false, true) === 4);

// More meleeKB edges
check('meleeKB high dmg higher', sim.meleeKB(50, 20, 20, 100, 100) > sim.meleeKB(50, 10, 20, 100, 100));
check('meleeKB high kbg higher', sim.meleeKB(50, 10, 20, 120, 100) > sim.meleeKB(50, 10, 20, 80, 100));
check('meleeKB high bkb higher', sim.meleeKB(50, 10, 40, 100, 100) > sim.meleeKB(50, 10, 10, 100, 100));

// More startAttack
const att = {};
sim.startAttack(att, 'fair', true, 1.5);
check('startAttack chargeMult', att.chargeMult === 1.5);
check('startAttack heavy', att.heavy === true);

// More onLand idempotent
const already = { onGround: true, jumps: 2, helpless: false };
sim.onLand(already, true);
check('onLand keeps onGround', already.onGround === true);
check('onLand keeps jumps', already.jumps === 2);

// checkBlast stocks decrement
const blaster = { x: -100, y: 300, stocks: 3, hp: 50 };
const blast = { left: 0, right: 1000, top: 0, bottom: 600 };
check('checkBlast decrements stocks', sim.checkBlast(blaster, blast) === true && blaster.stocks === 2);
check('checkBlast clears hp', blaster.hp === 0);

console.log(`\nPure-50pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
