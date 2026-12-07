// Pure-module runner targeting ~60% coverage (M2-ENG-01 next Go)
import * as sim from '../src/sim/index.js';
import { FIGHTERS } from '../src/data/fighters.js';
import { attacks } from '../src/data/attacks.js';

let passes = 0, failures = 0;
function check(name, cond) {
  if (cond) { passes++; console.log('PASS  ' + name); }
  else { failures++; console.log('FAIL  ' + name); }
}

// Integrity
check('exports >= 35', Object.keys(sim).length >= 35);
check('simStep fn', typeof sim.simStep === 'function');
check('cpuLevelNum fn', typeof sim.cpuLevelNum === 'function');
check('cpuThink fn', typeof sim.cpuThink === 'function');

// simStep basic
const players = [{ id: 0, onGround: true }, { id: 1, onGround: true }];
const inputs = [{}, {}];
const blast = { left: 0, right: 1000, top: 0, bottom: 600 };
const stepped = sim.simStep(players, inputs, blast, 10);
check('simStep advances frame', stepped.frame === 11);
check('simStep returns players', Array.isArray(stepped.players));

// applyHit hitstop
const v = { hp: 10, s: { weight: 100 }, lastKB: 0, hitstop: 0 };
sim.applyHit({}, v, 9, 20, 45, 100);
check('applyHit sets hitstop', v.hitstop > 0);
check('applyHit hitstop matches hitlag', v.hitstop === sim.hitlagFrames(9));

// cpuLevelNum
check('cpuLevelNum returns 5', sim.cpuLevelNum() === 5);

// More hitlag exact
check('hitlagFrames(5) == 4', sim.hitlagFrames(5) === 4);
check('hitlagFrames(6) == 5', sim.hitlagFrames(6) === 5);
check('hitlagFrames(12) == 7', sim.hitlagFrames(12) === 7);
check('hitlagFrames(15) electric > base', sim.hitlagFrames(15, true) > sim.hitlagFrames(15));
check('hitlagFrames(15) cc < base', sim.hitlagFrames(15, false, true) < sim.hitlagFrames(15));

// More KB edges
check('meleeKB higher kbg higher', sim.meleeKB(50, 10, 20, 120, 100) > sim.meleeKB(50, 10, 20, 80, 100));
check('meleeKB higher bkb higher', sim.meleeKB(50, 10, 30, 100, 100) > sim.meleeKB(50, 10, 10, 100, 100));
check('meleeKB higher dmg higher', sim.meleeKB(50, 20, 20, 100, 100) > sim.meleeKB(50, 10, 20, 100, 100));

// More attacks
check('dsmash dmg 15', attacks.dsmash.dmg === 15);
check('sspecial dmg 9', attacks.sspecial.dmg === 9);
check('uspecial dmg 8', attacks.uspecial.dmg === 8);
check('dair autocancel 16', attacks.dair.autocancel === 16);
check('fair autocancel 12', attacks.fair.autocancel === 12);

// More FIGHTERS
check('stick slideFriction 0.92', FIGHTERS.stick.slideFriction === 0.92);
check('brick slideFriction 0.86', FIGHTERS.brick.slideFriction === 0.86);
check('zip slideFriction 0.96', FIGHTERS.zip.slideFriction === 0.96);
check('stick head 15', FIGHTERS.stick.head === 15);
check('zip head 13', FIGHTERS.zip.head === 13);
check('stick look round', FIGHTERS.stick.look === 'round');
check('brick look square', FIGHTERS.brick.look === 'square');
check('zip look scarf', FIGHTERS.zip.look === 'scarf');
check('stick airAccel 0.6', FIGHTERS.stick.airAccel === 0.6);
check('zip airAccel 0.78', FIGHTERS.zip.airAccel === 0.78);

// setFighter / isCpu basic
const sf = {};
sim.setFighter(sf, 'brick', FIGHTERS);
check('setFighter sets s', sf.s && sf.s.weight === 125);
check('setFighter sets fighter', sf.fighter === 'brick');

const cpuP = { id: 1 };
check('isCpu true when enabled', sim.isCpu(cpuP, true, 1, () => false) === true);
check('isCpu false when disabled', sim.isCpu(cpuP, false, 1, () => false) === false);
check('isCpu false wrong slot', sim.isCpu(cpuP, true, 0, () => false) === false);

// startAttack chargeMult
const att = {};
sim.startAttack(att, 'fsmash', false, 1.5);
check('startAttack sets chargeMult', att.chargeMult === 1.5);

console.log(`\nPure-60pct checks: ${passes} pass, ${failures} fail`);
process.exit(failures ? 1 : 0);
